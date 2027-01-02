import Link from "fumadocs-core/link";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { useState, useSyncExternalStore } from "react";
import { Home } from "@/components/home";
import { HeroHeading } from "@/components/home/headings";
import { SiteFooter } from "@/components/home/site-footer";
import { CatWord } from "@/components/pixel/cat-word";
import { Sprite } from "@/components/pixel/sprite";
import type { ProviderProps } from "@/components/provider";
import { cat } from "@/lib/pixel/sprites";

function SearchButton() {
	const { setOpenSearch } = useSearchContext();
	return (
		<button
			type="button"
			data-search=""
			onClick={() => setOpenSearch(true)}
			className="focus-visible:outline-primary inline-flex min-h-12 cursor-pointer items-center text-base font-medium underline decoration-1 underline-offset-[0.3em] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2"
		>
			Search the docs
		</button>
	);
}

const noStore = () => () => {};

/** Long addresses would push the buttons out of sight. */
const shortPath = () => {
	const { pathname } = location;
	return pathname.length > 60 ? `${pathname.slice(0, 59)}…` : pathname;
};

/** A cat between two books, where the page should be: 4, 0, 4. */
function EmptyShelf() {
	const [touched, setTouched] = useState(0);
	return (
		<div
			aria-hidden="true"
			className="shelf-board-only mx-auto flex w-full max-w-104 items-end justify-center gap-4 lg:mr-0"
		>
			<div className="book book-digit">4</div>
			<button
				type="button"
				tabIndex={-1}
				onClick={() => setTouched(touched + 1)}
				className="text-foreground relative cursor-pointer"
			>
				<Sprite rows={cat} size={12} />
				<CatWord count={touched} />
			</button>
			<div className="book book-digit">4</div>
		</div>
	);
}

/** For an address that matches nothing. */
export function NotFoundPage(provider: ProviderProps) {
	// One file is served for every missing address, so only the browser knows it.
	const path = useSyncExternalStore(noStore, shortPath, () => undefined);
	return (
		<Home {...provider}>
			<section
				aria-labelledby="not-found-heading"
				className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 content-center items-center gap-16 px-6 py-16 lg:grid-cols-2"
			>
				<div>
					<HeroHeading id="not-found-heading">Page not found</HeroHeading>
					<p className="text-muted-foreground mt-4 max-w-[38ch] text-lg/7 text-pretty">
						There’s no page at{" "}
						<span className="text-foreground font-medium break-all">
							{path ?? "this address"}
						</span>
						. Check it for a typo, or search for what you need.
					</p>
					<div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
						<Link
							href="/"
							className="bg-primary text-primary-foreground focus-visible:outline-primary inline-flex min-h-12 items-center px-6 text-base font-medium transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
						>
							Go to the docs home
						</Link>
						<SearchButton />
					</div>
				</div>
				<EmptyShelf />
			</section>
			<SiteFooter plain />
		</Home>
	);
}
