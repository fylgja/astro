# Markdown plugins

The integration adds these plugins for you, see [Options](options.md) to configure or turn them
off. They are plain [Sätteri](https://github.com/bruits/satteri) plugins, so you can also add them
by hand, or use them anywhere Sätteri runs.

```js
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { callouts, externalLinks, imageAttributes, wrapTables } from "@fylgja/astro/markdown";

export default defineConfig({
	markdown: {
		processor: satteri({
			mdastPlugins: [callouts(), wrapTables(), imageAttributes()],
			hastPlugins: [externalLinks],
		}),
	},
});
```

Note which list each plugin belongs to. `callouts`, `wrapTables` and `imageAttributes` run on the
Markdown tree (`mdastPlugins`), `externalLinks` runs on the HTML tree (`hastPlugins`).
`callouts`, `wrapTables` and `imageAttributes` are functions, so you call them. `externalLinks` has
nothing to configure and is passed as is.

Every plugin is also available on its own, if you only need one.

```js
import { wrapTables } from "@fylgja/astro/markdown/wrap-tables";
```

## callouts

Turns GitHub style blockquote alerts into the markup
[`@fylgja/callout`](https://fylgja.dev/library/components/callout/) styles, so the two work
together with nothing in between. Add `@fylgja/callout` to [`autoInclude`](styling.md) and the
stylesheet comes along.

```md
> [!NOTE]
> Useful information that users should know.
```

```html
<div class="callout" data-callout="note">
	<p class="callout-title">
		<svg aria-hidden="true">...</svg>
		<strong>Note</strong>
	</p>
	<p>Useful information that users should know.</p>
</div>
```

Supports `NOTE`, `TIP`, `IMPORTANT`, `WARNING` and `CAUTION`, in any casing. The type lands in
`data-callout`, which is what drives the colour. Icons are the GitHub octicons.

### Custom titles

Text after the type becomes the title, the [Obsidian callout](https://help.obsidian.md/callouts)
syntax. Inline markup works, so a title can hold a link or a bit of emphasis. A callout can also be
a title on its own, with no body under it.

```md
> [!NOTE] Worth knowing
> Useful information that users should know.

> [!TIP] Read the **manual**
```

### Collapsible callouts

Add `-` or `+` after the type to render a `<details>` element instead of a `<div>`. With `-` the
callout starts closed, with `+` it starts open. The title becomes a `<summary>` and picks up a
chevron with the `callout-fold-icon` class, which the component rotates as the callout opens.

```md
> [!WARNING]-
> Hidden until you open it.

> [!TIP]+ Open, but you can fold it away
> With a custom title too.
```

### Custom variants

`variants` adds types on top of the built in five. A string is a type on its own, an object can
carry a label and an icon, path data for a 16x16 icon. Without an icon the title has none.

```js
callouts({
	variants: [
		"success",
		{ type: "question", label: "FAQ", icon: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Z" },
	],
});
```

Reusing a built in name overrides it, which is how you change an icon or a label without adding a
type. `@fylgja/callout` colours a type it does not know with the brand colour, see its
[docs](https://fylgja.dev/library/components/callout/) to give it a colour of its own.

### Options

| Option      | Default     | Does                                                                                    |
| ----------- | ----------- | --------------------------------------------------------------------------------------- |
| `className` | `"callout"` | The base class. The title builds on it, so `"admonition"` gives `admonition-title`.     |
| `titles`    | `true`      | Reads a custom title from the text after the type. Off keeps that text in the content. |
| `variants`  | `[]`        | Adds types, see above.                                                                  |

## wrapTables

Wraps every table in a scroll container, so a wide table does not break the page layout. The
`tabindex` keeps the scroll area reachable with a keyboard. The class is the
[`scroll-x` utility](https://fylgja.dev/library/utilities/) from Fylgja, or style it yourself.

```html
<div class="scroll-x" tabindex="0">
	<table>...</table>
</div>
```

| Option      | Default      | Does                       |
| ----------- | ------------ | -------------------------- |
| `className` | `"scroll-x"` | The class on the wrapper.  |

## imageAttributes

Adds attributes to an image, the same syntax Sätteri's `headingAttributes` feature gives headings.
Takes `#id`, `.class` (as many as you like), and `key=value` with the value quoted when it has
spaces. The block has to touch the image, so a `{` later in the sentence is left alone.

```md
![A pixel](./pixel.png){ #hero .rounded width=400 data-caption="A pixel" }
```

```html
<img src="./pixel.png" alt="A pixel" id="hero" class="rounded" width="400" data-caption="A pixel" />
```

`defaults` puts attributes on every image, so a shared `loading` or class does not have to be
repeated on each one. An image overrides a default with its own block. `class` is the one
exception, it is added to rather than replaced.

```js
imageAttributes({
	defaults: { loading: "lazy", decoding: "async", class: "media" },
});
```

Works on local images too, where the attributes are carried through `astro:assets` and land next
to the ones Astro generates. A default beats the one Astro would have used, so `loading: "eager"`
really is eager.

## externalLinks

Adds `target="_blank"` and `rel="noopener noreferrer"` to links that point outside your site.
Only `http`, `https` and protocol relative (`//example.com`) links are treated as external.
Relative links, anchors, `mailto:` and other protocols are left alone.

```html
<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>
```
