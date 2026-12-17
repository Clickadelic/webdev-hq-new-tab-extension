export type ImageSelection =
	| { type: "season"; value: "current" | "spring" | "summer" | "autumn" | "winter" }
	| { type: "collection"; value: string }
	| { type: "custom"; value: string };

export type NamedCollection = { key: string; id: string };

export const defaultImageSelection: ImageSelection = { type: "season", value: "current" };

export function isImageSelection(value: unknown): value is ImageSelection {
	if (!value || typeof value !== "object" || !("type" in value) || !("value" in value) || typeof value.value !== "string") return false;
	if (value.type === "season") return ["current", "spring", "summer", "autumn", "winter"].includes(value.value);
	return (value.type === "collection" || value.type === "custom") && value.value.length > 0;
}

export function parseCollectionIds(input: string): string[] {
	return [...new Set(input.split(",").map(id => id.trim()).filter(Boolean))];
}

export function imageRequestPath(selection: ImageSelection): string {
	if (selection.type === "season") {
		return selection.value === "current"
			? "seasonal"
			: `seasonal?${new URLSearchParams({ season: selection.value })}`;
	}

	return `general?${new URLSearchParams({ collections: selection.value })}`;
}
