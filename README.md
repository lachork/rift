# Rift

An unofficial League of Legends companion: builds, runes, matchups and a plan for the game you're in. It runs as a website you can install on a phone, and as a desktop app for Mac and Windows. It needs no account, no Claude and no browser, and it works offline.

Rift isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

## Get it
**Website and phone:** https://lachork.github.io/rift/

**On an iPhone:** open the site in Safari, tap Share, then Add to Home Screen. **On Android:** open it in Chrome and tap Install.

The site is published by GitHub Actions every time `main` changes: it rebuilds `web/` from `source/`, runs every test below, and publishes exactly the folder it tested. If a build or test fails, nothing is published and the live site stays as it was. Pull requests get the same checks without publishing. If the GitHub name or repo name changes, update `config.json` and `package.json`, then run `python3 build/build_web.py`.

When a new version is published, an installed copy downloads it in the background and switches to it by itself the next time you open Rift or switch away from it, so nothing you're doing gets interrupted (the champion you had open stays open). Settings > Updates has a Check for updates button that fetches and switches right away. If the download fails partway, the old copy keeps working.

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

The browser tests: `test/web.e2e.js` (install, offline, updates), `test/fx.e2e.js` (opening champions, back/forward, the entrance animation), `test/ui.e2e.js` (accessibility rules on every screen, phone and desktop layouts, keyboard, recently viewed, saved-build notes), `test/skills.e2e.js` (skill order and combo for all 173 champions on both build views, the start-of-match card in Ranked and Swiftplay), `test/live.e2e.js` (the In game tab filling itself in: Swiftplay lobby, party, loading screen, a match that loads bit by bit, ranked champion select), `test/round2.e2e.js` (damaged saved data, odd addresses, Back, dialogs and focus, memory over many champions, sticky tabs), `test/micro.e2e.js` (small interactions), `test/combo.e2e.js` (the combo replay of every champion, forward and back), `test/records.e2e.js` (the Stats page: who holds each record, ties, missing numbers, first games, 1,600 games), `test/smart.e2e.js` (mirror matches, the item gate, stage order, threat swaps, skill orders, the shopping list and bought-item locks). They serve `web/` themselves, so build first.

- `source/` is the real code. `web/` is built from it, so never edit `web/` by hand.
- `config.json` holds the version. Change it there and in `package.json`; a test fails if they differ.
- New patch: replace the files in `source/data`, rebuild, push. Always commit the rebuilt `web/`: CI refuses a push whose `web/` doesn't match `source/`, so the data number installed apps rely on always moves forward. Raise `minApp` in config.json only when the data format changes in a way older apps can't read. Installed apps pick up the new data by themselves.
- How builds are made (1.6): every item Rift recommends passes one item gate (`source/src/gate.js`: in this patch, buyable on Summoner's Rift, a real upgrade, no uniqueness clash, fits the champion's damage type and role). The build search (`calc.js`) scores each build at three stages (first item at level 8, first three at 12, everything at 17). `threat.js` scores the enemy team (tanky, magic burst, healing, dive, poke) and moves the answer to a big threat earlier, with a reason. `react.js` then re-plans the items you haven't bought from what the enemies really buy (League's feed in the desktop app, parts included; two taps on the website), and gives every item its one-sentence reason. While a match runs it also searches the rest of the build again (`REPLAN`) whenever the enemies' items, kills or levels, or your own game, really change, and `canBuy` takes out anything the shop won't sell you with what you own. `lethal.js` is the third pick: only items with lethality, or magic pen for magic damage. `shot.js` is an extra slot only some champions have (One-shot Q on Teemo): the items for the hardest single Q against this enemy team, on a card of its own that never feeds the other picks. `skills.js` adapts the skill order to the lane and team. `shop.js` turns each item into what to buy with 800g, 1,300g or 2,100g. Each champion in a game is its own seat, keyed by team + lane (`teams.js`); `RIFT_RULES.allowMirrorChampions` (default true) allows the same champion on both teams.
- `build/build_page.py` patches `source/base.html` with exact-text replacements and stops with `EDIT FAILED` if one no longer matches, so a build never silently skips a change.

## What the desktop app may do
- Show the files inside it. Every outside address is blocked for the page.
- Each time it opens, ask GitHub for new patch data and whether a newer version exists. New patch data is checked against a fingerprint and used straight away.
- **Windows** updates itself with electron-updater: it looks just after opening and every 20 minutes while it's open, and a new version downloads in the background from the GitHub release (checked against the fingerprint in the release's `latest.yml`) and installs when you close Rift, or straight away with **Restart to update**. No admin prompt, because Rift is installed just for you.
- **Mac** updates itself too: the release's zipped app downloads in the background, is checked against the fingerprint GitHub publishes for it, unpacked and version-checked, and swapped in after you quit Rift (or at once with **Restart to update**). Rift has to be in a folder you can write to, like Applications. If it can't replace itself, or an update fails to install three times, it offers **Update now**, which opens the installer instead. The window always opens normally; an update never runs before it.
- Only the main app process does this; the page can't ask for code to be run.
- If you turn on **Auto-record games**, read League's own feed at `127.0.0.1:2999` during a match. It keeps the champions, lanes, everyone's items, the order you finished yours, your scoreboard (K/D/A, CS, vision, level) and the result. During the match it also uses everyone's kills, deaths, assists and level from the Tab scoreboard, and how often each enemy has killed you, to re-plan your build; none of that is saved. Other players' names are dropped straight away. It looks about once a second from the loading screen to the end of the match, and rarely while nothing is running.
- With Auto-record on, also read these from the League client on this computer, using the port and password in its own lock file:
  - where you are, from the lobby to the end of the match (`/lol-gameflow/v1/gameflow-phase`). It also listens on the client's websocket, only to be told when to look again.
  - your Swiftplay picks and your party's, from the lobby on (`/lol-lobby/v2/lobby`). They're marked as not final until League says who got what, and never saved.
  - champion select: picks, bans and lanes (`/lol-champ-select/v1/session`).
  - both teams once the loading screen shows them (`/lol-gameflow/v1/session`), never earlier. To know which player is you, it compares your own account id (from the lobby, or `/lol-summoner/v1/current-summoner`) inside the main process.
  - your end-of-game numbers (damage, gold, vision) right after a match (`/lol-end-of-game/v1/eog-stats-block`).

  Every one is a GET on `127.0.0.1` (a test refuses anything else). Names, account ids and the password never reach the page. All of it is in `desktop/queue.js` and `desktop/eog.js`; Riot doesn't promise the client's API stays the same, and without it Rift fills in from the match feed as before.
- Keep a short timing log on this computer (phases, clock times and counts; no names or ids). **Copy details for a report** in Settings includes it; nothing sends it anywhere.
- Read your last 20 matches from the League client's match history (`/lol-match-history/v1/...`), when you tap **Add my recent games from League**, and once a day while Auto-record is on. Only Summoner's Rift games against players that lasted 5 minutes or more; kept: champions, lanes, the result, your numbers and final items. No names, no accounts.
- Save each match as a line of numbers in your stats on this computer. No video, no screenshots, nothing uploaded.
- If you choose a sync folder (one OneDrive, Dropbox, iCloud Drive or Google Drive already syncs), read and write one file there, `rift-stats.json`, so every computer pointed at it has the same stats. The page can't name any other file or folder. On any device, **Save my stats to a file** and **Add stats from a file** do the same by hand. Games are joined, never replaced, and a game deleted anywhere stays deleted.
- **Windows**, in `desktop/desk.js`: while a match runs, lower the priority of its helper processes (graphics, network) so League gets the processor first, and put it back afterwards. No other program is touched. If you turn on **Start with Windows**, open minimized when you sign in (`--startup`). The taskbar icon's right-click list has **Live game window** and **Settings**.
- Show your live game in its own window, when you ask for it (for a second monitor): your gold, the clock, your next buy, your build and the enemy to watch. It is an ordinary window, never on top of League, and it shows only what the main window sends it.
- Nothing else. Camera, microphone and location requests are refused, and the page can't reach your files.

Never put a Riot key in this repo. It's public.

## The living picture: the Fracture
Behind the app is a place. With Motion on Cinematic, changing tabs or opening a champion travels through it; on Automatic the page is built first, then fades in as one sheet (`FX.soft`), and the place behind follows. All of it is optional: without a graphics chip, in high-contrast mode, or with motion on Light or Off, `flow-world.css` shows the same paintings still, and everything works.
- `flow-world.js` (`WORLD`): one WebGL2 canvas. It takes a painting with its depth and light (`assets/world/p/<place>.webp` and `<place>-map.webp`: left half depth, right half light) and moves a camera through it, with water, fog, rays, weather, the champion's own picture, bloom, and the seam that opens between places. The comment at its top is the manual: what other files may call, and the kit for champions' signatures.
- `flow-aether.js`: joins the page to the world (what lies over what) and keeps the older calls (`AETHER.wave`, `rise`, `lower`). `flow-portal.js`: what the page does while the world travels, Victory, Defeat and versus. `flow-veins.js`: light that runs round a choice.
- `source/stage.js`: the opening, drawn by a worker so loading can't make it stutter.
- Missing files are fine: the build lists what exists in `assets/world/files.json`, and a place without a painting is drawn from its colours.

On this computer: `localStorage["rift.gl"] = "1"` draws it in software (slow; test machines need it), `"0"` turns it off. `rift.q` = `low`, `mid` or `high` picks the quality instead of the graphics chip's name, `rift.hdr` = `"0"` pretends the chip has no half floats. `WORLD.info` says what it is doing. `FLOW.hold()` and `FLOW.step(ms)` freeze and step the clock. `node test/sig.js Annie fire` makes a film strip of one signature, `python3 test/standin.py web/assets/world` draws stand-in paintings, `python3 source/tools/hd_map.py` finds faces in the large pictures again after new art.
