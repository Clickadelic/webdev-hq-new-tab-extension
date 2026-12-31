# ![WebDev HQ Logo](./public/icon/32.png) WebDev HQ

## A NewTab Google Chrome Extension

[![GitHub Release](https://img.shields.io/github/v/release/Clickadelic/webdev-hq-new-tab-extension)](https://github.com/Clickadelic/webdev-hq-new-tab-extension/releases)

<table width="100%"  style="border-collapse: collapse; border: none;">
	<tr>
		<td>
			<img src="Screenshot-Darkmode.png" width="400" height="auto" alt="Darkmode Screenshot" />
			<p>Darkmode</p>
		</td>
		<td>
			<img src="Screenshot-Lightmode.png" width="400" height="auto" alt="Lightmode Screenshot" />
			<p>Lightmode</p>
		</td>
	</tr>
</table>

A daily (NewTab) Chrome Extension for WebDevelopers and alike.

Click the date to cycle between the browser's default format and short or long US and European formats. Click the clock to switch between 12-hour and 24-hour time; German 24-hour time includes “Uhr”. Your selections are saved locally.

In Settings, choose the current season, a specific season, or a collection provided by the WebDev HQ API. Select custom collections to enter up to 20 comma-separated Unsplash collection IDs. The selection is saved locally and changes the background immediately. Additional collections require the API's `/api/v1/unsplash/image/collections` endpoint; deploy the accompanying WebDev HQ API changes first. Rebuild the API's configuration cache after changing its `UNSPLASH_COLLECTION_*` environment variables.

Use the shuffle button to load another background, or pin the current image to keep it across tabs and days. Shuffling successfully or changing collections unpins the image; if shuffling fails, the pin is kept. Shuffle requires the accompanying API update that supports `fresh=1`.

The history button deletes all browser browsing history after confirmation. It does not remove bookmarks or search suggestions.

The extension requests `history` for this button, `storage` for saved settings and image data, and access to `webdev-hq.com` for the image API.

## Features🧮

- Editable quick access / shortcuts
- Sorting per drag and drop
- different time and date formats (24 H, am/pm)
- Selectable categories for background images, which change on a daily basis
-   - Seasonal, animals, cars, nature, futuristic, food, cocktails and dreams, places from above
- custom image collections of Unsplash

## Custom image collections

You can register your own image collection on https://unsplash.com and add the collection id to your tab.

Todo so, open the settings on the bottom right corner and select "custom image collection (last option in the dropdown)".

Then add the collection id to the field. You can add up to 20 collections to the tab-backgrounds.

https://unsplash.com/de/kollektionen/oO4s2Tf-Avs/chrome-extension---herbst

Example unsplash url with collection id, where <strong>oO4s2Tf-Avs</strong> is the collection id.

## Brave browser

This extension works in Brave Browser. Chaning an image takes a bit longer but should work as in Google Chrome.

## Feedback and questions

In case you have any feedback, open an issue here (https://github.com/Clickadelic/webdev-hq-new-tab-extension/issues) or write us an e-mail to: <a href="mailto:info@webdev-hq.com">info@webdev-hq.com</a> with the details.
