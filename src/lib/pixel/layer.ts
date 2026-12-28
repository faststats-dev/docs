import { packed } from "./dither";

/** The part of a canvas context that single-colour rectangles need. */
export type Painter = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

let canvas: HTMLCanvasElement | undefined;
let image: ImageData | undefined;
let pixels = new Uint32Array(0);

/**
 * Collects many small rectangles in memory and puts them on `context` as one
 * picture, `top` pixels down. Each `fillRect` on a canvas costs far more than
 * the few pixels it fills, so this is for scenes with thousands of them. They
 * need whole coordinates and `#rrggbb` colours.
 */
export function onLayer(
	context: CanvasRenderingContext2D,
	{ width, height, top = 0 }: { width: number; height: number; top?: number },
	paint: (layer: Painter) => void,
) {
	canvas ??= document.createElement("canvas");
	const own = canvas.getContext("2d");
	if (!own) return;
	// Every scene shares it, so it only ever grows.
	if (!image || image.width < width || image.height < height) {
		canvas.width = Math.max(width, image?.width ?? 0);
		canvas.height = Math.max(height, image?.height ?? 0);
		image = own.createImageData(canvas.width, canvas.height);
		pixels = new Uint32Array(image.data.buffer);
	}
	const stride = image.width;
	pixels.fill(0, 0, stride * height);

	let style = "";
	let color = 0;
	paint({
		get fillStyle() {
			return style;
		},
		set fillStyle(next) {
			if (next === style) return;
			style = next as string;
			color = packed(style);
		},
		fillRect(x, y, wide, high) {
			const right = Math.min(width, x + wide);
			const bottom = Math.min(height, y - top + high);
			for (let row = Math.max(0, y - top); row < bottom; row++) {
				for (let column = Math.max(0, x); column < right; column++) {
					pixels[row * stride + column] = color;
				}
			}
		},
	});
	own.putImageData(image, 0, 0, 0, 0, width, height);
	context.drawImage(canvas, 0, 0, width, height, 0, top, width, height);
}
