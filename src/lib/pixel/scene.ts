import { type Field, Picture } from "./picture";

export type Scene = {
	/** In pixels of the scene, each several CSS pixels large. */
	width: number;
	height: number;
	time: number;
	/** Whether the page is in its dark theme. */
	dark: boolean;
	/** The pointer over the scene from 0 to 1, or undefined without one. */
	pointer: { x: number; y: number } | undefined;
};

/** What a scene paints, in large pixels. */
export type Drawing = {
	palette: (dark: boolean) => readonly string[];
	/** The size of a pixel for a host of this size. */
	cell?: (width: number, height: number) => number;
	/** Milliseconds from one frame to the next. */
	every?: number;
	/** Works out where everything stands, whenever the size changes. */
	layout?: (scene: Scene) => void;
	/** The backdrop. Fractions are dithered between the colours around them. */
	field: (scene: Scene) => Field;
	/**
	 * How the backdrop changes. A `still` one only does with the size or the
	 * theme. Of a `slow` one, like a sky, each frame renews only some rows, and
	 * the others too once those look different.
	 */
	pace?: "still" | "slow";
	/** Draws on top of the backdrop. */
	sprites?: (picture: Picture, scene: Scene) => void;
};

/** Milliseconds from one frame to the next, and without motion. */
const FRAME = 45;
const REDUCED_FRAME = 400;
/** The timer ends this much early, as the screen's next frame comes later. */
const EARLY = 3;
/** On a slow device, how many times as long as a frame took until the next. */
const REST = 4;
/** Of a slow backdrop, each frame renews one row out of so many. */
const ROWS = 4;
/** The share of its pixels that may change before all the others do too. */
const CALM = 0.02;

type Painter = { due: number; every: number; paint: (now: number) => void };

const visible = new Set<Painter>();
let timer: ReturnType<typeof setTimeout> | undefined;
let request = 0;
/** How long a frame takes to paint, evened out. */
let cost = 0;
let reduced: MediaQueryList | undefined;

/**
 * Paints the visible scenes that are due at once, so the browser puts the page
 * together once for all of them. Between frames only a timer runs, which unlike
 * `requestAnimationFrame` lets the browser rest.
 */
function frame(now: number) {
	const began = performance.now();
	let next = Infinity;
	for (const painter of visible) {
		if (painter.due <= now + EARLY) {
			painter.due = now + (reduced?.matches ? REDUCED_FRAME : painter.every);
			try {
				painter.paint(now);
			} catch (error) {
				// Once is enough: it would fail again in every frame.
				visible.delete(painter);
				reportError(error);
				continue;
			}
		}
		next = Math.min(next, painter.due);
	}
	if (!visible.size) return;
	const ended = performance.now();
	cost += (ended - began - cost) * 0.2;
	timer = setTimeout(schedule, Math.max(next - ended, cost * REST) - EARLY);
}

function schedule() {
	clearTimeout(timer);
	cancelAnimationFrame(request);
	if (visible.size) request = requestAnimationFrame(frame);
}

/** Paints a scene for as long as it is visible. Returns a stop function. */
export function paintScene(canvas: HTMLCanvasElement, drawing: Drawing) {
	const context = canvas.getContext("2d");
	const host = canvas.parentElement;
	if (!context || !host) return () => {};
	reduced ??= matchMedia("(prefers-reduced-motion: reduce)");

	const scene: Scene = {
		width: 0,
		height: 0,
		time: 0,
		dark: false,
		pointer: undefined,
	};
	let mouse: { x: number; y: number } | undefined;
	let image: ImageData | undefined;
	let backdrop = new Picture(0, 0);
	let picture = backdrop;
	/** Whether the host may have another size than the canvas. */
	let stale = true;
	let resized = false;
	let began = 0;
	let turn = 0;

	const measure = () => {
		stale = false;
		const { clientWidth, clientHeight } = host;
		const cell =
			drawing.cell?.(clientWidth, clientHeight) ?? (clientWidth < 700 ? 3 : 4);
		const width = Math.ceil(clientWidth / cell);
		const height = Math.ceil(clientHeight / cell);
		if (!width || !height) {
			image = undefined;
			return;
		}
		canvas.style.width = `${width * cell}px`;
		canvas.style.height = `${height * cell}px`;
		if (image?.width === width && image.height === height) return;
		scene.width = width;
		scene.height = height;
		canvas.width = width;
		canvas.height = height;
		image = context.createImageData(width, height);
		picture = new Picture(width, height, new Uint32Array(image.data.buffer));
		backdrop = new Picture(width, height);
		resized = true;
	};

	const renew = (first: boolean) => {
		if (!first && drawing.pace === "still") return;
		const palette = drawing.palette(scene.dark);
		const field = drawing.field(scene);
		if (!first && drawing.pace === "slow") {
			turn = (turn + 1) % ROWS;
			const changed = backdrop.dither(palette, field, turn, ROWS);
			if (changed < (backdrop.pixels.length / ROWS) * CALM) return;
		}
		backdrop.dither(palette, field);
	};

	const paint = (now: number) => {
		if (stale) measure();
		if (!image) return;
		began ||= now;
		const dark = document.documentElement.classList.contains("dark");
		const first = resized || dark !== scene.dark;
		scene.dark = dark;
		// Without motion the scene holds still once it has settled.
		scene.time = reduced?.matches ? 8000 : now - began;
		scene.pointer = undefined;
		if (mouse) {
			const box = host.getBoundingClientRect();
			scene.pointer = {
				x: (mouse.x - box.left) / box.width,
				y: (mouse.y - box.top) / box.height,
			};
		}
		if (resized) drawing.layout?.(scene);
		resized = false;
		renew(first);
		picture.pixels.set(backdrop.pixels);
		drawing.sprites?.(picture, scene);
		context.putImageData(image, 0, 0);
	};

	const painter: Painter = { due: 0, every: drawing.every ?? FRAME, paint };
	// The scene lies behind the text and ignores the pointer, so its section listens.
	const area = host.closest("section") ?? host;
	const move = (event: PointerEvent) => {
		mouse = { x: event.clientX, y: event.clientY };
	};
	const leave = () => {
		mouse = undefined;
	};
	const sizes = new ResizeObserver(() => {
		stale = true;
		painter.due = 0;
		if (visible.has(painter)) schedule();
	});
	const sight = new IntersectionObserver((entries) => {
		if (entries.at(-1)?.isIntersecting) visible.add(painter);
		else visible.delete(painter);
		schedule();
	});
	sizes.observe(host);
	sight.observe(host);
	area.addEventListener("pointermove", move);
	area.addEventListener("pointerleave", leave);
	return () => {
		visible.delete(painter);
		schedule();
		sizes.disconnect();
		sight.disconnect();
		area.removeEventListener("pointermove", move);
		area.removeEventListener("pointerleave", leave);
	};
}
