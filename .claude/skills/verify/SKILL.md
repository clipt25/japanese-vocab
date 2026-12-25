---
name: verify
description: "Check a change to the Japanese study pages or the call assistant by opening them in a real browser and trying to break them. Use before pushing any change to what the pages do, but not for docs or tests alone."
user-invocable: true
---

Run everything from the repository root. There is no build. A push to `main` is live, so do this first.

1. If you edited `call/`, run `node stamp-modules.js`. If you edited a shared `.js` file, bump its `?v=` as `CLAUDE.md` says.
2. Test: `node --test test/*.test.js call/test/*.test.js`
3. Serve in the background: `python3 serve.py 8766`. Don't use `python3 -m http.server`; it lets the browser keep stale modules, which blanks the page.
4. Open every page the change touches with Playwright at iPhone size (`devices['iPhone 13']`), collecting `pageerror` and console errors:
   - `index.html` and `japanese-vocab.html`: flashcards
   - `japanese-quiz.html`: Play
   - `call-assistant.html?r=<restaurant id>`: call assistant
   Use the feature as he would, finish the flow, and look at a screenshot. A blank page with no error usually means a module failed to link.
5. Try to break your change: wrong and empty answers, double taps, reload halfway, the same thing twice, a first visit with empty localStorage and a visit with saved progress, light and dark mode, quiet mode on.
6. Stop the server you started. Say what you ran and what it showed. If a page didn't load, give the error.

Never use his real Gist token or API key to test; stub those requests. Headless Chromium can't prove the microphone, spoken audio or the iPhone apps work, and the service worker ignores localhost. If the change touches any of those, list it as not checked.
