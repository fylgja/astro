# Components

Import them from the barrel.

```astro
---
import { Accordion, Menu, Modal, Offcanvas, Share, Tabs, ThemeToggle } from "@fylgja/astro/components";
---
```

Or import one directly, if you prefer.

```astro
import SkipLink from "@fylgja/astro/components/SkipLink.astro";
```

Most components use the markup of [Fylgja UI](https://fylgja.dev/ui/), so they are styled by
[`@fylgja/base`](https://fylgja.dev/library/base/) and
[`@fylgja/utilities`](https://fylgja.dev/library/utilities/), which
[`autoInclude`](../styling.md) loads when they are installed. Their Fylgja UI page covers the
markup, the accessibility and the CSS, these pages cover the Astro props.

Components that need an id, to tie a button to its dialog or a tab to its panel, generate one
from their props. It is unique on the page and the same in every build, so a rebuild leaves the
HTML alone. Pass an `id` where a component takes one to pick your own.

| Component                         | Does                                                          | Fylgja UI                                                     |
| --------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| [Accordion](accordion.md)         | Details that open one at a time, and a FAQ.                   | [Accordion](https://fylgja.dev/ui/data-display/accordion/)    |
| [Breadcrumbs](breadcrumbs.md)     | The trail to the current page, built from the URL.            | [Breadcrumbs](https://fylgja.dev/ui/navigation/breadcrumbs/)  |
| [Collection](collection.md)       | Covers to sort, filter and page through in a lightbox.        |                                                               |
| [Head](../layout.md#head)         | The whole `<head>` with the meta tags a page needs.           |                                                               |
| [Menu](menu.md)                   | A dropdown of links and actions.                              | [Menu](https://fylgja.dev/ui/overlays/menu/)                  |
| [Modal](modal.md)                 | A dialog opened from a button.                                | [Modal](https://fylgja.dev/ui/overlays/modal/)                |
| [Offcanvas](offcanvas.md)         | A panel that slides in from the side.                         | [Offcanvas](https://fylgja.dev/ui/overlays/offcanvas/)        |
| [Pagination](pagination.md)       | Page links for a route that uses `paginate()`.                | [Pagination](https://fylgja.dev/ui/navigation/pagination/)    |
| [Schema](schema.md)               | A JSON-LD block for structured data.                          |                                                               |
| [Search](search.md)               | A search dialog on Pagefind or a JSON index.                  |                                                               |
| [Share](share.md)                 | The share sheet, copy link and email, with room for more.     | [Menu](https://fylgja.dev/ui/overlays/menu/)                  |
| [SkipLink](skip-link.md)          | A link past the navigation for keyboard users.                |                                                               |
| [Speculation](speculation.md)     | Speculation rules, so the browser can prerender the next page. |                                                              |
| [Tabs](tabs.md)                   | Tabs with a panel each, with keyboard support.                | [Tabs](https://fylgja.dev/ui/navigation/tabs/)                |
| [ThemeToggle](theme-toggle.md)    | Switch between light and dark, or follow the system.          |                                                               |
| [Toc](toc.md)                     | A table of contents from the headings of a page.              |                                                               |

## Browser support

Menu and Share open through `popovertarget`, so they work in every browser with the Popover API,
Safari 17 and up. Modal and Offcanvas open through
[invoker commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API). In a
browser without them a small script calls `showModal()` and `close()` instead, and closes a
`closedby="any"` dialog on a click on its backdrop where the browser does not do that itself.
Browsers with invoker commands skip the script.
