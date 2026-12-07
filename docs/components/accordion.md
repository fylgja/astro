# Accordion

A list of details elements, where opening one closes the others. The markup is the
[Fylgja UI accordion](https://fylgja.dev/ui/data-display/accordion/).

```astro
<Accordion
	schema
	items={[
		{ summary: "Does it need JavaScript?", content: "<p>No.</p>", open: true },
		{ summary: "Is it accessible?", content: "Yes, it is a native element." },
	]}
/>
```

| Prop        | Default  | Does                                                   |
| ----------- | -------- | ------------------------------------------------------ |
| `items`     | required | `{ summary, content, open }`, where `content` is HTML. |
| `exclusive` | `true`   | Opening one item closes the others.                    |
| `schema`    | `false`  | Also renders FAQPage structured data, for a FAQ.       |
| `class`     |          | Class on the wrapper.                                  |
