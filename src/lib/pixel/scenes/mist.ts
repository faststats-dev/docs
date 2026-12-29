import { drawMist } from "../city";
import { paintScene } from "../scene";

/** Dissolves the shelf into the page below it. */
export function paintMist(canvas: HTMLCanvasElement) {
	return paintScene(canvas, {
		every: 90,
		pace: "still",
		palette: (dark) => [dark ? "#0f0709" : "#451206"],
		field: () => () => 0,
		sprites: drawMist,
	});
}
