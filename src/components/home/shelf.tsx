import Link from "fumadocs-core/link";
import { type CSSProperties, Fragment, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { type Cover, coverOf } from "@/components/home/covers";
import { CatWord } from "@/components/pixel/cat-word";
import { Sprite } from "@/components/pixel/sprite";
import type { HomeSection } from "@/lib/home";
import { random } from "@/lib/pixel/random";
import { cat } from "@/lib/pixel/sprites";
import { toggleTheme } from "@/lib/toggle-theme";

/** Sized for the title on the spine, in whole pixels of the scene. */
function bookStyle({ cover, band, text }: Cover, title: string, seed: number) {
	const height = title.length * 7.4 + 60 + random(seed + 3) * 36;
	return {
		"--cover": cover,
		"--band": band,
		"--text": text,
		width: 28 + Math.floor(random(seed + 9) * 4) * 4,
		height: Math.round(Math.min(292, Math.max(120, height)) / 4) * 4,
	} as CSSProperties;
}

/** A book that switches the theme when it is pulled. */
function Lever() {
	const [pulled, setPulled] = useState(false);
	const pull = () => {
		if (pulled) return;
		setPulled(true);
		setTimeout(toggleTheme, 420);
		setTimeout(() => setPulled(false), 1100);
	};
	const title = "Do not pull";
	const cover = coverOf("web-analytics", 1);
	return (
		<button
			type="button"
			tabIndex={-1}
			onClick={pull}
			data-pulled={pulled || undefined}
			className="book book-lever"
			style={bookStyle(cover, title, 101.5)}
		>
			<span>{title}</span>
		</button>
	);
}

/** The second book of the second section, which phones have room for. */
const LEVER = "web-analytics-1";

/** Lets the cat jump to where it is now from where it was. */
function jump(node: HTMLElement, start: DOMRect) {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const end = node.getBoundingClientRect();
	const x = start.left - end.left;
	const y = start.top - end.top;
	node.animate(
		[
			{ translate: `${x}px ${y}px`, easing: "cubic-bezier(0, 0, 0.4, 1)" },
			{
				translate: `${x / 2}px ${Math.min(0, y) - 72}px`,
				easing: "cubic-bezier(0.6, 0, 1, 1)",
			},
			{ translate: "0 0" },
		],
		520,
	);
}

/**
 * The docs as books on one long shelf. A row holds as many as fit, and the
 * rest wrap out of sight. The directory below lists the same pages, so this one
 * is left out of the tab order and hidden from screen readers.
 */
export function Shelf({ sections }: { sections: HomeSection[] }) {
	const shelf = useRef<HTMLDivElement>(null);
	const catRef = useRef<HTMLButtonElement>(null);
	/** The book that the cat sits on. */
	const [perch, setPerch] = useState("platform-1");
	const [touched, setTouched] = useState(0);

	const touch = () => {
		setTouched(touched + 1);
		// Every other touch it stays for the attention.
		if (touched % 2 === 0 || !shelf.current || !catRef.current) return;
		const books = shelf.current.querySelectorAll<HTMLElement>("[data-book]");
		const inSight = [...books].filter(
			(book) =>
				book.dataset.book !== perch &&
				book.offsetTop + book.offsetHeight <=
					(book.offsetParent as HTMLElement).offsetHeight,
		);
		const next = inSight[Math.floor(Math.random() * inSight.length)];
		if (!next) return;
		const start = catRef.current.getBoundingClientRect();
		flushSync(() => setPerch(next.dataset.book!));
		jump(catRef.current, start);
	};

	return (
		<div ref={shelf} className="relative mt-16">
			<div
				aria-hidden="true"
				className="flex h-[19rem] items-stretch gap-2 sm:gap-6"
			>
				{sections.map((section, at) => (
					<div key={section.key} className="shelf-row">
						{section.books.map((book, index) => {
							const id = `${section.key}-${index}`;
							const seed = at * 100 + index;
							const cover = coverOf(section.key, index);
							return (
								<Fragment key={book.url}>
									{id === LEVER && <Lever />}
									<div data-book={id} className="book-place">
										{id === perch && (
											<button
												ref={catRef}
												type="button"
												tabIndex={-1}
												onClick={touch}
												className="shelf-cat"
											>
												<Sprite rows={cat} size={4} />
												<CatWord count={touched} />
											</button>
										)}
										<Link
											href={book.url}
											tabIndex={-1}
											className="book"
											style={bookStyle(cover, book.title, seed)}
										>
											<span>{book.title}</span>
										</Link>
									</div>
								</Fragment>
							);
						})}
					</div>
				))}
			</div>
			<nav
				aria-label="Sections"
				className="shelf-board relative z-10 flex gap-2 sm:gap-6"
			>
				{sections.map((section) => (
					<Link key={section.key} href={section.url} className="shelf-label">
						{section.title}
					</Link>
				))}
			</nav>
		</div>
	);
}
