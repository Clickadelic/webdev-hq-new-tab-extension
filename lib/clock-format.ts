export type ClockFormat = "default" | "12" | "24";

export function isClockFormat(value: unknown): value is ClockFormat {
	return value === "default" || value === "12" || value === "24";
}

export function formatClock(date: Date, locale: string, format: ClockFormat): string {
	const options: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
	if (format !== "default") options.hourCycle = format === "12" ? "h12" : "h23";
	const formatter = new Intl.DateTimeFormat(locale, options);
	const time = formatter.format(date);
	return new Intl.Locale(locale).language === "de" && !formatter.resolvedOptions().hour12
		? `${time} Uhr`
		: time;
}

export function nextClockFormat(format: ClockFormat, locale: string): ClockFormat {
	if (format !== "default") return format === "12" ? "24" : "12";
	return new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ? "24" : "12";
}
