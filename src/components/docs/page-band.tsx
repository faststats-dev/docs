import { flattenTree, type Root } from "fumadocs-core/page-tree";
import { useMemo } from "react";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import { paintBand } from "@/lib/pixel/band";

/** Where a page stands among the pages of its section. */
function placeOf(tree: Root, pathname: string) {
	const url = pathname.replace(/\/$/, "");
	const section = url.split("/")[1] ?? "";
	for (const folder of tree.children) {
		if (folder.type !== "folder") continue;
		const pages = flattenTree([folder]);
		const index = pages.findIndex(
			(page) => decodeURI(page.url) === decodeURI(url),
		);
		if (index !== -1) return { section, index, count: pages.length };
	}
	return { section, index: 0, count: 1 };
}

/** A page's title on the sky of its section. */
export function PageBand({
	tree,
	pathname,
	title,
}: {
	tree: Root;
	pathname: string;
	title: string;
}) {
	const place = useMemo(() => placeOf(tree, pathname), [tree, pathname]);
	return (
		<section className="page-band" data-section={place.section}>
			<div className="absolute inset-0 -z-10">
				<PixelCanvas
					key={pathname}
					paint={(canvas) => paintBand(canvas, place)}
				/>
			</div>
			<h1>{title}</h1>
		</section>
	);
}
