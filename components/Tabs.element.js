/**
 * Selects a tab on click, and moves between tabs with the arrow, Home and End keys.
 * The markup and the behaviour follow the Fylgja UI tabs.
 */
class FylgjaTabs extends HTMLElement {
	/**
	 * Read on use, so the element works even when it is defined before its children are parsed.
	 * @returns {HTMLButtonElement[]}
	 */
	get tabs() {
		return [...this.querySelectorAll(':scope > [role="tablist"] > [role="tab"]')];
	}

	connectedCallback() {
		this.addEventListener("click", this);
		this.addEventListener("keydown", this);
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
	 * @param {HTMLButtonElement} tab
	 * @returns {void}
	 */
	select(tab) {
		for (const item of this.tabs) {
			const selected = item === tab;
			item.setAttribute("aria-selected", String(selected));
			item.tabIndex = selected ? 0 : -1;
			document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
		}
	}
}

if (!customElements.get("fylgja-tabs")) {
	customElements.define("fylgja-tabs", FylgjaTabs);
}
