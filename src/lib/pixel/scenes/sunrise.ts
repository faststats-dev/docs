import { drawBuildings, drawStars, skyline } from "../city";
import { ditherScene } from "../dither";
import { dawn, day } from "../palettes";
import { random } from "../random";
import { progress, sunlight } from "../sun";

/** Where the sun comes up, as a share of the width: over the shortest books. */
const MIDDLE = 0.75;

/** The sunrise behind the shelf on the home page. */
export function paintSunrise(canvas: HTMLCanvasElement) {
	let lean = 0;
	return ditherScene(canvas, {
		palette: (dark) => (dark ? dawn : day),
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
		sprites: (context, scene) => {
			const { width, height, time, dark } = scene;
			if (dark) {
				// None behind the words.
				const words = (x: number, y: number) => x < 0.6 && y > 0.1;
				drawStars(context, scene, { count: width / 6, depth: 0.4 }, words);
			}
			// The lights go off one by one as it gets light.
			const lights = 0.3 * (1 - progress(time) * 0.6);
			drawBuildings(
				context,
				skyline(width, height * 0.3, height * 0.52, 3, MIDDLE),
				height,
				{
					wall: dark ? "#2a0f0c" : "#a52c06",
					edge: dark ? "#4a190c" : "#c4420f",
					lamp: "#ffd890",
				},
				(seed, x, y) => random(seed + x * 3 + y * 7) < lights,
			);
			drawBirds(context, width, height, time, dark ? "#0f0709" : "#6d1f08");
		},
	});
}

function drawBirds(
	context: CanvasRenderingContext2D,
	width: number,
	height: number,
	time: number,
	color: string,
) {
	context.fillStyle = color;
	for (let i = 0; i < 5; i++) {
		const flown = time * 0.006 + random(i + 7) * width * 1.4;
		const x = Math.round((flown % (width * 1.2)) - width * 0.1);
		const y = Math.round(height * (0.36 + random(i + 2) * 0.16));
		const wing = Math.sin(time * 0.008 + i * 2) > 0 ? -1 : 1;
		context.fillRect(x, y, 1, 1);
		context.fillRect(x - 2, y + wing, 2, 1);
		context.fillRect(x + 1, y + wing, 2, 1);
	}
}
