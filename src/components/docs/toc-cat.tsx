import { useEffect, useRef, useState } from "react";
import { Sprite } from "@/components/pixel/sprite";
import { cat } from "@/lib/pixel/city";
import { fish, meow, sleepingCat, walkingCat } from "@/lib/pixel/sprites";

/** How long the reader may stay in one place before the cat falls asleep. */
const PATIENCE = 20_000;

type Mood = "standing" | "walking" | "asleep";
const rows = { standing: cat, walking: walkingCat, asleep: sleepingCat };

/** Reading progress: a cat walks to its fish as the page scrolls by. */
export function TocCat() {
	const rail = useRef<HTMLDivElement>(null);
	const [mood, setMood] = useState<Mood>("standing");
	const [back, setBack] = useState(false);
	const [eaten, setEaten] = useState(false);
	const [touched, setTouched] = useState(0);

	useEffect(() => {
		let last = scrollY;
		let steps = 0;
		let rest: ReturnType<typeof setTimeout> | undefined;
		let sleep: ReturnType<typeof setTimeout> | undefined;
		const settle = () => {
			clearTimeout(rest);
			clearTimeout(sleep);
			rest = setTimeout(() => setMood("standing"), 140);
			sleep = setTimeout(() => setMood("asleep"), PATIENCE);
		};
		const place = () => {
			const room = document.documentElement.scrollHeight - innerHeight;
			const share = room > 0 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
			rail.current?.style.setProperty("--read", share.toFixed(3));
			if (share > 0.985) setEaten(true);
		};
		const scroll = () => {
			if (scrollY === last) return;
			setBack(scrollY < last);
			last = scrollY;
			setMood(Math.floor(steps++ / 3) % 2 ? "standing" : "walking");
			place();
			settle();
		};
		place();
		settle();
		addEventListener("scroll", scroll, { passive: true });
		addEventListener("resize", place);
		return () => {
			clearTimeout(rest);
			clearTimeout(sleep);
			removeEventListener("scroll", scroll);
			removeEventListener("resize", place);
		};
	}, []);

	return (
		<div ref={rail} aria-hidden="true" className="toc-rail">
			<button
				type="button"
				tabIndex={-1}
				onClick={() => {
					setTouched((count) => count + 1);
					setMood("standing");
				}}
				className="toc-cat"
			>
				<Sprite
					rows={rows[mood]}
					size={2}
					// It is drawn facing left.
					className={back ? undefined : "-scale-x-100"}
				/>
				{mood === "asleep" && <span className="toc-cat-sleep">z</span>}
				{touched > 0 && (
					<span key={touched} className="cat-word">
						{meow(touched - 1)}
					</span>
				)}
			</button>
			{!eaten && (
				<span className="text-primary absolute right-0 bottom-1">
					<Sprite rows={fish} size={2} />
				</span>
			)}
		</div>
	);
}
