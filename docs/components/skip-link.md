# SkipLink

A visually hidden link that appears on focus, so keyboard users can jump past the navigation.

```astro
<SkipLink id="main" title="Skip to content" />
```

| Prop    | Type     | Does                                      |
| ------- | -------- | ----------------------------------------- |
| `id`    | `string` | The id of the element to jump to, no `#`. |
| `title` | `string` | The link text.                            |

Styling uses the [Fylgja tokens](https://fylgja.dev/library/tokens/) `--root-fg`, `--root-bg` and
`--shadow-2`.
