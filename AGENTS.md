# FastStats documentation

This repository publishes Astro and Fumadocs pages at https://docs.faststats.dev.
Edit guides in `content/docs`. The build generates `dist`, including Markdown,
the API reference, the search index and both llms files.

## Write for a reader who opens one page

- Name the SDK or product area in titles that otherwise overlap. Use the
  description to explain the task and outcome.
- Start with prerequisites, including access restrictions and supported versions.
  Include imports and initialization in standalone examples. Label partial
  snippets and link to the setup page.
- Use placeholders for credentials. Keep REST API keys out of browser examples.
  Distinguish a browser site key from a Java project token and a REST API key.
- Show a success signal and a likely failure with a concrete next step. Describe
  important values and actions in text even when an image or video shows them.
- Use root-relative links without the Markdown suffix in MDX. Add new pages to
  the relevant meta.json when navigation is explicit. Preserve old public URLs
  in public/_redirects when moving pages.

## Keep the outputs consistent

- For API changes, check the operation in https://api.faststats.dev/openapi.json.
  The interactive reference and src/lib/api-markdown.ts use this schema. Fix
  incorrect contracts upstream. Keep examples consistent with the operation.
- Java 17 and Java 8 artifacts have separate release streams. Check both
  versions on the installation page. Use the Java 8 group only where supported.
- For new MDX components, check the plain text output in src/lib/guide-markdown.ts.
  Preserve labels, links, and runnable code. Avoid executing arbitrary MDX
  expressions to generate Markdown.
- Use Bun. Run `bun run build` with access to the OpenAPI and Maven endpoints.
  The build runs `bun run check:docs` against dist. Run `bun run typecheck`,
  `bun run lint`, and `bun run format:check` before committing.

## Review a release

Read the changed HTML and Markdown independently. Try these questions using
only the linked Markdown, then compare the answers to the SDK or API contract.

| Question                                           | Expected evidence                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| How do I list flags for a project?                 | The list operation includes the GET path, idOrSlug, API key header, success schema and errors.         |
| Can I reuse the latest Java 17 version for Java 8? | The installation guide shows separate Maven coordinates and independently resolved releases.           |
| Why is my plugin error missing?                    | The platform guide links to Java setup and explains project settings, initialization and verification. |
| What happens before browser flags load?            | The browser guide explains the local default and how to read a loaded value.                           |

If an answer repeatedly fails, record the question and its source page, improve
the canonical guide, and add a focused regression check when feasible.
