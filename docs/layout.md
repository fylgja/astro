# Layout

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

## Props

| Prop          | Default  | Does                                                      |
| ------------- | -------- | --------------------------------------------------------- |
| `title`       |          | Page title, joined with `siteName`.                       |
| `description` |          | Meta description.                                         |
| `siteName`    |          | Site name, appended after the title.                      |
| `image`       |          | Social image, an `ImageMetadata` or a path.               |
| `lang`        | `"en"`   | On `<html>`.                                              |
| `dir`         | `"ltr"`  | On `<html>`.                                              |
| `theme`       | `"auto"` | `data-theme` on `<html>`, for a theme toggle to write to. |
| `class`       |          | Added to `<main>`, next to `container`.                   |
| `style`       |          | Inline style on `<main>`.                                 |

The `container` class comes from [`@fylgja/utilities`](https://fylgja.dev/library/utilities/),
so install that to get the width and the gutters.

## Slots

`head` goes inside `<head>`, `body-start` and `body-end` sit either side of `<main>`.

```astro
<Base title="A page">
	<link slot="head" rel="icon" href="/favicon.svg" />
	<SkipLink slot="body-start" id="main" title="Skip to content" />
	<p>Your page.</p>
	<footer slot="body-end">Footer</footer>
</Base>
```

## Head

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

`Head` renders the whole `<head>`, so it takes more than the layout passes it.

| Prop                             | Default                                                 | Does                                                       |
| -------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| `title`                          |                                                         | Page title, required.                                      |
| `siteName`, `separator`          | `" - "`                                                 | Joined after the title, unless the title is the site name. |
| `description`, `publisher`       |                                                         | Meta description and author.                               |
| `image`, `pageType`              | `"website"`                                             | Open Graph image and type.                                 |
| `canonical`                      | The page URL                                            | Canonical link.                                            |
| `favicon`, `icon`, `appleIcon`   | `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` | Icons, pass `false` to leave one out.                      |
| `manifest`, `sitemap`, `rss`     |                                                         | Linked when given.                                         |
| `fediverse`                      |                                                         | `fediverse:creator` attribution.                           |
| `colorScheme`                    | `"light-dark"`                                          | The `color-scheme` meta.                                   |
| `themeColor`, `themeColorDark`   |                                                         | Theme colour, the dark one behind a media query.           |
| `themeStorageKey`                | `"fylgja-theme"`                                        | Restores the theme of the [ThemeToggle](components/theme-toggle.md), `false` to leave it out. |

The `socials` slot replaces the Open Graph block if you would rather write your own, and the
default slot appends to the end of the head.
