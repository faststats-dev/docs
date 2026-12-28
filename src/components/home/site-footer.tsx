import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import { paintWordmark, wordmarkRatio } from "@/lib/pixel/scenes";

const links = [
	{ label: "FastStats", href: "https://faststats.dev" },
	{ label: "Changelog", href: "https://faststats.dev/changelog" },
	{ label: "GitHub", href: "https://github.com/faststats-dev" },
	{ label: "Discord", href: "https://discord.com/invite/SKnDU5VwMS" },
	{ label: "Imprint", href: "https://faststats.dev/imprint" },
	{ label: "Privacy", href: "https://faststats.dev/privacy" },
];

/** Ends the page the way the marketing site does: the sun behind the name. */
export function SiteFooter() {
	return (
		<footer className="frame-line-top relative mt-auto">
			<nav
				aria-label="Footer"
				className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-7 px-6 py-5"
			>
				{links.map((link) => (
					<a
						key={link.href}
						href={link.href}
						className="text-muted-foreground hover:text-foreground focus-visible:outline-primary inline-flex min-h-11 items-center text-base transition-colors focus-visible:outline-2 sm:text-sm"
					>
						{link.label}
					</a>
				))}
			</nav>
			<div className="mx-auto w-full max-w-6xl px-6 pt-4">
				<div
					aria-hidden="true"
					className="relative w-full overflow-hidden"
					style={{ aspectRatio: wordmarkRatio }}
				>
					<PixelCanvas paint={paintWordmark} />
				</div>
			</div>
		</footer>
	);
}
