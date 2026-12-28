import { ORDER } from "./dither";
import { onLayer } from "./layer";
import { random } from "./random";

/** Stands on roofs. */
export const cat = [
	"#.#.......",
	"###......#",
	"###......#",
	"##########",
	".########.",
	".########.",
	".#.#..#.#.",
];

export type Building = {
	x: number;
	width: number;
	height: number;
	seed: number;
};

/** A row of buildings that gets lower around `middle`, a share of the width. */
export function skyline(
	width: number,
	low: number,
	high: number,
	seed: number,
	middle: number,
) {
	const buildings: Building[] = [];
	for (let x = -4, i = 0; x < width; i++) {
		const size = 14 + Math.floor(random(seed + i) * 18);
		const away = Math.min(1, Math.abs((x + size / 2) / width - middle) * 2.6);
		const height =
			low + (high - low) * away * (0.35 + 0.65 * random(seed + i + 50));
		buildings.push({
			x,
			width: size,
			height: Math.round(height),
			seed: seed + i * 13,
		});
		x += size + (random(seed + i + 90) > 0.7 ? 2 : 0);
	}
	return buildings;
}

/** Lets the bottom of a scene dissolve into the page below it. */
export function mist(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	time: number,
	color: string,
) {
	const deep = Math.round(Math.min(34, height * 0.2));
	const top = height - deep;
	onLayer(context, { width, height: deep, top }, (layer) => {
		layer.fillStyle = color;
		for (let x = 0; x < width; x++) {
			const swell =
				Math.sin(x * 0.043 + time * 0.00016) * 0.13 +
				Math.sin(x * 0.117 - time * 0.00023) * 0.08 +
				(random(Math.floor(x / 3) + 600) - 0.5) * 0.12;
			for (let y = 0; y < deep; y++) {
				const share = (y / deep) * 1.35 - 0.12 + swell;
				if (share > ORDER[((top + y) & 7) * 8 + (x & 7)]!) {
					layer.fillRect(x, top + y, 1, 1);
				}
			}
		}
	});
}
