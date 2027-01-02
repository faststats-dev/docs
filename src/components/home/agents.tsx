import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "@/components/home/headings";

const prompt =
	"Read https://docs.faststats.dev/llms.txt and follow its links before you write code that uses FastStats.";

/** Points coding agents to the Markdown of the docs. */
export function Agents() {
	const [copied, setCopied] = useState(false);
	const copy = async () => {
		await navigator.clipboard.writeText(prompt);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};
	const Icon = copied ? Check : Copy;
	return (
		<section
			aria-labelledby="agents-heading"
			className="mx-auto w-full max-w-6xl px-6 py-24 sm:py-32"
		>
			<SectionHeading id="agents-heading">Using a coding agent?</SectionHeading>
			<p className="text-muted-foreground mt-3 max-w-[64ch] text-lg/7 text-pretty">
				Paste this into your agent, so it reads the docs before it writes code.
			</p>
			<div className="border-foreground/25 mt-8 flex border max-lg:flex-col lg:items-center">
				<p className="flex-1 p-5 font-mono text-[0.9375rem]/6 text-balance wrap-anywhere">
					{prompt}
				</p>
				<button
					type="button"
					onClick={copy}
					className="bg-primary text-primary-foreground focus-visible:outline-primary m-2 flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2.5 px-6 text-base font-medium transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 max-lg:mt-0"
				>
					<Icon aria-hidden="true" className="size-4" />
					<span aria-live="polite" className="lg:min-w-[6.5rem]">
						{copied ? "Copied" : "Copy prompt"}
					</span>
				</button>
			</div>
			<p className="text-muted-foreground mt-4 text-base/6 text-pretty">
				Every page is also Markdown: add{" "}
				<code className="text-foreground font-mono text-[0.9375rem]">.md</code>{" "}
				to its address, or start from the{" "}
				<a
					href="/llms.txt"
					className="text-foreground underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
				>
					index of all pages
				</a>
				.
			</p>
		</section>
	);
}
