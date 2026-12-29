import {
	deserializePageTree,
	type SerializedPageTree,
} from "fumadocs-core/source/client";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
	DocsDescription,
	DocsPage,
	MarkdownCopyButton,
} from "fumadocs-ui/layouts/notebook/page";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
	DocsSidebarBanner,
	DocsSidebarFooter,
} from "@/components/docs/docs-sidebar";
import { PageBand } from "@/components/docs/page-band";
import { TocCat } from "@/components/docs/toc-cat";
import { Provider, type ProviderProps } from "@/components/provider";
import { getDocsTabs } from "@/lib/docs-tabs";
import { keepLayout } from "@/lib/keep-layout";
import { baseOptions } from "@/lib/layout.shared";

interface DocsPageData extends Omit<ProviderProps, "children"> {
	title: string;
	description?: string;
	toc: TOCItemType[];
	full?: boolean;
	markdownUrl: string;
}

/** Strings, so that `keepLayout` can read those of the next page. */
export interface DocsProps {
	/** `DocsPageData` as JSON. */
	page: string;
	/** The data of a `SerializedPageTree`. */
	tree: string;
}

export function docsProps(
	page: DocsPageData,
	tree: SerializedPageTree,
): DocsProps {
	return { page: JSON.stringify(page), tree: tree.data };
}

/**
 * The layout island of docs pages; the page content arrives as `children`. It
 * stays when another docs page opens, and only gets that page's props.
 */
export function Docs({
	children,
	...initial
}: DocsProps & { children?: ReactNode }) {
	const [props, setProps] = useState<DocsProps>(initial);
	useEffect(() => keepLayout(setProps), []);
	const { title, description, toc, full, markdownUrl, ...provider } = useMemo(
		() => JSON.parse(props.page) as DocsPageData,
		[props.page],
	);
	const tree = useMemo(
		() =>
			deserializePageTree({ $fumadocs_loader: "page-tree", data: props.tree }),
		[props.tree],
	);
	const tabs = useMemo(() => getDocsTabs(tree), [tree]);

	return (
		<Provider {...provider}>
			<DocsLayout
				{...baseOptions()}
				tree={tree}
				tabMode="navbar"
				tabs={tabs}
				sidebar={{
					collapsible: true,
					banner: DocsSidebarBanner,
					footer: DocsSidebarFooter,
				}}
			>
				<DocsPage
					toc={toc}
					full={full}
					tableOfContent={{ header: <TocCat key={provider.pathname} /> }}
				>
					<PageBand tree={tree} pathname={provider.pathname} title={title} />
					<div className="mb-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4 pt-2">
						<DocsDescription className="mb-0 max-w-[52ch] flex-1 basis-80 text-pretty">
							{description}
						</DocsDescription>
						<MarkdownCopyButton key={markdownUrl} markdownUrl={markdownUrl} />
					</div>
					{children}
				</DocsPage>
			</DocsLayout>
		</Provider>
	);
}
