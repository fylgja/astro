import { highlight, toTerms } from "./search-json.js";

const DEBOUNCE = 150;

// Pagefind loads the details of a page with a request of its own.
const PAGES_PER_BATCH = 5;

/**
 * Reads an excerpt from Pagefind, which is escaped HTML with a `<mark>` around every match.
 * @param {string} html
 * @returns {import("./search-json.js").TextPart[]}
 */
function parseExcerpt(html) {
	const { body } = new DOMParser().parseFromString(html, "text/html");
	return [...body.childNodes].map((node) => ({
		text: node.textContent,
		match: node.nodeName === "MARK",
	}));
}

/**
 * Turns one page into results, the sections with the most matches first when there are too many.
 * @param {object} page The data of a Pagefind result.
 * @param {string[]} terms
 * @param {number} maxPerPage
 * @returns {import("./search-json.js").SearchResult[]}
 */
function toResults(page, terms, maxPerPage) {
	const title = page.meta.title ?? page.url;
	const sections = page.sub_results?.length ? page.sub_results : [page];
	const strongest = new Set(
		sections
			.toSorted((a, b) => (b.locations?.length ?? 0) - (a.locations?.length ?? 0))
			.slice(0, maxPerPage),
	);

	return sections
		.filter((section) => strongest.has(section))
		.map((section) => ({
			url: section.url,
			title: highlight(title, terms),
			heading: section.url === page.url ? undefined : highlight(section.title, terms),
			text: parseExcerpt(section.excerpt),
			label: page.meta.label,
		}));
}

/**
 * Searches a Pagefind index, which only downloads the parts a query needs.
 * @param {string} url The `pagefind.js` in the bundle.
 * @returns {(query: string, limits: import("./search-json.js").SearchLimits) => Promise<import("./search-json.js").SearchResult[] | null>}
 *   Resolves to null when a newer search took over.
 */
export function createSource(url) {
	/** @type {Promise<any> | undefined} */
	let pagefind;

	return async (query, { maxResults, maxPerPage }) => {
		pagefind ??= import(/* @vite-ignore */ new URL(url, document.baseURI).href);

		let api;
		try {
			api = await pagefind;
		} catch (error) {
			pagefind = undefined;
			throw error;
		}

		// No options object, older versions mark it as a preload and then return no results.
		const search = await api.debouncedSearch(query, undefined, DEBOUNCE);
		if (!search) return null;

		const terms = toTerms(query);
		const results = [];
		for (let at = 0; at < search.results.length && results.length < maxResults; at += PAGES_PER_BATCH) {
			const batch = search.results.slice(at, at + PAGES_PER_BATCH);
			const pages = await Promise.all(batch.map((result) => result.data()));
			results.push(...pages.flatMap((page) => toResults(page, terms, maxPerPage)));
		}

		return results.slice(0, maxResults);
	};
}
