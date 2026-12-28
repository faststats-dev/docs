import { cn } from "cn";
import type { ReactNode } from "react";

/** An ink frame with a title bar, like a window of an old desktop. */
export function PixelWindow({
	className,
	children,
}: {
	className?: string;
	children: ReactNode;
}) {
	return (
		<div className={cn("pixel-window", className)}>
			<div className="pixel-window-bar" aria-hidden="true">
				<i />
				<i />
				<i />
			</div>
			{children}
		</div>
	);
}
