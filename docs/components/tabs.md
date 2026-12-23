# Tabs

Tabs with a panel each, the [Fylgja UI tabs](https://fylgja.dev/ui/navigation/tabs/). Arrow keys,
Home and End move between the tabs.

```astro
<Tabs label="Getting started" items={[{ label: "Overview" }, { label: "Install guide" }]}>
	<p slot="overview">Fylgja is a lightweight CSS library.</p>
	<p slot="install-guide">Install the packages you need from npm.</p>
</Tabs>
```

| Prop       | Default  | Does                                                             |
| ---------- | -------- | ---------------------------------------------------------------- |
| `items`    | required | The tabs, see below.                                             |
| `label`    | required | The accessible name of the tab list.                             |
| `selected` | `0`      | The index of the tab that starts selected, kept within the tabs. |
| `vertical` | `false`  | Puts the tabs in a column next to the panels.                    |
| `group`    |          | Tabs on the page with the same group switch together.            |
| `persist`  | `false`  | Remembers the choice, `true` or `"local"` in localStorage, `"session"` in sessionStorage. |
| `class`    |          | Class on the element.                                            |

A tab is `{ label, slot, content, value }`. The panel comes from the slot named `slot`, which
defaults to the label in kebab case, so `Install guide` reads the `install-guide` slot. `content`
takes HTML and is used instead of the slot. `value` matches the tab in a group and in storage, and
defaults to the slot name.

## Synced and remembered tabs

Give the tabs a `group` to switch them together, the way install commands for npm, pnpm and Yarn
stay on the package manager you picked. Tabs are matched by their value, not their position, so the
tabs in a group can come in a different order, or one can leave a tab out.

```astro
<Tabs label="Install with" group="package-manager" persist items={[{ label: "npm" }, { label: "pnpm" }]}>
	<pre slot="npm"><code>npm install @fylgja/astro</code></pre>
	<pre slot="pnpm"><code>pnpm add @fylgja/astro</code></pre>
</Tabs>
```

With `persist` the choice is saved under the group, or under the `label` when there is no group,
and restored on the next page load. The page renders the `selected` tab first, the saved one takes
over once the script runs. When storage is blocked, as in a sandboxed iframe, the tabs still work
and only forget the choice.
