import { existsSync } from "node:fs";
import { readdir, readFile, rm } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "astro";

import fylgja from "@fylgja/astro";
import { searchRecords } from "@fylgja/astro/components/search-json.js";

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
			["scoped component styles", /<a href="#main"[^>]* data-astro-cid-/],
			["layout built on the packaged one", '<main id="main" class="container flex-col gap"'],
			["head slot", '<script type="speculationrules">'],
			["open graph from Head", '<meta property="og:site_name" content="Fylgja Astro">'],
			["canonical from Head", '<link rel="canonical" href="https://example.com/">'],
			["lang and dir", '<html lang="en" dir="ltr" data-theme="auto">'],
			["og:url follows the canonical", '<meta property="og:url" content="https://example.com/">'],
			["summary card without an image", '<meta name="twitter:card" content="summary">'],
			["no og:locale for a language without a region", /^(?![\s\S]*og:locale)/],
			["sitemap linked when the integration is present", '<link rel="sitemap" href="/sitemap-index.xml">'],
			["theme restore survives a blocked localStorage", /data-key="theme-preference">\{try\{.*\}catch\{\}\}<\/script>/],
			["color-scheme meta lists both schemes", /<meta name="color-scheme" content="light dark">/],
			["theme init script in the head", /<head>.*data-key="theme-preference".*<\/head>/s],
			["no breadcrumbs on the home page", /^(?![\s\S]*class="breadcrumbs")/],
		],
	},
	{
		file: "components/collection/index.html",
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
			["groups and tags get their own heading", /<optgroup[^>]* label="Series".*value="group:Animals".*<optgroup[^>]* label="Genres".*value="tag:Folk"/s],
			["sorted by group, then year", /class="[^"]*grouped.*data-title="Zebra".*data-title="Aardvark".*data-title="Apple"/s],
			["a draft is last and hidden", /class="[^"]*grouped.*data-title="Apple".*<li[^>]*data-title="Early bird"[^>]* data-draft[^>]* hidden/s],
			["a draft is not counted", /class="[^"]*grouped.*3 items/s],
			["a draft adds no tag or group", /^(?![\s\S]*value="(?:tag:Unreleased|group:Soon)")/],
			["drafts in the filter", /<option[^>]* value="draft"[^>]*>Coming up<\/option>/],
			["close button targets its own dialog", /<dialog[^>]* id="(collection-[^"]+)".*commandfor="\1"/s],
		],
	},
	{
		file: "components/search/index.html",
		expect: [
			["pagefind by default when the integration builds it", /<fylgja-search[^>]* data-source="pagefind"[^>]* data-src="\/pagefind\/pagefind\.js"/],
			["a source prop wins", /<fylgja-search[^>]* data-source="json"[^>]* data-src="\/search\.json"/],
			["the dialog stays out of the pagefind index", /<fylgja-search[^>]* data-pagefind-ignore="all"/],
			["input tied to its results", /<input[^>]* role="combobox"[^>]* aria-controls="(search-[^"]+)".*<div[^>]* id="\1"[^>]* role="listbox"/s],
			["icon variant has a name but no visible label", /<button[^>]* class="search-open --icon"[^>]* aria-label="Search"[^>]* title="Search"[^>]*>\s*<svg[^>]*>.*?<\/svg>\s*<\/button>\s*<dialog id="icon-search"/s],
			["shortcut off", /<fylgja-search(?![^>]* data-shortcut)[^>]* data-src="\/search\.json"/],
			["result template in the dialog", /<dialog.*<template[^>]*>.*role="option".*<\/template>.*<\/dialog>/s],
		],
	},
	{
		file: "pagefind/pagefind.js",
		expect: [["pagefind bundle written after the build", "debouncedSearch"]],
	},
	{
		file: "components/share/index.html",
		expect: [
			["share element", /<fylgja-share[^>]* data-url="https:\/\/example.com\/a page\?x=1&amp;y=2"/],
			["menu trigger with an icon", /<button[^>]* popovertarget="(menu-[^"]+)"[^>]* aria-label="Share".*<menu[^>]* id="\1"[^>]* popover/s],
			["native item stays open for the script", /<button[^>]* type="button" data-share-native[^>]*>.*Share via…/s],
			["copy item", /data-share-copy[^>]*>.*Copy link/s],
			["email encodes the values", "mailto:?subject=A%20%26%20B&amp;body=Some%20text%0A%0Ahttps%3A%2F%2Fexample.com%2Fa%20page%3Fx%3D1%26y%3D2"],
			["email stays in the tab", /href="mailto:[^"]*"(?![^>]*target)/],
			["single native button", /<button[^>]* aria-label="Share this page"[^>]*data-share-native/],
			["single link renders without a menu", /<a[^>]* aria-label="Share via Bluesky"[^>]* class="single-bluesky"[^>]* href="https:\/\/bsky.app/],
			["a custom label on a single link is used as is", /<a[^>]* aria-label="Post to Bluesky"[^>]* class="single-bluesky-label"/],
			["single copy button names the action", /<button[^>]* aria-label="Copy link"[^>]* class="single-copy"[^>]*data-share-copy/],
			["email without text is the link alone", /class="single-email"[^>]* href="mailto:\?subject=No%20text&amp;body=https%3A%2F%2Fexample.com%2F"/],
			["no options render nothing", /^(?![\s\S]*data-title="Nothing")/],
			["extra links", "https://www.reddit.com/submit?url="],
			["extra links open in a new tab", /href="https:\/\/www.reddit.com[^"]*" target="_blank"/],
			["custom labels", "Copy the link"],
			["copied label", 'data-copied-label="Copied"'],
		],
	},
	{
		file: "components/menu/index.html",
		expect: [
			["menu with a text trigger", /<button type="button" popovertarget="menu-[^"]+"><span>File options<\/span>/],
			["menus need no invoker commands", /^(?![\s\S]*command="(toggle|hide)-popover")/],
			["menu link", /<menu[^>]*><li><a[^>]* href="\/components\/"[^>]* class="btn w-full align"/],
			["menu buttons rely on the base button styles", /<button[^>]* data-action="delete" class="w-full align"/],
			["external menu link", /href="https:\/\/fylgja.dev\/ui\/" target="_blank"/],
			["menu separator", /<li[^>]*><hr/],
			["button closes the menu", /popovertarget="menu-[^"]+" popovertargetaction="hide" data-action="delete"/],
			["button that stays open", /type="button"[^>]*><span data-menu-label[^>]*>Keep open/],
			["slotted menu item", /Slotted item<\/button><\/li>\s*<\/menu>/],
			["icon trigger gets a label", /aria-label="More actions" title="More actions"[^>]*><svg/],
			["menu position", "--popover-position: block-end span-inline-start"],
		],
	},
	{
		file: "components/modal/index.html",
		expect: [
			["modal trigger", /<button type="button" commandfor="(modal-[^"]+)" command="show-modal"[^>]*>Open modal<.*<dialog id="\1" closedby="any" aria-labelledby="\1-title"/s],
			["modal without a trigger", /command="show-modal">Opened from elsewhere<\/button>\s*<dialog id="external"/],
		],
	},
	{
		file: "components/offcanvas/index.html",
		expect: [
			["offcanvas", /<dialog id="settings"[^>]* class="offcanvas open:flex flex-col clip"/],
			["offcanvas from the start", /<dialog id="offcanvas-[^"]+"[^>]* class="offcanvas open:flex flex-col clip --start"/],
			["offcanvas without padding on the sides of the body", /<dialog id="edge-menu"[^>]* style="--p: 0; --dialog-px: 0"/],
			["offcanvas body scrolls", /class="flex-auto scroll-y scroll-mask"/],
		],
	},
	{
		file: "components/accordion/index.html",
		expect: [
			["exclusive accordion", /<details name="accordion-[^"]+" open/],
			["accordion html content", "details elements</a>"],
			["faq schema", /"@type":"FAQPage".*"name":"Does it need JavaScript\?"/],
			["schema cannot end its script early", /"text":"Yes, [^"]*\\u003c\/script>/],
			["independent accordion", /<details class="flow-none">/],
		],
	},
	{
		file: "components/tabs/index.html",
		expect: [
			["tabs from slots", /aria-selected="true"[^>]*>Overview<.*<div role="tabpanel"[^>]*><p[^>]*>Fylgja is a lightweight/s],
			["slot name from the label", "Install the packages you need"],
			["tab panel from content", "<p>Write plain HTML"],
			["hidden panels", /aria-labelledby="tabs-[^"]+-tab-1" tabindex="0" hidden/],
			["vertical tabs", /aria-orientation="vertical"/],
			["selected index", /aria-selected="false"[^>]*>Profile<.*aria-selected="true"[^>]*>Security</s],
			["tabs without options leave the data hooks out", /<fylgja-tabs(?![^>]*data-tabs-)[^>]* class="block">/],
			["sync group", /<fylgja-tabs data-tabs-group="package-manager" data-tabs-persist="local" data-tabs-key="package-manager"/],
			["tab value from the slot name", /data-tabs-value="pnpm"[^>]*>pnpm</],
			["explicit tab value beats the label", /data-tabs-value="yarn"[^>]*>Yarn classic</],
			["an out of range selected picks the last tab", /aria-selected="false" data-tabs-value="first" tabindex="-1"[^>]*>First<.*aria-selected="true" data-tabs-value="last"[^>]*>Last</s],
			["the clamped panel is shown", /aria-labelledby="tabs-[^"]+-tab-1" tabindex="0"(?! hidden)[^>]*><p>The last panel/],
		],
	},
	{
		file: "components/theme-toggle/index.html",
		expect: [
			["icon button", /<button type="button" aria-label="Dark mode" title="Dark mode" aria-pressed="false"[^>]*>\s*<svg class="sun-and-moon/],
			["moon mask is unique", /<mask class="moon" id="(theme-moon-[^"]+)".*mask="url\(#\1\)"/s],
			["select labels", /<option value="auto"[^>]*>System<\/option>/],
		],
	},
	{
		file: "components/breadcrumbs/index.html",
		expect: [
			["crumbs from the url", /<ol class="breadcrumbs hidden md:flex">.*href="\/">Home<.*href="\/components\/">Components<.*aria-current="page"[^>]*>Breadcrumbs</s],
			["custom crumbs", /aria-label="Custom trail".*Root.*aria-current="page"[^>]*>Custom/s],
			["breadcrumb schema", /"@type":"BreadcrumbList".*"position":1,"name":"Home","item":"https:\/\/example.com\/"/],
			["style on the nav", /<nav aria-label="Breadcrumb" style="--my: 0 var\(--size-6\)">/],
			["back link to the parent on small screens", /<a href="\/components\/" aria-label="Go back to Components" class="inline-flex align gap-sm md:hidden">.*<span>Components<\/span>/s],
			["custom back label", 'aria-label="Back to Root"'],
		],
	},
	{
		file: "components/breadcrumbs/intro.html/index.html",
		expect: [
			[
				"an html extension is stripped, not dropped",
				/href="\/components\/breadcrumbs\/">Breadcrumbs<.*href="\/components\/breadcrumbs\/intro.html\/" aria-current="page">Intro</s,
			],
		],
	},
	{
		file: "components/toc/index.html",
		expect: [
			["toc nesting", /href="#intro">Intro<\/a><ul[^>]*><li[^>]*><a href="#details">/],
			["toc depth limit", /^(?![\s\S]*href="#too-deep")/],
			["collapsible toc", /<details[^>]*><summary[^>]*>\s*Contents\s*<\/summary>/],
			["toc summary class and label slot", /<summary class="btn w-full"[^>]*>\s*<span[^>]*>Jump to<\/span>/],
			["toc indent", /style="--toc-indent: 1.5rem"[\s\S]*--px: var\(--toc-indent, 1rem\) 0/],
			["toc of the page", /href="#nested-list">Nested list</],
		],
	},
	{
		file: "components/pagination/index.html",
		expect: [
			["first page current", /<a href="\/components\/pagination\/?"[^>]* aria-current="page"/],
			["gap before the last page", /href="\/components\/pagination\/2"[^>]*>2<.*….*href="\/components\/pagination\/10"[^>]*>10</s],
			["previous disabled on the first page", /<a aria-label="Previous page" aria-disabled="true"/],
			["next link", /<a href="\/components\/pagination\/2" rel="next"/],
		],
	},
	{
		file: "components/pagination/5/index.html",
		expect: [
			["siblings around the current page", /href="\/components\/pagination\/4"[^>]*>4<.*aria-current="page"[^>]*>5<.*href="\/components\/pagination\/6"[^>]*>6</s],
			["first page links to the base", /href="\/components\/pagination\/?"[^>]*>1</],
			["gaps on both sides", /1<.*….*4<.*6<.*….*10</s],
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
		expect: [
			["the layout named in frontmatter is used", '<main id="main" class="container flex-col gap"'],
			["toc from the markdown headings", /aria-label="On this page"/],
		],
	},
	{
		file: "mdx/index.html",
		expect: [["a layout named in mdx frontmatter is used", '<main id="main" class="container flex-col gap"']],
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
			["author from frontmatter", '<meta name="author" content="Jane Doe">'],
			["page type from frontmatter", '<meta property="og:type" content="article">'],
		],
	},
	{
		file: "layout/head/index.html",
		expect: [
			["a string canonical is resolved against site", '<link rel="canonical" href="https://example.com/layout/canonical-target/">'],
			["og:url uses the canonical", '<meta property="og:url" content="https://example.com/layout/canonical-target/">'],
			["og:locale from lang", '<meta property="og:locale" content="nl_NL">'],
			["lang on html", '<html lang="nl-NL"'],
			["forwarded page type", '<meta property="og:type" content="article">'],
			["absolute image url", /<meta property="og:image" content="https:\/\/example.com\/_astro\/pixel\.[^"]+\.png">/],
			["image width from ImageMetadata", '<meta property="og:image:width" content="1">'],
			["image height from ImageMetadata", '<meta property="og:image:height" content="1">'],
			["image alt", '<meta property="og:image:alt" content="A single pixel">'],
			["large card with an image", '<meta name="twitter:card" content="summary_large_image">'],
			["twitter site", '<meta name="twitter:site" content="@fylgja">'],
			["author separate from publisher", /<meta name="publisher" content="Fylgja">\s*<meta name="author" content="Jane Doe">/],
			["custom main id without the container", /<main id="content"(?! class)/],
		],
	},
	{
		file: "layout/own-main/index.html",
		expect: [
			["no main from the layout", /<body>\s*<div class="container">\s*<main id="own-main">/],
			["only one main", /^(?![\s\S]*<main[\s\S]*<main)/],
			["canonical left out", /^(?![\s\S]*rel="canonical")/],
			["og:url falls back to the page", '<meta property="og:url" content="https://example.com/layout/own-main/">'],
			["sitemap opted out", /^(?![\s\S]*rel="sitemap")/],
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

/**
 * Searches a fixed set of records.
 * @param {string} query
 * @param {number} [maxPerPage]
 * @returns {string[]} The URLs of the results, best first.
 */
const searchUrls = (query, maxPerPage = 3) =>
	searchRecords(
		[
			{ u: "/media-card/", t: "Media card", c: "A card with an image.", g: ["card"] },
			{ u: "/card/", t: "Card", c: "Groups content.", k: ["panel"] },
			{ u: "/card/#install", t: "Card", h: "Install", c: "Run npm." },
			{ u: "/form/", t: "Form", c: "Inputs in a card." },
			{ u: "/form/#a", t: "Form", h: "Border one", c: "" },
			{ u: "/form/#b", t: "Form", h: "Border two", c: "" },
		],
		query,
		{ maxResults: 20, maxPerPage },
	).map(({ url }) => url);

for (const [label, actual, expected] of [
	["the page named for the query comes first, without its sections", searchUrls("card"), ["/card/", "/media-card/", "/form/"]],
	["every term has to match", searchUrls("card image"), ["/media-card/"]],
	["a heading links to its section", searchUrls("install"), ["/card/#install"]],
	["a longer form finds a keyword", searchUrls("panels"), ["/card/"]],
	["sections of one page are capped", searchUrls("border", 1), ["/form/#a"]],
	["regex characters are plain text", searchUrls("(.*"), []],
	["only spaces finds nothing", searchUrls("  "), []],
]) {
	if (JSON.stringify(actual) === JSON.stringify(expected)) {
		console.log(`ok   search: ${label}`);
	} else {
		console.error(`FAIL search: ${label}, got ${JSON.stringify(actual)}`);
		failed++;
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

	for (const [label, layer] of [
		["tokens", "theme"],
		["base", "base"],
		["card", "components"],
		["utilities", "utilities"],
	]) {
		if (css.includes(`@layer ${layer}`)) {
			console.log(`ok   autoInclude: ${label} sits in the ${layer} layer`);
		} else {
			console.error(`FAIL ${label} css is not in the ${layer} layer`);
			failed++;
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

/**
 * Reads every stylesheet a built page links to.
 * @param {string} html
 * @returns {Promise<string>} The stylesheets joined together.
 */
async function linkedCss(html) {
	const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(([, path]) =>
		readFile(new URL(`dist${path}`, import.meta.url), "utf8"),
	);
	return (await Promise.all(sheets)).join("");
}

const indexCss = await linkedCss(index);

if (/a\[data-astro-cid-[^\]]+\]\{clip-path:inset\(50%\)/.test(indexCss) && !indexCss.includes("clip:rect")) {
	console.log("ok   skip link: hidden with clip-path");
} else {
	console.error("FAIL skip link: expected clip-path: inset(50%), without the deprecated clip");
	failed++;
}

// Head restores `data-theme` on every page, so the color scheme for it cannot ride along with the
// ThemeToggle styles.
const ownLayout = await readFile(new URL("dist/own-layout/index.html", import.meta.url), "utf8");
if (/\[data-theme="?dark"?\]\{color-scheme:\s?dark\}/.test(await linkedCss(ownLayout))) {
	console.log("ok   theme: color scheme on a page without a ThemeToggle");
} else {
	console.error("FAIL theme: color scheme is missing on a page without a ThemeToggle");
	failed++;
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
			if (!partial.markdown) return resolved;
			resolved = {
				...resolved,
				markdown: { ...resolved.markdown, shikiConfig: { ...resolved.markdown.shikiConfig, ...partial.markdown?.shikiConfig } },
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
const autoIncludeConfig = {
	root: new URL("./", import.meta.url),
	srcDir: new URL("src/", import.meta.url),
	integrations: [],
	markdown: { shikiConfig: { themes: {} }, processor: { name: "satteri", options: {} } },
};
await fylgja({
	autoInclude: [
		"@fylgja/tokens",
		"@fylgja/base",
		"@fylgja/not-installed",
		"@fylgja/snap-slider",
		"bootstrap",
	],
	layer: false,
	markdown: false,
	mdx: false,
	sitemap: false,
}).hooks["astro:config:setup"]({
	config: autoIncludeConfig,
	updateConfig: () => autoIncludeConfig,
	injectScript: (stage, content) => injected.push(content),
	logger: { warn: (message) => warnings.push(message), debug: () => {} },
});

const THEME_CSS = 'import "@fylgja/astro/components/theme.css";';
const stylesheets = injected.filter((content) => content !== THEME_CSS);
const expected = ['import "@fylgja/tokens/css/index.css";', 'import "@fylgja/base/index.css";'];

if (injected.includes(THEME_CSS)) {
	console.log("ok   theme: the color scheme stylesheet is injected");
} else {
	console.error(`FAIL theme: expected ${THEME_CSS}, got ${JSON.stringify(injected)}`);
	failed++;
}

if (JSON.stringify(stylesheets) === JSON.stringify(expected)) {
	console.log("ok   autoInclude: package names resolve to the stylesheet, not the JS");
	console.log("ok   autoInclude: a package that is not installed is skipped");
	console.log("ok   autoInclude: a Fylgja package without a stylesheet is skipped");
} else {
	console.error(`FAIL expected ${JSON.stringify(expected)}, got ${JSON.stringify(stylesheets)}`);
	failed += 3;
}

if (warnings.length === 0) {
	console.log("ok   autoInclude: a package outside the Fylgja scope is skipped, without complaining");
} else {
	console.error(`FAIL expected no warnings, got ${JSON.stringify(warnings)}`);
	failed++;
}

// Generated ids have to be unique on a page and the same in every build, so a rebuild does not
// change the HTML of pages that did not change.
/**
 * @param {URL} dir A build output folder.
 * @returns {Promise<Map<string, string[]>>} The id attributes of every page, by path.
 */
async function idsOf(dir) {
	const files = (await readdir(dir, { recursive: true, withFileTypes: true }))
		.filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
		.map((entry) => relative(fileURLToPath(dir), join(entry.parentPath, entry.name)))
		.sort();
	const ids = new Map();
	for (const file of files) {
		const html = await readFile(new URL(file, dir), "utf8");
		ids.set(file, [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id));
	}
	return ids;
}

const firstBuild = await idsOf(new URL("dist/", import.meta.url));
const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/;
const random = [...firstBuild].flatMap(([file, ids]) => ids.filter((id) => uuid.test(id)).map((id) => `${file}#${id}`));
const duplicates = [...firstBuild].flatMap(([file, ids]) =>
	ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `${file}#${id}`),
);

if (random.length === 0) {
	console.log("ok   ids: no random ids");
} else {
	console.error(`FAIL ids: random ids remain, ${random.join(", ")}`);
	failed++;
}

if (duplicates.length === 0) {
	console.log("ok   ids: unique on every page");
} else {
	console.error(`FAIL ids: duplicated, ${duplicates.join(", ")}`);
	failed++;
}

const againDir = new URL("dist-again/", import.meta.url);
await build({ root: fileURLToPath(new URL("./", import.meta.url)), outDir: fileURLToPath(againDir), logLevel: "silent" });
const secondBuild = await idsOf(againDir);
await rm(againDir, { recursive: true, force: true });

if (JSON.stringify([...firstBuild]) === JSON.stringify([...secondBuild])) {
	console.log("ok   ids: identical between builds");
} else {
	console.error("FAIL ids: a second build produced different ids");
	failed++;
}

// The default source of the Search component follows the option that builds the index.
for (const [search, expected] of [
	[undefined, "json"],
	[{ pagefind: false }, "json"],
	[{ pagefind: true }, "pagefind"],
]) {
	const define = {};
	await fylgja({ search, markdown: false, mdx: false, sitemap: false, autoInclude: false }).hooks["astro:config:setup"]({
		config: autoIncludeConfig,
		updateConfig: (partial) => {
			Object.assign(define, partial.vite?.define);
			return autoIncludeConfig;
		},
		injectScript: () => {},
		logger: { warn: () => {}, debug: () => {} },
	});

	if (define.__FYLGJA_SEARCH_SOURCE__ === JSON.stringify(expected)) {
		console.log(`ok   search: ${JSON.stringify(search)} defaults to ${expected}`);
	} else {
		console.error(`FAIL search: ${JSON.stringify(search)} gave ${define.__FYLGJA_SEARCH_SOURCE__}`);
		failed++;
	}
}

// The Lightning CSS warning for the scroll marker pseudo-classes is dropped, nothing else is.
const vitePlugins = [];
const viteConfig = { root: new URL("./", import.meta.url), integrations: [], markdown: {} };
await fylgja({ markdown: false, mdx: false, sitemap: false, autoInclude: false }).hooks["astro:config:setup"]({
	config: viteConfig,
	updateConfig: (partial) => {
		vitePlugins.push(...(partial.vite?.plugins ?? []));
		return viteConfig;
	},
	injectScript: () => {},
	logger: { warn: () => {}, debug: () => {} },
});

const viteWarnings = [];
const viteLogger = { warn: (message) => viteWarnings.push(message) };
for (const plugin of vitePlugins) plugin.configResolved?.({ logger: viteLogger });
viteLogger.warn("[lightningcss minify] 'target-current' is not recognized as a valid pseudo-class.");
viteLogger.warn("[lightningcss minify] 'hovr' is not recognized as a valid pseudo-class.");

if (viteWarnings.length === 1 && viteWarnings[0].includes("hovr")) {
	console.log("ok   vite: the scroll marker pseudo-class warning is dropped, others stay");
} else {
	console.error(`FAIL vite: expected only the hovr warning, got ${JSON.stringify(viteWarnings)}`);
	failed++;
}

// With layers, every page imports one virtual stylesheet that maps each package to its layer.
const layeredInjected = [];
const layeredPlugins = [];
await fylgja({
	autoInclude: ["@fylgja/tokens", "@fylgja/base/index.css", "@fylgja/card", "@fylgja/utilities"],
	markdown: false,
	mdx: false,
	sitemap: false,
}).hooks["astro:config:setup"]({
	config: autoIncludeConfig,
	updateConfig: (partial) => {
		layeredPlugins.push(...(partial.vite?.plugins ?? []));
		return autoIncludeConfig;
	},
	injectScript: (stage, content) => layeredInjected.push(content),
	logger: { warn: () => {}, debug: () => {} },
});

const stylesPlugin = layeredPlugins.find((plugin) => plugin.name === "fylgja:layered-stylesheet");
const stylesId = stylesPlugin?.resolveId("virtual:fylgja/styles.css");
const layeredCss = stylesId ? stylesPlugin.load(stylesId) : "";
const layerLines = layeredCss.split("\n");

if (
	JSON.stringify(layeredInjected.filter((line) => line !== THEME_CSS)) ===
		JSON.stringify(['import "virtual:fylgja/styles.css";']) &&
	layerLines[0] === "@layer theme, base, components, utilities;" &&
	/^@import ".+tokens\/css\/index\.css" layer\(theme\);$/.test(layerLines[1]) &&
	/^@import ".+base\/index\.css" layer\(base\);$/.test(layerLines[2]) &&
	/^@import ".+card\/.+\.css" layer\(components\);$/.test(layerLines[3]) &&
	/^@import ".+utilities\/.+\.css" layer\(utilities\);$/.test(layerLines[4])
) {
	console.log("ok   layer: one virtual stylesheet, packages mapped to theme, base, components, utilities");
} else {
	console.error(`FAIL layer: got ${JSON.stringify({ layeredInjected, layeredCss })}`);
	failed++;
}

// Astro escapes a `\0` in the dev style tag, so Vite would not match it and load the styles twice.
// The client also requests the id, so it has to be a file that Vite can serve.
if (stylesId && existsSync(stylesId)) {
	console.log("ok   layer: the virtual stylesheet resolves to a file, so dev loads it once");
} else {
	console.error(`FAIL layer: the virtual stylesheet id is ${JSON.stringify(stylesId)}`);
	failed++;
}

// The Base layout links the sitemap from a define, which has to follow the final integrations.
/**
 * Runs the setup and done hooks against a fake config.
 * @param {object} options Options for the Fylgja integration.
 * @param {object} config Overrides for the fake config.
 * @returns {Promise<string>} The value the define would replace the global with.
 */
async function sitemapDefine(options, config) {
	const base = {
		site: "https://example.com",
		base: "/",
		root: new URL("./", import.meta.url),
		srcDir: new URL("src/", import.meta.url),
		integrations: [],
		markdown: { shikiConfig: { themes: {} }, processor: { name: "satteri", options: {} } },
		...config,
	};
	const integration = fylgja({ markdown: false, mdx: false, autoInclude: false, ...options });
	const plugins = [];
	const added = [];

	await integration.hooks["astro:config:setup"]({
		config: base,
		updateConfig: (partial) => {
			if (partial.integrations) added.push(...partial.integrations);
			if (partial.vite) plugins.push(...partial.vite.plugins);
			return base;
		},
		injectScript: () => {},
		logger: { warn: () => {}, debug: () => {} },
	});
	integration.hooks["astro:config:done"]({ config: { ...base, integrations: [...base.integrations, ...added] } });

	return plugins.find((plugin) => plugin.name === "fylgja:sitemap-define").config().define.__FYLGJA_SITEMAP__;
}

const sitemapCases = [
	["sitemap added by Fylgja is linked", await sitemapDefine({}, {}), '"/sitemap-index.xml"'],
	["no sitemap integration, no link", await sitemapDefine({ sitemap: false }, {}), "null"],
	["no site, no link", await sitemapDefine({}, { site: undefined }), "null"],
	[
		"a project sitemap is linked",
		await sitemapDefine({ sitemap: false }, { integrations: [{ name: "@astrojs/sitemap" }] }),
		'"/sitemap-index.xml"',
	],
	[
		"the base and filename are followed",
		await sitemapDefine({ sitemap: { filenameBase: "map" } }, { base: "/docs" }),
		'"/docs/map-index.xml"',
	],
];

for (const [label, got, want] of sitemapCases) {
	if (got === want) {
		console.log(`ok   sitemap: ${label}`);
	} else {
		console.error(`FAIL sitemap: ${label}, expected ${want}, got ${got}`);
		failed++;
	}
}

if (failed > 0) {
	console.error(`\n${failed} check(s) failed`);
	process.exit(1);
}

console.log("\nall checks passed");
