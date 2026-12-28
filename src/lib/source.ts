import { toFumadocsSource } from "@fumadocs/astro/source";
import { getCollection } from "astro:content";
import { flattenTree, type Item, type Node } from "fumadocs-core/page-tree";
import { llms, loader, type InferPageType } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/plugins/lucide-icons";
import { openapiSource, type OpenAPIPageData } from "fumadocs-openapi/server";
import { apiMarkdown } from "@/lib/api-markdown";
import { openapi } from "@/lib/openapi";
import { guideMarkdown, guideUrl } from "./guide-markdown";

const openapiDocs = await openapiSource(openapi, {
	baseDir: "api",
	meta: true,
	groupBy: "tag",
});

const openapiRootMeta = openapiDocs.files.find(
	(file) => file.path === "api/meta.json",
);
if (openapiRootMeta?.type === "meta") {
	openapiRootMeta.data = {
		...openapiRootMeta.data,
		root: true,
		title: "REST API",
		icon: "BookOpen",
		pages: ["index", ...(openapiRootMeta.data.pages ?? [])],
	};
}

export const source = loader(
	{
		docs: toFumadocsSource(
			await getCollection("docs"),
			await getCollection("meta"),
		),
		openapi: openapiDocs,
	},
	{
		baseUrl: "/",
		plugins: [lucideIconsPlugin()],
	},
);

export type DocsPage = InferPageType<typeof source>;

/** Pages generated from the OpenAPI schema, rendered by `<APIPage />`. */
export function isOpenAPIPage(
	page: DocsPage,
): page is DocsPage & { data: OpenAPIPageData } {
	return "getOpenAPIPageProps" in page.data;
}

/** The `[...slug]` route param of a page, `undefined` for the root page. */
export function getPageSlug(page: DocsPage, ...suffix: string[]) {
	return decodeURI([...page.slugs, ...suffix].join("/")) || undefined;
}

export function getPageTitle(page: DocsPage): string {
	return page.data.title ?? page.slugs.at(-1) ?? "";
}

const navTitles = new Map(
	source
		.getPages()
		.flatMap((page) =>
			"navTitle" in page.data && page.data.navTitle
				? [[page.url, page.data.navTitle] as const]
				: [],
		),
);

function renameItem(node: Item): Item {
	return { ...node, name: navTitles.get(node.url) ?? node.name };
}

function rename(node: Node): Node {
	if (node.type === "page") return renameItem(node);
	if (node.type === "separator") return node;
	return {
		...node,
		index: node.index && renameItem(node.index),
		children: node.children.map(rename),
	};
}

const sectionOf = (page: Item) => page.url.split("/")[1] ?? "";
/** `configuration.mdx` for `java/configuration.mdx`, the same in every section. */
const pathInSection = (page: Item) => page.$ref?.split("/").slice(1).join("/");

function buildSidebarTree(section: string) {
	const tree = source.getPageTree();
	const paths = new Set(
		flattenTree(tree.children)
			.filter((page) => sectionOf(page) === section)
			.map(pathInSection),
	);
	return source.serializePageTree({
		...tree,
		children: tree.children.map((node) => {
			if (node.type !== "folder") return rename(node);
			const [first, ...others] = flattenTree([node]);
			if (!first || sectionOf(first) === section) return rename(node);
			const matches = others.filter(
				(page) => page.$ref && paths.has(pathInSection(page)),
			);
			return { ...node, index: undefined, children: [first, ...matches] };
		}),
	});
}

const sidebarTrees = new Map<string, ReturnType<typeof buildSidebarTree>>();

/**
 * The serialized page tree for the pages of one section, with short names that
 * fit on one line of the sidebar. It is part of every page's HTML, so of the
 * other sections it only has what their tabs link to: the first page, and the
 * page with the same path, such as Java's configuration for the web SDK's.
 */
export function getSidebarTree(page: DocsPage) {
	const section = page.slugs[0] ?? "";
	let tree = sidebarTrees.get(section);
	if (!tree) sidebarTrees.set(section, (tree = buildSidebarTree(section)));
	return tree;
}

/** `/platform/guide.md` for `/platform/guide`. */
export function getPageMarkdownUrl(page: DocsPage): string {
	return page.slugs.length > 0 ? `/${page.slugs.join("/")}.md` : "/index.md";
}

/** Branded OG image at `/og/docs/<slug>/image.webp`. */
export function getPageImageUrl(page: DocsPage): string {
	return `/og/docs/${[...page.slugs, "image.webp"].join("/")}`;
}

/** The page content for LLMs: the MDX source, or a self-contained OpenAPI operation. */
async function getPageText(page: DocsPage): Promise<string> {
	if (isOpenAPIPage(page)) return apiMarkdown(page.data);
	return guideMarkdown(await page.data.getText("raw"));
}

export const docsLlms = llms(source, {
	renderUrl: (node) => guideUrl(node.url),
	renderPage: async (page) =>
		`# ${getPageTitle(page)} (${guideUrl(page.url)})\n\n${await getPageText(page)}`,
});
