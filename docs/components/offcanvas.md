# Offcanvas

A full height panel that slides in from the side, the
[Fylgja UI offcanvas](https://fylgja.dev/ui/overlays/offcanvas/). It takes the same props as the
[Modal](modal.md), plus the side it comes from. The body scrolls on its own when the content is
taller than the screen.

```astro
<Offcanvas title="Menu">
	<nav>...</nav>
</Offcanvas>

<Offcanvas title="Filters" side="start">...</Offcanvas>
```

| Prop   | Default | Does                                          |
| ------ | ------- | --------------------------------------------- |
| `side` | `"end"` | The edge it slides in from, `end` or `start`. |

Set `--dialog-px` to change the padding on the sides of the body, like `0` for menu items that reach
the edges of the panel. The title keeps its own padding.

```astro
<Offcanvas title="Menu" style="--dialog-px: 0">
	<nav>...</nav>
</Offcanvas>
```
