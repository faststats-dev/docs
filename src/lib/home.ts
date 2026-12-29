import type { Folder, Node } from "fumadocs-core/page-tree";
import { getPageTitle, source } from "@/lib/source";

export type HomeLink = { title: string; url: string };
export type HomeSection = {
	/** The first part of its addresses. */
	key: string;
	title: string;
	url: string;
	text: string;
	groups: { title?: string; links: HomeLink[] }[];
	/** Its pages, in the order they stand on the shelf. */
	books: HomeLink[];
};

const texts: Record<string, string> = {
	platform:
		"Charts, funnels, flags and everything else you do in the dashboard.",
	"web-analytics": "Visits, replays, errors and vitals from your website.",
	java: "Metrics and errors from Minecraft plugins, mods and servers.",
	api: "Manage projects and read your data from your own code.",
};
/** More books than a section has room for on a screen 4000 pixels wide. */
const SHELF = 32;

const titles = new Map(
	source.getPages().map((page) => [page.url, getPageTitle(page)]),
);

/** Some titles only make sense next to the name of their folder. */
function standalone(title: string, url: string, parent?: string) {
	if (url.includes("/migrations/")) return `Migrate ${title}`;
	return title === "Overview" && parent ? `${parent} overview` : title;
}

function pagesOf(node: Node, parent?: string): HomeLink[] {
	if (node.type === "separator") return [];
	if (node.type === "page") {
		const title = titles.get(node.url);
		return title
			? [{ title: standalone(title, node.url, parent), url: node.url }]
			: [];
	}
	return [...(node.index ? [node.index] : []), ...node.children].flatMap(
		(child) => pagesOf(child, String(node.name)),
	);
}

/** One page of every group, then the second of each, and so on. */
function mixed(groups: HomeLink[][]) {
	const longest = Math.max(...groups.map((group) => group.length));
	return Array.from({ length: longest }, (_, i) =>
		groups.flatMap((group) => group[i] ?? []),
	).flat();
}

function sectionOf(folder: Folder): HomeSection | undefined {
	const pages = pagesOf(folder);
	const first = pages[0];
	if (!first) return;
	const key = first.url.split("/")[1]!;
	const section = {
		key,
		title: String(folder.name),
		url: first.url,
		text: texts[key] ?? "",
	};

	// Too many operations to list, so each tag links to its first one.
	if (key === "api") {
		const tags = folder.children.filter((node) => node.type === "folder");
		return {
			...section,
			groups: [
				{
					links: [
						first,
						...tags.flatMap((tag) => {
							const url = pagesOf(tag)[0]?.url;
							return url ? [{ title: String(tag.name), url }] : [];
						}),
					],
				},
			],
			books: [first, ...mixed(tags.map((tag) => pagesOf(tag)))].slice(0, SHELF),
		};
	}

	const groups: HomeSection["groups"] = [];
	const nodes = folder.index
		? [folder.index, ...folder.children]
		: folder.children;
	for (const node of nodes) {
		if (node.type === "separator") {
			groups.push({ title: String(node.name), links: [] });
			continue;
		}
		if (!groups.length) groups.push({ links: [] });
		const group = groups.at(-1)!;
		group.links.push(...pagesOf(node, group.title));
	}
	return {
		...section,
		groups: groups.filter((group) => group.links.length),
		books: groups.flatMap((group) => group.links).slice(0, SHELF),
	};
}

export const homeSections: HomeSection[] = source
	.getPageTree()
	.children.filter((node) => node.type === "folder")
	.flatMap((folder) => sectionOf(folder) ?? [])
	.toSorted(
		(a, b) =>
			Object.keys(texts).indexOf(a.key) - Object.keys(texts).indexOf(b.key),
	);
