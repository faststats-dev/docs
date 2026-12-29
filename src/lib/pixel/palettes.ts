const colors = (list: string) => list.split(" ");

// The sky from its darkest colour to the sun, by theme.
export const day = colors(
	"#cf3a04 #e5480a #f9661a #ff8f3c #ffbd6b #ffe2a3 #fff6d6",
);
export const dawn = colors(
	"#0a0910 #170e18 #33121a #6e2110 #c84309 #ff8a35 #ffe0a0",
);

/** The skies over the pages of each section. */
export const skies: Record<string, { light: string[]; dark: string[] }> = {
	platform: { light: day, dark: dawn },
	"web-analytics": {
		light: colors("#7a1a3c #a12a42 #cf4440 #f0713f #ff9f5a #ffd08a #fff0c8"),
		dark: colors("#14060f #2a0c1f #561530 #992a35 #e05a35 #ff9d57 #ffe0a0"),
	},
	java: {
		light: colors("#5c2a10 #7f3b10 #ab5512 #db7f1f #f7a842 #ffd17c #fff1c6"),
		dark: colors("#120a05 #25130a #4b240c #8a4511 #cf7a1e #ffb347 #ffe5a6"),
	},
	api: {
		light: colors("#1a3442 #244a5b #34687a #5d9196 #a3b99a #ecd08c #fff2cc"),
		dark: colors("#070c12 #0e1a24 #1a303c #2f545e #6f8f83 #d9bf83 #ffeebb"),
	},
};
