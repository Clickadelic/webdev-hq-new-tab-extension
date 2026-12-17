# WebDev HQ - Chrome Extension - powered by WXT

A daily (NewTab) Chrome Extension for WebDevelopers and alike.

In Settings, choose the current season, a specific season, or a collection provided by the WebDev HQ API. Select custom collections to enter up to 20 comma-separated Unsplash collection IDs. The selection is saved locally and changes the background immediately. Additional collections require the API's `/api/v1/unsplash/image/collections` endpoint; deploy the accompanying WebDev HQ API changes first. Rebuild the API's configuration cache after changing its `UNSPLASH_COLLECTION_*` environment variables.

![WebDev HQ Service API](./Screenshot.png)
