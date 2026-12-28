import { drawMist } from "../city";
import { ditherScene } from "../dither";

/** Dissolves the shelf into the page below it. */
export function paintMist(canvas: HTMLCanvasElement) {
	return ditherScene(canvas, {
		every: 90,
		still: true,
		palette: (dark) => [dark ? "#0f0709" : "#451206"],
		field: () => () => 0,
		sprites: (context, scene) =>
			drawMist(context, scene, scene.dark ? "#0d0d0d" : "#ffffff"),
	});
}
