import Link from "fumadocs-core/link";
import type { CSSProperties } from "react";
import { coverOf } from "@/components/home/covers";
import { SectionHeading } from "@/components/home/headings";

const choices: {
	title: string;
	text: string;
	/** Whose colour the links have, as on the shelf. */
	section: string;
	links: [label: string, url: string][];
}[] = [
	{
		title: "A website",
		text: "Pick your framework.",
		section: "web-analytics",
		links: [
			["React, Next.js", "/web-analytics/react"],
			["Nuxt", "/web-analytics/nuxt"],
			["JavaScript", "/web-analytics/javascript"],
		],
	},
	{
		title: "A plugin or mod",
		text: "Pick the platform it runs on.",
		section: "java",
		links: [
			["Bukkit, Paper", "/java/platform/bukkit"],
			["Velocity", "/java/platform/velocity"],
			["Fabric", "/java/platform/fabric"],
			["NeoForge", "/java/platform/neoforge"],
			["Forge", "/java/platform/forge"],
			["All platforms", "/java#platform-specific-artifacts"],
		],
	},
	{
		title: "Something else",
		text: "Talk to FastStats over HTTP.",
		section: "api",
		links: [
			["REST API", "/api"],
			["Write your own SDK", "/platform/custom-sdks/overview"],
			["Report errors", "/platform/custom-sdks/error"],
		],
	},
];

/** Where to start, by what the reader is building. */
export function Setup() {
	return (
		<section
			aria-labelledby="setup-heading"
			className="mx-auto w-full max-w-6xl px-6 pt-24 sm:pt-32"
		>
			<SectionHeading id="setup-heading">What are you building?</SectionHeading>
			<div className="mt-10 grid gap-y-10">
				{choices.map(({ title, text, section, links }) => {
					const { cover, text: ink } = coverOf(section, 0);
					return (
						<div
							key={section}
							className="grid gap-x-8 gap-y-4 lg:grid-cols-[1fr_3fr]"
							style={{ "--cover": cover, "--text": ink } as CSSProperties}
						>
							<div>
								<h3 className="text-xl/7 font-medium tracking-[-0.025em]">
									{title}
								</h3>
								<p className="text-muted-foreground text-base/6">{text}</p>
							</div>
							<ul className="flex flex-wrap content-start gap-2">
								{links.map(([label, url]) => (
									<li key={url}>
										<Link href={url} className="choice">
											{label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					);
				})}
			</div>
		</section>
	);
}
