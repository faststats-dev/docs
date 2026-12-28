/** Repeatable pseudo-random number from 0 to 1, so a layout never jumps. */
export function random(seed: number) {
	const value = Math.sin(seed * 12.9898) * 43758.5453;
	return value - Math.floor(value);
}
