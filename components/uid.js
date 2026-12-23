/** @type {WeakMap<object, Map<string, number>>} */
const pages = new WeakMap();

/**
 * Hashes a string with 32 bit FNV-1a, enough to tell components on one page apart.
 * @param {string} text
 * @returns {string} The hash in base 36.
 */
function hash(text) {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return (h >>> 0).toString(36);
}

/**
 * Builds an id that stays the same between builds and is unique on the page.
 * The hash of the seed keeps it stable even when components render in a different order, the
 * counter only separates components that share a seed.
 * @param {object} locals `Astro.locals`, one object per rendered page.
 * @param {string} prefix Starts the id, like `tabs`.
 * @param {unknown} [seed] Props that set the component apart, serialized to JSON.
 * @returns {string}
 */
export function uid(locals, prefix, seed = "") {
	let seen = pages.get(locals);
	if (!seen) {
		seen = new Map();
		pages.set(locals, seen);
	}

	const base = `${prefix}-${hash(JSON.stringify(seed) ?? "")}`;
	const count = (seen.get(base) ?? 0) + 1;
	seen.set(base, count);
	return count === 1 ? base : `${base}-${count}`;
}
