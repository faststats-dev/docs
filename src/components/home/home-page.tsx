import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Search } from "lucide-react";
import { Home } from "@/components/home";
import { Agents } from "@/components/home/agents";
import { Directory } from "@/components/home/directory";
import { HeroHeading } from "@/components/home/headings";
import { Setup } from "@/components/home/setup";
import { Shelf } from "@/components/home/shelf";
import { SiteFooter } from "@/components/home/site-footer";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import type { ProviderProps } from "@/components/provider";
import type { HomeSection } from "@/lib/home";
import { paintSunrise } from "@/lib/pixel/scenes/sunrise";

function SearchBox() {
	const { hotKey, setOpenSearch } = useSearchContext();
	return (
		<button
			type="button"
			data-search=""
			onClick={() => setOpenSearch(true)}
			className="group mt-8 flex h-15 w-full max-w-116 cursor-pointer items-center bg-white p-1.5 text-left text-base text-[#5c4a42] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
		>
			<Search aria-hidden="true" className="mx-3 size-5 shrink-0" />
			<span className="flex-1">Search the docs</span>
			<span className="flex h-full items-center gap-1 bg-[#451206] px-4 text-sm font-medium text-white transition-colors group-hover:bg-[#6d1f08] max-sm:hidden">
				{hotKey.map((key, at) => (
					<kbd key={at} className="font-sans">
						{key.display}
					</kbd>
				))}
			</span>
		</button>
	);
}

/** The front page: the docs as a shelf in the marketing site's city. */
export function HomePage({
	sections,
	...provider
}: ProviderProps & { sections: HomeSection[] }) {
	return (
		<Home {...provider}>
			<section
				aria-labelledby="hero-heading"
				className="relative isolate -mt-14 flex min-h-[max(50rem,min(100svh,62rem))] flex-col overflow-hidden bg-[#cf3a04] pt-28 text-white antialiased sm:pt-[calc(3.5rem+min(5rem,8svh))] dark:bg-[#0a0910]"
			>
				{/* Ends behind the shelf's board. */}
				<PixelCanvas paint={paintSunrise} className="bottom-20" />
				<div className="mx-auto w-full max-w-6xl px-6 pb-14">
					<HeroHeading id="hero-heading" className="max-w-[14ch]">
						Everything we know, on one shelf
					</HeroHeading>
					<p className="mt-6 max-w-[40ch] text-lg/7 text-pretty sm:text-xl/7">
						Guides for the dashboard, the web and Java SDKs and the REST API.
						Pull out a book, or search for what you need.
					</p>
					<SearchBox />
				</div>
				<div className="mt-auto">
					<Shelf sections={sections} />
				</div>
			</section>
			<Setup />
			<Directory sections={sections} />
			<Agents />
			<SiteFooter />
		</Home>
	);
}
