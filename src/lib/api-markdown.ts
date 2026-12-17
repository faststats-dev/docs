import type { OpenAPIPageData } from "fumadocs-openapi/server";

// Collect only the component definitions this operation uses. Mark a reference
// before visiting its children so recursive schemas terminate.
function componentsFor(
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

export function apiMarkdown(data: OpenAPIPageData) {
	const { bundled: doc, id } = data.getSchema();
	const { operations } = data.getOpenAPIPageProps();
	if (!operations?.length)
		throw new Error("Missing operation for " + data.title);
	return operations
		.map(({ method, path }) => {
			const route = doc.paths?.[path];
			const op = route?.[method];
			if (!op) throw new Error("Unknown operation: " + method + " " + path);
			const server =
				(op.servers ?? route?.servers ?? doc.servers)?.[0]?.url ?? "";
			const security = op.security ?? doc.security ?? [];
			const schemes = Object.fromEntries(
				security
					.flatMap((option) => Object.keys(option))
					.map((name) => [name, doc.components?.securitySchemes?.[name]]),
			);
			const parameters = [
				...(route?.parameters ?? []),
				...(op.parameters ?? []),
			];
			const operation = { ...op, parameters, security };
			const components = componentsFor(
				operation,
				doc.components as Record<string, Record<string, unknown>>,
			);
			function describeScheme(name: string) {
				const scheme = schemes[name];
				if (!scheme || !("type" in scheme) || scheme.type !== "apiKey")
					return name;
				return scheme.description || `${scheme.in} parameter: ${scheme.name}`;
			}
			const auth = security.map(
				(option) =>
					Object.keys(option).map(describeScheme).join(" and ") ||
					"No authentication required",
			);
			const inputs = parameters.map((param) => {
				if ("$ref" in param) return "- " + param.$ref;
				const required = param.required ? "required" : "optional";
				const description = param.description ? ` — ${param.description}` : "";
				return `- \`${param.name}\` (${param.in}, ${required})${description}`;
			});
			const responses = Object.entries(op.responses ?? {}).map(
				([code, response]) =>
					`- ${code} — ${"$ref" in response ? response.$ref : response.description}`,
			);
			const spec = {
				openapi: doc.openapi,
				info: doc.info,
				servers: [{ url: server }],
				paths: { [path]: { [method]: operation } },
				components: { ...components, securitySchemes: schemes },
			};
			return [
				`## ${method.toUpperCase()} ${server}${path}`,
				op.description ?? op.summary,
				"## Authentication",
				auth.join(" or ") ||
					"No authentication required by the OpenAPI specification.",
				"## Parameters",
				inputs.join("\n") || "No path, query, header or cookie parameters.",
				op.requestBody &&
					"See the requestBody content types and schema in the operation definition below.",
				"## Responses",
				responses.join("\n"),
				"## OpenAPI operation",
				`From the [FastStats OpenAPI specification](${id}).`,
				"```json\n" + JSON.stringify(spec, null, 2) + "\n```",
			]
				.filter(Boolean)
				.join("\n\n");
		})
		.join("\n\n");
}
