# Collection

Shows a collection of covers, like vinyl, books or games. Visitors can sort it, filter it by tag and
switch between a tilted drawer, a grid and a list. Clicking a cover opens a lightbox with a thumb
strip of its images. The chosen view is saved in `localStorage`.

Import it directly. It is not part of the `components` barrel, so its styles stay off pages that do
not use it.

```astro
---
import { Collection } from "@fylgja/astro/components";
import cover from "../assets/cover.jpg";
import back from "../assets/back.jpg";

const items = [
	{
		title: "Journey",
		subtitle: "Austin Wintory",
		year: 2015,
		tags: ["Classical"],
		image: cover,
		gallery: [{ src: back, label: "Back cover" }],
		links: [{ url: "https://example.com", name: "Example", icon: "/icons.svg#example" }],
	},
];
---

<Collection items={items} singular="record" plural="records" tagLabel="Genre" />
```

| Prop           | Default                      | Does                                                                   |
| -------------- | ---------------------------- | ---------------------------------------------------------------------- |
| `items`        | required                     | The items, see below.                                                  |
| `views`        | `["drawer", "grid", "list"]` | The views to offer, the first one is the default.                      |
| `sorts`        | newest, oldest, by title     | The sort options, as `{ value, label }`, the first one is the default. |
| `singular`     | `"item"`                     | The word in the count for one item.                                    |
| `plural`       | `"items"`                    | The word in the count for more items.                                  |
| `tagLabel`     | `"Tag"`                      | The label of the filter, for screen readers only.                      |
| `allTagsLabel` | `"All tags"`                 | The option that clears the filter.                                     |
| `tagsLabel`    | `"Tags"`                     | The heading above the tags, when the filter has groups too.            |
| `groupsLabel`  | `"Groups"`                   | The heading above the groups in the filter.                            |
| `draftLabel`   | `"Coming soon"`              | The filter option that shows the drafts.                               |
| `coverLabel`   | `"Cover"`                    | The name of the cover in the lightbox.                                 |
| `storageKey`   | `"fylgja-collection-view"`   | The `localStorage` key, make it unique per collection.                 |
| `columnSize`   | `"20rem"`                    | The column size of the grid and the drawer.                            |
| `class`        |                              | Classes for the element.                                               |

A sort `value` is one of `title`, `subtitle`, `year-desc`, `year-asc` or `group`. The `group` sort puts
items without a group last, and the items of a group in order of year.

An item takes a `title` and an `image`, plus an optional `subtitle`, `year`, `tags`, `group`,
`draft`, `gallery` and `links`. A link is `{ url, name, icon }`, where `icon` is the `href` for an SVG `<use>`. Without one
the link shows its name. An `image` is an imported image, or a remote URL from a domain allowed in
the [Astro image config](https://docs.astro.build/en/guides/images/#authorizing-remote-images).

## Groups and drafts

A `group` is the set an item belongs to, like a series. An item has one group and can have many
tags. With groups in the items, the filter lists the groups and the tags under their own heading.

An item with `draft: true`, like a preorder, stays out of the list, the count and the filter
options. The visitor finds it by picking `draftLabel` in the filter.

```js
const items = [
	{ title: "Journey", group: "Thatgamecompany", image: cover },
	{ title: "Sky", group: "Thatgamecompany", image: sky, draft: true },
];
```

## Styling

The view buttons need [`@fylgja/input-group`](https://fylgja.dev/library/components/input-group/),
add it to [`autoInclude`](../styling.md) when you pick your own packages. The drawer tilt uses
scroll driven animations, browsers without them get a flat slider.
