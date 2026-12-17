import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/use-app-store";
import { toast } from "sonner";

import { FaGoogle } from "react-icons/fa";
export const LoadGoogleAppsButton: React.FC = () => {
	const resetApps = useAppStore(state => state.resetApps);
	const resetGoogleApps = () => {
		resetApps();
		toast.success(chrome.i18n.getMessage("google_apps_loaded", "Google Apps loaded"));
	};
	return (
		<Button
			onClick={() => resetGoogleApps()}
			variant="ghost"
			className="border border-neutral-200 dark:border-neutral-700 bg-white shadow-none text-neutral-900 dark:text-neutral-300 hover:text-primary hover:border-primary dark:hover:border-primary dark:hover:text-primary hover:cursor-pointer "
			title={chrome.i18n.getMessage("load_google_apps", "Load Google Apps")}
		>
			<FaGoogle className="size-4" />
		</Button>
	);
};
