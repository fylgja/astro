---
title: Markdown page
description: Exercises the Markdown plugins.
layout: "../layouts/Docs.astro"
---

# Markdown { #markdown-page .test-page }

Heading attributes above come from the `features` default.

## Callouts

> [!NOTE]
> A note callout.

> [!IMPORTANT]
> An important callout.

> [!CAUTION]
> A caution callout.

> [!WARNING]-
> A collapsible callout, closed on load.

> [!TIP]+
> A collapsible callout, open on load.

## Tables and links

| Column | Column |
| ------ | ------ |
| Cell   | Cell   |

An [external link](https://fylgja.dev) next to an [internal link](/mdx/).

## Custom callouts

> [!NOTE] A custom title
> Obsidian style, the text after the type becomes the title.

> [!TIP]- Folded with a **custom** title
> Inline markup in the title survives.

> [!WARNING] Only a title

> [!SUCCESS]
> A custom variant, added through the `variants` option.

> [!QUESTION]
> A custom variant falling back to its own label and icon.

> [!QUESTION] Does it take a custom title too?
> A custom title still wins over the variant label.

## Definition lists

Coffee
: A hot drink.
: Also a mood.

Tea
: Another drink.

## Images

![local](../pixel.png){ .rounded #hero data-caption="A pixel" }

![remote](https://fylgja.dev/brand/fylgja-app-icon.svg){ width=100 height=100 }
