// @ts-check
import fumadocs from "@fumadocs/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
	// Fetch pages once their links are visible. Waiting for hover is too late for
	// a quick click, and touch screens have none.
	prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
	integrations: [
		fumadocs({
			components: "./src/mdx-components.tsx",
		}),
	],
	vite: {
		plugins: [tailwindcss()],
		// @fumadocs/astro opts out of prebundling; prebundling these too would load
		// a second copy of fumadocs-core in dev and break its React context.
		optimizeDeps: {
			exclude: ["fumadocs-core", "fumadocs-ui"],
			include: [
				"fumadocs-openapi/ui",
				"use-sync-external-store/shim",
				"use-sync-external-store/shim/with-selector",
			],
		},
	},
});
