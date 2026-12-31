import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

import { ThemeToggle } from "@/components/ThemeToggle";

import { LoadGoogleAppsButton } from "@/components/LoadGoogleAppsButton";
import { ImportAppsButton } from "@/components/ImportAppsButton";
import { ExportAppsButton } from "@/components/ExportAppsButton";
import { DeleteAllAppsButton } from "@/components/DeleteAllAppsButton";
import { GoGear } from "react-icons/go";
import { Button } from "@/components/ui/button";
import { ImageCollectionSettings } from "@/components/ImageCollectionSettings";

export default function SettingsSheet(){
	
	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button variant="subtle" className="absolute bottom-8 right-8 size-12 rounded-full bg-white/30 text-neutral-900 hover:text-primary dark:bg-neutral-900/30 dark:text-white dark:hover:text-primary" title={chrome.i18n.getMessage("settings_title")}>
					<div className="bg-white dark:bg-neutral-900 rounded-full p-3">
						<GoGear />
					</div>
				</Button>
			</SheetTrigger>
			<SheetContent className="overflow-y-auto">
				<SheetHeader>
					<SheetTitle className="text-2xl">{chrome.i18n.getMessage("settings_title")}</SheetTitle>
					<SheetDescription>{chrome.i18n.getMessage("settings_description")}</SheetDescription>
				</SheetHeader>
				<ImageCollectionSettings />
				<div className="m-4 flex flex-col gap-2 items-start justify-between">
					<h2 className="text-xl mb-4">{chrome.i18n.getMessage("apps", "Apps")}</h2>
					<div className="flex justify-between gap-4">
						<LoadGoogleAppsButton />
						<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("load_google_apps_settings_text", "Load Google Apps as default set.")}</p>
					</div>
					<div className="flex justify-between gap-4">
						<ImportAppsButton />
						<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("import_apps_settings_text", "Import all apps.")}</p>
					</div>
					<div className="flex justify-between gap-4">
						<ExportAppsButton />
						<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("export_apps_settings_text", "Export all apps.")}</p>
					</div>
					<div className="flex justify-between gap-4">
						<DeleteAllAppsButton />
						<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("delete_all_apps_settings_text", "Delete all apps.")}</p>
					</div>
				</div>
				
				<div className="m-4 flex flex-col gap-4 items-start justify-between">
					<h2 className="text-xl">{chrome.i18n.getMessage("appearance_title", "Appearance")}</h2>
					<ThemeToggle />
				</div>
			</SheetContent>
		</Sheet>
	)
}