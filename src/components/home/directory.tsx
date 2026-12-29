import Link from "fumadocs-core/link";
import { SectionHeading } from "@/components/home/headings";
import type { HomeSection } from "@/lib/home";

/** Every page of the docs, by section. */
export function Directory({ sections }: { sections: HomeSection[] }) {
	return (
		<section
			aria-labelledby="directory-heading"
			className="mx-auto w-full max-w-6xl px-6 pt-28 sm:pt-40"
		>
			<SectionHeading id="directory-heading">Browse every page</SectionHeading>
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
