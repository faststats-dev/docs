import type { Picture } from "./picture";
import { random } from "./random";
import type { Scene } from "./scene";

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

/** Draws buildings down to the bottom, with the windows that are `lit`. */
export function drawBuildings(
	picture: Picture,
	buildings: Building[],
	{ wall, edge, lamp }: { wall: string; edge: string; lamp: string },
	lit: (seed: number, x: number, y: number) => boolean,
) {
	const ground = picture.height;
	for (const { x, width, height, seed } of buildings) {
		const top = ground - height;
		picture.rect(x, top, width, height, wall);
		// Some have an antenna.
		if (random(seed + 1) > 0.6) {
			picture.rect(x + Math.floor(width / 3), top - 6, 1, 6, wall);
		}
		picture.rect(x, top, width, 1, edge);
		for (let wy = top + 4; wy < ground; wy += 5) {
			for (let wx = x + 3; wx < x + width - 3; wx += 4) {
				if (lit(seed, wx, wy)) picture.rect(wx, wy, 2, 2, lamp);
			}
		}
	}
}

/** Draws twinkling stars, except where `hidden` says so, in shares of the scene. */
export function drawStars(
	picture: Picture,
	{ width, height, time }: Scene,
	{ count, depth }: { count: number; depth: number },
	hidden: (x: number, y: number) => boolean,
) {
	for (let i = 0; i < count; i++) {
		if ((time / 900 + random(i + 500) * 9) % 9 < 1) continue;
		const x = random(i + 200);
		const y = random(i + 300) ** 1.5 * depth;
		if (hidden(x, y)) continue;
		picture.alpha = 0.2 + random(i + 400) * 0.5;
		picture.rect(
			Math.floor(x * width),
			Math.floor(y * height),
			1,
			1,
			"#ffe0c0",
		);
	}
	picture.alpha = 1;
}

/** Lets the bottom of a scene dissolve into the page below it. */
export const drawMist = (picture: Picture, { time, dark }: Scene) =>
	picture.mist(time, dark ? "#0d0d0d" : "#ffffff");
