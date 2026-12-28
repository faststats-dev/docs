import { drawBuildings, drawMist, drawStars, skyline } from "../city";
import { ditherScene, sprite } from "../dither";
import { random } from "../random";
import { cat } from "../sprites";

// The city after everyone went to bed, whatever the theme.
const sky = ["#170a06", "#34120a", "#6e2110", "#b93c0c", "#f9661a"];
const lamp = "#ffd890";
const glass = "#26100a";
const far = { wall: "#2b0e07", edge: "#4a190c", lamp };
const near = { wall: "#0f0504", edge: "#2a0e08", lamp };
const tower = { wall: "#120605", edge: "#5c2010" };

const four = ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"];
const zero = ["#####", "#...#", "#...#", "#...#", "#...#", "#...#", "#####"];
/** Each tower's digit, and how many floors it has below that digit. */
const digits = [
	{ digit: four, below: 2 },
	{ digit: zero, below: 4 },
	{ digit: four, below: 3 },
];
/** Windows next to each other in a tower. */
const COLUMNS = 7;
/** All towers and the gaps between them, in windows. */
const ACROSS = digits.length * (COLUMNS + 1) - 1;
/** When the last window goes dark, in milliseconds. */
const ASLEEP = 1300;
/** How far the pointer wakes people, in pixels of the scene. */
const REACH = 11;

/** Where the towers stand in a scene of this size. */
function plan(width: number, height: number) {
	// Below the words, or beside them where the page's content ends.
	const narrow = width < 256;
	const content = Math.min(width - (narrow ? 8 : 12), 276);
	/** From one window to the next. */
	const pitch = Math.max(
		3,
		Math.min(
			Math.floor((narrow ? content : content * 0.62) / ACROSS),
			Math.floor((height * 0.5) / 13),
		),
	);
	const wide = ACROSS * pitch;
	const left = Math.round(
		narrow ? (width - wide) / 2 : (width + content) / 2 - wide,
	);
	const ground = Math.round(height * 0.9);
	// Enough floors to keep the digits above the roofs in front.
	const raised = Math.max(0, Math.ceil((height * 0.12) / pitch) - 2);
	const towers = digits.map(({ digit, below }, index) => {
		const floors = digit.length + below + raised;
		return {
			digit,
			floors,
			x: left + index * (COLUMNS + 1) * pitch,
			top: ground - (floors + 1) * pitch,
		};
	});
	return { narrow, pitch, left, towers };
}

/** Three towers at night. The windows still lit read 404. */
export function paintNight(canvas: HTMLCanvasElement) {
	// Until when each window that the pointer woke stays lit.
	const awake = new Map<number, number>();

	return ditherScene(canvas, {
		palette: () => sky,
		still: true,
		field: ({ width, height }) => {
			const { left, pitch } = plan(width, height);
			const centerX = left + digits.length * 4 * pitch;
			const centerY = height * 0.95;
			const reach = Math.max(width * 0.5, height * 0.75);
			return (x, y) => {
				const away = Math.hypot(x - centerX, (y - centerY) * 1.15);
				return Math.max(0, 1 - away / reach) ** 1.25 * 4.2;
			};
		},
		sprites: (context, scene) => {
			const { width, height, time, dark, pointer } = scene;
			const { narrow, pitch, towers } = plan(width, height);
			// None behind the words or the navbar.
			const words = (x: number, y: number) => narrow || x < 0.62 || y < 0.1;
			drawStars(context, scene, { count: width / 4, depth: 0.6 }, words);

			const lit = (seed: number, x: number, y: number) => {
				const late = random(seed + x * 5 + y * 11) * ASLEEP;
				return random(seed + x * 3 + y * 7) < (time < late ? 0.4 : 0.03);
			};
			const behind = skyline(width, height * 0.2, height * 0.34, 3, 0.7);
			drawBuildings(context, behind, height, far, lit);

			const pane = pitch - Math.max(1, Math.round(pitch * 0.3));
			for (const [index, { digit, floors, x, top }] of towers.entries()) {
				const wide = (COLUMNS + 1) * pitch - pane;
				context.fillStyle = tower.wall;
				context.fillRect(x, top, wide, height - top);
				context.fillStyle = tower.edge;
				context.fillRect(x, top, wide, 1);
				for (let floor = 0; floor < floors; floor++) {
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
						const isLit =
							digit[floor]?.[column - 1] === "#" ||
							time < random(id + 7) * ASLEEP ||
							time < (awake.get(id) ?? 0);
						context.fillStyle = isLit ? lamp : glass;
						context.fillRect(wx, wy, pane, pane);
					}
				}
			}

			// An antenna on the tallest tower, and a cat that is up as well.
			const [, tallest, last] = towers;
			const antenna = tallest!.x + Math.floor(COLUMNS * pitch * 0.7);
			context.fillStyle = tower.wall;
			context.fillRect(antenna, tallest!.top - 12, 1, 12);
			if (time % 2400 < 1200) {
				context.fillStyle = "#f9661a";
				context.fillRect(antenna, tallest!.top - 13, 1, 1);
			}
			const catX = last!.x + Math.floor(COLUMNS * pitch * 0.45);
			sprite(context, cat, catX, last!.top - cat.length, tower.wall);

			const front = skyline(width, height * 0.13, height * 0.2, 40, 0.7);
			drawBuildings(context, front, height, near, lit);
			drawMist(context, scene, dark ? "#0d0d0d" : "#ffffff");
		},
	});
}
