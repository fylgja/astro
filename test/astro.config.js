import { defineConfig } from "astro/config";
import fylgja from "@fylgja/astro";

// Every option spelled out, set to its default unless the value shows something off.
export default defineConfig({
	site: "https://example.com",
	integrations: [
		fylgja({
			markdown: {
				callouts: {
					className: "callout",
					titles: true,
					variants: ["success", { type: "question", label: "FAQ", icon: "M1 1h14v14H1Z" }],
				},
				wrapTables: { className: "scroll-x" },
				externalLinks: true,
				imageAttributes: {
					defaults: { loading: "lazy", decoding: "async", class: "media" },
				},
			},
			mdx: true,
			sitemap: true,
			search: { pagefind: true },
			autoInclude: [
				"@fylgja/tokens",
				"@fylgja/base",
				"@fylgja/breadcrumbs",
				"@fylgja/callout",
				"@fylgja/card",
				"@fylgja/input-group",
				"@fylgja/utilities",
			],
		}),
	],
});
