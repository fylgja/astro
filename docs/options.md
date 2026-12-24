# Options

Every option takes `true`, `false`, or its own options object.

| Option        | Default | Does                                                                                     |
| ------------- | ------- | ---------------------------------------------------------------------------------------- |
| `markdown`    | `true`  | Everything that touches `markdown` in the Astro config, see below.                       |
| `mdx`         | `true`  | Adds [@astrojs/mdx](https://docs.astro.build/en/guides/integrations-guide/mdx/).         |
| `sitemap`     | `true`  | Adds [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/). |
| `search`      | off     | `{ pagefind: true }` builds an index after the build, see [Search](components/search.md#pagefind). |
| `autoInclude` | `true`  | Loads the stylesheet of the Fylgja packages that are installed, see [Styling](styling.md). |
| `layer`       | `true`  | Loads those stylesheets in the `theme`, `base`, `components` and `utilities` layers, see [Cascade layers](styling.md#cascade-layers). |

Under `markdown`;

| Option            | Default | Does                                                                     |
| ----------------- | ------- | ------------------------------------------------------------------------ |
| `callouts`        | `true`  | Blockquote callouts, see [callouts](markdown.md#callouts).               |
| `wrapTables`      | `true`  | Scroll container around every table, see [wrapTables](markdown.md#wraptables). |
| `externalLinks`   | `true`  | Target and rel on links that leave the site, see [externalLinks](markdown.md#externallinks). |
| `imageAttributes` | `true`  | `{ #id .class }` after an image, see [imageAttributes](markdown.md#imageattributes). |

```js
fylgja({
	markdown: {
		callouts: { className: "admonition" },
		wrapTables: false,
	},
	sitemap: { changefreq: "weekly" },
});
```

## Your config wins

The integration never overrules the project.

- The code block themes and the Markdown features are only defaults. Name them in your own Astro
  config and yours are used instead, the same as any other Astro setting.
- Add `mdx()` or `sitemap()` to `integrations` yourself and it is not added twice.
- `@astrojs/mdx` and `@astrojs/sitemap` are peer dependencies, so the version your project installs
  is the one that runs. npm installs them for you when they are missing.
- `sitemap` is skipped with a warning when `site` is not set, since it cannot do anything without it.
- If `markdown.processor` is not Sätteri the plugins are skipped with a warning, the rest still
  applies, see below.
- Adding `fylgja()` twice is safe, nothing is added twice.

## Markdown processor

Only [Sätteri](https://github.com/bruits/satteri) is supported, the processor Astro runs by default.
Astro can also run the unified pipeline (remark and rehype), see the
[Astro Markdown guide](https://docs.astro.build/en/guides/markdown-content/).

The plugins are written against the Sätteri mdast and hast plugin lists, so on a unified processor
they are skipped with a warning. Everything else the integration does still applies, the MDX and
sitemap integrations, `autoInclude`, and the code block themes.

## Markdown features

Two Sätteri features Astro leaves off are turned on.

| Feature             | Syntax                     | Renders                     |
| ------------------- | -------------------------- | --------------------------- |
| `headingAttributes` | `# Title { #id .class }`   | id and class on the heading |
| `definitionList`    | a term line, then `: text` | `<dl>`, `<dt>`, `<dd>`      |

Like the code block themes these are only defaults, filled in when your config does not name them.
Anything in the [Sätteri feature list](https://github.com/bruits/satteri) is yours to set,
including turning one of these back off.

```js
import { satteri } from "@astrojs/markdown-satteri";

export default defineConfig({
	markdown: {
		processor: satteri({ features: { definitionList: false, wikilinks: true } }),
	},
	integrations: [fylgja()],
});
```
