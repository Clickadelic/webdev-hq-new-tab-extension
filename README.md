# WebDev HQ - Chrome Extension - powered by WXT

A daily (NewTab) Chrome Extension for WebDevelopers and alike.

Click the date to cycle between the browser's default format and short or long US and European formats. Click the clock to switch between 12-hour and 24-hour time; German 24-hour time includes “Uhr”. Your selections are saved locally.

In Settings, choose the current season, a specific season, or a collection provided by the WebDev HQ API. Select custom collections to enter up to 20 comma-separated Unsplash collection IDs. The selection is saved locally and changes the background immediately. Additional collections require the API's `/api/v1/unsplash/image/collections` endpoint; deploy the accompanying WebDev HQ API changes first. Rebuild the API's configuration cache after changing its `UNSPLASH_COLLECTION_*` environment variables.

Use the shuffle button to load another background, or pin the current image to keep it across tabs and days. Shuffling successfully or changing collections unpins the image; if shuffling fails, the pin is kept. Shuffle requires the accompanying API update that supports `fresh=1`.

![WebDev HQ Service API](./Screenshot.png)
