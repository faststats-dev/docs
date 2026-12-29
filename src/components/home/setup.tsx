import Link from "fumadocs-core/link";
import type { ReactNode } from "react";
import { SectionHeading } from "@/components/home/headings";
import { PixelCanvas } from "@/components/pixel/pixel-canvas";
import { PixelWindow } from "@/components/pixel/pixel-window";
import { paintGlow } from "@/lib/pixel/scenes/glow";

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
			<PixelCanvas paint={(canvas) => paintGlow(canvas, light)} />
			<h3 className="text-[1.75rem]/8 font-medium tracking-[-0.035em]">
				{title}
			</h3>
			<p className="mt-2 text-lg/6 text-pretty text-[#6b5348] dark:text-[#cbb3a6]">
				{text}
			</p>
			<PixelWindow className="flex-1 border-b-0">{children}</PixelWindow>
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
		<ul className="divide-y divide-(--window-line)">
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

/** Where to start, by what the reader is building. */
export function Setup() {
	return (
		<section
			aria-labelledby="setup-heading"
			className="mx-auto w-full max-w-6xl px-6 pt-8 sm:pt-14"
		>
			<SectionHeading id="setup-heading">What are you building?</SectionHeading>
			<div className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-3">
				<Panel
					title="A website"
					text="Add the package and your site key."
					light={0.95}
				>
					<Rows
						rows={[
							["React, Next.js", "/web-analytics/react", "@faststats/react"],
							["Nuxt", "/web-analytics/nuxt", "@faststats/nuxt"],
							["JavaScript", "/web-analytics/javascript", "@faststats/web"],
						]}
					/>
				</Panel>
				<Panel
					title="A plugin or mod"
					text="Pick the platform it runs on."
					light={0.5}
				>
					<ul className="grid grid-cols-2 gap-px bg-(--window-line)">
						{servers.map(([label, slug]) => (
							<li key={slug} className="bg-(--window)">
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
					<Rows
						rows={[
							["REST API", "/api"],
							["Write your own SDK", "/platform/custom-sdks/overview"],
							["Report errors", "/platform/custom-sdks/error"],
						]}
					/>
				</Panel>
			</div>
		</section>
	);
}
