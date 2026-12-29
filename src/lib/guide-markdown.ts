import { mdxToMdast, type MdastNode } from "satteri";
import { latestVersion } from "./docs/repository";

const docsOrigin = "https://docs.faststats.dev";
export function guideUrl(path: string) {
	if (!path.startsWith("/") || path.startsWith("//")) return path;
	const url = new URL(path, docsOrigin);
	if (!url.pathname.endsWith(".md")) url.pathname += ".md";
	return url.href;
}

type Element = Extract<
	MdastNode,
	{ type: "mdxJsxFlowElement" | "mdxJsxTextElement" }
>;

function attribute(node: Element, name: string) {
	for (const attr of node.attributes) {
		if (attr.type === "mdxJsxAttribute" && attr.name === name)
			return typeof attr.value === "string"
				? attr.value
				: (attr.value?.value ?? "");
	}
	return "";
}

/** Writes lines marked with `[!code ++]` or `[!code --]` as a plain diff. */
function codeBlock(lang: string, code: string) {
	const marker = /\s*(?:\/\/|#) \[!code (?:(\+)\+|(-)-)\]$/;
	const lines = code.split("\n");
	if (!lines.some((line) => marker.test(line))) return [lang, code];
	const diff = lines.map((line) => {
		const match = marker.exec(line);
		const sign = match?.[1] ?? match?.[2] ?? " ";
		return (sign + line.replace(marker, "")).trimEnd();
	});
	return ["diff", diff.join("\n")];
}

let releases: Promise<string[]> | undefined;
export async function guideMarkdown(raw: string) {
	const tree = mdxToMdast(raw);
	const versions: Record<string, string> = {};
	if (raw.includes("<DynamicCodeBlock")) {
		releases ??= Promise.all([
			latestVersion("core"),
			latestVersion("core", true),
		]);
		[versions.version, versions.java8Version] = await releases;
	}
	// Only interpolate the two known Maven versions. Never evaluate MDX code.
	function component(node: Element): string {
		const attr = (name: string) => attribute(node, name);
		if (node.name === "code" || node.name === "kbd") {
			const value = node.children
				.map((child) => (child.type === "text" ? child.value : render(child)))
				.join("");
			return "`" + value + "`";
		}
		// MDX groups adjacent inline table cells in a paragraph.
		const nodes: MdastNode[] = [];
		for (const child of node.children) {
			if (node.name === "tr" && child.type === "paragraph")
				nodes.push(
					...child.children.filter(
						(cell) => cell.type !== "text" || cell.value.trim(),
					),
				);
			else nodes.push(child);
		}
		const children = nodes.map(render).filter(Boolean);
		const body = children
			.join(node.type === "mdxJsxFlowElement" ? "\n\n" : "")
			.trim();
		switch (node.name) {
			case "DynamicCodeBlock": {
				const code = attr("code")
					.replace(/^`|`$/g, "")
					.replace(
						/\$\{(version|java8Version)\}/g,
						(_, name) => versions[name],
					);
				return "```" + attr("lang") + "\n" + code + "\n```";
			}

			case "Tab":
				return `**${attr("value")}**\n\n${body}`;
			case "Callout": {
				const label =
					attr("title") || attr("type") || attr("variant") || "Note";
				return `**${label}**\n\n${body}`;
			}
			case "Card":
				return `[${attr("title")}](${guideUrl(attr("href"))}) — ${body}`;
			case "video":
				return `[${attr("aria-label") || "Video"}](${new URL(attr("src"), docsOrigin)})`;
			case "a":
				return `[${body}](${guideUrl(attr("href"))})`;
			case "ul":
				return children.join("\n");
			case "li":
				return "- " + body.replaceAll("\n", "\n  ");
			case "strong":
			case "b":
				return "**" + body + "**";
			case "tr":
				return "| " + children.join(" | ") + " |";
			case "thead":
				return body + "\n" + body.replace(/[^|]+/g, " --- ");
			case "tbody":
			case "table":
				return children.join("\n");
			default:
				return body;
		}
	}
	// Preserve authored Markdown between replacements, including punctuation,
	// table delimiters and whitespace. Sätteri offsets are UTF-16 indices.
	function render(node: MdastNode): string {
		switch (node.type) {
			case "mdxjsEsm":
				return "";
			case "mdxJsxFlowElement":
			case "mdxJsxTextElement":
				return component(node);
			case "mdxTextExpression":
				return node.value.trim() === '" "' ? " " : node.value;
			case "code": {
				const [lang, code] = codeBlock(node.lang ?? "", node.value);
				return (
					"```" +
					[lang, node.meta].filter(Boolean).join(" ") +
					"\n" +
					code +
					"\n```"
				);
			}
		}
		const { start, end } = node.position!;
		const source = raw.slice(start.offset, end.offset);
		if (
			node.type === "link" ||
			node.type === "definition" ||
			node.type === "image"
		) {
			if (!node.url.startsWith("/")) return source;
			const url =
				node.type === "image"
					? new URL(node.url, docsOrigin).href
					: guideUrl(node.url);
			const offset = source.lastIndexOf(node.url);
			if (offset < 0) return source;
			return (
				source.slice(0, offset) + url + source.slice(offset + node.url.length)
			);
		}
		if (!("children" in node)) return source;
		let cursor = start.offset!;
		let result = "";
		for (const child of node.children) {
			const position = child.position!;
			result += raw.slice(cursor, position.start.offset) + render(child);
			cursor = position.end.offset!;
		}
		result += raw.slice(cursor, end.offset);
		return node.type === "paragraph"
			? result.replace(/\n[ \t]+/g, "\n")
			: result;
	}
	return tree.children.map(render).filter(Boolean).join("\n\n");
}
