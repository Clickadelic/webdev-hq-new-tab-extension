import { Moon, Sun } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTheme } from "@/components/ThemeProvider";
import { GrSystem } from "react-icons/gr";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

type Theme = "dark" | "light" | "system";

export function ThemeToggle({ className }: { className?: string }) {
	const { setTheme, theme } = useTheme();
	const [value, setValue] = useState<Theme>("system");

	useEffect(() => {
		if (theme) setValue(theme);
	}, [theme]);

	const handleThemeChange = (val: string) => {
		if (val !== "light" && val !== "dark" && val !== "system") return;
		setTheme(val);
		setValue(val);
	};

	// const itemBase = "rounded-md first:rounded-md last:rounded p-4 data-[state=on]:border-primary data-[state=on]:text-primary dark:hover:border-primary";
	const lightLabel = chrome.i18n.getMessage("light_mode");
	const darkLabel = chrome.i18n.getMessage("dark_mode");
	const systemLabel = chrome.i18n.getMessage("system_mode");

	return (
		<ToggleGroup className={cn("flex-col items-start gap-2", className)} type="single" orientation="vertical" value={value} onValueChange={handleThemeChange} aria-label={chrome.i18n.getMessage("appearance_title")}>
			<div className="flex items-start gap-4">
				<ToggleGroupItem className="data-[state=on]:border-primary data-[state=on]:text-primary dark:data-[state=on]:border-primary dark:data-[state=on]:text-primary px-3 first:rounded border border-neutral-400 dark:border-neutral-600 bg-white dark:bg-neutral-900 dark:hover:bg-muted dark:data-[state=on]:bg-accent shadow-none text-neutral-900 dark:text-neutral-300 hover:text-primary hover:border-primary dark:hover:border-primary dark:hover:text-primary hover:cursor-pointer" value="light" title={lightLabel} aria-label={lightLabel}>
					<Sun />
				</ToggleGroupItem>
				<p className="mt-2 text-muted-foreground">{lightLabel}.</p>
			</div>
			<div className="flex items-start gap-4">
				<ToggleGroupItem className="data-[state=on]:border-primary data-[state=on]:text-primary dark:data-[state=on]:border-primary dark:data-[state=on]:text-primary px-3 first:rounded border border-neutral-400 dark:border-neutral-600 bg-white dark:bg-neutral-900 dark:hover:bg-muted dark:data-[state=on]:bg-accent shadow-none text-neutral-900 dark:text-neutral-300 hover:text-primary hover:border-primary dark:hover:border-primary dark:hover:text-primary hover:cursor-pointer" value="dark" title={darkLabel} aria-label={darkLabel}>
					<Moon />
				</ToggleGroupItem>
				<p className="mt-2 text-muted-foreground">{darkLabel}.</p>
			</div>
			<div className="flex items-start gap-4">
				<ToggleGroupItem className="data-[state=on]:border-primary data-[state=on]:text-primary dark:data-[state=on]:border-primary dark:data-[state=on]:text-primary px-3 first:rounded border border-neutral-400 dark:border-neutral-600 bg-white dark:bg-neutral-900 dark:hover:bg-muted dark:data-[state=on]:bg-accent shadow-none text-neutral-900 dark:text-neutral-300 hover:text-primary hover:border-primary dark:hover:border-primary dark:hover:text-primary hover:cursor-pointer" value="system" title={systemLabel} aria-label={systemLabel}>
					<GrSystem />
				</ToggleGroupItem>
				<p className="mt-2 text-muted-foreground">{systemLabel}.</p>
			</div>
		</ToggleGroup>
	);
}
