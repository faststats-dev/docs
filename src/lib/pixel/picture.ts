import { random } from "./random";

// The order in which squares of an 8 by 8 block turn to the next colour.
const ORDER = [
	0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
	14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
	51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
	61, 29, 53, 21,
].map((value) => (value + 0.5) / 64);

const known = new Map<string, number>();

/** `#rrggbb` as a pixel of an image. */
function packed(hex: string) {
	let color = known.get(hex);
	if (color === undefined) {
		const value = Number.parseInt(hex.slice(1), 16);
		color =
			((255 << 24) |
				((value & 255) << 16) |
				(value & 0xff00) |
				(value >> 16)) >>>
			0;
		known.set(hex, color);
	}
	return color;
}

/** A place in the palette for each pixel. */
export type Field = (x: number, y: number) => number;

/**
 * Pixels in memory to draw on. Each call on a canvas costs far more than the
 * few pixels it fills, so scenes draw here and reach the canvas as one image.
 * Colours are `#rrggbb`.
 */
export class Picture {
	/** How much of what is drawn covers what is below it, from 0 to 1. */
	alpha = 1;

	constructor(
		readonly width: number,
		readonly height: number,
		readonly pixels = new Uint32Array(width * height),
	) {}

	rect(x: number, y: number, width: number, height: number, color: string) {
		const { pixels, alpha, width: stride } = this;
		const value = packed(color);
		const left = Math.max(0, Math.round(x));
		const right = Math.min(stride, Math.round(x + width));
		const bottom = Math.min(this.height, Math.round(y + height));
		for (let row = Math.max(0, Math.round(y)); row < bottom; row++) {
			const end = row * stride + right;
			for (let at = row * stride + left; at < end; at++) {
				pixels[at] = alpha === 1 ? value : blend(pixels[at]!, value, alpha);
			}
		}
	}

	/** Draws rows of `#` as pixels. */
	sprite(rows: readonly string[], x: number, y: number, color: string) {
		for (const [j, row] of rows.entries()) {
			for (let i = 0; i < row.length; i++) {
				if (row[i] === "#") this.rect(x + i, y + j, 1, 1, color);
			}
		}
	}

	/**
	 * Fills every `step`th row from `first` down. Fractions of a place in the
	 * palette are dithered between the two colours around it. Returns how many
	 * pixels have another colour now.
	 */
	dither(palette: readonly string[], field: Field, first = 0, step = 1) {
		const { width, height, pixels } = this;
		const colors = Uint32Array.from(palette, packed);
		const last = colors.length - 1;
		let changed = 0;
		for (let y = first; y < height; y += step) {
			const line = (y & 7) * 8;
			let at = y * width;
			for (let x = 0; x < width; x++, at++) {
				const value = Math.min(last, Math.max(0, field(x, y)));
				// The same as `Math.floor` here, but it stays a small integer.
				const place = value | 0;
				const color =
					colors[value - place > ORDER[line + (x & 7)]! ? place + 1 : place]!;
				if (color !== pixels[at]) {
					pixels[at] = color;
					changed++;
				}
			}
		}
		return changed;
	}

	/**
	 * Lets the bottom dissolve into the page below it: into its colour, or
	 * without one into whatever is behind the canvas.
	 */
	mist(time: number, color?: string) {
		const { width, height, pixels } = this;
		const deep = Math.round(Math.min(34, height * 0.2));
		const top = height - deep;
		const value = color ? packed(color) : 0;
		for (let x = 0; x < width; x++) {
			const swell =
				Math.sin(x * 0.043 + time * 0.00016) * 0.13 +
				Math.sin(x * 0.117 - time * 0.00023) * 0.08 +
				(random(Math.floor(x / 3) + 600) - 0.5) * 0.12;
			for (let y = 0; y < deep; y++) {
				const row = top + y;
				const share = (y / deep) * 1.35 - 0.12 + swell;
				if (share > ORDER[(row & 7) * 8 + (x & 7)]!) {
					pixels[row * width + x] = value;
				}
			}
		}
	}
}

/** `over` on an opaque pixel. */
function blend(under: number, over: number, share: number) {
	let mixed = 255 << 24;
	for (let shift = 0; shift < 24; shift += 8) {
		const from = (under >> shift) & 255;
		const to = (over >> shift) & 255;
		mixed |= Math.round(from + (to - from) * share) << shift;
	}
	return mixed;
}

/** The colour between two others, `share` of the way from the first. */
export function mix(from: string, to: string, share: number) {
	const color = blend(packed(from), packed(to), share);
	// Pixels keep their colours in the opposite order.
	const value =
		((color & 255) << 16) | (color & 0xff00) | ((color >> 16) & 255);
	return `#${value.toString(16).padStart(6, "0")}`;
}
