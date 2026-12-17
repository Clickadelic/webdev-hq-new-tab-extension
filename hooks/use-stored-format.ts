import { useEffect, useState } from "react";
import { toast } from "sonner";

export function useStoredFormat<T extends string>(
	key: string,
	defaultValue: T,
	isValid: (value: unknown) => value is T,
	errorMessage: string
) {
	const [format, setFormat] = useState<T>(defaultValue);
	const [ready, setReady] = useState(false);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		let active = true;
		let changed = false;
		const updateFormat = (value: unknown) => {
			if (value === undefined) {
				setFormat(defaultValue);
			} else if (isValid(value)) {
				setFormat(value);
			} else {
				console.error(`Invalid saved ${key}:`, value);
				toast.error(errorMessage);
				setFormat(defaultValue);
			}
		};
		const onStorageChanged = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
			if (area === "local" && changes[key]) {
				changed = true;
				updateFormat(changes[key].newValue);
			}
		};
		chrome.storage.onChanged.addListener(onStorageChanged);
		chrome.storage.local.get(key)
			.then(values => {
				if (!active) return;
				if (!changed) updateFormat(values[key]);
				setReady(true);
			})
			.catch(error => {
				console.error(`Could not load ${key}:`, error);
				if (active) toast.error(errorMessage);
			});
		return () => {
			active = false;
			chrome.storage.onChanged.removeListener(onStorageChanged);
		};
	}, [key, defaultValue, isValid, errorMessage]);

	const saveFormat = async (value: T) => {
		setSaving(true);
		try {
			await chrome.storage.local.set({ [key]: value });
			setFormat(value);
		} catch (error) {
			console.error(`Could not save ${key}:`, error);
			toast.error(errorMessage);
		} finally {
			setSaving(false);
		}
	};

	return { format, ready, saving, saveFormat };
}
