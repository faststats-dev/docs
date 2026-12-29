import type { OpenAPIPageData } from "fumadocs-openapi/server";

// Collect only the component definitions this operation uses. Mark a reference
// before visiting its children so recursive schemas terminate.
export function componentsFor(
	value: unknown,
	components: Record<string, Record<string, unknown>>,
) {
	const result: Record<string, Record<string, unknown>> = {};
	function visit(node: unknown) {
		if (!node || typeof node !== "object") return;
		if (
			"$ref" in node &&
			typeof node.$ref === "string" &&
			node.$ref.startsWith("#/components/")
		) {
			const [, , group, name] = node.$ref.split("/");
			const bucket = (result[group] ??= {});
			if (Object.hasOwn(bucket, name)) return;
			const definition = components[group]?.[name];
			if (definition === undefined)
				throw new Error("Unresolved OpenAPI reference: " + node.$ref);
			bucket[name] = definition;
			visit(definition);
		}
		for (const child of Object.values(node)) visit(child);
	}
	visit(value);
	return result;
}

/**
 * The props of `<APIPage />`, with a document that only has the operations the
 * page shows. They are part of the page's HTML, and the whole API is over 1 MB.
 */
export function getOperationProps(data: OpenAPIPageData) {
	const props = data.getOpenAPIPageProps();
	const { bundled: doc } = data.getSchema();
	const paths: NonNullable<typeof doc.paths> = {};
	for (const { path, method } of props.operations ?? []) {
		const route = doc.paths?.[path];
		if (!route?.[method])
			throw new Error("Unknown operation: " + method + " " + path);
		paths[path] ??= {
			summary: route.summary,
			description: route.description,
			servers: route.servers,
			parameters: route.parameters,
		};
		paths[path][method] = route[method];
	}
	const components = componentsFor(
		paths,
		doc.components as Record<string, Record<string, unknown>>,
	);
	const bundled = {
		...doc,
		paths,
		components: {
			...components,
			securitySchemes: doc.components?.securitySchemes,
		},
	} as typeof doc;
	// Undefined fields would otherwise be serialized as such.
	return {
		...props,
		payload: {
			...props.payload,
			bundled: JSON.parse(JSON.stringify(bundled)) as typeof doc,
		},
	};
}
