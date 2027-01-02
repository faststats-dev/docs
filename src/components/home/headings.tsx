import type { ReactNode } from "react";

/** The title of a page outside the docs layout. */
export function HeroHeading({
	id,
	children,
}: {
	id: string;
	children: ReactNode;
}) {
	return (
		<h1
			id={id}
			className="text-[2.5rem]/[1.05] font-medium tracking-[-0.045em] text-balance sm:text-6xl/[1.02]"
		>
			{children}
		</h1>
	);
}

export function SectionHeading({
	id,
	children,
}: {
	id: string;
	children: ReactNode;
}) {
	return (
		<h2
			id={id}
			className="text-3xl/[1.1] font-medium tracking-[-0.04em] text-balance sm:text-4xl/[1.1]"
		>
			{children}
		</h2>
	);
}
