import { cat } from "./pixel/city";
import { bolt } from "./pixel/dither";
import { spritePath, walkingCat } from "./pixel/sprites";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Someone typed "meow": a cat runs along the bottom of the window. */
function runCat() {
	if (calm()) return;
	const runner = document.createElement("div");
	runner.className = "stray-cat";
	runner.setAttribute("aria-hidden", "true");
	const frame = (rows: string[]) =>
		`<svg viewBox="0 0 10 7" fill="currentColor" shape-rendering="crispEdges"><path d="${spritePath(rows)}"/></svg>`;
	runner.innerHTML = frame(cat) + frame(walkingCat);
	document.body.append(runner);
	runner
		.animate(
			[
				{ transform: "translateX(-60px)" },
				{ transform: `translateX(${innerWidth + 20}px)` },
			],
			{ duration: 2200 + innerWidth * 1.6 },
		)
		.finished.finally(() => runner.remove());
}

/** Listens for the secret word and greets whoever opens the console. */
export function hideEasterEggs() {
	let typed = "";
	addEventListener("keydown", (event) => {
		const target = event.composedPath()[0];
		if (
			event.metaKey ||
			event.ctrlKey ||
			event.altKey ||
			(target instanceof HTMLElement &&
				(target.isContentEditable || target.matches("input, textarea, select")))
		) {
			return;
		}
		typed = (typed + event.key.toLowerCase()).slice(-4);
		if (typed === "meow") runCat();
	});

	console.log(
		`%c${bolt.map((row) => row.replaceAll("#", "██").replaceAll(".", "  ")).join("\n")}`,
		"color: #f9661a; line-height: 1; font-family: monospace",
	);
	console.log(
		"You read consoles, so you read docs. There is a cat on this site, and it knows its own name for things. Say hello in its language.",
	);
}
