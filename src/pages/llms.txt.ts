import type { APIRoute } from "astro";
import { docsLlms } from "@/lib/source";

export const GET: APIRoute = () =>
	new Response(
		docsLlms
			.index()
			.replace(
				/^# Documentation/,
				"# FastStats documentation\n\n> Guides for the FastStats dashboard, Java SDK, web analytics and REST API. Each link opens Markdown. For all pages in one file, use [the full reference](https://docs.faststats.dev/llms-full.txt).",
			),
		{ headers: { "Content-Type": "text/plain; charset=utf-8" } },
	);
