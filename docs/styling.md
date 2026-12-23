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

Pass an array to replace the list. This is also how you add the
[Fylgja component packages](https://fylgja.dev/library/components/). Each package lands in its
[cascade layer](#cascade-layers), so the order of the list does not matter.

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

Every stylesheet goes in one of four [cascade layers](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer),
the same names most CSS tools use. Their order is declared before anything loads.

```css
@layer theme, base, components, utilities;
```

| Layer        | Packages                                                       |
| ------------ | -------------------------------------------------------------- |
| `theme`      | `@fylgja/tokens`                                               |
| `base`       | `@fylgja/base`                                                 |
| `components` | Every other Fylgja package, like `@fylgja/card` or `@fylgja/callout` |
| `utilities`  | `@fylgja/utilities`                                            |

Because the mapping is fixed, the order of `autoInclude` no longer decides the cascade. A
component package listed after `@fylgja/utilities` still loses to a utility class.

Styles outside a layer always win over styles in one, so your own CSS overrides Fylgja without
having to match its specificity. That includes the utilities. To keep a utility class winning
over your styles, write them in one of the layers before it.

```css
@layer components {
	.site-header {
		padding-block: var(--size-4);
	}
}
```

A rule in a layer comes after the Fylgja rules in that layer, so `@layer base { h1 { ... } }`
overrides the base styles and still loses to the components and utilities.

Use `layer: false` to load the stylesheets unlayered. They are then injected before your own
styles, in the order of `autoInclude`, so your CSS wins when the specificity is equal.

```js
fylgja({ layer: false });
```
