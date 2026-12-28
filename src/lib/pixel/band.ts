import { ditherScene } from "./dither";
import { dawn, day } from "./palettes";
import { random } from "./random";
import { sunlight } from "./sun";

// Apart from the other scenes, so docs pages don't load those of the home page.

/** The skies over the pages of each section: light theme, then dark. */
const skies: Record<string, [string[], string[]]> = {
	platform: [day, dawn],
	"web-analytics": [
		[
			"#7a1a3c",
			"#a12a42",
			"#cf4440",
			"#f0713f",
			"#ff9f5a",
			"#ffd08a",
			"#fff0c8",
		],
		[
			"#14060f",
			"#2a0c1f",
			"#561530",
			"#992a35",
			"#e05a35",
			"#ff9d57",
			"#ffe0a0",
		],
	],
	java: [
		[
			"#5c2a10",
			"#7f3b10",
			"#ab5512",
			"#db7f1f",
			"#f7a842",
			"#ffd17c",
			"#fff1c6",
		],
		[
			"#120a05",
			"#25130a",
			"#4b240c",
			"#8a4511",
			"#cf7a1e",
			"#ffb347",
			"#ffe5a6",
		],
	],
	api: [
		[
			"#1a3442",
			"#244a5b",
			"#34687a",
			"#5d9196",
			"#a3b99a",
			"#ecd08c",
			"#fff2cc",
		],
		[
			"#070c12",
			"#0e1a24",
			"#1a303c",
			"#2f545e",
			"#6f8f83",
			"#d9bf83",
			"#ffeebb",
		],
	],
};
const skyOf = (section: string) => skies[section] ?? skies.platform!;

/**
 * The sky over a page's title. The shelf below it holds the section's pages,
 * with the open one pulled out.
 */
export function paintBand(
	canvas: HTMLCanvasElement,
	{ section, index, count }: { section: string; index: number; count: number },
) {
	const [light, dark] = skyOf(section);
	const place = count > 1 ? index / (count - 1) : 0;
	return ditherScene(canvas, {
		every: 110,
		cell: () => 4,
		palette: (isDark) => (isDark ? dark : light),
		field: ({ width, height, time, pointer }) =>
			sunlight({
				// To the right of the title, further along with every page.
				centerX: width * (0.7 + place * 0.2 + ((pointer?.x ?? 0.5) - 0.5) / 20),
				centerY: height * 0.74,
				disc: Math.min(width * 0.09, 17),
				reach: Math.min(width * 0.42, 90),
				strength: 0.85,
				height,
				// Risen already: a new page shouldn't start in the dark.
				time: time + 8000,
			}),
		sprites: (context, { width, height, dark: isDark }) => {
			const [wall, edge, other] = isDark
				? [dark[0]!, dark[2]!, dark[1]!]
				: [
						shade(light[0]!, 0.38),
						shade(light[0]!, 0.75),
						shade(light[0]!, 0.5),
					];
			const slots = Math.floor((width - 4) / 6);
			// With more pages than room, each book stands for a few of them.
			const open = count <= slots ? index : Math.floor((index / count) * slots);
			context.fillStyle = wall;
			context.fillRect(0, height - 2, width, 2);
			for (let i = 0, x = 2; i < slots; i++) {
				const wide = 4 + Math.floor(random(i + 31) * 3);
				const tall = 8 + Math.floor(random(i + 7) * 7);
				if (x + wide > width - 2) break;
				if (i < count) {
					const isOpen = i === open;
					const top = height - 2 - tall - (isOpen ? 4 : 0);
					context.fillStyle = isOpen ? "#fff6d6" : i % 3 === 1 ? other : wall;
					context.fillRect(x, top, wide, tall + (isOpen ? 4 : 0));
					context.fillStyle = isOpen ? "#f9661a" : edge;
					context.fillRect(x, top + 2, wide, 1);
					context.fillRect(x, height - 5, wide, 1);
				}
				x += wide + (random(i + 77) > 0.86 ? 2 : 0);
			}
		},
	});
}

/** `#rrggbb` darkened to a share of its brightness. */
function shade(hex: string, share: number) {
	const value = Number.parseInt(hex.slice(1), 16);
	const part = (shift: number) =>
		Math.round(((value >> shift) & 255) * share)
			.toString(16)
			.padStart(2, "0");
	return `#${part(16)}${part(8)}${part(0)}`;
}
