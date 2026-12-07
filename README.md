# Fylgja - Astro

[![NPM version](https://img.shields.io/npm/v/@fylgja/astro?logo=npm)](https://www.npmjs.com/package/@fylgja/astro)
[![License](https://img.shields.io/github/license/fylgja/astro?color=%23234)](/LICENSE)

The Fylgja integration for [Astro](https://astro.build).

> [!NOTE]
> This package is in beta. It works, and the test site covers every feature, but the options and
> component props can still change before `1.0`. Pin the minor version if that matters to you.

Add one entry to `integrations` and your project gets the Fylgja Markdown plugins and defaults,
the same way [Starlight](https://starlight.astro.build) sets up a docs site.

## Installation

```bash
npm install @fylgja/astro
```

## Usage

```js
import { defineConfig } from "astro/config";
import fylgja from "@fylgja/astro";

export default defineConfig({
	integrations: [fylgja()],
});
```

That is the whole setup. The integration adds the Markdown plugins to the
[Sätteri](https://github.com/bruits/satteri) processor Astro runs by default, turns on the Markdown
features Fylgja expects, sets the code block themes as a default, and pulls in the Astro integrations a Fylgja
site runs.

### Options

Every option takes `true`, `false`, or its own options object.

| Option         | Default | Does                                                                    |
| -------------- | ------- | ----------------------------------------------------------------------- |
| `markdown`     | `true`  | Everything that touches `markdown` in the Astro config, see below.      |
| `mdx`          | `true`  | Adds [@astrojs/mdx](https://docs.astro.build/en/guides/integrations-guide/mdx/). |
| `sitemap`      | `true`  | Adds [@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/). |
| `autoInclude`  | `true`  | Loads the stylesheet of the Fylgja packages that are installed, see below. |

Under `markdown`;

| Option          | Default | Does                                                              |
| --------------- | ------- | ----------------------------------------------------------------- |
| `callouts`      | `true`  | Blockquote callouts, see below.                                   |
| `wrapTables`    | `true`  | Scroll container around every table, see below.                   |
| `externalLinks` | `true`  | Target and rel on links that leave the site, see below.           |
| `imageAttributes` | `true` | `{ #id .class }` after an image, and default attributes, see below. |

```js
fylgja({
	markdown: {
		callouts: { className: "admonition" },
		wrapTables: false,
	},
	sitemap: { changefreq: "weekly" },
});
```

The integration never overrules the project.

- The code block themes and the Markdown features are only defaults. Name them in your own Astro
  config and yours are used instead, the same as any other Astro setting.
- Add `mdx()` or `sitemap()` to `integrations` yourself and it is not added twice.
- `sitemap` is skipped with a warning when `site` is not set, since it cannot do anything without it.
- If `markdown.processor` is not Sätteri the plugins are skipped with a warning, the rest still applies, see below.
- Adding `fylgja()` twice is safe, nothing is added twice.

### Markdown processor

Only [Sätteri](https://github.com/bruits/satteri) is supported, the processor Astro runs by default.
Astro can also run the unified pipeline (remark and rehype), see the
[Astro Markdown guide](https://docs.astro.build/en/guides/markdown-content/).

The plugins here are written against the Sätteri mdast and hast plugin lists, so on a unified
processor they are skipped with a warning. Everything else the integration does still applies, the
MDX and sitemap integrations, `autoInclude`, and the code block themes.

### Markdown features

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

## Components

```astro
---
import { Accordion, Menu, Modal, Offcanvas, Share, Tabs, ThemeToggle } from "@fylgja/astro/components";
---
```

Or import one directly, if you prefer.

```astro
import SkipLink from "@fylgja/astro/components/SkipLink.astro";
```

The components use the markup of
[Fylgja UI](https://fylgja.dev/ui/), so they are styled by `@fylgja/base` and `@fylgja/utilities`,
which `autoInclude` loads when they are installed.

Menu and the share menu open through `popovertarget`, so they work in every browser with the
Popover API, Safari 17 and up. Modal and Offcanvas open through
[invoker commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API). In a
browser without them a small script calls `showModal()` and `close()` instead, and closes a
`closedby="any"` dialog on a click on its backdrop where the browser does not do that itself.
Browsers with invoker commands skip the script.

### Accordion

A list of details elements, where opening one closes the others.

```astro
<Accordion
	schema
	items={[
		{ summary: "Does it need JavaScript?", content: "<p>No.</p>", open: true },
		{ summary: "Is it accessible?", content: "Yes, it is a native element." },
	]}
/>
```

| Prop        | Default  | Does                                                              |
| ----------- | -------- | ----------------------------------------------------------------- |
| `items`     | required | `{ summary, content, open }`, where `content` is HTML.            |
| `exclusive` | `true`   | Opening one item closes the others.                               |
| `schema`    | `false`  | Also renders FAQPage structured data, for a FAQ.                  |
| `class`     |          | Class on the wrapper.                                             |

Styled with `@fylgja/utilities`, the same markup as the
[Fylgja UI accordion](https://fylgja.dev/ui/data-display/accordion/).

### Breadcrumbs

The trail to the current page, built from the URL when no `items` are given. Each path segment
becomes a crumb, `getting-started` is shown as `Getting started`.

```astro
<Breadcrumbs schema />
<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog/" }, { label: title, href: Astro.url.pathname }]} />
```

| Prop        | Default        | Does                                                  |
| ----------- | -------------- | ----------------------------------------------------- |
| `items`     | From the URL   | `{ label, href }`, the last one is the current page.  |
| `homeLabel` | `"Home"`       | The first crumb, when built from the URL.             |
| `label`     | `"Breadcrumb"` | The label of the `nav`.                               |
| `schema`    | `false`        | Also renders BreadcrumbList structured data.          |
| `back`      | `true`         | A link back to the parent page on small screens.      |
| `backLabel` | `"Go back to {label}"` | The accessible name of the back link.         |
| `class`     |                | Class on the `nav`.                                   |
| `style`     |                | Inline styles on the `nav`.                           |

Nothing renders on the home page, a trail of one says nothing. Below the `md` breakpoint the
trail makes room for an arrow back to the parent page. That switch uses the display utilities, so
keep `@fylgja/utilities` after `@fylgja/breadcrumbs` in `autoInclude`. The links follow the `base` and
`trailingSlash` of the Astro config. The markup is the one
[`@fylgja/breadcrumbs`](https://fylgja.dev/library/components/breadcrumbs/) styles, add it to
`autoInclude` for the separators.

### Collection

Shows a collection of covers, like vinyl, books or games. Visitors can sort it, filter it by tag and
switch between a tilted drawer, a grid and a list. Clicking a cover opens a lightbox with a thumb
strip of its images. The chosen view is saved in `localStorage`.

Import it directly. It is not part of the `components` barrel, so its styles stay off pages that do
not use it.

```astro
---
import Collection from "@fylgja/astro/components/Collection.astro";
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

| Prop           | Default                        | Does                                                  |
| -------------- | ------------------------------ | ----------------------------------------------------- |
| `items`        | required                       | The items, see below.                                 |
| `views`        | `["drawer", "grid", "list"]`   | The views to offer, the first one is the default.     |
| `sorts`        | newest, oldest, by title       | The sort options, as `{ value, label }`, the first one is the default. |
| `singular`     | `"item"`                       | The word in the count for one item.                   |
| `plural`       | `"items"`                      | The word in the count for more items.                 |
| `tagLabel`     | `"Tag"`                        | The label of the filter, for screen readers only.     |
| `allTagsLabel` | `"All tags"`                   | The option that clears the filter.                    |
| `coverLabel`   | `"Cover"`                      | The name of the cover in the lightbox.                |
| `storageKey`   | `"fylgja-collection-view"`     | The `localStorage` key, make it unique per collection. |
| `columnSize`   | `"20rem"`                      | The column size of the grid and the drawer.           |
| `class`        |                                | Classes for the element.                              |

A sort `value` is one of `title`, `subtitle`, `year-desc` or `year-asc`.

An item takes a `title` and an `image`, plus an optional `subtitle`, `year`, `tags`, `gallery` and
`links`. A link is `{ url, name, icon }`, where `icon` is the `href` for an SVG `<use>`. Without one
the link shows its name. An `image` is an imported image, or a remote URL from a domain allowed in
the [Astro image config](https://docs.astro.build/en/guides/images/#authorizing-remote-images).

The component expects `@fylgja/base`, `@fylgja/tokens` and `@fylgja/utilities`, and the view buttons
need [`@fylgja/input-group`](https://fylgja.dev/library/components/input-group/). Add it to
`autoInclude` when you pick your own packages.

The drawer tilt uses scroll driven animations. Browsers without them get a flat slider.

### Head

Renders the whole `<head>`, covering the meta tags a page needs. Documented under
[Layout](#head-props), since that is where it is usually used from.

```astro
<Head title="A page" siteName="My site" description="Something about it" />
```

### Menu

A dropdown of links and actions opened from a button, the
[Fylgja UI menu](https://fylgja.dev/ui/overlays/menu/). `popovertarget` opens and closes it, and
`@fylgja/base` 2.2.0 or newer anchors it under the trigger. With an older base it opens in the
middle of the screen.

```astro
<Menu
	label="File options"
	items={[
		{ label: "View details", href: "/details/" },
		{ label: "Docs", href: "https://example.com/", external: true },
		"separator",
		{ label: "Delete", attrs: { "data-action": "delete" } },
	]}
/>
```

| Prop       | Default   | Does                                                                |
| ---------- | --------- | ------------------------------------------------------------------- |
| `label`    | required  | The trigger text, or its accessible name when the `trigger` slot is used. |
| `items`    | `[]`      | The items, see below, or `"separator"` for a divider.               |
| `position` |           | A `position-area` value, like `block-end span-inline-start`.        |
| `id`       | generated | The id of the menu.                                                 |
| `class`    |           | Class on the trigger.                                               |
| `style`    |           | Inline styles on the trigger.                                       |

An item with an `href` is a link, `external` opens it in a new tab. Without one it is a button,
which closes the menu when picked unless `close` is `false`. `icon` takes SVG markup, and `attrs`
adds attributes to the link or button, such as a `data-*` hook for your own script.

The `trigger` slot replaces the label and the chevron, for an icon only trigger. The default slot
adds your own `<li>` items after `items`.

```astro
<Menu label="More actions" position="block-end span-inline-start" items={[{ label: "Edit" }]}>
	<svg slot="trigger" aria-hidden="true">...</svg>
	<li><button type="button" class="w-full">Archive</button></li>
</Menu>
```

### Modal

A dialog opened from a button, the [Fylgja UI modal](https://fylgja.dev/ui/overlays/modal/). It
opens and closes through invoker commands, so it needs no JavaScript.

```astro
<Modal title="Welcome" label="Open modal">
	<p>Some content.</p>
</Modal>
```

| Prop         | Default   | Does                                                                |
| ------------ | --------- | ------------------------------------------------------------------- |
| `title`      | required  | The heading of the dialog, also its accessible name.                |
| `label`      | `title`   | The trigger text, `false` leaves the trigger out.                   |
| `closedby`   | `"any"`   | `any` also closes on a click outside, `closerequest` does not.      |
| `closeLabel` | `"Close"` | The label of the close button.                                      |
| `id`         | generated | The id of the dialog.                                               |
| `class`      |           | Class on the dialog.                                                |
| `style`      |           | Inline styles on the dialog.                                        |

The `trigger` slot replaces the trigger text, `label` then becomes its accessible name. To open the
dialog from somewhere else, give it an `id` and use a button of your own.

```html
<button type="button" commandfor="welcome" command="show-modal">Open</button>
```

### Offcanvas

A full height panel that slides in from the side, the
[Fylgja UI offcanvas](https://fylgja.dev/ui/overlays/offcanvas/). It takes the same props as the
[Modal](#modal), plus the side it comes from.

```astro
<Offcanvas title="Menu">
	<nav>...</nav>
</Offcanvas>

<Offcanvas title="Filters" side="start">...</Offcanvas>
```

| Prop   | Default | Does                                          |
| ------ | ------- | --------------------------------------------- |
| `side` | `"end"` | The edge it slides in from, `end` or `start`. |

The body scrolls on its own when the content is taller than the screen.

### Pagination

Page links for a route that uses Astro's
[`paginate()`](https://docs.astro.build/en/guides/routing/#pagination). Pass it the `page` prop.

```astro
<Pagination page={page} />
```

| Prop        | Default           | Does                                                   |
| ----------- | ----------------- | ------------------------------------------------------ |
| `page`      | required          | The `page` prop of the route.                          |
| `siblings`  | `1`               | Pages shown on each side of the current one.           |
| `href`      | From `page.url`   | `(page) => url`, for routes not named `[...page]`.     |
| `label`     | `"Pagination"`    | The label of the `nav`.                                |
| `prevLabel` | `"Previous page"` | The label of the previous link.                        |
| `nextLabel` | `"Next page"`     | The label of the next link.                            |
| `class`     |                   | Class on the `nav`.                                    |

The first and the last page are always shown, with a gap where pages are skipped. Nothing renders
when there is only one page.

### Schema

Renders a [JSON-LD](https://json-ld.org) block, for structured data. Usually placed in the `head`
slot of the layout.

```astro
<Schema data={{ "@context": "https://schema.org", "@type": "Article", headline: title }} />
```

| Prop   | Type     | Does                                              |
| ------ | -------- | ------------------------------------------------- |
| `data` | `object` | Serialised as it is given, nothing is added to it. |

### Share

A share button, built on the [Menu](#menu). It offers the share sheet of the device, copying the
link and email by default, and more services through `links`. With one option it renders that
button or link on its own, without a menu.

```astro
<Share title={title} text={description} />
<Share
	title={title}
	links={[{ label: "Bluesky", href: "https://bsky.app/intent/compose?text={title}%20{url}", icon: blueskySvg }]}
/>
```

| Prop       | Default                         | Does                                              |
| ---------- | ------------------------------- | ------------------------------------------------- |
| `title`    | required                        | The title that is shared.                         |
| `url`      | `Astro.url`                     | The page being shared.                            |
| `text`     |                                 | Share text, used by the share sheet and email.    |
| `targets`  | `["native", "copy", "email"]`   | The built in options, in order, see below.        |
| `links`    | `[]`                            | More services, added after the targets.           |
| `label`    | `"Share"`                       | The accessible name of the button.                |
| `labels`   |                                 | Replaces the label of a target, or `copied`.      |
| `position` |                                 | A `position-area` value for the menu.             |
| `class`    |                                 | Class on the button.                              |
| `style`    |                                 | Inline styles on the button.                      |

| Target   | Does                                                                         |
| -------- | ---------------------------------------------------------------------------- |
| `native` | Opens the share sheet of the device. Left out of the menu when there is none. On its own it copies the link instead. |
| `copy`   | Copies the link, and shows `labels.copied` for a moment.                     |
| `email`  | Opens a new email with the title, text and link.                             |

A link is `{ label, href, icon }`. `{url}`, `{title}` and `{text}` in the `href` are filled in and
encoded, and `icon` takes SVG markup. Links open in a new tab.

The default slot holds the icon of the button, fill it to use your own icon or label.

### SkipLink

A visually hidden link that appears on focus, so keyboard users can jump past the navigation.

```astro
<SkipLink id="main" title="Skip to content" />
```

| Prop    | Type     | Does                                          |
| ------- | -------- | --------------------------------------------- |
| `id`    | `string` | The id of the element to jump to, no `#`.     |
| `title` | `string` | The link text.                                |

Styling uses the Fylgja tokens `--root-fg`, `--root-bg` and `--shadow-2`.

### Speculation

Renders a [speculation rules](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)
script, so the browser can prerender the next page.

```astro
<Speculation />
```

The default prerenders same origin links at `moderate` eagerness, skipping downloads, `nofollow`
links, and anything marked `.do-not-prerender`. Pass `rules` to replace them, or `false` to render
nothing.

```astro
<Speculation rules={{ prefetch: [{ where: { href_matches: "/*" }, eagerness: "conservative" }] }} />
```

### Tabs

Tabs with a panel each, the [Fylgja UI tabs](https://fylgja.dev/ui/navigation/tabs/). Arrow keys,
Home and End move between the tabs.

```astro
<Tabs label="Getting started" items={[{ label: "Overview" }, { label: "Install guide" }]}>
	<p slot="overview">Fylgja is a lightweight CSS library.</p>
	<p slot="install-guide">Install the packages you need from npm.</p>
</Tabs>
```

| Prop       | Default  | Does                                                    |
| ---------- | -------- | ------------------------------------------------------- |
| `items`    | required | The tabs, see below.                                    |
| `label`    | required | The accessible name of the tab list.                    |
| `selected` | `0`      | The index of the tab that starts selected.              |
| `vertical` | `false`  | Puts the tabs in a column next to the panels.           |
| `class`    |          | Class on the element.                                   |

A tab is `{ label, slot, content }`. The panel comes from the slot named `slot`, which defaults to
the label in kebab case, so `Install guide` reads the `install-guide` slot. `content` takes HTML
and is used instead of the slot.

### ThemeToggle

Sets `data-theme` on `<html>` and remembers the choice in `localStorage`. Every toggle on the page
stays in sync.

```astro
<ThemeToggle variant="button" />
<ThemeToggle themes={{ light: "Light", dark: "Dark", dim: "Dim" }} />
```

The `button` variant is a sun and a moon that flip between light and dark. Until it is clicked the
page follows the system, and when the system scheme changes the choice is dropped so the page
follows the system again. The `select` variant offers `auto` next to every theme you pass.

| Prop         | Default                              | Does                                            |
| ------------ | ------------------------------------ | ----------------------------------------------- |
| `variant`    | `"select"`                           | `select` or `button`.                           |
| `themes`     | `{ light: "Light", dark: "Dark" }`   | The themes besides `auto`, for the select.      |
| `autoLabel`  | `"Auto"`                             | The option that follows the system.             |
| `label`      | `"Color scheme"`, `"Dark mode"`      | The accessible name of the select or button.    |
| `storageKey` | `"fylgja-theme"`                     | The `localStorage` key.                         |
| `class`      |                                      | Class on the control.                           |

`Head` restores the stored theme before the first paint, so a page never flashes the wrong one.
Its `themeStorageKey` prop has to match `storageKey`. The toggle sets `color-scheme` for `light`
and `dark`. Colours that should follow it go on `[data-theme]` in your own stylesheet, since the
Fylgja base switches its dark colours on `prefers-color-scheme`.

```css
:root[data-theme="dark"] {
	--root-bg: hsl(0 15% 5%);
	--root-fg: hsl(0 0% 98%);
}
```

### Toc

A table of contents from the headings of a Markdown or MDX entry.

```astro
---
const { Content, headings } = await render(entry);
---

<Toc headings={headings} />
<Toc headings={headings} collapsible maxDepth={4} />
```

| Prop          | Default          | Does                                                   |
| ------------- | ---------------- | ------------------------------------------------------ |
| `headings`    | required         | The headings from `render()` or `getHeadings()`.       |
| `minDepth`    | `2`              | The highest heading level shown.                       |
| `maxDepth`    | `3`              | The deepest heading level shown.                       |
| `label`       | `"On this page"` | The title, and the label of the `nav`.                 |
| `collapsible` | `false`          | Folds the list into a details element, for small screens. It closes again when a link is followed. |
| `class`       |                  | Class on the `nav`.                                    |

The link of the section in view is highlighted through `:target-current`, in browsers that support
it.

## Layout

`@fylgja/astro/layouts/Base.astro` is a full document with a head, a themed `<html>` and a
container, for when you do not want to write those again. Nothing applies it for you, a page opts
in, so the layout you already have stays the layout you have.

Use it from an `.astro` page.

```astro
---
import Base from "@fylgja/astro/layouts/Base.astro";
---

<Base title="A page" description="Something about it" siteName="My site">
	<p>Your page.</p>
</Base>
```

Or name it in Markdown frontmatter, where the frontmatter fills the same props.

```md
---
layout: "@fylgja/astro/layouts/Base.astro"
title: A page
description: Something about it
siteName: My site
---

Your page.
```

Quote the value in YAML. A bare `@` starts a reserved indicator and will not parse.

### Props

| Prop          | Default | Does                                                        |
| ------------- | ------- | ----------------------------------------------------------- |
| `title`       |         | Page title, joined with `siteName`.                         |
| `description` |         | Meta description.                                           |
| `siteName`    |         | Site name, appended after the title.                        |
| `image`       |         | Social image, an `ImageMetadata` or a path.                 |
| `lang`        | `"en"`  | On `<html>`.                                                |
| `dir`         | `"ltr"` | On `<html>`.                                                |
| `theme`       | `"auto"`| `data-theme` on `<html>`, for a theme toggle to write to.    |
| `class`       |         | Added to `<main>`, next to `container`.                     |
| `style`       |         | Inline style on `<main>`.                                   |

The `container` class comes from `@fylgja/utilities`, so install that to get the width and the
gutters.

### Slots

`head` goes inside `<head>`, `body-start` and `body-end` sit either side of `<main>`.

```astro
<Base title="A page">
	<link slot="head" rel="icon" href="/favicon.svg" />
	<SkipLink slot="body-start" id="main" title="Skip to content" />
	<p>Your page.</p>
	<footer slot="body-end">Footer</footer>
</Base>
```

Build your own layout on the same head with the `Head` component, which is where all of the meta
tags live.

```astro
---
import { Head } from "@fylgja/astro/components";
---

<html lang="en">
	<Head title="A page" siteName="My site" themeColor="#fff" rss={rssUrl} />
	<body>
		<slot />
	</body>
</html>
```

### Head props

`Head` renders the whole `<head>`, so it takes more than the layout passes it.

| Prop | Default | Does |
| ---- | ------- | ---- |
| `title` | | Page title, required. |
| `siteName`, `separator` | `" - "` | Joined after the title, unless the title is the site name. |
| `description`, `publisher` | | Meta description and author. |
| `image`, `pageType` | `"website"` | Open Graph image and type. |
| `canonical` | The page URL | Canonical link. |
| `favicon`, `icon`, `appleIcon` | `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` | Icons, pass `false` to leave one out. |
| `manifest`, `sitemap`, `rss` | | Linked when given. |
| `fediverse` | | `fediverse:creator` attribution. |
| `colorScheme` | `"light-dark"` | The `color-scheme` meta. |
| `themeColor`, `themeColorDark` | | Theme colour, the dark one behind a media query. |
| `themeStorageKey` | `"fylgja-theme"` | Restores the theme of the [ThemeToggle](#themetoggle), `false` to leave it out. |

The `socials` slot replaces the Open Graph and Twitter block if you would rather write your own,
and the default slot appends to the end of the head.

## Styling

The integration loads the stylesheet of every Fylgja package you have installed, in the order a
stylesheet expects.

1. `@fylgja/tokens`, the custom properties everything else builds on.
2. `@fylgja/base`, the class-less base styles.
3. `@fylgja/utilities`, last, so a utility class can win.

You list packages, not files. Each package points at its own CSS through the `style` field in its
manifest, which is also how a package that ships JS as well, like `@fylgja/tokens`, still gives you
the stylesheet and not the script.

Loading a stylesheet for you is a Fylgja only feature, so only `@fylgja/` packages are picked up.
Any other library stays your call, made in your own stylesheet, where you also decide where it
sits in the cascade.

None of them are installed for you. They are optional peer dependencies with no version range, so
you pick the packages and the versions.

```bash
npm install @fylgja/tokens @fylgja/base @fylgja/utilities
```

Every package is resolved against your project and loaded only when it is found, so installing two
of the three loads two of the three. A package you do not have is skipped, and so is a Fylgja
package that ships no CSS at all, like `@fylgja/snap-slider`. Neither is a problem, so neither says
anything. Add a Fylgja package when you want it and its styling comes along.

### Choosing the packages

Pass an array to replace the list, in the order given. This is also how you add the Fylgja
component packages.

```js
fylgja({
	autoInclude: ["@fylgja/tokens", "@fylgja/base", "@fylgja/card", "@fylgja/utilities"],
});
```

An entry that points at a file is used as given, for the rare case where a Fylgja package ships
more than one stylesheet.

```js
fylgja({
	autoInclude: ["@fylgja/tokens/css/index.min.css", "@fylgja/base"],
});
```

Use `autoInclude: false` to load none of them and handle the stylesheet yourself.

> [!IMPORTANT]
> These are injected before your own styles, so your CSS wins over all of them, including
> `@fylgja/utilities`. If you need your styles to sit between the base and the utilities, drop
> utilities from the list and `@import "@fylgja/utilities"` at the end of your own stylesheet.

## Markdown plugins

The plugins are plain Sätteri plugins, so you can also add them by hand, or use them anywhere
Sätteri runs.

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

Note which list each plugin belongs to. `callouts`, `wrapTables` and `imageAttributes` run on the Markdown tree
(`mdastPlugins`), `externalLinks` runs on the HTML tree (`hastPlugins`).

`callouts`, `wrapTables` and `imageAttributes` are functions, so you call them. `externalLinks` has nothing to
configure and is passed as is.

Every plugin is also available on its own, if you only need one.

```js
import { wrapTables } from "@fylgja/astro/markdown/wrap-tables";
```

### callouts

Turns GitHub style blockquote alerts into callouts.

```md
> [!NOTE]
> Useful information that users should know.
```

Becomes;

```html
<div class="callout" data-callout="note">
	<p class="callout-title">
		<svg aria-hidden="true">...</svg>
		<strong>Note</strong>
	</p>
	<p>Useful information that users should know.</p>
</div>
```

This is the markup [@fylgja/callout](https://github.com/fylgja/fylgja/tree/main/components/callout)
styles, so the two work together with nothing in between.

```bash
npm install @fylgja/callout
```

It is a `@fylgja/` package, so add it to `autoInclude` and the stylesheet comes along.

```js
fylgja({
	autoInclude: ["@fylgja/tokens", "@fylgja/base", "@fylgja/callout", "@fylgja/utilities"],
});
```

Supports `NOTE`, `TIP`, `IMPORTANT`, `WARNING` and `CAUTION`, in any casing. The type lands in
`data-callout`, which is what drives the colour.

Icons are the GitHub octicons. The component styles whatever `<svg>` it finds in the title, so
they are only there to be a sensible default.

#### Custom titles

Text after the type becomes the title, the
[Obsidian callout](https://help.obsidian.md/callouts) syntax.

```md
> [!NOTE] Worth knowing
> Useful information that users should know.
```

```html
<strong>Worth knowing</strong>
```

Inline markup works, so a title can hold a link or a bit of emphasis. Without one the title is the
type, written out as `Note`, `Tip` and so on. A callout can also be a title on its own, with no
body under it.

```md
> [!TIP] Read the **manual**

> [!WARNING]- Folded, with a custom title
> Hidden until you open it.
```

#### Collapsible callouts

Add `-` or `+` after the type to render a `<details>` element instead of a `<div>`, using the
collapse syntax from [Obsidian callouts](https://help.obsidian.md/callouts). With `-` the callout
starts closed, with `+` it starts open.

```md
> [!WARNING]-
> Hidden until you open it.

> [!TIP]+
> Open, but you can fold it away.
```

The title becomes a `<summary>` and picks up a chevron with the `callout-fold-icon` class, which
the component rotates as the callout opens. Everything else stays the same, so the same CSS covers
both forms.

```html
<details class="callout" data-callout="warning">
	<summary class="callout-title">
		<svg aria-hidden="true">...</svg>
		<strong>Warning</strong>
		<svg class="callout-fold-icon" aria-hidden="true">...</svg>
	</summary>
	<p>Hidden until you open it.</p>
</details>
```

#### Custom variants

`variants` adds types on top of the built in five. A string is a type on its own, an object can
carry a label and an icon.

```js
callouts({
	variants: [
		"success",
		{ type: "question", label: "FAQ", icon: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Z" },
	],
});
```

```md
> [!SUCCESS]
> Everything went through.
```

```html
<div class="callout" data-callout="success">
	<p class="callout-title"><strong>Success</strong></p>
	<p>Everything went through.</p>
</div>
```

`icon` is path data for a 16x16 icon, matching the built in octicons. Leave it out and the title
has no icon at all, as `success` does above.

`@fylgja/callout` colours anything it does not recognise with your brand colour, so a new type
works right away. Give it a colour of its own with one declaration.

```css
.callout:where([data-callout="success"]) {
	--callout-style: seagreen;
}
```

Reusing a built in name overrides it, which is how you change an icon or a label without adding a
type.

```js
callouts({ variants: [{ type: "note", label: "Heads up" }] });
```

A type name is escaped before it reaches the pattern, so punctuation is safe to use.

#### Options

- `className` (string, default `"callout"`) sets the base class. The title and its text build on
  content build on it, so `"admonition"` gives you `admonition-title` and
  `admonition-title-text`. The `data-callout` attribute does not change.
- `titles` (boolean, default `true`) reads a custom title from the text after the type. With this
  off that text stays part of the content.
- `variants` (array, default `[]`) adds types, see above.

```js
callouts({ className: "admonition", titles: false });
```

### wrapTables

Wraps every table in a scroll container, so a wide table does not break the page layout.

```html
<div class="scroll-x" tabindex="0">
	<table>...</table>
</div>
```

The `tabindex` keeps the scroll area reachable with a keyboard.
Style `.scroll-x` yourself, or use the utility from [Fylgja](https://fylgja.dev).

#### Options

- `className` (string, default `"scroll-x"`) sets the class on the wrapper.

```js
wrapTables({ className: "table-scroll" });
```

### imageAttributes

Adds attributes to an image, the same syntax Sätteri's `headingAttributes` feature gives headings.

```md
![A pixel](./pixel.png){ #hero .rounded width=400 data-caption="A pixel" }
```

```html
<img src="./pixel.png" alt="A pixel" id="hero" class="rounded" width="400" data-caption="A pixel" />
```

Takes `#id`, `.class` (as many as you like), and `key=value` with the value quoted when it has
spaces. The block has to touch the image, so a `{` later in the sentence is left alone.

```md
![alt](a.png) not attributes {.x}
```

#### Default attributes

`defaults` puts attributes on every image, so a shared `loading` or class does not have to be
repeated on each one.

```js
imageAttributes({
	defaults: { loading: "lazy", decoding: "async", class: "media" },
});
```

An image overrides a default with its own block, so `{ loading=eager }` wins. `class` is the one
exception, it is added to rather than replaced, since a default class is usually a base the image
builds on.

```md
![alt](a.png){ .rounded }
```

```html
<img src="a.png" alt="alt" loading="lazy" decoding="async" class="media rounded" />
```

#### Local images

Works on local images too, where the attributes are carried through `astro:assets` and land next
to the ones Astro generates. A default beats the one Astro would have used, so
`loading: "eager"` really is eager.

```html
<img src="/_astro/pixel.B-OjCZyu.webp" alt="A pixel" id="hero" data-caption="A pixel"
	class="rounded" loading="lazy" decoding="async" width="1" height="1" />
```

### externalLinks

Adds `target="_blank"` and `rel="noopener noreferrer"` to links that point outside your site.

```html
<a href="https://example.com" target="_blank" rel="noopener noreferrer">Example</a>
```

Only `http`, `https` and protocol relative (`//example.com`) links are treated as external.
Relative links, anchors, `mailto:` and other protocols are left alone.

## Testing

The `test` folder is an Astro site that installs `@fylgja/astro` the same way a real project does,
so the package is exercised through its published entry points rather than through relative paths.

```bash
npm install
npm test
```

`npm test` builds the site and then checks the built HTML for the markup every feature is supposed
to produce, so a regression fails the build instead of going unnoticed.

```bash
npm run dev     # the test site, with hot reload
npm run build   # build only, no checks
```

The test site doubles as the demo. It is a small docs site styled with Fylgja CSS, with a page per
group of components, each showing a live demo next to its usage, and pages for the Markdown plugins
on both `.md` and `.mdx`. Add a demo there when you add a feature, and a matching check in
`test/verify.js`.

## License

MIT
