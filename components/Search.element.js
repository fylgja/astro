/** @type {Record<string, () => Promise<{ createSource: (url: string) => Function }>>} */
const SOURCES = {
	json: () => import("./search-json.js"),
	pagefind: () => import("./search-pagefind.js"),
};

const FIELD = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * A search dialog. The source is loaded on the first search, so a page costs nothing extra for
 * visitors who never search.
 */
class FylgjaSearch extends HTMLElement {
	/** @type {HTMLDialogElement} */
	dialog;

	/** @type {HTMLInputElement} */
	input;

	/** @type {HTMLElement} */
	list;

	/** @type {HTMLElement} */
	status;

	/** @type {HTMLTemplateElement} */
	template;

	/** @type {HTMLAnchorElement[]} */
	hits = [];

	/** @type {Promise<Function> | undefined} */
	source;

	/** @type {AbortController | undefined} */
	listeners;

	/** @type {string} */
	idleText = "";

	/** @type {number} */
	active = -1;

	connectedCallback() {
		if (!this.dialog) this.setup();

		this.listeners = new AbortController();
		const { signal } = this.listeners;
		document.addEventListener("keydown", (event) => this.handleShortcut(event), { signal });
		window.addEventListener("pageshow", (event) => this.handlePageShow(event), { signal });
	}

	disconnectedCallback() {
		this.listeners?.abort();
	}

	/**
	 * Finds the parts and binds them, once, as moving the element connects it again.
	 */
	setup() {
		this.dialog = this.querySelector("dialog");
		this.input = this.querySelector("[data-search-input]");
		this.list = this.querySelector("[data-search-results]");
		this.status = this.querySelector("[data-search-status]");
		this.template = this.querySelector("template");
		this.idleText = this.status.textContent.trim();

		const isApple = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
		const keys = this.querySelector("[data-search-keys]");
		if (keys) keys.textContent = isApple ? "⌘K" : "Ctrl K";

		this.querySelector("[data-search-open]").addEventListener("click", () => this.open());
		this.querySelector("[data-search-close]").addEventListener("click", () => this.dialog.close());
		this.querySelector("form").addEventListener("submit", (event) => event.preventDefault());
		this.input.addEventListener("input", () => this.search());
		this.input.addEventListener("keydown", (event) => this.handleKeydown(event));

		this.list.addEventListener("pointermove", (event) => {
			// Without the scroll, as a half visible result would move away from under the pointer.
			this.select(this.hits.indexOf(event.target.closest("a")), false);
		});

		// A result on the current page only moves the scroll position, which the dialog would hide.
		this.list.addEventListener("click", (event) => {
			const newTab = event.metaKey || event.ctrlKey || event.shiftKey;
			if (!newTab && event.target.closest("a")) this.dialog.close();
		});
	}

	/**
	 * Opens the dialog with the last query selected, so typing replaces it.
	 */
	open() {
		if (!this.dialog.open) this.dialog.showModal();
		this.input.focus();
		this.input.select();
	}

	/**
	 * The back button can restore the page as it was left, with the dialog open.
	 * @param {PageTransitionEvent} event
	 */
	handlePageShow(event) {
		if (!event.persisted) return;
		this.dialog.close();
		this.input.value = "";
		this.search();
	}

	/**
	 * @param {KeyboardEvent} event
	 */
	handleShortcut(event) {
		// With more than one search on the page, the first one takes the shortcut.
		if (document.querySelector("fylgja-search[data-shortcut]") !== this) return;

		const modifier = event.metaKey || event.ctrlKey;
		const isCommand = modifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k";
		const isSlash =
			event.key === "/" && !modifier && !this.dialog.open && !event.target.closest?.(FIELD);
		if (!isCommand && !isSlash) return;

		event.preventDefault();
		this.open();
	}

	/**
	 * @param {KeyboardEvent} event
	 */
	handleKeydown(event) {
		// These keys pick a candidate while an input method is composing a word.
		if (event.isComposing) return;

		if (event.key === "Escape") {
			// A search input uses the first Escape to clear itself.
			event.preventDefault();
			this.dialog.close();
			return;
		}

		if (!this.hits.length) return;

		const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
		if (step) {
			event.preventDefault();
			this.select((this.active + step + this.hits.length) % this.hits.length);
		} else if (event.key === "Enter") {
			event.preventDefault();
			this.hits[this.active].click();
		}
	}

	/**
	 * @param {number} index
	 * @param {boolean} [scroll] Whether to scroll the result into view.
	 */
	select(index, scroll = true) {
		if (index < 0 || index === this.active) return;

		this.hits[this.active]?.setAttribute("aria-selected", "false");
		this.active = index;

		const hit = this.hits[index];
		hit.setAttribute("aria-selected", "true");
		this.input.setAttribute("aria-activedescendant", hit.id);
		if (scroll) hit.scrollIntoView({ block: "nearest" });
	}

	/**
	 * Searches for the current value of the input and shows the outcome.
	 */
	async search() {
		const query = this.input.value.trim();
		if (!query) {
			this.show([], this.idleText);
			return;
		}

		let results = [];
		let message = this.dataset.emptyText.replace("{query}", () => query);

		try {
			this.source ??= SOURCES[this.dataset.source]().then(({ createSource }) =>
				createSource(this.dataset.src),
			);
			const source = await this.source;
			results = await source(query, {
				maxResults: Number(this.dataset.maxResults),
				maxPerPage: Number(this.dataset.maxPerPage),
			});
		} catch (error) {
			console.error("Error searching", error);
			this.source = undefined;
			message = this.dataset.errorText;
		}

		// A slow answer to an older query must not replace the newer one.
		if (results && this.input.value.trim() === query) this.show(results, message);
	}

	/**
	 * @param {import("./search-json.js").SearchResult[]} results
	 * @param {string} message Shown when there are no results.
	 */
	show(results, message) {
		this.hits = results.map((result, index) => this.createHit(result, index));
		this.list.replaceChildren(...this.hits);
		this.list.parentElement.scrollTo({ top: 0 });
		this.active = -1;
		this.input.removeAttribute("aria-activedescendant");
		this.input.setAttribute("aria-expanded", String(this.hits.length > 0));
		this.status.textContent = this.hits.length ? "" : message;
		this.select(this.hits.length ? 0 : -1);
	}

	/**
	 * @param {import("./search-json.js").SearchResult} result
	 * @param {number} index
	 * @returns {HTMLAnchorElement}
	 */
	createHit(result, index) {
		const hit = this.template.content.firstElementChild.cloneNode(true);
		hit.id = `${this.list.id}-${index}`;
		hit.href = result.url;

		for (const name of ["title", "heading", "label", "text"]) {
			const slot = hit.querySelector(`[data-hit-${name}]`);
			const value = result[name];

			if (!value?.length) slot.remove();
			else if (typeof value === "string") slot.textContent = value;
			else slot.append(...value.map((part) => this.createPart(part)));
		}

		return hit;
	}

	/**
	 * @param {import("./search-json.js").TextPart} part
	 * @returns {string | HTMLElement}
	 */
	createPart({ text, match }) {
		if (!match) return text;

		const mark = document.createElement("mark");
		mark.textContent = text;
		return mark;
	}
}

if (!customElements.get("fylgja-search")) {
	customElements.define("fylgja-search", FylgjaSearch);
}
