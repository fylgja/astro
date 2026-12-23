# Breadcrumbs

The trail to the current page, built from the URL when no `items` are given. Each path segment
becomes a crumb, `getting-started` is shown as `Getting started`. The markup is the one
[`@fylgja/breadcrumbs`](https://fylgja.dev/library/components/breadcrumbs/) styles, add it to
[`autoInclude`](../styling.md) for the separators.

```astro
<Breadcrumbs schema />
<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog/" }, { label: title, href: Astro.url.pathname }]} />
```

| Prop        | Default                | Does                                                 |
| ----------- | ---------------------- | ---------------------------------------------------- |
| `items`     | From the URL           | `{ label, href }`, the last one is the current page. |
| `homeLabel` | `"Home"`               | The first crumb, when built from the URL.            |
| `label`     | `"Breadcrumb"`         | The label of the `nav`.                              |
| `schema`    | `false`                | Also renders BreadcrumbList structured data.         |
| `back`      | `true`                 | A link back to the parent page on small screens.     |
| `backLabel` | `"Go back to {label}"` | The accessible name of the back link.                |
| `class`     |                        | Class on the `nav`.                                  |
| `style`     |                        | Inline styles on the `nav`.                          |

Nothing renders on the home page, a trail of one says nothing. The links follow the `base` and
`trailingSlash` of the Astro config. With `build.format: "file"` the `.html` is left out of the
labels, and `index.html` adds no crumb of its own.

Below the `md` breakpoint the trail makes room for an arrow back to the parent page. That switch
uses the display utilities, so keep `@fylgja/utilities` after `@fylgja/breadcrumbs` in
`autoInclude`.
