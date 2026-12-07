# Menu

A dropdown of links and actions opened from a button, the
[Fylgja UI menu](https://fylgja.dev/ui/overlays/menu/). It opens through `popovertarget`, see
Fylgja UI for the positioning and the accessibility.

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

| Prop       | Default   | Does                                                                      |
| ---------- | --------- | ------------------------------------------------------------------------- |
| `label`    | required  | The trigger text, or its accessible name when the `trigger` slot is used. |
| `items`    | `[]`      | The items, see below, or `"separator"` for a divider.                     |
| `position` |           | A `position-area` value, like `block-end span-inline-start`.              |
| `id`       | generated | The id of the menu.                                                       |
| `class`    |           | Class on the trigger.                                                     |
| `style`    |           | Inline styles on the trigger.                                             |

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
