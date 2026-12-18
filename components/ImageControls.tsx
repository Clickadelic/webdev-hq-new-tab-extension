import { Button } from "@/components/ui/button";
import { isPinnedImage } from "@/lib/background-images";
import { useImageStore } from "@/stores/use-image-store";
import { useEffect, useState } from "react";
import { IoShuffle } from "react-icons/io5";
import { TbPinnedOff, TbPinFilled } from "react-icons/tb";
import { toast } from "sonner";

export default function ImageControls(){
	const imageUrl = useImageStore(state => state.imageUrl);
	const credit = useImageStore(state => state.credit);
	const [pinned, setPinned] = useState(false);
	const [ready, setReady] = useState(false);
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		let active = true;
		let changed = false;
		const updatePinned = (value: unknown) => {
			if (value != null && !isPinnedImage(value)) {
				console.error("Invalid pinned image");
				toast.error(chrome.i18n.getMessage("images_storage_error"));
				setReady(false);
				return;
			}
			setPinned(isPinnedImage(value));
			setReady(true);
		};
		const onChanged = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
			if (area === "local" && changes.pinnedImage) {
				changed = true;
				updatePinned(changes.pinnedImage.newValue);
			}
		};
		chrome.storage.onChanged.addListener(onChanged);
		chrome.storage.local.get("pinnedImage")
			.then(values => {
				if (active && !changed) updatePinned(values.pinnedImage);
			})
			.catch(error => {
				console.error("Could not load pinned image:", error);
				if (active) toast.error(chrome.i18n.getMessage("images_storage_error"));
			});
		return () => {
			active = false;
			chrome.storage.onChanged.removeListener(onChanged);
		};
	}, []);

	const togglePin = async () => {
		if (!pinned && (!imageUrl || !credit)) return;
		setBusy(true);
		try {
			await chrome.storage.local.set({ pinnedImage: pinned ? null : { url: imageUrl, credit } });
		} catch (error) {
			console.error("Could not save pinned image:", error);
			toast.error(chrome.i18n.getMessage("images_storage_error"));
		} finally {
			setBusy(false);
		}
	};

	const shuffle = async () => {
		setBusy(true);
		try {
			const response = await chrome.runtime.sendMessage({ action: "shuffleImage", currentUrl: imageUrl });
			if (!response || response.error) throw new Error(response?.error || "No image response");
		} catch (error) {
			console.error("Could not shuffle background image:", error);
			toast.error(chrome.i18n.getMessage("images_shuffle_error"));
		} finally {
			setBusy(false);
		}
	};

	const shuffleLabel = chrome.i18n.getMessage("images_shuffle");
	const pinLabel = chrome.i18n.getMessage(pinned ? "images_unpin" : "images_pin");

	return (
		<>
			<Button className="absolute bottom-8 right-40 size-12 rounded-full bg-white/30 p-1 text-neutral-900 hover:text-primary dark:bg-neutral-900/30 dark:text-white dark:hover:text-primary" type="button" onClick={shuffle} disabled={!ready || busy} aria-label={shuffleLabel} title={shuffleLabel} variant="subtle">
				<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white dark:bg-neutral-900">
					<IoShuffle className="size-5" />
				</div>
			</Button>
			<Button type="button" onClick={togglePin} disabled={!ready || busy || (!pinned && (!imageUrl || !credit))} aria-label={pinLabel} aria-pressed={pinned} title={pinLabel} variant="ghost" className="absolute bottom-8 right-24 size-12 rounded-full bg-white/30 p-1 text-neutral-900 hover:text-primary aria-pressed:text-primary dark:bg-neutral-900/30 dark:text-white dark:hover:text-primary dark:aria-pressed:text-primary">
				<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white dark:bg-neutral-900">
					{pinned ? <TbPinFilled className="size-5" /> : <TbPinnedOff className="size-5" />}
				</div>
			</Button>
		</>
	)
}