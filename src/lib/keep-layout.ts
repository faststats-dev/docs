import {
	swapFunctions,
	type TransitionBeforeSwapEvent,
} from "astro:transitions/client";
import { flushSync } from "react-dom";
import type { DocsProps } from "@/components/docs";

const islandSelector = 'astro-island[component-export="Docs"]';
const contentSelector = "[data-page-content]";

/** The props of an island whose props are all strings, as Astro writes them. */
function readProps(island: Element): DocsProps {
	const { page, tree } = JSON.parse(island.getAttribute("props")!) as Record<
		keyof DocsProps,
		[type: number, value: string]
	>;
	return { page: page[1], tree: tree[1] };
}

/** The attributes of `<html>`, without those Astro sets while it navigates. */
const rootAttributes = ({ documentElement }: Document) =>
	Array.from(documentElement.attributes)
		.filter(({ name }) => !name.startsWith("data-astro-transition"))
		.map(({ name, value }) => `${name}=${value}`)
		.sort()
		.join();

/**
 * From one docs page to the next, replaces the content and calls `show` with the
 * new props, instead of building the whole layout again. The sidebar keeps its
 * scroll position and open folders. Returns a stop function.
 */
export function keepLayout(show: (props: DocsProps) => void) {
	const beforeSwap = (event: TransitionBeforeSwapEvent) => {
		const next = event.newDocument;
		const island = next.querySelector(islandSelector);
		const content = next.querySelector<HTMLElement>(contentSelector);
		const current = document.querySelector<HTMLElement>(contentSelector);
		// Another kind of page: Astro replaces everything.
		if (!island || !content || !current) return;
		const props = readProps(island);
		event.swap = () => {
			swapFunctions.deselectScripts(next);
			// Astro removes them all first, which restyles every element.
			if (rootAttributes(next) !== rootAttributes(document))
				swapFunctions.swapRootAttributes(next);
			swapFunctions.swapHeadElements(next);
			// First, as the table of contents looks for its headings.
			swapFunctions.swapBodyElement(content, current);
			// At once, so the title never belongs to another page than the content.
			flushSync(() => show(props));
		};
	};
	document.addEventListener("astro:before-swap", beforeSwap);
	return () => document.removeEventListener("astro:before-swap", beforeSwap);
}
