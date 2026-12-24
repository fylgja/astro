import type { SearchRecord } from "@fylgja/astro/components/Search.astro";

import { components } from "../site";

export function GET() {
	const records: SearchRecord[] = components.flatMap(({ label, href, description }) => [
		{ u: href, t: label, s: "Components", c: description },
	]);

	records.push(
		{ u: "/", t: "Introduction", s: "Docs", c: "What the integration sets up.", k: ["install"] },
		{ u: "/markdown/#callouts", t: "Markdown plugins", h: "Callouts", s: "Docs", c: "Notes, tips & <warnings>." },
	);

	return new Response(JSON.stringify(records), {
		headers: { "Content-Type": "application/json; charset=utf-8" },
	});
}
