# Modal

A dialog opened from a button, the [Fylgja UI modal](https://fylgja.dev/ui/overlays/modal/). It
opens and closes through invoker commands, see [browser support](README.md#browser-support).

```astro
<Modal title="Welcome" label="Open modal">
	<p>Some content.</p>
</Modal>
```

| Prop         | Default   | Does                                                           |
| ------------ | --------- | -------------------------------------------------------------- |
| `title`      | required  | The heading of the dialog, also its accessible name.           |
| `label`      | `title`   | The trigger text, `false` leaves the trigger out.              |
| `closedby`   | `"any"`   | `any` also closes on a click outside, `closerequest` does not. |
| `closeLabel` | `"Close"` | The label of the close button.                                 |
| `id`         | generated | The id of the dialog.                                          |
| `class`      |           | Class on the dialog.                                           |
| `style`      |           | Inline styles on the dialog.                                   |

The `trigger` slot replaces the trigger text, `label` then becomes its accessible name. To open the
dialog from somewhere else, give it an `id` and use a button of your own.

```html
<button type="button" commandfor="welcome" command="show-modal">Open</button>
```
