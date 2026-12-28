import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { SectionHeading } from "@/components/home/headings";
import { PixelWindow } from "@/components/pixel/pixel-window";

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
			className="mx-auto grid w-full max-w-6xl items-center gap-x-16 gap-y-10 px-6 py-24 sm:py-36 lg:grid-cols-2"
		>
			<div>
				<SectionHeading id="agents-heading">
					Your agent can read too
				</SectionHeading>
				<p className="text-muted-foreground mt-5 max-w-[44ch] text-lg/7 text-pretty">
					Add <code className="text-foreground font-mono text-base">.md</code>{" "}
					to the address of any page to get it as Markdown, or start from the{" "}
					<a
						href="/llms.txt"
						className="text-foreground underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
					>
						index of all pages
					</a>
					.
				</p>
			</div>
			<PixelWindow className="min-w-0">
				<p className="p-6 font-mono text-base/7 wrap-anywhere sm:p-8">
					{prompt}
				</p>
				<button
					type="button"
					onClick={copy}
					className="flex min-h-12 w-full cursor-pointer items-center gap-2.5 border-t-2 border-(--ink) bg-[#f9661a] px-6 text-base font-medium text-[#1a0a05] transition-colors hover:bg-[#ff8f3c] focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-[#1a0a05] sm:px-8"
				>
					<Icon aria-hidden="true" className="size-4" />
					<span aria-live="polite">
						{copied ? "Copied" : "Copy this prompt"}
					</span>
				</button>
			</PixelWindow>
		</section>
	);
}
