# Rift

An unofficial League of Legends companion: builds, runes, matchups and a plan for the game you're in. It runs as a website you can install on a phone, and as a desktop app for Mac and Windows. It needs no account, no Claude and no browser, and it works offline.

Rift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

## Get it
**Website and phone:** https://lachork.github.io/rift/

**On an iPhone:** open the site in Safari, tap Share, then Add to Home Screen. **On Android:** open it in Chrome and tap Install.

The site is published by GitHub Actions every time `main` changes: it rebuilds `web/` from `source/`, runs every test below, and publishes exactly the folder it tested. If a build or test fails, nothing is published and the live site stays as it was. Pull requests get the same checks without publishing. If the GitHub name or repo name changes, update `config.json` and `package.json`, then run `python3 build/build_web.py`.

When a new version is published, an installed copy says "A newer Rift is ready" and switches when you tap Use it now (or the next time you open it). If the download fails partway, the old copy keeps working.

## Make the desktop apps
On GitHub, open Actions > Apps and press Run workflow (or push a version tag). GitHub builds the Mac and Windows apps and saves them as a draft under Releases. Nothing is public until you press Publish.

Without an Apple certificate the Mac app gets a free ad-hoc signature, which lets it run on Apple chips, but macOS still warns people before opening it the first time (System Settings > Privacy & Security > Open Anyway). To fix that, join the Apple Developer Program, make a Developer ID Application certificate, and add these repo secrets: `CSC_LINK` (the .p12 file as base64), `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`. The same workflow then signs the app and sends it to Apple to be checked.

## Work on it
| What | Command |
|---|---|
| Rebuild the site from `source/` | `python3 build/build_web.py` |
| Redraw the icons | `npm run icons` |
| Open the desktop app | `npm install && npm start` |
| First time on a new computer | `npm ci` then `npm run browsers` (downloads the test browser) |
| Check everything | `npm run check` (rebuild, data check, unit tests, browser tests) |
| Desktop app test | `npm run e2e:app` (on Linux: `xvfb-run -a npm run e2e:app`) |

The browser tests: `test/web.e2e.js` (install, offline, updates), `test/fx.e2e.js` (opening champions, back/forward, the entrance animation), `test/ui.e2e.js` (accessibility rules on every screen, phone and desktop layouts, keyboard, recently viewed, saved-build notes), `test/round2.e2e.js` (damaged saved data, odd addresses, Back, dialogs and focus, memory over many champions, sticky tabs). They serve `web/` themselves, so build first.

- `source/` is the real code. `web/` is built from it, so never edit `web/` by hand.
- `config.json` holds the version. Change it there and in `package.json`; a test fails if they differ.
- New patch: replace the files in `source/data`, rebuild, push. Always commit the rebuilt `web/`: CI refuses a push whose `web/` doesn't match `source/`, so the data number installed apps rely on always moves forward. Raise `minApp` in config.json only when the data format changes in a way older apps can't read. Installed apps pick up the new data by themselves.
- `build/build_page.py` patches `source/base.html` with exact-text replacements and stops with `EDIT FAILED` if one no longer matches, so a build never silently skips a change.

## What the desktop app may do
- Show the files inside it. Every outside address is blocked for the page.
- Ask GitHub for new patch data and whether a newer version exists. Data files are checked against a fingerprint. Code is never downloaded and run.
- If you turn it on, read League's own feed at `127.0.0.1:2999` during a match. It keeps the champions, lanes, your items and the result. Other players' names are dropped straight away.
- Nothing else. Camera, microphone and location requests are refused, and the page can't reach your files.

Never put a Riot key in this repo. It's public.
