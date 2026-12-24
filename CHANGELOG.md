# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]
[unreleased]: https://github.com/fylgja/astro/compare/0.5.0...HEAD

## 0.5.0 - 2026-12-24
[0.5.0]: https://github.com/fylgja/astro/compare/0.4.0...0.5.0

### Added

- Search takes `variant="icon"`, which keeps the button an icon on every screen size.
- `--dialog-px` sets the padding on the sides of the Offcanvas body, like `0` for menu items that
  reach the edges of the panel.

### Changed

- The close button of the Search dialog shows a cross instead of `Esc`, like the Modal and the
  Offcanvas. The clear button of the browser is hidden, as it would be a second cross next to it.

### Fixed

- The `button` variant of ThemeToggle shows its hover in dark mode.
- The icon of the `button` variant of ThemeToggle no longer animates from the sun to the moon on
  every page load in dark mode.
- The focus ring of the Search field is as strong as on other form fields.

## 0.4.0 - 2026-12-24
[0.4.0]: https://github.com/fylgja/astro/compare/0.3.0...0.4.0

### Added

- The `Search` component, a search dialog that works on a Pagefind index or a JSON index of your own.
- The `search.pagefind` option, which runs Pagefind after the build and makes it the default source
  of `Search`.
- Collection items take a `group`, like a series, to filter on and to sort by with the new `group`
  sort. The filter shows the groups and the tags under their own heading, set with `groupsLabel`
  and `tagsLabel`.
- Collection items take `draft`, which keeps an item out of the list and the count until the visitor
  picks `draftLabel` in the filter.

### Changed

- The thumbnails in the list view of the Collection are a third larger.
- The filter of the Collection is named `filter` instead of `tag`, with values like `tag:Jazz`.

### Fixed

- The `autoInclude` stylesheets no longer load a second time in `astro dev`, after the styles of
  the project, where they won from overrides in the same layer.
- An error from inside the MDX or sitemap integration is no longer reported as a package that is not
  installed.

## 0.3.0 - 2026-12-23
[0.3.0]: https://github.com/fylgja/astro/compare/0.2.0...0.3.0

### Added

- Toc takes a `label` slot to replace the title text (for an icon next to it), `summaryClass` to
  style the summary of a collapsible list (like `btn w-full`), `indent` for nested lists and
  `style` on the `nav`.

### Changed

- The `autoInclude` stylesheets load in the shared `theme`, `base`, `components` and `utilities`
  layers instead of sublayers of `fylgja`. `@fylgja/tokens` goes in `theme`, `@fylgja/base` in
  `base`, `@fylgja/utilities` in `utilities` and every other package in `components`, so the
  order of `autoInclude` no longer decides the cascade.
- **Breaking:** `layer` is a boolean now. The string form from 0.2.0, which renamed the layer, is
  gone. `layer: false` still loads the stylesheets unlayered.
- The ThemeToggle and the Head restore script store the theme under `theme-preference` instead
  of `fylgja-theme`. A project that relied on the old default loses the stored choice once.

### Fixed

- The `color-scheme` meta reads `light dark`. It was `light-dark`, which browsers ignore.
- The `button` ThemeToggle no longer shows a pressed background in dark mode.

## 0.2.0 - 2026-12-23
[0.2.0]: https://github.com/fylgja/astro/compare/0.1.0...0.2.0

### Added

- The `layer` option, to rename the cascade layer or turn it off.
- Tabs take a `group`, so every Tabs on the page with the same group switches together, matched
  by the new `value` on each tab. `persist` remembers the choice in `localStorage` (`true` or
  `"local"`) or `sessionStorage` (`"session"`).
- Head props `author` (separate from `publisher`), `imageAlt`, `locale`, `twitterCard` and
  `twitterSite`. An `ImageMetadata` image also sets `og:image:width` and `og:image:height`.
- Base forwards every Head prop, and takes `main`, `mainId` and `container` to shape or drop the
  `<main>` element.
- `Collection` is exported from `@fylgja/astro/components`.

### Changed

- The stylesheets from `autoInclude` load in cascade layers, each package in a sublayer of
  `fylgja` (`fylgja.tokens`, `fylgja.base`, ...). Your unlayered CSS now always wins over them,
  whatever the specificity. Set `layer: false` for the old behavior.
- Generated ids are stable between builds instead of random, so a rebuild no longer changes the
  HTML of every page. The Tabs ids changed format, from `tab-<uuid>-0` to `tabs-<hash>-tab-0`.
- Head `canonical` accepts a string or `false`, and `og:url` follows it. `og:image` resolves
  against `site`. `twitter:card` is always set.
- Base links the sitemap only when `@astrojs/sitemap` is in the config, not whenever `site` is set.
- A single Share item uses its own label, a lone copy button reads "Copy link", and Share renders
  nothing when it has no items.

### Fixed

- `@astrojs/mdx` and `@astrojs/sitemap` are peer dependencies now, so a project on a newer
  version no longer gets a second copy installed next to its own.
- The Lightning CSS warning for `:target-current`, `:target-before` and `:target-after` is no
  longer printed on every build. Browsers support these scroll marker pseudo-classes, Lightning
  CSS does not know them yet but keeps the rule.
- The `color-scheme` of a stored theme applies on every page, not only on pages with a ThemeToggle.
- The ThemeToggle and Share elements no longer add their listeners twice when moved in the DOM.
- The Share email body no longer starts with two blank lines when there is no `text`.
- Breadcrumbs strip `.html` from a segment instead of dropping it, so `build.format: "file"`
  keeps the last crumb.
- The Head theme script survives a blocked `localStorage`, like in a sandboxed iframe.
- An out of range `selected` on Tabs falls back to a valid tab instead of hiding every panel.
- SkipLink hides with `clip-path` instead of the deprecated `clip`.

## 0.1.0 - 2026-12-07

Initial Release 🎉
