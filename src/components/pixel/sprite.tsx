import { spritePath } from "@/lib/pixel/sprites";

/** Rows of `#` as an SVG, `size` CSS pixels to a square. */
export function Sprite({
	rows,
	size,
	className,
}: {
	rows: string[];
	size: number;
	className?: string;
}) {
	const width = Math.max(...rows.map((row) => row.length));
	return (
		<svg
			aria-hidden="true"
			viewBox={`0 0 ${width} ${rows.length}`}
			width={width * size}
			height={rows.length * size}
			fill="currentColor"
			shapeRendering="crispEdges"
			className={className}
		>
			<path d={spritePath(rows)} />
		</svg>
	);
}
