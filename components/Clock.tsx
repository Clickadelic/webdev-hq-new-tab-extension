import { useEffect, useState } from "react";
import { useStoredFormat } from "@/hooks/use-stored-format";
import { formatClock, isClockFormat, nextClockFormat } from "@/lib/clock-format";
import { cn } from "@/lib/utils";

interface ClockProps {
	classNames?: string;
	digitStyle?: string;
}

const Clock: React.FC<ClockProps> = ({ classNames, digitStyle }: ClockProps) => {
	const [now, setNow] = useState(() => new Date());
	const { format, ready, saving, saveFormat } = useStoredFormat(
		"clockFormat",
		"default",
		isClockFormat,
		chrome.i18n.getMessage("clock_format_storage_error")
	);
	const label = chrome.i18n.getMessage("clock_format_toggle");
	const time = formatClock(now, navigator.language, format);

	useEffect(() => {
		const interval = setInterval(() => setNow(new Date()), 1000);
		return () => clearInterval(interval);
	}, []);

	return (
		<button
			type="button"
			className={cn("flex items-center hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white hover:text-neutral-400 dark:hover:text-neutral-600", classNames)}
			onClick={() => void saveFormat(nextClockFormat(format, navigator.language))}
			disabled={!ready || saving}
			title={label}
			aria-label={`${time}. ${label}`}
		>
			<span className={cn("flex", digitStyle)}>{time}</span>
		</button>
	);
};

export default Clock;
