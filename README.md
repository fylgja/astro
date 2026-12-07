# Fylgja Astro

[![Fylgja](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffylgja%2F.github%2Frefs%2Fheads%2Fmain%2Fassets%2Fbadge%2Fv1.0.0.json)](https://fylgja.dev/)
[![CI](https://img.shields.io/github/actions/workflow/status/fylgja/astro/test.yml?color=%230969da&label=&branch=main&logo=github&labelColor=%232b1c2c)](https://github.com/fylgja/astro/actions)
[![Version](https://img.shields.io/npm/v/@fylgja/astro?color=%230969da&label=&logo=npm&labelColor=%232b1c2c)](https://www.npmjs.com/package/@fylgja/astro)
[![Node](https://img.shields.io/node/v/@fylgja/astro?color=%230969da&label=&logo=nodedotjs&logoColor=white&labelColor=%232b1c2c)](https://www.npmjs.com/package/@fylgja/astro)
[![License](https://img.shields.io/github/license/fylgja/astro?color=%23ffb900&labelColor=%232b1c2c)](/LICENSE)

The [Fylgja](https://fylgja.dev) integration for [Astro](https://astro.build).

Add one entry to `integrations` and your project gets the Fylgja Markdown plugins, the Fylgja
stylesheets and the defaults a Fylgja site runs, the same way [Starlight](https://starlight.astro.build)
sets up a docs site. Next to it come Astro components built on the markup of
[Fylgja UI](https://fylgja.dev/ui/).

> [!NOTE]
> This package is in beta. It works, and the test site covers every feature, but the options and
> component props can still change before `1.0`. Pin the minor version if that matters to you.

## Installation

```bash
npm install @fylgja/astro
```

Add the Fylgja packages you want styled, they are optional peer dependencies.

```bash
npm install @fylgja/tokens @fylgja/base @fylgja/utilities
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
features Fylgja expects, loads the stylesheets of the Fylgja packages you installed, sets the code
block themes as a default, and adds the MDX and sitemap integrations.

```astro
---
import { Breadcrumbs, Menu, ThemeToggle } from "@fylgja/astro/components";
---

<Breadcrumbs schema />
<ThemeToggle variant="button" />
```

## Documentation

- [Options](docs/options.md), what the integration sets up and how to turn each part off.
- [Styling](docs/styling.md), which Fylgja stylesheets are loaded and in what order.
- [Components](docs/components/README.md), the Astro components, with a page for each.
- [Layout](docs/layout.md), the `Base` layout and the `Head` component.
- [Markdown plugins](docs/markdown.md), callouts, wrapped tables, image attributes and external links.

For the CSS itself, the design tokens, the utilities and the markup of every component, see
[fylgja.dev](https://fylgja.dev).

## Development

The `test` folder is an Astro site that installs `@fylgja/astro` the same way a real project does,
and doubles as the demo. It is a small docs site styled with Fylgja CSS, with a page for each
component and pages for the Markdown plugins on both `.md` and `.mdx`.

```bash
npm install
npm test        # builds the test site and checks the built HTML
npm run dev     # the test site, with hot reload
```

`npm test` checks the built HTML for the markup every feature is supposed to produce, so a
regression fails the build instead of going unnoticed. Add a demo when you add a feature, and a
matching check in `test/verify.js`.

## License

MIT
