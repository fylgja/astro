# Search

A search dialog with keyboard support, on a [Pagefind](https://pagefind.app) index or a JSON index of
your own. Nothing is downloaded until a visitor searches.

```astro
---
import { Search } from "@fylgja/astro/components";
---

<Search />
```

It opens with the button, `Ctrl K` (`⌘K` on a Mac) or `/`. The arrow keys move through the results,
Enter opens one and Escape closes the dialog.

| Prop           | Default                              | Does                                                             |
| -------------- | ------------------------------------ | ---------------------------------------------------------------- |
| `source`       | See below                            | Where to search, `json` or `pagefind`.                           |
| `src`          | `/search.json`, or the Pagefind bundle | The URL of the index, the default follows your `base`.         |
| `variant`      | `"field"`                            | `field` looks like an input on wide screens, `icon` is always an icon. |
| `maxResults`   | `20`                                 | The most results to show.                                        |
| `maxPerPage`   | `3`                                  | How many sections of one page can show up.                       |
| `shortcut`     | `true`                               | `false` turns the keyboard shortcuts off.                        |
| `label`        | `"Search"`                           | The text of the button, also the name of the dialog.             |
| `inputLabel`   | `"Search query"`                     | The label of the input, for screen readers only.                 |
| `placeholder`  | `"Search…"`                          | The placeholder of the input.                                    |
| `idleText`     | `"Type to search."`                  | Shown before a search.                                           |
| `emptyText`    | `"No results for “{query}”."`        | Shown without results, `{query}` is what was searched for.       |
| `errorText`    | `"Search is unavailable right now."` | Shown when the index does not load.                              |
| `resultsLabel` | `"Search results"`                   | The name of the list of results.                                 |
| `closeLabel`   | `"Close"`                            | The name of the close button.                                    |
| `navigateText` | `"to navigate"`                      | The hint next to the arrows.                                     |
| `selectText`   | `"to select"`                        | The hint next to the Enter key.                                  |
| `id`           | generated                            | The id of the dialog.                                            |
| `class`        |                                      | Classes for the element.                                         |
| `style`        |                                      | Inline style for the element.                                    |

With more than one Search on a page, the first one takes the shortcuts.

## Which source

The default is `pagefind` when `search.pagefind` is on in the integration, and `json` otherwise. Set
`source` to pick one yourself.

|                  | `pagefind`                                    | `json`                                    |
| ---------------- | --------------------------------------------- | ----------------------------------------- |
| Searches         | The full text of every page.                  | Only what you put in the index.           |
| Setup            | One option.                                   | An endpoint you write.                    |
| Download         | A search engine, then small parts per search. | The whole index once, and a small script. |
| Fits             | Any size.                                     | A small to medium site.                   |
| In `astro dev`   | No, the index is made by the build.           | Yes.                                      |

## Pagefind

Install Pagefind and turn it on in the integration. It then indexes the pages after every build, and
writes the index to `/pagefind/`.

```bash
npm install pagefind
```

```js
fylgja({
	search: { pagefind: true },
});
```

Put `data-pagefind-body` on the element with the content of a page. Without it Pagefind indexes the
whole page, including the navigation and the headings in a closed dialog. Once one page has it, pages
without it are left out of the index.

```html
<article data-pagefind-body>...</article>
```

Add a label to the results of a page with `data-pagefind-meta`.

```html
<article data-pagefind-body data-pagefind-meta="label:Docs">...</article>
```

An object instead of `true` is passed to Pagefind as its
[index options](https://pagefind.app/docs/node-api/#pagefindcreateindex).

```js
fylgja({
	search: { pagefind: { excludeSelectors: ["pre"] } },
});
```

In `astro dev` there is no index and the dialog shows `errorText`. Run `astro build` and
`astro preview` to try it.

## JSON index

Write the index with an [endpoint](https://docs.astro.build/en/guides/endpoints/), so it is built
along with the pages.

```ts
// src/pages/search.json.ts
import { getCollection } from "astro:content";
import type { SearchRecord } from "@fylgja/astro/components/Search.astro";

export async function GET() {
	const docs = await getCollection("docs");
	const records: SearchRecord[] = docs.map(({ id, data }) => ({
		u: `/docs/${id}/`,
		t: data.title,
		c: data.description,
		s: "Docs",
	}));

	return new Response(JSON.stringify(records), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
}
```

A record is a page, or a section of a page. The keys are short because the whole index is downloaded.

| Key | Required | Holds                                                                |
| --- | -------- | -------------------------------------------------------------------- |
| `u` | yes      | The URL, with the anchor for a section.                              |
| `t` | yes      | The title of the page.                                               |
| `c` | yes      | The text to search in, also shown under the result.                  |
| `s` |          | A label for the result, like `Docs` or `Blog`.                       |
| `h` |          | The heading of a section, left out on the record of the page itself. |
| `k` |          | Keywords the page should be found by, they weigh as much as a title. |
| `g` |          | Tags, they weigh more than the text and less than a title.           |
| `b` |          | Multiplies the score, `0.5` ranks a page lower.                      |

The URLs are used as given, so add your `base` when the site has one.
