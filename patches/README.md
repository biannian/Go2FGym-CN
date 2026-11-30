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

Current limitation: the first localization pass covers the WebView app. Scriptable native widget drawing strings and all 800+ exercise records still need a dedicated translation pass.