const STORAGE_PREFIX = "fylgja-tabs:";

/**
 * Selects a tab on click, and moves between tabs with the arrow, Home and End keys.
 * The markup and the behaviour follow the Fylgja UI tabs.
 *
 * `data-tabs-group` switches every tabs element in the same group along, and `data-tabs-persist`
 * (`local` or `session`) remembers the choice under `data-tabs-key`. Both match tabs by their
 * `data-tabs-value`, so tabs in a group can differ in order and number.
 */
class FylgjaTabs extends HTMLElement {
	/**
	 * Read on use, so the element works even when it is defined before its children are parsed.
	 * @returns {HTMLButtonElement[]}
	 */
	get tabs() {
		return [...this.querySelectorAll(':scope > [role="tablist"] > [role="tab"]')];
	}

	/** @returns {Storage | null} */
	get storage() {
		const type = this.dataset.tabsPersist;
		if (!type || !this.dataset.tabsKey) return null;
		// Reading the property throws in a sandboxed iframe or with storage blocked.
		try {
			return type === "session" ? sessionStorage : localStorage;
		} catch {
			return null;
		}
	}

	connectedCallback() {
		this.addEventListener("click", this);
		this.addEventListener("keydown", this);
		this.restore();
	}

	/**
	 * Selects the tab saved in storage, if this element persists and one was saved.
	 * @returns {void}
	 */
	restore() {
		const storage = this.storage;
		if (!storage) return;
		let value;
		try {
			value = storage.getItem(STORAGE_PREFIX + this.dataset.tabsKey);
		} catch {
			return;
		}
		const tab = value && this.tabByValue(value);
		if (tab) this.select(tab, { broadcast: false });
	}

	/**
	 * @param {string} value
	 * @returns {HTMLButtonElement | undefined} The tab with this `data-tabs-value`.
	 */
	tabByValue(value) {
		return this.tabs.find((tab) => tab.dataset.tabsValue === value);
	}

	/**
	 * @param {MouseEvent | KeyboardEvent} event
	 * @returns {void}
	 */
	handleEvent(event) {
		if (!(event.target instanceof Element)) return;
		const current = event.target.closest('[role="tab"]');
		const tabs = this.tabs;
		if (!current || !tabs.includes(current)) return;

		if (event.type === "click") {
			this.select(current);
			return;
		}

		const index = tabs.indexOf(current);
		const last = tabs.length - 1;
		const vertical = current.parentElement.getAttribute("aria-orientation") === "vertical";
		const next = {
			[vertical ? "ArrowDown" : "ArrowRight"]: index === last ? 0 : index + 1,
			[vertical ? "ArrowUp" : "ArrowLeft"]: index === 0 ? last : index - 1,
			Home: 0,
			End: last,
		}[event.key];

		if (next === undefined) return;
		event.preventDefault();
		this.select(tabs[next]);
		tabs[next].focus();
	}

	/**
	 * Marks one tab as selected and shows its panel, hiding the others.
	 * Unless `broadcast` is off, the choice is also saved and passed on to the group.
	 * @param {HTMLButtonElement} tab
	 * @param {{ broadcast?: boolean }} [options]
	 * @returns {void}
	 */
	select(tab, { broadcast = true } = {}) {
		for (const item of this.tabs) {
			const selected = item === tab;
			item.setAttribute("aria-selected", String(selected));
			item.tabIndex = selected ? 0 : -1;
			document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
		}

		const value = tab.dataset.tabsValue;
		if (!broadcast || !value) return;
		this.save(value);

		const group = this.dataset.tabsGroup;
		if (!group) return;
		for (const other of document.querySelectorAll(`fylgja-tabs[data-tabs-group="${CSS.escape(group)}"]`)) {
			if (other === this || !(other instanceof FylgjaTabs)) continue;
			const match = other.tabByValue(value);
			if (match) {
				other.select(match, { broadcast: false });
				other.save(value);
			}
		}
	}

	/**
	 * Saves the value of the selected tab, if this element persists.
	 * @param {string} value
	 * @returns {void}
	 */
	save(value) {
		try {
			this.storage?.setItem(STORAGE_PREFIX + this.dataset.tabsKey, value);
		} catch {
			// Storage can be full or blocked, the selection still works for this page.
		}
	}
}

if (!customElements.get("fylgja-tabs")) {
	customElements.define("fylgja-tabs", FylgjaTabs);
}
