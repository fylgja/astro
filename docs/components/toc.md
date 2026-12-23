# Toc

A table of contents from the headings of a Markdown or MDX entry.

```astro
---
const { Content, headings } = await render(entry);
---

<Toc headings={headings} />
<Toc headings={headings} collapsible maxDepth={4} />
```

| Prop          | Default          | Does                                                                                                |
| ------------- | ---------------- | --------------------------------------------------------------------------------------------------- |
| `headings`    | required         | The headings from `render()` or `getHeadings()`.                                                    |
| `minDepth`    | `2`              | The highest heading level shown.                                                                    |
| `maxDepth`    | `3`              | The deepest heading level shown.                                                                    |
| `label`       | `"On this page"` | The title, and the label of the `nav`.                                                              |
| `collapsible` | `false`          | Folds the list into a details element, for small screens. It closes again when a link is followed. |
| `summaryClass` | `"font-bold"`   | Class on the summary of a collapsible list, like `btn w-full` for a full width button.             |
| `indent`      |                  | Indent of a nested list, any CSS length. Defaults to `1rem`.                                        |
| `class`       |                  | Class on the `nav`.                                                                                 |
| `style`       |                  | Style on the `nav`.                                                                                 |

The link of the section in view is highlighted through `:target-current`, in browsers that support
it.

The `label` slot replaces the title text, in the summary of a collapsible list too. Use it to put
an icon next to the text.

```astro
<Toc headings={headings} collapsible summaryClass="btn w-full">
	<span slot="label">On this page</span>
</Toc>
```
