# Localization overlay and patch strategy

This project deliberately does not keep a long-lived edited copy of the upstream application source.

`scripts/build.mjs` fetches the exact SHA in `upstream.json`, then applies a small, fail-closed source transformation:

1. It verifies that the upstream HTML builder and unique closing marker still exist.
2. It changes the WebView document language to `zh-CN`.
3. It injects the locale payload and `runtime/localize.js` immediately after the original WebView bootstrap script. The observer therefore starts before `window.__boot()` renders the app.
4. It changes the known AI prompt language instructions from English to Simplified Chinese.
5. It writes a single self-contained Scriptable file.

If the HTML anchors change or the known AI prompt anchors disappear, the build stops. Do not weaken these checks just to make a new upstream version build; inspect the upstream diff and update the patch intentionally.

The runtime translator only changes rendered DOM text and selected accessibility attributes. It does not mutate the exercise objects, source IDs, equipment enums, history, draft, settings, Keychain entries, image paths, or downloaded JSON.

Exercise step translations are selected by the currently displayed exercise title and the original source exercise name. Missing translations remain in English until added to `translations/exercises.zh-CN.json`.

Current coverage: the WebView app uses a DOM localization observer; the build also patches the native widget's empty state, group names, set counts, relative-day labels and footer. All 876 exercise names from the pinned free-exercise-db snapshot have Chinese names. A first batch of 713 of 3,738 exercise instruction steps is translated, with 18 complete exercise instruction sets and 411 partially translated sets. Untranslated steps deliberately fall back to the original English text. Remaining dynamic text, date formatting and exercise instructions need further translation and review.

The build also redirects the in-app update manifest and script URL to this repository's `releases.json` and `dist/Go2FGym-CN.js`. The original upstream `APP_ID` is deliberately preserved for data continuity, while the widget icon continues to use the upstream asset URL. `install-cn.js` installs the built bundle as `Go2FGym-CN.js` beside the installer.
