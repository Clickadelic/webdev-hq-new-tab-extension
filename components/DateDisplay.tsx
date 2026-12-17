import { formatDate, isDateFormat, nextDateFormat } from "@/lib/date-formats";
import { useStoredFormat } from "@/hooks/use-stored-format";
import { cn } from "@/lib/utils";

interface DateDisplayProps {
	className?: string;
}

export default function DateDisplay({ className }: DateDisplayProps) {
	const { format, ready, saving, saveFormat } = useStoredFormat(
		"dateFormat",
		"default",
		isDateFormat,
		chrome.i18n.getMessage("date_format_storage_error")
	);

	const today = new Date();
	const date = formatDate(today, format, chrome.i18n.getUILanguage());
	const isoDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
	const label = chrome.i18n.getMessage("date_format_toggle");

	return (
		<button
			type="button"
			className={cn("mt-2 inline-flex items-center gap-2 text-right text-lg font-light text-white text-shadow-lg hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:text-2xl lg:text-3xl hover:text-neutral-400 dark:hover:text-neutral-600", className)}
			onClick={() => void saveFormat(nextDateFormat(format))}
			disabled={!ready || saving}
			title={label}
			aria-label={`${date}. ${label}`}
		>
			<time dateTime={isoDate}>{date}</time>
		</button>
	);
}
