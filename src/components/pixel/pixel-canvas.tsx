import { cn } from "cn";
import { type CSSProperties, useEffect, useRef } from "react";

/**
 * A box filled by a scene, painted until it unmounts. `paint` runs once: give
 * the element another `key` to start a different scene.
 */
export function PixelCanvas({
	paint,
	className,
	style,
}: {
	paint: (canvas: HTMLCanvasElement) => () => void;
	/** Positions the box. By default it covers its parent, behind the content. */
	className?: string;
	style?: CSSProperties;
}) {
	const ref = useRef<HTMLCanvasElement>(null);
	const start = useRef(paint);
	useEffect(() => {
		if (ref.current) return start.current(ref.current);
	}, []);
	return (
		<div
			aria-hidden="true"
			className={cn("absolute inset-0 -z-10 overflow-hidden", className)}
			style={style}
		>
			<canvas ref={ref} className="dither absolute top-0 left-0" />
		</div>
	);
}
