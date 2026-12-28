import { ORDER, packed, type Scene } from "./dither";
import { random } from "./random";

type Building = {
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

/** Draws buildings on the ground of a scene, with the windows that are `lit`. */
export function drawBuildings(
	context: CanvasRenderingContext2D,
	buildings: Building[],
	ground: number,
	{ wall, edge, lamp }: { wall: string; edge: string; lamp: string },
	lit: (seed: number, x: number, y: number) => boolean,
) {
	for (const { x, width, height, seed } of buildings) {
		const top = ground - height;
		context.fillStyle = wall;
		context.fillRect(x, top, width, height);
		// Some have an antenna.
		if (random(seed + 1) > 0.6) {
			context.fillRect(x + Math.floor(width / 3), top - 6, 1, 6);
		}
		context.fillStyle = edge;
		context.fillRect(x, top, width, 1);
		context.fillStyle = lamp;
		for (let wy = top + 4; wy < ground; wy += 5) {
			for (let wx = x + 3; wx < x + width - 3; wx += 4) {
				if (lit(seed, wx, wy)) context.fillRect(wx, wy, 2, 2);
			}
		}
	}
}

/** Draws twinkling stars, except where `hidden` says so, in shares of the scene. */
export function drawStars(
	context: CanvasRenderingContext2D,
	{ width, height, time }: Scene,
	{ count, depth }: { count: number; depth: number },
	hidden: (x: number, y: number) => boolean,
) {
	context.fillStyle = "#ffe0c0";
	for (let i = 0; i < count; i++) {
		if ((time / 900 + random(i + 500) * 9) % 9 < 1) continue;
		const x = random(i + 200);
		const y = random(i + 300) ** 1.5 * depth;
		if (hidden(x, y)) continue;
		context.globalAlpha = 0.2 + random(i + 400) * 0.5;
		context.fillRect(Math.floor(x * width), Math.floor(y * height), 1, 1);
	}
	context.globalAlpha = 1;
}

let mistCanvas: HTMLCanvasElement | undefined;

/** Lets the bottom of a scene dissolve into the page below it. */
export function drawMist(
	context: CanvasRenderingContext2D,
	{ width, height, time }: Scene,
	color: string,
) {
	const deep = Math.round(Math.min(34, height * 0.2));
	const top = height - deep;
	// Put on the scene as one picture, as a `fillRect` for every pixel is slow.
	mistCanvas ??= document.createElement("canvas");
	mistCanvas.width = width;
	mistCanvas.height = deep;
	const layer = mistCanvas.getContext("2d");
	if (!layer) return;
	const image = layer.createImageData(width, deep);
	const pixels = new Uint32Array(image.data.buffer);
	const ink = packed(color);
	for (let x = 0; x < width; x++) {
		const swell =
			Math.sin(x * 0.043 + time * 0.00016) * 0.13 +
			Math.sin(x * 0.117 - time * 0.00023) * 0.08 +
			(random(Math.floor(x / 3) + 600) - 0.5) * 0.12;
		for (let y = 0; y < deep; y++) {
			const share = (y / deep) * 1.35 - 0.12 + swell;
			if (share > ORDER[((top + y) & 7) * 8 + (x & 7)]!) {
				pixels[y * width + x] = ink;
			}
		}
	}
	layer.putImageData(image, 0, 0);
	context.drawImage(mistCanvas, 0, top);
}
