# japanese-vocab

Geoffrey's Japanese study apps plus the **call assistant** (`call-assistant.html` + `call/*.js`), which coaches him through phone calls to book or confirm restaurant tables in Japan. He often works on it from a phone in a Claude Code cloud session, with no laptop, so every change must be finished and verified inside the session.

## How it ships

- GitHub Pages serves `main` at https://clipt25.github.io/japanese-vocab/. Pushing to `main` is the deploy.
- The iOS app (`ios/CallAssistant/`) is a WebView on the hosted `call-assistant.html`, so it picks up a push too. No Xcode rebuild for anything under `call/` or `call-assistant.html`.
- Pages caches files for 10 minutes. Allow that long before checking the live page.
- No build step and no npm install needed. Tests use Node's built-in runner.

## Adding a restaurant

Each restaurant is one profile in `RESTAURANTS` in `call/restaurants.js`. The picker, the phrase library, the interpreter and the rehearsal staff all build from it, so a new restaurant is a data change plus one test.

1. **Get the facts first.** Name (kanji, kana, romaji, English), phone number, date, time, party size, meal, opening hours and closed days, seating, courses or set menu, price per head, payment, cancel policy. Search the web (Tabelog, Hitosara, Google Maps, the restaurant's own site) and record what you checked and when in a comment above the profile, as `koushuya` does. If a fact cannot be found, ask Geoffrey; never invent one, because the rehearsal staff will repeat it as true.
2. **Copy the closest existing profile** and edit every field. `koushuya` is the template for lunch with fallback times; `hiyama` for a dinner with courses, seating and a service charge.
   - `id`: lowercase, used as `?r=<id>`.
   - `date.kana`: watch the irregular readings: 1日 ついたち, 2日 ふつか, 3日 みっか, 4日 よっか, 5日 いつか, 6日 むいか, 7日 なのか, 8日 ようか, 9日 ここのか, 10日 とおか, 14日 じゅうよっか, 20日 はつか, 24日 にじゅうよっか. Put the trap in `date.note`.
   - `time`: reuse `EVENING_7` for 19:00, otherwise write the object out like `koushuya.time`.
   - `party: PARTY[n]` and `partyCount: n` (PARTY covers 2 to 6).
   - `features`: set `seating`, `course`, `serviceCharge`, `cashless` true only when the restaurant really has them; each one switches on a part of the script.
   - `budget`: `null` unless a course or budget is discussed.
   - `laterTimes` (optional): the fallback times he will accept, with `tooEarly` if there is a hard limit.
   - `callWindow`: in **Jakarta time (WIB)** with Tokyo time in brackets; Tokyo is WIB + 2. Aim for the restaurant's quiet hours.
   - `booking`: one sentence ending in `${BOOKER}`.
   - `sim`: identity, facts, register, what they ask, likely complications. This is what the rehearsal staff believe.
   - `booked` (only for a booking that already exists, used by "Confirm my booking"): copy the shape from `fujinoya` (phone) or `nagomi` (online).
   - All kana fields must be pure kana: no kanji, no digits. Tests enforce it.
3. **Add a spec test** in `call/test/staff-sim.test.js`, modelled on the `Koushuya: Sunday 1 Nov at noon` test: assert the `self-datetime` kanji and kana and anything special about this booking.
4. **Restamp the modules:** `node stamp-modules.js`. Required after any edit under `call/`; without it a cached old module can blank the live page. `call/test/import-map.test.js` fails if you forget.
5. **Run the tests:** `node --test call/test/*.test.js` (the glob matters; `node --test call/test/` fails on Node 24). All must pass.
6. **Commit and push to `main`.** If the session is on a `claude/...` branch, merge it into `main` and push, unless Geoffrey asked to keep it on a branch. Nothing is live until it is on `main`.
7. **Verify live** after about 10 minutes: open `https://clipt25.github.io/japanese-vocab/call-assistant.html?r=<id>` and check that the header shows the new restaurant, date and time. Report the link back.

## Play mode and word packs

- `japanese-quiz.html` is the **Play** hub: a spaced-repetition daily session, quests (one per word pack), arcade modes (speed match, listening, type the reading, grammar traps), a garden of word growth, XP/levels, daily goal, streak freezes and a daily chest. The three classic drills are still at the bottom.
- Pure logic lives in `play-core.js` (SRS, romaji → kana, cloze, streak, levels). Data is in `vocab-packs.js` (curated words) and `grammar-traps.js` (fill-in-the-blank items + proverbs). `node --test test/*.test.js` covers both.
- **Adding words:** append a pack or words to `VOCAB_PACKS` with stable ids (`pk_<pack>_NN`) and a fixed `createdAt` in the past. `applyVocabPacks` merges them on every load of all three pages and skips tombstoned ids and words whose `w` already exists. Example sentences must be original. Never put lyric lines in this public repo.
- **Cache busting:** the service worker serves non-HTML files cache-first by URL. After editing any of the three `.js` files, bump the `?v=` in every `<script src>` that loads it (`japanese-quiz.html`, and `index.html` + `japanese-vocab.html` for `vocab-packs.js`). After adding a new shared file, also bump `CACHE` in `service-worker.js`.
- Play progress (SRS stages, XP, goal, freezes) is device-local in localStorage `jp-play-progress`. It is not in the Gist: the vocab app merges `deck.settings` local-wins. The streak itself still lives in `deck.settings.streak` and syncs.
- **Can't listen now** (quiet mode): one tap on a listening question or the hub's 🎧 row turns off listening questions, auto-spoken words and sound effects for an hour (`PlayCore.quietStart`, `progress.quietUntil`). A session that began quiet stays quiet to its end; the hub says "Listening is back on" once the hour is up. Manual 🔊 taps still play.
- **Exam prep** (hub section 試験対策): timed mini (12 Q, 8 min) and full (40 Q, 30 min) mock tests scored by skill and topic, a mistake notebook (every first-try miss anywhere in Play goes in, two first-try rights in a row take it out; `progress.notebook`), "What do you say?" scenes, role-plays with hidden learner lines (Web Speech recognition where the browser has it, otherwise reveal + self-grade), and "Ask the coach why" (Claude via the shared `jp-vocab-apikey`). Logic in `exam-core.js`, content in `scenes.js` (original Japanese, full furigana), tests in `test/exam.test.js`. In the Nihongo app (build 4+), `NativeBridge.script` shims `SpeechRecognition` onto `Listener.swift` (SFSpeechRecognizer, one line per start); older builds fall back to reveal + self-grade.
- Commit messages: `feat(play): ...` / `fix(play): ...`.

## iPhone app Keiko (`ios/Nihongo`)

- A WKWebView shell on the hosted vocab pages (opens on Play, remembers Flashcards), like Call Assistant. Web changes ship by pushing to `main`; only Swift changes need a build. Bundle `uk.clipt.nihongo`, second target in `ios/project.yml` (project `JapaneseReview`; `cd ios && xcodegen generate`, then build **both** schemes).
- Native extras, all feature-detected by the pages (`window.nativeApp`), so Safari is unchanged:
  - **Reminders + badge.** `PlayCore.reminderPlan` (tested in JS) builds the plan, the page sends it on every save and the app pulls it again when it goes to the background. Swift only schedules what it is told. The hub's 🔔 row (app only) sets the time and on/off. A reminder tap opens `japanese-quiz.html#daily`.
  - **Haptics** on `Sfx` (`nativeHaptic(kind)`).
  - **Listening.** `SpeechRecognition` is shimmed onto `Listener.swift` for the Play role-plays (mic + speech permission asked on first 🎤 tap).
  - **Speech.** `NativeBridge.script` replaces `speechSynthesis` with AVSpeechSynthesizer: best installed ja-JP voice, plays on silent, ducks music only while speaking. The pages' speak code is untouched.
  - **Offline.** `WKAppBoundDomains` (Info.plist) + `limitsNavigationsToAppBoundDomains` let the service worker run. Any new host a page fetches from must be added there (max 10).
- The app has its own storage (not Safari's): the deck comes back via Gist once the token + Gist ID are entered in Flashcards → Settings; Play progress starts fresh. `PlayCore.mergeStreak` joins streak runs across devices so a fresh install doesn't reset the streak.
- Debug: launch with `-startURL http://localhost:8766/` (serve.py) and/or `-probe 1` (logs SW, caches, voice, plan to `log show --predicate 'subsystem == "uk.clipt.nihongo"' --info`).
- Dev install: build with `-destination 'id=<udid>' -allowProvisioningUpdates`, then `xcrun devicectl device install app`. Both must run outside the Bash sandbox (keychain).
- TestFlight: App Store Connect app "日本語 Keiko" (id 6838147150), internal group "Me" with automatic distribution. To ship a Swift change, bump `CURRENT_PROJECT_VERSION` for the Nihongo target in `ios/project.yml`, run `xcodegen generate`, archive Release (`-scheme Nihongo -destination 'generic/platform=iOS' -archivePath build/Nihongo.xcarchive archive`), then `xcodebuild -exportArchive -archivePath build/Nihongo.xcarchive -exportOptionsPlist ExportOptions.plist -exportPath build/export -allowProvisioningUpdates`, all outside the sandbox.

## Things to know

- The repo is **public**. `BOOKER` in `call/restaurants.js` holds his name, phone and email on purpose (staff ask for them). Do not add anything more private.
- The Anthropic API key for the rehearsal staff lives only in the browser's localStorage. Never commit a key.
- Commit messages follow `feat(call): ...` / `fix(call): ...`.
