export type Cover = { cover: string; band: string; text: string };
/** One colour for each section, in two shades to tell the books apart. */
const covers: Record<string, [Cover, Cover]> = {
	platform: [
		{ cover: "#cf3a04", band: "#ffbd6b", text: "#ffffff" },
		{ cover: "#b53203", band: "#ffbd6b", text: "#ffffff" },
	],
	"web-analytics": [
		{ cover: "#8d2f58", band: "#f0a3b4", text: "#ffffff" },
		{ cover: "#762449", band: "#f0a3b4", text: "#ffffff" },
	],
	java: [
		{ cover: "#f0b429", band: "#8a5312", text: "#3a1c08" },
		{ cover: "#e2a31b", band: "#8a5312", text: "#3a1c08" },
	],
	api: [
		{ cover: "#28616b", band: "#9fd0cb", text: "#ffffff" },
		{ cover: "#1f515b", band: "#9fd0cb", text: "#ffffff" },
	],
};

export const coverOf = (section: string, index: number) =>
	(covers[section] ?? covers.platform!)[index % 2]!;
