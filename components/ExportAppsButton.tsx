import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/use-app-store"; // Pfad ggf. anpassen
import { TfiExport } from "react-icons/tfi";

import { toast } from "sonner";

export const ExportAppsButton = () => {
	const apps = useAppStore(state => state.apps);

	const handleExport = () => {
		const json = JSON.stringify(apps, null, 2);
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);

		const link = document.createElement("a");
		link.href = url;
		link.download = "webvdev-hq-newtab-apps-" + new Intl.DateTimeFormat("en-US").format(new Date()) + ".json";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		toast.success(chrome.i18n.getMessage("apps_exported", "Apps exported"));
	};

	return (
		<Button
			className="border border-neutral-400 dark:border-neutral-600 bg-white shadow-none text-neutral-900 dark:text-neutral-300 hover:text-primary hover:border-primary dark:hover:border-primary dark:hover:text-primary hover:cursor-pointer "
			variant="ghost"
			onClick={handleExport}
			title={chrome.i18n.getMessage("export_apps", "Export apps")}
		>
			<TfiExport className="size-4" />
		</Button>
	);
};
