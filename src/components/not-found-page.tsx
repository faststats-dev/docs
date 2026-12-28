import Link from "fumadocs-core/link";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { useSyncExternalStore } from "react";
import { Home } from "@/components/home";
import { SiteFooter } from "@/components/home/site-footer";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import type { ProviderProps } from "@/components/provider";
import { paintNight } from "@/lib/pixel/scenes";

const focus =
	"focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

function SearchButton() {
	const { setOpenSearch } = useSearchContext();
	return (
		<button
			type="button"
			data-search=""
			onClick={() => setOpenSearch(true)}
			className={`inline-flex min-h-12 cursor-pointer items-center text-base font-medium underline decoration-1 underline-offset-[0.3em] hover:decoration-2 ${focus}`}
		>
			Search the docs
		</button>
	);
}

const noStore = () => () => {};

/** Long addresses would push the buttons into the scene. */
const shortPath = () => {
	const { pathname } = location;
	return pathname.length > 60 ? `${pathname.slice(0, 59)}…` : pathname;
};

/** The city at night, for an address that matches nothing. */
export function NotFoundPage(provider: ProviderProps) {
	// One file is served for every missing address, so only the browser knows it.
	const path = useSyncExternalStore(noStore, shortPath, () => undefined);
	return (
		<Home night {...provider}>
			<section
				aria-labelledby="not-found-heading"
				className="relative isolate -mt-14 h-[max(50rem,100svh)] max-h-[64rem] overflow-hidden bg-[#170a06] pt-28 text-white antialiased sm:h-[max(46rem,100svh)] sm:pt-[calc(3.5rem+min(5rem,8svh))]"
			>
				<div className="absolute inset-0 -z-10">
					<PixelCanvas paint={paintNight} />
				</div>
				<div className="mx-auto w-full max-w-6xl px-6">
					<h1
						id="not-found-heading"
						className="max-w-[10ch] text-[2.75rem]/[1.02] font-medium tracking-[-0.05em] text-balance sm:text-7xl/[0.98] lg:text-[5.25rem]/[0.96]"
					>
						This book isn’t on the shelf
					</h1>
					<p className="mt-6 max-w-[34ch] text-lg/7 text-pretty sm:text-xl/7">
						There’s no page at{" "}
						<span className="font-medium break-all">
							{path ?? "this address"}
						</span>
						. Check it for a typo, or search for what you need.
					</p>
					<div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
						<Link
							href="/"
							className={`inline-flex min-h-12 items-center bg-white px-6 text-base font-medium text-[#451206] transition-colors hover:bg-[#ffe2a3] ${focus}`}
						>
							Back to the shelf
						</Link>
						<SearchButton />
					</div>
				</div>
			</section>
			<SiteFooter />
		</Home>
	);
}
