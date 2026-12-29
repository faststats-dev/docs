export const cat = [
	"#.#.......",
	"###......#",
	"###......#",
	"##########",
	".########.",
	".########.",
	".#.#..#.#.",
];

export const walkingCat = [...cat.slice(0, 6), "..##..##.."];

export const sleepingCat = [
	"..........",
	"..........",
	"#.#..###..",
	"#########.",
	"##########",
	"##########",
	".########.",
];

export const fish = [
	"#..###..",
	"##.####.",
	"########",
	"##.####.",
	"#..###..",
];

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

/** An SVG path with a square for each `#`. */
export function spritePath(rows: string[]) {
	let path = "";
	rows.forEach((row, y) => {
		for (const { index, 0: run } of row.matchAll(/#+/g)) {
			path += `M${index} ${y}h${run.length}v1h-${run.length}z`;
		}
	});
	return path;
}

const words = [
	"meow",
	"purr",
	"No bugs here",
	"That tickles",
	"Read page 7",
	"zzz… what?",
];

/** What the cat says when it is touched for the `count`th time. */
export const meow = (count: number) => words[count % words.length]!;
