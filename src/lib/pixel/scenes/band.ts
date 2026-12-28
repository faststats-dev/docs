import { ditherScene } from "../dither";
import { skies } from "../palettes";
import { random } from "../random";
import { sunlight } from "../sun";

/**
 * The sky over a page's title. The shelf below it holds the section's pages,
 * with the open one pulled out.
 */
export function paintBand(
	canvas: HTMLCanvasElement,
	{ section, index, count }: { section: string; index: number; count: number },
) {
	const { light, dark } = skies[section] ?? skies.platform!;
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
	const part = (shift: number) => Math.round(((value >> shift) & 255) * share);
	return `rgb(${part(16)} ${part(8)} ${part(0)})`;
}
