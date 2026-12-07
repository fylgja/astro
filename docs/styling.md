# Styling

The integration loads the stylesheet of every Fylgja package you have installed, in the order a
stylesheet expects.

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

> [!IMPORTANT]
> These are injected before your own styles, so your CSS wins over all of them, including
> `@fylgja/utilities`. If you need your styles to sit between the base and the utilities, drop
> utilities from the list and `@import "@fylgja/utilities"` at the end of your own stylesheet.
