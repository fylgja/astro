# Share

A share button, built on the [Menu](menu.md). It offers the share sheet of the device, copying the
link and email by default, and more services through `links`. With one option it renders that
button or link on its own, without a menu.

```astro
<Share title={title} text={description} />
<Share
	title={title}
	links={[{ label: "Bluesky", href: "https://bsky.app/intent/compose?text={title}%20{url}", icon: blueskySvg }]}
/>
```

| Prop       | Default                       | Does                                           |
| ---------- | ----------------------------- | ---------------------------------------------- |
| `title`    | required                      | The title that is shared.                      |
| `url`      | `Astro.url`                   | The page being shared.                         |
| `text`     |                               | Share text, used by the share sheet and email. |
| `targets`  | `["native", "copy", "email"]` | The built in options, in order, see below.     |
| `links`    | `[]`                          | More services, added after the targets.        |
| `label`    | `"Share"`                     | The accessible name of the button, see below.  |
| `labels`   |                               | Replaces the label of a target, or `copied`.   |
| `position` |                               | A `position-area` value for the menu.          |
| `class`    |                               | Class on the button.                           |
| `style`    |                               | Inline styles on the button.                   |

| Target   | Does                                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| `native` | Opens the share sheet of the device. Left out of the menu when there is none. On its own it copies the link instead. |
| `copy`   | Copies the link, and shows `labels.copied` for a moment.                                                              |
| `email`  | Opens a new email with the title, text and link.                                                                      |

With one option the button is named after it, `Share via Bluesky` for a link and `Copy link` for
`copy`. A `label` of your own replaces that name as is. With no options at all nothing renders.

A link is `{ label, href, icon }`. `{url}`, `{title}` and `{text}` in the `href` are filled in and
encoded, and `icon` takes SVG markup. Links open in a new tab.

The default slot holds the icon of the button, fill it to use your own icon or label.
