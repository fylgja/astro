# ThemeToggle

Sets `data-theme` on `<html>` and remembers the choice in `localStorage`. Every toggle on the page
stays in sync.

```astro
<ThemeToggle variant="button" />
<ThemeToggle themes={{ light: "Light", dark: "Dark", dim: "Dim" }} />
```

The `button` variant is a sun and a moon that flip between light and dark. Until it is clicked the
page follows the system, and when the system scheme changes the choice is dropped so the page
follows the system again. The `select` variant offers `auto` next to every theme you pass.

| Prop         | Default                            | Does                                         |
| ------------ | ---------------------------------- | -------------------------------------------- |
| `variant`    | `"select"`                         | `select` or `button`.                        |
| `themes`     | `{ light: "Light", dark: "Dark" }` | The themes besides `auto`, for the select.   |
| `autoLabel`  | `"Auto"`                           | The option that follows the system.          |
| `label`      | `"Color scheme"`, `"Dark mode"`    | The accessible name of the select or button. |
| `storageKey` | `"theme-preference"`                   | The `localStorage` key.                      |
| `class`      |                                    | Class on the control.                        |

[`Head`](../layout.md#head) restores the stored theme before the first paint, so a page never
flashes the wrong one. Its `themeStorageKey` prop has to match `storageKey`.

The integration sets `color-scheme` for `light` and `dark` on every page, so a stored theme also
applies on pages without a toggle. Colors that should follow it go on
`[data-theme]` in your own stylesheet, since [`@fylgja/base`](https://fylgja.dev/library/base/)
switches its dark colors on `prefers-color-scheme`.

```css
:root[data-theme="dark"] {
	--root-bg: hsl(0 15% 5%);
	--root-fg: hsl(0 0% 98%);
}
```
