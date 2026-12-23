const COPIED_DURATION = 2000;

/**
 * Handles the share actions that need script: the native share sheet and copying the link.
 * Links to share intents work without it.
 */
class FylgjaShare extends HTMLElement {
	/** @type {HTMLElement | null} */
	menu;

	// The listener sits on the element itself, so binding it once keeps it from doubling on reconnect.
	constructor() {
		super();
		this.addEventListener("click", (event) => this.handleClick(event));
	}

	connectedCallback() {
		this.menu = this.querySelector("[popover]");

		// Inside a menu the native sheet is one choice of several, so it is left out when missing.
		if (this.menu && !navigator.share) {
			for (const item of this.menu.querySelectorAll("[data-share-native]")) {
				item.closest("li").hidden = true;
			}
		}
	}

	/**
	 * Runs the share action that was clicked.
	 * @param {MouseEvent} event
	 * @returns {void}
	 */
	handleClick(event) {
		if (!(event.target instanceof Element)) return;
		const action = event.target.closest("[data-share-native], [data-share-copy], a");
		if (!action) return;

		if (action.matches("a")) {
			this.menu?.hidePopover();
		} else if (action.matches("[data-share-native]")) {
			this.native(action);
		} else {
			this.copy(action);
		}
	}

	/**
	 * @returns {ShareData}
	 */
	get shareData() {
		const text = this.dataset.text || undefined;
		return { url: this.dataset.url, title: this.dataset.title, text };
	}

	/**
	 * Opens the share sheet, or copies the link when the browser has none.
	 * @param {HTMLElement} action
	 */
	async native(action) {
		const data = this.shareData;
		if (!navigator.canShare?.(data)) {
			await this.copy(action);
			return;
		}

		this.menu?.hidePopover();
		try {
			await navigator.share(data);
		} catch (error) {
			if (error.name !== "AbortError") console.warn("Error sharing", error);
		}
	}

	/**
	 * Copies the link and confirms it on the action for a moment.
	 * @param {HTMLElement} action
	 */
	async copy(action) {
		try {
			await navigator.clipboard.writeText(this.dataset.url);
		} catch (error) {
			console.warn("Error copying the link", error);
			return;
		}

		const label = action.querySelector("[data-menu-label]");
		const original = label ? label.textContent : action.getAttribute("aria-label");
		const copied = this.dataset.copiedLabel;

		if (label) label.textContent = copied;
		else action.setAttribute("aria-label", copied);
		action.dataset.copied = "";

		setTimeout(() => {
			if (label) label.textContent = original;
			else action.setAttribute("aria-label", original);
			delete action.dataset.copied;
			this.menu?.hidePopover();
		}, COPIED_DURATION);
	}
}

if (!customElements.get("fylgja-share")) {
	customElements.define("fylgja-share", FylgjaShare);
}
