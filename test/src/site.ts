import type { MarkdownHeading } from "astro";

export const siteName = "Fylgja Astro";

export interface NavLink {
	label: string;
	href: string;
}

export const nav: NavLink[] = [
	{ label: "Components", href: "/components/" },
	{ label: "Markdown", href: "/markdown/" },
	{ label: "MDX", href: "/mdx/" },
];

export interface ComponentPage extends NavLink {
	description: string;
}

export const components: ComponentPage[] = [
	{ label: "Accordion", href: "/components/accordion/", description: "Details that open one at a time, and a FAQ for search engines." },
	{ label: "Breadcrumbs", href: "/components/breadcrumbs/", description: "The trail to the current page, built from the URL." },
	{ label: "Collection", href: "/components/collection/", description: "Covers to sort, filter and page through in a lightbox." },
	{ label: "Menu", href: "/components/menu/", description: "A dropdown of links and actions." },
	{ label: "Modal", href: "/components/modal/", description: "A dialog opened from a button." },
	{ label: "Offcanvas", href: "/components/offcanvas/", description: "A panel that slides in from the side." },
	{ label: "Pagination", href: "/components/pagination/", description: "Page links for a route that uses paginate()." },
	{ label: "Search", href: "/components/search/", description: "A search dialog on Pagefind or a JSON index." },
	{ label: "Share", href: "/components/share/", description: "The share sheet, copy link and email, with room for more." },
	{ label: "Tabs", href: "/components/tabs/", description: "Tabs with a panel each, with keyboard support." },
	{ label: "Theme toggle", href: "/components/theme-toggle/", description: "Switch between light and dark, or follow the system." },
	{ label: "Toc", href: "/components/toc/", description: "A table of contents from the headings of a page." },
];

export const sidebar: { label: string; links: NavLink[] }[] = [
	{
		label: "Getting started",
		links: [{ label: "Introduction", href: "/" }],
	},
	{
		label: "Components",
		links: [{ label: "Overview", href: "/components/" }, ...components],
	},
	{
		label: "Markdown",
		links: [
			{ label: "Markdown plugins", href: "/markdown/" },
			{ label: "MDX", href: "/mdx/" },
			{ label: "Own layout", href: "/own-layout/" },
		],
	},
	{
		label: "Layout",
		links: [
			{ label: "Head props", href: "/layout/head/" },
			{ label: "Own main", href: "/layout/own-main/" },
		],
	},
];

/**
 * @param text
 * @returns The text as an id, like `share-menu`.
 */
export const slugify = (text: string) =>
	text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

/**
 * @param titles The titles of the demos on a page, in order.
 * @returns The headings for the table of contents.
 */
export const headingsOf = (titles: string[]): MarkdownHeading[] =>
	titles.map((text) => ({ depth: 2, slug: slugify(text), text }));

/**
 * @param href
 * @param pathname The path of the current page.
 * @param exact Only match the page itself, or the pages under it for a component page.
 * @returns Whether the link points at the current page, or a section it is in.
 */
export const isCurrent = (href: string, pathname: string, exact = false) => {
	if (href === "/" || (exact && href === "/components/")) return pathname === href;
	return pathname.startsWith(href);
};
