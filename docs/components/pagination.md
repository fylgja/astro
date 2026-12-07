# Pagination

Page links for a route that uses Astro's
[`paginate()`](https://docs.astro.build/en/guides/routing/#pagination), the
[Fylgja UI pagination](https://fylgja.dev/ui/navigation/pagination/). Pass it the `page` prop.

```astro
<Pagination page={page} />
```

| Prop        | Default           | Does                                               |
| ----------- | ----------------- | -------------------------------------------------- |
| `page`      | required          | The `page` prop of the route.                      |
| `siblings`  | `1`               | Pages shown on each side of the current one.       |
| `href`      | From `page.url`   | `(page) => url`, for routes not named `[...page]`. |
| `label`     | `"Pagination"`    | The label of the `nav`.                            |
| `prevLabel` | `"Previous page"` | The label of the previous link.                    |
| `nextLabel` | `"Next page"`     | The label of the next link.                        |
| `class`     |                   | Class on the `nav`.                                |

The first and the last page are always shown, with a gap where pages are skipped. Nothing renders
when there is only one page.
