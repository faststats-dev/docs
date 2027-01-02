import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { ReactNode } from "react";
import { Provider, type ProviderProps } from "@/components/provider";
import { baseOptions } from "@/lib/layout.shared";

const links = [
	{ text: "Platform", url: "/platform" },
	{ text: "Web Analytics", url: "/web-analytics" },
	{ text: "Java", url: "/java" },
	{ text: "REST API", url: "/api" },
];

/** The layout of the pages outside the docs. */
export function Home({
	children,
	...provider
}: ProviderProps & { children?: ReactNode }) {
	const options = baseOptions();
	return (
		<Provider {...provider}>
			<HomeLayout
				{...options}
				nav={{ ...options.nav, transparentMode: "top" }}
				links={links}
				className="wide-page"
			>
				{children}
			</HomeLayout>
		</Provider>
	);
}
