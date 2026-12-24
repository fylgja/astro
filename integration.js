import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { externalLinks } from "./markdown/external-links.js";
import { imageAttributes } from "./markdown/image-attributes.js";
import { callouts } from "./markdown/callouts.js";
import { wrapTables } from "./markdown/wrap-tables.js";

// `@astrojs/markdown-satteri` is a transitive dependency of Astro, not a direct
// one, so we match on the processor name instead of importing `isSatteriProcessor`.
const SATTERI = "satteri";

const MDX = "@astrojs/mdx";
const SITEMAP = "@astrojs/sitemap";
const PAGEFIND = "pagefind";
const SITEMAP_FILENAME_BASE = "sitemap";

// Read by the Base layout, guarded with `typeof` so it still renders without this integration.
const SITEMAP_DEFINE = "__FYLGJA_SITEMAP__";

// Read by the Search component, so its default source is the index this integration builds.
const SEARCH_DEFINE = "__FYLGJA_SEARCH_SOURCE__";

const SHIKI_DEFAULTS = {
	defaultColor: false,
	themes: { light: "github-light-default", dark: "github-dark-default" },
};

// What Astro puts there when a project says nothing.
const ASTRO_SHIKI_THEME = "github-dark";

// Ordered as a stylesheet expects: tokens define the variables, base uses them, and
// utilities come last so a utility class can win. Every one is optional.
const CSS_DEFAULTS = ["@fylgja/tokens", "@fylgja/base", "@fylgja/utilities"];

const FYLGJA_SCOPE = "@fylgja/";

// The color scheme for a stored theme, on every page, since Head restores `data-theme` even on
// pages without a ThemeToggle.
const THEME_CSS = "@fylgja/astro/components/theme.css";

// The layer order most CSS tools share, so a project can add its own rules to the same names.
const LAYERS = ["theme", "base", "components", "utilities"];

// Every other Fylgja package is a component.
const PACKAGE_LAYERS = {
	"@fylgja/tokens": "theme",
	"@fylgja/base": "base",
	"@fylgja/utilities": "utilities",
};

// Ends in `.css` so Vite runs it through its CSS pipeline like any other stylesheet.
const STYLES_ID = "virtual:fylgja/styles.css";

// A real file instead of the usual `\0` id. Astro escapes that prefix in the dev style tag, Vite
// then misses the tag and adds the stylesheet again, after the styles of the project.
const RESOLVED_STYLES_ID = fileURLToPath(new URL("./styles.css", import.meta.url)).replaceAll("\\", "/");

// Defaults for flags Astro leaves off, filled in only when the project has not named them.
// `gfm` and `smartPunctuation` stay out of this, they are already on through the processor.
const FEATURE_DEFAULTS = {
	headingAttributes: true,
	definitionList: true,
};

/**
 * @typedef {object} FylgjaMarkdownOptions
 * @property {boolean|import("./markdown/callouts.js").CalloutsOptions} [callouts]
 *   Blockquote callouts, `false` to leave them out.
 * @property {boolean|import("./markdown/wrap-tables.js").WrapTablesOptions} [wrapTables]
 *   Scroll container around every table, `false` to leave it out.
 * @property {boolean} [externalLinks] Target and rel on external links, `false` to leave them out.
 * @property {boolean|import("./markdown/image-attributes.js").ImageAttributesOptions}
 *   [imageAttributes] `{ #id .class }` after an image, `false` to leave it out.
 */

/**
 * @typedef {object} FylgjaSearchOptions
 * @property {boolean|object} [pagefind] Runs Pagefind after the build, an object is passed to its
 *   `createIndex()`.
 */

/**
 * @typedef {object} FylgjaOptions
 * @property {boolean|FylgjaMarkdownOptions} [markdown] Everything that touches `markdown` in the
 *   Astro config, `false` to leave all of it alone.
 * @property {boolean|object} [mdx] Adds `@astrojs/mdx`, `false` to leave it out.
 * @property {boolean|object} [sitemap] Adds `@astrojs/sitemap`, `false` to leave it out.
 * @property {FylgjaSearchOptions} [search] Builds an index for the Search component, off by default.
 * @property {boolean|string[]} [autoInclude] Fylgja packages to load the stylesheet of, `false` to
 *   load none. An array replaces the default list, in the order given.
 * @property {boolean} [layer] Loads the stylesheets in the `theme`, `base`, `components` and
 *   `utilities` cascade layers, `false` loads them unlayered.
 */

/**
 * Normalizes an option that takes `true`, `false` or an options object.
 * @param {boolean|object|undefined} value
 * @returns {object|null} The options to build with, or null when the feature is off.
 */
function featureOptions(value) {
	if (value === false) return null;
	return typeof value === "object" ? value : {};
}

/**
 * Adds plugins to a Sätteri plugin list, skipping the ones already in it.
 * @param {Array<{ name: string }>} list
 * @param {Array<{ name: string }>} plugins
 * @returns {void}
 */
function addPlugins(list, plugins) {
	const present = new Set(list.map((plugin) => plugin.name));
	for (const plugin of plugins) {
		if (!present.has(plugin.name)) list.push(plugin);
	}
}

/**
 * Writes the plugins and features onto the Sätteri processor. The processor keeps
 * its options by reference, so pushing onto them reaches the renderer.
 * @param {import("astro").AstroConfig} config
 * @param {FylgjaMarkdownOptions} options
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {void}
 */
function applyMarkdown(config, options, logger) {
	const processor = config.markdown.processor;

	if (processor?.name !== SATTERI) {
		logger.warn("Markdown plugins were skipped, `markdown.processor` is not Sätteri.");
		return;
	}

	processor.options.mdastPlugins ??= [];
	processor.options.hastPlugins ??= [];
	processor.options.features ??= {};

	// Only fill a gap. A project that names a feature through its own `satteri()` call keeps it,
	// including turning one of these off.
	for (const [feature, value] of Object.entries(FEATURE_DEFAULTS)) {
		processor.options.features[feature] ??= value;
	}

	const callout = featureOptions(options.callouts);
	const tables = featureOptions(options.wrapTables);
	const links = featureOptions(options.externalLinks);
	const images = featureOptions(options.imageAttributes);

	const mdastPlugins = [];
	if (callout) mdastPlugins.push(callouts(callout));
	if (tables) mdastPlugins.push(wrapTables(tables));
	if (images) mdastPlugins.push(imageAttributes(images));

	addPlugins(processor.options.mdastPlugins, mdastPlugins);
	if (links) addPlugins(processor.options.hastPlugins, [externalLinks]);
}

/**
 * Whether an import failed because the package itself is missing, not something it imports.
 * @param {any} error
 * @param {string} name
 * @returns {boolean}
 */
function isMissing(error, name) {
	return error?.code === "ERR_MODULE_NOT_FOUND" && error.message.includes(`'${name}'`);
}

/**
 * Imports an Astro integration the project provides as a peer dependency.
 * @param {string} name Package name of the integration.
 * @param {string} option The Fylgja option that turns it off.
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {Promise<((options: object) => import("astro").AstroIntegration)|null>}
 */
async function loadIntegration(name, option, logger) {
	try {
		const { default: integration } = await import(name);
		return integration;
	} catch (error) {
		if (!isMissing(error, name)) throw error;
		logger.warn(`${name} was skipped, it is not installed. Install it, or set \`${option}: false\`.`);
		return null;
	}
}

/**
 * Adds the Astro integrations a Fylgja site runs, unless the project added them itself.
 * @param {import("astro").AstroConfig} config
 * @param {FylgjaOptions} options
 * @param {(partial: object) => void} merge
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {Promise<object|null>} The options of the sitemap integration when this added it.
 */
async function applyIntegrations(config, options, merge, logger) {
	const present = new Set(config.integrations.map((integration) => integration.name));
	const added = [];

	const mdx = featureOptions(options.mdx);
	if (mdx && !present.has(MDX)) {
		const integration = await loadIntegration(MDX, "mdx", logger);
		if (integration) added.push(integration(mdx));
	}

	const sitemap = featureOptions(options.sitemap);
	let sitemapOptions = null;
	if (sitemap && !present.has(SITEMAP)) {
		if (config.site) {
			const integration = await loadIntegration(SITEMAP, "sitemap", logger);
			if (integration) {
				added.push(integration(sitemap));
				sitemapOptions = sitemap;
			}
		} else {
			logger.warn("Sitemap was skipped, it needs the `site` option.");
		}
	}

	if (added.length > 0) merge({ integrations: added });
	return sitemapOptions;
}

/**
 * Where the sitemap index ends up, or null when the final config builds none.
 * @param {import("astro").AstroConfig} config
 * @param {object|null} addedOptions The options this integration added the sitemap with.
 * @returns {string|null}
 */
function sitemapHref(config, addedOptions) {
	if (!config.site) return null;
	if (!config.integrations.some((integration) => integration.name === SITEMAP)) return null;

	const filenameBase = addedOptions?.filenameBase ?? SITEMAP_FILENAME_BASE;
	const base = config.base.endsWith("/") ? config.base : `${config.base}/`;
	return `${base}${filenameBase}-index.xml`;
}

/**
 * Indexes the built pages with Pagefind, and writes the index next to them.
 * @param {URL} dir The folder with the built pages.
 * @param {object} options Options for `createIndex()`.
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {Promise<void>}
 */
async function buildPagefind(dir, options, logger) {
	let pagefind;
	try {
		pagefind = await import(PAGEFIND);
	} catch (error) {
		if (!isMissing(error, PAGEFIND)) throw error;
		// Only a project that asked for it gets here, and a skipped index is a broken search.
		throw new Error("`search.pagefind` needs the pagefind package, run `npm install pagefind`.");
	}

	/**
	 * Pagefind reports its errors instead of throwing them.
	 * @template {{ errors: string[] }} T
	 * @param {T} response
	 * @returns {T}
	 */
	const check = (response) => {
		if (response.errors.length > 0) throw new Error(`Pagefind failed: ${response.errors.join(", ")}`);
		return response;
	};

	try {
		const { index } = check(await pagefind.createIndex(options));
		const { page_count: pages } = check(await index.addDirectory({ path: fileURLToPath(dir) }));
		check(await index.writeFiles({ outputPath: fileURLToPath(new URL("pagefind/", dir)) }));
		logger.info(`Pagefind indexed ${pages} pages`);
	} finally {
		await pagefind.close();
	}
}

/**
 * Whether the project already has an opinion about code block colours. Setting `themes` makes
 * Shiki ignore `theme` outright, so filling in a default has to stay clear of all three keys.
 * @param {import("astro").AstroConfig["markdown"]["shikiConfig"]} shikiConfig
 * @returns {boolean}
 */
function setsOwnCodeThemes(shikiConfig) {
	return (
		Object.keys(shikiConfig.themes ?? {}).length > 0 ||
		shikiConfig.defaultColor !== undefined ||
		(shikiConfig.theme ?? ASTRO_SHIKI_THEME) !== ASTRO_SHIKI_THEME
	);
}

/**
 * Picks the package list for the `autoInclude` option.
 * @param {boolean|string[]|undefined} value
 * @returns {string[]}
 */
function cssSpecifiers(value) {
	if (value === false) return [];
	return Array.isArray(value) ? value : CSS_DEFAULTS;
}

/**
 * Splits a bare package name off an entry. Returns null when the entry already points at a file,
 * which is then used as given.
 * @param {string} specifier
 * @returns {string|null}
 */
function barePackageName(specifier) {
	const segments = specifier.split("/");
	const expected = specifier.startsWith("@") ? 2 : 1;
	return segments.length === expected ? specifier : null;
}

/**
 * Finds the stylesheet a package ships, through the `style` field in its manifest. A Fylgja
 * package like `@fylgja/tokens` also ships JS, and `style` is what points at the CSS.
 * @param {NodeRequire} require
 * @param {string} name
 * @returns {string|null} A specifier for the stylesheet, or null when the package has none.
 */
function stylesheetOf(require, name) {
	const { style } = require(`${name}/package.json`);
	if (!style) return null;

	return `${name}/${style.replace(/^\.\//, "")}`;
}

/**
 * @typedef {object} Stylesheet
 * @property {string} specifier What the project would import, a package file like `@fylgja/base/index.css`.
 * @property {string} path The file it resolves to in the project.
 * @property {string} layer The cascade layer it goes in, picked by its package.
 */

/**
 * Finds the stylesheets of the Fylgja packages that are installed. Resolution runs against the
 * project, not against this package, so a project controls which packages and versions it pulls in.
 * @param {import("astro").AstroConfig} config
 * @param {string[]} specifiers
 * @param {import("astro").AstroIntegrationLogger} logger
 * @returns {Stylesheet[]}
 */
function resolveStylesheets(config, specifiers, logger) {
	if (specifiers.length === 0) return [];

	const require = createRequire(new URL("package.json", config.root));
	const found = [];

	for (const specifier of specifiers) {
		// Loading a stylesheet is only automatic for Fylgja. Anything else stays the project's
		// own call, made in its own stylesheet.
		if (!specifier.startsWith(FYLGJA_SCOPE)) {
			logger.debug(`Skipped ${specifier}, only ${FYLGJA_SCOPE} packages are loaded.`);
			continue;
		}

		const name = barePackageName(specifier);
		let stylesheet = specifier;

		if (name) {
			try {
				stylesheet = stylesheetOf(require, name);
			} catch {
				logger.debug(`Skipped ${name}, it is not installed.`);
				continue;
			}

			// A Fylgja package can be JS only. There is simply no CSS to add, nothing is wrong.
			if (!stylesheet) continue;
		}

		let path;
		try {
			path = require.resolve(stylesheet);
		} catch {
			logger.debug(`Skipped ${stylesheet}, it is not installed.`);
			continue;
		}

		const packageName = stylesheet.split("/").slice(0, 2).join("/");
		found.push({ specifier: stylesheet, path, layer: PACKAGE_LAYERS[packageName] ?? "components" });
	}

	return found;
}

/**
 * Builds the stylesheet that pulls every Fylgja stylesheet into its cascade layer. All four layers
 * are declared up front, so the order holds no matter which packages are installed or in which
 * order the bundler meets the imports.
 * @param {Stylesheet[]} stylesheets
 * @returns {string}
 */
function layeredCss(stylesheets) {
	const imports = stylesheets.map(
		(stylesheet) => `@import ${JSON.stringify(stylesheet.path)} layer(${stylesheet.layer});`,
	);

	return [`@layer ${LAYERS.join(", ")};`, ...imports].join("\n");
}

/**
 * A Vite plugin that serves the layered Fylgja stylesheet as a virtual module.
 * @param {string} css
 * @returns {import("vite").Plugin}
 */
function layeredStylesheet(css) {
	return {
		name: "fylgja:layered-stylesheet",
		resolveId(id) {
			if (id === STYLES_ID) return RESOLVED_STYLES_ID;
		},
		load(id) {
			if (id === RESOLVED_STYLES_ID) return css;
		},
	};
}

/**
 * Loads the Fylgja stylesheets on every page, in a cascade layer unless `layer` is false.
 * @param {Stylesheet[]} stylesheets
 * @param {boolean} layer
 * @param {(partial: object) => void} merge
 * @param {(stage: string, content: string) => void} injectScript
 * @returns {void}
 */
function applyCss(stylesheets, layer, merge, injectScript) {
	if (stylesheets.length === 0) return;

	// `page-ssr` puts the import in every page, which is how Astro collects a stylesheet.
	if (layer === false) {
		for (const { specifier } of stylesheets) {
			injectScript("page-ssr", `import ${JSON.stringify(specifier)};`);
		}
		return;
	}

	merge({ vite: { plugins: [layeredStylesheet(layeredCss(stylesheets))] } });
	injectScript("page-ssr", `import ${JSON.stringify(STYLES_ID)};`);
}

// Pseudo-classes from CSS Overflow 5 that Fylgja uses for scroll markers. Browsers support them,
// Lightning CSS does not know them yet and warns on every build while still keeping the rule.
const UNKNOWN_PSEUDO_WARNING =
	/\[lightningcss minify\] 'target-(current|before|after)' is not recognized as a valid pseudo-class/;

/** @type {WeakSet<import("vite").Logger>} */
const quietedLoggers = new WeakSet();

/**
 * A Vite plugin that drops the Lightning CSS warning for the scroll marker pseudo-classes,
 * and leaves every other warning alone.
 * @returns {import("vite").Plugin}
 */
function quietScrollMarkerWarnings() {
	return {
		name: "fylgja:quiet-scroll-marker-warnings",
		configResolved({ logger }) {
			if (quietedLoggers.has(logger)) return;
			quietedLoggers.add(logger);

			const warn = logger.warn.bind(logger);
			logger.warn = (message, options) => {
				if (!UNKNOWN_PSEUDO_WARNING.test(message)) warn(message, options);
			};
		},
	};
}

/**
 * The Fylgja integration for Astro. Adds the Markdown plugins, components and
 * defaults a Fylgja site expects, so a project only has to add one entry.
 * @param {FylgjaOptions} [options]
 * @returns {import("astro").AstroIntegration}
 */
export function fylgja(options = {}) {
	const markdown = featureOptions(options.markdown);
	const autoInclude = cssSpecifiers(options.autoInclude);
	const layer = options.layer !== false;
	const pagefind = options.search?.pagefind ? featureOptions(options.search.pagefind) : null;

	let sitemapOptions = null;
	let sitemap = null;

	return {
		name: "@fylgja/astro",
		hooks: {
			async "astro:config:setup"({ config, updateConfig, injectScript, logger }) {
				// updateConfig hands back a new config, so keep reading from the latest one.
				let resolved = config;
				const merge = (partial) => {
					resolved = updateConfig(partial);
				};

				merge({
					vite: {
						plugins: [quietScrollMarkerWarnings()],
						define: { [SEARCH_DEFINE]: JSON.stringify(pagefind ? "pagefind" : "json") },
					},
				});

				// Only a default. A project overrides it through `markdown.shikiConfig` like any
				// other Astro setting, so naming a theme there is what turns this off.
				if (markdown && !setsOwnCodeThemes(config.markdown.shikiConfig)) {
					merge({ markdown: { shikiConfig: SHIKI_DEFAULTS } });
				}

				sitemapOptions = await applyIntegrations(resolved, options, merge, logger);
				if (markdown) applyMarkdown(resolved, markdown, logger);
				const stylesheets = resolveStylesheets(resolved, autoInclude, logger);
				applyCss(stylesheets, layer, merge, injectScript);
				injectScript("page-ssr", `import ${JSON.stringify(THEME_CSS)};`);

				// The define is read when Vite starts, after `astro:config:done`, so an integration
				// that adds the sitemap later in setup is still seen.
				merge({
					vite: {
						plugins: [
							{
								name: "fylgja:sitemap-define",
								config: () => ({ define: { [SITEMAP_DEFINE]: JSON.stringify(sitemap) } }),
							},
						],
					},
				});
			},
			"astro:config:done"({ config }) {
				sitemap = sitemapHref(config, sitemapOptions);
			},
			async "astro:build:done"({ dir, logger }) {
				if (pagefind) await buildPagefind(dir, pagefind, logger);
			},
		},
	};
}

export default fylgja;
