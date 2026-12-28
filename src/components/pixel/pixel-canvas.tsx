import { cn } from "cn";
import { useEffect, useRef } from "react";

/**
 * A canvas behind its positioned parent, painted until it unmounts. `paint`
 * runs once: give the element another `key` to start a different scene.
 */
export function PixelCanvas({
	paint,
	className,
}: {
	paint: (canvas: HTMLCanvasElement) => () => void;
	className?: string;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const start = useRef(paint);
	useEffect(() => {
		if (ref.current) return start.current(ref.current);
	}, []);
	return (
		<canvas
			ref={ref}
			aria-hidden="true"
			// The scenes read the theme from the text colour.
			className={cn(
				"dither absolute top-0 left-0 text-black dark:text-white",
				className,
			)}
		/>
	);
}
