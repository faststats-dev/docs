import { type Building, drawBuildings, drawStars, skyline } from "../city";
import { dawn, day } from "../palettes";
import type { Picture } from "../picture";
import { random } from "../random";
import { paintScene } from "../scene";
import { progress, sunlight } from "../sun";

/** Where the sun comes up, as a share of the width: over the shortest books. */
const MIDDLE = 0.75;

/** The sunrise behind the shelf on the home page. */
export function paintSunrise(canvas: HTMLCanvasElement) {
	let lean = 0;
	let city: Building[] = [];
	return paintScene(canvas, {
		palette: (dark) => (dark ? dawn : day),
		layout: ({ width, height }) => {
			city = skyline(width, height * 0.3, height * 0.52, 3, MIDDLE);
		},
		pace: "slow",
		field: ({ width, height, time, pointer }) => {
			lean += (((pointer?.x ?? 0.5) - 0.5) * 0.2 - lean) * 0.05;
			const up = progress(time);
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
		sprites: (picture, scene) => {
			const { width, height, time, dark } = scene;
			if (dark) {
				// None behind the words.
				const words = (x: number, y: number) => x < 0.6 && y > 0.1;
				drawStars(picture, scene, { count: width / 6, depth: 0.4 }, words);
			}
			// The lights go off one by one as it gets light.
			const lights = 0.3 * (1 - progress(time) * 0.6);
			drawBuildings(
				picture,
				city,
				{
					wall: dark ? "#2a0f0c" : "#a52c06",
					edge: dark ? "#4a190c" : "#c4420f",
					lamp: "#ffd890",
				},
				(seed, x, y) => random(seed + x * 3 + y * 7) < lights,
			);
			drawBirds(picture, width, height, time, dark ? "#0f0709" : "#6d1f08");
		},
	});
}

function drawBirds(
	picture: Picture,
	width: number,
	height: number,
	time: number,
	color: string,
) {
	for (let i = 0; i < 5; i++) {
		const flown = time * 0.006 + random(i + 7) * width * 1.4;
		const x = Math.round((flown % (width * 1.2)) - width * 0.1);
		const y = Math.round(height * (0.36 + random(i + 2) * 0.16));
		const wing = Math.sin(time * 0.008 + i * 2) > 0 ? -1 : 1;
		picture.rect(x, y, 1, 1, color);
		picture.rect(x - 2, y + wing, 2, 1, color);
		picture.rect(x + 1, y + wing, 2, 1, color);
	}
}
