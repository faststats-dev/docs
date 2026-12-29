import { cn } from "cn";
import type { ReactNode } from "react";

/** The title of a page that opens on a scene. */
export function HeroHeading({
	id,
	className,
	children,
}: {
	id: string;
	className: string;
	children: ReactNode;
}) {
	return (
		<h1
			id={id}
			className={cn(
				"text-[2.75rem]/[1.02] font-medium tracking-[-0.05em] text-balance sm:text-7xl/[0.98] lg:text-[5.25rem]/[0.96]",
				className,
			)}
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
			className="text-4xl/[1.06] font-medium tracking-[-0.045em] text-balance sm:text-[3.5rem]/[1.02]"
		>
			{children}
		</h2>
	);
}
