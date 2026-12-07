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
