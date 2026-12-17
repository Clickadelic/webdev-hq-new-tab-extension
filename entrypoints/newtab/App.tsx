import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "@/components/ui/sheet";

import AppIcon from "@/components/AppIcon";
import DateDisplay from "@/components/DateDisplay";
import BackgroundImage from "@/components/BackgroundImage";
import Clock from "@/components/Clock";
import UserInfoBox from "@/components/UserInfoBox";
import MultiSearch from "@/components/MultiSearch";
import UserApps from "@/components/UserApps";

import { ModeToggle } from "@/components/ModeToggle";

import { LoadGoogleAppsButton } from "@/components/LoadGoogleAppsButton";
import { ImportAppsButton } from "@/components/ImportAppsButton";
import { ExportAppsButton } from "@/components/ExportAppsButton";
import { DeleteAllAppsButton } from "@/components/DeleteAllAppsButton";
import { GoGear } from "react-icons/go";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const App = () => {
	return (
		<ThemeProvider>
			<BackgroundImage classNames="relative min-h-screen bg-neutral-100 dark:bg-neutral-900">
				<div className="flex justify-between items-center gap-1 p-1">
					<AppIcon url={import.meta.env.WXT_HOMEPAGE_URL} classNames="flex justify-center items-center size-[64px]" />
					<Clock classNames="text-white mt-2 font-light text-shadow-lg text-3xl space-x-2" />
					<DateDisplay className="mr-8" />
				</div>
				<UserInfoBox classNames="w-full max-w-275 mt-12 mx-auto md:mt-20 xl:mt-24 mb-3 flex justify-between gap-1 p-1 pr-4" />
				<MultiSearch classNames="w-full max-w-275 my-3 mx-auto bg-white/30 p-1 rounded backdrop-blur dark:bg-neutral-900/30" />
				<UserApps className="w-full max-w-275 mx-auto" />
				<Sheet>
					<SheetTrigger asChild>
						<Button variant="subtle" className="absolute bottom-8 right-8 size-12 rounded-full bg-white/30 dark:bg-neutral-900/30">
							<div className="bg-white dark:bg-neutral-900 rounded-full p-3 text-neutral-900 dark:text-white">
								<GoGear />
							</div>
						</Button>
					</SheetTrigger>
					<SheetContent>
						<SheetHeader>
							<SheetTitle className="text-2xl">{chrome.i18n.getMessage("settings_title")}</SheetTitle>
							<SheetDescription>{chrome.i18n.getMessage("settings_description")}</SheetDescription>
						</SheetHeader>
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
							<h2 className="text-xl">{chrome.i18n.getMessage("images_title", "Image collections")}</h2>
							<div className="flex justify-between gap-4">
								<Input type="text" />
								<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("images_description", "Toggle between light and dark mode.")}</p>
							</div>
						</div>
						<div className="m-4 flex flex-col gap-4 items-start justify-between">
							<h2 className="text-xl">{chrome.i18n.getMessage("appearance_title", "Appearance")}</h2>
							<div className="flex justify-between gap-4">
								<ModeToggle />
								<p className="mt-2 text-muted-foreground">{chrome.i18n.getMessage("appearance_description", "Toggle between light and dark mode.")}</p>
							</div>
						</div>
					</SheetContent>
					</Sheet>
				<Toaster className="dark:bg-neutral-900" />
			</BackgroundImage>
		</ThemeProvider>
	);
};

export default App;
