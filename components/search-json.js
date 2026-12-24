/** @typedef {import("./Search.astro").SearchRecord} SearchRecord */

/**
 * @typedef {object} TextPart
 * @property {string} text
 * @property {boolean} [match] Whether this part matched the query.
 */

/**
 * @typedef {object} SearchResult
 * @property {string} url
 * @property {TextPart[]} title
 * @property {TextPart[]} [heading]
 * @property {TextPart[]} text
 * @property {string} [label]
 */

/**
 * @typedef {object} SearchLimits
 * @property {number} maxResults
 * @property {number} maxPerPage
 */

const SNIPPET_LENGTH = 190;
const SNIPPET_LEAD = 70;

// Long enough that "ui" does not match "building".
const MIN_STEM_LENGTH = 4;

/**
 * @param {string} query
 * @returns {string[]} The lowercase words of the query.
 */
export const toTerms = (query) => query.toLowerCase().split(/\s+/).filter(Boolean);

/**
 * @param {string} text
 * @param {string[]} terms
 * @returns {TextPart[]} The text, split where a term matches.
 */
export function highlight(text, terms) {
	if (!terms.length) return [{ text }];

	const pattern = terms
		.toSorted((a, b) => b.length - a.length)
		.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
		.join("|");

	// A capture group keeps the matches in the split, at every odd index.
	return text
		.split(new RegExp(`(${pattern})`, "gi"))
		.map((part, index) => ({ text: part, match: index % 2 === 1 }))
		.filter((part) => part.text);
}

/**
 * @param {string} text
 * @param {string[]} terms
 * @returns {string} The text around the first match, so it shows why the record matched.
 */
function snippet(text, terms) {
	const haystack = text.toLowerCase();
	const found = terms.map((term) => haystack.indexOf(term)).filter((index) => index !== -1);
	const at = found.length ? Math.min(...found) : 0;
	const start = at < SNIPPET_LEAD + 20 ? -1 : text.indexOf(" ", at - SNIPPET_LEAD);
	const from = start === -1 || start > at ? 0 : start + 1;
	const cut = text.slice(from, from + SNIPPET_LENGTH);

	return from ? `…${cut}` : cut;
}

/**
 * Matches on the start of a word, so a page that claims "install" is found by "installing".
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function sameWord(a, b) {
	const [short, long] = a.length <= b.length ? [a, b] : [b, a];
	return short.length >= MIN_STEM_LENGTH && long.startsWith(short);
}

/**
 * @param {string[]} words
 * @param {string} term
 * @returns {boolean}
 */
const claims = (words, term) => words.some((word) => word.includes(term) || sameWord(term, word));

/**
 * @param {string[]} [words]
 * @returns {string[]}
 */
const lower = (words = []) => words.map((word) => word.toLowerCase());

/**
 * @param {SearchRecord} record
 * @param {string[]} terms
 * @param {string} query The whole query in lowercase.
 * @returns {number} The score, 0 when a term is nowhere in the record.
 */
function score(record, terms, query) {
	const title = record.t.toLowerCase();
	const heading = (record.h ?? "").toLowerCase();
	const content = record.c.toLowerCase();
	const keywords = lower(record.k);
	const tags = lower(record.g);
	let total = 0;

	for (const term of terms) {
		const inTitle = title.includes(term);
		const inKeywords = claims(keywords, term);
		const inHeading = heading.includes(term);
		const inTags = claims(tags, term);
		const inContent = content.includes(term);
		if (!inTitle && !inKeywords && !inHeading && !inTags && !inContent) return 0;

		if (inTitle) total += title.startsWith(term) ? 14 : 9;
		if (inKeywords) total += 9;
		if (inHeading) total += 5;
		// A tag that repeats the title adds nothing, and would lift it above the page named for it.
		if (inTags && !inTitle) total += 5;
		if (inContent) total += 2;
	}

	const claimed = keywords.some((word) => word === query || sameWord(query, word));
	if (title === query || claimed) total += 30;
	else if (title.includes(query)) total += 12;
	// The record of the page itself goes above its sections.
	if (!record.h) total += 8;

	const boost = Number(record.b);
	return total * (boost > 0 ? boost : 1);
}

/**
 * @param {SearchRecord} record
 * @param {string[]} terms
 * @returns {number} How often the terms occur, to break a tie between records with one URL.
 */
function occurrences(record, terms) {
	const haystack = `${record.t} ${record.h ?? ""} ${record.c}`.toLowerCase();
	return terms.reduce((count, term) => count + haystack.split(term).length - 1, 0);
}

/**
 * Searches the records, best match first.
 * @param {SearchRecord[]} records
 * @param {string} query
 * @param {SearchLimits} limits
 * @returns {SearchResult[]}
 */
export function searchRecords(records, query, { maxResults, maxPerPage }) {
	const terms = toTerms(query);
	if (!terms.length) return [];

	const phrase = terms.join(" ");
	const best = new Map();

	records.forEach((record, position) => {
		const total = score(record, terms, phrase);
		if (!total) return;

		const hits = occurrences(record, terms);
		const current = best.get(record.u);
		if (!current || total > current.total || (total === current.total && hits > current.hits)) {
			best.set(record.u, { record, total, hits, position });
		}
	});

	const matches = [...best.values()].sort((a, b) => b.total - a.total || a.position - b.position);
	const perPage = new Map();
	const answered = new Set();
	const results = [];

	for (const { record } of matches) {
		if (results.length === maxResults) break;

		const page = record.u.split("#")[0];
		const seen = perPage.get(page) ?? 0;
		if (answered.has(page) || seen === maxPerPage) continue;

		perPage.set(page, seen + 1);
		results.push({
			url: record.u,
			title: highlight(record.t, terms),
			heading: record.h ? highlight(record.h, terms) : undefined,
			text: highlight(snippet(record.c, terms), terms),
			label: record.s,
		});

		// A query for what the page is about has its answer, the sections would only repeat it.
		const title = record.t.toLowerCase();
		const keywords = lower(record.k);
		if (terms.every((term) => title.includes(term) || claims(keywords, term))) answered.add(page);
	}

	return results;
}

/**
 * Searches a static JSON index, downloaded on the first search.
 * @param {string} url
 * @returns {(query: string, limits: SearchLimits) => Promise<SearchResult[]>}
 */
export function createSource(url) {
	/** @type {Promise<SearchRecord[]> | undefined} */
	let index;

	return async (query, limits) => {
		index ??= fetch(url).then((response) => {
			if (!response.ok) throw new Error(`The search index responded with ${response.status}`);
			return response.json();
		});

		try {
			return searchRecords(await index, query, limits);
		} catch (error) {
			// A failure is not kept, so the next search tries again.
			index = undefined;
			throw error;
		}
	};
}
