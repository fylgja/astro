# Styling

The integration loads the stylesheet of every Fylgja package you have installed, in the order a
stylesheet expects, and puts them in [cascade layers](#cascade-layers).

1. [`@fylgja/tokens`](https://fylgja.dev/library/tokens/), the custom properties everything else builds on.
2. [`@fylgja/base`](https://fylgja.dev/library/base/), the class-less base styles.
3. [`@fylgja/utilities`](https://fylgja.dev/library/utilities/), last, so a utility class can win.

None of them are installed for you. They are optional peer dependencies with no version range, so
you pick the packages and the versions.

```bash
npm install @fylgja/tokens @fylgja/base @fylgja/utilities
```

You list packages, not files. Each package points at its own CSS through the `style` field in its
manifest, which is also how a package that ships JS as well, like `@fylgja/tokens`, still gives you
the stylesheet and not the script.

Every package is resolved against your project and loaded only when it is found, so installing two
of the three loads two of the three. A package you do not have is skipped, and so is a Fylgja
package that ships no CSS at all, like `@fylgja/snap-slider`. Neither is a problem, so neither says
anything.

Loading a stylesheet for you is a Fylgja only feature, so only `@fylgja/` packages are picked up.
Any other library stays your call, made in your own stylesheet, where you also decide where it
sits in the cascade.

## Choosing the packages

Pass an array to replace the list, in the order given. This is also how you add the
[Fylgja component packages](https://fylgja.dev/library/components/), keep `@fylgja/utilities`
last.

```js
fylgja({
	autoInclude: ["@fylgja/tokens", "@fylgja/base", "@fylgja/card", "@fylgja/utilities"],
});
```

An entry that points at a file is used as given, for the rare case where a Fylgja package ships
more than one stylesheet.

```js
fylgja({
	autoInclude: ["@fylgja/tokens/css/index.min.css", "@fylgja/base"],
});
```

Use `autoInclude: false` to load none of them and handle the stylesheet yourself.

## Cascade layers

Every stylesheet goes in a [cascade layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer),
each package in a sublayer of `fylgja` named after it. The order is declared before anything
loads, so it is the order of `autoInclude` and nothing else.

```css
@layer fylgja.tokens, fylgja.base, fylgja.utilities;
```

Styles outside a layer always win over styles in one, so your own CSS overrides Fylgja without
having to match its specificity, and without depending on the order the stylesheets end up in.
That includes `@fylgja/utilities`. If a utility class has to beat your styles, put those styles
in a layer of their own and declare the order yourself.

```css
@layer fylgja, site;

@layer site {
	a {
		color: var(--color-accent);
	}
}
```

Add styles at the level of a package by writing them in its sublayer. A rule in `fylgja.base`
comes after the base styles and still loses to the utilities.

```css
@layer fylgja.base {
	h1 {
		text-wrap: balance;
	}
}
```

Use `layer` to pick another name, or `layer: false` to load the stylesheets unlayered. Unlayered,
they are injected before your own styles, so your CSS still wins when the specificity is equal.

```js
fylgja({ layer: "vendor" });
```
