const pagefindScriptUrl = "/pagefind/pagefind-ui.js";
const pagefindStylesheetUrl = "/pagefind/pagefind-ui.css";

function loadPagefindAsset() {
	return new Promise((resolve, reject) => {
		const mount = document.getElementById("pagefind-search");
		if (!mount) {
			resolve(false);
			return;
		}

		if (window.PagefindUI) {
			resolve(true);
			return;
		}

		let script = document.querySelector(`script[src="${pagefindScriptUrl}"]`);
		if (!script) {
			script = document.createElement("script");
			script.src = pagefindScriptUrl;
			script.async = true;
			script.onload = () => resolve(Boolean(window.PagefindUI));
			script.onerror = () => reject(new Error("Pagefind UI failed to load."));
			document.head.appendChild(script);
		} else {
			script.addEventListener("load", () => resolve(Boolean(window.PagefindUI)), { once: true });
			script.addEventListener("error", () => reject(new Error("Pagefind UI failed to load.")), {
				once: true,
			});
		}
	});
}

function ensurePagefindStyles() {
	if (document.querySelector(`link[href="${pagefindStylesheetUrl}"]`)) return;

	const link = document.createElement("link");
	link.rel = "stylesheet";
	link.href = pagefindStylesheetUrl;
	document.head.appendChild(link);
}

async function initPagefindSearch() {
	const mount = document.getElementById("pagefind-search");
	if (!mount || mount.dataset.pagefindInitialized === "true") return;
	mount.dataset.pagefindInitialized = "true";

	try {
		ensurePagefindStyles();
		await loadPagefindAsset();
	} catch (error) {
		console.warn("Pagefind search is unavailable right now.", error);
		mount.innerHTML = '<p class="pagefind-unavailable">Search is currently unavailable.</p>';
		return;
	}

	if (!window.PagefindUI) {
		mount.innerHTML = '<p class="pagefind-unavailable">Search is currently unavailable.</p>';
		return;
	}

	const ui = new window.PagefindUI({
		element: "#pagefind-search",
		showImages: false,
		showSubResults: true,
		excerptLength: 20,
		translations: {
			placeholder: "Search articles…",
			clear_search: "Clear",
			load_more: "Load more results",
			search_label: "Search articles",
			filters_label: "Filters",
			zero_results: "No results found for [SEARCH_TERM]",
			many_results: "[COUNT] results for [SEARCH_TERM]",
			single_result: "1 result for [SEARCH_TERM]",
		},
	});

	mount.setAttribute("data-pagefind-ui-ready", "true");
	window.pagefindSearch = ui;
}

document.addEventListener("DOMContentLoaded", initPagefindSearch);

if (document.readyState !== "loading") {
	initPagefindSearch();
}
