import { metaLoader, pageLoader } from "@fumadocs/astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";
import { pageSchema } from "fumadocs-core/source/schema";

export const collections = {
	docs: defineCollection({
		loader: pageLoader(),
		schema: pageSchema.extend({
			/** A shorter name for the sidebar, where the section is already known. */
			navTitle: z.string().optional(),
		}),
	}),
	meta: defineCollection({ loader: metaLoader() }),
};
