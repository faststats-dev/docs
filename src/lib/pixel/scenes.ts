import { type Building, cat, mist, skyline } from "./city";
import { ditherScene, sprite } from "./dither";
import { dawn, day } from "./palettes";
import { random } from "./random";
import { rays, sunlight } from "./sun";
import { wordmarkOutline, wordmarkViewBox } from "./wordmark";

// The scenes of the marketing site's city, with the library that the docs add
// to it. Each paints a canvas until the function it returns is called.

/** Where the sun comes up on the home page, over the shortest books. */
const MIDDLE = 0.75;

/** The sunrise behind the shelf on the home page. */
export function paintSunrise(canvas: HTMLCanvasElement) {
	let lean = 0;
	let size = "";
	let far: Building[] = [];
	const risen = (time: number) => 1 - (1 - Math.min(1, time / 4200)) ** 3;

	return ditherScene(canvas, {
		palette: (dark) => (dark ? dawn : day),
		field: ({ width, height, time, pointer }) => {
			lean += (((pointer?.x ?? 0.5) - 0.5) * 0.2 - lean) * 0.05;
			const up = risen(time);
			// On phones the words run across the sky, so the light stays lower.
			const narrow = width < 200;
			return sunlight({
				centerX: width * (MIDDLE + lean),
				centerY: height * (1 - up * (narrow ? 0.34 : 0.42)),
				disc: Math.min(width * 0.17, height * 0.23),
				reach: narrow ? height * 0.34 : Math.max(width * 0.4, height * 0.56),
				strength: 0.35 + up * 0.65,
				height,
				time,
			});
		},
		sprites: (context, { width, height, time, dark }) => {
			if (size !== `${width} ${height}`) {
				size = `${width} ${height}`;
				far = skyline(width, height * 0.3, height * 0.52, 3, MIDDLE);
			}
			if (dark) {
				context.fillStyle = "#ffe0c0";
				for (let i = 0; i < width / 6; i++) {
					if ((time / 900 + random(i + 500) * 9) % 9 < 1) continue;
					const x = random(i + 200);
					const y = random(i + 300) ** 1.5 * 0.4;
					// None behind the words.
					if (x < 0.6 && y > 0.1) continue;
					context.globalAlpha = 0.2 + random(i + 400) * 0.5;
					context.fillRect(Math.floor(x * width), Math.floor(y * height), 1, 1);
				}
				context.globalAlpha = 1;
			}
			const up = risen(time);
			for (const { x, width: wide, height: tall, seed } of far) {
				const top = height - tall;
				context.fillStyle = dark ? "#2a0f0c" : "#a52c06";
				context.fillRect(x, top, wide, tall);
				if (random(seed + 1) > 0.6) {
					context.fillRect(x + Math.floor(wide / 3), top - 6, 1, 6);
				}
				context.fillStyle = dark ? "#4a190c" : "#c4420f";
				context.fillRect(x, top, wide, 1);
				context.fillStyle = "#ffd890";
				for (let wy = top + 4; wy < height; wy += 5) {
					for (let wx = x + 3; wx < x + wide - 3; wx += 4) {
						// The lights go off one by one as it gets light.
						if (random(seed + wx * 3 + wy * 7) < 0.3 * (1 - up * 0.6)) {
							context.fillRect(wx, wy, 2, 2);
						}
					}
				}
			}
			for (let i = 0; i < 5; i++) {
				const x = Math.round(
					((time * 0.006 + random(i + 7) * width * 1.4) % (width * 1.2)) -
						width * 0.1,
				);
				const y = Math.round(height * (0.36 + random(i + 2) * 0.16));
				const wing = Math.sin(time * 0.008 + i * 2) > 0 ? -1 : 1;
				context.fillStyle = dark ? "#0f0709" : "#6d1f08";
				context.fillRect(x, y, 1, 1);
				context.fillRect(x - 2, y + wing, 2, 1);
				context.fillRect(x + 1, y + wing, 2, 1);
			}
		},
	});
}

/** Dissolves the shelf into the page below it. */
export function paintMist(canvas: HTMLCanvasElement) {
	return ditherScene(canvas, {
		every: 90,
		palette: (dark) => (dark ? ["#0f0709"] : ["#451206"]),
		field: () => () => 0,
		sprites: (context, { width, height, time, dark }) => {
			mist(context, width, height, time, dark ? "#0d0d0d" : "#ffffff");
		},
	});
}

/** Warm light rising from a point low in a panel. */
export function paintGlow(canvas: HTMLCanvasElement, x: number) {
	return ditherScene(canvas, {
		every: 90,
		cell: () => 4,
		palette: (dark) =>
			dark
				? ["#1f1511", "#4a1c0c", "#a52c06", "#f4702a"]
				: ["#fbf0e4", "#ffdcb4", "#ffab66", "#f4702a"],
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

// The city after everyone went to bed, whatever the theme.
const night = ["#170a06", "#34120a", "#6e2110", "#b93c0c", "#f9661a"];
const wall = { far: "#2b0e07", near: "#0f0504", tower: "#120605" };
const edge = { far: "#4a190c", near: "#2a0e08", tower: "#5c2010" };
const lamp = "#ffd890";
const glass = "#26100a";
const four = ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"];
const zero = ["#####", "#...#", "#...#", "#...#", "#...#", "#...#", "#####"];
/** Each tower's digit, and how many floors it has below that digit. */
const towers = [
	{ digit: four, floors: 2 },
	{ digit: zero, floors: 4 },
	{ digit: four, floors: 3 },
];
const COLUMNS = 7;
/** When the last window goes dark, in milliseconds. */
const ASLEEP = 1300;
/** How far the pointer wakes people, in pixels of the scene. */
const REACH = 11;

/** Three towers at night. The windows still lit read 404. */
export function paintNight(canvas: HTMLCanvasElement) {
	let size = "";
	let pitch = 0;
	let left = 0;
	let ground = 0;
	let raised = 0;
	let below = false;
	let far: Building[] = [];
	let near: Building[] = [];
	// Until when each window that the pointer woke stays lit.
	const awake = new Map<number, number>();
	const towerX = (index: number) => left + index * (COLUMNS + 1) * pitch;
	const towerTop = (index: number) =>
		ground - (towers[index]!.floors + raised + 8) * pitch;

	return ditherScene(canvas, {
		palette: () => night,
		still: ({ height }) => height,
		field: ({ width, height }) => {
			if (size !== `${width} ${height}`) {
				size = `${width} ${height}`;
				awake.clear();
				// Below the words, or beside them where the page's content ends.
				below = width < 256;
				const content = Math.min(width - (below ? 8 : 12), 276);
				const across = towers.length * (COLUMNS + 1) - 1;
				pitch = Math.max(
					3,
					Math.min(
						Math.floor((below ? content : content * 0.62) / across),
						Math.floor((height * 0.5) / 13),
					),
				);
				const wide = across * pitch;
				left = Math.round(
					below ? (width - wide) / 2 : (width + content) / 2 - wide,
				);
				ground = Math.round(height * 0.9);
				// Enough floors to keep the digits above the roofs in front.
				raised = Math.max(0, Math.ceil((height * 0.12) / pitch) - 2);
				far = skyline(width, height * 0.2, height * 0.34, 3, 0.7);
				near = skyline(width, height * 0.13, height * 0.2, 40, 0.7);
			}
			const centerX = left + towers.length * 4 * pitch;
			const centerY = height * 0.95;
			const reach = Math.max(width * 0.5, height * 0.75);
			return (x, y) => {
				const away = Math.hypot(x - centerX, (y - centerY) * 1.15);
				return Math.max(0, 1 - away / reach) ** 1.25 * 4.2;
			};
		},
		sprites: (context, { width, height, time, dark, pointer }) => {
			for (let i = 0; i < width / 4; i++) {
				if ((time / 900 + random(i + 500) * 9) % 9 < 1) continue;
				const x = random(i + 200);
				const y = random(i + 300) ** 1.5 * 0.6;
				// None behind the words or the navbar.
				if (below || x < 0.62 || y < 0.1) continue;
				context.globalAlpha = 0.2 + random(i + 400) * 0.5;
				context.fillStyle = "#ffe0c0";
				context.fillRect(Math.floor(x * width), Math.floor(y * height), 1, 1);
			}
			context.globalAlpha = 1;

			const row = (buildings: Building[], kind: "far" | "near") => {
				for (const { x, width: wide, height: tall, seed } of buildings) {
					const top = height - tall;
					context.fillStyle = wall[kind];
					context.fillRect(x, top, wide, tall);
					if (random(seed + 1) > 0.6) {
						context.fillRect(x + Math.floor(wide / 3), top - 6, 1, 6);
					}
					context.fillStyle = edge[kind];
					context.fillRect(x, top, wide, 1);
					context.fillStyle = lamp;
					for (let wy = top + 4; wy < height; wy += 5) {
						for (let wx = x + 3; wx < x + wide - 3; wx += 4) {
							const lit = random(seed + wx * 3 + wy * 7);
							const late = random(seed + wx * 5 + wy * 11) * ASLEEP;
							if (lit < (time < late ? 0.4 : 0.03)) {
								context.fillRect(wx, wy, 2, 2);
							}
						}
					}
				}
			};
			row(far, "far");

			const pane = pitch - Math.max(1, Math.round(pitch * 0.3));
			for (const [index, { digit, floors }] of towers.entries()) {
				const x = towerX(index);
				const top = towerTop(index);
				const wide = COLUMNS * pitch + pitch - pane;
				context.fillStyle = wall.tower;
				context.fillRect(x, top, wide, height - top);
				context.fillStyle = edge.tower;
				context.fillRect(x, top, wide, 1);
				for (let floor = 0; floor < floors + raised + 7; floor++) {
					for (let column = 0; column < COLUMNS; column++) {
						const id = index * 1000 + floor * 10 + column;
						const wx = x + (column + 1) * pitch - pane;
						const wy = top + (floor + 1) * pitch;
						if (
							pointer &&
							Math.hypot(
								pointer.x * width - wx - pane / 2,
								pointer.y * height - wy - pane / 2,
							) < REACH
						) {
							awake.set(id, time + 250 + random(id) * 650);
						}
						const lit =
							digit[floor]?.[column - 1] === "#" ||
							time < random(id + 7) * ASLEEP ||
							time < (awake.get(id) ?? 0);
						context.fillStyle = lit ? lamp : glass;
						context.fillRect(wx, wy, pane, pane);
					}
				}
			}
			// An antenna on the tallest tower, and a cat that is up as well.
			const antenna = towerX(1) + Math.floor(COLUMNS * pitch * 0.7);
			context.fillStyle = wall.tower;
			context.fillRect(antenna, towerTop(1) - 12, 1, 12);
			if (time % 2400 < 1200) {
				context.fillStyle = night[4]!;
				context.fillRect(antenna, towerTop(1) - 13, 1, 1);
			}
			const catX = towerX(2) + Math.floor(COLUMNS * pitch * 0.45);
			sprite(context, cat, catX, towerTop(2) - cat.length, wall.tower);

			row(near, "near");
			mist(context, width, height, time, dark ? "#0d0d0d" : "#ffffff");
		},
	});
}

const [left, top, wide, high] = wordmarkViewBox.split(" ").map(Number) as [
	number,
	number,
	number,
	number,
];
/** The wordmark's width over its height. */
export const wordmarkRatio = `${wide} / ${high}`;
/** The roof of the second "a", as shares of the wordmark. */
const ROOF = { x: 0.727, y: 0.233 };

/** The wordmark in whole pixels, to cut the scene out with. */
function stencil(width: number, height: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d");
	if (!context) return canvas;
	context.scale(width / wide, height / high);
	context.translate(-left, -top);
	context.fill(new Path2D(wordmarkOutline));
	const image = context.getImageData(0, 0, width, height);
	for (let at = 3; at < image.data.length; at += 4) {
		image.data[at] = image.data[at]! > 110 ? 255 : 0;
	}
	context.putImageData(image, 0, 0);
	return canvas;
}

/** The sun going down behind the wordmark, which stands in the mist. */
export function paintWordmark(canvas: HTMLCanvasElement) {
	let sun = 0.72;
	let letters: HTMLCanvasElement | undefined;
	return ditherScene(canvas, {
		palette: (dark) =>
			dark
				? ["#8f2c0a", "#b93c0c", "#e5480a", "#ff8a35", "#ffbd6b", "#ffe2a3"]
				: ["#a52c06", "#cf3a04", "#e5480a", "#f9661a", "#ff8f3c", "#ffb054"],
		cell: (width) => (width < 500 ? 2 : width < 900 ? 3 : 4),
		field: ({ width, height, time, pointer }) => {
			sun += ((pointer?.x ?? 0.72) - sun) * 0.08;
			const down = 1 - (1 - Math.min(1, time / 4200)) ** 3;
			const centerX = width * sun;
			const centerY = height * (0.1 + down * 0.68);
			const disc = height * 0.56;
			const ray = rays(time);
			return (x, y) => {
				const dx = x - centerX;
				const dy = y - centerY;
				const distance = Math.sqrt(dx * dx + dy * dy);
				if (distance < disc) return 5;
				const base = (y / height) * 0.9;
				const glow = 1 - (distance - disc) / (width * 0.42);
				if (glow <= 0) return base;
				return base + glow ** 2 * 3.7 + ray(dx, dy, distance) * glow * 0.15;
			};
		},
		sprites: (context, { width, height, time, dark }) => {
			if (letters?.width !== width || letters.height !== height) {
				letters = stencil(width, height);
			}
			context.globalCompositeOperation = "destination-in";
			context.drawImage(letters, 0, 0);
			// Taken away rather than painted over, so the page shows through.
			context.globalCompositeOperation = "destination-out";
			mist(context, width, height, time, "#000000");
			context.globalCompositeOperation = "source-over";
			if (width > 200) {
				sprite(
					context,
					cat,
					Math.round(width * ROOF.x) - 5,
					Math.round(height * ROOF.y) - cat.length + 1,
					dark ? "#8f2c0a" : "#451206",
				);
			}
		},
	});
}
