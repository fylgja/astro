/**
 * @param {HTMLElement} a
 * @param {HTMLElement} b
 * @returns {number} The sort order of both items by title.
 */
const byTitle = (a, b) => a.dataset.title.localeCompare(b.dataset.title);

/**
 * @param {HTMLElement} item
 * @returns {number} The year of the item, 0 when it has none.
 */
const yearOf = (item) => Number(item.dataset.year ?? 0);

/** @type {Record<string, (a: HTMLElement, b: HTMLElement) => number>} */
const SORTERS = {
	title: byTitle,
	subtitle: (a, b) =>
		(a.dataset.subtitle ?? "").localeCompare(b.dataset.subtitle ?? "") || byTitle(a, b),
	"year-desc": (a, b) => yearOf(b) - yearOf(a) || byTitle(a, b),
	"year-asc": (a, b) => yearOf(a) - yearOf(b) || byTitle(a, b),
	group: (a, b) => {
		const [groupA = "", groupB = ""] = [a.dataset.group, b.dataset.group];

		return (
			Number(!groupA) - Number(!groupB) ||
			groupA.localeCompare(groupB) ||
			yearOf(a) - yearOf(b) ||
			byTitle(a, b)
		);
	},
};

/**
 * @param {HTMLElement} item
 * @returns {boolean} Whether the item only shows when the visitor picks the drafts.
 */
const isDraft = (item) => "draft" in item.dataset;

/**
 * @param {HTMLElement} item
 * @param {string} filter The value of the filter, `tag:Name`, `group:Name`, `draft` or empty.
 * @returns {boolean}
 */
const matchesFilter = (item, filter) => {
	if (filter === "draft") return isDraft(item);
	if (isDraft(item)) return false;
	if (!filter) return true;

	const [type, value] = filter.split(/:(.*)/s);
	if (type === "group") return item.dataset.group === value;
	return (item.dataset.tags ?? "").split("|").includes(value);
};

/**
 * Sorts and filters the server rendered items, using the form inside the element.
 * The form also switches the view, which is styled in CSS from the data-view attribute.
 * Clicking a cover pages through its images in a single shared lightbox.
 */
class FylgjaCollection extends HTMLElement {
	/** @type {HTMLFormElement} */
	form;

	/** @type {HTMLElement} */
	list;

	/** @type {HTMLElement} */
	counter;

	/** @type {HTMLElement[]} */
	items = [];

	/** @type {HTMLDialogElement} */
	dialog;

	/** @type {HTMLImageElement} */
	galleryImage;

	/** @type {HTMLElement} */
	galleryCaption;

	/** @type {HTMLElement} */
	galleryThumbs;

	/** @type {HTMLTemplateElement} */
	thumbTemplate;

	/** @type {{ src: string, thumb: string, label: string }[]} */
	gallery = [];

	/** @type {string} */
	galleryTitle = "";

	/** @type {number} */
	galleryIndex = 0;

	connectedCallback() {
		this.form = this.querySelector("form");
		this.list = this.querySelector("ul");
		this.counter = this.querySelector("[aria-live]");
		this.items = [...this.list.children];
		this.dialog = this.querySelector("dialog");
		this.galleryImage = this.dialog.querySelector("img");
		this.galleryCaption = this.dialog.querySelector("p");
		this.galleryThumbs = this.dialog.querySelector(".collection-gallery-thumbs");
		this.thumbTemplate = this.dialog.querySelector("template");

		const views = this.form.elements.namedItem("view");

		this.form.addEventListener("change", (event) => {
			if (event.target.name === "view") {
				localStorage.setItem(this.dataset.storageKey, views.value);
			}
			this.update();
		});

		for (const button of this.querySelectorAll("[data-step]")) {
			button.addEventListener("click", () => this.step(Number(button.dataset.step)));
		}

		this.list.addEventListener("click", (event) => {
			if (event.target.closest("a")) return;

			const item = this.items.find((entry) => entry.contains(event.target));
			if (!item) return;

			if (this.dataset.view === "drawer" && !this.isCentered(item)) {
				this.center(item);
				return;
			}

			const cover = event.target.closest("[data-gallery]");
			if (cover) this.openGallery(item, cover);
		});

		// The dialog spans the screen, so the empty space around the image acts as the backdrop.
		this.dialog.addEventListener("click", (event) => {
			if (!event.target.closest("img, button")) this.dialog.close();
		});

		// Otherwise the next cover opens with this image still showing until its own one loads.
		this.dialog.addEventListener("close", () => {
			this.galleryImage.src = "data:,";
			this.galleryImage.alt = "";
		});

		this.dialog.addEventListener("keydown", (event) => {
			const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
			if (!step) return;

			event.preventDefault();
			const total = this.gallery.length;
			this.showImage((this.galleryIndex + step + total) % total);
		});

		const savedView = localStorage.getItem(this.dataset.storageKey);
		if (views && [...views].some((view) => view.value === savedView)) views.value = savedView;

		// Browsers can restore the selects on reload, so the list has to catch up.
		this.update();
	}

	/**
	 * Applies the current form values to the list and announces the result.
	 */
	update() {
		const {
			sort,
			filter = "",
			view = this.dataset.view,
		} = Object.fromEntries(new FormData(this.form));
		this.dataset.view = view;

		const visible = this.items.filter((item) => {
			const matches = matchesFilter(item, filter);
			item.hidden = !matches;
			return matches;
		});

		this.list.append(...this.items.toSorted(SORTERS[sort]));
		this.list.scrollTo({ left: 0 });

		if (filter === "draft") {
			this.counter.textContent = `${visible.length} ${this.dataset.draftLabel.toLowerCase()}`;
			return;
		}

		const total = this.items.filter((item) => !isDraft(item)).length;
		const shown = visible.length === total ? total : `${visible.length} of ${total}`;
		const noun = total === 1 ? this.dataset.singular : this.dataset.plural;
		this.counter.textContent = `${shown} ${noun}`;
	}

	/**
	 * Moves the drawer to the neighbouring item, stopping at either end.
	 * @param {number} direction
	 */
	step(direction) {
		const visible = [...this.list.children].filter((item) => !item.hidden);
		const middle = this.list.scrollLeft + this.list.clientWidth / 2;
		const distances = visible.map((item) => Math.abs(this.middleOf(item) - middle));
		const current = distances.indexOf(Math.min(...distances));
		const target = visible[current + direction];

		if (target) this.center(target);
	}

	/**
	 * @param {HTMLElement} item
	 * @returns {boolean} Whether the drawer has this item as its active one.
	 */
	isCentered(item) {
		const middle = this.list.scrollLeft + this.list.clientWidth / 2;
		return Math.abs(this.middleOf(item) - middle) < 4;
	}

	/**
	 * @param {HTMLElement} item
	 * @param {HTMLElement} cover
	 */
	openGallery(item, cover) {
		this.gallery = JSON.parse(cover.dataset.gallery);
		this.galleryTitle = item.dataset.title;

		const thumbs = this.gallery.length > 1 ? this.gallery : [];
		this.galleryThumbs.replaceChildren(
			...thumbs.map(({ thumb, label }, index) => {
				const button = this.thumbTemplate.content.firstElementChild.cloneNode(true);
				button.setAttribute("aria-label", label);
				button.querySelector("img").src = thumb;
				button.addEventListener("click", () => this.showImage(index));
				return button;
			}),
		);

		this.showImage(0);
		this.dialog.showModal();
	}

	/**
	 * @param {number} index
	 */
	showImage(index) {
		const { src, label } = this.gallery[index];
		this.galleryIndex = index;
		this.galleryImage.src = src;
		this.galleryImage.alt = `${label} of ${this.galleryTitle}`;
		this.galleryCaption.textContent = `${this.galleryTitle}, ${label.toLowerCase()}`;

		[...this.galleryThumbs.children].forEach((thumb, thumbIndex) => {
			thumb.setAttribute("aria-current", String(thumbIndex === index));
		});
	}

	/**
	 * @param {HTMLElement} item
	 * @returns {number} The middle of the item, in the coordinates of the list.
	 */
	middleOf(item) {
		return item.offsetLeft + item.offsetWidth / 2;
	}

	/**
	 * Scrolls the list itself, as scrollIntoView would also move the page.
	 * @param {HTMLElement} item
	 */
	center(item) {
		const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

		this.list.scrollTo({
			left: this.middleOf(item) - this.list.clientWidth / 2,
			behavior: reduceMotion ? "auto" : "smooth",
		});
	}
}

if (!customElements.get("fylgja-collection")) {
	customElements.define("fylgja-collection", FylgjaCollection);
}
