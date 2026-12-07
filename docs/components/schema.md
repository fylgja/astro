# Schema

Renders a [JSON-LD](https://json-ld.org) block, for structured data. Usually placed in the `head`
slot of the [layout](../layout.md).

```astro
<Schema data={{ "@context": "https://schema.org", "@type": "Article", headline: title }} />
```

| Prop   | Type     | Does                                               |
| ------ | -------- | -------------------------------------------------- |
| `data` | `object` | Serialised as it is given, nothing is added to it. |

A `<` in a value is escaped, so a string can never end the script early.
[Accordion](accordion.md) and [Breadcrumbs](breadcrumbs.md) use it for their `schema` prop.
