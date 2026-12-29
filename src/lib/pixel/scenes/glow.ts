import { paintScene } from "../scene";

/** Warm light rising from a point low in a panel. */
export function paintGlow(canvas: HTMLCanvasElement, x: number) {
	return paintScene(canvas, {
		every: 90,
		cell: () => 4,
		palette: (dark) =>
			dark
				? ["#1f1511", "#4a1c0c", "#a52c06", "#f4702a"]
				: ["#fbf0e4", "#ffdcb4", "#ffab66", "#f4702a"],
		pace: "slow",
		field: ({ width, height, time }) => {
			const radius = Math.max(width * 0.9, height * 0.75);
			return (column, row) => {
				const dx = column - width * x;
				const dy = row - height;
				const away = Math.sqrt(dx * dx + dy * dy) / radius;
				if (away >= 1) return 0;
				const wave = Math.sin(away * 16 - time * 0.0009) * 0.12;
				return (1 - away) ** 1.6 * (3.6 + wave);
			};
		},
	});
}
