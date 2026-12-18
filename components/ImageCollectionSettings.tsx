import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { defaultImageSelection, isImageSelection, parseCollectionIds, type ImageSelection, type NamedCollection } from "@/lib/image-collections";
import { Link } from "lucide-react";

function selectionValue(selection: ImageSelection): string {
	return selection.type === "custom" ? "custom" : `${selection.type}:${selection.value}`;
}

export function ImageCollectionSettings() {
	const [choice, setChoice] = useState(selectionValue(defaultImageSelection));
	const [customIds, setCustomIds] = useState("");
	const [savedCustomIds, setSavedCustomIds] = useState("");
	const [collections, setCollections] = useState<NamedCollection[]>([]);
	const [ready, setReady] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [collectionsError, setCollectionsError] = useState(false);

	const loadCollections = () => {
		setCollectionsError(false);
		chrome.runtime.sendMessage({ action: "getImageCollections" }, response => {
			if (chrome.runtime.lastError || !Array.isArray(response?.data) || !response.data.every(
				(item: NamedCollection) => typeof item?.key === "string" && typeof item?.id === "string"
			)) {
				console.error("Could not load image collections:", chrome.runtime.lastError?.message || response?.error);
				setCollectionsError(true);
				return;
			}
			setCollections(response.data);
		});
	};

	useEffect(() => {
		const syncSettings = () => {
			chrome.storage.local.get(["imageSelection", "customCollectionIds"])
				.then(({ imageSelection, customCollectionIds }) => {
					const selection = imageSelection ?? defaultImageSelection;
					if (!isImageSelection(selection)) throw new Error("Invalid saved image selection");
					setChoice(selectionValue(selection));
					const custom = typeof customCollectionIds === "string" ? customCollectionIds : "";
					setCustomIds(custom);
					setSavedCustomIds(custom);
					setReady(true);
				})
				.catch(error => {
					console.error("Could not load image settings:", error);
					setError(chrome.i18n.getMessage("images_storage_error"));
				});
		};
		const onChanged = (changes: { [key: string]: chrome.storage.StorageChange }, area: string) => {
			if (area === "local" && changes.imageSelection) syncSettings();
		};
		chrome.storage.onChanged.addListener(onChanged);
		syncSettings();
		loadCollections();
		return () => chrome.storage.onChanged.removeListener(onChanged);
	}, []);

	const saveSelection = async (selection: ImageSelection, custom?: string) => {
		setSaving(true);
		setError("");
		try {
			const stored = await chrome.storage.local.get("imageSelection");
			const previous = stored.imageSelection ?? defaultImageSelection;
			if (!isImageSelection(previous)) throw new Error("Invalid saved image selection");
			await chrome.storage.local.set({
				imageSelection: selection,
				...(previous.type !== selection.type || previous.value !== selection.value ? { pinnedImage: null } : {}),
				...(custom === undefined ? {} : { customCollectionIds: custom })
			});
			setChoice(selectionValue(selection));
		} catch (error) {
			console.error("Could not save image settings:", error);
			setError(chrome.i18n.getMessage("images_storage_error"));
		} finally {
			setSaving(false);
		}
	};

	const changeChoice = (value: string) => {
		setError("");
		if (value === "custom") {
			setChoice(value);
			const ids = parseCollectionIds(savedCustomIds);
			if (ids.length > 0) void saveSelection({ type: "custom", value: ids.join(",") });
			return;
		}
		if (value.startsWith("collection:")) {
			void saveSelection({ type: "collection", value: value.slice("collection:".length) });
			return;
		}
		const season = value.slice("season:".length);
		if (season === "current" || season === "spring" || season === "summer" || season === "autumn" || season === "winter") {
			void saveSelection({ type: "season", value: season });
		}
	};

	const saveCustom = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const ids = parseCollectionIds(customIds);
		if (ids.length === 0 || ids.length > 20 || ids.some(id => !/^[a-zA-Z0-9_-]+$/.test(id))) {
			setError(chrome.i18n.getMessage("images_custom_invalid"));
			return;
		}
		const value = ids.join(",");
		setCustomIds(ids.join(", "));
		void saveSelection({ type: "custom", value }, ids.join(", "));
	};

	const missingCollection = choice.startsWith("collection:") && !collections.some(item => `collection:${item.id}` === choice);

	return (
		<div className="m-4 flex flex-col gap-3">
			<h2 className="text-xl">{chrome.i18n.getMessage("images_title")}</h2>
			<Label htmlFor="image-collection">{chrome.i18n.getMessage("images_description")}</Label>
			<Select value={choice} onValueChange={changeChoice} disabled={!ready || saving}>
				<SelectTrigger id="image-collection" className="w-full"><SelectValue /></SelectTrigger>
				<SelectContent>
					<SelectItem value="season:current">{chrome.i18n.getMessage("images_season_current")}</SelectItem>
					<SelectItem value="season:spring">{chrome.i18n.getMessage("images_season_spring")}</SelectItem>
					<SelectItem value="season:summer">{chrome.i18n.getMessage("images_season_summer")}</SelectItem>
					<SelectItem value="season:autumn">{chrome.i18n.getMessage("images_season_autumn")}</SelectItem>
					<SelectItem value="season:winter">{chrome.i18n.getMessage("images_season_winter")}</SelectItem>
					{missingCollection && <SelectItem value={choice}>{choice.slice("collection:".length)}</SelectItem>}
					{collections.map(item => (
						<SelectItem key={item.key} value={`collection:${item.id}`}>
							{item.key.replace(/_/g, " ").replace(/\b\w/g, letter => letter.toUpperCase())}
						</SelectItem>
					))}
					<SelectItem value="custom">{chrome.i18n.getMessage("images_custom")}</SelectItem>
				</SelectContent>
			</Select>
			{collectionsError && (
				<div role="alert" className="flex flex-col items-start gap-2 text-sm text-destructive">
					<p>{chrome.i18n.getMessage("images_collections_error")}</p>
					<Button type="button" variant="outline" onClick={loadCollections}>{chrome.i18n.getMessage("images_retry")}</Button>
				</div>
			)}
			{choice === "custom" && (
				<form className="flex flex-col gap-3" onSubmit={saveCustom}>
					<Label htmlFor="custom-image-collections">{chrome.i18n.getMessage("images_custom_label")}</Label>
					<p className="text-sm text-muted-foreground">{chrome.i18n.getMessage("images_custom_help")} <a href="https://webdev-hq.com/chrome-extensions/new-tab-extension" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{chrome.i18n.getMessage("images_custom_link_more_information", "More information")}</a>.</p>

					<Input id="custom-image-collections" value={customIds} onChange={event => setCustomIds(event.target.value)} placeholder="123456, AbCdEf" aria-invalid={!!error} />
					<Button type="submit" disabled={saving}>{chrome.i18n.getMessage("images_save")}</Button>
				</form>
			)}
			{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
		</div>
	);
}
