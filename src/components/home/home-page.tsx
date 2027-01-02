import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Search } from "lucide-react";
import { Home } from "@/components/home";
import { Agents } from "@/components/home/agents";
import { Directory } from "@/components/home/directory";
import { HeroHeading } from "@/components/home/headings";
import { Setup } from "@/components/home/setup";
import { Shelf } from "@/components/home/shelf";
import { SiteFooter } from "@/components/home/site-footer";
import type { ProviderProps } from "@/components/provider";
import type { HomeSection } from "@/lib/home";

function SearchBox() {
	const { hotKey, setOpenSearch } = useSearchContext();
	return (
		<button
			type="button"
			data-search=""
			onClick={() => setOpenSearch(true)}
			className="group border-foreground/25 hover:border-foreground/60 bg-background text-muted-foreground focus-visible:outline-primary mt-8 flex h-14 w-full max-w-116 cursor-pointer items-center gap-3 border px-4 text-left text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
		>
			<Search aria-hidden="true" className="size-5 shrink-0" />
			<span className="flex-1">Search the docs</span>
			<span className="flex gap-1 text-sm font-medium max-sm:hidden">
				{hotKey.map((key, at) => (
					<kbd key={at} className="font-sans">
						{key.display}
					</kbd>
				))}
			</span>
		</button>
	);
}

/** The front page: a search, and the docs as books on a shelf. */
export function HomePage({
	sections,
	...provider
}: ProviderProps & { sections: HomeSection[] }) {
	return (
		<Home {...provider}>
			<section
				aria-labelledby="hero-heading"
				className="mx-auto w-full max-w-6xl px-6 pt-14 sm:pt-20"
			>
				<HeroHeading id="hero-heading">FastStats documentation</HeroHeading>
				<p className="text-muted-foreground mt-4 max-w-[64ch] text-lg/7 text-pretty">
					Guides for the dashboard, the web and Java SDKs and the REST API.
				</p>
				<SearchBox />
				<Shelf sections={sections} />
			</section>
			<Setup />
			<Directory sections={sections} />
			<Agents />
			<SiteFooter />
		</Home>
	);
}
