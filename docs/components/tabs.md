# Tabs

Tabs with a panel each, the [Fylgja UI tabs](https://fylgja.dev/ui/navigation/tabs/). Arrow keys,
Home and End move between the tabs.

```astro
<Tabs label="Getting started" items={[{ label: "Overview" }, { label: "Install guide" }]}>
	<p slot="overview">Fylgja is a lightweight CSS library.</p>
	<p slot="install-guide">Install the packages you need from npm.</p>
</Tabs>
```

| Prop       | Default  | Does                                          |
| ---------- | -------- | --------------------------------------------- |
| `items`    | required | The tabs, see below.                          |
| `label`    | required | The accessible name of the tab list.          |
| `selected` | `0`      | The index of the tab that starts selected.    |
| `vertical` | `false`  | Puts the tabs in a column next to the panels. |
| `class`    |          | Class on the element.                         |

A tab is `{ label, slot, content }`. The panel comes from the slot named `slot`, which defaults to
the label in kebab case, so `Install guide` reads the `install-guide` slot. `content` takes HTML
and is used instead of the slot.
