// The order in which squares of an 8 by 8 block turn to the next colour.
export const ORDER = [
	0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
	14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
	51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
	61, 29, 53, 21,
].map((value) => (value + 0.5) / 64);

export type Scene = {
	width: number;
	height: number;
	time: number;
	/** Whether the page is in its dark theme. */
	dark: boolean;
	/** The pointer over the scene from 0 to 1, or undefined without one. */
	pointer: { x: number; y: number } | undefined;
};

/** `#rrggbb` as a pixel of an image. */
export const packed = (hex: string) => {
	const value = Number.parseInt(hex.slice(1), 16);
	return (255 << 24) | ((value & 255) << 16) | (value & 0xff00) | (value >> 16);
};

/**
 * Paints a scene in large pixels. `field` gives a place in the palette for
 * each pixel, and fractions are dithered between the two colours around it.
 * `sprites` then draws on top. The field is worked out again for every frame,
 * except in the rows that `still` leaves out. The canvas needs `text-black
 * dark:text-white`, which is how it knows the theme. Returns a stop function.
 */
export function ditherScene(
	canvas: HTMLCanvasElement,
	options: {
		palette: (dark: boolean) => string[];
		field: (scene: Scene) => (x: number, y: number) => number;
		/** How many rows from the top only change with the size or the theme. */
		still?: (scene: Scene) => number;
		sprites?: (context: CanvasRenderingContext2D, scene: Scene) => void;
		/** The size of a pixel for a scene of this size. */
		cell?: (width: number, height: number) => number;
		/** Milliseconds between two frames. */
		every?: number;
	},
) {
	const context = canvas.getContext("2d");
	const host = canvas.parentElement;
	if (!context || !host) return () => {};
	// The scene lies behind the text and ignores the pointer, so its section listens.
	const area = host.closest("section") ?? host;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	let pointer: Scene["pointer"];
	let image: ImageData | undefined;
	let pixels = new Uint32Array(0);
	/** The theme `pixels` were painted in, or undefined before they are. */
	let painted: boolean | undefined;
	let visible = false;
	let request = 0;
	let drawn = 0;
	let began = 0;

	const draw = (now: number) => {
		if (!visible) return;
		request = requestAnimationFrame(draw);
		if (now - drawn < (reduced.matches ? 400 : (options.every ?? 45))) return;
		drawn = now;
		began ||= now;
		const cell =
			options.cell?.(host.clientWidth, host.clientHeight) ??
			(host.clientWidth < 700 ? 3 : 4);
		const width = Math.ceil(host.clientWidth / cell);
		const height = Math.ceil(host.clientHeight / cell);
		if (!image || image.width !== width || image.height !== height) {
			canvas.width = width;
			canvas.height = height;
			canvas.style.width = `${width * cell}px`;
			canvas.style.height = `${height * cell}px`;
			image = context.createImageData(width, height);
			pixels = new Uint32Array(image.data.buffer);
			painted = undefined;
		}
		const dark = getComputedStyle(canvas).color === "rgb(255, 255, 255)";
		const scene: Scene = {
			width,
			height,
			// Without motion the scene holds still once it has settled.
			time: reduced.matches ? 8000 : now - began,
			dark,
			pointer,
		};
		const colors = Int32Array.from(options.palette(dark), packed);
		const field = options.field(scene);
		const last = colors.length - 1;
		// Sprites go on the canvas only, so still rows are kept in `pixels`.
		const top = painted === dark ? (options.still?.(scene) ?? 0) : 0;
		painted = dark;
		for (let y = top, at = top * width; y < height; y++) {
			for (let x = 0; x < width; x++, at++) {
				const value = Math.min(last, Math.max(0, field(x, y)));
				// The same as `Math.floor` here, but it stays a small integer.
				const step = value | 0;
				const order = ORDER[(y & 7) * 8 + (x & 7)]!;
				pixels[at] = colors[value - step > order ? step + 1 : step]!;
			}
		}
		context.putImageData(image, 0, 0);
		options.sprites?.(context, scene);
	};

	const move = (event: PointerEvent) => {
		const box = host.getBoundingClientRect();
		pointer = {
			x: (event.clientX - box.left) / box.width,
			y: (event.clientY - box.top) / box.height,
		};
	};
	const leave = () => {
		pointer = undefined;
	};
	const observer = new IntersectionObserver(([entry]) => {
		const next = !!entry?.isIntersecting;
		if (next === visible) return;
		visible = next;
		if (visible) request = requestAnimationFrame(draw);
	});
	observer.observe(host);
	area.addEventListener("pointermove", move);
	area.addEventListener("pointerleave", leave);
	return () => {
		visible = false;
		cancelAnimationFrame(request);
		observer.disconnect();
		area.removeEventListener("pointermove", move);
		area.removeEventListener("pointerleave", leave);
	};
}

/** Draws rows of `#` as pixels. */
export function sprite(
	context: CanvasRenderingContext2D,
	rows: string[],
	x: number,
	y: number,
	color: string,
	size = 1,
) {
	context.fillStyle = color;
	rows.forEach((row, j) => {
		for (let i = 0; i < row.length; i++) {
			if (row[i] === "#") {
				context.fillRect(x + i * size, y + j * size, size, size);
			}
		}
	});
}

/** Keeps colours flat, with dithering only where one turns into the next. */
export const flat = (value: number) => {
	const step = Math.floor(value);
	return step + Math.min(1, Math.max(0, (value - step - 0.5) * 3.2 + 0.5));
};

/** The brand's bolt, traced from the logo. */
export const bolt = [
	".#####...",
	".#####...",
	"#####....",
	"#####....",
	"#########",
	"#########",
	"########.",
	"....###..",
	"....###..",
	"...###...",
	"...##....",
	"...#.....",
];
