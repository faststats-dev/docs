/**
 * Switches between light and dark from anywhere. The theme provider lives in an
 * island and follows `localStorage`, but only hears about other tabs' changes.
 */
export function toggleTheme() {
	const theme = document.documentElement.classList.contains("dark")
		? "light"
		: "dark";
	try {
		localStorage.setItem("theme", theme);
	} catch {
		// Without storage the event below is enough for this page.
	}
	dispatchEvent(new StorageEvent("storage", { key: "theme", newValue: theme }));
}
