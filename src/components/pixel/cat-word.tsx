import { meow } from "@/lib/pixel/sprites";

/** What a cat says after it was touched for the `count`th time. */
export function CatWord({ count }: { count: number }) {
	if (count === 0) return null;
	return (
		// The key starts the animation again.
		<span key={count} className="cat-word">
			{meow(count - 1)}
		</span>
	);
}
