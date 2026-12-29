/** How far the sun has moved since a scene began, from 0 to 1, slowing down. */
export const progress = (time: number) =>
	1 - (1 - Math.min(1, time / 4200)) ** 3;

/**
 * Sixteen slowly turning rays, from -1 to 1. This is `Math.sin(angle * 16 +
 * turn)`, but squaring a point on the unit circle four times multiplies its
 * angle by sixteen without `Math.atan2` or a sine for every pixel.
 */
export function rays(time: number) {
	const turnX = Math.cos(time * 0.00025);
	const turnY = Math.sin(time * 0.00025);
	return (dx: number, dy: number, distance: number) => {
		let x = dx / distance;
		let y = dy / distance;
		for (let i = 0; i < 4; i++) {
			const double = 2 * x * y;
			x = x * x - y * y;
			y = double;
		}
		return y * turnX + x * turnY;
	};
}

/**
 * The field of a low sun: a disc, a glow around it with slowly turning rays,
 * and a sky that brightens towards the ground. Every pixel of a hero goes
 * through it on every frame, so it avoids `**` and `Math.hypot`, which are
 * several times slower, and skips the rays where the glow doesn't reach.
 */
export function sunlight({
	centerX,
	centerY,
	disc,
	reach,
	height,
	time,
	strength = 1,
}: {
	centerX: number;
	centerY: number;
	/** The radius of the disc, and how far the glow goes beyond it. */
	disc: number;
	reach: number;
	height: number;
	time: number;
	/** How strong the glow is, from 0 to 1. */
	strength?: number;
}) {
	const ray = rays(time);
	return (x: number, y: number) => {
		const dx = x - centerX;
		const dy = (y - centerY) * 1.12;
		const distance = Math.sqrt(dx * dx + dy * dy);
		if (distance < disc) return 6;
		const base = (y / height) * 0.9;
		const glow = 1 - (distance - disc) / reach;
		if (glow <= 0) return base;
		return (
			base +
			glow * glow * Math.sqrt(glow) * 4.7 * strength +
			ray(dx, dy, distance) * glow * 0.11
		);
	};
}
