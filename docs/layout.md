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

Every [`Head`](#head) prop is passed on, so `canonical`, `author`, `themeColor` and the rest work
on the layout too. These are the ones the layout adds or changes.

| Prop        | Default    | Does                                                                 |
| ----------- | ---------- | -------------------------------------------------------------------- |
| `title`     | `siteName` | Page title, joined with `siteName`. Optional here, unlike on `Head`. |
| `lang`      | `"en"`     | On `<html>`, and passed to `Head` for `og:locale`.                   |
| `dir`       | `"ltr"`    | On `<html>`.                                                         |
| `theme`     | `"auto"`   | `data-theme` on `<html>`, for a theme toggle to write to.            |
| `sitemap`   | See below  | The sitemap link, `false` to leave it out.                           |
| `main`      | `true`     | `false` renders the page straight into `<body>`, with no `<main>`.   |
| `mainId`    | `"main"`   | The id of `<main>`, the target of a skip link.                       |
| `container` | `true`     | `false` leaves the `container` class off `<main>`.                   |
| `class`     |            | Added to `<main>`, next to `container`.                              |
| `style`     |            | Inline style on `<main>`.                                            |

The `container` class comes from [`@fylgja/utilities`](https://fylgja.dev/library/utilities/),
so install that to get the width and the gutters.

```astro
<Base title="A post" siteName="My site" pageType="article" author="Jane Doe" image={cover} imageAlt="The cover">
	<p>Your post.</p>
</Base>
```

Pass `main={false}` when your own layout builds the `<main>`, so the page does not end up with two.
`class`, `style`, `mainId` and `container` do nothing then.

### Frontmatter

As a Markdown layout, the frontmatter fills `title`, `description`, `siteName`, `image`,
`imageAlt`, `author`, `publisher`, `pageType`, `canonical`, `locale`, `lang`, `dir` and `theme`.
A prop passed directly wins over the frontmatter.

### Sitemap

The layout links `/sitemap-index.xml` (under your `base`) only when `@astrojs/sitemap` is in the
final config and `site` is set, which the Fylgja integration reports to the layout. Without the
integration, or without a sitemap, no link is added. Pass `sitemap` to set the path yourself, or
`false` to leave it out. A custom `filenameBase` is followed when the Fylgja integration adds the
sitemap. When you add `@astrojs/sitemap` yourself with a custom `filenameBase`, pass `sitemap`.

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
| `description`                    |                                                         | Meta description.                                          |
| `publisher`                      |                                                         | The `publisher` meta.                                      |
| `author`                         | `publisher`                                             | The `author` meta, set it per page for a blog post.        |
| `image`                          |                                                         | Open Graph image, an `ImageMetadata` or a path.            |
| `imageAlt`                       |                                                         | `og:image:alt`.                                            |
| `pageType`                       | `"website"`                                             | `og:type`.                                                 |
| `canonical`                      | The page URL                                            | Canonical link and `og:url`, `false` to leave the link out. |
| `lang`, `locale`                 |                                                         | `og:locale`, see below.                                    |
| `twitterCard`                    | `"summary_large_image"` with an image, else `"summary"` | `twitter:card`.                                            |
| `twitterSite`                    |                                                         | `twitter:site`, like `@fylgja`.                            |
| `favicon`, `icon`, `appleIcon`   | `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` | Icons, pass `false` to leave one out.                      |
| `manifest`, `sitemap`, `rss`     |                                                         | Linked when given.                                         |
| `fediverse`                      |                                                         | `fediverse:creator` attribution.                           |
| `colorScheme`                    | `"light-dark"`                                          | The `color-scheme` meta, `light-dark` writes `light dark`. |
| `themeColor`, `themeColorDark`   |                                                         | Theme color, the dark one behind a media query.            |
| `themeStorageKey`                | `"theme-preference"`                                        | Restores the theme of the [ThemeToggle](components/theme-toggle.md), `false` to leave it out. |

`canonical` takes a `URL` or a string. A relative string is resolved against `site`, or the page
URL when there is no `site`. With `canonical={false}`, `og:url` falls back to the page URL. The
image URL is made absolute the same way.

An `ImageMetadata` image, from an `import` of a local file, also writes `og:image:width` and
`og:image:height`. A string path writes neither, since its size is unknown.

`og:locale` uses `locale` when given, written as `language_TERRITORY` (like `nl_NL`). Otherwise it
comes from `lang` when that names a region, so `lang="en-US"` gives `en_US` and a plain `en` gives
no tag.

The inline script that restores the theme catches the error `localStorage` throws in a sandboxed
iframe, so the page still renders there.

The `socials` slot replaces the Open Graph block if you would rather write your own, and the
default slot appends to the end of the head.
