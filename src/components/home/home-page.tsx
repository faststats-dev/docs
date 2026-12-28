import Link from "fumadocs-core/link";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Check, Copy, Search } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Home } from "@/components/home";
import { Shelf } from "@/components/home/shelf";
import { SiteFooter } from "@/components/home/site-footer";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import type { ProviderProps } from "@/components/provider";
import type { HomeSection } from "@/lib/home";
import { paintGlow, paintSunrise } from "@/lib/pixel/scenes";

const headingClass =
	"text-4xl/[1.06] font-medium tracking-[-0.045em] text-balance sm:text-[3.5rem]/[1.02]";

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

/** A window on a panel with warm light behind it. */
function Panel({
	title,
	text,
	light,
	children,
}: {
	title: string;
	text: string;
	/** Where the light is, as a share of the width. */
	light: number;
	children: ReactNode;
}) {
	return (
		<article className="relative isolate flex flex-col overflow-hidden bg-[#fbf0e4] px-6 pt-7 sm:px-8 dark:bg-[#1f1511]">
			<div className="absolute inset-0 -z-10">
				<PixelCanvas paint={(canvas) => paintGlow(canvas, light)} />
			</div>
			<h3 className="text-[1.75rem]/8 font-medium tracking-[-0.035em]">
				{title}
			</h3>
			<p className="mt-2 text-lg/6 text-pretty text-[#6b5348] dark:text-[#cbb3a6]">
				{text}
			</p>
			<div className="pixel-window flex-1 border-b-0">
				<div className="pixel-window-bar" aria-hidden="true">
					<i />
					<i />
					<i />
				</div>
				{children}
			</div>
		</article>
	);
}

const rowClass =
	"flex min-h-12 items-center justify-between gap-3 px-5 text-base font-medium transition-colors hover:bg-[#f9661a] hover:text-[#1a0a05] focus-visible:bg-[#f9661a] focus-visible:text-[#1a0a05] focus-visible:outline-none";

function Rows({
	rows,
}: {
	rows: [label: string, url: string, note?: string][];
}) {
	return (
		<ul className="divide-y divide-[#eadbcb] dark:divide-[#3d2a21]">
			{rows.map(([label, url, note]) => (
				<li key={url}>
					<Link href={url} className={rowClass}>
						{label}
						{note && (
							<code className="font-mono text-[0.8125rem] font-normal">
								{note}
							</code>
						)}
					</Link>
				</li>
			))}
		</ul>
	);
}

const servers: [string, string][] = [
	["Bukkit, Paper", "bukkit"],
	["Velocity", "velocity"],
	["BungeeCord", "bungeecord"],
	["Fabric", "fabric"],
	["NeoForge", "neoforge"],
	["Forge", "forge"],
	["Minestom", "minestom"],
	["Sponge", "sponge"],
	["Hytale", "hytale"],
	["Nukkit", "nukkit"],
];

function Setup() {
	return (
		<section
			aria-labelledby="setup-heading"
			className="mx-auto w-full max-w-6xl px-6 pt-8 sm:pt-14"
		>
			<h2 id="setup-heading" className={headingClass}>
				What are you building?
			</h2>
			<div className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-3">
				<Panel
					title="A website"
					text="Add the package and your site key."
					light={0.95}
				>
					<>
						<Rows
							rows={[
								["React, Next.js", "/web-analytics/react", "@faststats/react"],
								["Nuxt", "/web-analytics/nuxt", "@faststats/nuxt"],
								["JavaScript", "/web-analytics/javascript", "@faststats/web"],
							]}
						/>
					</>
				</Panel>
				<Panel
					title="A plugin or mod"
					text="Pick the platform it runs on."
					light={0.5}
				>
					<ul className="grid grid-cols-2 gap-px bg-[#eadbcb] dark:bg-[#3d2a21]">
						{servers.map(([label, slug]) => (
							<li key={slug} className="bg-[#fffaf3] dark:bg-[#170d09]">
								<Link href={`/java/platform/${slug}`} className={rowClass}>
									{label}
								</Link>
							</li>
						))}
					</ul>
				</Panel>
				<Panel
					title="Something else"
					text="Talk to FastStats over HTTP."
					light={0.05}
				>
					<>
						<Rows
							rows={[
								["REST API", "/api"],
								["Write your own SDK", "/platform/custom-sdks/overview"],
								["Report errors", "/platform/custom-sdks/error"],
							]}
						/>
					</>
				</Panel>
			</div>
		</section>
	);
}

function Directory({ sections }: { sections: HomeSection[] }) {
	return (
		<section
			aria-labelledby="directory-heading"
			className="mx-auto w-full max-w-6xl px-6 pt-28 sm:pt-40"
		>
			<h2 id="directory-heading" className={headingClass}>
				Browse every page
			</h2>
			<div className="mt-10 sm:mt-14">
				{sections.map((section) => (
					<div
						key={section.key}
						className="frame-line-top relative grid gap-x-8 gap-y-8 py-10 lg:grid-cols-[1fr_3fr] lg:py-14"
					>
						<div className="self-start lg:sticky lg:top-24">
							<h3 className="text-2xl font-medium tracking-[-0.03em]">
								<Link
									href={section.url}
									className="decoration-1 underline-offset-[0.2em] hover:underline"
								>
									{section.title}
								</Link>
							</h3>
							<p className="text-muted-foreground mt-2 max-w-[30ch] text-base/6 text-pretty">
								{section.text}
							</p>
						</div>
						<div className="columns-1 gap-8 sm:columns-2 md:columns-3">
							{section.groups.map((group, at) => (
								// A list without a heading may run on into the next column.
								<div
									key={group.title ?? at}
									className={`mb-8 last:mb-0 ${group.title ? "break-inside-avoid" : ""}`}
								>
									{group.title && (
										<h4 className="mb-1 text-base/8 font-medium">
											{group.title}
										</h4>
									)}
									<ul>
										{group.links.map((link) => (
											<li key={link.url} className="break-inside-avoid">
												<Link
													href={link.url}
													className="text-muted-foreground hover:text-primary focus-visible:outline-primary flex min-h-9 items-center text-base/5 transition-colors focus-visible:outline-2 pointer-fine:min-h-8"
												>
													{link.title}
												</Link>
											</li>
										))}
									</ul>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
		</section>
	);
}

const prompt =
	"Read https://docs.faststats.dev/llms.txt and follow its links before you write code that uses FastStats.";

function Agents() {
	const [copied, setCopied] = useState(false);
	const copy = async () => {
		await navigator.clipboard.writeText(prompt);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};
	return (
		<section
			aria-labelledby="agents-heading"
			className="mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-10 px-6 py-24 sm:py-36 lg:grid-cols-2"
		>
			<div>
				<h2 id="agents-heading" className={headingClass}>
					Your agent can read too
				</h2>
				<p className="text-muted-foreground mt-5 max-w-[44ch] text-lg/7 text-pretty">
					Add <code className="text-foreground font-mono text-base">.md</code>{" "}
					to the address of any page to get it as Markdown, or start from the{" "}
					<a
						href="/llms.txt"
						className="text-foreground underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
					>
						index of all pages
					</a>
					.
				</p>
			</div>
			<div className="pixel-window min-w-0">
				<div className="pixel-window-bar" aria-hidden="true">
					<i />
					<i />
					<i />
				</div>
				<p className="p-6 font-mono text-base/7 wrap-anywhere sm:p-8">
					{prompt}
				</p>
				<button
					type="button"
					onClick={copy}
					className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 border-t-2 border-[#1a0a05] bg-[#f9661a] px-6 text-base font-medium text-[#1a0a05] transition-colors hover:bg-[#ff8f3c] focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-[#1a0a05] sm:px-8 dark:border-[#5a4136]"
				>
					{copied ? (
						<Check aria-hidden="true" className="size-4" />
					) : (
						<Copy aria-hidden="true" className="size-4" />
					)}
					<span aria-live="polite">
						{copied ? "Copied" : "Copy this prompt"}
					</span>
				</button>
			</div>
		</section>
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
				<div className="absolute inset-x-0 top-0 bottom-20 -z-10 overflow-hidden">
					<PixelCanvas paint={paintSunrise} />
				</div>
				<div className="mx-auto w-full max-w-6xl px-6 pb-14">
					<h1
						id="hero-heading"
						className="max-w-[14ch] text-[2.75rem]/[1.02] font-medium tracking-[-0.05em] text-balance sm:text-7xl/[0.98] lg:text-[5.25rem]/[0.96]"
					>
						Everything we know, on one shelf
					</h1>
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
