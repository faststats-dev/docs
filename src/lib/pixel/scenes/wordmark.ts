import { paintScene } from "../scene";
import { cat } from "../sprites";
import { progress, rays } from "../sun";
import { wordmarkOutline, wordmarkViewBox } from "../wordmark";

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

/** Which pixels of the scene the wordmark covers. */
function stencil(width: number, height: number) {
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const inside = new Uint8Array(width * height);
	const context = canvas.getContext("2d");
	if (!context) return inside;
	context.scale(width / wide, height / high);
	context.translate(-left, -top);
	context.fill(new Path2D(wordmarkOutline));
	const { data } = context.getImageData(0, 0, width, height);
	return inside.map((_, at) => (data[at * 4 + 3]! > 110 ? 1 : 0));
}

/** The sun going down behind the wordmark, which stands in the mist. */
export function paintWordmark(canvas: HTMLCanvasElement) {
	let sun = 0.72;
	let letters = new Uint8Array(0);
	return paintScene(canvas, {
		palette: (dark) =>
			dark
				? ["#8f2c0a", "#b93c0c", "#e5480a", "#ff8a35", "#ffbd6b", "#ffe2a3"]
				: ["#a52c06", "#cf3a04", "#e5480a", "#f9661a", "#ff8f3c", "#ffb054"],
		cell: (width) => (width < 500 ? 2 : width < 900 ? 3 : 4),
		layout: ({ width, height }) => {
			letters = stencil(width, height);
		},
		pace: "slow",
		field: ({ width, height, time, pointer }) => {
			sun += ((pointer?.x ?? 0.72) - sun) * 0.08;
			const down = progress(time);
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
		sprites: (picture, { width, height, time, dark }) => {
			const { pixels } = picture;
			for (let at = 0; at < pixels.length; at++) {
				if (!letters[at]) pixels[at] = 0;
			}
			// The page shows through where the mist is.
			picture.mist(time);
			if (width > 200) {
				picture.sprite(
					cat,
					Math.round(width * ROOF.x) - 5,
					Math.round(height * ROOF.y) - cat.length + 1,
					dark ? "#8f2c0a" : "#451206",
				);
			}
		},
	});
}
