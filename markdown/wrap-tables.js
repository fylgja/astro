import { defineMdastPlugin } from "satteri";

/**
 * @typedef {object} WrapTablesOptions
 * @property {string} [className] Class name for the scroll container, defaults to "scroll-x".
 */

/**
 * Wraps every table in a scroll container, so a wide table cannot break the layout.
 * @param {WrapTablesOptions} [options]
 * @returns {import("satteri").MdastPluginDefinition}
 */
export function wrapTables({ className = "scroll-x" } = {}) {
	return defineMdastPlugin({
		name: "wrap-tables",
		table(node, ctx) {
			ctx.wrapNode(node, {
				type: "blockquote",
				data: {
					hName: "div",
					hProperties: { className, tabindex: 0 },
				},
				children: [],
			});
		},
	});
}
