# Speculation

Renders a [speculation rules](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)
script, so the browser can prerender the next page.

```astro
<Speculation />
```

The default prerenders same origin links at `moderate` eagerness, skipping downloads, `nofollow`
links, and anything marked `.do-not-prerender`. Pass `rules` to replace them, or `false` to render
nothing.

```astro
<Speculation rules={{ prefetch: [{ where: { href_matches: "/*" }, eagerness: "conservative" }] }} />
```
