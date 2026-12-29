import { HomeLayout } from "fumadocs-ui/layouts/home";
import { Provider, type ProviderProps } from "@/components/provider";
import { baseOptions } from "@/lib/layout.shared";

const links = [
	{ text: "Platform", url: "/platform" },
	{ text: "Web Analytics", url: "/web-analytics" },
	{ text: "Java", url: "/java" },
	{ text: "REST API", url: "/api" },
];

/** The layout of pages that open on a scene, which runs on behind the navbar. */
export function Home({
	children,
	night,
	...provider
}: ProviderProps & {
	/** The scene is dark in both themes. */
	night?: boolean;
}) {
	const options = baseOptions();
	return (
		<Provider {...provider}>
			<HomeLayout
				{...options}
				nav={{ ...options.nav, transparentMode: "top" }}
				links={links}
				className="sky-page"
				data-night={night || undefined}
			>
				{children}
			</HomeLayout>
		</Provider>
	);
}
