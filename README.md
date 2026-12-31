# my-apps

Small web apps that run in the browser on phone, tablet and laptop. Nothing to install.

| App | What it does | Folder |
|---|---|---|
| Siar | Live TV, world radio and public-domain films | [`siar`](siar) |
| Photo combiner | Joins 2 to 12 photos as a collage or a movie poster | [`photo-combiner`](photo-combiner) |
| Jom Karaoke | Karaoke songs by theme, with a queue and singer names | [`karaoke`](karaoke) |
| Alanx Promo | Makes 8 to 15 second product videos from photos | [`promo`](promo) |
| Fly Kenyalang | A hornbill flying game with up and down buttons and three speeds | [`kenyalang`](kenyalang) |

## Add an app to your home screen

- iPhone or iPad: open the app in Safari, tap Share, then Add to Home Screen.
- Android: open the app in Chrome, tap the menu, then Install app or Add to Home screen.

## Sources and licences

Siar stores no video. TV links come from [iptv-org](https://github.com/iptv-org/iptv), radio from [Radio Browser](https://www.radio-browser.info) and films from the [Internet Archive](https://archive.org). Playback uses [hls.js](https://github.com/video-dev/hls.js), licensed under Apache 2.0 (see `siar/hls-LICENSE.txt`). Jom Karaoke plays songs in YouTube's own embedded player and stores no songs; its themes are public YouTube playlists listed in `karaoke/themes.js`. For personal use.

Alanx Promo makes videos on the device and uploads nothing. Its AI voice is [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (OpenRAIL-M), downloaded from Hugging Face when the user asks. Other parts are listed in `promo/vendor/LICENSES.txt`.

Fly Kenyalang draws its pictures and makes its sound in code. Its font is Lilita One (SIL Open Font License, see `kenyalang/fonts/LICENSE.txt`).

This repository is public. Do not add passwords, tokens or work files.
