export const dateFormats = ["default", "us-short", "us-long", "eu-short", "eu-long"] as const;
export type DateFormat = (typeof dateFormats)[number];

export function isDateFormat(value: unknown): value is DateFormat {
	return typeof value === "string" && dateFormats.some(format => format === value);
}

export function nextDateFormat(format: DateFormat): DateFormat {
	const nextIndex = (dateFormats.indexOf(format) + 1) % dateFormats.length;
	return dateFormats[nextIndex] ?? "default";
}

export function formatDate(date: Date, format: DateFormat, locale: string): string {
	switch (format) {
		case "us-short":
			return date.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });
		case "us-long":
			return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
		case "eu-short":
			return date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
		case "eu-long":
			return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
		case "default":
			return date.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
	}
}
