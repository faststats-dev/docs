import { readFileSync } from "node:fs";
import type { APIRoute, GetStaticPaths } from "astro";
import { createElement } from "react";
import { ImageResponse } from "takumi-js/response";
import { OgTemplate } from "@/components/og/og-template";
import { type DocsPage, getPageSlug, source } from "@/lib/source";

/** Stills of the scene over each section's pages, see `paintBand`. */
const skies = new Map(
	["platform", "web-analytics", "java", "api"].map((section) => [
		section,
		`data:image/png;base64,${readFileSync(`src/assets/og/${section}.png`, "base64")}`,
	]),
);

/** Branded OG images at `/og/docs/<slug>/image.webp`. */
export const getStaticPaths = (() =>
	source.getPages().map((page) => ({
		params: { slug: getPageSlug(page, "image.webp") },
		props: { page },
	}))) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: DocsPage }> = ({ props: { page } }) =>
	new ImageResponse(
		createElement(OgTemplate, {
			title: page.data.title ?? "API",
			description: page.data.description ?? "",
			sky: skies.get(page.slugs[0] ?? "") ?? skies.get("platform")!,
		}),
		{ width: 1200, height: 630, format: "webp" },
	);
