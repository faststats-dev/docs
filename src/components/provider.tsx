import { navigate } from "astro:transitions/client";
import { RootProvider } from "fumadocs-ui/provider/astro";
import {
	type ComponentProps,
	lazy,
	type ReactNode,
	useEffect,
	useState,
} from "react";

const SearchDialog = lazy(() => import("@/components/search"));

const searchTriggers = "[data-search], [data-search-full]";

/**
 * The dialog fetches an index of every page as soon as it mounts, so it waits
 * until someone opens search or is about to.
 */
function SearchOnDemand(props: ComponentProps<typeof SearchDialog>) {
	const [wanted, setWanted] = useState(false);
	useEffect(() => {
		if (wanted) return;
		const listen = ({ target }: Event) => {
			if (target instanceof Element && target.closest(searchTriggers))
				setWanted(true);
		};
		const types = ["pointerover", "focusin"];
		for (const type of types) document.addEventListener(type, listen);
		return () => {
			for (const type of types) document.removeEventListener(type, listen);
		};
	}, [wanted]);
	if (props.open && !wanted) setWanted(true);
	return wanted || props.open ? <SearchDialog {...props} /> : null;
}

export interface ProviderProps {
	/** `Astro.url.pathname` */
	pathname: string;
	/** `Astro.params` */
	params: Record<string, string | undefined>;
	children?: ReactNode;
}

/** Providers of the layout islands: theme, search and Astro navigation. */
export function Provider({ pathname, params, children }: ProviderProps) {
	return (
		<RootProvider
			pathname={pathname}
			params={params}
			navigate={navigate}
			search={{ SearchDialog: SearchOnDemand }}
		>
			{children}
		</RootProvider>
	);
}

/**
 * Providers of content islands (MDX and API pages). They are React trees of
 * their own, so theme and search stay with the layout island.
 */
export function ContentProvider({ pathname, params, children }: ProviderProps) {
	return (
		<RootProvider
			pathname={pathname}
			params={params}
			navigate={navigate}
			theme={{ enabled: false }}
			search={{ enabled: false }}
		>
			{children}
		</RootProvider>
	);
}
