import { existsSync, readFileSync, readdirSync } from "node:fs";
import { markdownToMdast } from "satteri";

const origin = "https://docs.faststats.dev";
const read = (file) => readFileSync("dist/" + file, "utf8");
const files = readdirSync("dist", { recursive: true }).filter((file) =>
	file.endsWith(".md"),
);
const index = read("llms.txt");
const full = read("llms-full.txt");
const indexed = new Set();
let operations = 0;
const errors = [];
function checkLinks(node, file) {
	if (["link", "image", "definition"].includes(node.type)) {
		const url = new URL(node.url, origin + "/" + file);
		if (url.origin !== origin) return;
		const target = decodeURIComponent(url.pathname.slice(1));
		if (!existsSync("dist/" + target))
			errors.push(file + ": missing " + target);
		if (file === "llms.txt" && target.endsWith(".md")) {
			if (!node.url.startsWith(origin + "/"))
				errors.push("Relative index URL: " + node.url);
			indexed.add(target);
		}
		if (url.hash && target.endsWith(".md")) {
			const html = target.slice(0, -3) + "/index.html";
			if (
				existsSync("dist/" + html) &&
				!read(html).includes(
					'id="' + decodeURIComponent(url.hash.slice(1)) + '"',
				)
			)
				errors.push(file + ": missing anchor " + node.url);
		}
	}
	node.children?.forEach((child) => checkLinks(child, file));
}
checkLinks(markdownToMdast(index), "llms.txt");
for (const file of files) {
	const text = read(file).trim();
	const check = (ok, message) => {
		if (!ok) errors.push(file + ": " + message);
	};
	check(indexed.has(file), "missing from llms.txt");
	check(full.includes(text), "missing or inconsistent in llms-full.txt");
	check(text.startsWith("# ") && text.includes("\n\n"), "empty page");
	const html = file.slice(0, -3) + "/index.html";
	check(
		read(html).includes('type="text/markdown" href="/' + file + '"'),
		"missing alternate link",
	);
	if (file.startsWith("api/")) {
		operations++;
		const json = text.match(/```json\n([\s\S]+?)\n```/);
		check(
			json &&
				text.includes("## Authentication") &&
				text.includes("## Responses"),
			"incomplete API reference",
		);
		if (!json) continue;
		const doc = JSON.parse(json[1]);
		for (const [path, methods] of Object.entries(doc.paths)) {
			for (const [method, op] of Object.entries(methods)) {
				check(
					text.includes(
						method.toUpperCase() + " " + doc.servers[0].url + path,
					) && Object.keys(op.responses).length,
					"invalid operation or responses",
				);
			}
		}
		for (const [, ref] of json[1].matchAll(/"\$ref":\s*"#\/([^"]+)"/g)) {
			check(
				ref.split("/").reduce((object, key) => object?.[key], doc) !==
					undefined,
				"missing reference " + ref,
			);
		}
	} else {
		checkLinks(markdownToMdast(text), file);
		check(
			!/<(?:DynamicCodeBlock|Callout|Tabs?|Cards?|\w+NodePreview)\b|\$\{(?:java8Version|version)\}|\bimport .* from "@\//.test(
				text,
			),
			"unrendered MDX",
		);
	}
}
if (!operations || !files.length) errors.push("Missing API or guide output");
if (!read("platform/retention.md").includes("| Cohort | Users | Week 0 |"))
	errors.push("Retention table lost its columns");
if (
	!/dev\.faststats\.metrics:bukkit:\d+\.\d+/.test(read("java.md")) ||
	!/dev\.faststats\.metrics\.j8:bukkit:\d+\.\d+/.test(read("java.md"))
)
	errors.push("Missing Java SDK release versions");
if (errors.length) {
	console.error(errors.join("\n"));
	process.exitCode = 1;
} else
	console.log(
		"Verified " +
			files.length +
			" Markdown pages including " +
			operations +
			" API operations.",
	);
