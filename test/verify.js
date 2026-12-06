import { readFile } from "node:fs/promises";

import fylgja from "@fylgja/astro";

/**
 * @typedef {object} Check
 * @property {string} file Path of the built file, relative to `dist`.
 * @property {Array<[string, string|RegExp]>} expect Pairs of a label and the string or pattern
 *   that must be present.
 */

/** @type {Check[]} */
const checks = [
	{
		file: "index.html",
		expect: [
			["stylesheet linked", /<link rel="stylesheet" href="\/_astro\/[^"]+\.css">/],
			["component from the barrel export", '<a href="#main"'],
			["component from a direct import", "Skip, imported directly"],
			["scoped component styles", "inset-inline-start"],
		],
	},
	{
		file: "collection/index.html",
		expect: [
			["collection element", /<fylgja-collection[^>]* data-view="drawer"/],
			["the first view is the default", /<fylgja-collection[^>]* data-view="grid"/],
			["view radios", /<input[^>]* type="radio"[^>]* name="view"[^>]* value="list"/],
			["sorted by the first sort on the server", /data-title="Apple".*data-title="Zebra"/s],
			["the second collection starts with the newest", /One view.*data-year="2020"/s],
			["custom count label", "2 records"],
			["custom sort label", ">By Artist</option>"],
			["sort and filter labels are for screen readers", /<span class="sr-only"[^>]*>Genre<\/span>/],
			["tags in the filter", /<option[^>]*>Ambient<\/option>/],
			["tags on the item", 'data-tags="Jazz|Ambient"'],
			["gallery on the cover", /data-gallery="\[.*Back cover/],
			["link with a text fallback", /aria-label="Zebra on Example"[^>]*>\s*Example/],
			["thumb template in the dialog", /<dialog.*<template[^>]*>.*<\/template>.*<\/dialog>/s],
			["close button targets its own dialog", /<dialog[^>]* id="(collection-[^"]+)".*commandfor="\1"/s],
		],
	},
	{
		file: "markdown/index.html",
		expect: [
			["heading attributes", '<h1 id="markdown-page" class="test-page">'],
			["callout", '<div class="callout" data-callout="note">'],
			["collapsed callout", '<details class="callout" data-callout="warning">'],
			["open callout", '<details class="callout" data-callout="tip" open>'],
			["definition lists", "<dl>\n<dt>Coffee</dt>\n<dd>A hot drink.</dd>"],
			["image attributes on a local image", /<img[^>]* class="media rounded"[^>]* id="hero"/],
			["default attributes reach every image", /<img[^>]* loading="lazy" decoding="async"/],
			["a default class is added to, not replaced", /class="media rounded"/],
			[
				"a quoted value survives smart punctuation",
				/<img[^>]* data-caption="A pixel"/,
			],
			["only one class attribute on a processed image", /^(?!.*<img[^>]*class=[^>]*class=)/s],
			[
				"image attributes on a remote image",
				'<img src="https://fylgja.dev/brand/fylgja-app-icon.svg" alt="remote" loading="lazy" decoding="async" class="media" width="100" height="100">',
			],
			["every type", /data-callout="important"/],
			["a custom variant", '<div class="callout" data-callout="success">'],
			["a custom variant with no icon has no svg", /data-callout="success">\s*<p class="callout-title"><strong/],
			["a custom variant label", '<strong>FAQ</strong>'],
			[
				"a custom title still beats the variant label",
				'<strong>Does it take a custom title too?</strong>',
			],
			["icon sits directly in the title", '<p class="callout-title"><svg viewBox="0 0 16 16"'],
			["icon is hidden from assistive tech", /<svg[^>]* aria-hidden="true">/],
			["title text", '<strong>Note</strong>'],
			["custom title", '<strong>A custom title</strong>'],
			[
				"inline markup in a custom title",
				'<strong>Folded with a <strong>custom</strong> title</strong>',
			],
			["a custom title with no body", '<strong>Only a title</strong>'],
			["content sits directly in the callout", /data-callout="note">\s*<p class="callout-title">.*?<\/p>\s*<p>A note callout\./s],
			["no content wrapper element", /^(?!.*class="callout-content")/s],
			["a title only callout has no empty paragraph", /^(?!.*<\/strong><\/p>\s*<p><\/p>)/s],
			["fold arrow sits directly in the title, class on the svg", /<svg class="callout-fold-icon"/],
			["no wrapper around either icon", /^(?!.*callout-title-icon)/s],
			["table wrapper", '<div class="scroll-x" tabindex="0">'],
			["external link", 'rel="noopener noreferrer"'],
			["internal link left alone", /<a href="\/[^"]*">internal link<\/a>/],
		],
	},
	{
		file: "mdx/index.html",
		expect: [
			["component in mdx", "Skip, from MDX"],
			["callout in mdx", '<div class="callout" data-callout="important">'],
			["table wrapper in mdx", '<div class="scroll-x" tabindex="0">'],
			["external link in mdx", 'rel="noopener noreferrer"'],
		],
	},
	{
		file: "markdown/index.html",
		expect: [["the layout named in frontmatter is used", '<main id="main" class="container">']],
	},
	{
		file: "mdx/index.html",
		expect: [["a layout named in mdx frontmatter is used", '<main id="main" class="container">']],
	},
	{
		file: "own-layout/index.html",
		expect: [
			["a page that names the layout gets it", '<main id="main" class="container">'],
			["title joined with the site name", "<title>Own layout - Fylgja Astro Test</title>"],
			[
				"description from frontmatter",
				'<meta name="description" content="A Markdown page that opts into the packaged layout.">',
			],
		],
	},
	{
		file: "index.html",
		expect: [
			["layout used from an astro page", '<main id="main" class="container prose">'],
			["head slot", '<script type="speculationrules">'],
			["open graph from Head", '<meta property="og:site_name" content="Fylgja Astro Test">'],
			["canonical from Head", '<link rel="canonical" href="https://example.com/">'],
			["lang and dir", '<html lang="en" dir="ltr" data-theme="auto">'],
		],
	},
	{
		file: "sitemap-index.xml",
		expect: [["sitemap", "sitemap-0.xml"]],
	},
];

let failed = 0;

for (const { file, expect } of checks) {
	let html;
	try {
		html = await readFile(new URL(`dist/${file}`, import.meta.url), "utf8");
	} catch {
		console.error(`FAIL ${file} was not built`);
		failed += expect.length;
		continue;
	}

	for (const [label, needle] of expect) {
		const found = typeof needle === "string" ? html.includes(needle) : needle.test(html);

		if (found) {
			console.log(`ok   ${file}: ${label}`);
		} else {
			console.error(`FAIL ${file}: ${label}\n     missing ${JSON.stringify(needle)}`);
			failed++;
		}
	}
}

// The Fylgja stylesheets must land in one bundle, in the order a stylesheet expects.
const index = await readFile(new URL("dist/index.html", import.meta.url), "utf8");
const href = index.match(/<link rel="stylesheet" href="([^"]+)">/)?.[1];

if (!href) {
	console.error("FAIL no stylesheet was linked");
	failed++;
} else {
	const css = await readFile(new URL(`dist${href}`, import.meta.url), "utf8");
	const order = [
		["tokens", "--ratio-golden"],
		["base", "blockquote"],
		["utilities", ".scroll-x"],
	].map(([label, needle]) => [label, css.indexOf(needle)]);

	for (const [label, at] of order) {
		if (at < 0) {
			console.error(`FAIL ${label} css is missing from the bundle`);
			failed++;
		} else {
			console.log(`ok   autoInclude: ${label} present`);
		}
	}

	const positions = order.map(([, at]) => at);
	if (positions.every((at) => at >= 0) && positions.every((at, i) => i === 0 || at > positions[i - 1])) {
		console.log("ok   autoInclude: tokens, base, utilities in order");
	} else {
		console.error(`FAIL css order is wrong, got ${JSON.stringify(order)}`);
		failed++;
	}
}

// Every default has to step aside for the project's own Astro config.
const { satteri } = await import("@astrojs/markdown-satteri");

async function resolveMarkdown(markdownConfig) {
	const config = {
		site: "https://example.com",
		integrations: [],
		root: new URL("./", import.meta.url),
		srcDir: new URL("src/", import.meta.url),
		markdown: {
			shikiConfig: { theme: "github-dark", themes: {} },
			processor: satteri(),
			...markdownConfig,
		},
	};
	let resolved = config;

	await fylgja({ mdx: false, sitemap: false }).hooks["astro:config:setup"]({
		config,
		updateConfig: (partial) => {
			resolved = {
				...resolved,
				markdown: { ...resolved.markdown, shikiConfig: { ...resolved.markdown.shikiConfig, ...partial.markdown.shikiConfig } },
			};
			return resolved;
		},
		injectScript: () => {},
		logger: { warn: () => {}, debug: () => {} },
	});

	return { shiki: resolved.markdown.shikiConfig, features: config.markdown.processor.options.features };
}

const overrides = [
	[
		"a project theme is not buried under the default themes",
		await resolveMarkdown({ shikiConfig: { theme: "nord", themes: {} } }),
		(r) => r.shiki.theme === "nord" && Object.keys(r.shiki.themes).length === 0,
	],
	[
		"a project defaultColor is kept",
		await resolveMarkdown({ shikiConfig: { theme: "github-dark", themes: {}, defaultColor: "light" } }),
		(r) => r.shiki.defaultColor === "light",
	],
	[
		"project themes are kept",
		await resolveMarkdown({ shikiConfig: { theme: "github-dark", themes: { light: "min-light" } } }),
		(r) => r.shiki.themes.light === "min-light",
	],
	[
		"a feature the project turned off stays off",
		await resolveMarkdown({ processor: satteri({ features: { definitionList: false } }) }),
		(r) => r.features.definitionList === false && r.features.headingAttributes === true,
	],
	[
		"the default is filled in when the project says nothing",
		await resolveMarkdown({}),
		(r) =>
			r.features.headingAttributes === true &&
			r.features.definitionList === true &&
			r.features.superscript === undefined &&
			r.features.subscript === undefined &&
			r.shiki.defaultColor === false,
	],
];

for (const [label, result, holds] of overrides) {
	if (holds(result)) {
		console.log(`ok   override: ${label}`);
	} else {
		console.error(`FAIL override: ${label}, got ${JSON.stringify(result)}`);
		failed++;
	}
}

// A package name has to resolve to the stylesheet through its `style` field, never to the JS a
// package like `@fylgja/tokens` also ships. Everything else in the list is skipped quietly: a
// package that is not installed, a Fylgja package that is JS only, and anything outside the scope,
// which stays the project's own call to make.
const injected = [];
const warnings = [];
await fylgja({
	autoInclude: [
		"@fylgja/tokens",
		"@fylgja/base",
		"@fylgja/not-installed",
		"@fylgja/snap-slider",
		"bootstrap",
	],
	markdown: false,
	mdx: false,
	sitemap: false,
}).hooks["astro:config:setup"]({
	config: {
		root: new URL("./", import.meta.url),
		srcDir: new URL("src/", import.meta.url),
		integrations: [],
		markdown: { shikiConfig: { themes: {} }, processor: { name: "satteri", options: {} } },
	},
	updateConfig: (config) => config,
	injectScript: (stage, content) => injected.push(content),
	logger: { warn: (message) => warnings.push(message), debug: () => {} },
});

const expected = ['import "@fylgja/tokens/css/index.css";', 'import "@fylgja/base/index.css";'];

if (JSON.stringify(injected) === JSON.stringify(expected)) {
	console.log("ok   autoInclude: package names resolve to the stylesheet, not the JS");
	console.log("ok   autoInclude: a package that is not installed is skipped");
	console.log("ok   autoInclude: a Fylgja package without a stylesheet is skipped");
} else {
	console.error(`FAIL expected ${JSON.stringify(expected)}, got ${JSON.stringify(injected)}`);
	failed += 3;
}

if (warnings.length === 0) {
	console.log("ok   autoInclude: a package outside the Fylgja scope is skipped, without complaining");
} else {
	console.error(`FAIL expected no warnings, got ${JSON.stringify(warnings)}`);
	failed++;
}

if (failed > 0) {
	console.error(`\n${failed} check(s) failed`);
	process.exit(1);
}

console.log("\nall checks passed");
