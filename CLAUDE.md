# Rift: rules for Claude

An unofficial League of Legends companion: a website (https://lachork.github.io/rift/), installable on phones, and Mac and Windows apps.
`README.md` explains how everything works. Read the section you need before changing that part. For a new League patch, follow `docs/PATCH.md`.

## Before you start
- **Look for work in progress:** open pull requests and newer branches. Don't edit what another session is changing.
- **Merging to `main` publishes the website.** Work on a branch, open a pull request, and wait for Logan's OK to merge.
- The desktop apps are separate: Actions > Apps makes a draft release, and only Logan presses Publish.

## How the code fits together
- `source/` is the real code. **Never edit `web/` by hand:** `python3 build/build_web.py` makes it, and it is committed with every change.
- `source/base.html` is patched by `build/build_page.py` with exact-text replacements. `EDIT FAILED` means the text it looks for changed:
  fix the replacement, never remove it to get past the error.
- `source/src/*.js` are joined into one `app.js`, so top-level names must not clash.
- The version is in `config.json` and `package.json`, and must match. Raise `minApp` only when older apps can't read the new data.
- Desktop apps download new **data and pictures** by themselves, never code. A code change reaches them only with a new app release.
- `.gitattributes` keeps files byte for byte. Data files are checked against fingerprints, so leave it alone.

## Hard rules
1. **This repo is public.** No Riot key, password, token, account id or player name, in code, tests or commits.
2. No outside requests from the page. Never loosen the Content Security Policy. The page can't run code on the computer or name files.
3. The desktop app only reads (GET) from League on `127.0.0.1`, as listed in the README. Never write to the client, never draw over League.
4. Keep the "not endorsed by Riot Games" wording.
5. **Never invent a number.** Win rates, pick rates and patch changes come from a page you read, labelled with its own patch. No data means no
   number; the app shows "Estimate" or "Rift's own".
6. The damage calculator never looks at popularity.
7. **People's saved data must survive every update.** Don't rename or reuse `rcs.*` or `rift.*` storage keys, build ids or lesson keys.
8. The bot lane is always "Bot", never "ADC", in every file people can read.
9. A build marked `"keep":1` was chosen by Logan. Don't change its items or order unless the patch removes one, and tell him if it does.
10. Every recommended item goes through the item gate (`source/src/gate.js`).
11. Everything works offline, by keyboard, without a graphics chip, and with motion on Light or Off.
12. Never call `document.startViewTransition` in a second place: two at once can crash a tab.

## Checking your work
| What | Command |
|---|---|
| First time | `npm ci`, then `npm run browsers` (skip the second if Playwright's browser is already there) |
| Build | `python3 build/build_web.py` |
| Data | `npm run data` (must say `problems 0`) |
| Unit tests, about 90 seconds | `npm test` |
| One browser test | `node test/<name>.e2e.js` |
| Desktop app | `xvfb-run -a npm run e2e:app` |

- Run the build, the data check, the unit tests and the browser tests for what you touched. The pull request runs every group on GitHub.
- `npm run check` leaves out `flow-world`, `flow-hall`, `flow-rite` and `app`; GitHub runs them.
- A bug fix comes with a test that fails without it. Never skip, loosen or delete a test to make it pass.
- If a test fails only sometimes, find out why. Several here depend on machine speed.
- You can't judge smoothness from a cloud machine. Ask Logan to try motion changes himself.

## Reporting to Logan
Plain language and short: what changed, what was tested with the results, what wasn't tested, and what needs his decision.
When he corrects something that should always hold, add it here in one line. Keep this file under 150 lines; put detail in `README.md` or `docs/`.
