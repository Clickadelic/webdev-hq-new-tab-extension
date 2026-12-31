import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GoHistory } from "react-icons/go";

import { toast } from "sonner";

export default function DeleteHistoryButton() {
	const [busy, setBusy] = useState(false);
	const label = chrome.i18n.getMessage("delete_user_history");

	const deleteUserHistory = async () => {
		if (!window.confirm(chrome.i18n.getMessage("user_history_delete_confirm"))) return;

		setBusy(true);
		try {
			const response = await chrome.runtime.sendMessage({ action: "deleteUserHistory" });
			if (response?.success !== true) {
				throw new Error(response?.error || "Delete request failed");
			}
			toast.success(chrome.i18n.getMessage("user_history_deleted"));
		} catch (error) {
			console.error("Failed to delete user history:", error);
			toast.error(chrome.i18n.getMessage("user_history_delete_error"));
		} finally {
			setBusy(false);
		}
	};

	return (
		<Button
			type="button"
			variant="subtle"
			className="absolute bottom-24 right-8 size-12 rounded-full bg-white/30 p-1 text-neutral-900 hover:text-primary dark:bg-neutral-900/30 dark:text-white dark:hover:text-primary"
			onClick={deleteUserHistory}
			disabled={busy}
			aria-label={label}
			title={label}
		>
			<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white dark:bg-neutral-900">
				<GoHistory className="size-5" />
			</div>
		</Button>
	);
}