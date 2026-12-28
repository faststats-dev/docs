import {
	type SerializedPageTree,
	useFumadocsLoader,
} from "fumadocs-core/source/client";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import {
	DocsDescription,
	DocsPage,
	MarkdownCopyButton,
} from "fumadocs-ui/layouts/notebook/page";
import { useMemo } from "react";
import {
	DocsSidebarBanner,
	DocsSidebarFooter,
} from "@/components/docs/docs-sidebar";
import { PageBand } from "@/components/docs/page-band";
import { TocCat } from "@/components/docs/toc-cat";
import { Provider, type ProviderProps } from "@/components/provider";
import { getDocsTabs } from "@/lib/docs-tabs";
import { baseOptions } from "@/lib/layout.shared";

export interface DocsProps extends ProviderProps {
	tree: SerializedPageTree;
	title: string;
	description?: string;
	toc: TOCItemType[];
	full?: boolean;
	markdownUrl: string;
}

/** The layout island of docs pages; the page content arrives as `children`. */
export function Docs({
	tree: serializedTree,
	title,
	description,
	toc,
	full,
	markdownUrl,
	children,
	...provider
}: DocsProps) {
	const { tree } = useFumadocsLoader({ tree: serializedTree });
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
						<MarkdownCopyButton markdownUrl={markdownUrl} />
					</div>
					{children}
				</DocsPage>
			</DocsLayout>
		</Provider>
	);
}
