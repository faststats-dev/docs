import Link from "fumadocs-core/link";
import {
	type CSSProperties,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import { Sprite } from "@/components/pixel/sprite";
import type { HomeLink, HomeSection } from "@/lib/home";
import { cat } from "@/lib/pixel/city";
import { random } from "@/lib/pixel/random";
import { paintMist } from "@/lib/pixel/scenes";
import { meow } from "@/lib/pixel/sprites";
import { toggleTheme } from "@/lib/toggle-theme";

type Cover = { cover: string; band: string; text: string };
const cream: Cover = { cover: "#fff6d6", band: "#e5480a", text: "#451206" };
const covers: Record<string, Cover[]> = {
	platform: [
		{ cover: "#451206", band: "#f9661a", text: "#ffe2a3" },
		{ cover: "#8f2c0a", band: "#ffbd6b", text: "#fff6d6" },
		{ cover: "#5c1a08", band: "#ffbd6b", text: "#ffe2a3" },
		cream,
	],
	"web-analytics": [
		{ cover: "#6b1a3f", band: "#ffbd6b", text: "#ffe9d6" },
		{ cover: "#3d0d26", band: "#e0607e", text: "#ffd9c4" },
		{ cover: "#8d3b63", band: "#ffe2a3", text: "#fff6e6" },
		cream,
	],
	java: [
		{ cover: "#4a2a12", band: "#f0b429", text: "#ffe2a3" },
		{ cover: "#f0b429", band: "#6b3a1c", text: "#3a1c08" },
		{ cover: "#6b3a1c", band: "#ffcf74", text: "#fff0c8" },
	],
	api: [
		{ cover: "#22384a", band: "#8fc0bd", text: "#e4f1ea" },
		{ cover: "#28616b", band: "#ffe2a3", text: "#f1faf0" },
		{ cover: "#16252f", band: "#e5a53a", text: "#dcebe6" },
		cream,
	],
};

/** Room for the title on the spine, in whole pixels of the scene. */
function sizeOf({ title }: HomeLink, seed: number) {
	const height = title.length * 7.4 + 60 + random(seed + 3) * 36;
	return {
		width: 28 + Math.floor(random(seed + 9) * 4) * 4,
		height: Math.round(Math.min(292, Math.max(120, height)) / 4) * 4,
	};
}

const coverStyle = (cover: Cover, seed: number, title: HomeLink) => {
	const { width, height } = sizeOf(title, seed);
	return {
		"--cover": cover.cover,
		"--band": cover.band,
		"--text": cover.text,
		width,
		height,
	} as CSSProperties;
};

const lever: HomeLink = { title: "Do not pull", url: "#" };
/** Before the second book of the second section, which phones have room for. */
const LEVER = { section: 1, book: 1 };

const noStore = () => () => {};

/**
 * The docs as books on one long shelf. A row holds as many as fit, and the
 * rest wrap out of sight. The directory below lists the same pages, so this one
 * is left out of the tab order and hidden from screen readers.
 */
export function Shelf({ sections }: { sections: HomeSection[] }) {
	const shelf = useRef<HTMLDivElement>(null);
	const [perch, setPerch] = useState("platform-1");
	const [touched, setTouched] = useState(0);
	const [pulled, setPulled] = useState(false);
	const from = useRef<DOMRect>(undefined);
	const catRef = useRef<HTMLButtonElement>(null);
	const hydrated = useSyncExternalStore(
		noStore,
		() => true,
		() => false,
	);

	// The cat has moved to another book: let it jump there.
	useLayoutEffect(() => {
		const node = catRef.current;
		const start = from.current;
		if (!node || !start) return;
		from.current = undefined;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const end = node.getBoundingClientRect();
		const [x, y] = [start.left - end.left, start.top - end.top];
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
	}, [perch]);

	const hop = () => {
		setTouched((count) => count + 1);
		// Every other touch it stays for the attention.
		if (touched % 2 === 0) return;
		const all = [
			...(shelf.current?.querySelectorAll<HTMLElement>("[data-book]") ?? []),
		];
		const fits = all.filter(
			(book) =>
				book.dataset.book !== perch &&
				book.offsetTop + book.offsetHeight <=
					(book.offsetParent as HTMLElement).offsetHeight,
		);
		const next = fits[Math.floor(Math.random() * fits.length)];
		if (!next?.dataset.book) return;
		from.current = catRef.current?.getBoundingClientRect();
		setPerch(next.dataset.book);
	};

	const pull = () => {
		if (pulled) return;
		setPulled(true);
		setTimeout(toggleTheme, 420);
		setTimeout(() => setPulled(false), 1100);
	};

	return (
		<div ref={shelf} className="relative">
			<div
				aria-hidden="true"
				className="flex h-[19rem] items-stretch px-2 sm:gap-4 sm:px-6"
			>
				{sections.map((section, at) => (
					<div key={section.key} className="shelf-row">
						{section.books.map((book, index) => {
							const seed = at * 100 + index;
							const choices = covers[section.key] ?? covers.platform!;
							const cover =
								choices[Math.floor(random(seed + 5) * choices.length)]!;
							const id = `${section.key}-${index}`;
							return [
								at === LEVER.section && index === LEVER.book && (
									<button
										key="lever"
										type="button"
										tabIndex={-1}
										onClick={pull}
										data-pulled={pulled || undefined}
										className="book book-lever"
										style={coverStyle(
											{ cover: "#0f0709", band: "#f0b429", text: "#f0b429" },
											seed + 0.5,
											lever,
										)}
									>
										<span>{lever.title}</span>
									</button>
								),
								<div key={book.url} data-book={id} className="book-place">
									{perch === id && (
										<button
											ref={catRef}
											type="button"
											tabIndex={-1}
											onClick={hop}
											className="shelf-cat"
										>
											<Sprite rows={cat} size={4} />
											{hydrated && touched > 0 && (
												<span key={touched} className="cat-word">
													{meow(touched - 1)}
												</span>
											)}
										</button>
									)}
									<Link
										href={book.url}
										tabIndex={-1}
										className="book"
										style={coverStyle(cover, seed, book)}
									>
										<span>{book.title}</span>
									</Link>
								</div>,
							];
						})}
					</div>
				))}
			</div>
			<nav
				aria-label="Sections"
				className="shelf-board relative z-10 flex gap-0 px-2 sm:gap-4 sm:px-6"
			>
				{sections.map((section) => (
					<Link key={section.key} href={section.url} className="shelf-label">
						{section.title}
					</Link>
				))}
			</nav>
			<div className="relative h-20 overflow-hidden bg-[#451206] dark:bg-[#0f0709]">
				<PixelCanvas paint={paintMist} />
			</div>
		</div>
	);
}
