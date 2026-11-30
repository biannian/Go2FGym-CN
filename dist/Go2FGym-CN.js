// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: dumbbell;
// Go2FGym-CN localization build
// Script version: 1.25.0.7
// Upstream: gadominas/Go2FGym@240855b991e9c9fa0cb82424ee7aa82b8b398c2a (Go2FGym 1.25.0)
// Localization: zh-CN

/*
 * Go2FGym — "Go to the f***g gym". Offline home-gym exercise library and
 * workout log for Scriptable (iOS). https://github.com/gadominas/Go2FGym
 *
 * - Pick muscle groups, browse matching exercises, see a 2-frame animated
 *   demo, step-by-step instructions and your last performance.
 * - Log sets (weight + reps), rest timer, finish and save to history.
 * - Everything works offline after the one-time library download.
 * - Run it as a widget (Home Screen or Lock Screen) to see your last workout and this week's
 *   (app-blueprints · widgets: the shared frame with the Go2FGym logo tile).
 * - Opens on a 2.4 s launch screen with the Go2FGym dumbbell (app-blueprints · launch-screen).
 * - Without an AI key, a short card now and then shows what the AI coach adds (app-blueprints · ai-invitation).
 *   The BLUEPRINTS block below lists every shared blueprint this app follows (Settings › Built with).
 * - Starts safely (app-blueprints · recipe safe-startup): window first, data after, nothing saved over a file
 *   that wasn't read, a damaged file kept aside (<name>.broken-<time>.json) so saving carries on, one window
 *   at a time, and a start-up log in Settings › Updates.
 *
 * Exercise data and photos: free-exercise-db by yuhonas (public domain,
 * Unlicense) — https://github.com/yuhonas/free-exercise-db
 */

// ---------------------------------------------------------------- fixed choices
// Everything a user may want different lives in Settings (the sliders icon on the Train tab), saved in settings.json;
// see the settings defaults and the CONFIG registry further down (github.com/gadominas/app-blueprints · settings).
const LIBRARY = {
  dataUrl: "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json",
  imageBase: "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/",
};
// The two "after each workout" jobs; AI settings › What AI does turns both on or off.
const COACH = { autoAnalyze: true, autoStrava: true };

// ───────── AI invitation (app-blueprints · ai-invitation) ─────────
// What the invitation promises. Exactly three perks, each a real feature that needs a key.
const AI_INVITE = {
  title: "Give Go2FGym superpowers",            // punchy, names the app, at most 32 characters
  perks: [                                      // icon + at most 48 characters each
    { icon: "✦", text: "Workouts planned around your time and history" },
    { icon: "📋", text: "A coach's review after every workout" },
    { icon: "✍️", text: "Strava posts written in the tone you pick" },
  ],
};

// ---------------------------------------------------------------- version
// This build's version. When releasing, bump it and add a matching entry to releases.json.
const VERSION = '1.25.0.7';
const APP_ID = 'go2fgym';   // unique per app, never changes
const REPO_RAW = 'https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/';
const SCRIPT_FILE = 'dist/Go2FGym-CN.js';   // generated Chinese bundle path
const UPDATE_SNOOZE_MS = 2 * 24 * 3600 * 1000;   // "Later" = 2 days
const KC_UPDATE_SNOOZE = 'go2fgym-update-snooze';   // Keychain key, unique per app
// In a native shell (BuildIt) new versions come from the App Store or TestFlight, never from GitHub (Step 8).
const NATIVE_SHELL = (() => { try { return config.runsInNativeShell === true; } catch (e) { return false; } })();

// ── Anonymous usage counts (opt-in), sent to PostHog (app-blueprints · usage-analytics) ──
// Nothing is sent until KEY is filled in AND the person agrees. Each event carries a random install ID
// (made on this iPhone, not linked to any account), the app version and counts: never names, IDs from
// other services, text, photos or anything the app read. Events are anonymous (no person profiles).
// The key is PostHog's project key, made to sit in public apps: it can only add events.
// HOST must be the region the project lives in: PostHog's other region answers "accepted" and then drops the events.
const USAGE = { HOST: 'https://us.i.posthog.com', KEY: 'phc_yAi2PxJCRioWEKLF3uockdCf3QvyQdNABivwqpE4NCWR' };   // the shared project
const KC_INSTALL = 'go2fgym-install-id';

// ───────── Blueprints ─────────
// Shared blueprints this app was built with. One line per blueprint, in this exact shape:
// inventory tools read it without running the script, and Settings › Built with shows it.
const BLUEPRINTS = [
  { id: 'stability-patterns', name: 'Stability patterns', version: '1.0.2', since: '1.18.0' },
  { id: 'in-app-updates', name: 'In-app updates', version: '1.1.1', since: '1.18.0' },
  { id: 'settings', name: 'Settings', version: '2.0.1', since: '1.18.0' },
  { id: 'ai-configuration', name: 'AI configuration', version: '1.0.2', since: '1.18.0' },
  { id: 'launch-screen', name: 'Launch screen', version: '1.0.2', since: '1.18.0' },
  { id: 'widgets', name: 'Widgets', version: '1.1.1', since: '1.17.2' },
  { id: 'ai-invitation', name: 'AI invitation', version: '1.2.2', since: '1.18.0' },
  { id: 'audio-playback', name: 'Sound in silent mode', version: '1.0.2', since: '1.18.0' },
  { id: 'usage-analytics', name: 'Anonymous usage analytics', version: '1.1.1', since: '1.18.0' },
];
// What each blueprint is, shown when a Built with row is tapped (settings blueprint, Step 9).
// Written by `node tools/about.js` in app-blueprints from the versions in BLUEPRINTS; never edit by hand.
const BLUEPRINT_ABOUT = {
  'stability-patterns': { what: "The rules that keep the app opening on any iPhone.", does: "Uses iCloud only when this iPhone has it, keeps data on the phone otherwise, and checks the Keychain before reading from it.", drives: "Where the app keeps its data, the widget, the installer and in-app updates.", why: "A new phone, one without iCloud or one with nothing saved yet still opens the app, instead of stopping with an error." },
  'in-app-updates': { what: "The way the app offers and installs its own new versions.", does: "When the app opens it checks for a newer version, shows its three best features, and installs it with Update now; Later waits two days.", drives: "The update sheet, Settings › Updates and the installer.", why: "Fixes and features reach you without reinstalling by hand, and the app only replaces itself with a checked, newer copy." },
  'settings': { what: "The shared Settings sheet every app has.", does: "Keeps the app's look, behaviour and limits in one place; changes apply at once and survive updates.", drives: "Appearance (colours, layout, text size, font), the app's own choices, Updates, every adjustable value, and this Built with list.", why: "Nobody edits code to change a setting, and every app is set up the same familiar way." },
  'ai-configuration': { what: "How the app connects to Claude or OpenAI.", does: "Keeps your key in the iPhone Keychain, lets you pick the provider and model, tests the connection and counts the tokens each feature uses.", drives: "Settings › AI settings, every AI feature, and the ✦ AI label on everything AI wrote.", why: "Your key goes only to its own provider, you can see what AI uses, and the app still works without a key." },
  'launch-screen': { what: "The branded screen the app opens on.", does: "Shows the app's logo, name and tagline for about two and a half seconds; a tap skips it, and Reduce Motion keeps it still.", drives: "The first moment after the app opens, with the same logo as the icon and the widget.", why: "The app starts the same recognisable way every time while its page gets ready behind the screen, and the screen can never get stuck." },
  'widgets': { what: "The shared design for the app's Home Screen and Lock Screen widgets.", does: "Draws the app's logo and name, one headline figure or title, a few rows and an updated line, from the app's own data.", drives: "Every widget size, the Lock Screen versions, and the widget's settings.", why: "Widgets name their app, look like one family, say when their data is old, and never show a script error." },
  'ai-invitation': { what: "A short card that shows what AI adds to this app.", does: "While no AI key is set, it names three things AI can do here and takes you straight to adding a key; it comes back every few days at most, and Don't remind me again ends it.", drives: "The invitation at launch, and the hand-over to Settings › AI settings.", why: "Features that need a key are hidden without one, so they are easy to miss; this shows them without nagging or covering anything else." },
  'audio-playback': { what: "The rule that lets sound you asked for play with the Ring/Silent switch on.", does: "While the app reads, speaks or plays a sound you started, it tells iOS it is a media player, and gives sound back to other apps when it stops.", drives: "Reading aloud, spoken words, timer beeps and any other sound the app makes.", why: "Without it, iOS silently mutes the app while it looks as if it is playing." },
  'usage-analytics': { what: "Optional, anonymous counts of which features get used.", does: "Only after you say yes, it sends counts and fixed choices, never names, text, links or keys; turning it off stops sending and forgets the install ID.", drives: "The one-time question on the main page and Settings › Privacy.", why: "It shows what to improve next without collecting anything personal." },
};

// ---------------------------------------------------------------- storage
const fm = FileManager.local();
const ROOT = fm.joinPath(fm.documentsDirectory(), "Go2FGym");
// Move data from the pre-release "HomeGym" folder, if present.
const LEGACY = fm.joinPath(fm.documentsDirectory(), "HomeGym");
if (!fm.fileExists(ROOT) && fm.fileExists(LEGACY)) fm.move(LEGACY, ROOT);
const IMG = fm.joinPath(ROOT, "images");
const P = {
  raw: fm.joinPath(ROOT, "exercises.json"),
  meta: fm.joinPath(ROOT, "library-meta.json"),
  history: fm.joinPath(ROOT, "history.json"),
  draft: fm.joinPath(ROOT, "draft.json"),
  consent: fm.joinPath(ROOT, "disclaimer-accepted.json"),
};
for (const d of [ROOT, IMG]) if (!fm.fileExists(d)) fm.createDirectory(d, true);

// ---------------------------------------------------------------- settings (app-blueprints · settings)
// Choices live in settings.json in iCloud Drive › Scriptable › Go2FGym; workouts and the library stay where they are.
// iCloud is only touched when this script itself lives in iCloud Drive. On a phone that isn't signed in to iCloud,
// the iCloud file manager ends the script with "iCloud is not supported", and try/catch can't stop that.
const ICLOUD_OK = (() => { try { return /\/Mobile Documents\//.test(module.filename); } catch (e) { return false; } })();
const icloudFm = () => (ICLOUD_OK ? FileManager.iCloud() : null);
const sfm = icloudFm() || FileManager.local();
const SET_DIR = sfm.joinPath(sfm.documentsDirectory(), "Go2FGym");
const SP = (n) => sfm.joinPath(SET_DIR, n + ".json");
// A short start-up log on the phone (local, not iCloud): Settings › Updates › Start-up log, and on screen if opening stalls.
const LOG_PATH = FileManager.local().joinPath(FileManager.local().documentsDirectory(), APP_ID + "-startup.log");
function startLog(msg) {
  try {
    const lfm = FileManager.local(), line = new Date().toISOString().slice(11, 19) + "  " + msg;
    const old = lfm.fileExists(LOG_PATH) ? lfm.readString(LOG_PATH).split("\n").slice(-60) : [];
    lfm.writeString(LOG_PATH, old.concat(line).join("\n"));
  } catch (e) {}
}
const loadIssues = [];    // files that didn't arrive (iCloud too slow, or unreadable): never written this run
const loadRepaired = [];  // files that arrived damaged: kept aside as <name>.broken-<time>.json, then started fresh
async function load(n, def, waitMs = 10000) {
  const p = SP(n);
  if (!sfm.fileExists(p)) return def;
  let txt;
  try {
    if (sfm.isFileStoredIniCloud(p) && !sfm.isFileDownloaded(p)) {
      // iCloud can take a long time (or forever, offline): never let start-up hang on it
      await Promise.race([sfm.downloadFileFromiCloud(p), new Promise(r => Timer.schedule(waitMs, false, r))]);
      if (!sfm.isFileDownloaded(p)) { loadIssues.push(n); startLog(`iCloud didn't deliver ${n}.json in ${waitMs / 1000} s`); return def; }
    }
    txt = sfm.readString(p);
  } catch (e) { loadIssues.push(n); startLog(`Couldn't read ${n}.json: ${e}`); return def; }   // not read: never saved over
  try { return JSON.parse(txt); }
  catch (e) { keepBroken(sfm, p, n, txt); return def; }
}
// It arrived but is damaged: keep a copy next to it, then start this file fresh so saving can carry on (1.1.0).
// Without this, one damaged file stopped the app from ever saving again. The widget reads the data on every refresh
// and never saves, so a copy that's already there is not made again. The parse error isn't logged: it can quote the file.
function keepBroken(fm, p, n, txt) {
  try {
    const base = p.replace(/\.json$/, ""), dir = p.slice(0, p.lastIndexOf("/")), pre = base.slice(dir.length + 1) + ".broken-";
    let kept = false;
    try { kept = fm.listContents(dir).some(f => f.startsWith(pre) && fm.readString(fm.joinPath(dir, f)) === txt); } catch (_) {}
    if (!kept) fm.writeString(base + ".broken-" + Date.now() + ".json", txt);
    if (!loadRepaired.includes(n)) loadRepaired.push(n);
    startLog(`${n}.json was damaged (not valid JSON); ${kept ? "a copy was already kept" : "kept a copy"} and started it fresh`);
  } catch (e) { loadIssues.push(n); startLog(`${n}.json was damaged and couldn't be copied aside`); }   // no copy, no overwrite
}
// Settings that were never read are never saved over (set in loadSettings). Data files have their own guard (writeJSON, aiWrite).
let settingsOk = false;
let dataLoaded = false;   // set by loadData(): data files are only written once they were read
const write = (n, v) => {
  if (n === "settings" && !settingsOk) return false;
  try { if (!sfm.fileExists(SET_DIR)) sfm.createDirectory(SET_DIR, true); sfm.writeString(SP(n), JSON.stringify(v)); return true; }
  catch (e) { console.warn(`Couldn't save ${n}: ${e}`); return false; }
};

// Equipment the library can include; the first four are on by default.
const EQUIPMENT = ["body only", "dumbbell", "barbell", "bands", "kettlebells", "e-z curl bar", "medicine ball", "exercise ball", "foam roll", "other"];
// Defaults first, saved choices on top (loadSettings runs before the app and the widget).
const settings = {
  theme: "auto", density: "comfortable", font: "sans", textSize: 1,
  unit: "kg",
  equipment: ["body only", "dumbbell", "barbell", "bands"],
  strongman: false, olympic: false,   // exercise types that need a platform, coach or special gear
  icloudBackup: true,   // mirror history.json to iCloud Drive/Scriptable/Go2FGym-backup
  checkUpdates: true,   // offer new versions from GitHub (asks again 2 days after "Later")
  silentBeep: false,    // retired in 1.25.0: the app never plays audio itself
  restAlert: true,      // notification sound when a rest is over (plays over music, also with the phone locked)
  shareUsage: false, usageAsked: false,  // anonymous usage counts: off until the person agrees
  stravaMode: "funny",  // default tone for Strava posts
  goal: "strength",     // training goal that steers the muscle map and the next workout: run, sprint, strength, look, bb
  cfg: {},
  // aiInvite: { next, shown, later, off }   the AI invitation's schedule (internal state, no UI)
};
const saveSettings = () => write("settings", settings);
let usageQueue = [], usageTimer = null;
const usageAvailable = () => !!USAGE.KEY;
const usageOn = () => usageAvailable() && !!settings.shareUsage;
function installId() {
  if (Keychain.contains(KC_INSTALL)) return Keychain.get(KC_INSTALL);
  const id = UUID.string().toLowerCase();
  Keychain.set(KC_INSTALL, id);
  return id;
}
function track(event, props = {}) {
  if (!usageOn()) return;
  try {
    usageQueue.push({ event, timestamp: new Date().toISOString(),
      properties: Object.assign({ distinct_id: installId(), $process_person_profile: false, app: APP_ID, app_version: VERSION, $lib: APP_ID }, props) });
    if (usageQueue.length >= 25) flushUsage();
    else if (!usageTimer) usageTimer = Timer.schedule(3000, false, () => { usageTimer = null; flushUsage(); });
  } catch (e) {}
}
let usageLast = null;   // { at, events, ok, status, host, error }: shown in Settings › Privacy
async function postUsage(host, batch) {
  const r = new Request(host + '/batch/');
  r.method = 'POST'; r.timeoutInterval = 10; r.headers = { 'Content-Type': 'application/json' };
  r.body = JSON.stringify({ api_key: USAGE.KEY, batch });
  let body = '';
  try { body = await r.loadString(); } catch (e) { return { ok: false, status: 0, host, error: String(e.message || e) }; }
  const status = (r.response && r.response.statusCode) || 0;
  return { ok: status >= 200 && status < 300, status, host, error: status >= 200 && status < 300 ? '' : String(body || '').slice(0, 200) };
}
// Sends what's queued in one request. Never slows the app; if it fails, those counts are gone (and the log says why).
async function flushUsage() {
  if (!usageQueue.length) return usageLast;
  if (!usageOn()) { usageQueue = []; return usageLast; }
  const batch = usageQueue.splice(0, usageQueue.length);
  const res = await postUsage(USAGE.HOST, batch);
  usageLast = Object.assign({ at: Date.now(), events: batch.length }, res);
  try { startLog(`usage: ${batch.length} event${batch.length === 1 ? '' : 's'} → ${res.ok ? 'sent to ' + res.host.replace('https://', '') : 'not sent: ' + (res.status ? 'HTTP ' + res.status + ' ' : '') + res.error}`); } catch (e) {}
  return usageLast;
}
function usageStatus() {
  const u = usageLast;
  if (!u) return '';
  const t = new Date(u.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return u.ok ? `Last sent ${t}: ${u.events} event${u.events === 1 ? '' : 's'}, accepted (${u.host.replace('https://', '')})`
              : `Last try ${t} failed: ${u.status ? 'HTTP ' + u.status + ' ' : ''}${u.error}`;
}
function setUsage(on) {
  settings.shareUsage = !!on; settings.usageAsked = true; saveSettings();
  if (on) track('usage_opt_in');
  else { usageQueue = []; if (Keychain.contains(KC_INSTALL)) Keychain.remove(KC_INSTALL); }   // a fresh ID if switched on again
}
const skipCategories = () => [settings.strongman ? null : "strongman", settings.olympic ? null : "olympic weightlifting"].filter(Boolean);

// Every key the page may change, with its check and what closing Settings must then do.
const SET_KEYS = {
  theme: [(v) => v === "auto" || !!PALETTES[v], ""], density: [(v) => ["comfortable", "compact", "tiny"].includes(v), ""],
  font: [(v) => ["sans", "serif"].includes(v), ""], textSize: [(v) => [0.92, 1, 1.12, 1.25].includes(+v), ""],
  unit: [(v) => ["kg", "lb"].includes(v), "reload"],
  strongman: ["bool", "library"], olympic: ["bool", "library"],
  icloudBackup: ["bool", ""], checkUpdates: ["bool", ""], shareUsage: ["bool", ""], silentBeep: ["bool", ""], restAlert: ["bool", ""],
  stravaMode: [(v) => ["serious", "funny", "neutral"].includes(v), ""],
  goal: [(v) => ["run", "sprint", "strength", "look", "bb"].includes(v), ""],
};
// Returns the effect ('', 'library' or 'reload'), or null when the key or value isn't allowed.
function setSetting(k, v) {
  const s = SET_KEYS[k];
  if (!s) return null;
  if (s[0] === "bool") v = v === true || v === "true";
  else if (!s[0](v)) return null;
  if (k === "textSize") v = +v;
  settings[k] = v;
  return s[1];
}
// Equipment is a list: one switch per item, at least one kept on.
function toggleEquipment(name) {
  if (!EQUIPMENT.includes(name)) return null;
  const on = settings.equipment.includes(name);
  if (on && settings.equipment.length === 1) return null;
  settings.equipment = on ? settings.equipment.filter((x) => x !== name) : EQUIPMENT.filter((x) => x === name || settings.equipment.includes(x));
  return "library";
}

async function loadSettings() {
  const saved = await load("settings", null);
  settingsOk = !loadIssues.includes("settings");   // settings that were never read are never saved over
  if (saved) Object.assign(settings, saved);
  if (!settings.audioMix1) {   // 1.18.1: never take other apps' audio unless asked; the old default was on
    settings.silentBeep = false;
    settings.audioMix1 = true;
    if (saved && settingsOk) saveSettings();
  }
  const d = { theme: "auto", density: "comfortable", font: "sans", textSize: 1, unit: "kg", stravaMode: "funny" };
  for (const k of Object.keys(d)) if (setSetting(k, settings[k]) === null) settings[k] = d[k];
  settings.equipment = Array.isArray(settings.equipment) ? EQUIPMENT.filter((x) => settings.equipment.includes(x)) : [];
  if (!settings.equipment.length) settings.equipment = ["body only", "dumbbell", "barbell", "bands"];
  settings.cfg = settings.cfg && typeof settings.cfg === "object" ? settings.cfg : {};
  if (!saved) saveSettings();
}

// Everything tunable lives here; the Settings screen edits these (stored in settings.cfg, defaults below).
const CONFIG = [
  ["Timing", [
    { k: "restSeconds", label: "Rest timer", help: "Started after each set you tick off", unit: "s", def: 90, min: 30, max: 300, step: 15 },
  ]],
  ["Downloads", [
    { k: "parallelDownloads", label: "Photos downloaded at once", help: "Higher is faster but heavier on the network", unit: "", def: 6, min: 1, max: 12, step: 1 },
  ]],
  ["Widget", [
    { k: "widgetRefreshMin", label: "Ask iOS to refresh every", help: "iOS decides the exact timing", unit: "min", def: 30, min: 15, max: 240, step: 15 },
    { k: "widgetStaleMin", label: "Mark the widget as out of date after", help: "Older data shows \"Updated …\" in amber", unit: "min", def: 720, min: 60, max: 2880, step: 60 },
  ]],
];
const CFG_FLAT = CONFIG.flatMap(([, items]) => items);
const cfgDef = (k) => CFG_FLAT.find((x) => x.k === k);
const cfg = (k) => { const v = settings.cfg && settings.cfg[k]; return v === undefined ? cfgDef(k).def : v; };
function setCfg(k, v) {
  const d = cfgDef(k);
  if (!d) return "Unknown setting";
  settings.cfg = settings.cfg || {};
  if (v === null) { delete settings.cfg[k]; return ""; }   // Reset
  v = Number(String(v).replace(",", "."));   // accept a decimal comma
  if (!isFinite(v)) v = d.def;
  v = Math.min(d.max, Math.max(d.min, v));
  v = d.step < 1 ? Math.round(v / d.step) * d.step : Math.round(v);
  v = Number(v.toFixed(2));
  if (v === d.def) delete settings.cfg[k]; else settings.cfg[k] = v;   // store only what differs
  return "";
}

// Six palettes on the shared colour tokens. Go2FGym red is the accent in all of them; done (the green tick)
// and iron (the darkest plate) are this app's own extra colours. The other plate colours are fixed artwork.
const PALETTES = {
  ink:      { paper: "#E8EBEE", sheet: "#FFFFFF", ink: "#14181C", ink2: "#363D44", muted: "#5A636C", rule: "#D2D7DC", signal: "#C8102E", signalWash: "#F8DDE1", amber: "#9A6200", amberWash: "#FDF0D2", danger: "#B3261E", done: "#2E8B3E", iron: "#2A2E33", scheme: "light" },
  sepia:    { paper: "#F3EAD6", sheet: "#FBF5E6", ink: "#2A1F14", ink2: "#4B3B2A", muted: "#73604A", rule: "#E1D3B5", signal: "#B5122C", signalWash: "#F3D8D2", amber: "#A16207", amberWash: "#F6E5BF", danger: "#9F1239", done: "#3F7A3A", iron: "#3A2F25", scheme: "light" },
  mint:     { paper: "#F1F6F3", sheet: "#FFFFFF", ink: "#0D2318", ink2: "#2C4A3B", muted: "#556D60", rule: "#D3E2D9", signal: "#C8102E", signalWash: "#F8DDE1", amber: "#B45309", amberWash: "#FBEED8", danger: "#B91C1C", done: "#15803D", iron: "#22302A", scheme: "light" },
  contrast: { paper: "#FFFFFF", sheet: "#FFFFFF", ink: "#000000", ink2: "#111111", muted: "#333333", rule: "#9A9A9A", signal: "#A30020", signalWash: "#FFE0E5", amber: "#7A4B00", amberWash: "#FFEEC2", danger: "#A30000", done: "#006B2E", iron: "#000000", scheme: "light" },
  slate:    { paper: "#1C2128", sheet: "#22272E", ink: "#E6EDF3", ink2: "#C5CED8", muted: "#9AA5B1", rule: "#373E47", signal: "#F0485F", signalWash: "#3D1E25", amber: "#E3B341", amberWash: "#3A2F12", danger: "#FF8A7A", done: "#45AD59", iron: "#12161B", scheme: "dark" },
  night:    { paper: "#16191C", sheet: "#22272B", ink: "#EEF1F4", ink2: "#CDD3D9", muted: "#9AA4AD", rule: "#353B41", signal: "#E8344B", signalWash: "#3A1A20", amber: "#F5C04A", amberWash: "#2D240C", danger: "#FF8F7A", done: "#45AD59", iron: "#0F1113", scheme: "dark" },
};
const PALETTE_CSS = Object.entries(PALETTES).map(([k, p]) => `[data-theme=${k}]{--paper:${p.paper};--sheet:${p.sheet};--ink:${p.ink};--ink-2:${p.ink2};--muted:${p.muted};--rule:${p.rule};--signal:${p.signal};--signal-wash:${p.signalWash};--amber:${p.amber};--amber-wash:${p.amberWash};--danger:${p.danger};--done:${p.done};--p-iron:${p.iron};--brand-f:${p.scheme === "dark" ? "#A3E635" : "#4D7C0F"};color-scheme:${p.scheme}}`).join("\n");

// The look for the first paint, so the page never flashes the default palette (the page keeps Auto live afterwards).
function lookState() {
  return { theme: settings.theme, density: settings.density, font: settings.font, textSize: settings.textSize,
           shown: settings.theme === "auto" ? (Device.isUsingDarkAppearance() ? "night" : "ink") : settings.theme };
}

// What the Settings sheet shows. Keys never go to the page: AI settings has its own sheet.
function settingsState() {
  return {
    settings: Object.assign(Object.fromEntries(Object.keys(SET_KEYS).map((k) => [k, settings[k]])), { equipment: settings.equipment }),
    equipmentAll: EQUIPMENT,
    icloudOk: !!icloudFm(),   // stability-patterns: iCloud-only features say so without iCloud
    cfg: Object.fromEntries(CFG_FLAT.map((d) => [d.k, cfg(d.k)])),
    cfgSchema: CONFIG.map(([title, items]) => ({ title, items })),
    palettes: PALETTES, version: VERSION, nativeShell: NATIVE_SHELL, appName: "Go2FGym",
    blueprints: BLUEPRINTS, blueprintAbout: BLUEPRINT_ABOUT,
    hasKey: !!aiKey(), aiStatus: aiStatusLine(),
    usageAvailable: usageAvailable(), usageStatus: usageStatus(),
  };
}

// Bump when the disclaimer text changes materially, so users accept it again.
const DISCLAIMER_VERSION = 2;

const J = (v) => JSON.stringify(v).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

// Your own data on this iPhone: read in loadData(), and only written once it was read, so a failed read is never saved over.
// The exercise library (exercises.json, library-meta.json, photos) is a download, not your data: it can always be fetched again.
const USER_FILES = [P.history, P.draft, P.consent];
// A file that couldn't be read is never written this run (loadIssues). One that was read but is damaged is kept aside
// as <name>.broken-<time>.json and started fresh (keepBroken, loadRepaired), so saving carries on.
function readJSON(path, fallback) {
  if (!fm.fileExists(path)) return fallback;
  const user = USER_FILES.includes(path), n = fm.fileName(path);
  let txt;
  try { txt = fm.readString(path); }
  catch (e) {
    console.error(`Could not read ${path}: ${e}`);
    if (user) { loadIssues.push(n); startLog(`Couldn't read ${n}.json: ${e}`); }
    return fallback;
  }
  try { return JSON.parse(txt); }
  catch (e) {
    console.error(`${path} is not valid JSON`);   // the parser's message can quote the file, so it isn't logged
    if (user) keepBroken(fm, path, n, txt);   // the library is a download: it can always be fetched again
    return fallback;
  }
}
function writeJSON(path, value) {
  if (USER_FILES.includes(path) && !dataLoaded) return;   // never save over data that was never read
  fm.writeString(path, JSON.stringify(value));
}
function imgPath(rel) {
  return fm.joinPath(IMG, rel.replace(/\//g, "__"));
}

function icloudDir() {
  try {
    const ic = icloudFm();
    if (!ic) return null;
    const dir = ic.joinPath(ic.documentsDirectory(), "Go2FGym-backup");
    if (!ic.fileExists(dir)) ic.createDirectory(dir, true);
    return { ic, dir };
  } catch (e) {
    return null;
  }
}

function loadHistory() {
  const h = readJSON(P.history, null);
  return h && Array.isArray(h.sessions) ? h : { version: 1, sessions: [] };
}
function saveHistory(h) {
  if (!dataLoaded) return;   // a history that wasn't read is never saved, here or over the iCloud backup
  h.sessions.sort((a, b) => a.start.localeCompare(b.start));
  writeJSON(P.history, h);
  if (!settings.icloudBackup) return;
  const c = icloudDir();
  if (c) {
    try {
      c.ic.writeString(c.ic.joinPath(c.dir, "history.json"), JSON.stringify(h, null, 1));
    } catch (e) {
      console.log(`iCloud backup skipped: ${e}`);
    }
  }
}
// Restores history.json from the iCloud backup when it's missing, or (damaged = true) when it was damaged and has
// been kept aside. True when the backup's text was written to history.json.
async function restoreFromBackupIfNeeded(waitMs = 10000, damaged = false) {
  if (fm.fileExists(P.history) && !damaged) return false;
  const c = icloudDir();
  if (!c) return false;
  let p = c.ic.joinPath(c.dir, "history.json");
  const legacy = c.ic.joinPath(c.ic.joinPath(c.ic.documentsDirectory(), "HomeGym-backup"), "history.json");
  if (!c.ic.fileExists(p) && c.ic.fileExists(legacy)) p = legacy;
  try {
    if (c.ic.fileExists(p)) {
      if (!c.ic.isFileDownloaded(p)) {
        // iCloud can take a long time (or forever, offline): never let start-up hang on it. Until the backup is in,
        // history counts as unread, so a new workout can't replace the backup with a history of one.
        await Promise.race([c.ic.downloadFileFromiCloud(p), new Promise(r => Timer.schedule(waitMs, false, r))]);
        if (!c.ic.isFileDownloaded(p)) { loadIssues.push("history"); startLog(`iCloud didn't deliver the history backup in ${waitMs / 1000} s`); return false; }
      }
      fm.writeString(P.history, c.ic.readString(p));
      startLog("history restored from the iCloud backup");
      return true;
    }
  } catch (e) {
    console.log(`No backup restored: ${e}`);
  }
  return false;
}

// Data is read in loadData(): the app shows its first screen before reading it (the library alone is several MB,
// and the backup may have to come from iCloud). Code that runs before sees empty data, never undefined.
let lib = [], libById = {};                         // the exercise library, built from exercises.json and your equipment
let history = { version: 1, sessions: [] };         // your workouts
let draft = null, meta = null, consent = null;      // the workout in progress, the library's download date, the disclaimer
// The widget passes true: it reads only the workouts, and never restores (a widget run never writes).
async function loadData(forWidget = false) {
  loadIssues.length = 0;   // loadRepaired is kept, so a damaged settings.json (read before this) still gets its toast
  if (!forWidget) await restoreFromBackupIfNeeded();
  history = loadHistory();
  if (!forWidget && loadRepaired.includes("history")) {
    // history.json was damaged and is kept aside: the iCloud backup comes before a fresh start.
    loadRepaired.splice(loadRepaired.indexOf("history"), 1);
    if (await restoreFromBackupIfNeeded(10000, true)) history = loadHistory();   // a damaged backup is kept aside in turn
    else if (!loadIssues.includes("history")) loadRepaired.push("history");      // no backup: started fresh
  }
  if (!forWidget) {
    draft = readJSON(P.draft, null);
    consent = readJSON(P.consent, null);
    meta = readJSON(P.meta, null);
    Object.assign(aiSettings, aiLoad("ai-settings", {}));
    usage = aiLoad("usage", usage);
    lib = buildLibrary();
    libById = Object.fromEntries(lib.map((e) => [e.id, e]));
  }
  dataLoaded = loadIssues.length === 0;   // anything missing: show what we have, save nothing over it
}

function toCSV(h) {
  const rows = [["date", "workout_id", "muscle_groups", "exercise", "set", `weight_${settings.unit}`, "reps"]];
  for (const s of h.sessions)
    for (const en of s.entries)
      en.sets.forEach((x, i) =>
        rows.push([s.start.slice(0, 10), s.id, (s.groups || []).join(" "), en.name, i + 1, x.w == null ? "" : x.w, x.r])
      );
  return rows
    .map((r) =>
      r
        .map((c) => {
          c = String(c);
          return /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c;
        })
        .join(",")
    )
    .join("\n");
}

// ---------------------------------------------------------------- widget data (app-blueprints · widgets)
// Muscle → group, as GROUPS in the page (webApp can't share code with this side), so the widget names a workout's groups like the app does.
const W_GROUPS = [
  ["Chest", ["chest"]], ["Back", ["lats", "middle back", "lower back", "traps"]],
  ["Legs", ["quadriceps", "hamstrings", "calves", "adductors", "abductors"]], ["Shoulders", ["shoulders", "neck"]],
  ["Arms", ["biceps", "triceps", "forearms"]], ["Glutes", ["glutes"]], ["Core", ["abdominals"]],
];
const dayStartMs = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const weekStartMs = (t) => { const d = new Date(dayStartMs(t)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };

// One workout as the widget needs it: when it started, its muscle groups (from its exercises, else the groups picked) and its sets.
function widgetWorkout(s, byId) {
  const names = new Set();
  for (const en of s.entries || []) {
    const pm = byId && byId[en.id] ? (byId[en.id].pm || [])[0] : null;
    const g = pm && W_GROUPS.find(([, ms]) => ms.includes(pm));
    if (g) names.add(g[0]);
  }
  if (!names.size) (s.groups || []).forEach((k) => names.add(String(k).charAt(0).toUpperCase() + String(k).slice(1)));
  return {
    start: Date.parse(s.start),
    groups: W_GROUPS.map(([n]) => n).filter((n) => names.has(n)),
    sets: (s.entries || []).reduce((n, en) => n + (en.sets || []).length, 0),
  };
}
// The widget's snapshot: the last workout and this week's (start, groups, number of sets; no weights or notes).
function widgetSnapshot(history, byId) {
  const monday = weekStartMs(Date.now());
  const desc = history.sessions.slice().sort((a, b) => b.start.localeCompare(a.start));
  return { workouts: desc.filter((s, i) => i === 0 || Date.parse(s.start) >= monday).slice(0, 14).map((s) => widgetWorkout(s, byId)) };
}

// Go2FGym: the last workout, then the rest of this week. Reads the snapshot the app saves; before the app has saved one
// (the first widget run after updating), it uses the workout log loadData(true) read. Read only: never writes, prunes or migrates.
async function widgetModel() {
  const snap = readWidget();
  let list = snap && Array.isArray(snap.workouts) ? snap.workouts : history.sessions.map((s) => widgetWorkout(s, null));
  list = list.filter((x) => x && isFinite(x.start)).sort((a, b) => b.start - a.start);
  const last = list[0];
  const groupLabel = (groups) => groups.map((name) => ({ Chest: "胸部", Back: "背部", Legs: "腿部", Shoulders: "肩部", Arms: "手臂", Glutes: "臀部", Core: "核心" }[name] || name)).join("、");
  if (!last) return { empty: "还没有训练记录。点击开始训练。" };
  const monday = weekStartMs(Date.now());
  const week = list.filter((x) => x.start >= monday);
  const ago = Math.round((dayStartMs(Date.now()) - dayStartMs(last.start)) / 864e5);
  const sets = (n) => n + " 组";
  const f = new DateFormatter();
  f.dateFormat = "EEE";
  const rows = week.filter((x) => x !== last).map((x) => ({ text: groupLabel(x.groups) || "训练", sub: f.string(new Date(x.start)) + " · " + sets(x.sets) }));
  const fam = config.widgetFamily || "medium";
  if (fam !== "small" && fam !== "medium" && !fam.startsWith("accessory")) {   // large: the week as dots, Monday to Sunday
    const trained = new Set(week.map((x) => dayStartMs(x.start)));
    const dots = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return trained.has(d.getTime()) ? "●" : "○"; });
    rows.unshift({ text: dots.join(" "), sub: "本周（周一至周日）", tone: "accent" });
  }
  return {
    kicker: ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : ago + " 天前",
    title: groupLabel(last.groups) || "训练",
    caption: sets(last.sets),
    rows,
    footer: "本周 " + week.length + " 次训练",
  };
}

// ---------------------------------------------------------------- library
function isHomeExercise(e) {
  const eq = e.equipment || "body only";
  return settings.equipment.includes(eq) && !skipCategories().includes(e.category);
}

function buildLibrary() {
  const raw = readJSON(P.raw, null);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isHomeExercise).map((e) => {
    const img = e.images || [];
    return {
      id: e.id,
      n: e.name,
      lv: e.level,
      eq: e.equipment || "body only",
      mech: e.mechanic,
      force: e.force,
      cat: e.category,
      pm: e.primaryMuscles || [],
      sm: e.secondaryMuscles || [],
      ins: e.instructions || [],
      img,
      has: img.length > 0 && fm.fileExists(imgPath(img[0])),
    };
  });
}
const forWeb = (lib) => lib.map(({ img, ...rest }) => rest);

async function syncLibrary(report) {
  await report({ phase: "Downloading exercise list", done: 0, total: 0 });
  const req = new Request(LIBRARY.dataUrl);
  req.timeoutInterval = 60;
  const all = await req.loadJSON();
  if (!Array.isArray(all) || !all.length) throw new Error("The exercise list came back empty. Check your connection and try again.");
  writeJSON(P.raw, all);

  const jobs = [];
  for (const e of all.filter(isHomeExercise))
    for (const rel of e.images || []) {
      const local = imgPath(rel);
      if (!fm.fileExists(local)) jobs.push({ rel, local });
    }

  let done = 0;
  let failed = 0;
  const total = jobs.length;
  await report({ phase: "Downloading photos", done, total });
  for (let i = 0; i < jobs.length; i += cfg("parallelDownloads")) {
    const batch = jobs.slice(i, i + cfg("parallelDownloads"));
    await Promise.all(
      batch.map(async (j) => {
        try {
          const r = new Request(LIBRARY.imageBase + encodeURI(j.rel));
          r.timeoutInterval = 30;
          const data = await r.load();
          if (data && r.response && r.response.statusCode === 200) fm.write(j.local, data);
          else failed++;
        } catch (e) {
          failed++;
        }
        done++;
      })
    );
    await report({ phase: "Downloading photos", done, total });
  }
  const meta = { syncedAt: new Date().toISOString(), failed };
  writeJSON(P.meta, meta);
  return meta;
}

// ---------------------------------------------------------------- in-app updates
// Compares "1.10.0" and "1.9.2" as numbers: returns 1, 0 or -1.
function cmpVer(a, b) {
  const pa = String(a).split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function updateSnoozed() {
  try {
    return Keychain.contains(KC_UPDATE_SNOOZE) && Date.now() < +Keychain.get(KC_UPDATE_SNOOZE);
  } catch (e) {
    return false;
  }
}
function snoozeUpdate() {
  Keychain.set(KC_UPDATE_SNOOZE, String(Date.now() + UPDATE_SNOOZE_MS));
}
function clearUpdateSnooze() {
  if (Keychain.contains(KC_UPDATE_SNOOZE)) Keychain.remove(KC_UPDATE_SNOOZE);
}

// Never throws and never blocks: any failure just means no update is offered this time.
async function checkForUpdate() {
  if (NATIVE_SHELL) return null;   // Step 8: updates come through the App Store
  if (!settings.checkUpdates || updateSnoozed()) return null;
  try {
    const req = new Request(`${REPO_RAW}releases.json?t=${Date.now()}`);
    req.timeoutInterval = 10;
    const data = await req.loadJSON();
    if (!data || !Array.isArray(data.releases)) return null;
    const newer = data.releases
      .filter((r) => r && r.version && cmpVer(r.version, VERSION) > 0)
      .sort((x, y) => cmpVer(y.version, x.version));
    if (!newer.length) return null;
    // The newest release's highlights first, topped up from older versions the user skipped.
    const highlights = [];
    newer.forEach((r) => (r.highlights || []).forEach((h) => {
      if (highlights.length < 3 && h && h.title) highlights.push(h);
    }));
    return {
      current: VERSION, latest: newer[0].version, title: newer[0].title || "",
      skipped: newer.length, highlights, script: data.script || SCRIPT_FILE,
    };
  } catch (e) {
    console.log(`Update check skipped: ${e}`);
    return null;
  }
}

async function applyUpdate(info) {
  if (NATIVE_SHELL) throw new Error('This app is updated through the App Store.');   // Step 8: never download code
  const req = new Request(`${REPO_RAW}${encodeURI((info && info.script) || SCRIPT_FILE)}?t=${Date.now()}`);
  req.timeoutInterval = 30;
  const code = await req.loadString();
  const okStatus = req.response && req.response.statusCode === 200;
  const m = code && code.match(/const VERSION = '([^']+)'/);
  // 1. A real script for THIS app, not an error page or another project's file
  if (!okStatus || !m || !code.includes(`const APP_ID = '${APP_ID}'`)) {
    throw new Error("The download didn't look right. Try again later.");
  }
  // 2. Actually newer: GitHub's cache can serve the old file for a few minutes after a release
  if (cmpVer(m[1], VERSION) <= 0) {
    throw new Error("GitHub is still serving the old version. Try again in a few minutes.");
  }
  // 3. Write it where the running script lives (iCloud or on the phone)
  const path = module.filename;
  let target = FileManager.local();
  try {
    const ic = icloudFm();
    if (ic && path.startsWith(ic.documentsDirectory())) target = ic;
  } catch (e) {
    /* iCloud off */
  }
  target.writeString(path, code);
  return m[1]; // the version now installed
}

// ─────────────── AI configuration ───────────────
// Follows github.com/gadominas/app-blueprints · blueprints/ai-configuration.md (reference: BlogPulse.js).
// Every AI request goes through aiCall. Keys live in the iOS Keychain only; the page sees them masked.

// AI providers. Keychain names are unique per app; models are defaults until the user picks one.
const AI = {
  anthropic: { key: "GO2FGYM_ANTHROPIC_KEY", model: "claude-haiku-5-5" },
  openai:    { key: "GO2FGYM_OPENAI_KEY",    model: "gpt-5.4-mini" },
};
const PROVIDERS = { anthropic: "Claude", openai: "OpenAI" };

// AI settings and token usage live in their own small JSON files on this iPhone (never the keys).
const aiFm = FileManager.local();
const aiPath = name => aiFm.joinPath(aiFm.documentsDirectory(), "go2fgym-" + name + ".json");
// Both are read in loadData() and, like your workouts, only written once they were read.
// One that was read but is damaged is kept aside as go2fgym-<name>.broken-<time>.json and started fresh (loadRepaired).
function aiLoad(name, fallback) {
  const p = aiPath(name);
  if (!aiFm.fileExists(p)) return fallback;
  let txt;
  try { txt = aiFm.readString(p); }
  catch (e) { console.log("AI: couldn't read " + name + ": " + e); loadIssues.push(name); startLog(`Couldn't read go2fgym-${name}.json: ${e}`); return fallback; }
  try { return JSON.parse(txt); }
  catch (e) { console.log("AI: " + name + " is not valid JSON"); keepBroken(aiFm, p, name, txt); return fallback; }
}
function aiWrite(name, data) {
  if (!dataLoaded) return;   // never save over AI settings or usage that were never read
  try { aiFm.writeString(aiPath(name), JSON.stringify(data)); } catch (e) { console.log("AI: couldn't save " + name + ": " + e); }
}
const aiSettings = {
  aiProvider: "anthropic",   // the provider marked "In use"
  ai: true,                  // background AI jobs on/off ("What AI does")
  // model:  { anthropic: "…", openai: "…" }   set when the user picks a model
  // models: { anthropic: { at, list: [{ id, name }] }, openai: … }   cached model lists
};   // the saved file is merged in by loadData()
const saveAiSettings = () => aiWrite("ai-settings", aiSettings);

const keyFor   = p => Keychain.contains(AI[p].key) ? Keychain.get(AI[p].key) : null;
const aiKey    = () => keyFor(aiSettings.aiProvider);   // the key of the provider in use
const modelFor = p => (aiSettings.model && aiSettings.model[p]) || AI[p].model;
const maskKey  = k => k ? (k.length > 14 ? k.slice(0, 7) + "…" + k.slice(-4) : "…" + k.slice(-4)) : null;

// Run once at start: move a key an earlier version stored elsewhere, then use whichever provider has a key.
function aiMigrate(oldKeyNames, oldModel) {
  for (const old of oldKeyNames || []) {
    if (!Keychain.contains(old)) continue;
    if (!Keychain.contains(AI.openai.key)) Keychain.set(AI.openai.key, Keychain.get(old));
    Keychain.remove(old);
    if (!keyFor("anthropic")) aiSettings.aiProvider = "openai";   // use the key that now exists
  }
  if (oldModel && !(aiSettings.model && aiSettings.model.openai)) aiSettings.model = Object.assign({}, aiSettings.model, { openai: oldModel });
  if (!PROVIDERS[aiSettings.aiProvider]) aiSettings.aiProvider = "anthropic";
  if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
  saveAiSettings();
}

async function askKey(p) {
  const cur = keyFor(p);
  const al = new Alert();
  al.title = `${PROVIDERS[p]} API key`;
  al.message = cur ? `The saved key ends in …${cur.slice(-4)}. Paste a new key to replace it.`
                   : "Paste your API key. It's stored in the iOS Keychain on this device only.";
  al.addSecureTextField(p === "openai" ? "sk-…" : "sk-ant-…", "");
  al.addAction("Save key");
  al.addCancelAction("Cancel");
  if (await al.present() !== 0) return false;
  const v = al.textFieldValue(0).trim();
  if (!v) return false;
  Keychain.set(AI[p].key, v);
  if (!aiKey()) aiSettings.aiProvider = p;   // first key saved: use that provider
  return true;
}

function removeKey(p) {
  if (Keychain.contains(AI[p].key)) Keychain.remove(AI[p].key);
}

// The only way the app calls AI. feature: a short tag for the usage table.
// provider: defaults to the one in use; "Test connection" passes the card's provider.
async function aiCall(system, user, maxTokens = 2500, feature = "other", provider = aiSettings.aiProvider) {
  const key = keyFor(provider);
  if (!key) throw new Error(`No ${PROVIDERS[provider]} key saved`);
  const openai = provider === "openai", model = modelFor(provider);
  const r = new Request(openai ? "https://api.openai.com/v1/chat/completions" : "https://api.anthropic.com/v1/messages");
  r.method = "POST";
  r.timeoutInterval = 90;
  if (openai) {
    r.headers = { "Authorization": "Bearer " + key, "Content-Type": "application/json" };
    r.body = JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: user }] });
  } else {
    r.headers = { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" };
    r.body = JSON.stringify({ model, max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] });
  }
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "AI request failed");
  const u = j.usage || {};
  recordUsage(provider, model, feature,
    openai ? (u.prompt_tokens || 0) : (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
    openai ? (u.completion_tokens || 0) : (u.output_tokens || 0));
  return openai ? ((j.choices && j.choices[0] && j.choices[0].message.content) || "")
                : (j.content || []).map(c => c.text || "").join("");
}

// For prompts that ask for JSON: tolerate code fences and stray text around it.
function parseJSON(txt) {
  const s = String(txt).replace(/```json|```/g, "").trim();
  const a = s.search(/[\[{]/), b = Math.max(s.lastIndexOf("}"), s.lastIndexOf("]"));
  return JSON.parse(s.slice(a, b + 1));
}

// Token usage, counted from what the provider reports, per provider, model, feature and local day.
var usage = { since: Date.now(), p: {} };   // read in loadData()
const aiDayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function recordUsage(provider, model, feature, tin, tout) {
  const P = usage.p[provider] = usage.p[provider] || { calls: 0, in: 0, out: 0, models: {}, features: {}, days: {} };
  const b = (o, k) => o[k] = o[k] || { calls: 0, in: 0, out: 0 };
  for (const x of [P, b(P.models, model), b(P.features, feature), b(P.days, aiDayKey())]) {
    x.calls++; x.in += tin; x.out += tout;
  }
  const days = Object.keys(P.days).sort();
  while (days.length > 400) delete P.days[days.shift()];   // keep about 13 months of days
  aiWrite("usage", usage);   // save after every call: the app can be closed at any moment
}

function resetUsage() { usage = { since: Date.now(), p: {} }; aiWrite("usage", usage); }

// The models the user's own key can call, newest first; cached so the menu works offline.
async function fetchModels(p) {
  const key = keyFor(p);
  if (!key) throw new Error(`Add a ${PROVIDERS[p]} key first`);
  const r = new Request(p === "openai" ? "https://api.openai.com/v1/models" : "https://api.anthropic.com/v1/models?limit=100");
  r.headers = p === "openai" ? { "Authorization": "Bearer " + key } : { "x-api-key": key, "anthropic-version": "2023-06-01" };
  r.timeoutInterval = 20;
  const j = await r.loadJSON();
  if (j.error) throw new Error(j.error.message || "Couldn't load models");
  let list = (j.data || []).map(m => ({
    id: m.id, name: m.display_name || m.id,
    t: m.created_at ? Date.parse(m.created_at) : (m.created || 0) * 1000,
  }));
  // OpenAI lists every model the key can reach; keep only the ones that write text.
  if (p === "openai") list = list.filter(m => /^(gpt-|o\d|chatgpt-)/.test(m.id)
    && !/(audio|realtime|tts|transcribe|image|search|embedding|instruct|moderation)/.test(m.id));
  list.sort((a, b) => b.t - a.t);
  aiSettings.models = aiSettings.models || {};
  aiSettings.models[p] = { at: Date.now(), list: list.map(m => ({ id: m.id, name: m.name })) };
  saveAiSettings();
  return list.length;
}

// Bridge actions from the AI settings sheet. Returns the toast to show ("" for none).
const AI_ACTIONS = ["aistate", "aikey", "airm", "aiprov", "aimodels", "aimodel", "aitest", "usagereset", "aitoggle"];
async function aiAction(head, m) {
  const P = PROVIDERS[m.v] ? m.v : aiSettings.aiProvider;
  let msg = "";
  switch (head) {
    case "aikey":
      if (await askKey(P)) {
        aiSettings.ai = true; saveAiSettings();
        try { const n = await fetchModels(P); msg = `${PROVIDERS[P]} key saved — ${n} models available`; }
        catch (e) { msg = `Key saved, but checking it failed: ${String(e.message || e).slice(0, 70)}`; }
      }
      break;
    case "airm": removeKey(P); msg = `${PROVIDERS[P]} key removed`;
      if (!aiKey()) { const other = Object.keys(PROVIDERS).find(p => keyFor(p)); if (other) aiSettings.aiProvider = other; }
      aiInviteKeyRemoved();   // AI invitation: no key left, so invite again from the next launch
      break;
    case "aiprov": if (PROVIDERS[m.v] && keyFor(m.v)) aiSettings.aiProvider = m.v; break;
    case "aimodels":
      try { const n = await fetchModels(P); msg = `${n} ${PROVIDERS[P]} models found`; }
      catch (e) { msg = String(e.message || e).slice(0, 90); }
      break;
    case "aimodel":
      if (PROVIDERS[m.p] && m.v) { aiSettings.model = aiSettings.model || {}; aiSettings.model[m.p] = m.v; msg = `${PROVIDERS[m.p]} now uses ${m.v}`; }
      break;
    case "aitest": {
      const t0 = Date.now();
      try {
        await aiCall("Reply with the single word OK.", "Connection test.", 10, "test", P);
        msg = `${PROVIDERS[P]} works — ${modelFor(P)} answered in ${((Date.now() - t0) / 1000).toFixed(1)} s`;
      } catch (e) { msg = `${PROVIDERS[P]} test failed: ${String(e.message || e).slice(0, 80)}`; }
      break;
    }
    case "usagereset": resetUsage(); msg = "Usage counters reset"; break;
    case "aitoggle": aiSettings.ai = !aiSettings.ai; break;
  }
  saveAiSettings();
  return msg;
}

// What the page gets. Keys appear only masked.
function aiClientState() {
  return {
    provider: aiSettings.aiProvider,
    keys:  Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, maskKey(keyFor(p))])),
    model: Object.fromEntries(Object.keys(PROVIDERS).map(p => [p, modelFor(p)])),
    models: aiSettings.models || {}, usage, today: aiDayKey(),
    ai: aiSettings.ai, hasKey: !!aiKey(),
  };
}
// One-line status for the app's Settings row: "Claude — claude-haiku-5-5 — 12.4k tokens used".
function aiStatusLine() {
  if (!aiKey()) return "";
  const P = usage.p[aiSettings.aiProvider];
  return `${PROVIDERS[aiSettings.aiProvider]} — ${modelFor(aiSettings.aiProvider)}` +
    (P && P.calls ? ` — ${aiFmtN(P.in + P.out)} tokens used` : "");
}
const aiFmtN = n => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
// ─────────────── end of AI configuration ───────────────

// ─────────────── AI invitation (app-blueprints · ai-invitation) ───────────────
// When it may appear. Its state lives in settings.json as settings.aiInvite (no UI of its own).
const INVITE_DAY = 864e5;
const INVITE_GAP = 3;          // days between invitations (about twice a week)
const INVITE_GAP_SLOW = 7;     // days between invitations after the 4th "Later"
function aiInviteDue(now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (aiKey()) return false;   // a key means AI is on: nothing to invite to
  if (s.off) return false;     // "Don't remind me again"
  return now >= (s.next || 0); // from the very first launch (right after install), then at most every 3 days
}
// Removing the last key turns AI off: invite again from the next launch (called in the "airm" action).
function aiInviteKeyRemoved() {
  if (aiKey()) return;
  const s = settings.aiInvite || (settings.aiInvite = {});
  s.next = 0; saveSettings();
}
// The page reports what happened: "shown", "open", "later" or "never".
function aiInviteNote(what, now = Date.now()) {
  const s = settings.aiInvite || (settings.aiInvite = {});
  if (what === "shown") { s.shown = (s.shown || 0) + 1; s.next = now + INVITE_GAP * INVITE_DAY; }
  else if (what === "later") { s.later = (s.later || 0) + 1; s.next = now + (s.later >= 4 ? INVITE_GAP_SLOW : INVITE_GAP) * INVITE_DAY; }
  else if (what === "never") s.off = true;
  else return;   // "open": the AI sheet takes over; "shown" already set the next date
  saveSettings();
}
// One offer per launch, and an update wins: called once the update check has settled (bootApp).
function inviteIfDue() {
  if (!pendingUpdate && aiInviteDue()) js(`window.__aiInvite && window.__aiInvite(${JSON.stringify(AI_INVITE)})`);
}
// ─────────────── end of AI invitation ───────────────

// ---------------------------------------------------------------- AI coach
// The web UI builds the prompt and JSON schema; the request goes through aiCall, so keys never leave Scriptable.
async function aiCoach(p) {
  if (!aiKey()) return { needKey: true };
  const provider = aiSettings.aiProvider;
  const system = `${p.instructions}\n\nReply with JSON only, no other text, matching this JSON schema:\n${JSON.stringify(p.schema)}`;
  const text = await aiCall(system, p.input, 4000, p.name || "other");
  try {
    return { data: parseJSON(text), by: PROVIDERS[provider] };
  } catch (e) {
    throw new Error("The AI answer could not be read. Try again.");
  }
}

// ───────── Widget ─────────
// Shared widget frame (github.com/gadominas/app-blueprints › blueprints/widgets.md).
// An app changes only WIDGET and widgetModel(); everything below WB is the same in every app.
const WIDGET = {
  name: ['Go2', 'F', 'Gym'],              // as on the launch screen: plain part, highlighted part, optional rest
  accent: '#A3E635',                      // the logo's focal colour (the launch screen's --sp-accent)
  icon: 'https://raw.githubusercontent.com/gadominas/Go2FGym/main/docs/icon-1024.png',  // the app icon, cached on the phone after the first fetch
  words: { open: '点击打开', nothing: '暂无训练记录', updated: '更新于', yesterday: '昨天' },   // in the app's language
};
// Brand colours, the same in every app and in light and dark mode: the logo tile's ground and lines.
const WB = { ground: '#0E1116', raised: '#171B22', ink: '#F6F7F9', ink2: '#C9CED6', muted: '#9AA3AE', good: '#2DD4BF', warn: '#FBBF24' };
const wfm = FileManager.local();
const wPath = (n) => wfm.joinPath(wfm.documentsDirectory(), APP_ID + '-' + n);

// What the widget shows is saved by the app and only read by the widget: fast, offline, no sign-in.
function saveWidget(data) {
  try { wfm.writeString(wPath('widget.json'), JSON.stringify(Object.assign({}, data, { at: Date.now() }))); }
  catch (e) { console.log('Widget: not saved: ' + e); }
}
function readWidget() {
  try { const p = wPath('widget.json'); return wfm.fileExists(p) ? JSON.parse(wfm.readString(p)) : null; }
  catch (e) { return null; }
}

// Tones: ink, soft, muted, accent, good, warn, or a hex colour.
const wColor = (c, a = 1) => {
  const k = c === 'soft' ? 'ink2' : c;
  return new Color(k === 'accent' ? WIDGET.accent : (WB[k] || k), a);
};
// Rounded system fonts, falling back to the plain system font on older Scriptable versions.
function wFont(weight, size) {
  const name = { bold: 'boldRoundedSystemFont', semi: 'semiboldRoundedSystemFont', med: 'mediumRoundedSystemFont' }[weight] || 'regularRoundedSystemFont';
  if (typeof Font[name] === 'function') return Font[name](size);
  return weight === 'bold' ? Font.boldSystemFont(size) : weight === 'semi' ? Font.semiboldSystemFont(size) : weight === 'med' ? Font.mediumSystemFont(size) : Font.systemFont(size);
}
function wText(stack, s, size, weight, tone, lines = 1) {
  const t = stack.addText(String(s));
  t.font = wFont(weight, size);
  t.textColor = wColor(tone);
  t.lineLimit = lines;
  if (lines === 1) t.minimumScaleFactor = 0.75;
  return t;
}
function wWhen(ts) {
  const d = new Date(ts), now = new Date(), f = new DateFormatter();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ago = Math.round((day(now) - day(d)) / 864e5);
  if (ago === 1) return WIDGET.words.yesterday;
  f.dateFormat = ago === 0 ? 'HH:mm' : 'd MMM';
  return f.string(d);
}

// The app's logo tile, from the repository's icon, cached per app version; a monogram until then.
async function widgetIcon() {
  const p = wPath('widget-icon-' + VERSION + '.png');
  try {
    if (wfm.fileExists(p)) return wfm.readImage(p);
    const r = new Request(WIDGET.icon);
    r.timeoutInterval = 8;
    const dc = new DrawContext();
    dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
    dc.drawImageInRect(await r.loadImage(), new Rect(0, 0, 96, 96));
    const img = dc.getImage();
    const dir = wfm.documentsDirectory();
    wfm.listContents(dir).filter((f) => f.startsWith(APP_ID + '-widget-icon-')).forEach((f) => { try { wfm.remove(wfm.joinPath(dir, f)); } catch (e) {} });
    wfm.writeImage(p, img);
    return img;
  } catch (e) {
    return widgetMonogram();
  }
}
function widgetMonogram() {
  const dc = new DrawContext();
  dc.size = new Size(96, 96); dc.opaque = false; dc.respectScreenScale = false;
  dc.setFillColor(wColor('raised')); dc.fillRect(new Rect(0, 0, 96, 96));
  dc.setFont(wFont('bold', 54)); dc.setTextColor(wColor('accent')); dc.setTextAlignedCenter();
  dc.drawTextInRect(WIDGET.name.join('').charAt(0), new Rect(0, 14, 96, 70));
  return dc.getImage();
}

// Rows that fit: a line counts 1, a sub line 0.8; medium holds 5.5 (3 rows at most), large 12 (6 at most).
function wFit(rows, budget, max) {
  const out = [];
  let used = 0;
  for (const r of rows || []) {
    const n = (r.lines || 1) + (r.sub ? 0.8 : 0);
    if (out.length >= max || used + n > budget + 1e-9) break;   // 1e-9: 3 + 5 × 1.8 must still fit in 12
    used += n;
    out.push(r);
  }
  return out;
}
function wRows(stack, rows) {
  rows.forEach((r, i) => {
    if (i) stack.addSpacer(5);
    const row = stack.addStack();
    row.topAlignContent(); row.spacing = 6;
    if (r.url) row.url = r.url;
    if (r.icon) { const ic = row.addStack(); ic.size = new Size(15, 0); wText(ic, r.icon, 11.5, 'reg', 'ink'); }
    const tx = row.addStack();
    tx.layoutVertically();
    wText(tx, r.text, 12.5, r.lines ? 'reg' : 'med', r.tone || (r.lines ? 'soft' : 'ink'), r.lines || 1);
    if (r.sub) wText(tx, r.sub, 11, 'reg', 'muted');
  });
}

async function renderWidget(m) {
  const fam = config.widgetFamily || 'medium';
  const w = new ListWidget();
  w.url = m.url || URLScheme.forRunningScript();
  w.refreshAfterDate = new Date(Date.now() + cfg('widgetRefreshMin') * 60e3);
  if (fam.startsWith('accessory')) return renderAccessory(w, fam, m);
  const small = fam === 'small', medium = fam === 'medium', large = !small && !medium;
  const g = new LinearGradient();
  g.colors = [wColor('raised'), wColor('ground')]; g.locations = [0, 1];
  g.startPoint = new Point(0, 0); g.endPoint = new Point(0, 1);
  w.backgroundGradient = g;
  w.setPadding(14, 14, 14, 14);

  // 1. Header: logo tile, name (highlighted part in the accent), badge
  const hd = w.addStack();
  hd.centerAlignContent();
  const icon = hd.addImage(await widgetIcon());
  const is = small ? 18 : 20;
  icon.imageSize = new Size(is, is); icon.cornerRadius = is * 0.225;
  hd.addSpacer(6);
  WIDGET.name.forEach((part, i) => {
    if (!part) return;
    const t = hd.addText(part);
    t.font = wFont('bold', small ? 13 : 14); t.textColor = wColor(i === 1 ? 'accent' : 'ink'); t.lineLimit = 1;
  });
  hd.addSpacer();
  if (m.badge && !small) {
    const b = hd.addStack();
    b.setPadding(2, 7, 2, 7); b.cornerRadius = 8;
    b.backgroundColor = wColor(m.badgeTone || 'accent', 0.16);
    wText(b, m.badge, 11.5, 'semi', m.badgeTone || 'accent');
  }
  w.addSpacer(small ? 8 : 10);

  // Empty state: what to do next, never an error
  if (m.empty) {
    wText(w, m.empty, 13, 'semi', 'soft', 3);
    w.addSpacer();
    wText(w, m.footer || WIDGET.words.open, 11, 'reg', 'muted');
    Script.setWidget(w);
    return;
  }

  // 2. Hero: kicker, then a big value with its caption, or a title with its caption
  const body = w.addStack();
  body.topAlignContent();
  const left = body.addStack();
  left.layoutVertically();
  if (medium) left.size = new Size(136, 0);
  if (m.kicker) wText(left, m.kicker, 11, 'semi', m.kickerTone || 'accent');
  if (m.value != null && m.value !== '') {
    wText(left, m.value, small ? 40 : 42, 'bold', m.valueTone || 'ink');
    if (m.caption) wText(left, m.caption, 13, 'semi', 'ink');
  } else {
    if (m.title) wText(left, m.title, small ? 16 : 18, 'bold', 'ink', 2);
    if (m.caption) { left.addSpacer(2); wText(left, m.caption, 12, 'reg', 'soft', 2); }
  }

  // 3. Rows: beside the hero on medium, under it on large, none on small
  const rows = m.rows || [];
  if (medium && wFit(rows, 5.5, 3).length) {
    body.addSpacer(12);
    const right = body.addStack();
    right.layoutVertically();
    wRows(right, wFit(rows, 5.5, 3));
  }
  body.addSpacer();
  if (large && wFit(rows, 12, 6).length) { w.addSpacer(14); wRows(w, wFit(rows, 12, 6)); }

  // 4. Footer: one muted line; amber when the data is stale. Small shows the badge here if there's no footer.
  w.addSpacer();
  const ft = small ? (m.footer || m.badge) : m.footer;
  if (ft) wText(w, (m.stale ? '⟳ ' : '') + ft, 11, 'reg', m.stale ? 'warn' : 'muted');
  Script.setWidget(w);
}

// Lock Screen: iOS tints these, so text only, no colours or logo.
function renderAccessory(w, fam, m) {
  const name = WIDGET.name.join('');
  const a = m.accessory || {};
  const hasValue = m.value != null && m.value !== '';
  const hero = m.empty || (hasValue ? (m.value + ' ' + (m.caption || '')).trim() : (m.title || ''));
  if (fam === 'accessoryInline') {
    w.addText(a.inline || (hero ? name + ': ' + hero : name));
  } else if (fam === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true;
    const c = w.addStack();
    c.layoutVertically(); c.centerAlignContent();
    const gl = c.addText(a.glyph || name.charAt(0)); gl.font = Font.systemFont(11); gl.centerAlignText();
    const v = c.addText(String(a.value != null ? a.value : hasValue ? m.value : '–'));
    v.font = wFont('bold', 20); v.minimumScaleFactor = 0.5; v.centerAlignText();
  } else {
    const lines = [
      [[name, m.badge || m.kicker].filter(Boolean).join(' · '), 'semi', 12],
      [hero, 'bold', 15],
      [m.empty ? '' : hasValue ? (m.footer || '') : (m.caption || m.footer || ''), 'reg', 12],
    ];
    lines.forEach(([s, wt, size]) => { if (!s) return; const t = w.addText(s); t.font = wFont(wt, size); t.lineLimit = 1; t.minimumScaleFactor = 0.7; });
  }
  Script.setWidget(w);
}

// Widget runs come here and only here: no WebView, Alert or QuickLook may be built or presented.
async function runWidget() {
  const name = WIDGET.name.join('');
  let m = null;
  try { m = await widgetModel(args.widgetParameter || '', config.widgetFamily || 'medium'); }
  catch (e) { console.error('Widget model: ' + e); }
  if (!m) m = { empty: WIDGET.words.nothing };
  try {
    if (m.at && !m.empty && Date.now() - m.at > cfg('widgetStaleMin') * 60e3) {
      m.stale = true;
      m.footer = WIDGET.words.updated + ' ' + wWhen(m.at);
    }
    await renderWidget(m);
  } catch (e) {
    console.error('Widget render: ' + e);
    const w = new ListWidget();
    w.backgroundColor = wColor('ground');
    w.url = URLScheme.forRunningScript();
    wText(w, name, 14, 'bold', 'ink');
    w.addSpacer(4);
    wText(w, WIDGET.words.open, 12, 'reg', 'muted');
    Script.setWidget(w);
  }
}
// ───────── end of Widget ─────────

// ---------------------------------------------------------------- app
// What the page starts from. bootApp() hands it over once loadData() has read the data; buildHTML() never inlines it.
function clientState() {
  return {
    lib: forWeb(lib),
    history,
    draft,
    ai: { hasKey: !!aiKey(), bg: aiSettings.ai, autoAnalyze: COACH.autoAnalyze, autoStrava: COACH.autoStrava, stravaMode: settings.stravaMode },
    meta,
    consent,
    version: VERSION,
    look: lookState(),
    cfg: { unit: settings.unit, rest: cfg("restSeconds"), equipment: settings.equipment, disclaimerVersion: DISCLAIMER_VERSION, silentBeep: settings.silentBeep === true, goal: settings.goal || "strength" },
    usageAsk: usageAvailable() && !settings.usageAsked && !settings.shareUsage,
  };
}
// The widget's snapshot (app-blueprints · widgets): on every open, and whenever the workouts or the library change.
// Only from data that was read: a slow start never empties the widget.
const widgetSave = () => { if (dataLoaded) saveWidget(widgetSnapshot(history, libById)); };
let settingsEffect = "";   // what closing Settings must do: "", "library" or "reload"
let pendingUpdate = null;  // the update offered this run, if any
let wv = null;             // the app's window, built in main()
const js = async (code) => {
  try {
    await ev(`${code};0`);
  } catch (e) {
    console.log(`Bridge: ${e}`);
  }
};

// Hands the state to the page: the exercise library in pieces (one huge message can stall WebKit), then window.__boot.
async function handOver() {
  const st = clientState(), list = st.lib;
  st.lib = [];
  for (let i = 0; i < list.length; i += 100) await ev(`window.__parts.push(${J(list.slice(i, i + 100))})`);
  await ev(`window.__boot(${J(st)})`);
}

const REST_NOTE = "go2fgym-rest-over";
async function handle(m) {
  const p = m.payload || {};
  if (AI_ACTIONS.includes(m.type)) {   // AI settings sheet (app-blueprints · ai-configuration)
    const msg = await aiAction(m.type, p);
    await js(`window.__aiState(${J(aiClientState())})`);
    if (msg) await js(`window.__aiToast(${J(msg)})`);
    return;
  }
  switch (m.type) {
    case "rest": {   // end-of-rest sound as an iOS notification: it plays over music instead of stopping it
      try {
        await Notification.removePending([REST_NOTE]);
        await Notification.removeDelivered([REST_NOTE]);
        const at = Number(p.at) || 0;
        if (at > Date.now() + 1000 && settings.restAlert !== false) {
          const n = new Notification();
          n.identifier = REST_NOTE;
          n.threadIdentifier = "go2fgym-rest";
          n.title = "Rest over: GO! 💪";
          n.body = p.next ? `Next: ${String(p.next).slice(0, 100)}` : "Time for your next set.";
          n.sound = "default";
          n.setTriggerDate(new Date(at));
          await n.schedule();
        }
      } catch (e) { startLog("rest notification: " + e); }
      return;
    }
    // Settings (app-blueprints · settings): each change is applied and saved at once; the page gets the fresh state.
    case "settings-get":
    case "set":
    case "equip":
    case "cfg": {
      let effect = "";
      if (m.type === "set" && p.k === "shareUsage") setUsage(p.v === true || p.v === "true" || p.v === "1");   // off also deletes the install ID
      else if (m.type === "set") effect = setSetting(p.k, p.v);
      else if (m.type === "equip") effect = toggleEquipment(p.v);
      else if (m.type === "cfg") { if (p.k === "*") settings.cfg = {}; else setCfg(p.k, p.reset ? null : p.v); }
      if (effect === null) await js(`HG.toast(${J(m.type === "equip" ? "Keep at least one kind of equipment." : "That setting can’t be changed here.")})`);
      else if (effect) settingsEffect = settingsEffect === "reload" || effect === "reload" ? "reload" : effect;
      if (m.type !== "settings-get") saveSettings();
      await js(`HG.onSettings(${J(settingsState())})`);
      break;
    }
    case "settings-done": {   // the sheet closed: rebuild the library or reload the page once, if needed
      const effect = settingsEffect;
      settingsEffect = "";
      if (effect === "library" || effect === "reload") {
        lib = buildLibrary();
        libById = Object.fromEntries(lib.map((e) => [e.id, e]));
        widgetSave();
      }
      if (effect === "reload") { await wv.loadHTML(buildHTML()); await handOver(); }
      else if (effect === "library") await js(`HG.onLibrary(${J(forWeb(lib))},${J(meta)})`);
      break;
    }
    case "update-check": {   // Settings › Check for updates now: clears "Later" and checks at once
      clearUpdateSnooze();
      const was = settings.checkUpdates; settings.checkUpdates = true;
      const u = await checkForUpdate(); settings.checkUpdates = was;
      await js(`HG.onUpdateCheck(${J(u ? `Version ${u.latest} is available` : `You're on the latest version (${VERSION})`)},${!!u})`);
      if (u) { pendingUpdate = u; await js(`window.__showUpdate(${J(u)})`); }
      break;
    }
    case "startlog": {   // Settings › Updates › Start-up log (safe-startup recipe)
      let txt = "";
      try { txt = FileManager.local().readString(LOG_PATH).split("\n").slice(-40).join("\n"); } catch (e) {}
      await js(`HG.onStartLog(${J(txt)})`);
      break;
    }
    case "aiinvite": aiInviteNote(p.v); break;   // AI invitation: shown, open, later or never
    case "usage-consent": setUsage(p.on === "1"); flushUsage(); break;
    case "usage-test": {
      let ok = false, msg = "";
      if (!usageOn()) msg = "Turn on Share anonymous usage first.";
      else { track("usage_test"); const r = await flushUsage(); ok = !!(r && r.ok); msg = usageStatus() || "Nothing was sent."; }
      await js(`HG.onUsageTest(${ok},${J(msg)})`);
      break;
    }
    case "images":
      for (const id of p.ids || []) {
        const ex = libById[id];
        const urls = [];
        if (ex)
          for (const rel of ex.img) {
            const path = imgPath(rel);
            if (fm.fileExists(path)) urls.push(`data:image/jpeg;base64,${Data.fromFile(path).toBase64String()}`);
          }
        await js(`HG.onImages(${J(id)},${J(urls)})`);
      }
      break;
    case "ai": {
      let out;
      try {
        out = await aiCoach(p);
        if (out && out.data && p.name === "workout_plan") track("plan_made", { provider: aiSettings.aiProvider });
        if (out && out.data && p.name === "workout_review") track("review_made", { provider: aiSettings.aiProvider });
      } catch (e) {
        out = { error: String((e && e.message) || e) };
      }
      await js(`HG.onAI(${J(p.rid)},${J(out)})`);
      break;
    }
    case "update-later":
      snoozeUpdate();
      pendingUpdate = null;
      break;
    case "update-now": {
      let ok = false;
      let msg = "";
      try {
        msg = await applyUpdate(pendingUpdate);
        track("app_updated", { from: VERSION, to: (String(msg).match(/[0-9]+\.[0-9]+\.[0-9]+/) || [""])[0] }); flushUsage();
        ok = true;
        pendingUpdate = null;
        clearUpdateSnooze();
      } catch (e) {
        msg = String((e && e.message) || e);
      }
      await js(`HG.onUpdateDone(${ok},${J(msg)})`);
      break;
    }
    case "copy":
      Pasteboard.copyString(String(p.text || ""));
      if (["Title", "Description", "Title and description"].includes(p.label)) track("strava_post_copied", { part: p.label === "Title" ? "title" : p.label === "Description" ? "description" : "both" });
      await js(`HG.toast(${J(p.label ? `${p.label} copied` : "Copied")})`);
      break;
    case "accept":
      consent = { version: p.version, acceptedAt: new Date().toISOString() };
      writeJSON(P.consent, consent);
      break;
    case "open":
      if (typeof p.url === "string" && p.url.startsWith("https://")) Safari.open(p.url);
      break;
    case "draft":
      draft = p.session || null;
      if (draft) writeJSON(P.draft, draft);
      else if (dataLoaded && fm.fileExists(P.draft)) fm.remove(P.draft);
      break;
    case "save": {
      const s = p.session;
      if (!s || !s.id || !Array.isArray(s.entries)) throw new Error("Workout could not be saved: missing data.");
      history.sessions = history.sessions.filter((x) => x.id !== s.id).concat(s);
      saveHistory(history);
      track("workout_finished", { sets: Math.min(999, s.entries.reduce((n, en) => n + ((en && en.sets) || []).length, 0)) });
      widgetSave();
      draft = null;
      if (dataLoaded && fm.fileExists(P.draft)) fm.remove(P.draft);
      await js(`HG.onHistory(${J(history)})`);
      break;
    }
    case "delete":
      history.sessions = history.sessions.filter((x) => x.id !== p.id);
      saveHistory(history);
      widgetSave();
      await js(`HG.onHistory(${J(history)})`);
      break;
    case "export": {
      const csv = toCSV(history);
      let where = "Scriptable's local Go2FGym folder";
      const c = icloudDir();
      try {
        if (c) {
          c.ic.writeString(c.ic.joinPath(c.dir, "history.csv"), csv);
          where = "iCloud Drive › Scriptable › Go2FGym-backup";
        } else fm.writeString(fm.joinPath(ROOT, "history.csv"), csv);
        track("history_exported");
      } catch (e) {
        fm.writeString(fm.joinPath(ROOT, "history.csv"), csv);
      }
      await js(`HG.toast(${J(`history.csv saved to ${where}`)})`);
      try {
        await ShareSheet.present([csv]);
      } catch (e) {
        /* share sheet dismissed */
      }
      break;
    }
    case "sync": {
      meta = await syncLibrary((s) => js(`HG.onSync(${J(s)})`));
      track("library_updated");
      lib = buildLibrary();
      libById = Object.fromEntries(lib.map((e) => [e.id, e]));
      widgetSave();
      await js(`HG.onLibrary(${J(forWeb(lib))},${J(meta)})`);
      break;
    }
  }
}

// The page talks through a message queue: Scriptable collects it every 200 ms while the window is open.
// A page that was running and stops answering (iOS can stop the web page while the app is open) is built again and
// handed its state, at most 3 times per run. Opening itself is covered by the safe start-up recipe (bootApp, __bootNote).
let silent = 0;
let reloads = 0;
let answered = false;
let recovering = false;
async function pump(isOpen) {
  let msgs = [];
  let raw = null;
  try {
    raw = await ev("window.HG ? HG.drain() : null", 5000);
  } catch (e) {
    raw = null;
  }
  if (typeof raw !== "string") {   // no page yet (still booting), or a page that stopped answering
    if (answered && isOpen() && ++silent >= 8 && reloads < 3) {
      silent = 0;
      reloads++;
      recovering = true;
      startLog(`page stopped responding, reload ${reloads}`);
      try {
        await wv.loadHTML(buildHTML());
        await handOver();
        if (pendingUpdate) await js(`window.__showUpdate(${J(pendingUpdate)})`);
      } catch (e) {
        startLog(`reload failed: ${e.message || e}`);
      }
    }
    return;
  }
  answered = true;
  if (recovering) {
    recovering = false;
    startLog(`page running again after ${reloads} reload${reloads > 1 ? "s" : ""}`);
  }
  silent = 0;
  try {
    msgs = JSON.parse(raw || "[]");
  } catch (e) {
    return;
  }
  for (const m of msgs) {
    try {
      await handle(m);
    } catch (e) {
      await js(`HG.onError(${J(String((e && e.message) || e))})`);
    }
  }
}

// The page shell: launch screen, a "Loading your workouts…" placeholder and the app's code. It reads only settings
// (the look); the data comes later through window.__parts and window.__boot (bootApp, handOver).
function buildHTML() {
  const look = lookState();
  return `<!doctype html><html lang="zh-CN" data-theme="${look.shown}" data-font="${look.font}" style="--ts:${look.textSize}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light dark"><title>Go2FGym</title><style>${CSS}</style></head>
<body class="d-${look.density}">
<div class="splash" id="splash" role="img" aria-label="Go2FGym. Pick. Lift. Log.">
  <div class="spIcon"><svg viewBox="0 0 240 240" aria-hidden="true"><g transform="rotate(-20 120 112)">
    <path class="spDraw" pathLength="100" d="M82 112 H158"></path>
    <rect class="spPop" x="62" y="74" width="22" height="76" rx="8"></rect><rect class="spPop" x="156" y="74" width="22" height="76" rx="8"></rect>
    <rect class="spDetail" x="44" y="90" width="14" height="44" rx="6"></rect><rect class="spDetail" x="182" y="90" width="14" height="44" rx="6"></rect>
  </g>
    <path class="spSweep" d="M50 184 H94 M70 204 H106"></path>
  </svg></div>
  <div class="spWord">Go2<span>F</span>Gym</div>
  <div class="spTag">Pick. Lift. Log.</div>
</div>
<main id="app"><div class="booting" role="status"><span class="busy-dot"></span>Loading your workouts…</div></main>
<div id="rest" hidden><div class="rest-fill"></div><span class="rest-label">Rest</span><span class="rest-time">0:00</span>
<button data-a="rest-add">+30 s</button><button data-a="rest-skip">Skip</button></div>
<div id="sat"></div><button id="last" data-a="last" hidden></button>
<div id="toast" role="status" aria-live="polite"></div><nav id="tabs"></nav>
<script>// Launch screen (app-blueprints · launch-screen 1.0.0): first, self-contained
(function () {
  var sp = document.getElementById("splash");
  if (!sp) return;
  function gone() { sp.classList.add("gone"); sp.setAttribute("aria-hidden", "true"); }
  sp.addEventListener("click", gone);   // tap to skip
  setTimeout(gone, 2900);               // out of the page once the CSS fade is done
})();
// The page goes on screen first; Scriptable hands over the data once it has read it (safe-startup recipe).
window.__parts = [];
window.__bootNote = function (title, detail) {
  var b = document.querySelector(".booting"); if (!b) return;
  b.className = "booting note";
  b.innerHTML = "<b></b><span></span>" + (detail ? "<pre></pre>" : "");
  b.querySelector("b").textContent = title;
  b.querySelector("span").textContent = "Close Go2FGym and open it again. If it keeps happening, run the installer once more.";
  if (detail) b.querySelector("pre").textContent = detail;
};
setTimeout(function () { if (!window.__booted) window.__bootNote("Still loading…"); }, 25000);
document.addEventListener("visibilitychange", function () {   // coming back into view: redraw
  if (document.visibilityState !== "visible") return;
  var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight; d.style.transform = "";
});
window.__boot = function (st) {
  if (window.__booted) return;
  if (!st.lib || !st.lib.length) st.lib = [].concat.apply([], window.__parts);
  window.__parts = [];
  window.__booted = true; window.__INIT = st;
  requestAnimationFrame(function () {   // make WebKit draw again once the data is in (helps if the window came up blank)
    var d = document.documentElement; d.style.transform = "translateZ(0)"; void d.offsetHeight;
    requestAnimationFrame(function () { d.style.transform = ""; });
  });
  (${webApp.toString()})();
};</script><script>
window.__GO2FGYM_CN__ = {"locale":"zh-CN","ui":{"Train":"训练","History":"训练历史","Progress":"训练进度","Workout":"当前训练","Settings":"设置","Calendar":"日历","Library":"动作库","Exercises":"动作","Choose muscles":"选择训练肌群","Train what today?":"今天练哪里？","Load one or more plates.":"选择一个或多个肌群。","Strength":"力量训练","Stretching":"拉伸","Plyo and cardio":"爆发力与有氧","All types":"全部类型","Bodyweight":"自重","Dumbbell":"哑铃","Barbell":"杠铃","Kettlebell":"壶铃","Search exercises":"搜索动作","No exercises yet.":"暂无动作。","No exercises yet. Pick the muscles you want to train and add exercises with":"暂无动作。请选择训练肌群，然后添加动作。","No exercises match these filters. Try another equipment or type.":"没有符合筛选条件的动作。试试其他器械或类型。","Exercise not found.":"未找到该动作。","Open exercise ›":"打开动作 ›","Add to workout":"加入训练","Remove from workout":"从训练中移除","In your workout. Tap to remove.":"已在本次训练中，点击移除。","✓ Added":"✓ 已添加","＋ Add":"＋ 添加","Added to workout":"已加入训练","Removed from workout":"已从训练中移除","Add set":"添加一组","Add a set to {x}":"为「{x}」添加一组","Set":"组","Sets":"组数","Reps":"次数","Weight":"重量","Weight unit":"重量单位","Weight in {x}":"重量（{x}）","Enter reps":"输入次数","Complete":"完成","Complete exercise":"完成动作","All exercises complete 🎉":"所有动作都完成了 🎉","Done":"完成","Start":"开始","End":"结束","Play":"播放","Demo frame":"动作演示帧","Close":"关闭","Close preview":"关闭预览","Preview {x}":"预览：{x}","Preview: {x}":"预览：{x}","No photos downloaded for this exercise yet.":"该动作尚未下载图片。","Photos not downloaded. Tap Update library on the Train tab.":"尚未下载动作图片。请在「训练」页点击「更新动作库」。","Previous exercise":"上一个动作","Next exercise":"下一个动作","Previous month":"上个月","Next month":"下个月","Previous set":"上一组","Next set":"下一组","Last time":"上次训练","Last":"最近","Your lifts":"你的训练数据","Your requests":"你的要求","Requests":"训练要求","Anything else?":"还有其他要求吗？","What to train":"训练内容","Training goal":"训练目标","Intensity":"训练强度","Build workout":"生成训练计划","Build my workout":"生成我的训练计划","Build a workout with AI":"使用 AI 生成训练计划","Building your workout…":"正在生成训练计划…","Building your next workout…":"正在生成下一次训练…","Build next workout: {x}, based on {x}":"根据 {x}，生成下一次训练：{x}","Warm-up":"热身","Cool-down":"整理放松","Focus next":"下次重点","Recovery":"恢复情况","Next workout":"下一次训练","Up next":"接下来","Do {x} next":"下一步：{x}","Connect the AI coach.":"连接 AI 教练。","Turn on AI":"启用 AI","AI coach":"AI 教练","AI settings":"AI 设置","API key":"API 密钥","Get a key from Claude or OpenAI":"从 Claude 或 OpenAI 获取 API 密钥","Add a Claude or OpenAI key in AI settings. It stays in this iPhone's Keychain and is only sent to that provider.":"在 AI 设置中添加 Claude 或 OpenAI 密钥。密钥保存在此 iPhone 的钥匙串中，只会发送给对应服务商。","Add a Claude or OpenAI key in AI settings (Train tab, bottom) for AI-written posts in any tone.":"在 AI 设置中添加 Claude 或 OpenAI 密钥，即可用不同风格生成训练动态。","Paste it in AI settings":"请粘贴到 AI 设置中","Test connection":"测试连接","Test the connection":"测试连接","Send test":"发送测试","Model":"模型","Use {x}":"使用 {x}","In use":"使用中","Not set":"未设置","Add key":"添加密钥","Change key":"更换密钥","Remove":"移除","Reset":"重置","Reset counters":"重置计数","Confirm reset":"确认重置","Confirm":"确认","Keys, models and token usage":"密钥、模型与 Token 用量","Token usage":"Token 用量","No AI requests yet.":"暂时没有 AI 请求记录。","Tokens per day, last 14 days":"最近 14 天每日 Token 用量","Default Strava post tone":"Strava 动态默认风格","Strava post":"Strava 动态","New AI caption":"生成新的 AI 文案","Writing a {x} title and description…":"正在撰写{x}标题和描述…","Write another {x} version":"再生成一个{x}版本","Copy title":"复制标题","Copy description":"复制描述","Copy both":"全部复制","Yes, share":"是，分享","No thanks":"不了，谢谢","Help improve Go2FGym?":"帮助改进 Go2FGym？","Anonymous usage":"匿名使用统计","Privacy":"隐私","Appearance":"外观","Colours":"颜色","Layout":"布局","Text size":"文字大小","Headline font":"标题字体","Changes apply right away and are kept on this iPhone.":"更改会立即生效，并保存在此 iPhone 上。","The app redraws in this unit when you close Settings":"关闭设置后，应用会按此单位重新显示","Equipment you have":"你拥有的器械","Equipment you own. Exercises for it appear in the library.":"选择你拥有的器械，对应动作会显示在动作库中。","Set up your gym":"设置你的健身房","Download library":"下载动作库","Update library":"更新动作库","Download photos for new equipment":"下载新器械对应的动作图片","Update available":"有可用更新","Update now":"立即更新","Updates":"更新","Check for updates now":"立即检查更新","Later":"稍后","Later, remind me in 2 days":"稍后，2 天后提醒","New version {x}":"发现新版本 {x}","Start-up log":"启动日志","What happened the last times Go2FGym opened":"Go2FGym 最近几次启动情况","Disclaimer":"免责声明","I understand and accept":"我已阅读并接受","Train at your own risk":"训练风险由你自行承担","You use this app and do these exercises entirely at your own risk.":"使用本应用及进行相关训练的风险由你自行承担。","The exercise data comes from a third-party public-domain source and may contain mistakes.":"动作数据来自第三方公共领域数据源，可能存在错误。","Use a weight you can control with good form, and stop if anything hurts. You train at your own risk.":"选择自己能够规范控制的重量；如有疼痛请立即停止。训练风险由你自行承担。","Source: free-exercise-db on GitHub, released into the public domain.":"数据来源：GitHub 上的 free-exercise-db，已发布至公共领域。","Inspired by":"灵感来源","About blueprints":"关于设计蓝图","Built with":"构建说明","Check":"检查","Close Go2FGym and open it again. If it keeps happening, run the installer once more.":"关闭 Go2FGym 后重新打开。如果问题仍然存在，请重新运行安装程序。","Loading your workouts…":"正在加载训练数据…","Loading…":"加载中…","Still loading…":"仍在加载…","Workout in progress":"训练进行中","Back to the workout":"返回训练","Go to workout":"前往本次训练","Repeat this workout":"重复本次训练","Export CSV":"导出 CSV","Today":"今天","Out":"结束","In":"开始","Time":"时间","Rest":"休息","Skip":"跳过","Skip the rest":"跳过休息","Rest 30 seconds longer":"休息再延长 30 秒","Decrease":"减少","Increase":"增加","Less weight":"减轻重量","More weight":"增加重量","Fewer reps":"减少次数","More reps":"增加次数","Complete {x}":"完成 {x}","Set {x} reps":"设置第 {x} 组次数","Set {x} weight in {x}":"设置第 {x} 组重量（{x}）","Remove set {x}":"移除第 {x} 组","Drag {x} to reorder":"拖动 {x} 以调整顺序","Tap a day with dots to see the workout.":"点击带有圆点的日期查看训练记录。","Dots show the muscle groups trained that day; numbers count training days this month.":"圆点代表当天训练的肌群；数字代表本月训练天数。","Finished workouts show up here, with every set you logged.":"已完成的训练会显示在这里，包括记录的每一组。","Log a few workouts and your trends show up here: weekly volume by muscle group, balance, and your best lifts.":"记录几次训练后，这里会显示肌群每周训练量、肌群平衡和最佳训练表现。","Muscle balance, last 4 weeks":"最近 4 周肌群平衡","Sets per week":"每周组数","Sets per week for the last 12 weeks, stacked by muscle group":"最近 12 周各肌群每周训练组数","Working sets per muscle group, and days since you last trained it. Most due:":"各肌群有效训练组数，以及距离上次训练的天数。最需要训练：","Works":"主要训练肌群","Also helps":"辅助训练肌群","How to do it":"动作要领","First time logging this one.":"这是第一次记录该动作。","Last time, {x}: {x}":"上次训练（{x}）：{x}","Analyzed by AI coach":"由 AI 教练分析","Accepted {x}.":"已接受 {x}。","The library updates when you close Settings; photos need a download":"关闭设置后动作库会更新；图片需要单独下载","Keep this screen open until it finishes. Photos already downloaded are skipped next time.":"请保持此页面打开，直到下载完成。下次会跳过已下载的图片。","This usually takes a few seconds. Tap Settings to change the choices.":"通常只需几秒钟。点击设置可更改选项。","That’s it: these turn on at once":"完成后，这些功能会立即启用","Keys stay in this iPhone’s Keychain. Only the provider marked “In use” is called.":"密钥保存在此 iPhone 的钥匙串中。只有标记为“使用中”的服务商会被调用。","You'll only be asked once. The full text is always available from the Train screen.":"此问题只会询问一次。你可以随时在训练页面查看完整说明。","You have {x}{x}. Here’s what you get:":"当前版本：{x}{x}。本次更新包括：","You have Go2FGym {x}. New versions come through the App Store (or TestFlight).":"当前使用 Go2FGym {x}。新版本通过 App Store（或 TestFlight）提供。","Add an AI key and these switch on:":"添加 AI 密钥即可启用以下功能：","Template — no AI":"训练模板 — 未使用 AI","Feature":"功能","About {x} min, {x}, {x}.":"约 {x} 分钟，{x}，{x}。","GO2FGYM LIVE":"GO2FGYM 实时训练","LIFTED {x}! {x}":"累计举起 {x}！{x}","Pick. Lift. Log.":"选择 · 训练 · 记录","Go2FGym. Pick. Lift. Log.":"Go2FGym：选择 · 训练 · 记录","Body":"身体","Best set per workout as an estimated one-rep max (reps for bodyweight moves). Tap one for details.":"每次训练的最佳表现会换算为估算 1RM（自重动作显示次数）。点击条目查看详情。","Between sets:":"组间休息：","Exercise page ›":"动作详情 ›","Gym":"健身房","It goes back to not done":"将其恢复为未完成","List":"列表","Optional, e.g. lower back is a bit sore, or I want to get better at bench press":"可选，例如：下背部有些酸痛，或希望提高卧推表现。","Start and add exercises":"开始并添加动作","Tap Update library to download them.":"点击「更新动作库」下载图片。","Tap ✓ after each set and the green circle to complete an exercise; drag ⠿ to reorder.":"每组完成后点击 ✓；点击绿色圆圈完成动作；拖动 ⠿ 可以调整顺序。","What AI does":"AI 功能","Yesterday":"昨天","This week":"本周","No workouts yet this week.":"本周还没有训练记录。","No workouts yet. Tap to start one.":"还没有训练记录。点击开始训练。","Clear all":"全部清除","Pick a muscle group":"选择一个训练肌群","This week:":"本周：","Updated":"更新于","Tap to open":"点击打开","Nothing to show yet.":"暂无内容。"},"terms":{"chest":"胸部","back":"背部","legs":"腿部","shoulders":"肩部","arms":"手臂","glutes":"臀部","core":"核心","quadriceps":"股四头肌","hamstrings":"腘绳肌","calves":"小腿","adductors":"大腿内收肌","abductors":"大腿外展肌","lats":"背阔肌","middle back":"中背部","lower back":"下背部","traps":"斜方肌","neck":"颈部","biceps":"肱二头肌","triceps":"肱三头肌","forearms":"前臂","abdominals":"腹肌","body only":"徒手","bodyweight":"自重","dumbbell":"哑铃","barbell":"杠铃","kettlebells":"壶铃","kettlebell":"壶铃","bands":"弹力带","e-z curl bar":"曲杆","medicine ball":"药球","exercise ball":"健身球","foam roll":"泡沫轴","cable":"绳索器械","machine":"固定器械","other":"其他","strength":"力量训练","stretching":"拉伸","plyometrics":"增强式训练","cardio":"有氧训练","powerlifting":"力量举","easy":"轻松","moderate":"中等","hard":"高强度","light":"轻量","olympic weightlifting":"奥林匹克举重","strongman":"大力士训练"},"exercises":{"3_4_Sit-Up":{"sourceName":"3/4 Sit-Up","name":"四分之三仰卧起坐","instructions":["仰卧地面，固定双脚，双膝弯曲。","双手放在头后或头部两侧，背部贴地，作为起始姿势。","屈髋并卷曲脊柱，将躯干抬向膝部。","顶端躯干与地面垂直，再缓慢下降至全程的四分之三处。","按建议次数重复。"],"instructionStatus":"complete"},"90_90_Hamstring":{"sourceName":"90/90 Hamstring","name":"90/90腘绳肌动态拉伸","instructions":["仰卧，一条腿伸直平放。","另一侧髋关节和膝关节均屈曲90°，必要时用手扶住大腿，作为起始姿势。","向上伸直小腿，顶端短暂停顿，再回到起始姿势。","重复10–20次，换另一条腿。"],"instructionStatus":"complete"},"Ab_Crunch_Machine":{"sourceName":"Ab Crunch Machine","name":"器械卷腹","instructions":["选择一个轻度阻力, 并坐在Ab机上, 将脚放在所提供的垫子下, 并抓住顶端的把手。 您的手臂应该弯曲到90度角, 以平息垫子上的三角形 。 这将是你的起始位置 。","同时, 当您扭动上身时, 开始抬起腿。 当您执行这个动作时, 呼吸一下 。 提示 : 请使用慢动作和控制动作 。 集中用你的腹部来移动体重, 同时放松你的腿和脚 。","再暂停一下 慢慢回到起点 呼吸的时候","按规定次数重复该动作。"],"instructionStatus":"complete"},"Ab_Roller":{"sourceName":"Ab Roller","name":"腹肌滚轮","instructions":["双手握住Ab Roller 跪在地上","现在,你们把手放在地上,跪在地上,这是你们的起步位置。","慢慢地向前滚动滚动, 将身体伸展到直方位置 。 提示 : 尽量往下移, 不要用身体触摸地板 。 在运动的这一部分中呼吸 。","在拉伸的位置暂停后, 当呼吸的时候, 开始把自己拉回开始的位置 。 提示: 慢慢走, 一直保持你的腹部紧紧。"],"instructionStatus":"complete"},"Adductor":{"sourceName":"Adductor","name":"泡沫轴大腿内收肌放松","instructions":["俯卧，将一侧大腿放在泡沫轴上。","转动腿部，使泡沫轴接触大腿内侧，在可耐受的范围内将重量移到泡沫轴上。","尽量放松大腿内侧肌肉，在髋部与膝部之间滚动，遇到紧张点停留10–30秒。换另一侧重复。"],"instructionStatus":"complete"},"Adductor_Groin":{"sourceName":"Adductor/Groin","name":"辅助腹股沟拉伸","instructions":["仰卧，双脚向上抬起。","请同伴扶住双脚或踝部，在可控范围内向两侧打开双腿，作为起始姿势。","尝试并拢双腿，保持至少10秒，由同伴提供适度阻力，使双腿不移动。","放松腿部肌肉，让同伴缓慢将双腿向外打开至舒适的拉伸幅度。及时告知同伴拉伸程度，避免过度拉伸或受伤。"],"instructionStatus":"complete"},"Advanced_Kettlebell_Windmill":{"sourceName":"Advanced Kettlebell Windmill","name":"进阶壶铃风车式","instructions":["干净,用一只手臂按一个水壶","随时把水壶门锁上, 将你的屁股推向被锁的水壶门。 将不起作用的手臂放在背后, 用水壶门把脚从手臂的45度角度转出来 。","尽量低调点","暂停一下,把动作倒回到开始位置"],"instructionStatus":"complete"},"Air_Bike":{"sourceName":"Air Bike","name":"仰卧交替蹬车卷腹","instructions":["仰卧地面，下背部贴地，双手放在头部两侧。不要拉扯颈部，将肩部抬离地面进入卷腹姿势。","抬起双膝，使大腿大致垂直于地面、小腿与地面平行。","缓慢模拟蹬车动作，右腿向前伸展，左膝向内收，同时呼气向左侧卷腹，使右肘靠近左膝。","吸气，回到起始姿势。","换另一侧，左肘靠近右膝，同时呼气。","左右交替，直至两侧完成建议次数。"],"instructionStatus":"complete"},"All_Fours_Quad_Stretch":{"sourceName":"All Fours Quad Stretch","name":"四点跪姿股四头肌拉伸","instructions":["双手双膝支撑地面，抬起一侧小腿，用手握住该侧脚部。","握住脚或踝关节，保持膝关节屈曲，拉伸股四头肌及髋屈肌。","轻轻伸髋，使髋部朝地面方向移动，保持10–20秒后换侧。"],"instructionStatus":"complete"},"Alternate_Hammer_Curl":{"sourceName":"Alternate Hammer Curl","name":"交替锤式弯举","instructions":["自然站立，双手各持一只哑铃，手臂垂于身体两侧，肘部靠近躯干。","掌心朝向身体，保持躯干直立，作为起始姿势。","保持上臂固定，呼气并弯举右侧哑铃，直到肱二头肌充分收缩、哑铃到达肩部高度；顶端停留一秒并挤压肱二头肌。","吸气，缓慢将哑铃放回起始位置。","换左手重复该动作。","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Alternate_Heel_Touchers":{"sourceName":"Alternate Heel Touchers","name":"交替摸脚跟卷腹","instructions":["仰卧地面，双膝弯曲，双脚踩地，间距约45–60厘米，双臂伸直置于身体两侧。","呼气，向右前方卷腹约8–10厘米，右手触碰右脚跟，保持收缩一秒。","吸气，缓慢回到起始姿势。","呼气，向左前方卷腹约8–10厘米，左手触碰左脚跟并停留一秒，再吸气还原。左右各一次算一次。","左右交替至规定次数。"],"instructionStatus":"complete"},"Alternate_Incline_Dumbbell_Curl":{"sourceName":"Alternate Incline Dumbbell Curl","name":"交替上斜哑铃弯举","instructions":["坐下来,坐在长长的长椅上,每只手都有一个哑铃。提示:把手肘紧贴到躯壳上。这是你的起步位置。","在保持上臂固定时, 当您在呼吸时将右重弯曲向前, 并按您的方式旋转手掌, 使棕榈向上。 继续移动, 直到您的双臂完全合合用, 哑铃处于肩部水平 。 当您挤压 biceps 时, 请将合同位置保持一秒钟 。 提示 : 只有前臂才能移动 。","慢慢开始把哑铃 回到你呼吸的起点","换左手重复该动作，左右各完成一次算一次。","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Alternate_Leg_Diagonal_Bound":{"sourceName":"Alternate Leg Diagonal Bound","name":"交替斜向跨跳","instructions":["稍稍用一只脚站在另一只脚前, 摆出一个舒服的姿势。","首先用前腿推开,将膝盖向前推,在着陆前尽可能高。试图将每一条捆绑起来的距离覆盖到每一边。","它可以帮助地面上用一条线来隔开距离。","重复另一条腿的顺序"],"instructionStatus":"complete"},"Alternating_Cable_Shoulder_Press":{"sourceName":"Alternating Cable Shoulder Press","name":"交替绳索肩推","instructions":["将电缆移到塔底,并选择适当的重量。","拔起绳索,将绳索放在肩高处,手掌朝前,这是你的起点。","抬起你的头和胸部 穿过肘部 直接按住头部的一面","在顶部暂停后 回到起步位置 重复在对面"],"instructionStatus":"complete"},"Alternating_Deltoid_Raise":{"sourceName":"Alternating Deltoid Raise","name":"交替侧平举","instructions":["站着站着 坐在你旁边的一对哑铃","肘部微屈，将重量沿身体前方抬至肩部高度，避免摆动或借力。","把重物还给你","在接下来的重复中, 横向提高重量, 把它们提升到你的肩膀高度。","将重量回到起点 继续交错到前方"],"instructionStatus":"complete"},"Alternating_Floor_Press":{"sourceName":"Alternating Floor Press","name":"交替地板卧推","instructions":["躺在地上 肩膀旁边有两只小叮当","将一个放在你胸口,另一个放在手柄上 手掌朝前伸","把两只手臂伸开,把小叮当放在胸前。把小叮当拿到胸前,把手腕转向锁在外的小叮当的方向。","举起壶铃,在对面重复"],"instructionStatus":"complete"},"Alternating_Hang_Clean":{"sourceName":"Alternating Hang Clean","name":"交替悬垂翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。","擦干净你的肩膀, 紧紧抓住另一边的手铃。 擦干净你肩膀的手铃, 在你拉开手铃时, 将腿部和臀部伸展到肩膀上 。 手腕也这样旋转 。","将清洁的壶铃降低到绞刑位置 并清理备用壶铃 重复"],"instructionStatus":"complete"},"Alternating_Kettlebell_Press":{"sourceName":"Alternating Kettlebell Press","name":"交替壶铃推举","instructions":["将两只壶铃翻至肩部位置。通过伸展双腿和髋部，将壶铃拉向肩部，同时翻转手腕。","将手肘伸开, 将手掌向前,","将压缩的壶铃降低到起始位置 并立即按下你另一只手臂"],"instructionStatus":"complete"},"Alternating_Kettlebell_Row":{"sourceName":"Alternating Kettlebell Row","name":"交替壶铃划船","instructions":["将两只叮当放在脚前。 稍微弯下膝盖, 尽量把屁股推开。 当你弯下身进入起步位置时, 用把手抓住两只叮当。","把一个壶子从地板上拉下来,然后紧紧抓住另一个壶子。拉起工作边的肩部刀片,当你伸动肘子时,把壶子拉到你的胃或肋骨笼上。","放下工作手臂的壶铃 用另一只手臂重复"],"instructionStatus":"complete"},"Alternating_Renegade_Row":{"sourceName":"Alternating Renegade Row","name":"交替俯身支撑划船","instructions":["将两只小叮当放在地上, 放在肩膀宽度上。 将自己放在脚趾和手上, 好像在做俯卧撑一样, 身体是直伸的。 使用小叮当的把手来支撑上身 。 您可能需要将脚放得宽一些 。","将一个壶铃推到地板上 排到另一个壶铃上 伸展手肘的时候 收回工作边的肩部刀 把它拉到你的身边","然后把水壶铃降低到地板上, 然后用相反的手开始水壶铃。 重复数位代表 。"],"instructionStatus":"complete"},"Ankle_Circles":{"sourceName":"Ankle Circles","name":"踝关节绕环","instructions":["扶住深蹲架等稳固物体保持平衡。","将右脚抬离地面约5厘米，以大脚趾画圈带动踝关节旋转，一圈算一次，保持自然呼吸。","右脚完成后，换左脚重复。"],"instructionStatus":"complete"},"Ankle_On_The_Knee":{"sourceName":"Ankle On The Knee","name":"仰卧4字臀部拉伸","instructions":["仰卧，屈膝，双脚踩地。","将一侧脚踝搭在另一侧膝盖上。","双手抱住下方腿的大腿或膝部，将双腿拉向胸前，放松颈肩。保持10–20秒后换侧。"],"instructionStatus":"complete"},"Anterior_Tibialis-SMR":{"sourceName":"Anterior Tibialis-SMR","name":"胫骨前肌筋膜放松","instructions":["坐在地面，双膝弯曲，双脚踩地。","使用肌肉按摩滚轮或滚棒，对小腿前外侧肌肉施加适度压力。从膝下滚动至踝上，避开骨性突起，紧张点停留10–30秒，换侧重复。"],"instructionStatus":"complete"},"Anti-Gravity_Press":{"sourceName":"Anti-Gravity Press","name":"反重力推举","instructions":["将杠铃放在上斜凳头端后方的地面上。","躺到长凳上,用伸缩的握住,从地板上把巴铃拿起来。 扭动肘部,用倒转的弯曲把吧台伸近你的胸部。 这将是你的起点。","首先,按住头前的巴铃,伸展肘部。在整个运动中,手臂与地面平行。","回到起点 重复完成"],"instructionStatus":"complete"},"Arm_Circles":{"sourceName":"Arm Circles","name":"手臂绕环","instructions":["站立，双臂向两侧伸直，与地面平行、与躯干呈90°。","双臂缓慢画直径约30厘米的圆，保持自然呼吸。","持续约10秒，然后反方向绕环。"],"instructionStatus":"complete"},"Arnold_Dumbbell_Press":{"sourceName":"Arnold Dumbbell Press","name":"阿诺德哑铃推举","instructions":["坐在带靠背的训练凳上，双手持哑铃于上胸前，掌心朝向自己，屈肘并将上臂靠近躯干，类似弯举的顶端姿势。","向上推起哑铃，同时转动手腕，使掌心逐渐朝前。","呼气，继续上推至双臂在头顶充分伸展。","顶端停留一秒，吸气缓慢下放，同时反向转动手腕，使掌心重新朝向身体。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Around_The_Worlds":{"sourceName":"Around The Worlds","name":"哑铃环绕飞鸟","instructions":["趴在平坦的凳子上,每只手握着一个哑铃,手掌对着天花板。提示:你的双臂应该与地板和大腿平行。为了避免受伤,请确保手肘稍稍弯曲。这是你的起步位置。","现在通过设置一个半圆圈来移动哑铃, 当您将它们从最初的位置移到头顶。 所有运动都应该随时与地面平行的手臂发生。 当您执行运动的这一部分时, 请呼吸 。","逆向移动, 将重量返回到开始位置, 当您呼气时 。"],"instructionStatus":"complete"},"Atlas_Stone_Trainer":{"sourceName":"Atlas Stone Trainer","name":"阿特拉斯石训练","instructions":["这个训练员能有效培养阿特拉斯·斯通的体力 帮助那些没有机会接触石头的人 通常都是用酒吧的尽头或沉重的管子制造的","开始把想要的重量加到吧台上。 将重量拉开, 将手臂围在执行上, 弯曲臀部 。","开始是把重量拉到膝盖上,穿过臀部。当重量减轻膝盖时,它可以通过放在大腿上,坐在后座,紧紧拥抱胸口来拉。","完成运动时, 要通过你的臀部和膝盖尽可能地提高体重。 重量可以返回到大腿或地面, 以便连续重复 。"],"instructionStatus":"complete"},"Atlas_Stones":{"sourceName":"Atlas Stones","name":"阿特拉斯石搬运","instructions":["开始在你的脚中间使用地图册。 弯腰将你的手臂垂直地围在阿特拉斯·斯通周围, 试图将手指放在石头下面。 许多石头的底部将有一个小块平板, 这将使石头更容易握住。","把石头拉进你的躯干 开车穿过你的后半脚 把石头从地上拉出来","当石头穿过膝盖, 滑过它 坐在后面, 拉着石头 在你的大腿上。","低头坐好, 将石头放在胸前, 当你改变手柄, 爬到石头上。 站好, 与你的臀部一起开车。 离装货平台很近, 然后往后倾斜, 伸展臀部, 尽可能把石头抬高 。"],"instructionStatus":"complete"},"Axle_Deadlift":{"sourceName":"Axle Deadlift","name":"粗杆硬拉","instructions":["接近吧台, 使它居于你的脚上。 您的脚应该与臀部宽度相隔。 按肩部宽度按下臀部, 使肩部的刀片能够伸展。 通常, 您会用上下抓紧 。","用你的双脚和手握, 深呼吸, 低低你的臀部, 伸动膝盖直到你的腿碰到酒吧。 向前看, 抬起你的胸和背部, 开始开车穿过高跟鞋, 把重量向上移动 。","杠铃经过膝盖后，主动向后拉杠，同时夹紧肩胛骨并将髋部向前顶。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"complete"},"Back_Flyes_-_With_Bands":{"sourceName":"Back Flyes - With Bands","name":"弹力带反向飞鸟","instructions":["在一个固定的柱子周围 运行一个乐队 像一个蹲架。","抓住乐队的把手 后退 让乐队的紧张情绪上升","左手伸直, 右手伸直。 提示 : 您的双臂应该直直, 与地板平行, 与身体垂直。 您的双脚应该固定在地板上, 肩部宽度。 这将是你的起点 。","当你们呼气时,请将双臂向两侧和向后移动。请将双臂伸展到与地面平行。请继续移动,直到手臂伸展到两侧。","暂停后,回到你吸气时的原位","按建议次数重复。"],"instructionStatus":"complete"},"Backward_Drag":{"sourceName":"Backward Drag","name":"倒向拖拽","instructions":["装上带有所需重量的雪橇,将绳子或带子绑在雪橇上,以便你能够抓住。","开始练习, 向后移到一定的距离 。 向后倾斜, 伸展腿部, 以便尽快移动 。"],"instructionStatus":"complete"},"Backward_Medicine_Ball_Throw":{"sourceName":"Backward Medicine Ball Throw","name":"药球后抛","instructions":["如果缺少伴侣,球可以扔到墙上或被捡到或被扔到墙上。","站在你搭档面前几米处 向着同一个方向 开始把球放在两腿之间","蹲下,然后大力反转方向 全面延伸,然后把球扔到你的搭档头上","然后,你的搭档可以把球卷回给你。重复想要的重复次数。"],"instructionStatus":"complete"},"Balance_Board":{"sourceName":"Balance Board","name":"平衡板训练","instructions":["把平衡板放在你面前","站起来,试着平衡自己","保持平衡,只要有需要。"],"instructionStatus":"complete"},"Ball_Leg_Curl":{"sourceName":"Ball Leg Curl","name":"健身球腿弯举","instructions":["开始在地板上 躺在你的背上 脚放在球顶上","将球的位置定位到腿伸长时 你的脚踝会放在球顶上","把屁股从地上抬起来 保持肩膀和脚的重量","膝盖扭动 尽量拉紧球 绑起大腿","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"Band_Assisted_Pull-Up":{"sourceName":"Band Assisted Pull-Up","name":"弹力带辅助引体向上","instructions":["您可以使用不同的波段来提供不同程度的援助 。","把乐队的尾部拉下来, 并放置一个弯曲的膝盖到圆圈里, 保证它不会滑出。 给酒吧一个中到宽的控制。 这将是你的起始位置 。","左手肘应该被推到你的身边。 右手肘应该拉到前面, 试图让你的下巴跨过酒吧。 避免摇摆或手淫动作 。","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"Band_Good_Morning":{"sourceName":"Band Good Morning","name":"弹力带早安式体前屈","instructions":["使用41英寸的波段, 站到一头, 伸展你的脚。 弯腰在臀部, 绕过颈部后面的波段。 这将是你的起始位置 。","保持双腿直直 穿过臀部 直到近垂直的位置","确保回到起点时不要背部绕过"],"instructionStatus":"complete"},"Band_Good_Morning_Pull_Through":{"sourceName":"Band Good Morning (Pull Through)","name":"弹力带早安式髋铰链","instructions":["把乐队环绕在柱子上。 站开一点, 绕过颈部的对面。 你的手可以帮助把乐队固定在位置上 。","首先弯下臀部, 尽可能把屁股往后拉。 保持后退, 往前弯到大约90度。 您的膝盖应该稍微弯下一点 。","回到起步位置, 穿过臀部 回到一个站立位置。"],"instructionStatus":"complete"},"Band_Hip_Adductions":{"sourceName":"Band Hip Adductions","name":"弹力带髋内收","instructions":["锁定一个带子围绕一个固态柱或其他对象。","站在左侧站到柱子上 右脚穿过乐队 绕过脚踝","站直了,如果需要,就守住岗位,这是你的起点","膝盖保持直直 右腿抬到另一边去","回到开始位置,重复所需的代表数。","换另一侧。"],"instructionStatus":"complete"},"Band_Pull_Apart":{"sourceName":"Band Pull Apart","name":"弹力带反向拉开","instructions":["开始你的手臂伸直 在你的前面, 握着乐队 用双手。","发动运动 进行反向飞翔运动 将双手向侧移动","在运动过程中保持肘部伸展, 将乐队带到胸前。 确保练习时肩膀保持后退 。","暂停行动 回到原位"],"instructionStatus":"complete"},"Band_Skull_Crusher":{"sourceName":"Band Skull Crusher","name":"弹力带仰卧臂屈伸","instructions":["系好带子,系好架子或长椅的底部, 系好长椅, 系好带子, 系好头部。","抓住乐团,抬起肘部,使上臂直到地板上。用肘部伸展,乐团应该放在你的头上。这是你的起步位置。","把手肘伸直 保持手臂上部 暂停运动 回到起点"],"instructionStatus":"complete"},"Barbell_Ab_Rollout":{"sourceName":"Barbell Ab Rollout","name":"杠铃腹肌滚轮","instructions":["为了进行这项训练,你需要进入俯卧撑的位置,但是,你不用手放在地板上,而是去奥林匹克酒吧(每边装满5-10磅),这是你的起步位置。","在你的背上保持一个小拱门, 抬起你的臀部, 向你的脚边滚动。 提示 : 随着你运动的开始, 你的臀部应该上升, 你应该保持腹部的紧紧, 并且随时保持你的背部姿势。 另外, 您的手臂应该一直与地面保持垂直。 如果您不这样做, 您将会把肩膀和背部都打好。","在顶部第二次收缩后 开始把巴铃 慢慢地推向起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Ab_Rollout_-_On_Knees":{"sourceName":"Barbell Ab Rollout - On Knees","name":"跪姿杠铃腹肌滚轮","instructions":["每边都装满5 -10磅的奥运铃声 跪在地上","现在,你们把手放在地上,跪在地上,这是你们的起步位置。","慢慢地将巴铃滚向前方, 将身体伸向直方。 提示 : 尽量往下移, 不要用身体触摸地板 。 在运动的这一部分中呼吸 。","在拉伸的位置暂停第二次后, 当呼吸时, 开始把自己拉回起始位置 。 提示: 慢慢走, 一直保持你的腹部紧紧 。"],"instructionStatus":"complete"},"Barbell_Bench_Press_-_Medium_Grip":{"sourceName":"Barbell Bench Press - Medium Grip","name":"杠铃平板卧推","instructions":["仰卧在平板凳上，采用中等握距握住杠铃；双臂伸直，将杠铃从架上取下并稳定在胸部上方。","吸气，缓慢下放杠铃，直到杠铃轻触胸部中段。","短暂停顿后呼气，将杠铃推回起始位置，顶部收紧胸肌。","下放过程尽量控制得比推起过程更慢。","完成计划次数后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Barbell_Curl":{"sourceName":"Barbell Curl","name":"杠铃弯举","instructions":["站直，双手以肩宽反握杠铃，掌心朝前，肘部靠近躯干，作为起始姿势。","保持上臂固定，呼气并收缩肱二头肌，将杠铃向前上方弯举，仅前臂移动。","弯举至肱二头肌充分收缩、杠铃接近肩部高度，顶峰保持一秒。","吸气，缓慢将杠铃放回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Curls_Lying_Against_An_Incline":{"sourceName":"Barbell Curls Lying Against An Incline","name":"上斜凳仰卧杠铃弯举","instructions":["躺在长椅上 手臂握着巴铃 挂在水平线上","在保持上臂固定的同时, 尽量将重量缩高, 并挤压 biceps 。 吸气时要执行运动的这一部分 。 提示 : 只有前臂才能移动 。 不要挥动手臂 。","第二次收缩后, 慢慢回到开始位置, 当你吸气。 提示: 请确保你一路往下走 。","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Deadlift":{"sourceName":"Barbell Deadlift","name":"杠铃硬拉","instructions":["站在杠铃前方，双脚约与髋同宽。","屈髋屈膝并保持背部稳定，双手以适当握距握住杠铃。","蹬地伸膝，同时伸髋站起；杠铃沿身体附近移动，顶部站直并保持躯干稳定。","屈髋屈膝，控制杠铃沿身体下放，直到杠铃片回到地面。","按计划次数重复，整个过程避免借助惯性。"],"instructionStatus":"complete"},"Barbell_Full_Squat":{"sourceName":"Barbell Full Squat","name":"杠铃全蹲","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 开始将栏架设置在肩部的顶部。 一旦选择正确的高度, 并装入了栏杆, 就会在栏下踩到肩部的后部( 略微置于颈部以下) 。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用脚趾轻点的肩膀和半边姿势把腿放好。 保持头部高高高, 保持背部直直。 这将是你的起点 。","开始慢慢降低吧台, 弯下膝盖, 坐在臀部, 保持头部的直姿势 。 继续往下直到腿部在小腿上 。 当您执行运动的这一部分时, 吸入 。","开始抬起吧台 当你呼气的时候 用脚跟或脚的中间推地板 当你把腿伸直 伸展臀部 回到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Glute_Bridge":{"sourceName":"Barbell Glute Bridge","name":"杠铃臀桥","instructions":["开始坐在地上, 双腿上放上满满的巴铃。 使用一个肥巴或者在巴子上放上一个垫子可以大大减轻这次练习造成的不适。 滚动吧, 将它直接放在你的臀部上方, 并平躺在地上 。","开始运动时要用你的高跟鞋,将你的臀部垂直伸展到吧台。你的体重应该由你的上背和脚的脚跟支撑。","尽可能扩大范围,然后扭转恢复起点的动议。"],"instructionStatus":"complete"},"Barbell_Guillotine_Bench_Press":{"sourceName":"Barbell Guillotine Bench Press","name":"杠铃断头台卧推","instructions":["使用中等宽柄(在前臂和上臂之间运动的中间产生90度角),从架子上抬起栅栏,用锁住的手臂紧紧抓住颈部。这将是你的起步位置。","当你呼吸的时候 慢慢地把吧台拉下来 直到它从你脖子上移开1英寸","稍稍暂停一下, 将酒吧带回开始位置, 当你呼吸时, 并用胸部肌肉将酒吧推开。 将手臂锁住, 将胸口挤到合同位置, 保持一下, 然后开始慢慢地下降。 它至少需要两倍的时间才能下楼, 而不是上楼 。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Barbell_Hack_Squat":{"sourceName":"Barbell Hack Squat","name":"杠铃哈克深蹲","instructions":["直立地站起来, 紧紧地握着一个巴铃, 并肩膀宽的双脚。 提示 : 肩部宽度的握紧, 最好靠手掌向后。 您可以用手环来进行此项练习, 以便更好的握紧。 这将是你的起始位置 。","头部和眼睛向上和向后,蹲到上大腿与地板平行,慢慢地往下呼吸。","主要是用脚跟按 挤压大腿, 回到你呼吸的时候。","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Hip_Thrust":{"sourceName":"Barbell Hip Thrust","name":"杠铃臀推","instructions":["坐在地面，身后放置训练凳，杠铃横放在双腿上；可使用杠铃垫减轻髋部压力。","将杠铃滚动至髋部正上方，向后倚靠训练凳，使肩胛骨靠近凳面上缘。","双脚蹬地并伸展髋部，将髋部向上推起；由肩胛骨和双脚支撑身体，达到顶端后控制下放，回到起始位置。"],"instructionStatus":"complete"},"Barbell_Incline_Bench_Press_-_Medium_Grip":{"sourceName":"Barbell Incline Bench Press - Medium Grip","name":"杠铃上斜卧推（中握距）","instructions":["躺回长椅上。 使用中宽的抓紧( 握紧在前臂和上臂之间运动的中间产生90度角), 从架子上抬起栅栏, 并用锁住的手臂紧紧地抓住它。 这将是你的起始位置 。","当你吸气的时候 慢慢下来 直到你感觉到胸前的酒吧","暂停一下后, 当您呼吸时, 将栏杆带回起始位置, 并用胸肌将栏杆推开。 将手臂锁在合同位置上, 挤压胸部, 握住一秒钟, 然后开始慢慢下来 。 提示: 跳下去至少需要两倍的时间 。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Barbell_Incline_Shoulder_Raise":{"sourceName":"Barbell Incline Shoulder Raise","name":"杠铃上斜肩部平举","instructions":["回到加线座椅上。 使用中等宽的抓紧( 握紧略大于肩宽), 从架子上抬起栅栏, 并用双臂直握住。 这将是你的起始位置 。","保持手臂直直 抬起绳子 抬起肩部刀片 抬起肩膀","把酒吧带回你呼吸时的起点","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Lunge":{"sourceName":"Barbell Lunge","name":"杠铃弓步蹲","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 开始将栏架设置在肩部下方的架子上。 一旦选择了正确的高度, 栏杆就装满了, 跳到吧台下面, 将你的肩膀的背部( 稍微放在颈部下方) 放在上方 。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 右腿往前走, 蹲在腰部, 保持身体的直立, 保持平衡 。 吸气时, 请往下吸气 。 注意: 不要让膝盖跨过脚趾, 因为这会给膝关节造成不应有的压力 。","呼气，以脚跟发力蹬地，回到起始位置。","按建议次数完成后，换左腿重复。"],"instructionStatus":"complete"},"Barbell_Rear_Delt_Row":{"sourceName":"Barbell Rear Delt Row","name":"杠铃后三角肌划船","instructions":["你们当保持强壮,你们用宽大的手掌和手掌扶住一个巴铃。","膝盖稍微弯曲弯曲, 当你保持自然的背轴时。 当手臂握着吧台时, 把手放在你前面。 一旦你的躯体与地板平行, 手肘就会反射出身体。 提示: 你的躯体和手臂应该像字母“ T ” 。 现在你可以开始运动了 。","在保持上臂与躯体垂直时, 当挤压后三角形并呼吸时, 将巴铃拉向上胸口。 提示 : 当正确操作时, 此练习应该像长椅按键。 另外, 避免使用您的双倍键进行操作 。 聚焦于瞄准后三角形; 手臂只应作为钩子作用 。","慢慢回到你呼吸的最初位置","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Rollout_from_Bench":{"sourceName":"Barbell Rollout from Bench","name":"凳上杠铃腹肌滚轮","instructions":["把满载的巴铃放在地上,放在凳子的尽头,两条腿跪在凳子上,用介质来拉紧巴铃。这是你的起步位置。","首先,要从臀部向前伸展,慢慢地推动栏杆。当您推出时,将肩膀伸展到头部上方的栏杆上。确保您的手臂在整个运动中保持伸展。","当酒吧尽可能向前移动时,请回到起点。"],"instructionStatus":"complete"},"Barbell_Seated_Calf_Raise":{"sourceName":"Barbell Seated Calf Raise","name":"坐姿杠铃提踵","instructions":["在平板凳前放一个大约12英寸的街区","坐在长椅上 把你的脚球放在街区上","有人在你上大腿上放个巴铃 在你膝盖上3英寸处,然后按住它","抬起脚趾 尽可能高 当你挤压小腿和呼吸。","第二次收缩后, 慢慢回到起点 。 提示 : 要获得最大效益 , 尽量拉伸小腿 。","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Shoulder_Press":{"sourceName":"Barbell Shoulder Press","name":"坐姿杠铃肩推","instructions":["在深蹲架内坐在带靠背的训练凳上，将杠铃架调至头部略上方的高度，双手正握杠铃，掌心朝前。","将杠铃取下并推至头顶上方，控制杠铃位于头部略前方，建立稳定的推举姿势。","吸气，缓慢将杠铃下放至肩部高度。","呼气，将杠铃向上推回。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Shrug":{"sourceName":"Barbell Shrug","name":"杠铃耸肩","instructions":["双脚与肩同宽站立，双手正握杠铃于身体前方，掌心朝向大腿，握距略宽于肩；必要时可使用助力带。","呼气，尽可能向上耸肩，顶峰保持一秒，不要借助肱二头肌弯举杠铃。","吸气，缓慢放低肩部回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Shrug_Behind_The_Back":{"sourceName":"Barbell Shrug Behind The Back","name":"杠铃背后耸肩","instructions":["双手背着一根巴铃,用一根伸伸伸的手柄(对背的手柄),用双脚直立起来。提示:你的手应该宽于肩部宽度。您可以使用手环来进行此项练习,以便更好的握住。这将是您的起始位置。","肩膀抬得越远越好 呼吸的时候 将收缩维持在一秒钟。提示:不要试图用你的biceps来抬起巴铃。手臂应该一直伸展。","吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Side_Bend":{"sourceName":"Barbell Side Bend","name":"杠铃侧屈","instructions":["起立 、 举起 铃 、 放在 你 肩膀 的 背上 、 ( 略微 放在 脖子 下 ) 你 的 脚 、 应当 分开 肩部 宽度 、 这是 你 的 先行 位置","保持背部挺直、抬头，只从腰部向右侧屈，尽可能向右弯曲。侧屈时吸气，保持一秒，再呼气回到起始姿势。注意：身体其他部位保持稳定。","然后向左侧屈，重复动作。保持一秒，再回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Side_Split_Squat":{"sourceName":"Barbell Side Split Squat","name":"杠铃侧向分腿蹲","instructions":["起立 、 扶起 的 铃铃 、 放在 你 肩膀 的 背上 、 ( 略微 放在 颈下 ) 。 你 的 脚 应该 宽 的 、 和 铅 腿 的 腿 、 伸向 另一 边 。 这将 作 你 的 先行 姿势","将你的身体弯到脚的侧面, 弯下你的腿的膝盖和臀部, 保持相反的腿只稍微弯下。 当你把身体弯下时, 呼吸 。","回到起步位置, 延长主腿的臀部和膝盖。 当您执行这个动作时, 呼气 。","在执行所建议的代表人数之后,用相反的腿重复该调动。"],"instructionStatus":"complete"},"Barbell_Squat":{"sourceName":"Barbell Squat","name":"杠铃深蹲","instructions":["建议在深蹲架内进行。将杠铃架调整到略低于肩部的位置，确认重量和安全设置后再开始。","杠铃置于上背部，双手握杆，蹬地站起并从支架中取出杠铃。","双脚约与肩同宽，脚尖略微外展，保持躯干稳定、背部自然挺直。","屈髋屈膝缓慢下蹲，膝盖方向与脚尖一致，在自身活动度允许的范围内控制深度。","脚跟和全脚掌稳定蹬地，伸髋伸膝站起，回到起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Barbell_Squat_To_A_Bench":{"sourceName":"Barbell Squat To A Bench","name":"杠铃箱式深蹲","instructions":["为了安全起见,这种练习最好在蹲下架内进行。 首先,在你身后设一个平板凳或一个盒子。 平板凳用来教你怎么把臀部放回去,然后打入深度 。","缩略语","然后,在与你的高度最匹配的架子上设置条子。一旦正确的高度被选定,然后将条子装满,就踩在吧子下面,把肩膀的后部(略微放在颈部下方)放在它上方。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离开深蹲架，双脚采用与肩同宽的中等站距，脚尖略微外展。始终抬头目视前方，避免低头导致失去平衡，同时保持背部挺直。这是起始姿势。（此处以中等站距为例，可根据训练目标选择宽站距或窄站距。）","开始通过弯曲膝盖和臀部向后坐来慢慢降低吧台。 继续往下, 直至你稍微触摸后面的长凳。 当您执行运动的这一部分时, 吸入。 提示 : 如果您正确练习, 膝盖前面应该用直径与前侧垂直的脚趾做一个假想的直线 。 如果您的膝盖超过想象的直线( 如果它们超过你的脚趾) , 那么您会给膝盖施加不适当的压力, 并且动作不正确 。","开始抬起吧台 当你呼气的时候 用脚跟推地板 当你伸直腿 伸展臀部 回到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Barbell_Step_Ups":{"sourceName":"Barbell Step Ups","name":"杠铃踏台阶","instructions":["你们当站立起来,手持放在你们肩膀后面的barbell,站在一个高台的后面(例如用来在平板凳后面打洞的),这是你们的起步位置。","将右脚放在垫高平台上，通过伸展右侧髋关节和膝关节踏上平台。主要用脚跟发力，将身体抬起，再将左脚也放到平台上。上台发力时呼气。","吸气，屈曲右侧髋关节和膝关节，先用左腿向下踏回地面。随后将右脚放回左脚旁，恢复站立姿势。","右腿完成建议次数后，换左腿重复。"],"instructionStatus":"complete"},"Barbell_Walking_Lunge":{"sourceName":"Barbell Walking Lunge","name":"杠铃行走弓步蹲","instructions":["开始站在肩膀宽度分开的肩膀上 上背有个巴铃","单腿向前迈步，屈膝下沉髋部，直到后侧膝盖几乎触地。保持躯干直立，前侧膝盖位于脚掌上方。","以前侧脚跟蹬地，同时伸展双膝，站起回到起始姿势。","后侧脚向前迈步，在另一侧重复弓步蹲。"],"instructionStatus":"complete"},"Battling_Ropes":{"sourceName":"Battling Ropes","name":"战绳","instructions":["练习需要一条重绳子 固定在15到20英尺外的中间 站在绳子前,用手臂伸到侧面","尽快把一只手臂抬到肩膀上 开始行动","当你让手臂掉到起步位置时 举起另一边","继续左臂和右臂交替 尽可能快地上下鞭打绳索"],"instructionStatus":"complete"},"Bear_Crawl_Sled_Drags":{"sourceName":"Bear Crawl Sled Drags","name":"熊爬拖雪橇","instructions":["系上安全带或松绑的重量带,将铁链绑在背上,以便你们远离雪橇。弯下腰,以便你们的手放在地上。你的背要平坦,膝盖要弯曲。这是你们的起步位置。","以双腿驾驶开始, 左转右转。 请用双手保持平衡, 帮助拉动 。 当您移动到一定距离时, 请尽量保持后背平坦 。"],"instructionStatus":"complete"},"Behind_Head_Chest_Stretch":{"sourceName":"Behind Head Chest Stretch","name":"辅助头后胸部拉伸","instructions":["坐直于地面，同伴站在身后。","双手放于头后，肘部向后打开，由同伴扶住双肘。","保持双手在头后，轻轻尝试向前收肘至少10秒，同伴提供阻力使肘部保持不动。","放松肌肉，由同伴轻轻向后拉肘至舒适幅度。及时沟通，避免过度拉伸。"],"instructionStatus":"complete"},"Bench_Dips":{"sourceName":"Bench Dips","name":"凳上臂屈伸","instructions":["背对稳固训练凳，双手约与肩同宽撑住凳边，双臂伸直，双腿向前伸展。","吸气，屈肘缓慢下降身体，原动作建议肘部夹角略小于90°；以肩部舒适、能够控制的幅度为限，肘部靠近身体，前臂朝下。","收缩肱三头肌，伸肘将身体推回起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Bench_Jump":{"sourceName":"Bench Jump","name":"越凳跳","instructions":["在身体前方约30–60厘米处放置稳固箱凳，双脚与肩同宽站立。","略微下蹲准备起跳，同时向后摆臂。","快速伸展髋、膝、踝关节向上跳起，双臂向前上方摆动。","跳过箱凳，屈膝落地，用双腿缓冲冲击。","转身面向相反方向，跳回箱凳另一侧。"],"instructionStatus":"complete"},"Bench_Press_-_Powerlifting":{"sourceName":"Bench Press - Powerlifting","name":"力量举卧推","instructions":["首先躺在长凳上,如果可能的话,把头放到吧台之外。 将脚放在下面, 将背部弯开。 利用吧台帮助支撑你的体重, 把肩膀从长椅上抬起来, 把它们拉起来, 将肩部的刀片挤在一起。 用你的脚把陷阱推到长凳上。 在整个运动中保持这种紧身位置 。","无论你握得多宽,它应该覆盖在酒吧的戒指上。 拉起酒吧的架子,不拉起你的肩膀。集中力量挤压酒吧,试图拉开它。","把吧台放下你的下胸或上腹, 酒吧、手腕和肘部应该随时保持排队。","杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"complete"},"Bench_Press_-_With_Bands":{"sourceName":"Bench Press - With Bands","name":"弹力带卧推","instructions":["用平坦的长凳 保护长凳脚下最接近你的头部的带子","一旦乐队安全了, 抓住它两个把手 并躺在长凳上。","伸展你的手臂 让你把乐队的把手 放在你面前肩膀宽。","双手调整至与肩同宽后，向前旋转手腕，使掌心朝外，作为起始姿势。","慢慢地把把手拿下来 直到肘部形成90度角","呼吸时, 用你的胸肌把把手抬起来。 将手臂锁在合同位置上, 挤压你的胸部, 保持一下, 然后慢慢下来。 提示 : 下降至少需要两倍的时间。","按照训练计划规定的次数重复该动作。"],"instructionStatus":"complete"},"Bench_Press_with_Chains":{"sourceName":"Bench Press with Chains","name":"链条卧推","instructions":["调整头条链, 缩短到所需的长度 。 将链条绑在条子的袖子上 。","躺在长凳上, 可能的话, 把头放在吧台之外。 将你的脚插在下面, 将你的背弯开。 用吧台来帮助支撑你的体重, 把肩膀从长椅上抬起来, 把它们拉起来, 把肩部的刀片挤在一起。 用你的脚把陷阱推到长凳上。 在整个运动中保持这种紧凑的身体位置。 无论你的控制力有多大, 它应该覆盖在棍子上的戒指上。","从架上取下杠铃时不要让肩部前伸。用力握紧杠铃，想象将杠铃向两侧拉开。将杠铃下放至下胸部或上腹部，始终保持杠铃、手腕和肘部处于同一直线。","杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"complete"},"Bench_Sprint":{"sourceName":"Bench Sprint","name":"凳上冲刺跑","instructions":["站在地上 一只脚躺在长凳上 或盒子上 脚跟靠近边缘","脚踩在凳子上 伸直到臀部和膝盖","地上方有相反的脚 在盒子的顶部, 返回你的另一只脚 回到起点位置。","继续从一只脚到另一只脚的交替完成集 。"],"instructionStatus":"complete"},"Bent-Arm_Barbell_Pullover":{"sourceName":"Bent-Arm Barbell Pullover","name":"屈臂杠铃上拉","instructions":["躺在平板凳上,用肩膀伸宽的巴铃。","扶着吧台,在你的胸口 弯下腰,这是你的起点","把手臂放在弯臂位置的同时 慢慢降低头部后面的弧线 呼吸直到胸口有伸展","在那个时候,用降低重量的弧,把巴铃带回起步位置,并在你进行这一动作时呼气。","在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"complete"},"Bent-Arm_Dumbbell_Pullover":{"sourceName":"Bent-Arm Dumbbell Pullover","name":"屈臂哑铃上拉","instructions":["将一只哑铃竖直放在平板凳上。","确保哑铃稳固放在凳子上方，身体横向垂直于凳面躺下，只有肩部支撑在凳面上，形成十字姿势。髋部低于凳面，双膝弯曲，双脚稳固踩地，头部悬于凳子外。","用两只手捏住哑铃,然后用弯曲的手将它直压在你的胸口上。两只手掌应该按在哑铃的下侧。这是你的起步位置。注意:要保证练习用的哑铃是安全的。用一个带松盘的哑铃可以使哑铃分崩离析,倒在你的脸上。","将手臂锁在弯臂位置的同时 慢慢降低头部后方的弧度 呼吸直到胸口有伸展","沿下放时的弧线将哑铃抬回起始位置，完成时呼气。","在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"complete"},"Bent-Knee_Hip_Raise":{"sourceName":"Bent-Knee Hip Raise","name":"屈膝反向卷腹","instructions":["仰卧地面，双臂放于身体两侧。","双膝弯曲约75°，双脚抬离地面约5厘米。","保持屈膝角度，收缩下腹，将膝盖拉向身体，同时骨盆后卷使臀部离地。呼气，终点双膝位于胸部上方。","顶端收腹一秒，吸气缓慢还原，全程控制动作。","按建议次数重复。"],"instructionStatus":"complete"},"Bent_Over_Barbell_Row":{"sourceName":"Bent Over Barbell Row","name":"杠铃俯身划船","instructions":["双手正握杠铃，膝盖微屈，从髋部向前俯身，保持背部自然挺直，直到躯干接近与地面平行。","保持躯干稳定，呼气并将杠铃拉向身体，肘部贴近身体。","在顶部挤压背部肌群，短暂停顿后吸气，缓慢将杠铃放回起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench":{"sourceName":"Bent Over Dumbbell Rear Delt Raise With Head On Bench","name":"头靠凳俯身哑铃反向飞鸟","instructions":["双手各持哑铃站立，面前放置上斜凳。","保持腰背自然曲线，屈髋前倾至额头轻靠凳面、躯干接近水平。双臂自然垂下，掌心相对。","保持躯干不动、肘部微屈，呼气将哑铃向两侧抬起至手臂接近水平；不要摆动躯干或刻意把手臂拉向后方。","顶峰收缩一秒，缓慢下放哑铃。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Bent_Over_Low-Pulley_Side_Lateral":{"sourceName":"Bent Over Low-Pulley Side Lateral","name":"俯身低位绳索侧平举","instructions":["选择一个重量,用右手握住低滑轮的把手。","弯腰,直到你的躯体几乎与地板平行。你的腿应稍微弯曲,左手应放在你的左下大腿上。你的右臂应挂在肩膀上,肘部应稍稍弯曲。这是你的起步位置。","右臂抬高,手肘稍微弯曲, 向侧抬高, 直到手臂平行在地板上, 与右耳相配合。 当您执行这个步骤时, 请呼吸 。","慢慢地降低重量 回到开始的位置 当你呼吸。","重复建议的重复次数,并用另一臂重复移动。"],"instructionStatus":"complete"},"Bent_Over_One-Arm_Long_Bar_Row":{"sourceName":"Bent Over One-Arm Long Bar Row","name":"俯身单臂长杠划船","instructions":["在奥林匹克杠铃的一端加装重量，并将另一端固定在墙角，或用重物压住，防止杠铃向后滑动。","向前屈髋，使躯干尽量接近与地面平行，膝盖微屈。","现在用一只手臂抓住吧台 放在重物放在那里的侧面 另一只手放在膝盖上","用肘把棒子拉直,直到板子触摸你的下胸。 抬起重量时挤压后肌肉, 并在运动的顶部支撑一秒钟。 当你抬起重量的时候, 呼吸出来。 提示 : 不允许任何肌肉摆动。 只有手臂可以移动 。","缓慢将杠铃下放至起始位置，充分拉伸背阔肌。注意：不要让杠铃片触地。为了获得更大的活动幅度，建议使用较小直径的杠铃片。","按建议次数完成后，换另一侧手臂。"],"instructionStatus":"complete"},"Bent_Over_Two-Arm_Long_Bar_Row":{"sourceName":"Bent Over Two-Arm Long Bar Row","name":"俯身双臂长杠划船","instructions":["在奥林匹克杠铃的一端加装重量，并将另一端固定在墙角，或用重物压住，防止杠铃向后滑动。","向前屈髋，使躯干尽量接近与地面平行，膝盖微屈。","现在用两只手臂抓住吧台 放在重物所在的盘子后面 然后把另一只手放在膝盖上","拉直吧台,用手肘直直拉,直到板块触动你的下胸。 抬起重量, 将背肌肉挤压在运动的顶部。 当你抬起重量时, 呼吸一下。 提示: 使用搅拌器或双把手电缆, 将绳索挂在棍子的尾端 。","缓慢将杠铃下放至起始位置，充分拉伸背阔肌。注意：不要让杠铃片触地。为了获得更大的活动幅度，建议使用较小直径的杠铃片。","按建议次数重复。"],"instructionStatus":"complete"},"Bent_Over_Two-Dumbbell_Row":{"sourceName":"Bent Over Two-Dumbbell Row","name":"双哑铃俯身划船","instructions":["双手各持一只哑铃，掌心朝向身体；膝盖微屈，从髋部俯身并保持背部挺直。","保持躯干不晃动，将哑铃沿身体两侧向上拉，肘部靠近身体。","在顶端收紧背部并短暂停顿，然后缓慢下放哑铃。","按计划次数重复。"],"instructionStatus":"complete"},"Bent_Over_Two-Dumbbell_Row_With_Palms_In":{"sourceName":"Bent Over Two-Dumbbell Row With Palms In","name":"俯身双哑铃对握划船","instructions":["每只手都有一个哑铃(两只手对着手),轻轻地弯下膝盖,把你的躯干往前抬,弯下腰,把背保持直直,直到几乎与地板平行。提示:请确保头抬高。当你的手臂伸直到地板和躯干时,重量应该直接挂在你的面前。这是你的起步位置。","在保持躯干固定的同时, 将哑铃举到一边, 当你呼吸的时候, 挤压肩部的刀片。 在最上面的承包位置, 挤挤压后肌肉, 并保持一秒钟。","吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Bent_Press":{"sourceName":"Bent Press","name":"屈体推举","instructions":["清除肩膀上的一个水壶铃。 将水壶铃从腿部和臀部伸展到肩膀上。 手腕应该旋转。 这将是你的起步位置 。","开始我靠在对面的壶铃上,直到你能够用自由的手触摸地面,把眼睛放在壶铃上。当你这样做的时候,按下垂直的重量,把胳膊伸直到地上。","回到一个直立的位置, 头顶有壶铃。 将壶铃还给肩膀, 重复想要重复的次数 。"],"instructionStatus":"complete"},"Bicycling":{"sourceName":"Bicycling","name":"骑行","instructions":["坐上自行车，根据身高调整座椅高度。"],"instructionStatus":"complete"},"Bicycling_Stationary":{"sourceName":"Bicycling, Stationary","name":"固定式健身车","instructions":["坐上健身车，根据身高调整座椅高度。","选择所需训练模式，必要时先踩踏启动设备。可选手动模式或预设程序；通常可输入年龄和体重估算热量消耗。训练中可调整阻力，并通过把手上的心率传感器辅助控制强度。"],"instructionStatus":"complete"},"Board_Press":{"sourceName":"Board Press","name":"木板卧推","instructions":["首先躺在长椅上,如果可能的话,把头放到酒吧之外。一到五块板,由2x6制成,可以一起被一个训练伙伴、乐队或只是被套在你的衬衫下面。","将你的脚插在下面, 并弯下背。 用吧台来支撑你的体重, 抬起你的肩膀, 并收回它们, 将肩上的刀片挤在一起。 用你的脚把陷阱推到凳子上。 在整个动作中保持这种紧凑的身体位置 。","你可以用标准长凳或肩膀宽度来聚焦三角形。 将条子拉出架子而不拉动肩膀。 条子、 手腕和肘子应该始终保持线条。 专注于挤压条子并试图拉开它 。","把酒吧放到板子上,然后用尽可能多的力气把酒吧开起来。肘部应该被塞住,直到关上。"],"instructionStatus":"complete"},"Body-Up":{"sourceName":"Body-Up","name":"前臂支撑转直臂支撑","instructions":["进入前臂平板支撑姿势，脚尖和前臂撑地，躯干保持直线，前臂间距约与肩同宽。","手掌用力撑地，同时伸展肘关节，将身体推起，保持躯干稳定。","控制屈肘，缓慢将前臂放回地面。","重复动作。"],"instructionStatus":"complete"},"Body_Tricep_Press":{"sourceName":"Body Tricep Press","name":"自重肱三头肌臂屈伸","instructions":["将横杆稳固固定在胸部高度。","双手与肩同宽握杆，后退约1–2米，双脚并拢、双臂伸直，使身体斜靠横杆。","屈肘，将身体缓慢向横杆靠近。","短暂停顿，再伸肘回到起始姿势。","熟练掌握自重版本后，原动作建议可在肩上增加链条负重。"],"instructionStatus":"complete"},"Bodyweight_Flyes":{"sourceName":"Bodyweight Flyes","name":"自重飞鸟","instructions":["位置 2 与 EZ 条同等装入的 。 请确保它们能够滚动 。","在铁杆上设一个俯卧撑的位置 双臂伸直 支撑脚趾和手的重量","把手放在栏杆上,这是你开始的位置","使用慢而有控制的动作,把你的手从身体的中间线移开,把栏杆分开。在运动的这一部分中吸入。","在尽可能地将栏杆分开之后, 将它们拉在一起, 回到起点 。 当您执行此动作时, 呼气 。"],"instructionStatus":"complete"},"Bodyweight_Mid_Row":{"sourceName":"Bodyweight Mid Row","name":"自重反向划船","instructions":["首先,用一个介质到宽的握住一个拉动装置,手掌向着离你而去。从一个吊着的姿势,将膝盖套在你的胸部上,靠在拉动装置的侧面,然后把腿放在你的侧面。这将是你的起始位置。","从你的手臂直直开始 伸展肘部 伸展肩部的刀片 抬起身体 直到你的腿接触拉动装置","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"Bodyweight_Squat":{"sourceName":"Bodyweight Squat","name":"徒手深蹲","instructions":["双脚约与肩同宽站立，可将双手放在头后或胸前。","屈髋屈膝，臀部向后向下移动，保持胸部抬起、躯干稳定。","在可控范围内下蹲，然后蹬地站起；膝盖始终朝向脚尖方向。"],"instructionStatus":"complete"},"Bodyweight_Walking_Lunge":{"sourceName":"Bodyweight Walking Lunge","name":"徒手行走弓步蹲","instructions":["开始站在你的脚肩膀宽度分开 双手放在臀部上","单腿向前迈步，屈膝下沉髋部，直到后侧膝盖几乎触地。保持躯干直立，前侧膝盖位于脚掌上方。","以前侧脚跟蹬地，同时伸展双膝，站起回到起始姿势。","后侧脚向前迈步，在另一侧重复弓步蹲。"],"instructionStatus":"complete"},"Bosu_Ball_Cable_Crunch_With_Side_Bends":{"sourceName":"Bosu Ball Cable Crunch With Side Bends","name":"BOSU球绳索侧屈卷腹","instructions":["将标准把手连接到有线机器的每个臂上 并把它们置于最向下的位置","拿个波苏球 把它放在电缆机的前面和中间","躺到波苏舞会上,你的后背被钉在球上,你的后端应该离地板近一点,不要碰它","用两只手 伸手往后 抓住每根电缆的把手","双脚摆放宽阔,双臂伸直,双膝之间伸直,双手应放在膝盖上。","用绳索的上角保持手臂直直直直直直直的直线 将你的躯体放高一点","保持手臂的僵硬姿势 慢慢地回到起点 背靠着波苏舞会 腹部变长","重复同样的动作到失败。","一旦你失败了, 保持你的腹部紧紧, 并提升你的躯干到平板位置 让你的背部从波苏球升起。","把手伸到一边, 保持直。 开始交替弯曲, 伸到高跟鞋上! 完成的动作将集中在你的遗念上 。"],"instructionStatus":"complete"},"Bottoms-Up_Clean_From_The_Hang_Position":{"sourceName":"Bottoms-Up Clean From The Hang Position","name":"悬垂位壶铃底朝上翻举","instructions":["以一只手直立地 举起手来做运动","大力摇动水壶铃,然后大力倒转,尽可能地把水壶铃敲碎,把水壶铃抬到肩膀上。"],"instructionStatus":"complete"},"Bottoms_Up":{"sourceName":"Bottoms Up","name":"仰卧举腿抬臀","instructions":["仰卧地面，双腿伸直，双臂放在身体两侧。","屈髋屈膝将双膝收向胸部，再向上伸直双腿至垂直地面；卷动骨盆并抬高臀部，使其离地。","短暂停顿后回到起始姿势。"],"instructionStatus":"complete"},"Box_Jump_Multiple_Response":{"sourceName":"Box Jump (Multiple Response)","name":"连续跳箱","instructions":["假设在大约一臂外的盒子或平台面前保持放松的姿势。 手臂应放在两侧,双腿应稍微弯曲。","使用手臂帮助最初的爆破, 上上上下前, 与双脚同时降落 在盒子或平台上。","立即下降或跳回原始起点; 然后重复序列 。"],"instructionStatus":"complete"},"Box_Skip":{"sourceName":"Box Skip","name":"跳箱踏步","instructions":["你需要几箱 排成大约8英尺。","开始面对第一个盒子 一只腿稍微落后于另一只腿","从后腿上开过来 尽量抬高臀部","紧接着在箱子上方,将另一条腿往前开,往上开,从盒子上跳下。 头两条腿落在第一个盒子上,两条腿在中间。","然后,一步到下一个盒子 重复。"],"instructionStatus":"complete"},"Box_Squat":{"sourceName":"Box Squat","name":"箱式深蹲","instructions":["盒子蹲着可以让您蹲到想要的深处并在蹲着运动中培养爆炸强度。 开始在电源架上, 在适当的高度后面有一个盒子。 通常, 您会瞄准一个能将您引向平行蹲着的盒子高度, 但是如果需要, 您可以训练更高或更低的 。","先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，完成向上伸展。"],"instructionStatus":"complete"},"Box_Squat_with_Bands":{"sourceName":"Box Squat with Bands","name":"弹力带箱式深蹲","instructions":["开始在适当的高度使用一个带子的电源架子。 在袖子上设置带子, 固定在带子、 架子或哑铃上, 以便有适当的张力。 如果使用哑铃, 安全它们不会移动。 另外, 确保您使用的哑铃足够大, 可以用额外的盘子来按住哑铃。 如果需要更多张力, 您可以扩大地板上的底部, 或者扼住带子。 通常, 您会瞄准一个能将您引向平行蹲地的盒子高度, 但是如果需要, 您可以训练更高或更低的 。","先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，动作结束后注意将杠铃安全放回架上。"],"instructionStatus":"complete"},"Box_Squat_with_Chains":{"sourceName":"Box Squat with Chains","name":"链条箱式深蹲","instructions":["开始在一个电源架上, 在合适的高度开始。 通常, 您会瞄准一个能将您引向平行蹲下的盒子高度, 但是如果需要, 您可以训练更高或更低 。","安装链条时，先将引导链环绕在杠铃套筒上，再用弹簧扣连接主链。调整引导链长度，确保动作顶端仍有几节链条留在地面。","先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，完成向上伸展。"],"instructionStatus":"complete"},"Brachialis-SMR":{"sourceName":"Brachialis-SMR","name":"肱肌筋膜放松","instructions":["侧卧，上臂外侧贴住泡沫轴，上臂与躯干大致处于同一直线。","抬高髋部，以手臂和双脚支撑体重，在可耐受范围内保持10–30秒，随后换侧。"],"instructionStatus":"complete"},"Bradford_Rocky_Presses":{"sourceName":"Bradford/Rocky Presses","name":"布拉德福德/洛基推举","instructions":["坐在军事记者席上, 肩部有条绳( 面向前方的手杖) 。 提示 : 您的手柄应该宽于肩部宽度, 并在巴铃下降时在前臂和上臂之间创造90度角 。 这是您的起始位置 。","一旦你拿起酒桶 正确的握住, 举起酒吧 在你的头上,通过锁住你的手臂。","慢慢地把酒吧往下压到头部后面 慢慢吸气","呼气，将杠铃抬回起始位置。","吸气时,把酒吧慢慢降低到起点,这是一次重复。","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Butt-Ups":{"sourceName":"Butt-Ups","name":"前臂支撑提臀","instructions":["进入前臂平板支撑姿势，前臂和肘部撑地，肘关节弯曲90°。","背部略微向上拱起，而不是完全保持直线。","呼气，收紧腹肌，将臀部向上抬高，缩短肋骨与髋部之间的距离，形成高位支撑姿势。","吸气，缓慢下降回起始姿势，避免腰部下塌。","按建议次数重复。"],"instructionStatus":"complete"},"Butt_Lift_Bridge":{"sourceName":"Butt Lift (Bridge)","name":"臀桥","instructions":["仰卧地面，双臂置于身体两侧，双膝弯曲，双脚约与肩同宽。","呼气，主要通过脚跟蹬地抬高髋部，保持背部稳定，顶端停留一秒。","吸气，缓慢回到起始姿势。"],"instructionStatus":"complete"},"Butterfly":{"sourceName":"Butterfly","name":"蝴蝶式拉伸","instructions":["坐在机器上,你的背板在垫子上。","控制控点 。 提示 : 您的上臂应该与地板平行 ; 相应调整机器 。 这将是你的起始位置 。","慢慢地把把手放在一起 挤在中间的胸口","慢慢回到起点 慢慢吸气 直到你的胸肌完全拉伸","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Chest_Press":{"sourceName":"Cable Chest Press","name":"绳索胸推","instructions":["调整至合适重量后坐好并握住把手。上臂与躯干约呈45°，抬头挺胸，肘部弯曲约90°。这是起始姿势。","从肘部伸展开始, 将把手放在你面前。 在你执行运动时, 将肩部的刀片收回 。","在完全扩展时暂停后,回到第一层位置,保持电缆的紧张状态。","您也可以背靠在垫子上、在斜线上、在弯曲处或交替手处执行此项动作。"],"instructionStatus":"complete"},"Cable_Crossover":{"sourceName":"Cable Crossover","name":"高位绳索夹胸","instructions":["将两侧滑轮调至头部上方，选择合适阻力，双手各握一个把手。","向前迈一步，将双手拉至身体前方，躯干从髋部略向前倾，作为起始姿势。","肘部微屈，吸气，沿弧线向两侧打开双臂，直至胸部有拉伸感。保持躯干及肘部角度稳定，主要通过肩关节完成动作。","呼气，沿原弧线收拢双臂，回到起始位置。","在起始位置停留一秒，然后按计划重复。"],"instructionStatus":"complete"},"Cable_Crunch":{"sourceName":"Cable Crunch","name":"跪姿绳索卷腹","instructions":["跪在装有绳索把手的高位滑轮下方。","双手握住绳索，将手拉至面部两侧。","髋部略微屈曲，让配重带动躯干适度伸展，作为起始姿势。避免腰部过度反弓。","保持髋部相对固定，呼气并收缩腹肌，使躯干卷曲，肘部朝大腿中部移动，保持收缩一秒。","吸气，缓慢恢复起始姿势，全程保持腹肌张力；不要选择大到需要腰部代偿的重量。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Cable_Deadlifts":{"sourceName":"Cable Deadlifts","name":"绳索硬拉","instructions":["将电缆移到塔底, 并选择适当的重量 。 直接在上方之间 。","首先,蹲下 伸展你的臀部和膝盖 直到你能够到达把手。","抓住它们之后,开始上升。 穿过你的脚跟, 伸展你的臀部和膝盖, 把手挂在你的身边。 保持你的头和胸在运动中。","到达一个完整的常备位置后,回到起点,重复。"],"instructionStatus":"complete"},"Cable_Hammer_Curls_-_Rope_Attachment":{"sourceName":"Cable Hammer Curls - Rope Attachment","name":"绳索锤式弯举","instructions":["在低位滑轮安装绳索把手，面向器械站立，距离约30厘米。","双手对握绳索，身体直立，腰背保持自然曲线。","肘部靠近身体两侧并保持固定，动作仅由前臂完成，作为起始姿势。","呼气，收缩肱二头肌，将绳索向上弯举至充分屈肘，保持上臂固定。","顶峰收缩一秒后，缓慢还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Cable_Hip_Adduction":{"sourceName":"Cable Hip Adduction","name":"绳索髋内收","instructions":["站在一个低档的滑轮前面 站在滑轮旁边的一条腿前 另一条腿在前面","把脚踝手铐绑在电缆上,也绑在滑轮旁边的脚踝上。","现在,走出堆叠 在一个宽阔的姿势 抓住滑轮系统的栏杆。","站在没有脚踝手铐(远足)的脚上,允许把脚和手铐拉向低滑轮,这是你的起步位置。","现在,用脚铐在远处的腿前移动腿部,用大腿内部来绑架臀部。 在运动的这一部分,呼吸。","吸气，缓慢回到起始位置。","重复建议的重复次数,然后用相反的腿重复同样的移动。"],"instructionStatus":"complete"},"Cable_Incline_Pushdown":{"sourceName":"Cable Incline Pushdown","name":"上斜绳索下压","instructions":["躺在长椅上 面对着高档滑轮机 上面有直直的绳索","用一个伸展的(手掌)肩膀宽的绳索,将你的手臂伸展到前面。这个绳子应该离你的上大腿大约两英寸。这是你的起步位置。","保持上臂的固定状态, 将手臂放在半圆形内, 直到酒吧直接在你的头上。 在运动的这一部分中呼吸 。","慢慢地回到起始位置, 使用您的拉特, 并保持收缩 一旦你到达起始位置。 执行此动作时, 呼吸 。","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Incline_Triceps_Extension":{"sourceName":"Cable Incline Triceps Extension","name":"上斜绳索肱三头肌伸展","instructions":["躺在长椅上 面对着高档滑轮机 上面有直直的绳索","用一个伸缩的(手掌下)伸伸缩的手柄,将右肘套在两侧。从地板上测量时,你的上臂应产生大约25度角。","保持上臂的固定状态, 伸展手臂, 以移动三角形 。 在运动的这一部分呼吸 并保持收缩一秒钟 。","慢点回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Internal_Rotation":{"sourceName":"Cable Internal Rotation","name":"绳索肩内旋","instructions":["坐在低滑轮的侧边(双腿伸展在前面或跨过前面),用最接近电缆的手臂抓住单手电缆附件。提示:如果您可以调整滑轮的高度,您可以用平板凳来代替。","手肘在90度弯曲,手臂指向滑轮。","将单手电缆挂在身体上, 将肩膀内部旋转, 直至前臂穿过腹部。 您将产生一个假想的半圆形。 提示 : 前臂应随时与躯体垂直 。","慢慢回到最初的位置","重复建议的重复次数, 然后用下臂重复移动 。"],"instructionStatus":"complete"},"Cable_Iron_Cross":{"sourceName":"Cable Iron Cross","name":"绳索十字夹胸","instructions":["首先把滑轮移到高位, 选择要使用的阻力, 并在每只手中取一个把手 。","双臂伸展到两侧的滑轮之间 头部和胸部应该抬起来 手臂形成T","把手肘伸长,把手伸直","在峰值收缩时暂停后 把你的手臂还原到起点","继续按规定重复次数移动。"],"instructionStatus":"complete"},"Cable_Judo_Flip":{"sourceName":"Cable Judo Flip","name":"绳索柔道翻转","instructions":["将绳索绑在塔上,然后将绳索移到最低的滑轮位置。 站在绳索的侧面,放宽的姿势,用双手抓住绳索。","把你的身体从滑轮上拉开 绳子从肩膀上拉开 就像你正在做柔道翻转一样","转弯时把体重移到脚上 向下拉电缆","回到起点 重复到失败","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"Cable_Lying_Triceps_Extension":{"sourceName":"Cable Lying Triceps Extension","name":"绳索仰卧肱三头肌伸展","instructions":["躺在平板凳上,用狭小的手柄抓住低滑轮的直线绳索。 提示:最容易做到的方法就是让某人在你躺下时把绳子交给你。","手臂伸展后,将栏杆放在躯体上。你的手臂和躯体应产生90度角。这是你的起始位置。","降低吧台, 在肘部弯曲, 保持上臂固定和肘部。 下到酒吧轻轻触摸你的前额 。 当您执行运动的这一部分时, 呼吸 。","当你把酒吧抬回起步位置时, 将三角形的反射速度减速。 当您执行此运动时, 呼气 。","在合同职位上停留一秒钟,重复建议重复的次数。"],"instructionStatus":"complete"},"Cable_One_Arm_Tricep_Extension":{"sourceName":"Cable One Arm Tricep Extension","name":"绳索单臂肱三头肌伸展","instructions":["用你的右手,拿起一根手柄,紧紧挂在高能滑轮上,用一根手柄固定住。你应该站在重物堆的前面。","现在把把手拉下来,使你的上臂和肘被锁在身体的侧面。你的上臂与前臂应该形成一个急性角度(小于90度 ) 。 您可以将另一臂放在腰部, 另一只腿放在你面前, 另一条腿放在后面, 以取得更好的平衡。 这将是你的起始位置 。","当您与三角形签约时, 请将单柄附件移到您的侧端, 直到您的手臂保持直。 执行此项动作时, 请呼气 。 提示 : 只有前臂应该移动 。 您的上臂应该随时保持静止 。","挤压三角形 并保持一秒钟 在这个合同状态。","慢慢地把把手放回起点","重复建议的重复次数,然后对另一臂进行相同的移动。"],"instructionStatus":"complete"},"Cable_Preacher_Curl":{"sourceName":"Cable Preacher Curl","name":"绳索牧师凳弯举","instructions":["把一个传教士坐在两英尺长的长椅上 放在一个滑轮机前面","将直线条挂在低滑轮上。","坐在传教士的凳子上 手肘和上臂牢牢地放在垫子上 并有人从低滑轮上 将铁棒交给你","抓住酒吧,把手臂伸到牧师席上,这是你的起点","开始对肩膀施药 用力挤压两颗冰球 在运动的顶部 呼气执行这个动作","现在慢慢降低重量到起点。","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Rear_Delt_Fly":{"sourceName":"Cable Rear Delt Fly","name":"绳索反向飞鸟","instructions":["把滑轮调整到合适的高度 并调整重量 滑轮应该在你的头上","用右手抓住左滑轮 用左手抓住右滑轮 在你面前穿过","发动运动,把手臂背向外移动, 保持手臂直直 当你执行运动。","运动结束时暂停,然后把把手还原到起始位置。"],"instructionStatus":"complete"},"Cable_Reverse_Crunch":{"sourceName":"Cable Reverse Crunch","name":"绳索反向卷腹","instructions":["把脚踝绑在低滑轮电缆上 然后把垫子放在地板前面","脚朝滑轮坐着,把缆绳绑在脚踝上","躺下,抬起腿,弯下膝盖,弯下90度角。你的腿和电缆应该对齐。如果没有,请把滑轮往上或往下调整,直到它们。","双手放在头后面 膝盖往内伸到躯干上 屁股从地板上抬起来","暂停一下,慢慢地,控制一下, 把你的臀部放下来, 把你的腿再回到90度的角度。 您的腹部在休息姿势上应该还有张力。","重复同样的动作失败。"],"instructionStatus":"complete"},"Cable_Rope_Overhead_Triceps_Extension":{"sourceName":"Cable Rope Overhead Triceps Extension","name":"绳索绳索过顶肱三头肌伸展","instructions":["把绳子绑在滑轮机的底部滑轮上","用两只手割断绳索,用手伸展头顶,用中性手柄(手掌对着对方)伸展手臂。你的手肘应紧贴头部,手肘应伸直到地上,手指向天花板。这是你的起步位置。","慢点放下头部后面的绳索, 当你握住上臂固定。 当您执行这个动作时, 吸气, 当您的三角形完全拉伸时, 暂停 。","回到起点 呼吸的时候 伸展你的三角形","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Rope_Rear-Delt_Rows":{"sourceName":"Cable Rope Rear-Delt Rows","name":"绳索后三角肌划船","instructions":["坐在低滑轮车站的同一位置 和坐在后面的有线电视一样","把绳子绑在滑轮上,用手握住它。你的手臂应该伸展,与地板平行,手肘会点燃。","膝盖稍微弯曲,右后仰,右后仰,这是你的起步位置。","将绳索附件拉到上胸前, 就在颈下, 当你把手肘向上和向外伸向两侧时。 继续这一动作, 直到肘部向后伸过一点。 提示 : 将上臂向上、 直向躯体, 并在整个运动中与地板平行 。","回到手臂伸展和肩膀伸展的最初位置。 当您执行运动的这一部分时, 吸气 。","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Russian_Twists":{"sourceName":"Cable Russian Twists","name":"绳索俄罗斯转体","instructions":["连接一个标准控手附件, 并定位电缆到中滑轮位置 。","躺在一个稳定球上,与电缆垂直,用一只手抓住手柄。你应该离滑轮近一点,电缆上重量的紧张。","用两只手抓住把手,把手臂伸到胸前。你的手应该与滑轮直接连线。如果没有,请把滑轮上下调整,直到它们被拉动。","保持你的臀部高举和腹部交接。 旋转你的躯体离开滑轮, 整个四肢旋转。 你的身体应该从头到膝盖都平坦。","暂停片刻, 缓慢且有节制地 重新设定开始位置。 您应该仍然在休息位置的电缆上保持侧张 。","重复同样的动作失败。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"Cable_Seated_Crunch":{"sourceName":"Cable Seated Crunch","name":"绳索坐姿卷腹","instructions":["坐在平板凳上 背对着高滑轮","用双手绑紧绳索,把双手固定在肩膀上。提示:让重量稍稍伸展下背。这将是你的起始位置。","臀部固定,腰部柔软,肘部向臀部移动。当您执行这一步时,呼吸。","吸气的时候 慢慢回到最初的位置","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Seated_Lateral_Raise":{"sourceName":"Cable Seated Lateral Raise","name":"绳索坐姿侧平举","instructions":["你们当站在对面的两只低滑轮中间,在你们后面摆一张平板凳(对准你们),你们可以选择每只滑轮的重量。","现在坐在你身后的平板凳边缘,脚放在膝盖前。","弯下腰 保持你的背部平坦 把你的躯干放在大腿上","叫人把与滑轮相连的单把手交给你。在选择重量后,用右手把左手拉开,用左脚拉开。滑轮应该从你的膝盖下跑来,双臂将伸展,手掌对着对方,手肘稍微弯曲。这是起步位置。","在保持武器固定状态的同时,将上臂举到两侧,直到它们与地面和肩膀高度平行。","慢慢地把手臂放下 进入开始位置 吸气","重复建议重复的次数。 提示: 在整个练习过程中保持上臂垂直至躯体和固定肘位( 10 度至 30 度角) 。"],"instructionStatus":"complete"},"Cable_Shoulder_Press":{"sourceName":"Cable Shoulder Press","name":"绳索肩推","instructions":["将电缆移到塔底,并选择适当的重量。","直接站在两端之间, 将绳索划在肩高处, 手掌朝前。 这将是你的起始位置 。","抬起你的头和胸膛 穿过肘部 直接按住手柄","在顶部暂停后 回到起点重复"],"instructionStatus":"complete"},"Cable_Shrugs":{"sourceName":"Cable Shrugs","name":"绳索耸肩","instructions":["绑在肩膀宽度或腰部宽度稍大一点的低滑轮上(面向下)的电缆条附件。","举起手来 举起手来 举起手来","抬起栏杆, 抬起肩膀, 尽量抬高, 并尽可能地抬高。 将收缩在顶部一秒钟 。 提示 : 手臂应始终保持伸展 。 避免使用 biceps 帮助抬举栏。 只有肩膀应该上下移动 。","把酒吧放回原来的位置","按建议次数重复。"],"instructionStatus":"complete"},"Cable_Wrist_Curl":{"sourceName":"Cable Wrist Curl","name":"绳索腕部弯举","instructions":["首先把平板长凳放在低滑轮电缆前 上面有直直的绳索","用手抓住绳子,用狭宽至肩部的绳子拉住绳子,然后抬起绳子,使前臂靠在大腿的顶部。手腕应该挂在膝盖上。","从手腕向上弯和呼气开始 保持收缩一下","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"complete"},"Calf-Machine_Shoulder_Shrug":{"sourceName":"Calf-Machine Shoulder Shrug","name":"小腿器械肩部耸肩","instructions":["放在小腿机上,使肩垫在肩膀上方。你的躯体应该直直,手臂应该正常伸展。这是你的起点。","抬起肩膀 抬起耳朵 呼气 并保持收缩 整整一秒钟。","慢慢地回到起点,当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Calf_Press":{"sourceName":"Calf Press","name":"小腿推举","instructions":["调整座位, 使您的腿在起始位置上稍稍弯曲。 您的脚的球应该牢牢地放在平台上 。","选择适当的重量, 并抓住控点。 这将是你的起始位置 。","把腿伸直,把膝盖伸直,只是勉强抬起堆叠的重量。你的脚踝应该完全伸直,脚趾应该指向上。 将脚球推向下,尽可能地将脚球伸向下。","暂停一下 倒转动议 重复"],"instructionStatus":"complete"},"Calf_Press_On_The_Leg_Press_Machine":{"sourceName":"Calf Press On The Leg Press Machine","name":"腿举机提踵","instructions":["使用脚压机,坐在机器上,把腿放在平台上,放在你面前的中等(肩宽)脚姿势上。","降低支撑加权平台的安全条, 并一直按住平台, 直到您的腿在前部完全伸展, 不锁定膝盖 。 (注意: 在某些腿上, 您可以按下安全栏, 以便提高安全性 。 如果您的腿按下单位允许这样做, 那么这是首选的练习方法 。) 您的脚趾和腿应该做完全的90度角度 。 现在小心地将脚趾和脚球放在平台的下端, 并且把脚跟拉长 。 脚趾应该像章节开头所描述的那样面向前、 向外或向内。 这将是你的起始位置 。","按在平台上,抬起你的脚跟,让你的脚踝尽可能高,并伸动你的小腿。 确保膝盖始终保持固定。 任何时候都不得弯曲。 在你开始下降之前, 请将合同位置保持一秒钟 。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Calf_Raise_On_A_Dumbbell":{"sourceName":"Calf Raise On A Dumbbell","name":"哑铃提踵","instructions":["稳住一个坚固的物体来保持平衡, 并站在一个哑铃把手上, 最好是一个圆盘的把手, 这样它才能滚动, 这样你就必须更努力地工作来稳定自己, 从而提高锻炼的效果 。","现在把你的脚稍微往前移一点 这样你就可以把小牛腿伸大一点了","将小牛腿翻到把手顶上, 以便获得完全的扩展。 执行此项运动时, 呼气 。 将小驯鹿绑在顶部, 并保持一秒钟 。 提示 : 当您上台时, 将哑铃卷到后面 。","现在吸气,当你把哑铃 稍微向前移动 当你下来得到一个更好的伸展。","按建议次数重复。"],"instructionStatus":"complete"},"Calf_Raises_-_With_Bands":{"sourceName":"Calf Raises - With Bands","name":"小腿平举使用弹力带","instructions":["抓住一个锻炼乐团 用脚趾站在那里 确保两侧的脚和胳膊的长度都一样","握着乐队的手柄时, 把手臂举到头部一边, 仿佛你准备按肩膀。 手掌应该靠手肘向前, 向两侧。 这个运动会给乐队造成紧张。 这将是你的起始位置 。","手靠在肩膀上 举起脚趾 呼气 将小腿紧紧绑在运动的顶部","经过一秒钟的收缩, 慢慢地回到起点。","按建议次数重复。"],"instructionStatus":"complete"},"Calf_Stretch_Elbows_Against_Wall":{"sourceName":"Calf Stretch Elbows Against Wall","name":"靠墙小腿拉伸（肘撑墙）","instructions":["面向墙壁站立，距离约60厘米。","身体前倾，双前臂撑墙。","尽量保持脚跟贴地，保持10–20秒。可通过调整与墙壁的距离改变拉伸强度。"],"instructionStatus":"complete"},"Calf_Stretch_Hands_Against_Wall":{"sourceName":"Calf Stretch Hands Against Wall","name":"靠墙小腿拉伸（手撑墙）","instructions":["面向墙壁站立，距墙约1米，双脚前后分开。","向前倾，双手撑墙，使后侧脚跟、髋部和头部大致保持直线。","尽量保持后侧脚跟贴地，保持10–20秒后换侧。"],"instructionStatus":"complete"},"Calves-SMR":{"sourceName":"Calves-SMR","name":"泡沫轴小腿放松","instructions":["坐在地面，将泡沫轴置于一侧小腿下方，另一条腿可交叠在其上方，也可踩地分担重量。","双手撑地，抬起臀部，使适度体重压在小腿肌肉上。从膝下滚至踝上，紧张点停留10–30秒，换侧重复。"],"instructionStatus":"complete"},"Car_Deadlift":{"sourceName":"Car Deadlift","name":"汽车硬拉","instructions":["这个事件装置一般都有中性手柄, 但是有些装置有一个直线杆, 您可以像普通的起重机一样接近它。 设备可以装上车辆或其他重物, 如拖拉机轮胎或桶 。","如果你是强悍的棚户区,请在把手中间居中,如果你是强健的推手,请在两英寸内居中。你的脚应该宽于臀部。弯下臀部来握手柄。用脚和手柄固定,大口呼吸,然后降低臀部和膝盖。","向前看,胸前胸前和后背弯曲, 开始驾驶高跟鞋, 将重量向上移动。 当重量上升时, 当你的臀部向前移动时, 拉起肩部的刀片。","弯下臀部引向地板 降低体重"],"instructionStatus":"complete"},"Car_Drivers":{"sourceName":"Car Drivers","name":"方向盘转动","instructions":["当你们站立的时候,在3点和9点的位置上双手拿着一个巴铃盘。你们的手掌应该对着对方,你们的手臂应该伸直,这是你们的起步位置。","启动移动, 尽可能将板块旋转到一边 。 使用相同的运动类型, 您会用同样的动作将方向盘转向一边 。","倒转运动, 把它一路转到对面。","按建议次数重复。"],"instructionStatus":"complete"},"Carioca_Quick_Step":{"sourceName":"Carioca Quick Step","name":"卡里奥卡交叉步","instructions":["开始你的脚分开几英寸 左臂在放松,运动的位置。","用你的右脚, 快速的后退 并拉起膝盖。","右膝部拉动时, 手臂向后拉, 注意膝盖直上下。 当您移动时, 避免转动脚, 继续向前看 。"],"instructionStatus":"complete"},"Cat_Stretch":{"sourceName":"Cat Stretch","name":"猫式伸展","instructions":["双手双膝撑地。","收紧腹部，将脊柱、下背部和肩部向上拱起，颈部自然放松，头部下垂。","保持15秒。"],"instructionStatus":"complete"},"Catch_and_Overhead_Throw":{"sourceName":"Catch and Overhead Throw","name":"接球后过顶抛掷","instructions":["面对墙壁或伴侣时开始站立","用两只手,把球放在头后面 尽量伸展,用力把球往前扔","确保您能够随心所欲, 并准备好接受您的弹出。 如果您在向墙倾斜, 请确保您离墙足够近, 以接受弹出, 并瞄准比与伴侣的更远一点 。"],"instructionStatus":"complete"},"Chain_Handle_Extension":{"sourceName":"Chain Handle Extension","name":"链条把手伸展","instructions":["您需要两个电缆手柄附件和一个平板凳和链子来进行此项练习。 将链子的中间切到把手上, 并将自己放在平板凳上。 您的肘部应该直指向上 。","开始通过肘部伸展,保持你的上臂静止, 手腕固定。","暂停停工, 并逆转动议 回到起点。"],"instructionStatus":"complete"},"Chain_Press":{"sourceName":"Chain Press","name":"链条推举","instructions":["首先将链条与电缆控线附件连接起来。 将您与哑铃按键站在同一位置的平板凳上。 您的手腕应伸直, 手臂应伸直到地板上。 这将是您的起始位置 。","通过伸展肘部,把一些链子卸到地板上,把链子放下来。","继续直到你的肘部形成90度角 然后通过肘部伸展到锁定 来扭转运动"],"instructionStatus":"complete"},"Chair_Leg_Extended_Stretch":{"sourceName":"Chair Leg Extended Stretch","name":"坐姿伸腿拉伸","instructions":["坐直在椅子上，双手抓住座椅两侧。","抬起一条腿，伸膝的同时勾起脚尖。","缓慢将该腿向外移动至可控幅度，再收回中央并放下。","换另一条腿重复。"],"instructionStatus":"complete"},"Chair_Lower_Back_Stretch":{"sourceName":"Chair Lower Back Stretch","name":"坐姿下背部侧向拉伸","instructions":["坐直在椅子上。","一侧手臂举过头顶，躯干向另一侧弯曲，空闲的手可扶住椅子。","保持10秒，换侧重复。"],"instructionStatus":"complete"},"Chair_Squat":{"sourceName":"Chair Squat","name":"椅子深蹲","instructions":["首先,首先将栏设为与您的高度最匹配的位置。一旦栏加载,请在栏下站到肩后方。","把手举起来 伸大腿 把它从架子上拉开","将脚向前移动大约18英寸。 将腿用肩部宽度的姿势与脚趾稍加指点定位。 随时注意, 保持中性或略微弯曲的脊椎。 这将是你的起始位置 。","在头部向上保持直立姿势时,通过弯下膝盖,慢慢降低巴子。继续往下,直到上腿和下腿之间的角断开90度。","开始抬起吧台 当你呼气的时候 用脚跟推地板 伸展膝盖 回到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Chair_Upper_Body_Stretch":{"sourceName":"Chair Upper Body Stretch","name":"坐姿上身拉伸","instructions":["坐在椅子边缘，双手向后握住椅背。","伸直双臂，保持背部挺直，身体向前移动直到感到拉伸，保持20–30秒。"],"instructionStatus":"complete"},"Chest_And_Front_Of_Shoulder_Stretch":{"sourceName":"Chest And Front Of Shoulder Stretch","name":"胸部及肩前侧拉伸","instructions":["双腿并拢站立，双手持训练杆或木棍。","握距略宽于肩，掌心向下，将杆持于身体前方。","小心地将杆向上抬起并移至头后，只在肩关节舒适的活动范围内进行。"],"instructionStatus":"complete"},"Chest_Push_from_3_point_stance":{"sourceName":"Chest Push from 3 point stance","name":"三点支撑胸前推球","instructions":["从三点开始 蹲在地上 一只手放在地上 把药丸直接放在你面前","首先,你迈出第一步 把球拉到胸前, 将两只手定位为投球准备。","当你执行第二步时, 爆炸性释放球 尽可能的硬。"],"instructionStatus":"complete"},"Chest_Push_multiple_response":{"sourceName":"Chest Push (multiple response)","name":"胸前连续推球","instructions":["开始跪在墙对面 或利用伙伴 双手紧紧握在胸前","将球往前和向外 与臀部爆炸 并尽量用力推球","顺其自然 向前走 用双手抓住自己","立即返回正方位,重复想要重复的次数 。"],"instructionStatus":"complete"},"Chest_Push_single_response":{"sourceName":"Chest Push (single response)","name":"胸前单次推球","instructions":["开始跪着 握着药球 双手紧紧握在胸口","执行传球 通过爆炸 前后与臀部 并尽可能推球。","顺其自然 向前走 用双手抓住自己"],"instructionStatus":"complete"},"Chest_Push_with_Run_Release":{"sourceName":"Chest Push with Run Release","name":"跑动后胸前推球","instructions":["开始运动姿势,膝盖弯曲,臀部后部,后部平坦。把药丸放在腿边。这是你的起步位置。","迈出第一步的时候 把药丸塞进你的胸膛","当你迈出第二步时, 爆炸性地向前推球, 在释放后立即冲刺10码。 如果您真的快的话, 你可以自己抓住球!"],"instructionStatus":"complete"},"Chest_Stretch_on_Stability_Ball":{"sourceName":"Chest Stretch on Stability Ball","name":"健身球胸部拉伸","instructions":["在健身球旁双手双膝撑地。","将一侧肘部放在球上，手臂向身体侧方打开。","保持肘部在球上，将躯干缓慢下沉至地面方向，保持20–30秒，换另一侧重复。"],"instructionStatus":"complete"},"Childs_Pose":{"sourceName":"Child's Pose","name":"婴儿式","instructions":["双手双膝撑地，双手向前移动。","臀部向后下沉至脚跟方向，手臂沿地面向前延伸，拉伸脊柱。","臀部坐稳后，将双手移至脚旁并放松，让呼吸带动背部起伏，额头放在地面。膝关节有问题时避免该姿势。"],"instructionStatus":"complete"},"Chin-Up":{"sourceName":"Chin-Up","name":"反手引体向上","instructions":["掌心朝向自己，以略窄于肩宽的握距握住单杠。","双臂伸直，躯干尽量直立，腰背保持自然曲线并挺胸。较直立的姿势有助于增加肱二头肌参与。","呼气，屈肘拉起身体，使头部接近单杠高度，肘部靠近身体。保持躯干稳定，避免摆动借力。","顶峰收缩肱二头肌并停留一秒，吸气缓慢下降，直至手臂伸直。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Chin_To_Chest_Stretch":{"sourceName":"Chin To Chest Stretch","name":"下巴贴胸颈部拉伸","instructions":["坐在地面。","双手交扣放于头后，拇指朝下、肘部朝前，轻轻引导头部向下，使下巴靠近胸部，保持20–30秒，避免用力拉扯颈部。"],"instructionStatus":"complete"},"Circus_Bell":{"sourceName":"Circus Bell","name":"马戏团壶铃","instructions":["马戏团的铃声是一把大把的哑铃,手柄很厚。从你脚中间的哑铃开始,用两只手握住手柄。","清理哑铃 通过伸展你的臀部和膝盖 交付执行到想要的肩膀, 释放出额外的手。","确保你得到一个哑铃头的肩膀,以免被抛出平衡。要将它抬高,用柔软的膝盖滑下,驱动器向上移动,把哑铃头伸开,轻轻地向下倾斜。","仔细引导钟声回到地板上,尽可能地控制它。 最好在厚厚的橡胶垫上做这件事情,以防止地板受损。"],"instructionStatus":"complete"},"Clean":{"sourceName":"Clean","name":"翻举","instructions":["地板上有一个巴铃,紧贴着腿部,在腿部外伸手(或钩子),把臀部放下来,把重心放在高跟鞋上,背部直直,头朝前,胸前,肩膀直放在吧台前,这是你的起步位置。","缩略语","第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。","随着全面扩展的完成,通过用肘向上和向外大力摇动和伸展手臂,向第三个拉动。 在顶部伸展时, 用力拉下手, 并按你那样在吧台下旋转肘。 接受前蹲位置的酒吧, 其深度取决于第三次拉动的顶端的酒吧高度。 酒吧应该被拉到长的肩膀上, 轻轻地触摸喉咙, 手会放松。 继续往下拉, 这将有助于恢复 。","立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"complete"},"Clean_Deadlift":{"sourceName":"Clean Deadlift","name":"翻举硬拉","instructions":["开始用紧贴你的腿的巴铃。 您的脚应该直接放在你的臀部下, 脚会稍稍转过来。 用双手的手柄或钩柄把吧台拉开, 肩部宽度会拉开。 蹲到吧台上。 您的脊椎应该完全伸展, 背角会把肩部放在吧台前, 背部会尽可能垂直地放在吧台上 。","开始从地板上穿过你的高跟鞋前。 当酒吧向上移动时, 保持一个固定的后角。 将你的膝盖伸向另一侧, 帮助他们远离酒吧的路径 。","酒吧跨过膝盖后 将臀部开进酒吧 完成电梯 直到你的臀部和膝盖被拉长"],"instructionStatus":"complete"},"Clean_Pull":{"sourceName":"Clean Pull","name":"翻举拉","instructions":["脚下有巴铃,紧贴着腿部,紧紧握住背部或钩子。把臀部放下,把重心放在高跟鞋上,背部直直,头朝前,胸前,肩膀就放在吧台前面。这是你的起步位置。","开始第一次拉动时, 开车穿过高跟鞋, 伸展膝盖。 你的后角应该保持原样, 手臂应该保持直直, 手肘应该伸出来。 当您继续跨过膝盖时, 重量要控制住 。","接下来是第二个拉动,是清洁剂的主要加速源。 当酒吧靠近中间高位时, 开始伸展到臀部。 在跳跃运动中, 加速将臀部、 膝部和脚踝伸展, 使用速度将栏杆向上移动。 不需要积极拉动手臂来加速重量; 在第二个拉动结束时, 身体应该完全拉长, 稍微向后倾, 手臂仍然伸展。 完全的拉动应该是暴力的, 突然的, 确保您不会将延长延长时间超过必要的时间 。"],"instructionStatus":"complete"},"Clean_Shrug":{"sourceName":"Clean Shrug","name":"翻举耸肩","instructions":["从肩膀宽度开始,双手或钩柄, 棍子挂在大腿的中间位置。 你的背部应该直直, 稍微向前倾。","将肩膀伸向耳朵。虽然这种练习通常会比干净的重,但可以避免超载,直到行刑速度放慢。"],"instructionStatus":"complete"},"Clean_and_Jerk":{"sourceName":"Clean and Jerk","name":"翻挺","instructions":["脚下有巴铃,紧贴着腿部,紧紧握住背部或钩子。把臀部放下,把重心放在高跟鞋上,背部直直,头朝前,胸前,肩膀就放在吧台前面。这是你的起步位置。","第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。","随着全面扩展的完成,通过用肘向上和向外大力摇动和伸展手臂,向第三个拉动。 在顶部伸展时, 用力拉下手, 并按你那样在吧台下旋转肘。 接受前蹲位置的酒吧, 其深度取决于第三次拉动的顶端的酒吧高度。 酒吧应该被拉到长的肩膀上, 轻轻地触摸喉咙, 手会放松。 继续往下拉, 这将有助于恢复 。","立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。","第二个阶段是抬高肩膀的混蛋。 站在肩膀前的重量, 以下巴开始。 用你的脚直接在臀部下, 将膝盖伸直, 不将臀部向后移动。 只往下一点, 尽可能地向后移动 。","穿过高跟鞋 尽可能快的速度和力气 并且当酒吧离开肩膀时 一定要把头移开","当脚离开地面时,必须尽快将脚放入接收位置。在脚不积极朝平台行驶的短暂时刻,运动员推杆的努力会把他们推下。脚应该分开,向前一英尺,后一英尺。用上面锁住的手臂接收栏杆。回到一个站立位置。"],"instructionStatus":"complete"},"Clean_and_Press":{"sourceName":"Clean and Press","name":"翻举推举","instructions":["假设肩膀的姿势, 膝盖在臂内。 现在, 在保持背部平坦的同时, 弯下膝盖和臀部, 以便您能够用完全伸展的臂膀抓住吧台, 并伸展比肩部宽度稍宽一点的手柄。 将肘部伸向两侧。 酒吧应该靠近腿部。 将肩膀放在上方或稍稍提前一点 。 建立平坦的后部姿势 。 这将是你的起点 。","开始拉起栏杆, 延长膝盖 。 将臀部向前移动, 按同样的速度抬起肩膀, 同时保持背部的角度不变 ; 继续将栏杆抬直, 并保持与身体的近距离 。","当酒吧穿过膝盖时,脚踝、膝盖和臀部会紧紧地伸展,就像跳动一样。同样地,你继续用双手引导酒吧,用肩膀挥舞,用运动的动力尽可能地拉动酒吧。酒吧应该靠近你的身体,你应该把肘伸出来。","在最高高度,你的脚应该清空地板,你应该开始把自己拉到吧台下面。根据所使用的重量,这个过程的机理可以稍有改变。你应该蹲到一个蹲着的位置上,因为你把自己拉到酒吧下面。","当酒吧到达终端高度时,在酒吧周围和下方旋转你的肘部。 将酒吧拉到肩膀的前面,同时保持躯干勃起和伸展臀部和膝盖以吸收酒吧的重量。","站在完全高度,把酒吧放在干净的位置上","不要动脚,按住上面的吧台,当你呼气时, 降低控制下的吧台"],"instructionStatus":"complete"},"Clean_from_Blocks":{"sourceName":"Clean from Blocks","name":"垫块起始翻举","instructions":["在箱子上用巴铃或高处用钩子抓紧腿外。 将你的臀部放下, 重心放在高跟鞋上, 背部直直, 头朝前, 胸前, 肩膀就放在吧台前。 这将是你的起点 。","首先从高跟鞋开始,伸展膝盖。你的后角应该保持原样,你的手臂应该保持直直,手肘要紧。","完全扩展后, 向接收位置过渡, 用手肘向上和向外摇动和伸展手臂 。 用力拉住自己, 将胳膊肘按在吧台下旋转 。 在前蹲位置接收吧台, 其深度取决于第三次拉动的顶端的吧台高度 。 酒吧应该被拉到长的肩膀上, 用手轻轻地触摸喉咙 。 继续下降到底部蹲位, 这将有助于恢复 。","驾驶高跟鞋立即恢复, 保持躯干直立和肘部。 继续直到你站立到一个位置 。 将重量回到下一个代表的箱子上 。"],"instructionStatus":"complete"},"Clock_Push-Up":{"sourceName":"Clock Push-Up","name":"时钟式爆发俯卧撑","instructions":["俯身，双手和脚尖撑地。","双臂伸直，双手约与肩同宽，身体保持直线。","屈肘下降，使胸部靠近地面。","底端快速伸肘推起身体，使双手离地并向侧方移动约30–45厘米。","向上发力时，将外侧脚向移动方向的反侧调整；离地时将身体转动约30°，准备下一次动作。","回到支撑姿势，沿圆周重复，直至回到初始方向。"],"instructionStatus":"complete"},"Close-Grip_Barbell_Bench_Press":{"sourceName":"Close-Grip Barbell Bench Press","name":"窄握杠铃卧推","instructions":["仰卧平板凳，采用约与肩同宽的窄握距，将杠铃从架上取下，双臂伸直支撑在胸部上方。","吸气，缓慢下放杠铃至胸部中间，肘部保持靠近躯干，以增加肱三头肌参与。","短暂停顿后呼气，利用肱三头肌将杠铃推回起始位置，顶端保持一秒，再缓慢下放。下放速度可慢于推起速度。","按计划规定的次数重复。","完成后将杠铃安全放回架上。"],"instructionStatus":"complete"},"Close-Grip_Dumbbell_Press":{"sourceName":"Close-Grip Dumbbell Press","name":"窄握距哑铃推举","instructions":["将一只哑铃竖直放在平板凳上。","确保哑铃牢牢地放在长凳顶上,放在长凳上,肩膀只放在表面。 臀部应放在长凳下,双腿应固定在地上。","用两只手捏住哑铃,紧紧握在胸口上。两只手掌应该按在哑铃的两侧,这是你的起步位置。","启动运动,把哑铃降低到你的胸口","伸展肘部,回到起点"],"instructionStatus":"complete"},"Close-Grip_EZ-Bar_Curl_with_Band":{"sourceName":"Close-Grip EZ-Bar Curl with Band","name":"窄握距曲杆杠弯举弹力带","instructions":["将带子绑在酒吧的每个端。 将条子绑在中间, 将一只脚放在乐队的中间。 站在右对着EZ 条子, 手肘应该靠近躯体。 这将是你的起始位置 。","在保持上臂的同时,将肘部伸动以实施卷曲。当重量被抬高时,呼气。","继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Close-Grip_EZ-Bar_Press":{"sourceName":"Close-Grip EZ-Bar Press","name":"窄握距曲杆杠推举","instructions":["躺在一张平板凳上 装满了适当的重量的EZ棒","用狭长的握手把吧台举起来 用手肘扶住你的躯干 手臂应该与地板垂直,这是你的起点","现在,在呼吸的时候,把吧台降低到你的下胸口。 保持肘部的伸展。","利用三头肌把酒吧推回 推回起步位置 伸展肘部","重复动作。"],"instructionStatus":"complete"},"Close-Grip_EZ_Bar_Curl":{"sourceName":"Close-Grip EZ Bar Curl","name":"窄握曲杆弯举","instructions":["举起手来, 举起头来, 站在更近的把手柄上举起E- Z Curl 栏。 手掌应该朝前看, 手掌因巴形而向内倾斜。 手肘应该靠近手肘。 这将是你的起始位置 。","保持上臂固定，呼气并弯举重量，收缩肱二头肌。注意：只有前臂移动。","继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Close-Grip_Front_Lat_Pulldown":{"sourceName":"Close-Grip Front Lat Pulldown","name":"窄握正手高位下拉","instructions":["坐在高位下拉器械上，使用连接顶部滑轮的长杆。根据身高调整压腿垫，使大腿固定，避免身体被配重拉起。","掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直，躯干向后倾约30°，保持腰背自然曲线并挺胸，作为起始姿势。","呼气，带动肩部和上臂向下、向后，将横杆拉至上胸附近。顶峰主动收缩背部肌肉，躯干保持稳定，前臂主要负责握住横杆，避免用手臂单独发力。","顶峰夹紧肩胛骨并保持一秒，随后吸气，缓慢放回横杆，直至双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Close-Grip_Push-Up_off_of_a_Dumbbell":{"sourceName":"Close-Grip Push-Up off of a Dumbbell","name":"哑铃支撑窄距俯卧撑","instructions":["双手撑在稳固直立的哑铃上，以手和脚尖支撑体重，躯干稳定，肘部靠近身体，双臂伸直。","吸气，屈肘降低身体，保持身体直线，避免臀部抬高或下沉。","呼气，伸肘将身体推回起始姿势。","顶端短暂停顿后，按规定次数重复。"],"instructionStatus":"complete"},"Close-Grip_Standing_Barbell_Curl":{"sourceName":"Close-Grip Standing Barbell Curl","name":"窄握距站姿杠铃弯举","instructions":["用双手握个巴铃 手举起来 几英寸分开","直立地站着,抬起头来。你的脚应该与肩部宽度和肘部相近。这是你的起步位置。提示:在整个运动中,你的上臂和肘部将保持固定状态。","以半圆形运动将条形弯曲, 直到前臂触碰你的biceps。 当您执行此部分运动时, 呼气, 并在顶部将你的 biceps 紧紧绑住一秒钟。 提示 : 避免弯曲背, 或者在抬举重量时使用挥动动作 。 只有前臂可以移动 。","慢慢地回到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Cocoons":{"sourceName":"Cocoons","name":"收腹抱膝卷腹","instructions":["仰卧地面，双腿伸直，双臂向头后伸展。","将双膝收向胸部，卷动骨盆使臀部离地，同时卷曲脊柱，将双臂从头后向前摆动，完成卷腹。","短暂停顿后回到起始姿势。"],"instructionStatus":"complete"},"Conans_Wheel":{"sourceName":"Conan's Wheel","name":"科南之轮","instructions":["重量加载后, 将 zurcher 握在执行的末尾 。 将 bar 放在肘部的弯曲处, 握在你的手腕上 。 请尽量保持前臂的重量 。","开始从地面举起重物。 保持紧凑的、 直立的姿势, 保持走动, 快速的步态。 当您转过圆圈时, 抬头看一看。 在活动期间不要屏住呼吸 。 继续走直到您完成一个或一个以上的完整转弯 。"],"instructionStatus":"complete"},"Concentration_Curls":{"sourceName":"Concentration Curls","name":"集中式弯举","instructions":["坐在平板凳上,两腿中间有一个哑铃,双腿应该弯曲,脚放在地上。","用右臂把哑铃拿起来。 请将右上臂的背放在右大腿的顶部。 请旋转手掌, 直至手朝前从大腿对面。 提示: 手臂应该伸展, 哑铃应该放在地板上。 这将是你的起始位置 。","在保持上臂固定状态的同时, 将重量向前弯曲, 当您在呼吸时将比塞片绑紧时。 只有前臂应该移动。 继续移动, 直到您的比塞片完全连接, 哑铃在肩膀上 。 提示: 在运动的顶端, 请确保您的手臂的小手指高于拇指 。 这保证了良好的收缩 。 当您挤压比塞片时, 请将合同位置保持一秒钟 。","慢慢地开始把哑铃 回到你呼吸的起点。 注意: 随时要避免摇动。","重复建议重复的次数。 然后用左臂重复移动 。"],"instructionStatus":"complete"},"Cross-Body_Crunch":{"sourceName":"Cross-Body Crunch","name":"交叉卷腹","instructions":["仰卧地面，双膝弯曲约60°。","双脚踩地，双手轻放头后。","呼气，卷腹并将右肩和右肘转向身体左侧，同时将左膝收向左肩。尝试让右肘靠近左膝，重点是腹肌收缩和肩部抬起，而非只移动肘部。","吸气缓慢还原，再用左肘与右膝重复。","左右交替至规定次数。"],"instructionStatus":"complete"},"Cross_Body_Hammer_Curl":{"sourceName":"Cross Body Hammer Curl","name":"横跨身体锤式弯举","instructions":["每只手都有一个哑铃,你的手应该放在你身边,手要伸直。","当你的手掌面对和不扭动你的手臂时,当你呼气的时候,右臂的哑铃向左肩弯曲。","慢慢降低哑铃 沿着相同的路径 你吸入 然后重复相同的动作 左臂。","继续以这种方式交替进行,直到对每一臂进行建议的重复次数。"],"instructionStatus":"complete"},"Cross_Over_-_With_Bands":{"sourceName":"Cross Over - With Bands","name":"弹力带夹胸","instructions":["守住一个运动带 围绕一个固定的哨所。","在远离柱子时 抓住乐队两端的把手 向前走 足以在乐队上制造紧张","手举到两侧, 与地板平行, 与你的躯体垂直( 身体和手臂应该像字母T) , 与手掌向前。 手掌在肘部稍微弯曲, 这是你的起始位置 。","双臂保持直直, 将双臂穿透胸口, 以半圆形运动, 向前伸展, 伸展你的胸肌。 保持收缩一下 。","慢慢地回到起点,当你吸入。","执行建议的重复次数 。"],"instructionStatus":"complete"},"Crossover_Reverse_Lunge":{"sourceName":"Crossover Reverse Lunge","name":"交叉转体反向弓步蹲","instructions":["双脚与肩同宽站立，作为起始姿势。","一脚向后迈步，屈髋并弯曲前腿膝关节进行反向弓步蹲，同时将躯干转向前腿一侧。","短暂停顿后回到起始姿势，换侧交替重复。"],"instructionStatus":"complete"},"Crucifix":{"sourceName":"Crucifix","name":"十字架","instructions":["在十字架上,您静态地将重量放在侧面一段时间。 当事件可以用哑铃练习时, 最好使用各种工具之一, 如斧头和锤子, 因为它感觉不同了。","开始站立, 并举起手臂到侧端拿着工具。 您的手臂应该与地面平行。 在竞争中, 法官或传感器会用来让您知道您打破平行。 尽可能长时间地保持。 通常, 重量应该足够重, 以至于您在30- 60 秒内失败 。"],"instructionStatus":"complete"},"Crunch_-_Hands_Overhead":{"sourceName":"Crunch - Hands Overhead","name":"双手过顶卷腹","instructions":["仰卧地面，背部贴地，屈膝使大腿后侧与小腿夹角约60°。","双脚踩地，双臂向头顶方向伸展，双手交叠。","呼气，向前卷曲上身，使肩胛骨刚离开地面，双臂与头颈及肩部保持相对固定，不向前摆臂。顶端保持一秒。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Crunch_-_Legs_On_Exercise_Ball":{"sourceName":"Crunch - Legs On Exercise Ball","name":"健身球支撑卷腹","instructions":["仰卧地面，双脚放于健身球上，双膝弯曲90°。","双脚相距约8–10厘米，脚尖向内相触。","双手轻放头部两侧，肘部收拢，不要在头后交扣手指。","将下背部贴紧地面，集中腹部发力，作为起始姿势。","呼气，控制肩部卷起约10厘米，下背部始终贴地。顶端收紧腹肌并停留一秒，避免惯性借力。","吸气，缓慢还原。","按建议次数重复。"],"instructionStatus":"complete"},"Crunches":{"sourceName":"Crunches","name":"卷腹","instructions":["仰卧，屈膝并让双脚平放在地面，双手轻放在头部两侧，不要用手拉扯颈部。","轻轻收紧腹部，让下背部保持贴近地面。","呼气，缓慢抬起肩胛骨，使肩部离开地面一小段距离。","在顶部收紧腹肌并短暂停顿，避免依靠惯性完成动作。","吸气，缓慢将上背部放回地面。","按计划次数重复。"],"instructionStatus":"complete"},"Cuban_Press":{"sourceName":"Cuban Press","name":"古巴式推举","instructions":["每只手都拿个哑铃 , 手伸直 。 举起你的上臂, 使其与地板平行, 允许你的下臂挂在“ 稻草人” 的位置上。 这将是你的起始位置 。","为了启动运动,外部旋转肩膀以移动上臂180度。保持上臂不变,旋转上臂直到手腕直接超过肘部,前臂直直直地直到地板上。","现在按低音铃 伸展肘部 伸直你的手臂","回到开始位置,当你呼吸 通过倒转步骤。","按建议次数重复。"],"instructionStatus":"complete"},"Dancers_Stretch":{"sourceName":"Dancer's Stretch","name":"舞者式坐姿转体拉伸","instructions":["坐在地面。","右腿跨过左腿并屈膝，左腿伸直贴地。","左臂扶住右腿，右手撑地。","上身向右旋转，保持10–20秒，随后换侧。"],"instructionStatus":"complete"},"Dead_Bug":{"sourceName":"Dead Bug","name":"死虫式","instructions":["仰卧地面，双臂向上伸直，指向天花板。","抬起双腿，髋关节及膝关节屈曲约90°。","充分呼气，使肋骨下沉、下背部贴地，骨盆后倾并收紧臀肌。全程保持这一姿势。","伸展一侧髋膝关节，将该腿伸向地面上方。","保持腰椎及骨盆位置稳定，避免腰部反弓。","保持核心收紧，将该腿收回起始姿势。","换侧交替，直到完成整组。"],"instructionStatus":"complete"},"Deadlift_with_Bands":{"sourceName":"Deadlift with Bands","name":"硬拉使用弹力带","instructions":["如果要用短带来击败他们,只需在开始之前把它们绕过吧台,然后踩进去。对于长带,它们需要固定在安全基地,如重哑铃或架子。","用你的脚和握手, 深呼吸, 然后低低你的臀部, 弯下膝盖, 直到你的腿接触吧台。 向前看, 保持你的胸和后部弯曲, 开始开车穿过高跟鞋, 将重量向上移动。 在吧台通过膝盖后, 大力拉回吧台, 当你们把臀部推进吧台时, 把肩部刀拉在一起 。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"complete"},"Deadlift_with_Chains":{"sourceName":"Deadlift with Chains","name":"硬拉使用链条","instructions":["你可以把链子绑在吧台的袖子上,或者把中间的绳子套在吧台上,这样一来,重量就会增加。","向右走, 使它位于你的脚上。 您的脚应该与臀部宽度相隔。 臀部弯曲, 以肩部宽度拉住头部, 允许肩部刀片伸展。 通常, 您会用上手握住, 或者用上下手握住较重的套件。 用脚和握住脚, 大口呼吸, 然后弯下臀部, 直到你的腿碰到棍子。","向前看,胸前抬高,后背伸高,然后从高跟鞋上将重量向上移动。在酒吧通过膝盖后,大力拉回酒吧,将肩部刀片拉在一起,将臀部推进酒吧。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"complete"},"Decline_Barbell_Bench_Press":{"sourceName":"Decline Barbell Bench Press","name":"下斜杠铃卧推","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。","使用中等宽柄( 在前臂和上臂之间的移动中产生90度角), 从架子上抬起铁棒, 用锁住的手臂将它紧贴住。 手臂应直贴到地板上。 这将是你的起始位置 。 提示 : 为了保护转筒手铐, 您最好有一个观察器来帮助您把管子上的巴铃拉开 。","当你呼吸的时候 慢慢下来 直到你感觉到你的下胸的酒吧","稍稍暂停一下, 当您呼吸时, 将酒吧带回起始位置, 并用胸部肌肉将酒吧推开。 将手臂锁住, 将胸部挤到合同位置, 保持一下, 然后开始慢慢地下降 。 提示 : 跌倒至少需要两倍于升起的时间 。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Decline_Close-Grip_Bench_To_Skull_Crusher":{"sourceName":"Decline Close-Grip Bench To Skull Crusher","name":"下斜窄握卧推接臂屈伸","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。","使用紧握( 握紧略小于肩部宽度的握紧) 将铁棒从架子上举起, 并用手锁和手肘将它紧紧扶住。 手臂应直直地伸到地上。 这将是你的起始位置 。 提示 : 为了保护转盘手铐, 您最好有一个观察器来帮助您把管子拉开。","现在,在呼吸的时候,把吧台降低到你的下胸口。 保持肘部的伸展。","利用三角形把酒吧推回 呼气时按回起步位置","当你呼吸并保持上臂的固定状态时, 缓慢地将前臂向下移动, 以半圆形运动的方式移动到你面前, 直到你感觉到前额稍有触碰。 当你进行运动的时候, 呼吸一下 。","把酒吧抬回起步位置 承包三叉戟和呼气","重复步骤3-6,直至执行建议的重复数量。"],"instructionStatus":"complete"},"Decline_Crunch":{"sourceName":"Decline Crunch","name":"下斜卷腹","instructions":["将双腿固定在下斜凳末端，仰卧凳面。","双手轻放头部两侧，肘部收拢，不要在头后交扣手指。","将下背部贴紧凳面，开始卷起肩部。","呼气并收缩腹肌，使肩部离开凳面约10厘米，下背部始终贴凳。顶端收紧腹肌一秒，避免惯性借力。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Decline_Dumbbell_Bench_Press":{"sourceName":"Decline Dumbbell Bench Press","name":"下斜哑铃卧推","instructions":["将双腿固定在下斜凳末端，双手各持哑铃置于大腿上，掌心相对，仰卧于凳面。","躺稳后，将哑铃移至胸部上方，双手约与肩同宽。","旋转手腕使掌心朝前，作为起始姿势。","缓慢向两侧下放哑铃，全程控制重量，前臂大致垂直于地面；通常在下放时吸气。","呼气并收缩胸肌，将哑铃推起，顶峰停留一秒，再缓慢下放；下放时间可约为推起的两倍。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Decline_Dumbbell_Flyes":{"sourceName":"Decline Dumbbell Flyes","name":"下斜哑铃飞鸟","instructions":["将双腿固定在下斜凳末端，仰卧并双手各持一只哑铃，先放在大腿上，掌心相对。","一旦你躺下,就按肩部宽度移动哑铃。手掌应该对准对方,手臂应该直直伸到地板上,完全伸展。这是你的起步位置。","手肘稍稍弯曲,以防两侧的两侧都大弧,直到你感到胸口有伸展。当你进行运动的这一部分时,呼吸。提示:请注意,在整个运动过程中,手臂应保持静止;运动只应在肩膀关节进行。","在挤压胸部肌肉和呼吸时,将手臂还原到起步位置。提示:用同样的运动弧来降低重量。","顶峰收缩停留一秒，然后按规定次数重复。"],"instructionStatus":"complete"},"Decline_Dumbbell_Triceps_Extension":{"sourceName":"Decline Dumbbell Triceps Extension","name":"下斜哑铃肱三头肌伸展","instructions":["将双腿固定在下斜凳末端，仰卧并双手各持一只哑铃，先放在大腿上，掌心相对。","一旦你躺下,就按肩部宽度移动哑铃。手掌应该对准对方,手臂应该直直伸到地板上,完全伸展。这是你的起步位置。","当你呼吸并保持上臂固定(和肘部固定)时,用半圆形运动将前臂慢慢地按下来,直到你的拇指放在耳朵旁边。当你们进行运动的时候,请呼吸。","把哑铃抬回起步位置 将三叉戟和呼气连接起来","按建议次数重复。"],"instructionStatus":"complete"},"Decline_EZ_Bar_Triceps_Extension":{"sourceName":"Decline EZ Bar Triceps Extension","name":"下斜曲杆肱三头肌伸展","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。","使用紧握( 握紧略小于肩部宽度的握紧) , 将EZ 栏从架子上举起, 并用胳膊和肘紧紧地扶住。 手臂应该直直地伸到地上。 这将是你的起始位置 。 提示 : 为了保护转筒手铐, 您最好有一个观察器来帮助您把管子上的巴铃拿开 。","当你呼吸并保持上臂的固定状态时, 缓慢地将前臂向下移动, 以半圆形运动的方式移动到你面前, 直到你感觉到前额稍有触碰。 当你进行运动的时候, 呼吸一下 。","把酒吧抬回起步位置 承包三叉戟和呼气","重复,直到执行建议的重复数量。"],"instructionStatus":"complete"},"Decline_Oblique_Crunch":{"sourceName":"Decline Oblique Crunch","name":"下斜侧腹卷腹","instructions":["将双腿固定于下斜凳末端，缓慢仰卧。","抬起上身，使躯干与地面约呈35–45°。","一手放在头侧，另一手放于大腿。","呼气，缓慢卷起上身并向左转体，使右肘靠近左膝，顶端保持一秒。保持腹肌收紧、动作可控。","吸气，缓慢下降至起始姿势。","右侧完成规定次数后换左侧，注意转动躯干并感受顶端收缩。"],"instructionStatus":"complete"},"Decline_Push-Up":{"sourceName":"Decline Push-Up","name":"下斜俯卧撑","instructions":["趴在地上,把你的手分开大约36英寸, 将你的躯体放在手臂上。 将你的脚移到一个盒子或凳子上。 这将是你的起点 。","接下来,往下蹲,直到你的胸口 几乎碰到地板,你吸入。","现在呼气,按住你的上身 回到起步位置,同时挤压你的胸部。","在最高级合同职位短暂暂停后,您可以开始向下下降,以便视需要重复。"],"instructionStatus":"complete"},"Decline_Reverse_Crunch":{"sourceName":"Decline Reverse Crunch","name":"下斜反向卷腹","instructions":["仰卧下斜凳，双手握住凳子上端，防止身体向下滑动。","收紧腹肌，使双腿并拢并伸至与地面平行，膝盖微屈。","呼气，将双腿收向躯干，同时卷动骨盆使臀部离开凳面，终点双膝靠近胸部。","收缩保持一秒，吸气并控制双腿回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Decline_Smith_Press":{"sourceName":"Decline Smith Press","name":"史密斯机下斜卧推","instructions":["在史密斯机器下方设置一个下降台。 现在将巴铃放在一个高度, 当您躺下时可以达到, 手臂几乎完全伸展。 使用比肩宽宽的预发握, 从架子上打开铁棒, 并用手臂伸展, 将它紧紧地握在您身上 。 这将是你的起始位置 。","吸气的时候 降低受控的吧台 允许肘部伸展 轻轻地触碰躯体","稍稍暂停后,通过伸展肘部和呼气,使酒吧回到起步位置。","按规定次数重复该动作。","准备好后,把酒吧锁回架子里"],"instructionStatus":"complete"},"Deficit_Deadlift":{"sourceName":"Deficit Deadlift","name":"垫高硬拉","instructions":["首先有一个平台或重量板, 你可以站在上面, 通常高度为 1-3 英寸。 接近条杆, 将它集中在你的脚上 。 您的脚应该与臀部宽度相隔开 。 按肩部宽度按下臀部, 允许您的肩部刀片伸直。 通常, 您会用上手抓紧, 或者用上下抓紧重的套件 。","用你的脚和握手, 深呼吸, 然后低低你的臀部, 弯下膝盖, 直到你的腿接触吧台。 向前看, 保持你的胸和后部弯曲, 开始开车穿过高跟鞋, 将重量向上移动。 在吧台通过膝盖后, 大力拉回吧台, 当你们把臀部推进吧台时, 把肩部刀拉在一起 。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"complete"},"Depth_Jump_Leap":{"sourceName":"Depth Jump Leap","name":"深度跳跃","instructions":["本次演习需要两箱或两张长凳,一箱12至16英寸高,另一箱22至26英寸高。","站在两箱中有一个,两边有双臂;双脚应该同深跳一样相近,稍微离边缘一点。把另一箱放在表演者面前和前面大约两三英尺处。","首先从最初的箱子上下来, 降落,同时起飞 与双脚。","通过尽可能密集的向上和向外驾驶,用手臂和全身的完全伸展跳入更高的盒子,再次使腿能吸收撞击。"],"instructionStatus":"complete"},"Dip_Machine":{"sourceName":"Dip Machine","name":"臂屈伸器械","instructions":["稳稳地坐在一个浸泡机里, 选择重量并牢牢抓住把手。","现在把肘放在两侧 以强调三头肌。肘部应该弯成90度角。","将手臂向下伸展 提示:在运动的底部, 专注于保持手臂的弯曲 以保持三环肌肉的紧张。","现在慢慢地 让你的手臂回到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Dips_-_Chest_Version":{"sourceName":"Dips - Chest Version","name":"双杠臂屈伸（胸部主导）","instructions":["双手撑住双杠，将身体支撑在杠上方，手臂伸直。","吸气并缓慢屈肘下降，躯干前倾约30°，肘部略向外打开，直至胸部有轻微拉伸感。","呼气，收缩胸肌将身体推回起始位置，顶端保持胸肌收缩一秒。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Dips_-_Triceps_Version":{"sourceName":"Dips - Triceps Version","name":"双杠臂屈伸（肱三头肌主导）","instructions":["双手撑住双杠，将身体支撑在杠上方，双臂接近伸直。","吸气，缓慢屈肘下降，躯干保持直立，肘部靠近身体以加强肱三头肌参与。原动作建议屈肘至90°。","呼气，收缩肱三头肌，将身体推回起始姿势。","按规定次数重复。"],"instructionStatus":"complete"},"Donkey_Calf_Raises":{"sourceName":"Donkey Calf Raises","name":"驴式提踵","instructions":["此项练习需要使用驴子养殖机。 首先, 将您的后背和臀部定位在所提供的垫杆杆下。 尾骨区域应该是与垫子接触的区域 。","将双臂放在侧把手上, 将双脚的球放在小腿上, 高跟鞋可以伸展。 脚趾向上、 向内或向外对齐, 取决于您想要瞄准的区域, 并且将膝盖拉直, 不锁住它们。 这将是你的起始位置 。","呼气并伸展踝关节，尽可能抬高脚跟，同时收缩小腿肌肉。全程保持膝关节固定，不要屈膝。顶峰收缩保持一秒，再缓慢下放。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Double_Kettlebell_Alternating_Hang_Clean":{"sourceName":"Double Kettlebell Alternating Hang Clean","name":"双壶铃交替悬垂翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。","洗干净你肩膀的壶铃 抓住另一个壶铃","用流体运动, 降低顶端的壶铃 同时将底部的壶铃开起来。"],"instructionStatus":"complete"},"Double_Kettlebell_Jerk":{"sourceName":"Double Kettlebell Jerk","name":"双壶铃挺举","instructions":["每只手都握着一个水壶铃","擦干净你肩膀上的水壶铃, 穿过腿部和臀部, 将水壶铃拉向肩膀。 手腕旋转, 使手掌朝前。 这将是你的起点 。","屈膝下沉身体，保持躯干直立。","立即扭转方向, 穿过高跟鞋, 实质上跳跃来创造势头。","当你这样做时,按着端端的叮当 关闭,通过扩大手臂, 利用你的身体的动力 移动重量。","以分裂的方式把脚放回地上 向前一英尺 后一英尺","将重量压在上方, 回到一个站立位置, 将你的脚放在一起。 降低重量来进行下一次重复 。"],"instructionStatus":"complete"},"Double_Kettlebell_Push_Press":{"sourceName":"Double Kettlebell Push Press","name":"双壶铃借力推举","instructions":["擦干净你肩膀上的两根水壶铃","蹲下几英寸 快速倒转 利用腿部的动力把小叮当推到上面","一旦壶铃被锁在外面, 把壶铃放到你的肩膀上,重复。"],"instructionStatus":"complete"},"Double_Kettlebell_Snatch":{"sourceName":"Double Kettlebell Snatch","name":"双壶铃抓举","instructions":["脚后放两只小叮当 弯下膝盖坐下来捡小叮当","大力摇动两腿之间的水壶铃 扭转方向","用你的臀部开车 并锁上金铃头 在一个不间断的动作。"],"instructionStatus":"complete"},"Double_Kettlebell_Windmill":{"sourceName":"Double Kettlebell Windmill","name":"双壶铃风车式","instructions":["将 壶铃 放在 前脚 前 、 清洁 、 用 对手 按 上 的 壶铃。 在 把 壶铃 拉 在 肩膀 上 、 用 腿 和 臀部 、 通过 伸展 来 清理 肩膀上的 壶铃. 手腕 如此 旋转 、 使 手掌 面向 前面 。","随时把水壶门锁上, 将你的屁股推向被锁的水壶门。 将你的脚从手臂的45度角度向外转开, 把水壶门门锁上。","臀部向一侧拉, 将屁股伸出来, 慢慢地倾斜, 直到你从地板上取回水壶铃。 保持你的眼睛, 一直放在你头上的锅铃上 。","从地上拿回水壶后 暂停一秒钟 然后把水壶倒回到起点"],"instructionStatus":"complete"},"Double_Leg_Butt_Kick":{"sourceName":"Double Leg Butt Kick","name":"双腿后踢跳","instructions":["站立，双膝微屈。","快速屈髋屈膝略微下蹲，立即伸展双腿向上跳起。","上升时屈膝收起脚跟，尝试让脚跟靠近臀部。","落地时适度屈膝，以双腿缓冲冲击。"],"instructionStatus":"complete"},"Downward_Facing_Balance":{"sourceName":"Downward Facing Balance","name":"下犬式朝向平衡","instructions":["脸朝下躺在练习球上","双手沿着地板向前走 抬起腿 伸展肘部和膝盖"],"instructionStatus":"complete"},"Drag_Curl":{"sourceName":"Drag Curl","name":"拖行弯举","instructions":["拿起一个握住手的巴铃,把肘伸近身体和背部。这是你的起步位置。","当你呼气时, 弯曲吧台, 保持肘部在后面, 与你的躯体保持接触。 提示: 正如你所看到的, 您不会把肘部固定在侧面, 而是要把它们带回来。 另外, 不要抬起肩膀 。","慢慢回到起点 保持酒吧与躯体的接触","按建议次数重复。"],"instructionStatus":"complete"},"Drop_Push":{"sourceName":"Drop Push","name":"下落推","instructions":["将低箱或其他平台相距2至3英尺。","移动到他们之间的俯卧撑位置, 通过把手放在盒子上来支持自己。","用良好的姿势,从平台下降 通过按住和移动你的手 肩宽, 缓冲你的着陆 通过吸收冲击 通过手臂。"],"instructionStatus":"complete"},"Dumbbell_Alternate_Bicep_Curl":{"sourceName":"Dumbbell Alternate Bicep Curl","name":"哑铃交替肱二头肌弯举","instructions":["每只手都用一个哑铃扶住。肘部应该靠近躯干,手掌应该对准你的大腿。","在保持上臂固定时, 旋转手掌的右重, 直至手向前。 在此时, 继续压缩两颗冰球, 直至你的二头肌完全闭合, 哑铃处于肩部。 在挤压二头肌时, 请保持一秒钟的约定位置 。 提示 : 只有前臂才能移动 。","慢慢地开始把哑铃带回你呼吸的起点。提示:请记住,当你下来时,把手掌扭回起始位置(抬起大腿)。","换左手重复该动作，左右各完成一次算一次。","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Dumbbell_Bench_Press":{"sourceName":"Dumbbell Bench Press","name":"哑铃平板卧推","instructions":["仰卧在平板凳上，双手各持一只哑铃，先将哑铃放在大腿上，掌心相对。","借助大腿将哑铃依次抬起，举到胸部上方，双手与肩同宽。","转动手腕，使掌心朝前，哑铃位于胸部两侧；上臂与前臂约呈 90 度，始终控制好重量。","呼气，将哑铃向上推起，在顶部伸直手臂并收紧胸肌，短暂停留后缓慢下放。","按训练计划要求的次数重复动作。"],"instructionStatus":"complete"},"Dumbbell_Bench_Press_with_Neutral_Grip":{"sourceName":"Dumbbell Bench Press with Neutral Grip","name":"哑铃对握卧推","instructions":["每只手都拿个哑铃 躺到平板上 你的脚应该平放在地上","保持中立的握手,手掌对着对方, 从你的双臂直接伸展到你的上方, 直直地伸到地板上。这是你的起始位置。","开始运动时要伸动肘部, 将上臂向侧降下来。 降下来直到哑铃到你的躯干。","暂停,然后伸展肘部 回到起点。"],"instructionStatus":"complete"},"Dumbbell_Bicep_Curl":{"sourceName":"Dumbbell Bicep Curl","name":"哑铃弯举","instructions":["自然站立，双手各持一只哑铃，手臂垂于身体两侧，掌心朝前，肘部靠近躯干。","保持上臂稳定，呼气并屈肘，将哑铃向肩部方向弯举。","在顶部收紧肱二头肌，短暂停顿后缓慢下放。","按计划次数重复，避免身体前后摆动借力。"],"instructionStatus":"complete"},"Dumbbell_Clean":{"sourceName":"Dumbbell Clean","name":"哑铃翻举","instructions":["开始站在每只手的哑铃 肩膀宽度分开","将重量降低到地板上, 调整臀部和膝盖, 将臀部推回直到哑铃到达地板。 这将是你的起点 。","为了启动这一运动,通过伸展臀部、膝盖和脚踝,将重量削减到上方。 保持对哑铃的中性控制,保持手臂直直直到完全伸展。","完全伸展后, 将臀部和膝盖折叠, 以接受蹲着位置的重量。 允许手臂弯曲, 引导哑铃到肩膀上 。","收到蹲着的重量后, 将臀部和膝盖伸展到一个站着的位置上, 肩膀上的重量。"],"instructionStatus":"complete"},"Dumbbell_Floor_Press":{"sourceName":"Dumbbell Floor Press","name":"哑铃地板推举","instructions":["趴在地上,手握哑铃,膝盖可以弯曲。开始,重量完全伸展。","降低重量,直到你的上臂与地板接触。你可以把肘部盖好,以强调三角形的大小和强度,或者将注意力放在你的胸角上,你的手臂放在侧面。","暂停在底部,然后把重量放在顶部 通过伸展肘部。"],"instructionStatus":"complete"},"Dumbbell_Flyes":{"sourceName":"Dumbbell Flyes","name":"平板哑铃飞鸟","instructions":["仰卧平板凳，双手各持一只哑铃，先置于大腿上，掌心相对。","借助大腿将哑铃依次举至胸部上方，双手约与肩同宽、掌心相对，肘部保持微屈，作为起始姿势。","吸气，保持肘部微屈，沿宽弧线向两侧下放哑铃，直到胸部出现适度拉伸感。动作主要发生在肩关节，肘部角度保持稳定。","呼气，收缩胸肌，沿下放时的弧线将哑铃收回胸部上方。","顶峰收缩保持一秒，按规定次数重复。"],"instructionStatus":"complete"},"Dumbbell_Incline_Row":{"sourceName":"Dumbbell Incline Row","name":"哑铃上斜划船","instructions":["用中立的握手 滑到长椅上","每只手都拿个哑铃,用中立的握住,从手臂开始,这是你的起步位置","抬起肩部的刀片 伸展肘部 将哑铃划到你的身边","暂停在运动的顶部, 然后回到起点。"],"instructionStatus":"complete"},"Dumbbell_Incline_Shoulder_Raise":{"sourceName":"Dumbbell Incline Shoulder Raise","name":"哑铃上斜肩部平举","instructions":["坐在加线座椅上 举起一只哑铃 放在你的大腿上","抬起双腿,把重量踢到肩膀上,然后向后倾斜。用双臂伸展,把耳铃放在肩膀上。双臂应伸直到地上,手掌向前,指向天花板,这是你的起步位置。","在保持手臂直和锁住的同时 抬起哑铃 抬起长凳的肩膀 当你呼吸的时候","让你呼吸时把哑铃带回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Lunges":{"sourceName":"Dumbbell Lunges","name":"哑铃弓步蹲","instructions":["身体直立，双手各持一只哑铃，垂于身体两侧。","右脚向前迈约60厘米，吸气并屈膝下沉，保持躯干直立与平衡。前膝沿脚尖方向移动，按原动作要求尽量保持前侧小腿接近垂直。","呼气，通过前脚蹬地，将身体推回起始姿势。","右腿完成规定次数后，换左腿重复。"],"instructionStatus":"complete"},"Dumbbell_Lying_One-Arm_Rear_Lateral_Raise":{"sourceName":"Dumbbell Lying One-Arm Rear Lateral Raise","name":"哑铃仰卧单臂后侧侧平举","instructions":["一边握着哑铃,一边胸前躺下,放在可调整的长凳上,稍稍倾斜(从地板上测量时约为15度),另一手可以用来固定长凳的腿。","手掌稳住,手掌稳稳稳稳,手掌伸展时手肘稍稍弯曲。这是你的起步位置。","现在用哑铃把手臂抬到侧面,直到你的肘部处于肩高,而你的手臂在呼气时大致与地板平行。提示:保持手臂与躯体垂直,同时将手臂伸展到运动的整个过程中。此外,将收缩保持在顶部一秒钟。","慢慢地把哑铃降低到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Lying_Pronation":{"sourceName":"Dumbbell Lying Pronation","name":"哑铃前臂旋前","instructions":["躺在平坦的长凳上 一只手握着哑铃 另一只手在长凳上折叠","弯下手臂的肘 握住哑铃 这样它就能在上臂和前臂之间 形成一个90度角的角","现在抬起上臂,使前臂与地板垂直,上臂与你的躯体垂直。提示:上臂应与地板平行,并用你的躯体创建90度角度。这将是你的起始位置。","呼吸时, 外部旋转前臂, 使哑铃在上臂和前臂之间保持90度角弯曲时被抬高。 您会继续这种外部旋转, 直到前臂与地面平行。 在此时, 您会将收缩维持一秒钟 。","吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Lying_Rear_Lateral_Raise":{"sourceName":"Dumbbell Lying Rear Lateral Raise","name":"哑铃仰卧后侧侧平举","instructions":["每只手都握着哑铃 胸前躺下 稍微倾斜(从地板上测量时大约15度),可以调整长凳","手掌保持中立,手掌保持伸展,手肘稍稍弯曲。这是你的起步位置。","现在把手臂举到侧面,直到肩膀高度,手臂与地面大致平行,当你呼气的时候。提示:保持手臂与躯体垂直,同时将手臂伸展到运动的整个过程中。此外,将手臂缩缩在顶部一秒钟。","慢慢地把哑铃降低到开始的位置 当你吸入。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"complete"},"Dumbbell_Lying_Supination":{"sourceName":"Dumbbell Lying Supination","name":"哑铃前臂旋后","instructions":["坐在平坦的长椅上 一只手握着哑铃 另一只手在长凳上折叠","弯下手臂的肘 握住哑铃 这样它就能在上臂和前臂之间 形成一个90度角的角","现在,抬起上臂,使前臂与地板平行,与你的躯体垂直(提示:前臂将直接在你面前)。上臂将固定在你的躯体上,并应该平行在地板上(与你的躯壳一起),这是你的起始位置。","呼吸时, 外部旋转前臂, 使哑铃在保持上臂和前臂之间90度角弯曲时, 以半圆形运动举起。 您将继续这一外部旋转, 直到前臂与地板垂直, 身体指向天花板。 在此时, 您将控制收缩 。","吸气，缓慢回到起始位置。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"complete"},"Dumbbell_One-Arm_Shoulder_Press":{"sourceName":"Dumbbell One-Arm Shoulder Press","name":"哑铃单臂肩推","instructions":["抓住一个哑铃 坐在军事记者席上 或者一个有后背支撑的公用长椅上 当你把哑铃 放在你的大腿上 或站直的时候","把哑铃擦干净,把它抬到肩高处。另一只手可以伸到侧面,腰部也可以伸到固定的表面。","旋转手腕,让手掌向前看。这是你的起点。","当你呼气时,把哑铃推到手臂完全伸展。","暂停一下 慢慢回到起点 吸气的时候","重复建议的重复次数,然后交换手臂。"],"instructionStatus":"complete"},"Dumbbell_One-Arm_Triceps_Extension":{"sourceName":"Dumbbell One-Arm Triceps Extension","name":"哑铃单臂肱三头肌伸展","instructions":["抓住一个哑铃 坐在军事记者席上 或者一个有后背支撑的公用长椅上 当你把哑铃 放在你的大腿上 或站直的时候","把哑铃擦干净,把它伸到肩高处,然后将手臂伸到头顶,使整个手臂都伸到地上和头顶。哑铃应该放在你身上。另一只手可以伸到侧面,用腰部,支撑有哑铃或固定表面的上臂。","手腕旋转,手掌向前,小指向天花板。这是你的起点。","慢慢降低头部后面的哑铃, 当你握住上臂固定。 当您执行此动作时, 吸气, 当您的三角形完全拉伸时, 暂停 。","回到起点, 在呼吸时调整您的三角形 。 提示 : 只有前臂必须移动 。 上臂必须始终固定在你头上 。","按建议次数完成后，换另一侧手臂。"],"instructionStatus":"complete"},"Dumbbell_One-Arm_Upright_Row":{"sourceName":"Dumbbell One-Arm Upright Row","name":"哑铃单臂直立划船","instructions":["拿个哑铃来,把手伸在前面,手肘和背部稍稍弯一下,这是你的起步位置。提示:哑铃应该放在大腿上,手掌对着大腿。","保持另一只手可以完全伸展到侧面, 腰部或抓住固定的表面。 这将是你的起始位置 。","用肩膀抬起哑铃,当你呼气的时候。 哑铃应该靠近身体。 继续抬起它直到哑铃接近下巴。 提示: 您的肘部应该驱动运动。 当您抬起哑钟时, 您的肘部分应该一直高于前臂。 另外, 请保持身体的固定状态, 在运动的顶部暂停一秒钟 。","把哑铃慢慢地降低到起步位置。 吸气, 当你做这部分的运动。","按建议次数完成后，换另一侧手臂。"],"instructionStatus":"complete"},"Dumbbell_Prone_Incline_Curl":{"sourceName":"Dumbbell Prone Incline Curl","name":"哑铃俯卧上斜弯举","instructions":["每只手都拿个哑铃,然后把脸靠在长椅上,肩膀靠在斜椅上。你的膝盖可以放在椅子上,或双腿可以伸到两侧。","让你的手臂伸展 并自然挂在你面前 这样它们与地板垂直。","现在把手肘放在你身边 面对手掌向前,这是你的起点","将哑铃举起来, 绑起两只, 直至你的手臂完全灵活。 当您执行运动的这一部分时, 呼气, 并确保只有前臂运动。 上臂应始终保持静止 。","放下哑铃,直到你的手臂完全伸展。","按建议时长重复。"],"instructionStatus":"complete"},"Dumbbell_Raise":{"sourceName":"Dumbbell Raise","name":"哑铃平举","instructions":["每只手臂都拿个哑铃, 伸直手臂, 手伸直, 手肘和背部稍稍弯一下, 这是你的起步位置。 提示: 哑铃应该放在大腿旁边, 手掌对着背。","用肩膀抬起哑铃,当你呼气的时候。哑铃应该放在身体的侧面。 继续抬起它, 直到哑铃几乎与你的下巴一致。 提示: 您的肘部应该驱动运动。 当您抬起哑钟的时候, 您的肘头应该一直高于前臂。 另外, 请保持躯壳固定状态, 在运动的顶端暂停一秒钟 。","把哑铃慢慢地降低到起步位置。 吸气, 当你做这部分的运动。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Rear_Lunge":{"sourceName":"Dumbbell Rear Lunge","name":"哑铃后侧弓步蹲","instructions":["站在你的躯壳上 举起两只哑铃","右腿从左脚左右向后退两英尺左右, 使上身保持直立并保持平衡。 吸气时, 提示 : 与其它练习一样, 不要让膝盖跨过脚趾, 因为这会给膝盖关节造成不应有的压力 。 请确保您将前腿直直直地放在地上 。 将右腿直直放在肺部, 柔软的臀部伸缩器很重要 。 长的肺强调格鲁特斯· 马克西默斯 ; 短的肺强调夸迪切斯 。","用力推,然后回到开始的位置 。 提示 : 用脚的球来加亮四角柱。 聚焦于臀部, 用脚跟按下脚跟 。","现在用相反的腿重复一遍"],"instructionStatus":"complete"},"Dumbbell_Scaption":{"sourceName":"Dumbbell Scaption","name":"哑铃肩胛平面上举","instructions":["这种矫正练习会增强肌肉稳定你的肩部刀片。 每只手都握着轻重, 挂在两侧。 你的拇指应该指向上 。","开始运动,举起你的手臂 在你面前,离中间大约30度。你的手臂应该 完全伸展,当你执行运动。","继续直到你的手臂与地面平行 然后回到起点"],"instructionStatus":"complete"},"Dumbbell_Seated_Box_Jump":{"sourceName":"Dumbbell Seated Box Jump","name":"哑铃坐姿箱跳","instructions":["将一个盒子放在长凳的侧面。 将一个哑铃放在你的胸前, 双手放在长凳上, 坐在盒子的对面。 这将是你的起点 。","把脚固定在地上 当你向前倾斜, 穿过臀部和膝盖 跳跃和向前。","用双脚在盒子上降落,通过让臀部和膝盖弯曲来吸收撞击。","下来,回到起点"],"instructionStatus":"complete"},"Dumbbell_Seated_One-Leg_Calf_Raise":{"sourceName":"Dumbbell Seated One-Leg Calf Raise","name":"坐姿单腿哑铃提踵","instructions":["在地板上设置一个街区,距离平板凳大约12英寸。","坐在平板凳上 左上大腿放个哑铃 在膝盖上方三英寸处","现在把左脚的球放在街上,这是你的起点","抬起脚趾,尽量高点 尽量抬起小腿肌肉","慢慢回到起点 尽量伸展","重复您指定的重复次数, 然后用右腿重复 。"],"instructionStatus":"complete"},"Dumbbell_Shoulder_Press":{"sourceName":"Dumbbell Shoulder Press","name":"哑铃肩推","instructions":["坐在有靠背的肩推凳或训练凳上，双手各持一只哑铃，将哑铃竖直放在大腿上。","借助大腿将哑铃依次抬至肩部高度。","转动手腕，使掌心朝前，进入起始姿势。","呼气，将哑铃向上推起，直到两只哑铃在头顶附近接触。","在顶端短暂停顿后，吸气并缓慢将哑铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Shrug":{"sourceName":"Dumbbell Shrug","name":"哑铃耸肩","instructions":["站直，双手各持哑铃，手臂自然垂于身体两侧，掌心朝向躯干。","呼气，向上耸肩抬起哑铃，顶峰停留一秒。保持手臂伸直，不要弯肘借力，仅肩部上下移动。","缓慢放低肩部及哑铃，恢复原位。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Dumbbell_Side_Bend":{"sourceName":"Dumbbell Side Bend","name":"哑铃侧屈","instructions":["你们当在左手拿着一只哑铃,当右手握着腰的时候,你们当直立起来。你们的脚要伸展到肩膀的宽度。这是你们的起步位置。","保持背部挺直、抬头，只从腰部向右侧屈，尽可能向右弯曲。侧屈时吸气，保持一秒，再呼气回到起始姿势。注意：身体其他部位保持稳定。","然后向左侧屈，重复动作。保持一秒，再回到起始姿势。","重复建议重复的次数,然后换手。"],"instructionStatus":"complete"},"Dumbbell_Squat":{"sourceName":"Dumbbell Squat","name":"哑铃深蹲","instructions":["每只手都握着一只哑铃,站直了。","使用肩部宽度中等的脚姿来定位您的腿, 脚趾稍加指出。 保持头部的高度会让您失去平衡, 并保持直背。 这将是你的起始位置 。 注意: 为了本次讨论的目的, 我们将使用上面描述的中等姿势, 以整体发展为目标; 但是您可以选择脚姿部分讨论的三种姿势中的任何一种 。","开始通过弯曲膝盖来慢慢降低你的躯体, 当你保持直立的姿势与头部向上。 继续往下, 直到你的大腿与地板平行。 提示 : 如果您正确地做了运动, 膝盖的前部应该做一个假想的直线, 直径与前部的脚趾垂直。 如果您的膝盖超过想象的直线( 如果它们超过脚趾) , 那么你的膝盖就会受到不应有的压力, 而运动是错误的 。","开始举起你的躯体 当你呼气的时候 以脚脚跟推地 主要是当你再伸直腿 回到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Squat_To_A_Bench":{"sourceName":"Dumbbell Squat To A Bench","name":"哑铃箱式深蹲","instructions":["起立的时候,在你们后面有一个平板的凳子,两只手都有一个哑铃。","使用肩部宽度中等的脚姿来定位您的腿, 脚趾稍加指出。 保持头部的高度会让您失去平衡, 并保持直背。 这将是你的起始位置 。 注意: 为了本次讨论的目的, 我们将使用上面描述的中等姿势, 以整体发展为目标; 但是您可以选择脚姿部分讨论的三种姿势中的任何一种 。","开始通过弯曲膝盖来慢慢降低你的躯干。 继续下跪, 直至你稍微触摸你身后的长凳。 当您执行运动的这一部分时吸入。 提示 : 如果您正确地做了运动, 膝盖的前部应该用直径做一个假想的直线, 指向前部。 如果您的膝盖超过虚构的直线( 如果它们超过你的脚趾) , 那么您会给膝盖施加不适当的压力, 而运动是错的 。","开始抬起吧台,当你呼气的时候 用脚脚跟推地板, 主要是当你再伸直腿,然后回到起步位置。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Step_Ups":{"sourceName":"Dumbbell Step Ups","name":"哑铃踏台阶","instructions":["双手各持一只哑铃站直，掌心朝向大腿外侧。","右脚踩在稳固的平台上，呼气并伸展右髋、右膝，通过右脚发力踏上平台，再将左脚放上平台。","吸气，控制右髋、右膝屈曲，先让左脚踏回地面，再将右脚放回左脚旁。","右腿完成建议次数后，换左腿重复。"],"instructionStatus":"complete"},"Dumbbell_Tricep_Extension_-Pronated_Grip":{"sourceName":"Dumbbell Tricep Extension -Pronated Grip","name":"哑铃肱三头肌伸展旋前握距","instructions":["双臂应该完全伸展 从你的躯体和地板上 形成90度角","手掌应该朝前 手肘应该被套住","现在,吸气,慢慢降低哑铃 直到它们接近你的耳朵。","然后,呼气,用你的三头肌 将重量恢复到起始位置"],"instructionStatus":"complete"},"Dynamic_Back_Stretch":{"sourceName":"Dynamic Back Stretch","name":"背部动态拉伸","instructions":["双脚与肩同宽站立。","双臂伸直，从身体前方上摆5–10次，每次逐渐增加幅度，直至双臂举过头顶。"],"instructionStatus":"complete"},"Dynamic_Chest_Stretch":{"sourceName":"Dynamic Chest Stretch","name":"胸部动态拉伸","instructions":["站立，双臂向前伸直，双手并拢。","保持双臂伸直，快速向两侧后方打开，再收回前方，类似大幅度拍手。重复5–10次，逐渐加快速度，保持可控。"],"instructionStatus":"complete"},"EZ-Bar_Curl":{"sourceName":"EZ-Bar Curl","name":"曲杆杠弯举","instructions":["保持直立, 在宽阔的外柄上握着 ELZ 卷杆 。 手掌应该向前看, 并由于巴的形状而向内倾斜。 手肘要紧贴你的躯体。 这将是你的起始位置 。","现在,在保持你的上臂固定, 呼吸和弯曲重量的同时, 连接到二头肌。 专注于只移动前臂 。","继续提高体重, 直到您的 biceps 完全承包, 并且 bar 处于肩膀级别 。 请暂时保持顶级合同位置, 并挤压 biceps 。","然后吸气 慢慢地把吧台降低到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"EZ-Bar_Skullcrusher":{"sourceName":"EZ-Bar Skullcrusher","name":"曲杆杠仰卧臂屈伸","instructions":["用紧握,抬起EZ吧,然后用手肘抱住它,就像你躺在凳子上一样。你的手臂应该伸直到地板上。这是你的起步位置。","保持上臂固定, 允许肘部伸缩, 吸气进行运动 。 酒吧直接在前额上方 暂停 。","把酒吧抬回起步位置 伸展肘部和呼气","重复动作。"],"instructionStatus":"complete"},"Elbow_Circles":{"sourceName":"Elbow Circles","name":"肘部绕环","instructions":["坐姿或站姿，双脚略微分开。","双手搭在肩上，双肘向外打开至肩部高度。","缓慢以肘部画圆，开始画圆时呼气，完成时吸气。"],"instructionStatus":"complete"},"Elbow_to_Knee":{"sourceName":"Elbow to Knee","name":"肘碰膝交叉卷腹","instructions":["仰卧，将右腿搭在屈曲的左膝上，双手放于头后，肩胛骨贴地。","卷曲脊柱并旋转躯干，使左肘靠近右膝。","回到起始姿势，完成目标次数后换侧。"],"instructionStatus":"complete"},"Elbows_Back":{"sourceName":"Elbows Back","name":"肘部后拉胸部拉伸","instructions":["身体直立站好。","双手放在下背部，手指向下，肘部朝外。","轻轻将双肘向后收拢，尝试使其相互靠近。"],"instructionStatus":"complete"},"Elevated_Back_Lunge":{"sourceName":"Elevated Back Lunge","name":"垫高背部弓步蹲","instructions":["将横杆放在肩膀高度的架子上, 装上适当的重量。 在您身后放置一个短高的平台 。","将酒吧拉到上部, 保持你的背部弯曲和紧紧。 用双脚踏上你的高台。 这将是你的起点 。","开始用一条腿向后走,通过伸展你的臀部和膝盖直到你的膝盖触碰地板。","暂停,穿过臀部和膝盖 站起来,在交替之前 一直回到起点"],"instructionStatus":"complete"},"Elevated_Cable_Rows":{"sourceName":"Elevated Cable Rows","name":"垫高绳索划船","instructions":["获得某种平台(可以是有氧运动平台或幼崽升降平台),其高度约为4-6英寸。","放在有线机的座位上","坐在机器上,脚放在前台或十字栏上,确保膝盖稍微弯曲,不锁上。","当你保持背部的自然对齐 并抓住V -bar把手时,靠过来。","手臂伸展到腿部90度角处。 你的背部应该稍微伸直,胸口应该伸直。 当你扶着前面的酒吧的时候,你应该感到宽阔。 这是运动的起点。","保持躯体固定状态, 拉回手柄, 并保持手臂靠近你的躯体, 直到你触摸腹部。 当您进行运动时, 呼吸一下。 在那个时候, 您应该把背部的肌肉挤得紧紧的。 保持一下收缩, 慢慢地回到原来的位置, 呼吸 。","按建议次数重复。"],"instructionStatus":"complete"},"Elliptical_Trainer":{"sourceName":"Elliptical Trainer","name":"椭圆机","instructions":["踏上椭圆机，选择所需模式，可使用手动模式或预设程序。通常可输入年龄和体重估算热量消耗，部分器械可调节坡度改变强度。","可通过把手上的心率传感器辅助监控心率，保持合适强度。"],"instructionStatus":"complete"},"Exercise_Ball_Crunch":{"sourceName":"Exercise Ball Crunch","name":"健身球卷腹","instructions":["躺到锻炼球上, 背部弯曲, 压在球的球面上。 你的脚应该弯曲在膝盖上, 固定在地板上。 上部的肌肉应该挂在球的顶部。 手臂应该放在身体上, 或者交叉在胸顶上, 这些姿势要避开颈部( 而不是头部位置后面的手 ) 。","将你的躯体降低到一个伸展位置 保持颈部的固定状态","用臀部固定,通过绑紧腹部,将肩膀和内裤向上弯曲,直到腹部感觉好一点。手臂应该滑到腿的侧面,如果你把手臂放在侧侧面,或者只要放在胸前,就应该放在胸前。背部下部应该总是与球保持接触。当你做这个动作时,要呼气,并保持收缩一秒钟。","吸气时,回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Exercise_Ball_Pull-In":{"sourceName":"Exercise Ball Pull-In","name":"健身球收腹屈膝","instructions":["把一个练习球放在附近,躺在地板前,双手放在地板肩膀宽度上,放在俯卧撑的位置上。","现在将你的小腿放在练习球的顶部。 提示 : 在这一点上, 您的腿应该与球顶部的小腿完全伸展, 而上部的身体应该处于 由您面前的两只大腿支持的俯卧撑式的位置。 这将是你的起始位置 。","在保持你的背部完全直和上身固定的同时, 将你的膝盖伸向你的胸口, 当你呼气时, 允许球滚动在你的脚踝下。 挤压你的腹部, 并保持这个位置一秒钟。","现在慢慢地把腿伸直 慢慢地把球滚回开始的位置 当你吸气的时候","按建议次数重复。"],"instructionStatus":"complete"},"Extended_Range_One-Arm_Kettlebell_Floor_Press":{"sourceName":"Extended Range One-Arm Kettlebell Floor Press","name":"加大幅度单臂壶铃地板卧推","instructions":["趴在地上, 并放置一个要按住一只手臂的叮当。 叮当应该由手柄握住。 您所按的同一侧的腿应该弯曲, 膝盖应该跨过身体的中线 。","按下水壶,伸展肘部,绑住手臂,压住身体,回到起点。"],"instructionStatus":"complete"},"External_Rotation":{"sourceName":"External Rotation","name":"外旋旋转","instructions":["坐在平坦的长椅上 一只手握着哑铃 另一只手在长凳上折叠","将手臂的肘部弯下, 使手臂在上臂和前臂之间产生90度角。 提示: 手臂与你的躯体平行。","现在弯下肘部,保持上臂固定。 这样, 前臂将平行在地板上, 垂直在身上( 提示: 前臂将直接在你面前 ) 。 上臂将固定在你身上, 并且应该平行在地板( 与你的左臂始终相配) 。 这将是你的起始位置 。","呼吸时, 外部旋转前臂, 使哑铃在保持上臂和前臂之间90度角弯曲时, 以半圆形运动举起。 您将继续这一外部旋转, 直到前臂与地板垂直, 身体指向天花板。 在此时, 您将控制收缩 。","吸气，缓慢回到起始位置。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"complete"},"External_Rotation_with_Band":{"sourceName":"External Rotation with Band","name":"外旋旋转弹力带","instructions":["乐团应该和你的手肘一样高 站在左侧,离乐队几英尺远","用右手把乐团的末端拉紧, 并紧紧按住手肘。 我们建议你用手肘把垫子或泡沫卷放在原地, 使它固定在原地。","你的上臂就位 肘部应该伸展到90度","将手臂转成反手运动 保持肘部固定","继续尽你所能,暂停,然后回到起点。"],"instructionStatus":"complete"},"External_Rotation_with_Cable":{"sourceName":"External Rotation with Cable","name":"绳索肩外旋","instructions":["将电缆调整到与手肘相同的高度 站在左侧,离乐队几英尺远的地方","用右手握住手柄,把手肘紧紧地压在身边。我们建议你用手肘把垫子或泡沫卷放在原处,使手肘固定在原处。","你的上臂就位 肘部应该伸展到90度","将手臂转成反手运动 保持肘部固定"],"instructionStatus":"complete"},"Face_Pull":{"sourceName":"Face Pull","name":"绳索面拉","instructions":["面向装有绳索或双把手的高位滑轮站立，将把手拉向面部，同时双手向两侧分开，保持上臂大致与地面平行。"],"instructionStatus":"complete"},"Farmers_Walk":{"sourceName":"Farmer's Walk","name":"农夫行走","instructions":["农民步行时可以使用多种工具。这些工具也可以使用重哑铃或短棍进行,如果这些工具不可用。从站在工具中间开始。","握住把手后, 举起手来,通过驾驶 通过你的高跟鞋, 保持你的背直 和你的头起来。","走着短短的步子,不要忘记呼吸。移动一定的距离,通常为50-100英尺,尽可能快。"],"instructionStatus":"complete"},"Fast_Skipping":{"sourceName":"Fast Skipping","name":"快速交替跳步","instructions":["自然站立，一脚略微向前。","采用踏步接单脚跳的节奏，右脚连续两次接左脚连续两次，左右交替。","尽量缩短腾空时间，保持脚部快速接触地面，以可控速度快速跳步。"],"instructionStatus":"complete"},"Finger_Curls":{"sourceName":"Finger Curls","name":"手指弯举","instructions":["用双手和手举起来,握着一个巴铃; 双手在肩膀宽度上拉开。","把脚平放在地板上, 距离比肩膀宽的距离要小一点。 这将是你的起点 。","通过伸展手指尽可能降低吧台。允许吧台摇动手,在手指上抓住最后的关节。","现在通过在呼气时关上手来尽可能高地弯下巴。 将收缩控制在顶部 。"],"instructionStatus":"complete"},"Flat_Bench_Cable_Flyes":{"sourceName":"Flat Bench Cable Flyes","name":"平板凳绳索飞鸟","instructions":["在两辆低滑轮之间架平板凳,这样,当你躺在上面时,你的胸口就会与电缆滑轮排成一排。","趴在凳子上,脚趴在地上","叫人把手伸出来 抓住每一把手 握紧手掌","左手伸出来, 肘部稍微弯曲。 提示 : 您会在整个运动中保持弯曲。 您的手臂应该与地板平行。 这是您的起始位置 。","现在,开始用半圆形运动在你们面前举起手臂, 将电缆拉在一起, 直到两只手在运动的顶部相遇 。 当你们执行运动时, 挤压你的胸部, 并在此运动中呼吸 。 另外, 将收缩在顶部 。 提示 : 当动作的顶部位置正确时, 您的手臂应该与你的躯体垂直, 并且地板要触动胸部 。","慢慢回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Flat_Bench_Leg_Pull-In":{"sourceName":"Flat Bench Leg Pull-In","name":"平板凳收腿卷腹","instructions":["仰卧在垫上或平板凳上，双腿伸出凳端。","双手掌心向下垫在臀部下方，或握住凳边，双腿向前伸直。","呼气，屈膝并将大腿拉向腹部，直到双膝接近胸部，保持收缩一秒。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Flat_Bench_Lying_Leg_Raise":{"sourceName":"Flat Bench Lying Leg Raise","name":"平板凳仰卧举腿","instructions":["仰卧平板凳，双腿伸出凳端。","双手掌心向下垫在臀部下方，或握住凳边。","保持双腿接近伸直、膝盖微屈，呼气将双腿抬至与地面约呈90°，顶端收缩一秒。","吸气，缓慢将双腿放回起始位置。"],"instructionStatus":"complete"},"Flexor_Incline_Dumbbell_Curls":{"sourceName":"Flexor Incline Dumbbell Curls","name":"屈肌上斜哑铃弯举","instructions":["把哑铃停在离你更近的一面,以便你把哑铃停到最近的一端。","坐在一个45度角的长椅上 举着一只哑铃","手伸出来,手伸出来 把手伸出来 手伸出去 手举起手来 手举起来 把手举起来","将两个哑铃同时收缩, 直到您的 biceps 完全签约并呼气 。 提示 : 不要挥动手臂或使用动力 。 随时保持控制动作 。 请在顶部保持合同位置一秒钟 。","吸气时 慢慢回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Floor_Glute-Ham_Raise":{"sourceName":"Floor Glute-Ham Raise","name":"地面臀腿弯举","instructions":["你可以用伙伴来做这个练习 或者用稳定的东西支撑你的脚下","用你的上腿和躯干直立地跪下。如果使用伙伴,他们将牢牢地抓住你的脚来保持你的位置。这是你的起点。","低着身子 抬起膝盖 注意不要在向前移动时 扭动臀部","把手放在你们面前, 当你们到了地板上。 这个动作非常困难, 您可能无法在没有帮助的情况下完成。 用手臂轻轻地从地板上推下去, 帮助您回到起点 。"],"instructionStatus":"complete"},"Floor_Press":{"sourceName":"Floor Press","name":"地板推举","instructions":["调整 j -hooks , 使其处于合适的高度 。 开始躺在地上, 头靠着电源架子的尽头 。 保持肩部刀片的齐头并进 ; 把棍子从钩子上拉开 。","将条子往下拉, 压住条子, 并试图拉开它。 确保您在整个运动中把肘子塞住。 降低条子, 直到您的上臂触碰地面并暂停, 防止任何重量的冲击或弹出 。","尽量快地按回吧台 保持吧台 手腕和手肘排成一列"],"instructionStatus":"complete"},"Floor_Press_with_Chains":{"sourceName":"Floor Press with Chains","name":"地板推举使用链条","instructions":["调整 j -hooks , 使其处于适当的高度, 以拉开 bar 。 对于这项练习, 将链子直接划在 bar 的尽头, 试图将端隔开 。","开始躺在地上,头靠着一个电源架子的尽头。","将条子往下拉, 压住条子, 并试图拉开它。 确保您在整个运动中把肘子塞住。 降低条子, 直到您的上臂触碰地面并暂停, 防止任何重量的冲击或弹出 。","尽量快地按回吧台 保持吧台 手腕和手肘排成一列"],"instructionStatus":"complete"},"Flutter_Kicks":{"sourceName":"Flutter Kicks","name":"俯卧交替打腿","instructions":["俯卧平板凳，髋部位于凳边，双腿伸直悬空，双手握住凳子前缘。","收紧臀肌和腘绳肌，将双腿抬至髋部高度。","抬起左腿，使其高于右腿。","降低左腿，同时抬起右腿。","像游泳打腿一样左右交替，直到两侧完成建议次数。保持动作可控及自然呼吸。"],"instructionStatus":"complete"},"Foot-SMR":{"sourceName":"Foot-SMR","name":"足底筋膜放松","instructions":["坐姿脱鞋，将足底按摩滚轮或类似圆柱物放在足弓下方，准备放松足底筋膜。","向下施加适度压力，沿足弓滚动，紧张处停留10–30秒，再换脚。"],"instructionStatus":"complete"},"Forward_Drag_with_Press":{"sourceName":"Forward Drag with Press","name":"前向拖拽推举","instructions":["在雪橇上绑上双向处理的链条或绳索。你应该向着雪橇看开,把柄放在每只手中。","向前移动一步。 向前倾斜, 伸展腿部和臀部以移动, 每一步拉伸肘部, 按住手往前移动。 往前走, 直到你回到准备按的起始位置 。"],"instructionStatus":"complete"},"Frankenstein_Squat":{"sourceName":"Frankenstein Squat","name":"科学怪人式深蹲","instructions":["这个钻头教你在干净和前蹲期间 如何正确定位酒吧和身体","把巴铃放在肩膀的前面,释放你的手,把手臂伸到前面。肩膀应该往前推,以创造一个架子,吧台应该与喉咙接触。确保你只把肩部的刀片向前移动,不要绕过胸脊。","膝盖 和 臀部 伸展 、 坐在 腿间 、 保持 身体 直直 、 手臂 、 肩膀 、 和 酒吧 的 位置 、 都 保持 。 往 蹲地 底 、 直 到 腿 接触 腿","回到直立的位置 穿过脚跟前部 伸展膝盖和臀部"],"instructionStatus":"complete"},"Freehand_Jump_Squat":{"sourceName":"Freehand Jump Squat","name":"徒手跳跃深蹲","instructions":["双臂交叉置于胸前。","抬头、背部挺直，双脚与肩同宽。","吸气，保持挺胸及背部稳定，下蹲至大腿与地面平行或在可控范围内更低。","呼气，主要以前脚掌蹬地，利用腿部爆发力向上跳起。","落地时屈膝缓冲，再下蹲准备下一跳。","按建议次数重复。"],"instructionStatus":"complete"},"Frog_Hops":{"sourceName":"Frog Hops","name":"青蛙跳","instructions":["双手置于头后，下蹲，保持躯干直立、目视前方。","向前跳跃，避免不必要地跳得过高。落地时用双腿缓冲，再次起跳，重复5–10次。"],"instructionStatus":"complete"},"Frog_Sit-Ups":{"sourceName":"Frog Sit-Ups","name":"青蛙式卷腹","instructions":["仰卧地面或训练垫，双腿向前伸直。","屈膝，双脚脚底相对，大腿外侧向地面打开。","在舒适范围内将双脚向身体拉近，保持大腿外侧接近地面，使双腿形成菱形。","双臂交叉于胸前，双手搭在对侧肩部。","呼气，下背部贴地，卷起躯干，幅度约为完整仰卧起坐的四分之一，顶端保持一秒。","吸气，缓慢还原。","按建议次数重复。"],"instructionStatus":"complete"},"Front_Barbell_Squat":{"sourceName":"Front Barbell Squat","name":"前杠铃深蹲","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 将栏设在与您的高度最匹配的架上。 一旦选择正确的高度, 并装入栏杆, 将手臂抬到栏下, 同时将肘部高一点, 上臂略高于地板。 请在三角形顶部休息, 跨过手臂, 并抓住栏来完全控制 。","先用腿推开绳子 把绳子从架子上拉开 并同时拉直你的躯体","离架子远一点, 用一个肩宽中等的姿势将腿部定位。 保持头部向上看会使你失去平衡, 并保持直背。 这将是你的起点 。 (注意: 为了本次讨论的目的, 我们将使用上面描述的中等姿势, 以整体发展为目标 ; 但是您可以选择脚定位部分描述的三种姿势中的任何一种 ) 。","缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。","开始抬起吧台,当你呼气的时候, 主要是用脚的中间推地板, 当你再把腿拉直,然后回到起步位置。","按建议次数重复。"],"instructionStatus":"complete"},"Front_Barbell_Squat_To_A_Bench":{"sourceName":"Front Barbell Squat To A Bench","name":"杠铃前蹲至凳","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 在您身后设置一个平板凳, 并设置一个与您的身高最匹配的杠架。 一旦选择正确的高度, 并装入了条杆, 将您的手臂抬到栏下, 同时将肘部保持高, 上臂略高于地板。 请在三角形顶部休息, 跨过手臂, 并抓住条杆进行完全控制 。","先用腿推开绳子 把绳子从架子上拉开 并同时拉直你的躯体","离架子远一点, 用一个肩宽中等的姿势将腿部定位。 保持头部向上看会使你失去平衡, 并保持直背。 这将是你的起点 。 (注意: 为了本次讨论的目的, 我们将使用上面描述的中等姿势, 以整体发展为目标 ; 但是您可以选择脚定位部分描述的三种姿势中的任何一种 ) 。","开始通过弯曲膝盖, 保持头部的直姿, 慢慢降低头部。 继续往下, 直至你用臀部触摸长凳。 当您执行运动的这一部分时吸入 。 提示 : 如果您正确操作了运动, 膝盖的前部应该用直指做一个假想的直线, 指向前部。 如果您的膝盖超过想象的直线( 如果它们超过脚趾) , 那么您就会在膝盖上施加不适当的压力, 而运动是错的 。","开始抬起吧台 当你呼气的时候 主要是用脚跟推地板 当你再把腿拉直 然后回到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Front_Box_Jump":{"sourceName":"Front Box Jump","name":"前箱跳","instructions":["以适当的高度开始, 1-2 英尺在前面。 与您的脚站在一起会宽度分开。 这将是你的起始位置 。","做一个短蹲 准备跳跃, 挥动你的手臂在你身后。","从当前位置快速发力，通过伸展髋、膝、踝关节尽可能向上跳起，同时向前上方摆臂。","膝盖弯曲的地上,可以吸收撞击的腿部。你可以从盒子跳回地上,或者一次从一条腿跳下来。"],"instructionStatus":"complete"},"Front_Cable_Raise":{"sourceName":"Front Cable Raise","name":"前绳索平举","instructions":["选择低滑轮机的重量,抓住左手附在低滑轮上的单手电缆附件。","向着滑轮走来,把手臂伸直,手绳紧放在大腿前,手掌伸直,大腿对着。这是你的起步位置。","保持躯干固定( 不挥动 ) , 左臂抬到前端, 手肘和手掌的弯曲总是向下。 继续往上, 直到你的手臂略高于地板。 当您执行运动的这一部分时, 呼气并在顶部暂停一秒钟 。","现在,当你吸气 手臂缓慢下降 回到起点。","一旦对这一臂进行了所有建议的重复,即用右臂换臂并进行练习。"],"instructionStatus":"complete"},"Front_Cone_Hops_or_hurdle_hops":{"sourceName":"Front Cone Hops (or hurdle hops)","name":"向前锥桶/栏架跳","instructions":["设置一排锥子或其他小的屏障,把它们分开几英尺。","站在第一个锥形前,肩膀宽度分开,这是你的起点。","开始用双脚跳过第一个锥形, 挥动双臂当你跳。","通过弯下膝盖来减轻着陆的影响 跳过下一个锥形跳跃,从第一个跳跃中反弹","继续直到你跳过所有锥体"],"instructionStatus":"complete"},"Front_Dumbbell_Raise":{"sourceName":"Front Dumbbell Raise","name":"交替哑铃前平举","instructions":["站直，双手持哑铃于大腿前方，手臂自然伸展，掌心朝向大腿。","保持躯干稳定，肘部微屈、掌心向下，呼气将左侧哑铃向前抬至接近或略高于肩部，顶端保持一秒后吸气。","缓慢下放左侧哑铃，同时抬起右侧哑铃。","左右交替进行，直至两侧均完成规定次数。"],"instructionStatus":"complete"},"Front_Incline_Dumbbell_Raise":{"sourceName":"Front Incline Dumbbell Raise","name":"前上斜哑铃平举","instructions":["在每只手上握着哑铃时,坐到一长长椅上,长在30到60度之间。提示:你可以改变角度,每次击打肌肉时都稍有不同。","双臂伸直,手掌朝下 举起两只哑铃,举起两只手","慢慢地把哑铃抬高,直到它们稍微放在你的肩膀上,同时把肘锁住。 挤压在顶部一秒钟, 并且确保您在运动的这一部分呼吸。 提示: 一直把头靠在凳子和腿上。","将手臂放下 回到你吸入时的起点","按建议次数重复。"],"instructionStatus":"complete"},"Front_Leg_Raises":{"sourceName":"Front Leg Raises","name":"站姿前后摆腿","instructions":["站在椅子或其他稳固支撑物旁，一手扶住。","保持腿部伸直，向前摆腿，再向下及向后摆动，幅度以柔韧性允许为限。重复5–10次后换侧。"],"instructionStatus":"complete"},"Front_Plate_Raise":{"sourceName":"Front Plate Raise","name":"前杠铃片平举","instructions":["直立地站在3点和9点的位置上,双手举起一个巴铃盘。你的手掌应该对着对方,胳膊应该伸展,手肘应该弯曲,盘子应该尽量放在腰部附近。提示:手臂在整个练习过程中将保持这个位置。这是你的起始位置。","慢慢地把盘子抬高, 直至它略高于肩部。 稍稍将收缩保持一下 。 提示 : 请确保您不要在肘部摇动重量或弯曲。 您的躯体也应该在整个运动中保持固定状态 。","当你吸入时 慢慢地把盘子降低到起点","按建议次数重复。"],"instructionStatus":"complete"},"Front_Raise_And_Pullover":{"sourceName":"Front Raise And Pullover","name":"前平举接上拉","instructions":["坐在平板凳上,用手掌握住巴铃,相距约15英寸。","把酒吧放在你的大腿上 伸展你的手臂 锁上胳膊 将手肘稍稍弯曲","现在用半圆形运动提高重量, 并保持手臂直通吸入。 继续同样的运动, 直到吧台在你的头上方 。 ( 提示: 酒吧将行驶约180度 ) 。 在此点, 您的手臂应该与顶顶的手掌平行 。","在你呼气的时候 倒转这个动作 使酒桶回到开始位置","按建议次数重复。"],"instructionStatus":"complete"},"Front_Squat_Clean_Grip":{"sourceName":"Front Squat (Clean Grip)","name":"前深蹲翻举握距","instructions":["首先,首先把酒吧设置在肩膀稍低一点的架子上。把酒吧停在三角形顶部,推到锁子上,轻轻地触摸喉咙。你的手应该干净,只用手指触摸酒吧,帮助保持它的位置。","抬起绳子, 首先用腿推开, 并同时拉直你的躯体。 离架子远一点, 用肩部宽度中等的姿势将腿放在位置上, 脚趾稍稍指一下 。 请随时保持头部和肘部高高。 这将是你的起步位置 。","跪下, 坐在两腿之间。 继续蹲下, 直到你的大腿在小腿上。 保持膝盖与你的脚相对立, 故意用绑架者把膝盖推出来, 当你们蹲着的时候 。","开始抬起吧台,当你呼气的时候, 主要是用脚跟或脚的中间推地板, 当你再把腿拉直,然后回到起步位置。"],"instructionStatus":"complete"},"Front_Squats_With_Two_Kettlebells":{"sourceName":"Front Squats With Two Kettlebells","name":"双壶铃前蹲","instructions":["将两只壶铃翻至肩部位置。通过伸展双腿和髋部，将壶铃拉向肩部，同时翻转手腕。","直视前方, 尽可能低地蹲下, 并停留在底部。 当你蹲下, 把膝盖伸出来。 你应该蹲在腿中间, 保持直立的躯干, 头部和胸部都抬起来 。","开车穿过你的高跟鞋,再重复一遍,然后站起来"],"instructionStatus":"complete"},"Front_Two-Dumbbell_Raise":{"sourceName":"Front Two-Dumbbell Raise","name":"双哑铃前平举","instructions":["挑几只哑铃,用直的躯干和大腿前的哑铃, 用手掌对着大腿。这是你的起步位置。","保持躯干固定( 不摇动 ) , 把 哑铃 举到 前面 , 手肘 和 手掌 都 向下 稍微弯下 。 继续往上 , 直到 你 的 手臂 略高于 地板 。 执行 这部分 运动 时 呼气 , 在 顶部 暂停 一秒钟 。","当你吸气时,把哑铃 慢慢地降低到起点。","按建议次数重复。"],"instructionStatus":"complete"},"Full_Range-Of-Motion_Lat_Pulldown":{"sourceName":"Full Range-Of-Motion Lat Pulldown","name":"全程高位下拉","instructions":["或站着,或坐着,然后拿起两根绳子,紧紧挂在高滑轮上。你用对手抓住两条绳子,你的胳膊就裂开,手掌就朝前看。","保持胸前, 保持下方的小拱门, 把把手拉低, 仿佛是正常的拉下。 运动范围将是一个弧。 在运动期间, 旋转你的手, 以便在最下面的位置, 手掌相对, 而不是向前。 慢慢返回起始位置并重复 。"],"instructionStatus":"complete"},"Gironda_Sternum_Chins":{"sourceName":"Gironda Sternum Chins","name":"吉隆达胸骨引体向上","instructions":["握住肩膀宽度的拉杆","现在用双臂伸展 胸口伸直 向后倾斜 提示: 您将在整个运动中倾斜。 这将是你的起始位置 。","开始用你的脊椎向吧台方向拉动运动, 头部会尽可能离酒吧远一点。 当您执行运动的这一部分时, 呼气 。 提示: 在运动的上端, 你的臀部和腿部会以45度角向下倾斜 。","继续拉, 直到你的锁骨通过吧台, 您的下胸或胸骨区域碰到它。 保持收缩一秒钟 。 提示 : 在您完成这部分运动时, 您的头会与地板平行 。","慢慢地回到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Glute_Ham_Raise":{"sourceName":"Glute Ham Raise","name":"臀腿弯举","instructions":["开始调整设备以适应身体。 将你的脚放在滚筒之间, 当你们躺下。 您的膝盖应该就在垫后面 。","从运动的底部开始。 在开始运动时, 请保持背部弯曲。 将脚趾按在脚盘上, 保持上身直直, 直至身体直立 。","回到起步位置 控制好你的下降"],"instructionStatus":"complete"},"Glute_Kickback":{"sourceName":"Glute Kickback","name":"四点跪姿屈膝后踢腿","instructions":["双手与肩同宽撑地，双膝跪地，髋膝屈曲，膝关节约呈90°，头部自然朝前。","呼气，保持右膝弯曲90°，收缩臀肌向后上方抬起右腿，直到大腿与背部大致平齐、小腿接近垂直地面。顶端停留一秒。","吸气，回到起始姿势，换左腿。","左右交替，直至完成建议次数。"],"instructionStatus":"complete"},"Goblet_Squat":{"sourceName":"Goblet Squat","name":"高脚杯深蹲","instructions":["站立，双手握住轻重量壶铃把手两侧，将壶铃靠近胸前。","挺胸抬头，保持腰背稳定，在双腿之间下蹲，下降至自身能稳定控制的深度；原动作描述为大腿后侧接近小腿。","底部短暂停顿，用肘部轻轻引导膝盖向外，保持膝盖与脚尖方向一致，然后站起。原动作建议重复10–20次。"],"instructionStatus":"complete"},"Good_Morning":{"sourceName":"Good Morning","name":"早安式体前屈","instructions":["开始在肩膀高度的架子上用一个棒子。 将巴子打在肩膀的后部, 而不是放在肩膀的顶部。 保持背部的紧紧, 肩部的刀片被捏在一起, 膝盖稍微弯曲。 退后一点 。","从弯腰开始 弯曲到近乎平行 保持你的背部和颈部脊椎的正轨","以你的臀部和臀部 来反转运动。 继续直到你回到起点 。"],"instructionStatus":"complete"},"Good_Morning_off_Pins":{"sourceName":"Good Morning off Pins","name":"安全销起始早安式体前屈","instructions":["开始在与你的腹部相同的高度上用一个棒子。 弯在吧台下, 将棒子拉在你的肩膀后面, 就象你坐着的一样, 而不是在肩膀的顶部。 在适当的高度, 当弯曲的时候, 你应该与地板平行。 保持你的背部紧紧, 肩部的刀片被捏在一起, 膝盖稍微弯曲。 保持你背部和颈部脊椎的对齐 。","开始运动时要用你的臀部和臀部来伸展, 并用重量来支撑。 慢慢地把重量降低到返回起始位置的针上 。"],"instructionStatus":"complete"},"Gorilla_Chin_Crunch":{"sourceName":"Gorilla Chin/Crunch","name":"反手引体接收膝卷腹","instructions":["采用略宽于肩的反握距悬垂于单杠。","屈膝90°，使小腿与地面平行、大腿垂直于地面。","呼气，同时做引体向上及收膝卷腹，直至鼻部接近单杠高度、双膝达到胸部高度，两项动作同时完成。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Groin_and_Back_Stretch":{"sourceName":"Groin and Back Stretch","name":"腹股沟及背部拉伸","instructions":["坐在地面，双膝弯曲，双脚脚底相对。","双手交扣于头后。","向前卷曲躯干，使双肘靠近大腿内侧，短暂停顿后抬头并伸直背部还原，重复10–20次。"],"instructionStatus":"complete"},"Groiners":{"sourceName":"Groiners","name":"双脚跳进式髋部动态拉伸","instructions":["进入俯卧撑起始姿势。","双脚同时向前跳，落在双手附近，保持抬头。","跳回起始姿势，立即重复，共10–20次。"],"instructionStatus":"complete"},"Hack_Squat":{"sourceName":"Hack Squat","name":"哈克深蹲","instructions":["背部贴紧器械靠垫，双肩置于肩垫下方。","双脚踩在踏板上，采用约与肩同宽的站距，脚尖略外展；抬头，背部始终贴紧靠垫。","双手握住侧方把手，解除安全锁（具体操作依器械设计而定）。","伸直双腿但不要锁死膝盖，作为起始姿势。可根据训练目标调整站距。","吸气，缓慢屈膝下蹲，背部保持贴垫，按原动作要求下降至大腿略低于平行的位置；深度以能稳定控制且无疼痛为限，膝盖沿脚尖方向移动。","呼气，通过双脚蹬踏板，伸展双腿回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hammer_Curls":{"sourceName":"Hammer Curls","name":"哑铃锤式弯举","instructions":["身体直立，双手各持一只哑铃，手臂自然下垂，肘部靠近躯干。","掌心朝向身体，采用对握姿势。","保持上臂和肘部固定，呼气，弯举哑铃至接近肩部高度，顶峰主动收缩肱二头肌。","短暂停顿后吸气，缓慢下放哑铃。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hammer_Grip_Incline_DB_Bench_Press":{"sourceName":"Hammer Grip Incline DB Bench Press","name":"锤式握法上斜哑铃卧推","instructions":["你 躺 在  子 上 、 每 手 上 、 都 有 哑 铃 . 你 手 的 掌 、 必 相 对","用你的大腿来帮你把哑铃抬起来 一次把哑铃打扫一下 这样你就可以按肩宽","肩部宽度过后,用中性手掌保持手掌。肘部与上臂保持平衡(与躯干相对),肘部弯曲,在上臂和前臂之间形成90度角。这是你的起步位置。","现在慢慢地把重量降低到你一边 呼吸的时候 保持对哑铃的完全控制","当你呼吸时, 用你的胸肌把哑铃推起来。 将手臂锁在合同位置上, 稳住一秒钟, 然后慢慢下来。 提示: 下降至少需要两倍的时间 。","按规定次数重复该动作。","把哑铃放回你的大腿 然后放在地上 这是处理哑铃的最安全的方式"],"instructionStatus":"complete"},"Hamstring-SMR":{"sourceName":"Hamstring-SMR","name":"泡沫轴腘绳肌放松","instructions":["坐姿伸腿，将泡沫轴放于大腿后侧，双手撑在身体两侧或后方。","用双手撑起臀部，将体重适度转移到一侧腿的泡沫轴上，放松腘绳肌。","从髋部下方滚动到膝后上方，紧张点停留10–30秒，再换侧。"],"instructionStatus":"complete"},"Hamstring_Stretch":{"sourceName":"Hamstring Stretch","name":"仰卧腘绳肌拉伸","instructions":["仰卧，一条腿向上伸直，髋关节约屈曲90°，另一条腿平放地面。","将带子、弹力带或绳子套在前脚掌处。","拉动带子，使小腿和大腿后侧产生适度拉伸感，保持10–30秒后换侧。"],"instructionStatus":"complete"},"Handstand_Push-Ups":{"sourceName":"Handstand Push-Ups","name":"靠墙倒立俯卧撑","instructions":["背对墙壁，屈髋向前，双手与肩同宽撑地。","蹬腿进入靠墙倒立，双臂及双腿伸展，身体尽量保持直线。初学者需同伴保护，头部朝墙而非向下看。","吸气，缓慢屈肘下降，直到头部接近地面。必须控制下降速度，避免头颈部受伤。","呼气，缓慢推起身体，直至肘部接近伸直。","按建议次数重复。"],"instructionStatus":"complete"},"Hang_Clean":{"sourceName":"Hang Clean","name":"悬垂翻举","instructions":["从肩膀宽度开始,双手或钩柄, 棍子挂在大腿的中间位置。 你的背部应该直直, 稍微向前倾。","开始的时候,要从臀部、膝盖和脚踝向上伸展,把体重往上推,这样,肩膀向耳朵伸直。","立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"complete"},"Hang_Clean_-_Below_the_Knees":{"sourceName":"Hang Clean - Below the Knees","name":"膝下悬垂翻举","instructions":["从肩膀宽度开始,双肩或钩子抓紧, 棍子挂在膝盖下。你的背应该直直,稍微向前倾。","首先,要大力伸展臀部、膝盖和脚踝,将重量推向上方。随着你这样做,将肩膀伸向耳朵。随着全面伸展的完成,通过大力伸展和伸展胳膊肘部向外伸展,向第三个拉动。","在峰值延伸时, 积极地拉下自己, 并随手旋转你的肘部。 在前面蹲着的位置接收吧台, 其深度取决于第三次拉动的顶端的酒吧高度 。 酒吧应该被拉到长肩上, 手轻轻地触摸喉咙 。 继续下降到下面蹲着的位置, 这有助于恢复 。","立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"complete"},"Hang_Snatch":{"sourceName":"Hang Snatch","name":"悬垂抓举","instructions":["起步时要用大把的握住吧台, 手握或钩握。 脚应直接放在臀部下方, 脚转身。 你的膝盖应稍微弯曲, 躯干应往前倾斜。 脊椎应完全伸展,头应朝前。 棒应放在臀部上。 这将是你的起始位置 。","在峰顶伸展时,抬起肩膀,让肘部伸展到侧面。","当你把脚移到接收位置时,当你抬高酒吧的顶部时,要用力拉到酒吧下面。用你的身体尽可能低地接收酒吧,手臂完全伸展。","回到一个有重量的站位,然后将重量返回到控制之下的地面上。"],"instructionStatus":"complete"},"Hang_Snatch_-_Below_Knees":{"sourceName":"Hang Snatch - Below Knees","name":"膝下悬垂抓举","instructions":["起步时要用大把的握住吧台, 手握或钩握。 脚应该直接放在臀部下方, 脚会转过来。 你的膝盖应该稍微弯曲, 躯干应该往前倾斜。 脊椎应该完全伸展,头应该朝前。 栏应该就在膝盖下方。 这将是你的起始位置 。","在峰顶伸展时,抬起肩膀,让肘部伸展到侧面。","当你把脚移到接收位置时,当你抬高酒吧的顶部时,要用力拉到酒吧下面。用你的身体尽可能低地接收酒吧,手臂完全伸展。","回到一个站着的位置 上面有重量 然后把重量还给在控制之下的地板"],"instructionStatus":"complete"},"Hanging_Bar_Good_Morning":{"sourceName":"Hanging Bar Good Morning","name":"悬垂杠铃早安式体前屈","instructions":["开始在与你的胃相同的高度上用一个棒子。 使用链条或悬吊带来吊死酒吧 。","弯曲在吧台下, 伸展在肩膀后方, 就象你肩膀的顶部一样, 而不是在陷阱的顶部。 在适当的高度, 当弯曲的时候, 你应该与地板平行。 保持背部紧紧, 肩部的刀片被紧紧地夹在一起, 膝盖被轻轻地弯曲。 保持你的背部和颈部脊椎保持适当的对齐 。","开始运动时要用你的臀部 和你的臀部, 和你的臀部, 你站在与重量。","慢慢地把重量降低到起点 由链条支撑"],"instructionStatus":"complete"},"Hanging_Leg_Raise":{"sourceName":"Hanging Leg Raise","name":"悬垂直腿举腿","instructions":["采用宽握或中等握距悬垂于单杠上，双臂伸直，双腿自然下垂，骨盆略后倾。","呼气，收腹并抬起双腿，使双腿与躯干约呈90°，保持收缩一秒。","吸气，控制双腿缓慢回到起始位置，避免摆动。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hanging_Pike":{"sourceName":"Hanging Pike","name":"悬垂折刀举腿","instructions":["从下巴上挂起,用双腿和双脚在一起,用比肩膀宽度稍宽一点的手握。提示:您可以用手腕包扎来帮助扶住巴子。","膝盖弯下90度角 把上腿往前抬 使小腿直直到地板上,大腿与它平行。这是你的起点。","把腿抬起来,直到你几乎 触摸你的腿 与你的上面的酒吧。提示:尽量把腿伸直,在顶部。","尽量慢地把腿放下直到到达起始位置。 提示: 随时避免挥动并使用动力 。","按建议次数重复。"],"instructionStatus":"complete"},"Heaving_Snatch_Balance":{"sourceName":"Heaving Snatch Balance","name":"发力抓举平衡","instructions":["这个钻头可以帮助您学习抓取。 开始的时候, 您的脚应该比臀部宽度稍宽一点, 与您要蹲着的位置相同 。","开始用膝盖轻轻地下垂, 并跳回去短暂地卸下吧台。 将自己开到吧台下面, 当您掉到一个完整的蹲下时, 把它抬高 。","回到常态位置"],"instructionStatus":"complete"},"Heavy_Bag_Thrust":{"sourceName":"Heavy Bag Thrust","name":"重沙袋推举","instructions":["使用一个重的包件进行此项练习。 设置一个直立的姿势, 将你的脚错开, 宽度相当大。 将你的手放在包件上, 放在胸高处。 这将是你的起始位置 。","从腰部扭动开始, 尽可能用力地推开包。 动作要快, 将包推离你的身体 。","倒转这些台阶 来接收袋子"],"instructionStatus":"complete"},"High_Cable_Curls":{"sourceName":"High Cable Curls","name":"高位绳索弯举","instructions":["站在两只高滑轮中间, 每只手臂都抓一个把手。 将你的上臂放在与地板平行的位置上, 手掌对着你们。 这将是你的起点 。","把手向着您旋转, 直到他们靠近您的耳朵。 请确定您这样做, 您会灵活地流出您的biceps 。 上臂应该保持静止, 只有前臂应该移动 。 请在您挤压 biceps 时, 保持一秒钟的约定位置 。","慢慢地把手臂带回起点","按建议次数重复。"],"instructionStatus":"complete"},"Hip_Circles_prone":{"sourceName":"Hip Circles (prone)","name":"髋部绕环俯卧","instructions":["保持良好的姿势,膝盖弯下,这是你的起步位置","膝盖保持弯曲的姿势 将股骨旋转成弧形 试图用膝盖做一个大圆圈","慢点做一些重复,然后在另一边重复。"],"instructionStatus":"complete"},"Hip_Extension_with_Bands":{"sourceName":"Hip Extension with Bands","name":"髋部伸展使用弹力带","instructions":["把乐队的一端固定在柱子的下端,把另一端绑在一个脚踝上。","面对带的附加点, 坚持在柱子上稳定自己 。","抬起你的头和胸膛 尽量把被抵抗的腿往后移 保持膝盖直直","把腿还给起步位置"],"instructionStatus":"complete"},"Hip_Flexion_with_Band":{"sourceName":"Hip Flexion with Band","name":"髋部屈曲弹力带","instructions":["把乐队的一端固定在柱子的下端,把另一端绑在一个脚踝上。","向着乐队的依附点看","抬起你的膝盖 最高到90度 暂停","把腿还给起步位置"],"instructionStatus":"complete"},"Hip_Lift_with_Band":{"sourceName":"Hip Lift with Band","name":"弹力带髋部抬升","instructions":["在选择合适的带子后, 请在架子中间躺下, 在您两侧的带子安全之后。 如果您的架子没有钉子, 可以使用重哑铃或类似的物件来固定带子, 只要确保它们不会移动 。","调整你的姿势, 使乐队直接在你的臀部上方。 弯下膝盖, 把脚放在地板上。 你的手可以放在地板上, 或者把乐队放在位置上 。","把肩膀放在地上 穿过高跟鞋抬起臀部 尽可能高地挤进乐队","暂停运动的顶端, 并返回起步位置。"],"instructionStatus":"complete"},"Hug_A_Ball":{"sourceName":"Hug A Ball","name":"抱球收腹","instructions":["坐在地上,别乱动","在两腿之间排一个练习球 将你的臀部往下压到地板上","将双臂抱在球上以支撑身体。 调整双腿, 使你的脚在地板上平坦, 膝盖在脚踝上。 保持对球的良好控制, 以免球从你身上滚开, 把你送回屁股上 。"],"instructionStatus":"complete"},"Hug_Knees_To_Chest":{"sourceName":"Hug Knees To Chest","name":"抱膝贴胸","instructions":["躺下 双膝抬到胸前","把手放在膝盖下,而不是在膝盖上(这将对膝盖关节造成很大压力)。","慢慢地把膝盖拉到你的肩膀上,这也拉伸你的臀部肌肉。"],"instructionStatus":"complete"},"Hurdle_Hops":{"sourceName":"Hurdle Hops","name":"跨栏跳","instructions":["设置一排障碍物或其他小障碍物,把它们分开几英尺。","肩膀宽度分开 站在第一个障碍物前面","开始用双脚跳过第一个障碍物 双臂跳过第一个障碍物","通过弯下膝盖来减轻着陆的影响, 通过跳过下一个障碍而从第一个跳跃中反弹。 继续直到你跳过所有障碍。"],"instructionStatus":"complete"},"Hyperextensions_Back_Extensions":{"sourceName":"Hyperextensions (Back Extensions)","name":"挺身背部伸展","instructions":["脸朝下躺在高延展椅上 将脚踝安全地塞在脚板下","如果可能的话,调整上垫,这样你的上大腿 躺在宽垫平坦, 留下足够的空间,你弯腰 没有任何限制。","用你的身体,在你的面前,或在你的头后面,跨过你的手臂。这是你的起点。提示:在你的十字臂下,你可以持有一个重量板,以便在你的面前进行额外的抵抗。","开始在腰部慢慢弯曲, 并保持你的背部平坦。 继续往前走, 直到你感觉腿部宽度高一点, 并且你不能再继续走下去, 提示: 在你进行这项练习时, 永远不要绕过背部。 另外, 一些人可以走得比其他人更远。 关键是, 你只要身体允许, 你就可以走得越远, 不绕到背部 。","慢慢地将你的躯体抬回最初的位置, 当你吸入时。 提示: 避免将你的背弯过直线的诱惑。 另外, 不要随时摇动它的躯体来保护背部免受伤害 。","按建议次数重复。"],"instructionStatus":"complete"},"Hyperextensions_With_No_Hyperextension_Bench":{"sourceName":"Hyperextensions With No Hyperextension Bench","name":"无专用挺身凳的背部挺身","instructions":["如果有人握住你的腿,滑到边缘, 滑到平坦的长凳上, 直到你的臀部挂在长凳的尽头。 提示 : 您的上半身应该挂在地板上。 另外, 您将处于与您在超伸展椅上一样的位置, 但是由于平坦长凳的高度与超延展椅的高度, 运动的范围将会缩短 。","用你的身体,在你的面前,或在你的头后面,跨过你的手臂。这是你的起点。提示:在你的十字臂下,你可以持有一个重量板,以便在你的面前进行额外的抵抗。","尽量在腰部慢慢弯曲, 保持后部平坦。 继续往前走, 直至你几乎触摸到地板, 或者感觉腿部的伸展( 最先出现) 。 提示 : 在练习时不要绕过背部 。","慢慢地将你的躯体抬回最初的位置, 当你呼气的时候。 提示 : 避免将你的背弯过直线的诱惑。 同时, 不要随时摇动躯体来保护背部免受伤害 。","按建议次数重复。"],"instructionStatus":"complete"},"IT_Band_and_Glute_Stretch":{"sourceName":"IT Band and Glute Stretch","name":"髂胫束及臀肌拉伸","instructions":["环绕一条腰带,绳子,或环绕你的一只脚,然后把腿从你身体上摇到另一边, 保持腿伸展,当你躺在地上。这是你的起点。","把脚从地板上拉开,拉上腰带,用张力拉上脚趾。停一下10到20秒,然后在另一边重复。"],"instructionStatus":"complete"},"Iliotibial_Tract-SMR":{"sourceName":"Iliotibial Tract-SMR","name":"髂胫束束自我肌筋膜放松","instructions":["躺在你那一边,把底部的腿放在臀部和膝盖之间的一个泡沫滚筒上,另一条腿可以在你面前交叉。","将您的体重和可以忍受的一样放在下腿上; 没有必要保持您的下腿与地面的接触。 请务必放松您正在伸展的腿的肌肉 。","腿从臀部到膝盖 压住10到30秒的紧张点"],"instructionStatus":"complete"},"Inchworm":{"sourceName":"Inchworm","name":"蠕虫爬行","instructions":["双脚紧紧地站在一起 双腿保持直直 伸直 把手放在你前面的地板上","开始慢慢地向前行走,左转右转。这样,只弯腰臀部,保持腿直。","继续前进,直到你的身体与地面平行 在一个俯卧撑的位置。","现在,把手放在原地,慢慢地用脚步走短步, 一次只移动几英寸。","继续走,直到你的脚 由小时的手,保持你的腿直,你这样做。"],"instructionStatus":"complete"},"Incline_Barbell_Triceps_Extension":{"sourceName":"Incline Barbell Triceps Extension","name":"上斜杠铃肱三头肌伸展","instructions":["握着一个压住手的巴铃,它比肩膀宽一些。","倒在45-75度之间的任何角上","手臂伸展,肘部伸进去 手臂应该和头部的躯干一致","现在,用半圆形的动作在你的头后面降低吧台, 直到你的前臂触摸到你的两肢。 当您执行此动作时吸入。 提示: 保持上臂固定, 并随时靠近你的头部。 只有前臂可以移动 。","呼吸时回到起步位置,然后把三角形包起来。保持收缩。","按建议次数重复。"],"instructionStatus":"complete"},"Incline_Bench_Pull":{"sourceName":"Incline Bench Pull","name":"上斜凳划船","instructions":["每只手都拿个哑铃 脸朝下躺着 长在大约30度的斜板上","手臂伸展到地上时 举起手来","手腕转弯,直到手伸直。","现在把肘子拉出来,这是你的起步位置","呼吸时, 开始拉起哑铃, 仿佛你正在做一个反向的板凳 。 您可以在肘部弯曲, 当前臂挂起时把上臂抬起来 。 继续这个动作, 直至上臂与你的背部处于同一水平 。 提示 : 肘部会伸出来, 您的上臂和躯体应该在运动的顶部写上字母“ T ” 。 将收缩放在顶部一秒钟 。","慢慢地回到开始的位置 当你呼吸。","按建议次数重复。"],"instructionStatus":"complete"},"Incline_Cable_Chest_Press":{"sourceName":"Incline Cable Chest Press","name":"上斜绳索胸推","instructions":["调整至合适重量后坐好并握住把手。上臂与躯干约呈45°，抬头挺胸，肘部弯曲约90°。这是起始姿势。","从肘部伸展开始, 将把手放在你面前。 在你执行运动时, 将肩部的刀片收回 。","在全面延期后,回到起点,保持电缆的紧张。"],"instructionStatus":"complete"},"Incline_Cable_Flye":{"sourceName":"Incline Cable Flye","name":"上斜绳索飞鸟","instructions":["为了让自己进入起步位置,把滑轮放在地板上(在你的躯体下方的机器上,可能达到最低水平)。","在滑轮之间放置一个嵌入的长凳(设于45度),在每张滑轮上选择一个重量,并在每只手上抓一个滑轮。","每只手都有一个把手, 躺在长椅上, 把手举起来, 放在你面前。这是你的起步位置。","手肘稍有弯曲(以防两侧两侧的两侧都大弧,直到你感到胸口有伸展。当你进行这部分运动时,呼吸一下。提示:请注意,在整个运动过程中,手臂应保持固定状态。运动只应在肩膀关节进行。","在挤压胸部肌肉和呼气时,将手臂还原到起始位置。 保持约定位置一秒钟。 提示: 请使用相同的运动弧来降低重量 。","按规定次数重复该动作。"],"instructionStatus":"complete"},"Incline_Dumbbell_Bench_With_Palms_Facing_In":{"sourceName":"Incline Dumbbell Bench With Palms Facing In","name":"上斜哑铃对握卧推","instructions":["你 躺 在  子 上 、 每 手 上 、 都 有 哑 铃 . 你 手 的 掌 、 必 相 对","用你的大腿来帮你把哑铃抬起来 一次把哑铃打扫一下 这样你就可以按肩宽","肩部宽度过后,用中性手掌保持手掌。肘部与上臂保持平衡(与躯干相对),肘部弯曲,在上臂和前臂之间形成90度角。这是你的起步位置。","现在慢慢地把重量降低到你一边 呼吸的时候 保持对哑铃的完全控制","当你呼吸时, 用你的胸肌把哑铃推起来。 将手臂锁在合同位置上, 稳住一秒钟, 然后慢慢下来。 提示: 下降至少需要两倍的时间 。","按规定次数重复该动作。","把哑铃放回你的大腿 然后放在地上 这是处理哑铃的最安全的方式"],"instructionStatus":"complete"},"Incline_Dumbbell_Curl":{"sourceName":"Incline Dumbbell Curl","name":"上斜哑铃弯举","instructions":["请坐到一个长长长的长椅上,每只手都有一个哑铃。手肘要紧贴你的躯干,手掌要旋转,直到他们朝前看。这是你的起步位置。","在保持上臂固定状态的同时, 将重量向前弯曲, 当您在呼吸时将比塞普连接起来 。 只有前臂应该移动 。 继续移动直到您的比塞普完全连接, 哑铃处于肩膀水平 。 请将合同位置保持一秒钟 。","吸气，缓慢将哑铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Incline_Dumbbell_Flyes":{"sourceName":"Incline Dumbbell Flyes","name":"上斜哑铃旋转飞鸟","instructions":["双手各持哑铃，仰卧在倾角不超过30°的上斜凳上。","将双臂伸展至胸部上方，保持肘部微屈。","旋转手腕使掌心朝向自己，两手小指侧相邻，作为起始姿势。","吸气，沿弧线向两侧下放哑铃，同时旋转手腕；到达底端时双臂位于身体两侧，掌心朝上，肘部角度保持稳定。","呼气，沿原路径收拢双臂，并反向旋转手腕至起始姿势。动作主要发生在肩部及手腕，不主动屈伸肘关节。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Incline_Dumbbell_Flyes_-_With_A_Twist":{"sourceName":"Incline Dumbbell Flyes - With A Twist","name":"上斜哑铃旋转飞鸟","instructions":["每只手都握着一个哑铃 躺在一个固定在30度以内角的长椅上","把手举高一点 手肘稍微弯一下","现在旋转手腕,使手掌面对你。提示:小指应该放在对方旁边。这是你的起始位置。","当你呼吸的时候,开始慢慢地把手臂伸向一边,同时保持手臂的伸展,并旋转手腕直到手掌对着对方。提示:在运动结束时,手臂将放在你身边,手掌将面对天花板。","随着你开始呼气,把哑铃带回起步位置,倒转运动并旋转手势,使小指再次相邻。提示:记住运动只发生在肩膀关节和手腕上。在肘肘关节没有运动发生。","按建议次数重复。"],"instructionStatus":"complete"},"Incline_Dumbbell_Press":{"sourceName":"Incline Dumbbell Press","name":"上斜哑铃卧推","instructions":["仰卧上斜凳，双手各持一只哑铃，先放在大腿上，掌心相对。","借助大腿将哑铃依次抬起至肩宽位置。","转动手腕使掌心朝前，进入起始姿势。","全程控制哑铃，呼气并收缩胸肌向上推起。","顶端手臂伸直，保持一秒，再缓慢下放；下放时间可约为推起的两倍。","按计划规定的次数重复。","完成后，将哑铃安全放回大腿，再放到地面。"],"instructionStatus":"complete"},"Incline_Hammer_Curls":{"sourceName":"Incline Hammer Curls","name":"上斜锤式弯举","instructions":["将自己放在一个每只手都有一个哑铃的长凳上。你应当用你的双脚固定住他的背。你应当让哑铃在你的侧面挂直,用中立的手握住它们。这将是你的起步位置。","启动运动,在肘部伸展, 试图保持上臂固定。","继续到运动的顶端,暂停,然后慢慢回到起点。"],"instructionStatus":"complete"},"Incline_Inner_Biceps_Curl":{"sourceName":"Incline Inner Biceps Curl","name":"上斜内侧肱二头肌弯举","instructions":["每只手都握个哑铃 躺在长椅上","哑铃应该伸直了 手掌应该伸直了","当您将前臂向外伸展和向上伸展时, 请保持前臂与侧三角形一致 。 继续转动, 直至哑铃处于肩高和三角形的两侧 。 提示: 运动的结束应该类似于双倍比塞的摆放 。","在运动的顶端第二次收缩后,开始吸入,并使用用来提升重量的同一路径,慢慢地将重量降低到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Incline_Push-Up":{"sourceName":"Incline Push-Up","name":"上斜俯卧撑","instructions":["面对长凳或坚固的高台 双手放在长凳或平台的边缘 略大于肩膀宽度","右脚从长椅或台阶向后, 手臂和身体应直直。 手臂应直直直直, 胸部向下, 弯曲手臂, 使身体保持直立 。","把尸体推到手臂伸长为止 重复"],"instructionStatus":"complete"},"Incline_Push-Up_Close-Grip":{"sourceName":"Incline Push-Up Close-Grip","name":"上斜俯卧撑窄握距","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。","把手放在吧台上","双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"complete"},"Incline_Push-Up_Depth_Jump":{"sourceName":"Incline Push-Up Depth Jump","name":"上斜俯卧撑深度跳跃","instructions":["这个钻头需要一个12英寸高的盒子 和两个厚的垫子或有氧步骤","把台阶放在肩膀外,把脚放在盒子上, 让你处于一个伸直的俯卧撑位置, 你的手就在台阶内。 这将是你的起步位置。","首先弯曲在肘部下, 快速倒转位置, 将你的身体推离地面。 当你离开地面, 把手移到台阶上, 弯曲肘来吸收撞击 。","重复回到起点的动议"],"instructionStatus":"complete"},"Incline_Push-Up_Medium":{"sourceName":"Incline Push-Up Medium","name":"中距上斜俯卧撑","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。","把手放在吧台上 手放在肩膀宽度上","双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"complete"},"Incline_Push-Up_Reverse_Grip":{"sourceName":"Incline Push-Up Reverse Grip","name":"上斜俯卧撑反向握距","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。","把手放在吧台手掌上 手放在肩膀宽度上","双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"complete"},"Incline_Push-Up_Wide":{"sourceName":"Incline Push-Up Wide","name":"宽距上斜俯卧撑","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。","把手放在吧台上 双手宽于肩膀宽度","双臂要直直 手臂要与身体垂直,这是你的起点","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"complete"},"Intermediate_Groin_Stretch":{"sourceName":"Intermediate Groin Stretch","name":"中级腹股沟拉伸","instructions":["双腿伸展,背部躺着,用腰带、绳子或带子绕着一只脚,尽量把腿伸到另一边。这是你的起步位置。","轻轻地拉上腰带,在你的腹部和肌肉中制造紧张。 保持10到20秒, 在另一边重复。"],"instructionStatus":"complete"},"Intermediate_Hip_Flexor_and_Quad_Stretch":{"sourceName":"Intermediate Hip Flexor and Quad Stretch","name":"进阶髋屈肌及股四头肌拉伸","instructions":["趴在地上,用绳子、皮带或带子环绕一英尺","膝盖扭动,腿的臀部伸展,用两只手拉上腰带。你的膝盖和臀部应该从地板上下来,在臀部伸缩器和四肢上造成紧张。把伸展拉伸10至20秒,在另一腿上重复。"],"instructionStatus":"complete"},"Internal_Rotation_with_Band":{"sourceName":"Internal Rotation with Band","name":"内旋旋转弹力带","instructions":["乐团应该和你肘部一样高","用右手把乐团的末端拉紧, 并紧紧按住手肘。 我们建议你用手肘把垫子或泡沫卷放在原地, 使它固定在原地。","你的上臂就位 肘部应该伸展到90度","将手臂旋转成前部运动 保持肘部固定","继续尽你所能,暂停,然后回到起点。"],"instructionStatus":"complete"},"Inverted_Row":{"sourceName":"Inverted Row","name":"反向划船","instructions":["将条架放在腰部高度左右。您也可以使用铁匠机器。","用比肩部宽的绳子抓着吧台,然后将自己挂在吧台下面。你的身子应该直直,脚跟应该伸直,手臂应该伸长。这是你的起步位置。","开始是伸展肘部, 将你的胸部拉向吧台。 执行动作时, 将肩部刀片拉开 。","暂停在运动的顶端, 并返回自己 开始的位置。","按目标次数重复。"],"instructionStatus":"complete"},"Inverted_Row_with_Straps":{"sourceName":"Inverted Row with Straps","name":"吊带反向划船","instructions":["从架子或其他稳定物体上挂绳索或悬吊带。 切开尾部, 将自己置于绳子上挂起的静脉位置。 您的身体应该直直, 用双臂完全伸展在地上。 这将是你的起始位置 。","从伸展肘部开始 将胸口拉到你的手上 伸缩肩部的刀片","暂停在运动的顶端, 并返回自己 开始的位置。","按目标次数重复。"],"instructionStatus":"complete"},"Iron_Cross":{"sourceName":"Iron Cross","name":"十字架侧平举","instructions":[],"instructionStatus":"none"},"Iron_Crosses_stretch":{"sourceName":"Iron Crosses (stretch)","name":"十字架拉伸","instructions":["趴在地上 双臂伸到一边 手掌按在地上","开始用膝盖伸一伸 把腿伸过身体的背部 试图触摸它靠近对面的手","迅速将腿还原到起始位置, 并快速重复其他腿。 继续交替进行 10 - 20 次重复 。"],"instructionStatus":"complete"},"Isometric_Chest_Squeezes":{"sourceName":"Isometric Chest Squeezes","name":"等长胸肌夹紧","instructions":["当你们坐着或站着的时候,你们应当用90度的角弯腰,把手掌放在胸前。提示:手要张开,手要张起来,手指要朝前看。","将两只手按在胸前 慢慢拉紧 慢慢拉紧 保持正常呼吸","保持建议时长。","缓慢放松，回到起始状态。","休息到建议的时间和重复时间。"],"instructionStatus":"complete"},"Isometric_Neck_Exercise_-_Front_And_Back":{"sourceName":"Isometric Neck Exercise - Front And Back","name":"颈部前后等长抗阻","instructions":["头部和颈部处于中立位置(正常位置,头部向前直立),双手放在头部前侧。","轻轻地向前推, 当你把颈部肌肉收缩时, 却抵制头部的任何运动。 开始缓慢的紧张, 慢慢地增加。 当您执行收缩时保持正常的呼吸 。","保持建议时长。","缓慢放松，回到起始状态。","休息到推荐的时间 重复一遍 双手放在你的头背上"],"instructionStatus":"complete"},"Isometric_Neck_Exercise_-_Sides":{"sourceName":"Isometric Neck Exercise - Sides","name":"颈部侧向等长抗阻","instructions":["头部和颈部处于中立位置(正常位置,头部向前直立),左手放在头部左侧。","轻轻地向左推, 当你把左颈部的肌肉收缩起来, 但要抵抗头部的任何运动。 从缓慢的紧张状态开始, 慢慢地增加。 当您执行收缩时, 保持正常的呼吸 。","保持建议时长。","缓慢放松，回到起始状态。","休息到推荐的时间 并用右手重复 放在你的头右侧"],"instructionStatus":"complete"},"Isometric_Wipers":{"sourceName":"Isometric Wipers","name":"等长收缩雨刷式","instructions":["设置一个俯卧撑姿势, 支持手脚的重量, 同时保持身体的直。 你的手应该离肩部宽度不远。 这将是你的起点 。","开始将身体的重量尽可能移到一边 允许手肘在身体下移","通过伸展柔软的手臂 将自己推到另一边 来扭转运动","按目标次数重复。"],"instructionStatus":"complete"},"JM_Press":{"sourceName":"JM Press","name":"JM推举","instructions":["开始练习时, 要用紧握的板凳按住。 您将躺在平板上, 并用肘部保持臂长( 宽度) 的巴铃。 但是, 不要让手臂与躯干垂直, 请确保将栏杆设置在胸前的直线上方。 这将是你的起始位置 。","现在,从一个完全扩展的位置开始, 将条形降低为执行一个假的三角形扩展。 当您执行此动作时, 吸入。 当您到达了半条路点时, 让条形滚回大约一英寸, 将上臂移到腿上, 直到它们与躯体垂直。 提示 : 当您把上臂往前移动时, 请保持弯曲不变 。","当你呼气时,按回吧台 使用三叉戟来进行紧握板凳。","现在回到起点 重新开始","按建议次数重复。"],"instructionStatus":"complete"},"Jackknife_Sit-Up":{"sourceName":"Jackknife Sit-Up","name":"两头起仰卧起坐","instructions":["双臂伸到脑后,双腿伸展,这是你的起步位置。","双腿应伸展,从35至45度的角度从地板上抬起,双臂应伸展与你的腿平行。","吸气的时候,把胳膊和腿放回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Janda_Sit-Up":{"sourceName":"Janda Sit-Up","name":"扬达仰卧起坐","instructions":["将身体放在地板上的基本坐姿;膝盖向90度角,地板上平坦,手臂穿过胸口或两侧。这是你的起步位置。","紧紧地拉紧你的臀部和大腿,用空气填充你的肺部,缓慢地(三到六秒)升起,慢慢地呼气。提示:必须拉紧臀部和臀部,因为这将使得臀部弹性体在所谓的相互抑制的过程中失去活动能力,这基本上意味着对肌肉与合同人的反向肌肉会放松。","当你吸气时 慢慢地回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Jefferson_Squats":{"sourceName":"Jefferson Squats","name":"杰斐逊深蹲","instructions":["把巴铃放在地上","站在条形中间,明智。","弯曲膝盖,弯曲背,用右手抓住吧台前。你的手掌要靠左。","用左手将吧台的后方绑住。你的手掌应保持中性。提示 : 确保你的握紧甚至放在吧台上。你的躯体应放在吧台中间,你的躯体和右手(在前面)之间的距离应与你的手和左手(在你的背上)的距离相同。","脚应该分开肩膀 脚趾应该有点尖","弯下膝盖蹲下, 保持背部直直直到你的上大腿与地板平行。 提示 : 将你的背尽可能垂直地与地板和头抬起来。 还要记住不要让膝盖跨过脚趾 。 在运动的这一部分中吸入 。","现在用脚推车将自己推回到起步位置。 提示 : 将栏杆挂在手臂的长度上, 将肘部锁定在稍微弯下。 手臂只能作为钩子, 避免用它们举起。 用大腿举起, 而不是用胳膊举起 。"],"instructionStatus":"complete"},"Jerk_Balance":{"sourceName":"Jerk Balance","name":"挺举平衡","instructions":["这个钻头能帮助你学会在混球的时候 使自己保持低调 并纠正那些在运动中向后移动的人 开始从那个混蛋的位置开始 肩膀向前 躯体直立 脚部稍微分裂","像正常人一样发动运动 跪在膝盖上 保持你的躯干垂直 大力驾驶 使用动力而不是手臂来提升重量","把后脚放在原地,用它将你的身体推向一个完整的裂缝 当你在重量上打手枪的时候。"],"instructionStatus":"complete"},"Jerk_Dip_Squat":{"sourceName":"Jerk Dip Squat","name":"挺举臂屈伸深蹲","instructions":["这个运动强化了那个混蛋的下巴部分。 从那个混蛋的姿势开始, 肩膀向前伸展, 以创造架子, 并轻轻地接触喉咙。 脚应该直接在臀部下方, 双脚会变得舒适。","将躯体保持垂直, 滑动膝盖, 允许它们向前移动, 不将臀部移动到后方 。 滑动不应过份 。 将重量恢复到起始位置 , 通过大力驾驶 。"],"instructionStatus":"complete"},"Jogging_Treadmill":{"sourceName":"Jogging, Treadmill","name":"慢跑跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。","TreadMills提供方便、心血管上的好处,通常比在外面慢跑效果要小。 150磅的人在30分钟的时间里会燃烧近250卡路里慢跑,而运行的卡路里则超过450卡路里。 当你慢跑时保持正确的姿势,并且只在必要时握住手柄,比如,在卸载或检查心跳时。"],"instructionStatus":"complete"},"Keg_Load":{"sourceName":"Keg Load","name":"酒桶负重","instructions":["要装载桶,请将理想的号码与装载平台保持距离,通常为30至50英尺。","首先抓住第一个桶的近柄, 倾斜到它的侧面, 抓住桶底的对面边缘。 将桶抬到你的胸前 。","您可以放置桶越高, 您应该能够越快移动到平台上 。 降压通常不允许 。 请务必保持对桶的坚固控制 。 越快移动至平台上, 并装入它, 延伸到您的臀部、 膝盖和脚踝, 以尽可能高地得到它 。","返回起始位置获取下一个桶, 并重复到事件完成 。"],"instructionStatus":"complete"},"Kettlebell_Arnold_Press":{"sourceName":"Kettlebell Arnold Press","name":"壶铃阿诺德推举","instructions":["清洗肩膀上的一个水壶铃; 清理肩膀上的水壶铃, 伸展腿部和臀部, 将水壶铃举到肩膀上; 手掌应朝内面 。","直视前方,按下水壶门铃和顶部 旋转手腕,让手掌向前 站在运动的顶部","手掌正对着,把壶铃还给起步位置"],"instructionStatus":"complete"},"Kettlebell_Dead_Clean":{"sourceName":"Kettlebell Dead Clean","name":"壶铃硬拉翻举","instructions":["脚中间放个壶铃,要进入起步位置,往后推,直视前方","清理肩膀上的水壶铃。 将水壶铃从腿部和臀部伸展到肩膀上。 手腕应该随手旋转。","放下水壶铃 保持大腿的装饰 保持你的背部直直和屁股。"],"instructionStatus":"complete"},"Kettlebell_Figure_8":{"sourceName":"Kettlebell Figure 8","name":"壶铃绕腿8字","instructions":["在你的腿中间放一个壶铃, 并取一个比肩膀宽的宽度更宽的姿势。 弯腰, 推你的屁股出来, 保持你的背部平坦 。","拿起一个壶铃,在两腿之间传给另一只手。接头的手应该从两腿后面伸过来。你来回重复几遍。"],"instructionStatus":"complete"},"Kettlebell_Halo":{"sourceName":"Kettlebell Halo","name":"壶铃绕头环绕","instructions":["举起手来, 抬起脚来, 扭断臀部。 举起一个壶铃, 倒在角上, 敲响手铃, 紧贴胸膛。 抱紧腹部, 挤压臀部, 使肋骨保持低落。 这是你的起步位置 。","把手肘紧贴头部 把水壶铃从耳朵上移开 绕过头部","继续绕过相反的耳朵 回到你胸前的起始位置 让铃声一直贴近你的身体","在一个方向完成指定的圆圈数,然后在相反的方向重复同一个数字。","慢慢移动,头部、臀部和背部保持平稳。如果你的后方拱门或钟声离头很远,请使用较轻的重量。"],"instructionStatus":"complete"},"Kettlebell_Halo_With_Overhead_Extension":{"sourceName":"Kettlebell Halo with Overhead Extension","name":"壶铃绕头接过顶臂屈伸","instructions":["举起手来, 抬起脚来, 扭断臀部。 举起一个壶铃, 倒在角上, 敲响手铃, 紧贴胸膛。 抱紧腹部, 挤压臀部, 使肋骨保持低落。 这是你的起步位置 。","把手肘紧贴头部,把水壶铃从耳朵上移开,直到它坐在头后面。","从这个位置 伸展肘部 将水壶按在上方 直到你的手臂直直, 保持你的上臂与你的头。","把手肘弯曲,把水壶铃 降低到头部后方的悬停位置,在控制之下","继续绕过相反的耳朵 回到胸前的起点 完成一次重复","选择每个重复的圆的方向。 头部、 臀部和后部保持原样; 如果您的后方拱门或者您不能在不靠后的情况下到达顶部位置, 请使用较轻的重量或执行光环和扩展作为单独练习 。"],"instructionStatus":"complete"},"Kettlebell_Hang_Clean":{"sourceName":"Kettlebell Hang Clean","name":"壶铃悬垂翻举","instructions":["脚中间放个壶铃,要进入起步位置,往后推,直视前方","干净的壶铃放在肩膀上。 将壶铃伸展到腿部和臀部, 将壶钟伸到肩膀上, 手腕应该随手旋转。","将水铃降低到两腿之间的绞刑位置, 并同时将大腿装上。 请随时保持头部高高举 。"],"instructionStatus":"complete"},"Kettlebell_One-Legged_Deadlift":{"sourceName":"Kettlebell One-Legged Deadlift","name":"单腿壶铃硬拉","instructions":["一只手握着一个水壶铃 站在一条腿上,一边拿着水壶铃","膝盖稍稍弯曲 弯下臀部 伸展你的自由腿 保持平衡","继续降低水壶铃 直到你与地面平行 然后回到正方位"],"instructionStatus":"complete"},"Kettlebell_Overhead_Triceps_Extension":{"sourceName":"Kettlebell Overhead Triceps Extension","name":"壶铃过顶肱三头肌伸展","instructions":["双手握着一个小叮当,按住它,直到你的手臂伸展,铃头挂在你的手后面。","抱紧你的腹部,保持你的上臂垂直 靠近你的头部,这是你的起点","弯曲在肘部 放下头部后面的壶铃 走到你肩膀运动所允许的地方 手肘不向外燃烧","伸展你的肘部 按住水壶铃 回到起步位置 保持你的上臂保持完整","保持你的肋骨低下来 并避免拉低你的下背 当你扩展。"],"instructionStatus":"complete"},"Kettlebell_Pass_Between_The_Legs":{"sourceName":"Kettlebell Pass Between The Legs","name":"壶铃胯下传递","instructions":["在你的两腿之间放一个壶铃 并采取一个舒适的姿势。","拿起一个壶铃 把它传给你的另一只手 在你的双腿之间, 以\\"W\\"的风格。"],"instructionStatus":"complete"},"Kettlebell_Pirate_Ships":{"sourceName":"Kettlebell Pirate Ships","name":"壶铃海盗式船式","instructions":["举起手来,两只手握着一个壶铃。允许它挂在腰部,手臂伸展。这是你的起点。","启动运动, 转向一边, 将水壶铃摇动到头部高度 。 在运动的顶部稍稍暂停 。","允许铃声在旋转到对面时落下, 再一次抬起壶铃, 抬高头部。","重复想要的重复次数 。"],"instructionStatus":"complete"},"Kettlebell_Pistol_Squat":{"sourceName":"Kettlebell Pistol Squat","name":"壶铃手枪式深蹲","instructions":["用两只手拿起一个壶铃,按住喇叭,把一腿从地板上拉下来,然后蹲在另一边。","跪下,抬起膝盖 坐在臀部后座,把水壶门锁在你面前","保持下方位置一秒钟,然后倒转运动, 开车穿过脚跟,保持你的头和胸部。","再低头重复一遍"],"instructionStatus":"complete"},"Kettlebell_Seated_Press":{"sourceName":"Kettlebell Seated Press","name":"壶铃坐姿推举","instructions":["坐在地上 舒舒服服地张开腿","肩膀上干净一个水壶铃","按下水壶门铃,直到它被锁住,回到起点"],"instructionStatus":"complete"},"Kettlebell_Seesaw_Press":{"sourceName":"Kettlebell Seesaw Press","name":"壶铃跷跷板式推举","instructions":["清理两根水壶铃 你的肩膀","按一个水壶铃","调低水壶铃头,立即按下另一个水壶铃头,确保双方代表人数相同。"],"instructionStatus":"complete"},"Kettlebell_Sumo_High_Pull":{"sourceName":"Kettlebell Sumo High Pull","name":"壶铃相扑高拉","instructions":["将 壶铃 放在 地上 、 放在 你 的 脚上 、 把 脚 放在 宽阔 的 位置 、 用 两只手 抓住 壶铃. 尽可能 将 臀部 放在 后面 、 用 膝盖 弯曲. 保持 胸口 、 抬头 . 这将是你的 起步位置 。","开始是伸展臀部和膝盖,同时拉起水壶,抬起肘部,回到起步位置。"],"instructionStatus":"complete"},"Kettlebell_Thruster":{"sourceName":"Kettlebell Thruster","name":"壶铃推蹲","instructions":["清理肩膀上的两个水壶铃。 将水壶铃从腿部和臀部伸展到肩膀上, 把水壶铃拉向肩膀上。 旋转手腕。 这将是你的起始位置 。","开始蹲下, 调整臀部和膝盖, 降低腿部之间的臀部。 保持直立, 一直往后退, 尽可能低调 。","在下面,倒向方向蹲下,伸展膝盖和臀部,穿过高跟鞋。随着你这样做,将双臂伸直,用从蹲地的动力将重量推向上方,从而按下两端的叮当。","当你开始下一次重复, 将重量返回到肩膀上。"],"instructionStatus":"complete"},"Kettlebell_Turkish_Get-Up_Lunge_style":{"sourceName":"Kettlebell Turkish Get-Up (Lunge style)","name":"壶铃土耳其起立（弓步式）","instructions":["趴在地上,按一个水壶,把肘伸到顶部。","随时将水壶锁住, 将水壶放在对面, 并使用您的非工作手臂来帮助您驾驶到肺部位置。 使用您的自由手, 将自己推到座位上, 然后升到膝盖上 。","抬起头来 慢慢站起来 将动作反转到开始位置"],"instructionStatus":"complete"},"Kettlebell_Turkish_Get-Up_Squat_style":{"sourceName":"Kettlebell Turkish Get-Up (Squat style)","name":"壶铃土耳其起立（深蹲式）","instructions":["趴在地上,按一个水壶,把肘伸到顶部。","随时把水壶门锁住 将水壶关在对面 用你那不起作用的手臂 帮助你往前开","使用你的自由手, 将自己推到一个座位上, 然后向你的脚前进。 当向上看水壶时, 慢慢地站起来。 将运动反转到起始位置并重复 。"],"instructionStatus":"complete"},"Kettlebell_Windmill":{"sourceName":"Kettlebell Windmill","name":"壶铃风车式","instructions":["将 壶铃 放在 你 主脚 前 、 清洁 、 用相反 的 手臂 压住 。 在 把 壶铃 拉 在 肩膀 上 、 用 腿 、 臀 、 伸展 腿 和 屁股 、 清理 肩 上 的 锅铃 。 手 向 手 旋转 、 使 掌 面 向 前 。 按 在 上 上 , 伸 肘 。","一直把小叮当锁住, 将你的屁股推到小叮当上。 将你的脚从手臂的45度角度从小叮当拉开。 将臀部向一边拉开, 将屁股伸开, 慢慢地斜到用手触摸地板上。 保持你对头部一直握着的小叮当的眼睛 。","到达地面后暂停一秒钟, 并让运动返回到起点。"],"instructionStatus":"complete"},"Kipping_Muscle_Up":{"sourceName":"Kipping Muscle Up","name":"摆动借力肌肉上","instructions":["用假手柄把戒指绑起来 手掌的底部放在戒指上面","从一个运动开始 你的腿稍微向后摇动。","将双腿往前推, 将下巴和胸部往后拉, 将双臂拉上。 当您到达拉上来的顶部位置时, 将戒指拉到肩膀上, 使您的肘部能直接回到你身后 。 这样您就可以进入正确的位置, 继续运动的底部 。","保持控制与稳定 伸展到肘部完成运动","降身时要小心"],"instructionStatus":"complete"},"Knee_Across_The_Body":{"sourceName":"Knee Across The Body","name":"膝盖横跨身体拉伸","instructions":["右腿直躺在地上,左腿弯曲,用右手把膝盖压在地上。","将左臂舒服地放在你身旁, 将头转向左侧。 想象一下你的尾骨被绑有重量。 让你的尾骨倒在地上, 当胸口朝相反方向伸展时, 左后角 。 切换两边 。"],"instructionStatus":"complete"},"Knee_Circles":{"sourceName":"Knee Circles","name":"膝绕环","instructions":["双腿站在一起 双手靠腰","现在,你的膝盖移动 在圆形运动 当你正常呼吸。","按建议次数重复。"],"instructionStatus":"complete"},"Knee_Hip_Raise_On_Parallel_Bars":{"sourceName":"Knee/Hip Raise On Parallel Bars","name":"双杠屈膝抬髋","instructions":["将身体放在垂直腿上,抬起长凳,使你的前臂放在躯体旁边的垫子上,握住把手。你的手臂将弯曲在90度角。","躯体应该直直的,背部按在机器垫上,腿伸向地板。这是你的起点。","现在,当你呼吸的时候, 抬起腿来, 保持腿的伸展。 继续这种运动, 直到你的腿大致与地板平行, 然后将收缩保持一秒钟 。 提示 : 不要在练习时使用任何动力或挥动 。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Knee_Tuck_Jump":{"sourceName":"Knee Tuck Jump","name":"膝收膝跳跃","instructions":["开始一个舒适的姿势, 膝盖稍微弯曲。 把手放在前面, 手伸出来, 手举起来, 手指放在胸高处。 这将是你的起步位置 。","快速下到四分之一蹲下 立即向上爆炸 膝盖朝胸口冲去 试图触摸手掌","跳得越高越好 膝盖越高 腿越长越好 膝盖越好 就能承受冲击"],"instructionStatus":"complete"},"Kneeling_Arm_Drill":{"sourceName":"Kneeling Arm Drill","name":"跪姿手臂训练","instructions":["这个钻头可以提高手臂在跑动期间的效率。 开始跪下, 左脚在前面, 右膝下跪。 施压通过前脚跟, 保持你的臀部和骨的激活 。","开始用长长的挡住手臂, 像摇摆一样的钟摆。 关闭手臂的角度, 与手臂的挡住, 就像你慢跑时一样, 前进到一个跑步, 并最终一个短跑。","一旦你的手通过臀部, 加速它们前进 在冲刺运动中 尽快移动它们。","换下膝盖重复"],"instructionStatus":"complete"},"Kneeling_Cable_Crunch_With_Alternating_Oblique_Twists":{"sourceName":"Kneeling Cable Crunch With Alternating Oblique Twists","name":"跪姿绳索卷腹交替转体","instructions":["连接绳索和高滑轮电缆 并放在地板上 在前面。","用双手抓住绳子 离塔后两英尺左右跪下","把绳子放在你的头后面 用你的手放在你的耳朵上","把手放在同一个地方 包住腹部 紧紧地拉绳子 直到手肘达到膝盖","暂时停在底部 慢慢地 控制地站起来 直到你到达起始位置","重复同样的向下移动,直到你下半身, 那时你会开始旋转你的肘部 向相反的膝盖。","再一次,在底部短暂暂停,以缓慢和有节制的方式上升,直到你到达起始位置。","重复以前一样的动作, 但要将另一肘 转到相反的膝盖。","继续这一系列的动作失败 。"],"instructionStatus":"complete"},"Kneeling_Cable_Triceps_Extension":{"sourceName":"Kneeling Cable Triceps Extension","name":"跪姿绳索肱三头肌伸展","instructions":["把长椅放在高档滑轮机前","手伸直,手伸直,手伸直 手伸直,手伸直","离机器远一点 跪下","把头和上臂放在凳子上,手肘应该弯弯,前臂指向高滑轮,这是你的起点。","将上臂紧贴头部时 肘部关紧, 按住吧台的半圆形运动, 直到肘部被锁, 手臂与地板平行。 将三角形绑紧, 保持这个位置一秒钟。 当您执行这个动作时, 呼气 。","吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Kneeling_Forearm_Stretch":{"sourceName":"Kneeling Forearm Stretch","name":"跪姿前臂拉伸","instructions":["首先跪在垫子上 手掌平坦 手指朝膝盖指着","慢慢靠后,把手掌放在地板上,直到你感觉到手腕和前臂有伸展。"],"instructionStatus":"complete"},"Kneeling_High_Pulley_Row":{"sourceName":"Kneeling High Pulley Row","name":"跪姿高位滑轮划船","instructions":["使用在头顶的滑轮选择适当的重量。 将绳子绑在绳索上, 跪在两英尺外, 用双臂伸展, 将绳索握在前面。 这将是你的起点 。","通过伸展肘部 完全收回肩膀 将绳索拉向上胸前 伸伸手","短暂的暂停后 慢慢回到起点"],"instructionStatus":"complete"},"Kneeling_Hip_Flexor":{"sourceName":"Kneeling Hip Flexor","name":"跪姿髋部屈肌","instructions":["跪在垫子上 把右膝盖抬起来 这样你的脚的底部就在地板上 伸展你的左腿","将体重向前移,直到你的臀部有伸展。 保持15秒, 然后重复到另一侧 。"],"instructionStatus":"complete"},"Kneeling_Jump_Squat":{"sourceName":"Kneeling Jump Squat","name":"跪姿跳跃深蹲","instructions":["开始跪在地上, 开始用一个巴铃在肩膀的背上拉开, 或者你可以用你的体重来做这个练习。 这可以在一个电源架里做, 使松开的更容易。","屁股坐好,直到你的臀部 触摸你的脚, 保持你的头和胸部。","用你的臀部爆炸 产生足够的能量 使你的脚平地降落","继续蹲着 穿过你的高跟鞋 伸展膝盖 站立"],"instructionStatus":"complete"},"Kneeling_Single-Arm_High_Pulley_Row":{"sourceName":"Kneeling Single-Arm High Pulley Row","name":"跪姿单臂高位绳索划船","instructions":["将一个把手绑在高滑轮上,并选择你的重量。","跪在有线塔前 一只手伸伸伸的绳索","从手掌朝前看,通过伸缩手肘,把重量拉低到躯干上,并拉开肩部刀片。随着你这样做,旋转手腕,以便在运动结束时,你的手掌正对着你。","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"Kneeling_Squat":{"sourceName":"Kneeling Squat","name":"跪姿深蹲","instructions":["将 栏杆 设为 电源 架 的 适当 高度 。 跪在 栏杆后面 、 把 垫子 放下 、 可能 有益 。 滑到 棍子 下 、 伸展到 肩膀 的 后背 。 您的 肩刀 应该 收回 、 棍子 要 紧 放在 背上 。 卸下 重量 。","用你的头向前看, 坐在你的屁股后面 直到你摸你的小腿。","倒转动作,把躯体恢复到正方位"],"instructionStatus":"complete"},"Landmine_180s":{"sourceName":"Landmine 180's","name":"地雷管180度","instructions":["将条杆置入地雷或固定在拐角处。 将条杆加到适当的重量 。","将栏杆从地板上抬高,双手伸展到肩膀高度。请保持宽阔的姿势。这将是你的起点。","执行动作时要旋转后备箱和臀部, 将重量一直摇到一边。 在整个练习中保持手臂的伸展 。","倒转运动 将重量推向对面","继续交替移动,直到组合完成。"],"instructionStatus":"complete"},"Landmine_Linear_Jammer":{"sourceName":"Landmine Linear Jammer","name":"地雷管直线推举","instructions":["将栏杆放置在地雷中, 或在缺少栏杆的情况下, 将栏杆固定在角落中 。 将栏杆加载到适当的重量, 并将控柄附加在栏杆上 。","把手放在肩膀上 开始位置","在运动的姿势,蹲下 通过伸展你的臀部, 将你的臀部背部, 保持你的手臂灵活。","扭转运动,将臀部、膝盖和脚踝大力伸展,同时将肘部伸直。 这一运动应该爆炸性地进行,从蹲下尽可能地全面伸展。","回到起始位置。"],"instructionStatus":"complete"},"Lateral_Bound":{"sourceName":"Lateral Bound","name":"侧向跨跳","instructions":["假设在距离航向90度处的半个蹲位,这是你的起点","让你的铅腿 做一个反向运动 向内,当你将你的体重 转向外腿。","立即推开并伸展, 试图尽可能的绑到侧面。","着陆后,立即朝相反方向出发 回到你原来的起步位置","继续来回重复几次"],"instructionStatus":"complete"},"Lateral_Box_Jump":{"sourceName":"Lateral Box Jump","name":"侧箱跳","instructions":["设置一个舒适的立体位置, 并放置一个短盒子在你旁边。 这将是你的起始位置 。","快速跳入四分之一蹲地 开始伸展反射 并立即向上跳到侧面","把膝盖抬高 保证你的脚在盒子上有良好的清晰度","陆地在盒子的中心, 用你的腿来吸收撞击。","仔细跳到盒子的另一边 继续前后重复"],"instructionStatus":"complete"},"Lateral_Cone_Hops":{"sourceName":"Lateral Cone Hops","name":"侧向锥桶跳","instructions":["将若干锥体放在几英尺的距离内。","站在圆锥的尽头, 向90度方向前进。这是你的起点。","开始跳跃,用膝盖跳动 开始伸展反射, 并立即倒转方向 推下地面, 跳上和侧向 过锥体。","用你的腿来吸收撞击 在着陆时, 反弹到下一个跳跃, 继续到锥形的下一排。"],"instructionStatus":"complete"},"Lateral_Raise_-_With_Bands":{"sourceName":"Lateral Raise - With Bands","name":"侧平举使用弹力带","instructions":["首先, 站在一个练习带上, 使紧张状态从手臂开始。 用略低于肩部宽度的伸伸手柄来拉开把手柄。 把手柄应该放在大腿的两侧。 您的手臂应该伸展, 手肘要稍微弯曲, 背要直。 这将是你的起始位置 。","使用侧肩将把手举到两侧, 当您呼气时 。 继续举起把手, 直至它们略高于平行 。 提示 : 当您举起把手时, 稍微倾斜手, 仿佛您在倒水时, 并保持手臂的伸展 。 另外, 请保持躯体静态, 在运动的顶端暂停一秒钟 。","把手慢慢往下移到起始位置。 当您执行这部分动作时, 吸气 。","按建议次数重复。"],"instructionStatus":"complete"},"Latissimus_Dorsi-SMR":{"sourceName":"Latissimus Dorsi-SMR","name":"背阔肌背部自我肌筋膜放松","instructions":["躺在地板上,把泡沫卷放在背部,放在手臂坑后面,这是你的起点。","保持侧臂被伸展到后面, 并保持你侧面, 当您将重量移到你的顶部时, 保持您的上身远离地面 。 请保持10 - 30 秒, 并切换侧面 。"],"instructionStatus":"complete"},"Leg-Over_Floor_Press":{"sourceName":"Leg-Over Floor Press","name":"跨腿地板卧推","instructions":["躺在地上,胸口有一只小叮当,握在手柄上。在不起作用的侧面,伸展腿在工作边。你的自由手臂可以伸展到你的侧面以获得支持。","按下水壶 锁定位置","将重量降低到肘部触碰地面, 将壶铃保持在肘部上方。 重复想要的重复次数 。"],"instructionStatus":"complete"},"Leg-Up_Hamstring_Stretch":{"sourceName":"Leg-Up Hamstring Stretch","name":"抬腿腘绳肌拉伸","instructions":["趴在地上 弯下膝盖 把脚放在地上 稳定你的脊椎","将另一条腿伸到空中。 如果你很紧, 你就不能伸直它。 没关系。 抬起的脚的底部要面对天花板( 或尽可能靠近它) 。","慢慢地把腿拉直 然后把腿拉向鼻子"],"instructionStatus":"complete"},"Leg_Extensions":{"sourceName":"Leg Extensions","name":"坐姿腿屈伸","instructions":["选择合适重量，坐上腿屈伸器械，双手握侧把手，双脚朝前，小腿置于滚垫下方。调整滚垫至踝关节上方，并根据器械设置和个人舒适度调整起始屈膝角度，原动作建议约90°。","呼气，收缩股四头肌伸展膝关节，保持躯干贴稳座椅，顶端收缩一秒。","吸气，缓慢下放至起始角度，控制配重，不要超过设定的活动范围。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Leg_Lift":{"sourceName":"Leg Lift","name":"腿部抬起","instructions":["在肩膀宽度左右双脚直起时 抓住坚固的表面,如蹲下架的两侧或椅子的顶部 来支撑自己并保持平衡","无论有没有脚踝的重量, 举起一只腿在你身后, 仿佛在做腿的弯曲, 但站起来, 保持另一条腿的直。 当你们做这个动作的时候, 呼气。","慢慢地把腿抬回地上","按建议次数重复。","用相反的腿重复移动"],"instructionStatus":"complete"},"Leg_Press":{"sourceName":"Leg Press","name":"器械腿举","instructions":["坐上腿举器械，双脚踩在前方踏板上，站距约与肩同宽；可按训练目标调整脚距。","解除安全锁，向上推起踏板，双腿接近伸直但不要锁死膝关节，作为起始姿势。","吸气，缓慢下放踏板，按原动作建议屈膝至约90°，保持骨盆与背部稳定贴靠。","呼气，双脚稳固蹬踏板，以股四头肌发力回到起始姿势。","按规定次数重复，结束后确认安全锁完全锁定，再离开器械。"],"instructionStatus":"complete"},"Leg_Pull-In":{"sourceName":"Leg Pull-In","name":"收腿卷腹","instructions":["躺到锻炼的垫子上,双腿伸展,手朝下,或手朝下;或手朝上,或臀部下。提示:我的喜好是用手朝我旁边。这是你的起步位置。","弯下膝盖, 将大腿拉入中部, 呼吸的时候。 继续运动, 直至膝盖在胸前。 执行运动时, 将腹部固定在顶部, 并保持一秒钟 。 提示 : 当您执行运动时 , 下腿( 弯曲) 总是要与地板平行 。","吸气时回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Leverage_Chest_Press":{"sourceName":"Leverage Chest Press","name":"杠杆式器械胸推","instructions":["装入合适重量，按身高调整座椅，使起始位置的把手位于胸肌中部或下部附近。","挺胸抬头，肩胛骨向后收紧，进入起始姿势。","伸展肘关节，将把手向前推出。","顶端短暂停顿后缓慢回到接近起始的位置，整组训练期间保持肌肉张力，避免配重完全归位。"],"instructionStatus":"complete"},"Leverage_Deadlift":{"sourceName":"Leverage Deadlift","name":"杠杆式硬拉","instructions":["将插针加到适当的重量上。 将自己放在把手中间。 以舒适的握手拉住底部的把手, 然后在呼吸时降低臀部。 向前看, 保持胸前。 这将是你的起始位置 。","将重量恢复到起点"],"instructionStatus":"complete"},"Leverage_Decline_Chest_Press":{"sourceName":"Leverage Decline Chest Press","name":"杠杆式下斜胸推","instructions":["将适当的重量加到针上, 并调整座位以适应您的高度。 运动开始时, 把手应该靠近胸腔底部。 您的胸部和头部应该抬起来, 肩部的刀片应该收回。 这将是你的起始位置 。","伸展肘关节，将把手向前推出。","在顶端短暂停顿后，将重量缓慢放回接近起始位置，保持肌肉张力；整组完成前不要让配重完全归位。"],"instructionStatus":"complete"},"Leverage_High_Row":{"sourceName":"Leverage High Row","name":"杠杆式高位划船","instructions":["将适当的重量加到针上, 并调整座位高度, 以便您能够到达您上面的把手。 调整膝盖垫来帮助您保持低调 。 用直截了当的手柄拉住。 这将是你的起始位置 。","把手伸向你的躯干 伸展肘部时把肩部刀拿开","暂停在运动的底部, 然后慢慢地把把手 返回到起始位置。","对于多次重复, 避免将重量完全返回到站点上 以保持肌肉的紧张状态。"],"instructionStatus":"complete"},"Leverage_Incline_Chest_Press":{"sourceName":"Leverage Incline Chest Press","name":"杠杆式上斜胸推","instructions":["将适当的重量加到针上, 并调整座位以适应您的高度。 手柄应该在运动开始时靠近胸前部。 您的胸前和头部应该抬起, 肩部的刀片应该收回。 这将是你的起始位置 。","伸展肘关节，将把手向前推出。","在顶端短暂停顿后，将重量缓慢放回接近起始位置，保持肌肉张力；整组完成前不要让配重完全归位。"],"instructionStatus":"complete"},"Leverage_Iso_Row":{"sourceName":"Leverage Iso Row","name":"杠杆式单侧划船","instructions":["将适当的重量加到针上, 并调整座位高度, 使把手处于胸前水平 。 用中性或预设的抓握来拉住把手 。 这将是你的起始位置 。","把手伸向你的躯干 伸展肘部时把肩部刀拿开","暂停在运动的底部, 然后慢慢地将把手返回到起始位置。 对于多次重复, 避免将重量完全返回到站点, 以保持肌肉的紧张状态 。"],"instructionStatus":"complete"},"Leverage_Shoulder_Press":{"sourceName":"Leverage Shoulder Press","name":"杠杆式肩推","instructions":["将适当的重量加到针上, 并调整座位以适应您的高度。 运动开始时, 把手应该靠近肩膀的顶部 。 您的胸部和头部应该举起来, 手柄应该握紧。 这将是你的起步位置 。","把把手往上拉 伸过肘部","在顶部短暂暂停后, 将重量返回到刚开始的位置上, 保持肌肉的紧张度, 而不是将重量返回站点, 直到组合完成 。"],"instructionStatus":"complete"},"Leverage_Shrug":{"sourceName":"Leverage Shrug","name":"杠杆式耸肩","instructions":["将针加到适当的重量。 将自己放在把手之间 。","用舒舒服服的握住顶部的手柄,然后在呼吸时降低臀部。用你的头向前看,保持胸前。","抬起脚跟穿过地板, 伸展你的臀部和膝盖, 保持手臂直直, 肩膀往后飞。 这将是你的起点 。","肩膀按在耳朵上 直直地上下移动 抬起重量","暂停在运动的顶部, 然后将重量返回到起始位置。"],"instructionStatus":"complete"},"Linear_3-Part_Start_Technique":{"sourceName":"Linear 3-Part Start Technique","name":"直线三阶段起跑技术","instructions":["此钻头有助于您尽快从死站加速到短跑。 它有助于使用一条线来开始。 开始从两英尺处开始。 将左脚与脚趾放在右脚踝旁边。 将右脚4-6英寸放在左后方 。","把右手放在绳子上 鼻子靠近左膝盖","弯下腰,头部低于臀部 体重加在左腿上,这是你的起步位置","左手举起来 与地面平行 指着你身后 准备就绪就爆炸"],"instructionStatus":"complete"},"Linear_Acceleration_Wall_Drill":{"sourceName":"Linear Acceleration Wall Drill","name":"靠墙直线加速训练","instructions":["在45度左右靠墙倾斜 你的脚应该合在一起 臀部收缩","从右膝盖快速抬起开始, 缓冲,然后把它直接推到地上。","转动腿,抬起相反的膝盖, 然后直接攻击地面。","重复一遍你的右腿, 一旦右脚击中他们 迅速地敲出来, 交替左转 和右转尽可能快。"],"instructionStatus":"complete"},"Linear_Depth_Jump":{"sourceName":"Linear Depth Jump","name":"直线深度跳","instructions":["你们需要两箱或几英尺外的长凳。首先,你们要站在一个盒子上,对着另一个平台。","为了启动运动, 轻轻地从你的平台上掉到地上, 使膝盖和臀部能灵活。","通过爆炸来扭转运动 穿过臀部 膝盖和脚踝 跳到另一个平台上","轻轻的陆地 将撞击力从腿上推开"],"instructionStatus":"complete"},"Log_Lift":{"sourceName":"Log Lift","name":"原木举","instructions":["开始站在前面的木头。 切开手柄, 开始清理木头。 当你弯下腰开始清理的时候, 尽量把木头抬高, 把它拉进你的胸口。 伸开臀部和膝盖, 把它抬高到干净的地方 。","将头往后推, 并在胸前设置一个架子来休息日志 。 开始按下拉, 稍微从膝盖上滑动, 并颠倒运动 。 这按下按下拉动动, 以垂直移动 。 继续通过肘部延伸按住头顶的日志。 在形式上没有严格的规则, 所以使用你最有效的技术 。 当日志按住时, 确保您按住头部, 向前看 。","重复尽可能多的次。 试图控制原木的下降, 当它返回到地面时 。"],"instructionStatus":"complete"},"London_Bridges":{"sourceName":"London Bridges","name":"伦敦桥式","instructions":["将攀爬绳子绑在高梁或十字架上。 在它下方, 确保铁匠机棒被锁在安全处, 无法移动 。 或者, 也可以使用安全箱 。","站在吧台上,用绳子来平衡自己 这就是你的起点","保持身体直直, 向后倾斜, 慢慢地用绳子把绳子交出来 。 继续直到你与地面垂直 。","保持你的身体直, 倒转运动, 交回 向起步位置。"],"instructionStatus":"complete"},"Looking_At_Ceiling":{"sourceName":"Looking At Ceiling","name":"仰卧抬头看天花板","instructions":["跪在地上 双手紧紧地紧紧地紧握着脚跟","抬起你的臀部 向上和向前,同时把你的头 仰望在天花板上, 给一个拱门在你的背上。"],"instructionStatus":"complete"},"Low_Cable_Crossover":{"sourceName":"Low Cable Crossover","name":"低位绳索夹胸","instructions":["要移动到起始位置, 将滑轮放在低位, 选择要使用的阻力, 并掌握在每只手的把手 。","向前走,使滑轮变得紧张。你的手掌应该朝前看,手放在腰下,手伸直。这是你的起步位置。","手 向上 、 向上 、 向上 、 手 在 胸前 、 手 向上 、 手 向上 、 手 向上 、 手 要 站 在 胸前","短暂暂停后 把你的手臂还原到起点"],"instructionStatus":"complete"},"Low_Cable_Triceps_Extension":{"sourceName":"Low Cable Triceps Extension","name":"低位绳索肱三头肌伸展","instructions":["选择想要的重量,然后在坐着的、有绳子的列机器的凳子上躺下。你的头应该指向附件。","抓住绳子的外边 手掌对着对方","将肘部放在90度角的弯曲处, 上臂与身体垂直( 90度角) 。 提示 : 请保持肘部, 并确保上臂指向天花板, 而前臂指向头顶上的滑轮 。 这将是你的起始位置 。","呼吸时, 伸展你的下臂, 直至它们直直和垂直。 上臂和肘部在整个运动中保持静止。 只有前臂可以移动。 将三角形紧紧地连接一秒钟 。","当你慢慢呼吸时 回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Low_Pulley_Row_To_Neck":{"sourceName":"Low Pulley Row To Neck","name":"低位绳索划船至颈部","instructions":["坐在有绳索的低滑轮机上","用手伸手抓住绳子的尽头, 坐在背上, 膝盖稍微弯下。 提示: 背部几乎完全垂直, 手臂完全伸展到前面。 这将是你的起始位置 。","保持躯干固定, 抬起肘部, 开始弯曲绳子, 一边拉绳子向颈部, 一边呼气。 在整个动作中, 你上臂应该与地板平行。 提示 : 继续这个动作, 直到你的手几乎紧贴耳朵( 前臂不会与地面平行, 因为它们会向上一点 ) , 并且你的肘部离你两边远 。","在合同位置停留一秒钟左右后, 当您吸入时, 慢慢回到起始位置 。 提示 : 再一次, 在运动的任何部分, 身体都不应该移动 。","按建议次数重复。"],"instructionStatus":"complete"},"Lower_Back-SMR":{"sourceName":"Lower Back-SMR","name":"下部背部自我肌筋膜放松","instructions":["坐在座位上,把泡沫卷放在你的背下, 将手臂交叉到前面, 抬起肩膀, 这将是你的起点。","将臀部从地板上抬起, 向后倾斜, 将体重保持低的背部。 现在将体重稍微移到一边, 将脊椎和肌肉的重量移到另一边。 翻过去, 保持10- 30 秒的紧张点。 重复另一边 。"],"instructionStatus":"complete"},"Lower_Back_Curl":{"sourceName":"Lower Back Curl","name":"下部背部弯举","instructions":["把手伸到一边 躺在肚子上 这是你的起步位置","使用你的下部肌肉, 伸展你的脊椎, 把胸从地上抬起来。 不要用手臂把自己推上去。 在运动中保持头部。 重复 10-20 重复 。"],"instructionStatus":"complete"},"Lunge_Pass_Through":{"sourceName":"Lunge Pass Through","name":"弓步穿越","instructions":["站在你的躯壳上 右手握着壶铃,这是你的起点","左脚向前走,低着上身,抬起臀部和膝盖,把躯干抬直。低着膝盖,直到它接近地面。","将你前腿下的叮当 传到你的对手","穿过脚跟,回到起点","重复建议重复次数的移动, 交替双腿 。"],"instructionStatus":"complete"},"Lunge_Sprint":{"sourceName":"Lunge Sprint","name":"弓步蹲冲刺跑","instructions":["将史密斯机器中的酒吧调整到适当的高度。 将自己放在酒吧下面, 将它拉到肩膀的后面。 松开棍子, 然后将你的脚分开, 向前移动一英尺, 向后移动一英尺。 这将是你的起点 。","膝盖膝盖低到地上 膝盖伸缩 臀部也低","在下降的底部, 立即倒向方向。 爆炸性地从后脚轻压下穿过前脚的脚跟。 跳起来, 倒转腿部位置 。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Bent_Leg_Groin":{"sourceName":"Lying Bent Leg Groin","name":"仰卧屈膝腹股沟拉伸","instructions":["膝盖弯曲,脚底紧紧地躺着 让你的伴侣抱住膝盖,这是你的起步位置","试图挤压你的膝盖,而你的伙伴 阻止任何运动发生。","10 - 20秒后, 放松你的肌肉, 当你的伴侣轻轻地将你的膝盖推向地板。 当伸展足以防止伤害或过度伸展时, 请务必通知您的助手 。"],"instructionStatus":"complete"},"Lying_Cable_Curl":{"sourceName":"Lying Cable Curl","name":"仰卧绳索弯举","instructions":["用双手绑在低滑轮上的直条或E-Z条附件,","躺着平平地躺在一个锻炼垫上 在重量堆的前面 脚平地站在滑轮机的架子上 腿直直","手臂伸展 手肘靠近身体 手臂稍微弯曲","在保持你的上臂固定和肘部靠近你的身体的同时, 向你的胸部缓慢地弯曲, 当你呼吸出来,你挤压的biceps。","在运动的顶端再次挤压后 慢慢回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Cambered_Barbell_Row":{"sourceName":"Lying Cambered Barbell Row","name":"仰卧弯曲杠铃划船","instructions":["在一个练习长椅下面放个胶片棒","脸朝下躺在锻炼长椅上,用比肩膀宽的手掌(手掌)抓住吧台。这是你的起步位置。","当你呼气的时候 将吧台划起来 把手肘紧贴你的身体 靠近你的胸部 瞄准上半部 瞄准你的胃","顶部再拉一下 慢慢地回到起点 慢慢吸气"],"instructionStatus":"complete"},"Lying_Close-Grip_Bar_Curl_On_High_Pulley":{"sourceName":"Lying Close-Grip Bar Curl On High Pulley","name":"仰卧窄握距杠弯举高位滑轮","instructions":["把平板凳放在高滑轮或拉特拉下机前","使用近肩宽的下手握(压住)来保持直线条附件。","躺在你的背上 头靠在长椅的尽头","手臂伸直肩膀上 手臂和手臂应该有90度角 肘部应该在里面","当你呼吸时, 将条形弯曲, 直到它触动你的下巴。 将二头肌挤压到顶部合同的位置上。 提示 : 当您执行这个动作时, 只有前臂可以移动 。 上臂任何时候都不能移动 。 它们在整个动作中要保持垂直 。","慢慢回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head":{"sourceName":"Lying Close-Grip Barbell Triceps Extension Behind The Head","name":"仰卧窄握距杠铃肱三头肌伸展后侧头部","instructions":["握着一个巴铃或EZ Curl 棒时,用一根伸展的手柄(面向前面的手柄),坐在你的背上,头靠着一张平板。提示:如果你拿着一个巴铃,用肩臂柄抓住它,如果你用E-Z 棒抓住它,就用内把手抓住它。","将手臂伸到前面, 慢慢地把栏杆带回一个半圆形运动( 同时将手臂伸展)到头顶上的位置 。 在此步骤的末尾, 您的手臂应该向上和地板平行。 这将是你的起始位置 。 提示 : 请始终保持肘部 。","吸气时,通过弯下肘部和保持上臂固定,降低吧台。 继续降低吧台,直到你的前臂垂直到地板上。","当您通过半圆形运动将酒吧推向起步位置时, 将酒吧推到与地板平行的位置 。 将运动顶端的三重杆立为一秒钟 。 提示 : 只有前臂才能移动 。 上臂应始终保持静止 。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Close-Grip_Barbell_Triceps_Press_To_Chin":{"sourceName":"Lying Close-Grip Barbell Triceps Press To Chin","name":"仰卧窄握距杠铃肱三头肌推举下巴","instructions":["握着一个巴铃或EZ Curl bar 时, 手握直线( 手握向前的手) , 将头靠在一张平板上。 提示 : 如果您握着巴铃, 用肩臂抓住它, 如果用E- Z bar 抓住内把手 。","将手臂伸展在胸前, 将巴铃放在胸前。 手臂应该与身体( 90度角) 垂直。 这将是你的起始位置 。","吸气时,通过弯下肘部和保持上臂固定和肘部,降低巴子半圆形运动。继续降低巴子,直到它轻轻地触动你的下巴。","当您通过半圆形运动将酒吧推向起始位置时, 将酒吧拉向起始位置。 将运动顶端的三头肌立为第二张。 提示: 再一次, 只有前臂应该移动。 上臂应该始终保持固定状态 。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Crossover":{"sourceName":"Lying Crossover","name":"仰卧夹胸","instructions":["双腿长着躺着","膝盖弯曲的跨过一条腿,试图触摸膝盖到地上。你的伴侣应该跪在你身边,用一只手抱住肩膀,用另一只手控制交叉腿。这将是你的起步位置。","试图把膝盖从地上抬起来,因为你的伙伴阻止了任何实际的行动。","10 -20秒后,放松腿,因为你的搭档 轻轻地把膝盖压到地板上。"],"instructionStatus":"complete"},"Lying_Dumbbell_Tricep_Extension":{"sourceName":"Lying Dumbbell Tricep Extension","name":"仰卧哑铃肱三头肌伸展","instructions":["坐在平板凳上, 紧紧握着两只哑铃, 手臂应该从你的躯体和地板的90度角度全面伸展, 手掌应该正对着, 肘应该被套住。 这是起步位置 。","当你呼吸的时候,你保持上臂固定,肘部固定, 慢慢降低重量,直到哑铃靠近你的耳朵。","在那时,在保持肘部和上臂固定的同时, 使用三头肌把重量 回到开始的位置,当你呼吸。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Face_Down_Plate_Neck_Resistance":{"sourceName":"Lying Face Down Plate Neck Resistance","name":"仰卧面下杠铃片颈部抗阻","instructions":["将脸朝下, 脸朝下躺在平板上, 头部后面有一个重量板。 提示 : 您需要将自己的肩膀放在平板上方, 使上部、 颈部和脸部能从长板上下来。 这将是你的起步位置 。","将盘子放在你的后脑勺上 慢慢地低头(比如说\\"好\\") 当你呼吸的时候","抬起头来,在呼吸时 以半圆形运动的状态 保持收缩","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Face_Up_Plate_Neck_Resistance":{"sourceName":"Lying Face Up Plate Neck Resistance","name":"仰卧面上杠铃片颈部抗阻","instructions":["脸朝上躺在一张平板的长凳上, 将一个重量板放在前额上。 提示 : 您需要将自己的肩膀放在平板上方, 以便让陷阱、 颈部和头部从长椅上离开。 这将是你的起步位置 。","在你前额保持安全的同时 慢慢地低低头 在你呼吸的时候 以半圆形的动作","抬起头来,在呼吸时 以半圆形运动的状态 保持收缩","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Glute":{"sourceName":"Lying Glute","name":"仰卧臀部","instructions":["躺在你的背上 和你的搭档跪在你身边","扭动一条腿的臀部,把它从地板上抬下来。 旋转腿, 使脚在相反的臀部上, 下腿与你的身体垂直。 你的伴侣应该把膝盖和脚踝放在原位。 这将是你的起步位置 。","试图将你的腿推到你的伴侣身上, 他应该阻止任何实际的腿动。","10 - 20秒后, 完全放松, 因为伴侣轻轻地将脚踝和膝盖推向胸口。 当伸展足以防止伤害或过度伸展时, 请务必通知您的助手 。"],"instructionStatus":"complete"},"Lying_Hamstring":{"sourceName":"Lying Hamstring","name":"仰卧腘绳肌","instructions":["躺着躺着,双腿伸长。你的伴侣应该跪在你旁边。你应当把一条腿抬到天花板上,让你的伴侣抱起脚踝。如果有必要,你的伴侣可以用他们的肩膀来支撑你的腿。这是你的起步位置。","你的搭档扶着你的腿 试图伸缩膝盖 绑了10 -20秒的腿","然后放松你的腿, 让你的伴侣轻轻地将腿推向你的头部。 当伸展足以防止伤害或过度伸展时, 请务必通知您的助手 。 一旦完成, 请切换侧面 。"],"instructionStatus":"complete"},"Lying_High_Bench_Barbell_Curl":{"sourceName":"Lying High Bench Barbell Curl","name":"仰卧高位凳杠铃弯举","instructions":["面朝前靠在高处的平板凳上, 一边握着被压住的手柄( 手柄向上 ) 。 提示 : 如果您是握着一个巴铃, 一边用肩臂抓着它, 一边靠着E- Z bar 把手。 您的上身应该处于一个位置, 上胸在长椅的尽头, 边盘会挂在你面前, 手伸到地板上。 这将是你的起始位置 。","在保持肘部和上臂固定的同时, 将重量在半圆形运动中拉高, 当您将双螺旋杆和气流收缩。 请在运动的顶部停留一秒钟 。","吸入时, 慢慢回到起始位置 。 提示 : 保持对重量的完全控制, 并避免任何挥动 。 记住, 只有前臂应该在整个运动中移动 。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Leg_Curls":{"sourceName":"Lying Leg Curls","name":"俯卧腿弯举","instructions":["按身高调整器械滚垫，俯卧在腿弯举凳上，使滚垫贴于小腿后侧靠近踝关节的位置。倾斜式凳面也可用于此动作。","躯干贴稳凳面，双腿伸展，双手握住侧把手，脚尖自然朝前，作为起始姿势。","呼气并屈膝，将小腿尽可能向臀部方向弯起，保持大腿不离开凳面，顶峰停留一秒。","吸气，控制双腿恢复起始位置，按规定次数重复。"],"instructionStatus":"complete"},"Lying_Machine_Squat":{"sourceName":"Lying Machine Squat","name":"仰卧器械深蹲","instructions":["将腿部机调整到高度 让你的膝盖弯曲 腿部稍低于平行","一旦您选择了重量, 请将您自己放在机器内, 脸朝上, 膝盖弯曲, 大腿稍微靠在平台的平行处。 确保膝盖不会跨过脚趾 。 在大腿和小腿之间创造的角应该略小于90度( 因为开始的位置需要您在平行处开始) 。 您的背部和头应该放在机器上, 而肩膀应该按在肩垫下 。","把手放在把手边,脚轻轻地指向肩膀宽度的位置。这是你的起始位置。","在用双脚的球挤出呼吸时, 使整个身体在挤压四肢时竖起。 请将合同位置保持一秒钟 。 提示 : 由于您处于平行状态, 您可以选择用手来帮助您, 只需在第一次重复时按下大腿 。","慢慢地蹲下,慢慢地蹲下来,但不要一直蹲到起步位置,只要你的大腿与平台平行,你的大腿和小腿之间的角应该是90度角。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_One-Arm_Lateral_Raise":{"sourceName":"Lying One-Arm Lateral Raise","name":"仰卧单臂侧平举","instructions":["用一只手握着哑铃,用你的胸放在平板的凳子上,另一只手可以用来支撑板凳的腿,以保持稳定。","手掌稳住,手掌稳稳稳稳,手掌伸展时手肘稍稍弯曲。这是你的起步位置。","现在用哑铃把手臂抬到侧面,直到你的肘部处于肩高,而你的手臂在呼气时大致与地板平行。提示:保持手臂与躯体垂直,同时将手臂伸展到运动的整个过程中。此外,将收缩保持在顶部一秒钟。","慢慢地把哑铃降低到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Prone_Quadriceps":{"sourceName":"Lying Prone Quadriceps","name":"仰卧俯卧股四头肌","instructions":["趴在地上,你的搭档跪在你身边 膝盖一缩,腿抬起来,用脚摸你的臀部","试图延长你的膝盖,而你的伴侣阻止任何实际行动。","10 -20秒后,放松你的肌肉 当你的合作伙伴 轻轻地把脚推到你的臀部, 进一步拉伸四头肌和臀部柔软。","10 -20秒后,切换侧面。"],"instructionStatus":"complete"},"Lying_Rear_Delt_Raise":{"sourceName":"Lying Rear Delt Raise","name":"仰卧后侧三角肌平举","instructions":["每只手都握着哑铃 胸口躺在平板凳上","手掌保持中立,手掌保持伸展,手肘稍稍弯曲。这是你的起步位置。","现在把手臂举到侧面,直到肩膀高度,手臂与地面大致平行,当你呼气的时候。提示:保持手臂与躯体垂直,同时将手臂伸展到运动的整个过程中。此外,将手臂缩缩在顶部一秒钟。","慢慢地把哑铃降低到开始的位置 当你吸入。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"complete"},"Lying_Supine_Dumbbell_Curl":{"sourceName":"Lying Supine Dumbbell Curl","name":"仰卧仰卧哑铃弯举","instructions":["趴在平板凳上 脸朝上 举起一只哑铃 在你的大腿上","手伸展,手掌对着大腿,把哑铃拿到两侧去。","手臂要紧贴身体和手肘,要慢慢地把手臂(在手肘上稍稍弯曲地伸展)往下伸到地板上,再往下拉,再往后拉,就把上臂锁在那个位置上,这是你的起步位置。","呼吸时, 当您同时旋转手腕时, 慢慢地开始将重量向上弯曲, 使手掌向上拉。 继续将重量弯曲, 直到您的两头肌完全收缩, 并用力挤压在顶部位置一秒钟 。 提示: 只有前臂应该移动。 上臂应该保持固定状态, 肘应该在整个移动过程中一直保持。","回到开始的位置 非常缓慢。"],"instructionStatus":"complete"},"Lying_T-Bar_Row":{"sourceName":"Lying T-Bar Row","name":"仰卧T杠划船","instructions":["将Tbar 列机加载到所需的重量, 并调整腿高, 使你的上胸在垫顶上。 提示 : 在一些机器中, 你所能做的就是站在合适的阶梯上, 使你处于垫顶有上胸的高度 。","趴在垫子上,抓住手柄。你可以用手掌朝下,也可以用手掌朝上,也可以用手掌按住位置,这取决于你想要强调的背部。","把手举起来 把手伸到前面","当你慢慢地呼气,把重量拉高,然后挤压在运动的顶部。提示:在整个运动中,尽可能将上臂紧贴到躯体上,以便更好地触动后肌肉。此外,不要随时将身体从垫上抬下来,不要用比塞普来提升重量。","在运动的顶端第二次收缩后 当你吸入时 慢慢地回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Lying_Triceps_Press":{"sourceName":"Lying Triceps Press","name":"仰卧曲杆臂屈伸","instructions":["仰卧平板凳，双脚踩地，准备曲杆或直杆。","以中等握距正握杠铃，安全举至胸部上方，双臂伸直且大致垂直于地面，肘部靠拢。","吸气，保持上臂和肘部稳定，屈肘缓慢将杠铃下放至额头附近，避免碰撞头部。","呼气，收缩肱三头肌并伸肘，将杠铃举回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Machine_Bench_Press":{"sourceName":"Machine Bench Press","name":"坐姿器械胸推","instructions":["坐上胸推器械，选择合适的训练重量。","踩下器械辅助踏杆（若有），使把手前移，便于握住并伸展手臂。","掌心朝下握住把手，抬肘使上臂在身体两侧大致与地面平行，前臂朝前。将把手推至手臂伸展位置，作为起始姿势。","吸气，控制把手向身体方向回收。","呼气，收缩胸肌将把手向前推出，顶峰保持一秒。","按计划规定的次数重复。","完成后再次踩下辅助踏杆，缓慢将把手恢复至原始位置。"],"instructionStatus":"complete"},"Machine_Bicep_Curl":{"sourceName":"Machine Bicep Curl","name":"器械肱二头肌弯举","instructions":["将座位调整到适当的高度, 并选择您的体重。 将您的上臂放在垫子上, 抓住把手。 这将是你的起始位置 。","通过伸展肘部 将你的下臂拉向上臂","暂停在运动的顶端, 然后慢慢地将重量回到起点。","避免把重量 一直返回到站点,直到 组完成 保持紧张 肌肉正在工作。"],"instructionStatus":"complete"},"Machine_Preacher_Curls":{"sourceName":"Machine Preacher Curls","name":"器械牧师凳弯举","instructions":["坐在传教士的圆形机器上 选择重量","将上臂的后臂放在布道板上, 并用手握手( 手握手) 抓住把手柄 。 提示 : 确定您把手臂放在垫上时, 把手肘放进去 。 这将是你的起始位置 。","现在,当您呼气时抬起手柄,然后将比塞普斯承包。 在位置的顶端, 请确保您将收缩维持一下 。 提示: 只有前臂应该移动。 上臂应该保持固定状态, 并且随时保持在垫子上 。","吸气时把把手慢慢放回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Machine_Shoulder_Military_Press":{"sourceName":"Machine Shoulder (Military) Press","name":"器械肩推","instructions":["坐在肩膀按键机上 选择重量","把手伸到两边 手肘弯曲 与躯干一致","现在抬起手柄,一边呼气,一边把手臂完全伸开。在位置的顶端,要保证把收缩控制一下。","吸气时把把手慢慢放回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Machine_Triceps_Extension":{"sourceName":"Machine Triceps Extension","name":"器械肱三头肌伸展","instructions":["将座位调整到适当的高度, 并选择您的体重。 将您的上臂放在垫子上, 抓住把手。 这将是你的起始位置 。","伸展肘部,拉下臂离开上臂","运动完成后暂停,然后慢慢地将重量恢复到起点。","避免把重量 一直返回到站点,直到 组完成 保持紧张 肌肉正在工作。"],"instructionStatus":"complete"},"Medicine_Ball_Chest_Pass":{"sourceName":"Medicine Ball Chest Pass","name":"药球胸前传球","instructions":["您需要一位合作伙伴来进行此项练习。 缺少一位合作伙伴, 此项运动可以靠墙进行 。","开始面对你的搭档 用两只手拿着药球 在你的躯干上","把球拉到胸前,然后通过肘部伸展来倒转运动。对于运动应用,你可以在投球时迈出一步。","你的搭档应该抓住球 把它扔给你","胸高时用两只手接球"],"instructionStatus":"complete"},"Medicine_Ball_Full_Twist":{"sourceName":"Medicine Ball Full Twist","name":"药球球全程转体","instructions":["本次练习需要药物球和搭档。 请与您的伴侣站在一起, 间隔2 -3英尺。 这将是你的起始位置 。","把球放在后车厢前面 打开臀部 和你搭档同时转转肩膀","对于完全旋转,你和你的伙伴 应该向同一方向旋转, 即逆时针。","把球传给你的搭档 你们俩现在可以转向相反的方向 重复这个程序"],"instructionStatus":"complete"},"Medicine_Ball_Scoop_Throw":{"sourceName":"Medicine Ball Scoop Throw","name":"药球铲式抛掷","instructions":["双臂应该挂起来 球就在你的脚边","开始是把臀部往前推 当你穿过腿,跳起来。","就像你一样,举起双臂, 将双臂伸展, 在运动的顶峰释放球。目标是把球扔到最远的地方。"],"instructionStatus":"complete"},"Middle_Back_Shrug":{"sourceName":"Middle Back Shrug","name":"中部背部耸肩","instructions":["手 上 、 手 都 握 着 哑铃 、 俯伏 在 柱子 上 . 手 的 手 、 要 伸展 、 指向 地 、 把手 的 掌 、 彼此 相 对 . 这是 你 的 起始 姿势","当你呼气时,把肩上的刀片挤在一起,将收缩保持整整一秒钟。提示:这种运动就像拥抱的反向动作,或者试图进行后侧的横向动作,好像你没有手臂一样。","当你吸气回到起点时","按建议次数重复。"],"instructionStatus":"complete"},"Middle_Back_Stretch":{"sourceName":"Middle Back Stretch","name":"中部背部拉伸","instructions":["站好,你的脚分开肩膀宽度 双手放在臀部上","扭腰,直到你感觉到伸展。"],"instructionStatus":"complete"},"Mixed_Grip_Chin":{"sourceName":"Mixed Grip Chin","name":"混合握距反手引体向上","instructions":["使用比肩膀宽度宽1英寸的间距,用一只手的手朝前和另一只手的手对面抓住拉杆。这是你的起始位置。","现在,开始拉起自己 当你呼气的时候。 提示 : 手掌正对着手掌 集中用后肌肉来进行运动。 手臂的肘部应该保持靠近躯干。 另一手手手掌面向前, 肘部会离开, 但与脚趾一致 。 您将集中用绳子拉起身体 。","顶部第二次收缩后 慢慢地开始吸气","按建议次数重复。","手放在后面,手要切换,手要对准右手,手对准左手,手朝向右,手向左,手朝前,手向右。"],"instructionStatus":"complete"},"Monster_Walk":{"sourceName":"Monster Walk","name":"怪兽走","instructions":["脚踝和膝盖都系上一个带子。当你的脚被肩膀宽度分开时,应该有足够的张力。","开始,向前迈出短步,左脚和右脚交替。","经过几步之后,做正相反的事情 回到你开始的地方。"],"instructionStatus":"complete"},"Mountain_Climbers":{"sourceName":"Mountain Climbers","name":"登山登山跑","instructions":["开始做俯卧撑姿势, 由手脚和脚趾支撑。 扭动膝盖和臀部, 带一条腿直到膝盖在臀部下。 这将是你的起步姿势 。","爆炸性地颠倒腿部的位置,将弯曲的腿伸直,直到腿直,脚趾有支撑,并用臀部和膝盖灵活地抬起另一脚。"],"instructionStatus":"complete"},"Moving_Claw_Series":{"sourceName":"Moving Claw Series","name":"移动爪式系列","instructions":["此动作有助于您准备跑步形式, 帮助您在跑步中取得优异成绩。 当您跑步时, 请务必调整膝盖, 以便随着臀部的伸展而踢出你的臀部 。","随着腿向前移动,再加四重身, 下一步攻击地面。","确保在你跑步时,你用手臂挡住, 快速1 -2运动。"],"instructionStatus":"complete"},"Muscle_Snatch":{"sourceName":"Muscle Snatch","name":"肌肉抓举","instructions":["开始在大腿中间位置举起一个满满的巴铃, 手握宽阔。 脚应该直接在臀部下方, 脚会按需要转出来 。 放下臀部, 胸前和头向前看 。 肩膀应该放在吧台前面 。 这将是起步位置 。","开始拉,开车穿过高跟鞋前,抬起栏杆。 向第二个拉,伸展臀部膝盖和脚踝,尽快将栏杆推上。 栏杆应该靠近身体。","继续把栏杆抬到顶部位置,不要再屈膝"],"instructionStatus":"complete"},"Muscle_Up":{"sourceName":"Muscle Up","name":"双力臂","instructions":["用假手柄把戒指绑起来,把你的手掌放在戒指的顶部。开始拉拉,把手肘拉到你的侧面,伸动手肘。","当你到达拉起的顶部位置时, 将戒指拉到你的手臂上, 当你肩膀向前摇动时, 让你的肘部直接回到你身后。 这使你处于合适的位置, 继续进入运动的底部 。","保持控制与稳定 伸展到肘部完成运动","降身时要小心"],"instructionStatus":"complete"},"Narrow_Stance_Hack_Squats":{"sourceName":"Narrow Stance Hack Squats","name":"窄距站距哈克深蹲","instructions":["把你的躯干背靠在机器的后垫上 把你肩膀挂在提供肩膀垫下","将腿放在平台上, 使用小于肩膀宽度的窄姿势, 脚趾稍稍指一下。 您的脚应该相距大约3英寸或更少。 提示 : 随时保持头部, 并随时保持背部 。","将手臂放在机器的侧把手上,并解除安全栏(大多数设计都是通过将侧把手从前方位置移到对角位置来完成)。","现在把腿伸直,不要把膝盖锁上,这是你的起步位置","开始通过弯曲膝盖来慢慢降低单位。 当您保持直立的姿势时( 一直放在垫上) 。 继续往下直到上腿和小腿之间的角小到略低于 90 度( 也就是上腿与地板平行的位置 ) 。 当您进行这部分运动时, 吸入 。","当你呼气时,开始提高单位, 主要是用脚跟推地板, 当你再把腿拉直,然后回到起步位置。","按建议次数重复。"],"instructionStatus":"complete"},"Narrow_Stance_Leg_Press":{"sourceName":"Narrow Stance Leg Press","name":"窄距站距腿举","instructions":["使用脚印机, 坐在机器上, 把腿直接放在平台上, 脚尖的狭长位置, 脚趾稍稍指一下。 你的脚应该大约三英寸或更小。 提示: 头要一直抬高, 背也要一直放在垫上 。","降低按住加权平台的安全条, 并一直按住平台, 直到您的腿完全伸展到前面。 提示 : 请确保您的膝盖不锁定。 您的躯体和腿应该有一个完美的 90 度角度。 这将是你的起始位置 。","当你吸入时,慢慢降低平台 直到你的上下腿 产生一个90度角。","主要是用脚跟推,然后用四头肌 回到开始的位置,当你呼气。","重复建议重复的次数, 并确保在完成后正确锁定安全针。 您不希望该平台掉在您身上 。"],"instructionStatus":"complete"},"Narrow_Stance_Squats":{"sourceName":"Narrow Stance Squats","name":"窄距站距深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用脚趾的窄边姿势把腿放好。 脚应该分开3-6英寸左右。 保持头高( 向下看会使你失去平衡) 并保持直背。 这将是你的起始位置 。 (注意: 为了本次讨论的目的, 我们将使用上面描述的中等姿势, 以整体发展为目标 ; 但是您可以选择脚足部分讨论的三种姿势 ) 。","缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。","开始抬起吧台,当你呼气的时候 用脚脚跟推地板, 主要是当你再伸直腿,然后回到起步位置。","按建议次数重复。"],"instructionStatus":"complete"},"Natural_Glute_Ham_Raise":{"sourceName":"Natural Glute Ham Raise","name":"自重臀腿弯举","instructions":["使用拉特拉倒机或传教士长椅的腿垫,将脚踝放在垫子下,膝盖放在座位上,然后向着机器看。你应该站立,保持良好的姿势。","这是你的起点 放松你的控制 直到你的膝盖几乎完全整齐","保持控制 回到起步位置","如果您无法完成代表, 请使用乐队、 伴侣或推开一个盒子来帮助完成重复 。"],"instructionStatus":"complete"},"Neck-SMR":{"sourceName":"Neck-SMR","name":"颈部自我肌筋膜放松","instructions":["使用肌肉滚动器或滚动针, 将滚动器放在头后面和颈部上。 注意不要将滚动机直接放在脊椎上, 但要稍微转弯, 使滚动机将肌肉压在脊椎的两侧。 这将是你的起始位置 。","从你脖子的顶部开始 慢慢地把脖子的肌肉卷下来 在紧张点暂停10 -30秒"],"instructionStatus":"complete"},"Neck_Press":{"sourceName":"Neck Press","name":"颈部推举","instructions":["坐在平板凳上。用中宽的握紧(在前臂和上臂之间运动中产生90度角的握紧),从架子上抬起栅栏,用锁住的手臂将它紧贴在脖子上。这将是你的起步位置。","当你呼吸的时候 慢慢下来 直到你感觉到脖子上的酒吧","稍稍暂停一下, 当您呼吸时, 将酒吧带回起始位置, 并用胸部肌肉将酒吧推开。 将手臂锁住, 将胸部挤到合同位置, 保持一下, 然后开始慢慢地下降 。 提示 : 跌倒至少需要两倍于升起的时间 。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Oblique_Crunches":{"sourceName":"Oblique Crunches","name":"腹斜肌卷腹","instructions":["趴在地板上,背部压在地上。你需要将一只手放在头边,另一只手放在地板上。","确保你的脚被抬高 并休息在一个平坦的表面。","现在抬起手碰头的肩膀","简单地将肩膀和身体抬高,直到你触摸膝盖。例如,如果你的右手在你的头部之外,那么你想将身体抬高到你的右肘触碰你的左膝。同样的变形也可以用左肘触碰右膝盖。","膝盖碰到肘部后 降低身体直到到达起步位置","记得在练习的偏心(低温)部分呼吸,在练习的同心(上下)部分呼吸。","左右交替进行，直到两侧均完成建议次数。"],"instructionStatus":"complete"},"Oblique_Crunches_-_On_The_Floor":{"sourceName":"Oblique Crunches - On The Floor","name":"地面侧腹卷腹","instructions":["从右侧躺下来 双腿躺在对方身上 膝盖要弯一点","把左手放在脑后","一旦你处于这个姿势, 开始移动左肘, 做一个正常的扭伤, 但这次主要焦点是 放在你的遗念上。","尽可能高的缩压, 保持一下收缩,然后慢慢地 下降回到起点。","记得在练习的偏心(低)部分呼吸,在练习的同心(高)部分呼吸。"],"instructionStatus":"complete"},"Olympic_Squat":{"sourceName":"Olympic Squat","name":"奥林匹克深蹲","instructions":["开始在陷阱顶部支持一个barbell。 胸口应该向上, 头朝前。 采取一个臀部宽度的姿势, 脚部会按需要被打开 。","通过伸缩膝盖来降低臀部, 尽量不要将臀部往后移动。 这要求膝盖向前移动; 确保膝盖与脚保持同步。 目标是尽可能保持躯体的正直。 继续一直往下, 将重量保持在脚跟前端 。","当上腿接触下部时, 倒转运动, 将重量推向上。"],"instructionStatus":"complete"},"On-Your-Back_Quad_Stretch":{"sourceName":"On-Your-Back Quad Stretch","name":"仰卧股四头肌拉伸","instructions":["躺在平坦的长凳上或楼梯上 将一条腿和一条胳膊挂在一边","弯下膝盖 握住脚的顶部","将腹部按钮拉到脊椎上保持中性。 按住脚向下, 将你的手。 要添加臀部伸展, 将腿的臀部抬到天花板上 。","换另一侧。"],"instructionStatus":"complete"},"On_Your_Side_Quad_Stretch":{"sourceName":"On Your Side Quad Stretch","name":"侧卧股四头肌拉伸","instructions":["从右侧躺着开始,右膝弯曲 以90度角的角 躺在你面前的地板上(这稳定了躯体)","左膝弯曲,用左手握住左脚。要伸展臀部,请按左臀,将左脚推回你的手中。切换两边。"],"instructionStatus":"complete"},"One-Arm_Dumbbell_Row":{"sourceName":"One-Arm Dumbbell Row","name":"单臂哑铃划船","instructions":["准备平板凳和哑铃。","将右膝和右手分别支撑在凳面两端，屈髋前倾，使躯干接近与地面平行。","左手握住哑铃，手臂自然下垂，掌心朝向身体，保持腰背稳定。","呼气，将哑铃拉向胸部侧方，肘部贴近身体，躯干保持稳定。顶峰收缩背部肌肉，避免仅靠手臂拉动。","吸气，控制哑铃垂直下放至起始位置。","按计划规定的次数重复。","换另一侧手臂重复。"],"instructionStatus":"complete"},"One-Arm_Flat_Bench_Dumbbell_Flye":{"sourceName":"One-Arm Flat Bench Dumbbell Flye","name":"单臂平板凳哑铃飞鸟","instructions":["趴在平板凳上,一只手拉着哑铃,坐在大腿上。手掌和耳铃应处于中性状态。","使用大腿来帮助你把哑铃拉起来, 清洗哑铃, 这样你就可以用举起的手臂 完全伸展, 把它握在前面 。 记住要保持对此项练习的中性控制 。 您的手不能举起, 应该是靠坐在平板凳的侧面, 以获得更好的支持 。 这将是你的起点 。","您的手臂与重量应该稍微弯曲一下, 以避免在两脚架上出现压力。 首先, 将手臂的重量从一个宽弧中降下来, 直到你感到胸口有伸展。 当您进行运动的这一部分时, 呼吸一下 。 提示 : 记住在整个动作中, 您的举臂应该保持静止; 运动应该只在肩膀上进行 。","在挤压胸部肌肉和呼吸时,将举臂还原到起步位置。提示:要使用同样的运动弧来降低重量。","顶峰收缩停留一秒，然后按规定次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One-Arm_High-Pulley_Cable_Side_Bends":{"sourceName":"One-Arm High-Pulley Cable Side Bends","name":"单臂高位绳索侧屈","instructions":["连接一个标准把手到塔台 将电缆移到最高滑轮位置","站在电缆旁边 一只手举起手来握住手柄","拉绳子,直到手肘碰到你身边 把手在你肩膀上","将脚的臀部和臀部分开,将手放在臀部上,帮助测量轴点。","保持手臂静态 合同斜斜 将重量降低到侧部","一旦你达到最大收缩, 就会慢慢地将重量释放到起始位置。 重量堆不应在休息位置卸载。 目标在集时会一直保持紧张 。","重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"One-Arm_Incline_Lateral_Raise":{"sourceName":"One-Arm Incline Lateral Raise","name":"单臂上斜侧平举","instructions":["肩膀要按在肩膀上 手臂要靠在胸前的手掌上","在你上臂上握个哑铃, 让它在你面前伸展, 与地板平行。 这是你的起点 。","将哑铃一直与地板平行, 并进行横向加注。 您的手臂应该直直走, 直到它指向天花板 。 提示: 当您执行这个动作时, 呼气 。 按住哑铃, 感觉肩膀的收缩一秒钟 。","吸入时会降低你身体的重量 回到起点","按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Clean":{"sourceName":"One-Arm Kettlebell Clean","name":"单臂壶铃翻举","instructions":["在你的脚中间放个水壶铃 当你弯下腰抓住水壶铃时,把屁股往后推 保持你的眼睛向前看","将水壶的门铃举到肩膀上时,通过伸展腿部和臀部来清除肩部的叮当。手腕应该随手旋转。","将重量恢复到起点"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Clean_and_Jerk":{"sourceName":"One-Arm Kettlebell Clean and Jerk","name":"单臂壶铃翻挺","instructions":["握着手柄的叮当","将 壶铃 伸到 肩膀 上 、 伸展 腿部 、 臀部 、 把 壶铃 拉 在 肩膀上 。 手腕 转动 、 使 手掌 向前","屈膝下沉身体，保持躯干直立。","立即倒转方向, 穿过高跟鞋, 实质上是跳跃来创造动力。 当你这样做的时候, 用你身体的动力来移动重量, 将门铃按在上方, 将手臂拉上锁。","回到重量下的一个蹲地位置 来接收头部的重量","将重量维持在高位上, 回到常位, 将重量降低到地板上, 以进行下一次重复 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Floor_Press":{"sourceName":"One-Arm Kettlebell Floor Press","name":"单臂壶铃地板推举","instructions":["躺在地上,一只手握着壶铃,上臂靠在地上,棕榈应该正对着它。","按着水壶铃 直向天花板 旋转你的手腕","把水壶铃放回起步位置重复"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Jerk":{"sourceName":"One-Arm Kettlebell Jerk","name":"单臂壶铃挺举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。","立即倒转方向, 穿过高跟鞋, 实质上是跳跃来创造动力 。 当你这样做时, 使用身体的动力来移动重量, 将电铃按在上方, 从而拉开手臂, 将重量推到下方 。 将重力控制在下方, 回到常位 。","降低重量以进行下一次重复 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Military_Press_To_The_Side":{"sourceName":"One-Arm Kettlebell Military Press To The Side","name":"单臂壶铃侧向推举","instructions":["清除肩膀上的一个水壶铃。 在把水壶铃拉到肩膀上时, 将水壶铃从腿部和臀部上伸开, 使手腕旋转, 以便手掌向内。 这将是你的起步位置 。","看着水壶 把它压起来 然后把它关上 直到它被锁在外面","将水壶的门铃放回你的肩膀上 并重复。 务必要紧紧绑住你的拉特, 屁股, 和胃, 以便增加稳定性和力量。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Para_Press":{"sourceName":"One-Arm Kettlebell Para Press","name":"单臂壶铃侧向推举","instructions":["清除肩膀上的一个水壶铃。 将水壶铃从腿部和臀部伸到肩膀上, 使手腕旋转, 以便手掌向前。 这将是你的起点 。","握住手肘的壶铃, 并按上和出 直到它被锁出上面。","将水壶的门铃放回你的肩膀上 并重复。 务必要紧紧绑住你的拉特, 屁股, 和胃, 以便增加稳定性和力量。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Push_Press":{"sourceName":"One-Arm Kettlebell Push Press","name":"单臂壶铃借力推举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。","立即倒转方向, 穿过高跟鞋, 实质上是跳跃来创造动力。 当你这样做的时候, 通过延长手臂, 利用身体的动力来移动重量, 按下门铃, 关闭上面的锁。 降低重量来进行下一次重复 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Row":{"sourceName":"One-Arm Kettlebell Row","name":"单臂壶铃划船","instructions":["将一个壶铃放在脚前。 轻轻地弯下膝盖, 然后尽量把屁股推出来, 尽量弯下腰进入起步位置 。 抓住壶铃, 把它拉到肚子上, 收回肩上的刀子, 伸展肘头 。 保持背部的正直 。 降低并重复 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Snatch":{"sourceName":"One-Arm Kettlebell Snatch","name":"单臂壶铃抓举","instructions":["在你的脚中间放个壶铃 弯下膝盖然后把屁股推回去 进入正确的起点","直视前方 摇回你两腿之间的水壶铃","立即扭转方向,用你的臀部和膝盖开过去,加速水壶铃向上。 当水壶铃升到你的肩膀时,你的手会旋转,拳头会直直,用动力来接收被锁在顶部的重量。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Split_Jerk":{"sourceName":"One-Arm Kettlebell Split Jerk","name":"单臂壶铃分腿挺举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。","立即倒转方向, 穿过高跟鞋, 实质上是跳跃来创造动力。 当你这样做的时候, 用你身体的动力来移动重量, 将门铃按在上方, 将手臂拉上锁。","回到重量下的蹲地位置 将一条腿放在你前面 另一条腿在你后面","将重物压在上方, 回到一个站立位置, 并集合你的脚。 降低重量以进行下一次重复 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Split_Snatch":{"sourceName":"One-Arm Kettlebell Split Snatch","name":"单臂壶铃分腿抓举","instructions":["手握着一个壶铃","蹲到地板上,然后倒转运动, 伸展臀部,膝盖,最后脚踝, 抬起头部的壶铃。","完全扩展身体后, 进入一个肺部位置, 以接收上面的重量, 一条腿向前, 一条脚后退 。 确保您用臀部驾驶, 并用一个不间断的动作锁住头部的门铃 。","回到一个站立位置, 将重量压在头顶上, 并把脚放在一起, 降低重量, 回到起点 。"],"instructionStatus":"complete"},"One-Arm_Kettlebell_Swings":{"sourceName":"One-Arm Kettlebell Swings","name":"单臂壶铃摆动","instructions":[],"instructionStatus":"none"},"One-Arm_Long_Bar_Row":{"sourceName":"One-Arm Long Bar Row","name":"单臂长杠划船","instructions":["将栏设于地雷处, 或设于一个角落, 以防地雷移动。 将适当的重量加到您的尽头 。","站在吧台旁边,用一只手握紧领子。用你的臀部和腿,站到一个姿势。","假设你的臀部背部和胸部有弯曲的膝盖姿势。 你的手臂应该伸长。 这将是你的起始位置 。","把重量拉到你的肩膀上 伸展肘部","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"One-Arm_Medicine_Ball_Slam":{"sourceName":"One-Arm Medicine Ball Slam","name":"单臂药球球砸球","instructions":["从一个站立姿势开始,用一个交错的运动姿势。 将一个药球放在一边, 与你的后腿放在一边。 这将是你的起点 。","开始是给手臂上风,把药球举到头顶上。这样一来,将臀部、膝盖和脚踝伸直,以装满被击伤的药丸。","在峰顶延伸, 伸展肩膀,脊椎, 和臀部 将球硬 扔到地面 直接在你面前。","接球后弹出 继续重复所需的次数"],"instructionStatus":"complete"},"One-Arm_Open_Palm_Kettlebell_Clean":{"sourceName":"One-Arm Open Palm Kettlebell Clean","name":"单臂开掌壶铃翻举","instructions":["在你的脚中间放一个水壶铃","用一只手抓住手柄 快速地举起水壶铃 让它翻转 使水壶铃的球落在你的手掌里","把壶铃扔在你面前 用一只手抓住手柄","把水壶铃拿到地上重复一遍 确保双臂都工作"],"instructionStatus":"complete"},"One-Arm_Overhead_Kettlebell_Squats":{"sourceName":"One-Arm Overhead Kettlebell Squats","name":"单臂过顶壶铃深蹲","instructions":["清洁并用一只手臂按一个水壶铃。 将水壶铃从腿部和臀部伸展到肩膀上, 将水闸铃头拉向肩部。 旋转手腕。 按下头的重量, 伸展肘部。 这将是你的起始位置 。","直视前方 将一个壶铃锁在你的上方 膝盖和臀部都伸直 腿间举起手来 头部和胸部都抬高","在最下面的姿势暂停一秒钟 然后再回到顶部 驾车穿过脚跟"],"instructionStatus":"complete"},"One-Arm_Side_Deadlift":{"sourceName":"One-Arm Side Deadlift","name":"单臂侧向硬拉","instructions":["站在中间的巴铃旁边 弯下膝盖 蹲下直到你到达巴铃","将条子切开, 仿佛你拿起一个公文包( 公文包, 因为公文包是侧面的) 。 如果您使用大量重量, 可能需要用手腕环。 这是您的起始位置 。","用你的腿来帮助把酒桶抬起来,然后呼气。你的手臂应该伸长到把酒桶抬起来,直到你站立起来。","吸气时慢慢地把巴铃拿下来。 提示: 一定要弯下膝盖, 同时降低重量以避免任何伤害发生。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One-Arm_Side_Laterals":{"sourceName":"One-Arm Side Laterals","name":"单臂侧平举","instructions":["选一个哑铃,放在你的手中。你的不举手应该用来抓稳的东西,例如一个固定的长凳。用手伸向你的举起的手臂,而不要用手握着长凳,这样你就可以保持平衡。","手掌伸直,手掌伸直,然后把哑铃放在你身旁,这是你的第一步。","保持躯干固定( 不摇动 ) , 把 哑铃 举到 你 的 一边 , 手肘 稍微弯下 , 举起 手 稍微 向前 , 好像 倒在 杯子里 。 继续 向上 , 直到 你 胳膊 与 地板 平行 。 当您 执行 此动作 时 呼气 , 在 顶部 暂停 一秒钟 。","吸气时把哑铃慢慢降低到起步位置","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One-Legged_Cable_Kickback":{"sourceName":"One-Legged Cable Kickback","name":"单腿绳索后踢","instructions":["将皮手铐扣在下拉绳上 然后把手铐绑在脚踝上","从两英尺的距离向重物堆移开 握住钢架作为支撑","在保持你的膝盖和臀部稍稍弯曲和腹部紧紧时, 将你的臀部缩紧到慢慢地“踢”工作腿的半圆形弧形, 和呼吸一样舒适。 提示: 完全伸展时, 挤压你的臀部一秒钟, 以便达到峰值收缩 。","现在慢慢地把你的工作腿向前, 抵制电缆拉 直到你到达起始位置。","按建议次数重复。","换下腿,再转到另一边"],"instructionStatus":"complete"},"One_Arm_Against_Wall":{"sourceName":"One Arm Against Wall","name":"单臂靠墙拉伸","instructions":["从一个站立的位置, 将弯臂放在墙上或门道上。","慢慢地靠在手臂上 直到你感觉自己有伸展"],"instructionStatus":"complete"},"One_Arm_Chin-Up":{"sourceName":"One Arm Chin-Up","name":"单臂反手引体向上","instructions":["首先在下巴酒吧周围放条毛巾","一只手会抓住下巴,另一只手会抓住毛巾","将你的躯体带回大约30度左右,同时在你的背部建立弯曲,并将胸口伸出来。这是你的起始位置。v","向下后拉肩部和上臂，将躯干拉起，直到横杆接近上胸部。发力时呼气。到达收缩位置时主动挤压背部肌肉。躯干保持稳定，主要由手臂完成拉动；前臂只负责握住横杆。","顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。","按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One_Arm_Dumbbell_Bench_Press":{"sourceName":"One Arm Dumbbell Bench Press","name":"单臂哑铃卧推","instructions":["躺在平板凳上 一只手放在大腿上","用你的大腿来帮你把哑铃拉起来,把哑铃打干净,这样你就可以在肩膀宽度上将它握在前面。用你举起的手来帮助把哑铃固定在你的头上。","肩膀宽度一经,手腕向前旋转,手掌就向左转,这是你的起步位置。","慢慢地把重量移到一边, 当你呼吸的时候。 保持对哑铃的完全控制。 提示 : 使用您没有举起的手来帮助保持哑铃的平衡, 因为您可能刚开始挣扎过一点。 如果需要的话, 请使用您的非举手 。 否则, 请让它停留在侧面 。","当你呼吸时, 用你的胸肌把哑铃推上来。 将手臂锁在合同位置上, 挤压你的胸口, 保持一下, 然后慢慢下来。 提示: 下降至少需要两倍的时间。","按照训练计划规定的次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One_Arm_Dumbbell_Preacher_Curl":{"sourceName":"One Arm Dumbbell Preacher Curl","name":"单臂哑铃牧师凳弯举","instructions":["拿起一个右臂的哑铃,把上臂放在传教士的凳子上,或伸直的凳子。哑铃应该放在肩上。这是你的起步位置。","当你吸气的时候 慢慢降低哑铃 直到你的上臂被伸展","当你呼气时,用二头肌把重量卷起来,直到你的二头肌完全收缩, 哑铃在肩高处。再次记住,为了确保完全收缩你需要把小手指抬高到拇指上。","肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One_Arm_Floor_Press":{"sourceName":"One Arm Floor Press","name":"单臂地板推举","instructions":["趴在平面上,背靠在地上或运动垫上,确保膝盖弯曲。","使用伙伴手握吧台。 开始时, 您的手臂应该完全伸展, 类似于barbell 板凳的起始位置 。 但是, 这次您的控制将是中性的 。","确保你没有用手来抬举重量 是放在你身边。","开始练习时要降低巴铃, 直到你的肘部触碰地面。 请确保呼吸, 因为这是异常的( 练习中低调的部分 ) 。","然后开始把巴铃抬回原来的起步位置。 记住在同心运动( 提升部分练习) 时要呼气 。","重复,直到完成推荐的重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One_Arm_Lat_Pulldown":{"sourceName":"One Arm Lat Pulldown","name":"单臂背阔肌下拉","instructions":["选择适当的重量, 调整膝盖垫, 帮助您保持低沉 。 按住手柄 。 这将是你的起始位置 。","拉下把手,挤压你的肘部 在你伸动肘部的时候","暂停在运动的底部, 然后慢慢地把把手 回到开始的位置。","对于多次重复, 避免完全返回重量 以保持紧张 肌肉正在工作。"],"instructionStatus":"complete"},"One_Arm_Pronated_Dumbbell_Triceps_Extension":{"sourceName":"One Arm Pronated Dumbbell Triceps Extension","name":"单臂旋前哑铃肱三头肌伸展","instructions":["手伸直,手伸直。手伸直时,手掌要对着脚,手掌必须伸直。","举起手来","慢慢地开始降低哑铃 当你呼吸。","然后,当您把三环包起来时,请开始把哑铃抬高。请记住在同心运动(提升部分运动)期间要呼吸。","重复,直到您完成您的设置重复 。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"One_Arm_Supinated_Dumbbell_Triceps_Extension":{"sourceName":"One Arm Supinated Dumbbell Triceps Extension","name":"单臂旋后哑铃肱三头肌伸展","instructions":["手伸直,手伸直。手伸直时,手掌要对着脸,手掌必须握紧。","举起手来","慢慢地开始降低哑铃 当你呼吸。","然后,当您把三环包起来时,请开始把哑铃抬高。请记住在同心运动(提升部分运动)期间要呼吸。","重复,直到您完成您的设置重复 。","换另一侧手臂，重复动作。","再换一次手臂 重复这个动作"],"instructionStatus":"complete"},"One_Half_Locust":{"sourceName":"One Half Locust","name":"半蝗虫式","instructions":["趴在地上躺着","左手放在左臀骨下 将臀部和阴部的骨头垫上","右膝弯曲,把脚伸进右手","将脚举起来, 同时将肩膀从地板上抬下来。 这也会拉伸右臀柔软器和胸部和肩膀。 切换侧面。 如果它不打扰你的背部, 您可以同时用双臂和双腿来尝试 。"],"instructionStatus":"complete"},"One_Handed_Hang":{"sourceName":"One Handed Hang","name":"单手悬垂","instructions":["用一只手抓住下巴棒, 用一根伸缩的手。 将脚放在地上或一步上。 允许大部分重量从手上挂起, 同时将脚放在地面上。 保持10-20 秒, 并切换两边 。"],"instructionStatus":"complete"},"One_Knee_To_Chest":{"sourceName":"One Knee To Chest","name":"单膝抱胸拉伸","instructions":["从躺在地上开始","把一条腿伸直,把另一条膝盖拉到你的胸口 抱在膝盖关节下,保护膝盖骨","轻轻地把膝盖拉到你的鼻子上","切开侧面,这样可以拉伸臀部 弯曲腿的后部和直腿的臀部柔软"],"instructionStatus":"complete"},"One_Leg_Barbell_Squat":{"sourceName":"One Leg Barbell Squat","name":"单腿杠铃深蹲","instructions":["开始站在两到三英尺高的平板凳前, 背对着长凳。 请在地板上有一个巴铃。 提示: 您的脚应该相互分开, 肩宽 。","弯下膝盖 并用直伸的握手 你的手宽度比肩宽 彼此分开 举起巴铃 直到你可以休息 在你的胸口。","然后把巴铃举到头上,然后放在脖子的底部。把一只脚移到后面,使你的脚在平板上休息。另一只脚应该固定在你的前面。头抬起来,看一看,就会失去平衡,背部也保持直。提示:要确定背部是直的,胸部是胸部外侧的,进行这一练习。","当你吸气时,慢慢的低脚直到你的大腿与地板平行。在这一点上,你的膝盖应该压在脚趾上。你的胸部应该直接压在大腿中间。","以胸部和臀部引领 并连接四头肌, 将你的腿 回到开始位置,当你呼气。","按建议次数重复。","换腿,重复动作"],"instructionStatus":"complete"},"Open_Palm_Kettlebell_Clean":{"sourceName":"Open Palm Kettlebell Clean","name":"开掌壶铃翻举","instructions":["在你的脚中间放一个壶铃,在你的肩膀上举起壶铃时,通过伸展腿部和臀部来清洗壶铃。","松开壶铃 让它翻转 使壶铃的球 落在你的手掌里","在你面前松开壶铃 用两只手抓住把手 把壶铃放下来 重复一遍"],"instructionStatus":"complete"},"Otis-Up":{"sourceName":"Otis-Up","name":"奥蒂斯上","instructions":["稳住脚,趴在地上,膝盖要弯曲,胸前要举起两只手,这是你的起步位置。","启动运动 伸展臀部和脊椎 从地上抬起你的躯干","当你向上移动时,按下重量,使之在运动的顶部置于你的头上。","将重量还给你的胸口 当你倒转静坐运动时 保证不一路下到地板上"],"instructionStatus":"complete"},"Overhead_Cable_Curl":{"sourceName":"Overhead Cable Curl","name":"过顶绳索弯举","instructions":["要开始, 设置滑轮机每侧的重量。 注意: 确定每侧选择的重量数量相同 。","现在调整每边的滑轮高度 并确保它们的位置 高于你的肩膀","站在两侧中间, 并用手握( 向天花板对面的树桩) 抓住每个把手。 您的手臂应该完全伸展, 与地板平行, 肩膀应该宽。 您的身体应该对齐。 这是起步位置 。","呼吸时 慢慢挤压两边的 直到你的前臂和触碰","吸入时, 请将前臂移回起始位置 。 注意: 您的整个身体在此练习中是固定的, 除了前臂 。","按训练计划规定的次数重复。"],"instructionStatus":"complete"},"Overhead_Lat":{"sourceName":"Overhead Lat","name":"过顶背阔肌","instructions":["坐在地板上,与你的伙伴坐在一起。 抬起一只手臂, 伸动肘部, 试图触摸你的手在你的背部。 你的助手应该握住你的肋骨和手腕。 这将是你的起始位置 。","试图拉你的上臂 在你的身边,因为你的伙伴 阻止你这样做。","10 - 20秒后,放松手臂,让您的伴侣通过对三角体施压来进一步伸展拉拉。 保持10 - 20 秒后, 然后切开两边 。"],"instructionStatus":"complete"},"Overhead_Slam":{"sourceName":"Overhead Slam","name":"过顶砸球","instructions":["用两只手握着一个美丁球 站在肩膀宽度的双脚上","启动反向运动 将球升到头顶 并全面扩展你的身体","反转运动, 将球击倒在地上 直接在你面前 尽可能的硬。","用双手在弹簧上接球 重复动作"],"instructionStatus":"complete"},"Overhead_Squat":{"sourceName":"Overhead Squat","name":"过顶深蹲","instructions":["首先,在地板上有一个巴铃,你的脚应该宽于肩膀宽度。","弯下膝盖,用一根绳子抓住巴铃。在抬起前,你的手应该宽于肩膀宽度。一旦你站稳了,就抬起巴铃,直到你胸口休息。","将巴铃移到头部后面, 确保手臂完全伸展 。 请始终保持头部, 并保持直背 。 收回肩部的刀片 。 这是您的起始位置 。","慢慢弯下膝盖降低体重,直到你的大腿在吸入时与地面平行。 提示 : 保持背部的直线, 进行此项练习以避免任何伤害, 手臂应一直伸展, 并一直放在头上 。","现在用你的脚和腿 帮助把重量 恢复到开始的位置 同时呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Overhead_Stretch":{"sourceName":"Overhead Stretch","name":"过顶拉伸","instructions":["站直,把手指绑在一起 把手掌向天花板张开,肩膀向下伸展","为了创造完整的躯体伸展, 拉下你的尾骨 并稳定你的躯体 这样做。 伸展肌肉 在前部和后部。"],"instructionStatus":"complete"},"Overhead_Triceps":{"sourceName":"Overhead Triceps","name":"过顶肱三头肌","instructions":["坐在地板上,与你的伙伴坐在一起。抬起一只手臂,伸动肘部,试图触摸你的手背。你的助手应该握住你的手肘和手腕。这将是你的起步位置。","试图将手臂伸向空气中,因为你的伴侣阻止你这样做。","10 - 20秒后, 放松手臂, 允许您的伴侣通过对手腕施压来进一步伸展肋骨。 保持10 - 20 秒后, 然后切换侧面 。"],"instructionStatus":"complete"},"Pallof_Press":{"sourceName":"Pallof Press","name":"帕洛夫推举","instructions":["将标准把手连接到塔上,如果可能的话,将电缆放在肩高处。 否则,低滑轮就足够了。","用你那一边的绳索 双手抓住手柄 离塔远一点","用脚把臀部分开,膝盖稍微弯曲,把绳索放在胸口中间,这是你的起步位置。","按住胸口的电缆,把两只手臂都伸开","重复数秒后返回起步位置","片场结束时 重复面对另一个方向"],"instructionStatus":"complete"},"Pallof_Press_With_Rotation":{"sourceName":"Pallof Press With Rotation","name":"帕洛夫旋转推","instructions":["把标准把手连接到塔上 把电缆放在肩高处","用你那一边的绳索 一只手抓住把手 离塔台远一点 你应该离滑轮近一点","用你的脚把臀部分开,把缆绳拉进胸口,用另一只手抓住手柄。两只手应该放在手柄上。","向前按住胸前的电缆,你的核心应该紧紧地紧紧地开动","保持你的臀部直, 扭动你的躯干离开滑轮 直到你得到一个完整的四分之一的旋转。","保持僵硬的姿势和直臂 慢慢地回到中立的位置","侧面的紧张状态 仍然会触动你的心脏 把手伸到胸口 立即按到一个宽长的位置","重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Down Dumbbell Wrist Curl Over A Bench","name":"俯掌哑铃腕弯举","instructions":["先把两个哑铃放在平板凳的一边","双膝跪地，身体朝向平板凳。","用手抓住两只哑铃,然后抬起来,使你的前臂靠在平板上。你的手腕应该悬在边缘上。","呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"complete"},"Palms-Down_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Down Wrist Curl Over A Bench","name":"俯掌腕弯举","instructions":["先在平板凳的一边放个巴铃","双膝跪地，身体朝向平板凳。","你用手抓住巴铃,然后,抬起手来,使你的前臂靠在平板上。你的手腕应该悬在边缘上。","呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"complete"},"Palms-Up_Barbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Up Barbell Wrist Curl Over A Bench","name":"仰掌杠铃腕弯举","instructions":["先在平板凳的一边放个巴铃","双膝跪地，身体朝向平板凳。","你用手抓住巴铃,然后抬起手来,使你的前臂靠在平板上。你的手腕应该悬在边缘上。","呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"complete"},"Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Up Dumbbell Wrist Curl Over A Bench","name":"仰掌哑铃腕弯举","instructions":["先把两个哑铃放在平板凳的一边","双膝跪地，身体朝向平板凳。","用手抓住两只哑铃,然后抬起来,使你的前臂靠在平板上。你的手腕应该悬在边缘上。","呼气，向上弯曲手腕。","吸气时慢慢降低手腕回到起始位置。 保证在这部分练习中吸气 。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"complete"},"Parallel_Bar_Dip":{"sourceName":"Parallel Bar Dip","name":"双杠臂屈伸","instructions":["站在一组平行的栏杆之间。 将一只手放在每个栏杆上, 然后用小跳跃来帮助您进入起始位置, 手锁在外 。","开始是伸展肘部, 降低身体直到手臂断下90度。 避免挥动, 并保持良好的姿势 整个下降。","把肘部伸长 使自己回到起步位置 倒转运动","按目标次数重复。"],"instructionStatus":"complete"},"Pelvic_Tilt_Into_Bridge":{"sourceName":"Pelvic Tilt Into Bridge","name":"骨盆后倾接臀桥","instructions":["趴在地上,脚跟直接跪下","把尾骨抬到天花板上 伸伸你的下背","进入桥,抬起整个脊椎 除了颈部。"],"instructionStatus":"complete"},"Peroneals-SMR":{"sourceName":"Peroneals-SMR","name":"腓骨肌群筋膜放松","instructions":["躺到一边, 支撑前臂的重量, 和放在下腿外面的泡沫滚筒上。 你的上腿可以放在下腿上, 或者可以在你前面穿过。 这将是你的起始位置 。","抬起你的臀部,从膝盖下面滚到腿部的脚踝上方,在紧张点暂停10至30秒。重复另一条腿。"],"instructionStatus":"complete"},"Peroneals_Stretch":{"sourceName":"Peroneals Stretch","name":"腓骨肌群拉伸","instructions":["在一个座位上, 绕个腰带,绳子, 或带子绕一英尺。 这将是你的起点。","随着腿的伸展和脚跟的从地面上拉开,拉上腰带,把脚反转,把脚的内部拉到你身上。保持10至20秒,然后切开两边。"],"instructionStatus":"complete"},"Physioball_Hip_Bridge":{"sourceName":"Physioball Hip Bridge","name":"健身球髋部臀桥","instructions":["放在球上, 使你的上背在球上, 没有支持的臀部。 两只脚应该平在地板上, 臀部宽度分开或宽度大一点。 这将是你的起始位置 。","开始是用你的臀部和臀部 来延长臀部, 抬起你的臀部,当你的桥梁。","暂停运动的顶端 回到起点"],"instructionStatus":"complete"},"Pin_Presses":{"sourceName":"Pin Presses","name":"安全销卧推","instructions":["平面压除长椅压的偏心阶段, 开发起步力。 它们也允许您训练所需的运动范围 。","板凳应该放在电源架上。 将钉子放在运动范围中所需的点上, 不管是闭锁还是胸口的一英寸。 棍子应该移到钉子上, 准备举起它 。","首先躺在长椅上, 在普通长凳上方的酒吧直接在接触点上方。 将双脚绑在下面, 将背部弯开。 利用吧台帮助支撑你的体重, 将肩膀从长椅上抬起, 并拉起肩部, 把肩部的刀片挤在一起。 使用你的脚将陷阱推入长凳上。 在整个运动中保持这种紧凑的身体姿势 。","你可以用标准长凳或肩膀宽度来聚焦三角形。 条子、 手腕和肘子应该始终保持排队。 专注于挤压条子并试图拉开它 。","尽量把酒吧开大点 肘部应该被塞好直到关上","在开始下一次重复之前暂停, 将酒吧还给针头 。"],"instructionStatus":"complete"},"Piriformis-SMR":{"sourceName":"Piriformis-SMR","name":"梨状肌自我肌筋膜放松","instructions":["膝盖弯曲,然后跨过一条腿,脚踝跨过膝盖。这是你的起步位置。","将体重移到跨腿的侧面, 滚过臀部, 直到你感到上臀部的紧张。 您可以用一只手将膝盖弯向胸口拉开来帮助伸展。 保持这个位置 10- 30 秒, 然后切开两边 。"],"instructionStatus":"complete"},"Plank":{"sourceName":"Plank","name":"平板支撑","instructions":["俯卧撑姿势准备，以前臂和脚尖支撑身体，肘部位于肩部正下方。","收紧腹部和臀部，保持头部、躯干和腿部在一条直线上，维持稳定姿势。"],"instructionStatus":"complete"},"Plate_Pinch":{"sourceName":"Plate Pinch","name":"杠铃片捏握","instructions":["抓住两个宽阔的板块 把它们和向外的光滑的两边放在一起","用手指抓住盘子的外部 和另一侧的拇指 将两个盘子放在一起","用你的手指和拇指挤压盘子 保持这个位置尽可能长的时间","重复在您的程序中规定的推荐数组 。","交换武器,重复行动"],"instructionStatus":"complete"},"Plate_Twist":{"sourceName":"Plate Twist","name":"杠铃片转体","instructions":["趴在地上或运动垫上,双腿伸长,上身直立,双手轻轻地弯下,两手伸到腹部前。","慢慢地跨过脚踝, 把它们从地上抬起来。 您的膝盖也应该稍稍弯曲。 注意: 稍微移动上身, 帮助您保持平衡 。 这是开始位置 。","把车牌移到左侧,然后用它触摸地板。","回到开始位置, 呼吸, 然后重复运动, 但这次要到身体的右侧 。 提示 : 随时使用慢控制动作 。 错误动作会伤害背部 。","按建议次数重复。"],"instructionStatus":"complete"},"Platform_Hamstring_Slides":{"sourceName":"Platform Hamstring Slides","name":"平台滑动腿弯举","instructions":["运动需要木质地板或类似的地板。 请用腿伸展躺在背上。 请在脚跟下方放置运动巾或轻重。 这将是你的起始位置 。","开始运动时要伸缩膝盖 保持另一条腿直","继续拉近脚跟 滑到地上","膝盖完全灵活, 扭转运动 回到起点。"],"instructionStatus":"complete"},"Plie_Dumbbell_Squat":{"sourceName":"Plie Dumbbell Squat","name":"相扑式哑铃深蹲","instructions":["双手举起哑铃, 直立起来, 使你的腿宽于肩膀宽度, 膝盖稍微弯曲。","您的脚趾应该正对着。 注意: 您的手臂在练习时应该保持固定。 这是开始位置 。","慢慢弯下膝盖, 弯下腿直到你的大腿与地板平行。 确保吸入, 因为这是锻炼的偏心部分 。","用脚脚跟按住,在呼气时把尸体带回起点。","按建议次数重复。"],"instructionStatus":"complete"},"Plyo_Kettlebell_Pushups":{"sourceName":"Plyo Kettlebell Pushups","name":"增强式壶铃俯卧撑","instructions":["请在地板上放一个水壶铃。 将您放在一个俯卧撑的位置上, 脚趾上用一只手放在地上, 一只手握着水壶铃, 手肘伸展。 这将是你的起点 。","开始是尽量低调 保持你的背部直。","快速和强烈地反向方向, 将自己推到水壶的另外一边, 并按你的方式转动手。 继续移动, 不断下降和重复运动 。"],"instructionStatus":"complete"},"Plyo_Push-up":{"sourceName":"Plyo Push-up","name":"增强式俯卧撑","instructions":["移动到一个易动的位置 在地板上, 支持你的重量 在你的手和脚趾上。","您的手臂应该完全伸展, 手在肩膀宽度。 保持身体在运动中保持直。 这将是你的起点 。","通过在肘部伸展, 降低你的胸口向地。","在底部,通过快速的肘部伸展来扭转运动。 试图将上部的身体推上,直到你的手离开地面。","回到起点,重复练习","对于添加的难度,请在空气中时在运动中添加手掌。"],"instructionStatus":"complete"},"Posterior_Tibialis_Stretch":{"sourceName":"Posterior Tibialis Stretch","name":"后侧胫骨肌拉伸","instructions":["在一个座位上, 绕个腰带,绳子, 或带子绕一英尺。 这将是你的起点。","腿伸长,脚跟从地上拉开,把脚拉上,把脚扯上,脚的外侧拉到你身上。抱住10至20秒,然后换开两边。"],"instructionStatus":"complete"},"Power_Clean":{"sourceName":"Power Clean","name":"力量翻举","instructions":["双脚相距比肩膀宽一点 脚趾也稍有指点","蹲下,用紧紧的手柄抓住吧。你的手应该比膝盖外的肩宽度大一点,手肘应该完全伸展。","把酒吧放在你腿前一英寸处 放在你脚上的蛋蛋上","你的后背应该平坦 或稍稍伸直 胸口举起 肩部的刀片应该收回","保持头部中性位置( 与脊椎柱一致, 不倾斜或旋转) , 眼睛朝前看 。 在此阶段吸入 。","将栏杆从地板上拉开, 用力拉伸臀部和膝盖, 正如你呼气一样 。 提示 : 上部的肌肉应该保持同样的角度 。 不要弯腰到腰部, 不要让臀部在肩膀前上升( 这样的效果就是将臀部挤压在空中, 并拉伸腿部 。","将肘部完全伸展 头部保持中立姿势 肩膀放在吧台上","随着酒吧的兴起,它尽可能靠近树枝。","当酒吧穿过膝盖时,将你的臀部往前推,并稍微弯下膝盖以避免被锁住。提示:此时,你的大腿应该对着酒吧。","保持后座平坦或稍微弯曲,肘部完全伸展,头部保持中性。提示:你会屏住呼吸直到下一个阶段。","吸气,然后用力, 快速伸展你的臀部和膝盖 并站在你的脚趾。","尽量让酒吧靠近你的身体。提示:你的背部应该平平,手肘应该向两侧指出,头部应该保持中立。此外,要尽量保持你的肩膀对着酒吧和手臂的直线。","当你的下身关节完全伸展时, 将肩膀快速抬高, 而手肘尚未松动。 在这部分运动中呼气 。","肩膀伸展到最高高度 肘部开始拉动身体在吧台下","继续拉动手臂尽可能高和尽可能长。 提示 : 由于这个阶段的爆炸性, 您的躯体会被竖起, 或者被拱向后, 您的头会稍微向后倾斜, 您的脚可能会失去与地板的接触 。","在下体完全扩展, 酒吧达到最高高度后, 拉起你的身体在酒吧下面, 并旋转手臂在酒吧周围和下面。","同时,把臀部和膝盖 伸到四分之一蹲位","一旦手臂在酒吧下面,吸气,然后抬起肘部,将上臂与地板平行。","用坚固的躯体、中性头部和平足抓住酒吧,在此运动中呼气。","站起来,把臀部和膝盖 伸展到一个完全竖立的位置","降低栅栏,逐步降低手臂肌肉紧张度,以便把栅栏控制在大腿上。","同时伸展臀部和膝盖 以缓冲大腿上吧台的冲击","蹲下,肘部完全伸展 直到酒吧触碰地板。","从第一阶段开始,重复建议的重复次数。"],"instructionStatus":"complete"},"Power_Clean_from_Blocks":{"sourceName":"Power Clean from Blocks","name":"垫块起始高翻","instructions":["胸前抬起胸膛,肩膀就放在吧台前面。这是你的起点。","首先从高跟鞋开始,伸展你的膝盖。你的后角应该保持不变,你的手臂应该保持直。当酒吧接近中间高位时,开始伸展臀部。","在跳跃运动中,用速度将条杆向上移动加速臀部、膝盖和脚踝。 没有必要积极拉伸手臂以加速重量。 在第二次拉动结束时,身体应该完全伸展,稍微向后倾斜,手臂仍然伸展。","随着全面扩展的完成,通过大力摇摆和伸展胳膊肘向上和向外伸展,向第三个拉动。在顶部伸展时,将自己拉到吧台下,使其能伸到肩膀上,将肘部按在吧台下旋转。应该将棍子拉到长肩上,轻轻地用手轻地抚摸喉咙。","立即通过驾驶高跟鞋恢复, 保持躯体的直立和肘部。 继续直到你站立到一个位置, 并且通过把重量还给箱子来完成重复 。"],"instructionStatus":"complete"},"Power_Jerk":{"sourceName":"Power Jerk","name":"力量挺举","instructions":["站在肩膀前的重量,从下巴开始。用脚直接放在臀部下,用膝盖伸展,不要把臀部向后移动。往下移一点,尽可能地向下移动。","穿过高跟鞋 尽可能快的速度和力气 并且当酒吧离开肩膀时 一定要把头移开","当脚离开地面的时候,必须尽快将脚放入接收位置。 短短的一瞬间,脚没有积极向平台推进,运动员推上酒吧的努力会把他们推下。 脚应该移到一个稍宽一点的姿势,膝盖部分弯曲。","接受酒吧 手臂被锁在上面","回到常态位置"],"instructionStatus":"complete"},"Power_Partials":{"sourceName":"Power Partials","name":"力量半程","instructions":["举起手来 举起手来 举起手来 举起手来","手掌应该面对你的躯干,你的脚应该分开肩膀宽度,这是你的起步位置。","保持手臂直直和躯干固定, 将重量提升到你的侧面 直到它们处于肩部高度,同时呼气。","感觉一下收缩,然后开始把重量降低到吸入时的起始位置。提示:用小手指把掌向下拉高一点,同时抬高和降低重量,因为压力将主要集中在肩膀上。","按建议次数重复。"],"instructionStatus":"complete"},"Power_Snatch":{"sourceName":"Power Snatch","name":"力量抓举","instructions":["开始在地板上装满了巴铃。 酒吧应该靠近或触摸树皮, 并且应该对酒吧大张旗鼓。 脚应该直接在臀部下方, 并按需要把脚转出来。 把臀部放下, 胸部抬起来, 头朝前看。 肩膀应该就在酒吧前面。 这将是起步位置 。","首先从高跟鞋前面开过去,从地面抬起栏杆。后角应保持原样,直到栏杆通过膝盖。","进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。","当您将脚移到接收位置, 一个稍宽的位子, 当您抬高酒吧的顶部时, 请把自己拉到吧台下面。 酒吧应该被部分蹲下。 继续将酒吧抬到顶部位置, 接收被锁在顶部的栏位 。","回到一个站着的位置 头部的重量。"],"instructionStatus":"complete"},"Power_Snatch_from_Blocks":{"sourceName":"Power Snatch from Blocks","name":"垫块起始高抓","instructions":["开始在箱子上或高处的摊位上装满了巴铃。 应该在吧台上大张旗鼓。 脚应该直接在臀部下方, 并按需要将脚转出来。 将臀部放下, 胸前和头朝前看。 肩膀应该放在吧台前, 手肘要指着。 这将是起始位置 。","开始第一次拉 通过驾驶 通过前高跟鞋, 抬起酒吧 从盒子。","进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。","当您将脚移到接收位置时, 当您抬高酒吧的顶部时, 将自己拉到吧台下。 脚应该移到臀部外, 必要时会转动。 接收完全蹲着的吧台, 手臂会完全伸展到上面 。","将栏杆固定在高跟鞋前部,头和胸抬高,开过脚的高跟鞋,移动到一个站立位置。小心把重量还给箱子。"],"instructionStatus":"complete"},"Power_Stairs":{"sourceName":"Power Stairs","name":"力量登阶","instructions":["在电动楼梯上,工具被移动到楼梯上,为训练目的,这些工具可以用轮胎或盒子来操作。","开始用两只手执行。 将双脚放宽, 头和胸抬高。 用脚跟开车穿过地面, 伸出膝盖和臀部, 从地上举起重量 。","当你向后倾斜时, 尝试将重量推到楼梯上, 通常在16-18”高处。 您可以用腿帮助将重量推到楼梯上 。","重复重复3-5次,继续以更重的重量,尽可能快地移动。"],"instructionStatus":"complete"},"Preacher_Curl":{"sourceName":"Preacher Curl","name":"曲杆牧师凳弯举","instructions":["准备牧师凳和曲杆，双手握住内侧窄握位置，掌心朝前并随曲杆角度略向内倾。可请同伴协助递杆。","上臂贴住牧师凳靠垫，胸部靠稳，握住曲杆并弯举至肩部附近，作为起始姿势。","吸气，缓慢下放曲杆，直至肘部接近伸直、肱二头肌得到充分拉伸，避免强行锁死肘关节。","呼气，收缩肱二头肌将曲杆弯举至肩部附近，顶峰保持一秒。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Preacher_Hammer_Dumbbell_Curl":{"sourceName":"Preacher Hammer Dumbbell Curl","name":"牧师凳锤式哑铃弯举","instructions":["双臂的上半部分放在传教士的座椅上,你们用手握着一个哑铃,手掌对着手。","当你呼吸的时候,慢慢地降低哑铃 直到你的上臂伸展, 和二头肌完全拉伸。","当你呼气时,用比塞普来把重量卷起来 直到你的比塞普完全收缩, 哑铃在肩膀高度。","肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。"],"instructionStatus":"complete"},"Press_Sit-Up":{"sourceName":"Press Sit-Up","name":"推举仰卧起坐","instructions":["首先,躺到长凳上,胸前躺着一个巴铃,把腿放在腹部长凳上。这是起步位置。","吸入时, 收紧你的腹部和臀部。 同时, 将你的骨骼弯曲起来, 就像你做坐着时那样, 并按下巴铃, 并进行呼吸。 提示 : 使用手臂将巴铃推出去, 当您在做这个练习时, 继续关注腹部肌肉 。","将上身降低到起步位置, 将巴铃再降低到躯体。 记住呼吸, 降低身体 。","按建议次数重复。"],"instructionStatus":"complete"},"Prone_Manual_Hamstring":{"sourceName":"Prone Manual Hamstring","name":"俯卧手动腘绳肌","instructions":["练习需要搭档 用双腿把脸朝下躺 你的助手会把手放在脚跟上","首先,膝盖可以弯曲你的腿。你的伴侣应该提供抵抗,开始灯光,并在运动完成后增加压力。与你的伴侣沟通,以监测适当的抵抗水平。","暂停在顶部, 返回腿 起步位置,因为你的伙伴 提供阻力 向另一方向。"],"instructionStatus":"complete"},"Prowler_Sprint":{"sourceName":"Prowler Sprint","name":"推雪橇冲刺跑","instructions":["将您的雪橇放在合适的表面, 并加载到合适的重量。 雪橇应该有足够的抗力, 需要努力, 但不会太重, 以致于您的速度大大放慢 。","您可以使用右手或低手柄进行此项练习。 把手放在把手上, 伸展手臂, 斜过执行 。","保持良好的姿势, 绕过地面, 绕过短步。 尽可能快地移动到短距离 。"],"instructionStatus":"complete"},"Pull_Through":{"sourceName":"Pull Through","name":"绳索髋后拉","instructions":["开始站在几英尺高的滑轮前,用绳子或把手绑住。脸离机器远一点,横跨电缆,双脚大张。","开始运动时, 尽可能从腿上伸到腿上, 弯到臀部 。 膝盖稍微弯下 。 保持手臂直直, 伸到臀部直起 。 避免从肩部向上拉; 所有动作都应该从臀部开始 。"],"instructionStatus":"complete"},"Pullups":{"sourceName":"Pullups","name":"引体向上","instructions":["掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直悬垂，躯干略后倾（原动作约30°），保持腰背自然曲线并挺胸。","呼气，带动肩部和上臂向下向后，使身体上升，胸部朝向单杠。顶峰收缩背部，保持躯干稳定，避免摆动。前臂主要负责握杠。","顶峰停留一秒，吸气缓慢下降，直到双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Push-Up_Wide":{"sourceName":"Push-Up Wide","name":"宽距俯卧撑","instructions":["手要宽, 脚要伸直, 手要伸直。 肘要伸展, 身体要直。 不要让臀部肿胀。 这将是你的起始位置 。","首先,让肘部伸展, 让你的胸口降低到地板上,当你吸入。","使用你的胸肌,按住你的上身, 将肘部伸展到起步位置。 当您执行这个步骤时, 呼气 。","在合同职位暂停后,按规定的重复次数重复移动。"],"instructionStatus":"complete"},"Push-Ups_-_Close_Triceps_Position":{"sourceName":"Push-Ups - Close Triceps Position","name":"窄距肱三头肌俯卧撑","instructions":["趴在地上,把你的手放在肩膀宽度上, 贴近手部位置。 一定要将你的躯体放在肩膀宽度上。","吸气，缓慢下降身体，直到胸部接近地面。","用你的三肢和一些骨骼肌肉 将你的上身压到起步位置 挤压你的胸口","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"complete"},"Push-Ups_With_Feet_Elevated":{"sourceName":"Push-Ups With Feet Elevated","name":"抬脚俯卧撑","instructions":["趴在地上,把你的手放在大约36英寸处, 彼此分开, 举起你的躯体,肩膀。","将脚趾放在平板凳上, 这样可以提升身体。 注意: 平板凳的高度越高, 运动的阻力就越高 。","吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"complete"},"Push-Ups_With_Feet_On_An_Exercise_Ball":{"sourceName":"Push-Ups With Feet On An Exercise Ball","name":"双脚置于健身球俯卧撑","instructions":["趴在地上,把你的手放在大约36英寸处, 彼此分开, 举起你的躯体,肩膀。","将脚趾放在练习球上方,这样可以提升身体。","吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"complete"},"Push_Press":{"sourceName":"Push Press","name":"推推举","instructions":[],"instructionStatus":"none"},"Push_Press_-_Behind_the_Neck":{"sourceName":"Push Press - Behind the Neck","name":"颈后借力推举","instructions":["站在肩膀背部的重量上, 从下巴开始。 用你的脚直接放在臀部下, 膝盖保持柔软, 不将臀部向后移动 。 只往下一点, 尽可能地向下移动 。 通过高跟鞋, 尽可能的速度和力气, 用垂直的路径移动吧台 。","利用所产生的势头,完成压压压 上面的重量 伸展通过武器。","回到起步位置,用腿来吸收撞击"],"instructionStatus":"complete"},"Push_Up_to_Side_Plank":{"sourceName":"Push Up to Side Plank","name":"俯卧撑转侧平板支撑","instructions":["把手放在肩膀宽度之外 站在脚趾上俯卧撑","做俯卧撑,让肘部伸展。 当你下降时,保持身体的直。","做一个俯卧撑 当你上来时 将体重移到身体的左侧 转向另一侧 把右臂抬到天花板上","手臂再伸到地板上再往另一边转","重复系列, 交替对方, 10个或10个以上的代表。"],"instructionStatus":"complete"},"Pushups":{"sourceName":"Pushups","name":"俯卧撑","instructions":["俯身撑地，双手略宽于肩，手臂伸直支撑身体，头部、躯干和腿部保持一条直线。","吸气，屈肘缓慢下降，直到胸部接近地面。","呼气，双手推地，将上半身推回起始位置，同时收紧胸部。","顶部短暂停顿，按计划次数重复。"],"instructionStatus":"complete"},"Pushups_Close_and_Wide_Hand_Positions":{"sourceName":"Pushups (Close and Wide Hand Positions)","name":"窄距与宽距交替俯卧撑","instructions":["趴在地板上, 脸朝下, 身体直直, 脚趾放在地上, 手要宽于肩宽, 手的位置宽于肩, 手宽则近于肩宽 。 请确认您正将躯体放在臂长上 。","吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"complete"},"Pyramid":{"sourceName":"Pyramid","name":"金字塔式训练","instructions":["开始将你的躯体滚到球上 这样你的臀部就躺在球顶上 成为你身体的最高点","手脚放在地上。你的手臂和腿可以稍微弯曲或直曲,取决于球的大小、灵活性和四肢的长度。这也有助于在你的躯体和肩膀中形成稳定的力量。"],"instructionStatus":"complete"},"Quad_Stretch":{"sourceName":"Quad Stretch","name":"股四头肌拉伸","instructions":["躺到一边, 绕着腰带, 绳子, 或系在脚上, 扭动膝盖, 伸展臀部, 试图用脚触摸臀部, 用手握住腰带。 这将是你的起步位置。","随着皮带被绑在肩膀或上方,轻轻拉动以拉长四头肌的伸展。保持10至20秒,然后切开两边。"],"instructionStatus":"complete"},"Quadriceps-SMR":{"sourceName":"Quadriceps-SMR","name":"股四头肌自我肌筋膜放松","instructions":["以双手或前臂支撑的重量趴在地板上。 将泡沫卷放在四肢下, 把脚放在地上。 确保尽可能放松腿部。 这将是你的起点 。","将体重移到腿上以拉伸,就像可以忍受的一样,将泡沫从膝盖上滚到臀部下,将紧张点保持10-30秒。"],"instructionStatus":"complete"},"Quick_Leap":{"sourceName":"Quick Leap","name":"快速跨跳","instructions":["你需要一个盒子来做这次活动。","开始面对距离边缘1 -2英尺的盒子","通过使用你的臀部,跳到盒子上,降落在两条腿上。确保你的腿弯曲,脚平坦。","降落后立即穿过整个身体 挥动手臂从盒子上爆炸"],"instructionStatus":"complete"},"Rack_Delivery":{"sourceName":"Rack Delivery","name":"杠铃架递送动作","instructions":["此钻头教人把巴铃送到肩膀的架子位置。 开始在稻草人的位置上握着一根棍子, 上面的手臂与地板平行, 前臂挂在地上。 使用钩柄, 用手指套在拇指上 。","开始旋转吧台周围的肘,把吧台送到肩膀上。当你的肘向前,放松你的控制。肩膀应该长长,为吧台提供一个架子,它应该轻轻地接触喉咙。","酒吧必须时刻紧紧靠近身体,因为任何距离的重负都会导致不必要的碰撞。 随着移动的平稳,速度和负荷在向前推进之前会增加。"],"instructionStatus":"complete"},"Rack_Pull_with_Bands":{"sourceName":"Rack Pull with Bands","name":"架上拉使用弹力带","instructions":["设置在电源架上, 插针上有条条。 插针应该设置在理想的点上; 就在膝盖下方, 就在上面, 或者在大腿的中间位置。 把带子绑在架子的底部, 或者用哑铃固定它们。 把另一端绑在棍子上。 您可能需要掐住绳子, 才能保持张力 。","将自己放在杆子上, 位置要适中。 您的脚应该处于臀部、 肩膀宽度、 背部和臀部下方, 才能触动大腿。 由于体重通常很重, 您可以使用混合的握手、 钩柄或用带子来帮助保持重量 。","头朝前看, 伸展到臀部和膝盖, 拉起重量直到锁定。 当您完成运动时, 一定要拉起肩膀。 将重量回到针上并重复 。"],"instructionStatus":"complete"},"Rack_Pulls":{"sourceName":"Rack Pulls","name":"架上硬拉","instructions":["设置在铁杆的电杆上。 钉子应该设置在理想的位置上; 就在膝盖下方, 就在上面, 或者在大腿中间的位置上。 脚应该放在你的臀部下, 肩膀宽度下, 背部弯曲, 臀部后部, 来触碰大腿。 由于重量通常很重, 您可以使用混合的握柄, 钩柄, 或者用皮带来扶住大腿。","头朝前看,从臀部和膝盖伸展,拉起重量,直到锁定。当你完成运动时,一定要拉起肩膀。","把重量还到针上再重复一遍"],"instructionStatus":"complete"},"Rear_Leg_Raises":{"sourceName":"Rear Leg Raises","name":"后侧腿部平举","instructions":["把双手放在锻炼垫上。你的头应该向前看,膝盖的弯曲应该形成一个90度角的角。这将是你的起始位置。","膝盖和臀部应该都伸长 重复重复5 -10次,然后切开两边"],"instructionStatus":"complete"},"Recumbent_Bike":{"sourceName":"Recumbent Bike","name":"卧式健身车","instructions":["首先坐上健身车，并根据身高调整座椅。","从菜单中选择所需模式，必要时先踩踏启动。可使用手动模式或选择预设程序。通常可输入年龄和体重来估算运动消耗；训练过程中可调整阻力，也可握住把手监测心率，帮助控制训练强度。","速成的自行车可以提供方便、心血管治疗,并且影响比其他活动小。 150磅的人将以中速速度将230卡路里循环燃烧30分钟,而卡路里为450卡路里或更多。"],"instructionStatus":"complete"},"Return_Push_from_Stance":{"sourceName":"Return Push from Stance","name":"站姿回推","instructions":["这次演习你需要一个搭档","开始运动 2或3点姿势。","在信号处,移动到一个位置 从你的伙伴接收通行证。","用两只手抓住药球 然后马上扔回去给你的搭档","您可以通过运行不同的路径来修改这个钻头 。"],"instructionStatus":"complete"},"Reverse_Band_Bench_Press":{"sourceName":"Reverse Band Bench Press","name":"反向弹力带辅助卧推","instructions":["将长椅放在电源架内, 边框设置在正确的高度 。 开始将带固定在带钉上或架顶上。 确保您在带子下的位置正确。 将另一端附加到巴铃上 。","躺到凳子上, 蹲在脚下, 弯腰。 用吧台来支撑你的体重, 把肩膀从凳子上抬起来, 把肩部的刀片挤在一起。 用脚把陷阱推到凳子里。 在整个运动中保持紧身姿势。 无论你握得多么宽, 它应该覆盖在棍子上的戒指上。","从架上取下杠铃时不要让肩部前伸。用力握紧杠铃，想象将杠铃向两侧拉开。将杠铃下放至下胸部或上腹部，始终保持杠铃、手腕和肘部处于同一直线。","杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"complete"},"Reverse_Band_Box_Squat":{"sourceName":"Reverse Band Box Squat","name":"反向弹力带箱式深蹲","instructions":["开始在一个电源架上, 在您后面的适当高度设置一个盒子。 设置带子, 或放在带子上, 或绑在架子顶上, 确保在蹲下时它们会直接在吧台上方。 将另一端绑在栏子上 。","先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，动作结束后注意将杠铃安全放回架上。"],"instructionStatus":"complete"},"Reverse_Band_Deadlift":{"sourceName":"Reverse Band Deadlift","name":"反向弹力带硬拉","instructions":["将条设置在电源架中。 将带子附加到架子顶部, 使用带子钉或框本身。 将带子的另一端附加到条子上 。","接近吧台, 使它居于你的脚上。 您的脚应该与臀部宽度相隔。 按肩部宽度按下臀部, 使肩部的刀片能够伸展。 通常, 您会用上手握住, 或者用上下抓紧重的套件。","用你的脚和握手, 深呼吸, 低低你的臀部, 弯下膝盖, 直到你的腿接触吧台。 向前看, 保持你的胸和背部弯曲, 并开始开车穿过高跟鞋, 把重量向上移动 。","杠铃经过膝盖后，主动向后拉杠，同时夹紧肩胛骨并将髋部向前顶。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"complete"},"Reverse_Band_Power_Squat":{"sourceName":"Reverse Band Power Squat","name":"反向弹力带力量深蹲","instructions":["开始在电源架上, 在适当的高度设置针和条。 在装入条后, 用钉子或框本身将带子附加到架子顶部。 将带子的另一端附加到条子上 。","开始在酒吧下面, 并放置在肩膀的后面。 将肩部刀片放在一起, 将肘部往前旋转, 试图弯下肩膀。 从架子上移开栏杆, 在你的下背上竖起一个紧的拱门, 并回到位置上 。 将双脚放宽一些, 使背部、 臀部、 吸附器和子更加强调 。","保持头朝前。 背部、 肩膀和核心紧紧, 将膝盖和臀部推开, 开始下降。 请尽量用臀部坐好。 理想的情况是, 您的臀部应该与地面垂直。 下巴的位置需要更大的躯干, 才能把头放在高跟鞋上。 继续直到你打破平行, 也就是臀部的折痕与膝盖的顶部一致 。","重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"complete"},"Reverse_Band_Sumo_Deadlift":{"sourceName":"Reverse Band Sumo Deadlift","name":"反向弹力带相扑硬拉","instructions":["开始在电源架内的地板上装上条。 将带子绑在架子顶部, 使用钉子或框本身。 将另一端附加到巴铃上 。","走向铁棒, 使铁棒交叉到脚中间。 脚应该放得非常宽, 靠近颈圈 。 手臂应该直接放在肩膀下, 在腿里, 你可以用绳索握住, 混合握住, 或者钩钩握住。 放松肩膀, 肩膀实际上会拉长你的手臂 。","深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"complete"},"Reverse_Barbell_Curl":{"sourceName":"Reverse Barbell Curl","name":"反向杠铃弯举","instructions":["手掌要朝下,手掌要伸直,这是你的起步位置。","保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Barbell_Preacher_Curls":{"sourceName":"Reverse Barbell Preacher Curls","name":"反向杠铃牧师凳弯举","instructions":["用肩膀宽度和手掌来抓取一个“EZ”棒。","现在把双臂的上半部分放在传教士的座椅上, 并延长你的双臂。 这将是你的起点。","呼吸的时候,用二头肌把重量卷起来,直到你的两头肌完全合合好,巴铃在肩高处。在合同位置上用力挤一下两头肌。","当你呼吸的时候,慢慢降低巴铃 直到你的上臂被伸展, 和二头肌被完全拉伸。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Cable_Curl":{"sourceName":"Reverse Cable Curl","name":"反向绳索弯举","instructions":["举起手来, 举起头来, 手举起来, 手握紧紧紧紧贴在低滑轮上, 手持伸缩( 手握手 ) , 肩抱宽度 。 也请确保手肘紧紧贴着扭动。 这将是你的起步位置 。","保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Crunch":{"sourceName":"Reverse Crunch","name":"反向卷腹","instructions":["趴在地上,双腿伸展,手伸到身上,手伸在地上,双臂应固定,以利整个锻炼。","腿抬起来,大腿与地板垂直,双脚与地板平行。这是起步位置。","在吸入时,把腿向躯干移动,把骨盆向后卷,把臀部从地上抬起来。在运动结束时,你的膝盖将触摸你的胸部。","保持收缩一秒钟, 移动你的腿 回到起始位置,同时呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Flyes":{"sourceName":"Reverse Flyes","name":"反向飞鸟","instructions":["首先,你们要坐在一个长椅上,胸部和腹部都紧紧地对着腹部。两手中,要用手掌对着手。","把前面的手臂伸直到长凳的角度。 腿应该固定, 用脚趾的球施压。 这是起步位置 。","保持肘部的小弯曲, 在呼气时将重量移开( 移到侧面) 。 提示: 试着挤压肩部的刀片, 以便取得最佳效果 。","手臂应举高,直到与地板平行。","感受一下收缩 慢慢降低重量 回到起点 吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Flyes_With_External_Rotation":{"sourceName":"Reverse Flyes With External Rotation","name":"反向飞鸟接外旋","instructions":["首先,躺在一个30度角的长凳上,胸和腹都紧紧地压在长椅上。","每只手都要有哑铃,手掌朝地朝下。你的手臂应该放在你面前,以便与凳子的角垂直。提示:肘部应稍弯曲。双腿应固定,用脚趾的球压住(脚跟不应触碰地板),这是起步位置。","保持手肘的轻弯 将重量移开 以弧线运动的方式相互移开 一边呼气","当你举起重量时,你的手腕应该外转90度,以便从手掌向下(受孕)握到手掌对面(中立)握。提示:试着把肩部刀片挤在一起,以便从这一练习中取得最佳结果。","手臂应该抬高,直到头部平坦。","感受一下收缩 慢慢降低重量 回到起点 吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Grip_Bent-Over_Rows":{"sourceName":"Reverse Grip Bent-Over Rows","name":"反向握距屈过顶划船","instructions":["你们应当站立,应当握着压住的手,","稍微弯下膝盖, 把你的躯干往前抬, 弯腰, 背部保持直直, 直到它几乎与地板平行。 提示 : 请确保头部保持高高。 barbell 应该直接挂在你的前面, 当你的手臂 挂在地板上, 和你的躯干上。 这是你的起始位置 。","在保持躯体固定状态的同时, 抬起气管, 保持肘部靠近身体, 并且不要用前臂做任何事, 除了保持重量。 在顶部合同位置, 挤压后肌肉, 并保持一秒钟 。","吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Grip_Triceps_Pushdown":{"sourceName":"Reverse Grip Triceps Pushdown","name":"反向握距肱三头肌绳索下压","instructions":["以在高滑轮机上设置条附件(straight 或 e-z)为起点。","面对铁棒附件, 请用手掌在肩膀宽度上对齐抓住它。 使用绳子将绳子拉低, 直至手臂完全伸展。 提示 : 肘子应该放在两侧, 双脚应该分开。 这是起始位置 。","吸气时, 慢慢地将树棒的依附提升到与胸前对齐。 只有前臂应该移动, 肘/ 上臂应该随时固定在你身边 。","然后开始降低电缆棒 回到原始的盯着位置 同时呼气 并连接三叉戟硬体。","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Hyperextension":{"sourceName":"Reverse Hyperextension","name":"反向挺身","instructions":["在加载适当重量后将脚放在垫间。 躺到顶部, 允许臀部挂在背部, 同时握住把手以保持位置 。","开始运动, 伸动臀部, 拉起腿向前。","通过延长臀部、踢腿来反转运动。非常重要的是,不要在运动上过度延伸臀部,停止全部运动。","再伸动臀部,把马车开到最远","按目标次数重复。"],"instructionStatus":"complete"},"Reverse_Machine_Flyes":{"sourceName":"Reverse Machine Flyes","name":"器械反向飞鸟","instructions":["将把手调整至反向飞鸟的起始位置，选定重量，调整座椅使把手与肩部等高。掌心朝内握住把手。","沿半圆弧线向身体两侧及后方拉开双手，收缩三角肌后束。","保持肘部微屈，主要通过肩关节完成动作。","在后方顶峰位置短暂停顿，再缓慢将把手放回起始位置。"],"instructionStatus":"complete"},"Reverse_Plate_Curls":{"sourceName":"Reverse Plate Curls","name":"反向杠铃片弯举","instructions":["首先,先用两只手和两只手紧紧的加权板块来开始。 使用直截了当的握手( 手朝下) , 并确保你的手指抓住盘子的粗糙一面, 而拇指抓住平滑的一面 。 注意: 最好的结果是, 在11: 00和1: 00的位置上抓住加权板块 。","你的双脚应该相互隔开 重量板应该靠近腹股沟区域","慢慢地抬起盘子,保持肘部和上臂的固定状态,直到你的两肢和前臂在呼气时触碰。 盘子应该与你的躯体保持平衡。","感觉一下收缩 开始降低重量 回到起点,同时吸入","按建议次数重复。"],"instructionStatus":"complete"},"Reverse_Triceps_Bench_Press":{"sourceName":"Reverse Triceps Bench Press","name":"反向肱三头肌卧推","instructions":["坐在平板凳上。用紧紧的、压紧的握紧的(肩部宽度),将铁棒从架子上举起,用手臂锁在前面,伸到地板上,这是你的起步位置。","当你呼吸的时候,慢慢下来,直到你感觉到你的中胸的吧台。提示:相对于普通的板凳压力,要保证肘部随时靠近躯体,以便最大限度地增加三头肌的参与。","顶峰停留一秒后，呼气并用肱三头肌发力，将杠铃推回起始位置。手臂伸直后保持一秒，再缓慢下放。注意：下放时间至少应是推起时间的两倍。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Rhomboids-SMR":{"sourceName":"Rhomboids-SMR","name":"菱形肌自我肌筋膜放松","instructions":["趴在地上,把泡沫卷放在上背下 交叉手臂,抬起肩膀,这是你的起步位置","将臀部从地上抬起, 将重量放在泡沫卷上。 将重量一次移到一边, 翻过中间和上背。 将紧张点暂停10- 30 秒 。"],"instructionStatus":"complete"},"Rickshaw_Carry":{"sourceName":"Rickshaw Carry","name":"农夫架搬运","instructions":["将框架放在起始点, 并用适当的重量装载 。 站在框架的中心, 首先是握住手柄, 开车穿过高跟鞋来抬起框架 。 确保你的胸部和头部都抬起来, 背部是直的 。","立即用快速控制的步骤开始快速行走。 保持胸前和前方, 并确保您继续呼吸。 在您到达终点后, 将框架移到地面 。"],"instructionStatus":"complete"},"Rickshaw_Deadlift":{"sourceName":"Rickshaw Deadlift","name":"农夫架硬拉","instructions":["以想要的重量装入框架 。 将您自己置于把手中间 。 您的脚应该与臀部宽度相距。 弯腰抓住把手, 允许您的肩部刀片延展 。","用你的脚和握手,大口呼吸,然后低低臀,弯下膝盖。向前看,胸胸抬高,后弯曲,然后从高跟鞋上开始,把重物往上移动。当重量上升的时候,拉起肩部的刀片,当你把臀部往前推的时候。","弯下臀部引向地面 降低体重"],"instructionStatus":"complete"},"Ring_Dips":{"sourceName":"Ring Dips","name":"吊环臂屈伸","instructions":["每只手都戴个戒指 然后跳个小跳 帮你把手臂锁在起步位置","开始是伸展肘部, 降低身体直到手臂断下90度。 避免挥动, 并保持良好的姿势 整个下降。","把肘部伸长 使自己回到起步位置 倒转运动","按目标次数重复。"],"instructionStatus":"complete"},"Rocket_Jump":{"sourceName":"Rocket Jump","name":"火箭跳跃","instructions":["开始放松姿势 肩膀宽度分开 手臂紧贴身体","开始移动,蹲下半个半路 并尽可能的反弹","全力伸展身体 尽可能地伸展到高空"],"instructionStatus":"complete"},"Rocking_Standing_Calf_Raise":{"sourceName":"Rocking Standing Calf Raise","name":"摇摆站姿提踵","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 开始将酒吧设置在与您的高度最匹配的架子上。 一旦选择正确的高度, 并且将酒吧装满, 将它踩在吧台下, 并放在你肩膀的背上( 略低于颈部 ) 。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用肩部宽度中等的姿势将腿部定位。 保持头部向上看会使你失去平衡。 还要保持直背, 膝盖保持稍微弯曲; 永远不要锁定。 这将是你的起点 。","抬高脚跟, 尽量把脚踝伸高, 并伸展你的小腿。 确保膝盖随时保持固定。 任何时候都不要弯曲( 除了我们定位时最初创造的轻微弯曲) 。 在你开始下沉之前, 请先保持一秒钟的约定位置 。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","现在把你的脚趾举起来 将小腿前的肌肉绑起来 当你呼吸的时候","等一等 呼吸的时候把他们带回来","按建议次数重复。"],"instructionStatus":"complete"},"Rocky_Pull-Ups_Pulldowns":{"sourceName":"Rocky Pull-Ups/Pulldowns","name":"洛基式引体/下拉","instructions":["采用宽握距正握引体向上杆。","双臂向前伸直，按选定握距握住杠铃。躯干向后倾约30°，腰背自然伸展、挺胸。这是起始姿势。","向下后拉肩部和上臂，将躯干拉起，直到横杆接近上胸部。发力时呼气。到达收缩位置时主动挤压背部肌肉。躯干保持稳定，主要由手臂完成拉动；前臂只负责握住横杆。","顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。","现在重复上面描述的同样的动作, 但这次你的躯体会一直保持直线, 当您向上时, 酒吧会触摸颈部的后部, 而不是上胸 。 提示 : 用头稍微向前倾斜, 因为它会帮助您正确执行这部分练习 。","一旦你回到了起点,请重复练习,在程序里重复规定的数量。"],"instructionStatus":"complete"},"Romanian_Deadlift":{"sourceName":"Romanian Deadlift","name":"罗马尼亚硬拉","instructions":["双手握住杠铃，站稳后保持膝盖微屈，背部自然挺直。","以髋关节为主向后推臀，杠铃贴近腿部向下移动。","当腘绳肌出现明显拉伸感时停止下放，不要为了追求幅度而弓背。","收紧臀部和大腿后侧，伸髋站回起始位置。","按计划次数重复，保持动作平稳可控。"],"instructionStatus":"complete"},"Romanian_Deadlift_from_Deficit":{"sourceName":"Romanian Deadlift from Deficit","name":"垫高起始罗马尼亚硬拉","instructions":["开始站立时, 手伸直地站在你面前。 您可以站在一个高端的平台上, 增加运动范围 。","开始是稍微伸动膝盖,然后伸动臀部,尽可能把臀部往后移动,尽可能地降低肌肉。 背部应始终保持绝对伸展,巴子应保持与腿的接触。 如果这样做得当,腿部应感到高度紧张。","倒转动议 回到起点。"],"instructionStatus":"complete"},"Rope_Climb":{"sourceName":"Rope Climb","name":"爬绳","instructions":["用双手抓住绳子 抓住绳子","用脚捏绳子,用手臂尽可能高地抓住绳子","把绳子从你的脚上松开 举起手来 跪在胸前","将脚放在绳子上,然后站起来抓住绳子。继续直到你到达绳子的顶部。","放下你的脚,放松你的脚 绳子上,当你滑下来 用手在手上运动。"],"instructionStatus":"complete"},"Rope_Crunch":{"sourceName":"Rope Crunch","name":"绳索卷腹","instructions":["跪在有绳子的电缆系统前面","选择适当的重量后,用双手抓住绳索,双手伸到上面。你的躯体应该直立地站在起步位置。","开始,在脊椎灵活, 试图把你的肋骨笼 在你的腿 当你拉电缆下来。","暂停在运动的底部, 然后慢慢回到起点。","这些都可以用曲折来完成 也可以用侧面来完成"],"instructionStatus":"complete"},"Rope_Jumping":{"sourceName":"Rope Jumping","name":"绳索跳跃","instructions":["按住每只手的绳子的尽头。 将绳子放在地上。 举起手来, 将绳绳子放在头顶上, 把它带到前面。 当绳子到达地上时, 跳过它。 找到一个可以保持的良好转动速度。 可以使用不同的速度和技巧来引入变换 。","跳绳是令人兴奋的,挑战你的协调,需要大量精力。 150磅的人将燃烧350卡路里跳绳30分钟,而运行的卡路里则超过450卡路里。"],"instructionStatus":"complete"},"Rope_Straight-Arm_Pulldown":{"sourceName":"Rope Straight-Arm Pulldown","name":"绳索直臂下压","instructions":["将绳子绑在高滑轮上,并选择重量。用双手把绳子拉开,然后用双手从滑轮上靠后几英尺。从臀部向前伸直,双臂伸展,这是你的起步位置。","保持你的手臂直, 伸展肩膀 拉绳下来你的大腿。","暂停在运动的底部, 挤压你的lats。","回到起始位置,不让重量完全停留在堆叠上。"],"instructionStatus":"complete"},"Round_The_World_Shoulder_Stretch":{"sourceName":"Round The World Shoulder Stretch","name":"肩部环绕拉伸","instructions":["站直,双腿站在一起, 握着身体棒或扫帚。","用比肩膀宽的手柄拉住臀部后面的杆子。你的手掌应该往下伸,拇指应该朝外伸。","慢慢地举起你的手臂 抬起你的头,不要强迫它,如果它变得很难提升。"],"instructionStatus":"complete"},"Rowing_Stationary":{"sourceName":"Rowing, Stationary","name":"划船机固定式","instructions":["首先, 请在划轮上坐好。 请确保您的脚跟在脚踏板底部舒适地休息, 并且安全地系好安全带 。 如果适用, 请选择您想要使用的程序 。 请在臀部上坐直并弯曲 。","使用划轮时有三步移动。 第一阶段是您在划轮上站出来的时候。 您的膝盖弯曲, 并靠在胸部上。 您的上部在保持良好的姿势的同时, 略微向前倾斜。 下一步, 将脚踏板按在脚踏板上, 伸展腿部, 将手伸展到上腹部, 并按手挤压肩膀, 以避免背部, 主要是用腿和臀部肌肉 。","恢复阶段只是调整你的手臂,弯下膝盖,并在你回到第一阶段时再次使你的身体向前。"],"instructionStatus":"complete"},"Runners_Stretch":{"sourceName":"Runner's Stretch","name":"跑者拉伸","instructions":["如果你站起来,把一条腿放在你身后 慢慢地把躯干降到地板上 就能轻松地进入这一段","把前面的脚跟放在地上(如果它抬起来,再往后挪一点)。","把手放在前腿的两侧。 为了得到更多的伸展, 将臀部推向天花板, 然后逐渐将臀部拉向地板。 您会拉伸后腿的臀部伸展和前面的臀部。"],"instructionStatus":"complete"},"Running_Treadmill":{"sourceName":"Running, Treadmill","name":"跑步跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。","TreadMills提供方便、心血管福利,通常影响比外出运行要小。 150磅的人每小时将燃烧450多卡路里,每小时8英里,持续30分钟。 在运行时保持适当的姿势,必要时只能握住手柄,例如,在卸载或检查心跳时。"],"instructionStatus":"complete"},"Russian_Twist":{"sourceName":"Russian Twist","name":"俄罗斯转体","instructions":["仰卧地面，屈膝，可将双脚固定在稳固物体下方或由同伴协助固定。","抬起上身，使躯干与大腿形成V形，双手交握并向身体前方伸出。","呼气，将躯干向右侧转动，双臂随躯干移动。","保持收缩一秒，控制回到中间，再以相同方式转向左侧，保持自然呼吸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Sandbag_Load":{"sourceName":"Sandbag Load","name":"沙袋负重","instructions":["要装载沙袋或其他物体,首先从装货平台的距离起,通常为50英尺。","开始抬起沙袋。 沙袋非常尴尬, 举起的方式可能因使用的具体沙袋而不同。 尽可能靠近沙袋, 穿过臀部和膝盖拉高。 通常不允许抬高 。","尽快移动到平台上, 并装入它, 穿透你的臀部, 膝盖和脚踝, 以尽可能高。 把它放在平台上, 确保它不会掉下来 。","返回开始位置 获取下一个沙袋, 并重复直到事件完成。"],"instructionStatus":"complete"},"Scapular_Pull-Up":{"sourceName":"Scapular Pull-Up","name":"肩胛引体向上","instructions":["控制一下拉拉吧台","从绞刑的位置上, 举起几英寸的身子, 而不是用手臂。 这样做时, 用相反的摇摆动作压压住你的肩膀。","运动完成后暂停,然后慢慢回到起点,然后再进行更多的重复。"],"instructionStatus":"complete"},"Scissor_Kick":{"sourceName":"Scissor Kick","name":"剪刀腿","instructions":["首先,你们要靠在地板上或运动垫上,双臂应伸展到两侧,手掌要朝下。请注意:双臂应始终保持固定。","膝盖稍微弯曲,腿抬高,脚跟离地约6英寸。这是起步位置。","左腿抬高到45度角 右腿降低到脚跟离地约2至3英寸","将右腿抬高并降低左腿, 以切换运动。 请记住在练习时要呼吸 。","按建议次数重复。"],"instructionStatus":"complete"},"Scissors_Jump":{"sourceName":"Scissors Jump","name":"剪刀跳","instructions":["膝盖弯曲 后膝几乎接近地面","确保前膝在脚的中线上。 伸展双腿, 尽可能高地跳, 挥动手臂升起。","尽可能地跳高, 切换腿的位置, 移动你的前腿到后面, 和后腿到前面。","当你着陆时,通过采用弹道姿势来吸收腿部的撞击,然后重复。"],"instructionStatus":"complete"},"Seated_Band_Hamstring_Curl":{"sourceName":"Seated Band Hamstring Curl","name":"坐姿弹力带腘绳肌弯举","instructions":["守住离地面很近的乐队 离地面还有几英尺远的长凳","坐在凳子上,从腿直开始,把乐队固定在脚踝后面","膝盖弯曲,脚朝长凳,你可能需要稍微靠后一点,以免踩到地板。","运动完成后暂停,然后慢慢回到起点。"],"instructionStatus":"complete"},"Seated_Barbell_Military_Press":{"sourceName":"Seated Barbell Military Press","name":"坐姿杠铃军事推举推举","instructions":["坐在军事记者座上,头部后面有一个酒吧,或者有一个观察器把酒吧交给你(用转子手铐更好),或者自己小心地拿起它。 提示:你的手柄应该比肩部宽,它应该从前臂和上臂之间产生一个90度角,随着巴铃的落下。","一旦你拿起正确长度的巴铃, 用锁住手臂的方式将酒吧举起头来。 按住肩部和头部前面一点。 这是你的起步位置。","你吸气的时候 慢慢地把酒吧降到锁骨上","呼气，将杠铃抬回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Barbell_Twist":{"sourceName":"Seated Barbell Twist","name":"坐姿杠铃转体","instructions":["首先坐在平板凳的尽头,大腿顶上放一个巴铃。你的脚应该相互分开。","用手掌朝下拉开吧台,确保你的手宽度大于肩膀宽度。开始举起巴铃,直到手臂完全伸展。","降低头部后面的巴铃 直到它沿你的脖子底部休息。这是开始的位置。","保持脚和头的固定状态, 将腰从侧向侧移动, 以便让腰部感到收缩。 只有腰部能让腰部从侧向右移动, 伸展或移动太远才能造成伤害 。 提示: 使用慢而有控制的运动 。","记住要呼吸,同时把你的身体扭到侧面 和在移动到起点时。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Bent-Over_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Seated Bent-Over One-Arm Dumbbell Triceps Extension","name":"坐姿屈过顶单臂哑铃肱三头肌伸展","instructions":["坐在平板凳的尽头,用一个中性手柄,用一只手拿一个哑铃。","稍微弯下膝盖,把身体往前抬,弯腰,背部保持直直,直到几乎与地板平行。要保证头部保持高高。","带哑铃的上臂应靠近躯干,并与之配合( 举起手来, 直至前臂指向地板, 当手握重量时)。 提示: 前臂和上臂之间应有90度角。 这是你的起始位置 。","保持上臂的固定状态, 当您呼气时使用三环来抬举重量, 直到前臂与地板平行, 整个手臂被延伸。 和许多其他手臂练习一样, 只有前臂动作 。","在顶部第二次收缩后 慢慢地把哑铃 降低到你吸入时的起点","按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Seated_Bent-Over_Rear_Delt_Raise":{"sourceName":"Seated Bent-Over Rear Delt Raise","name":"坐姿屈过顶后侧三角肌平举","instructions":["在平板凳前放几只傻铃","坐在长凳的尽头 双腿坐在一起 还有小腿后面的哑铃","弯腰,背部保持直,以捡起哑铃。手掌应该对着对方,当你们拾起时。这是你们的起步位置。","保持你的躯干向前和静止,手臂稍微弯曲在肘部, 将哑铃直接抬到侧面, 直到双臂平行在地板上。 当你举起重量时, 呼气。 (注意: 避免扭动躯干或把手臂带回来, 而不是侧面 )","顶端收缩一秒后，缓慢将哑铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Seated Bent-Over Two-Arm Dumbbell Triceps Extension","name":"坐姿屈过顶双臂哑铃肱三头肌伸展","instructions":["坐在平板凳的尽头 双臂都用中性手握着哑铃","稍微弯下膝盖,把身体往前抬,弯腰,背部保持直直,直到几乎与地板平行。要保证头部保持高高。","带有哑铃的上臂应靠近躯干,并与之配合(在前臂指向地板时,前臂应同地面平行) 提示:前臂与上臂之间应有90度角。这是你的起始位置。","保持上臂的固定状态, 当您呼气时, 使用三角形来提升重量, 直到前臂与地面平行, 整个手臂被延伸。 和许多其他手臂练习一样, 只有前臂动作 。","在顶部第二次收缩后 慢慢地把哑铃 降低到你吸入时的起点","按规定次数重复该动作。"],"instructionStatus":"complete"},"Seated_Biceps":{"sourceName":"Seated Biceps","name":"坐姿肱二头肌","instructions":["你们应当跪在地上,你们的配主站在你们后面。你们把手掌伸直,手掌伸直。你们的配主将为你们手腕,这是起步的姿势。","试图伸展你的肘部,而你的伙伴 阻止任何实际的行动。","10 - 20秒后, 放松你的手臂, 让你的伴侣轻轻地拉起你的手腕来拉伸你的两头肌。 一定要让您的伴侣知道什么时候可以拉长手臂来防止伤害或过度伸展 。"],"instructionStatus":"complete"},"Seated_Cable_Rows":{"sourceName":"Seated Cable Rows","name":"坐姿绳索划船","instructions":["使用低位滑轮划船器械及V形把手（掌心相对）。坐稳，双脚踩住踏板，膝关节微屈，不要锁死。","保持背部自然曲线，略向前倾并握住V形把手。","双臂伸直，躯干回到大致直立的位置，挺胸，感受背阔肌拉伸，作为起始姿势。","保持躯干稳定，呼气，将把手拉向腹部，肘部靠近躯干，主动收缩背部肌肉。停留一秒，然后吸气缓慢伸臂还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Seated_Cable_Shoulder_Press":{"sourceName":"Seated Cable Shoulder Press","name":"坐姿绳索肩推","instructions":["将重量调整为适当的份量, 请坐, 握住手柄 。 您的上臂应该大约为 90 度, 头部和胸部应该 上升 。 肘部也应该 弯到 90 级 。 这将是你的起始位置 。","从肘部伸展开始 按住你头上的把手","挂在顶部后, 把手返回起始位置 。 确保您在电缆上保持紧张 。","您也可以背着垫子和手来执行此项动作 。"],"instructionStatus":"complete"},"Seated_Calf_Raise":{"sourceName":"Seated Calf Raise","name":"坐姿提踵","instructions":["坐在机器上, 脚趾放在平台的下端, 并且提供高跟鞋。 根据本章开头选择您选择的脚趾位置( 前、 内、 外) 。","将您的下腿放在杠杆垫下, 需要根据您大腿的高度进行调整 。 现在将您的双手放在杠杆垫上, 以免它往前滑动 。","推高跟鞋 松开安全栏 轻轻地抬起杆子","慢慢地弯下脚踝,直到小腿完全被拉伸。","抬高脚跟,尽量把脚踝伸高, 尽量把小腿绑好,呼吸。 保持顶部收缩一秒钟。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Calf_Stretch":{"sourceName":"Seated Calf Stretch","name":"坐姿小腿拉伸","instructions":["直接坐到锻炼垫上","弯下膝盖,把脚放在地上 稳定躯体。","把另一条腿伸直 扭动脚踝","用一个带子,毛巾,或者你的手,如果你能够达到, 拉脚趾向你。保持10到20秒,然后切开两边。"],"instructionStatus":"complete"},"Seated_Close-Grip_Concentration_Barbell_Curl":{"sourceName":"Seated Close-Grip Concentration Barbell Curl","name":"坐姿窄握距集中式杠铃弯举","instructions":["坐在平板凳上,用巴铃或EZ棒在两腿之间坐在你前面。你的腿应该弯曲,脚放在地上。","使用手臂来拾起巴铃, 将上臂的后臂放在大腿顶部( 距离膝盖前大约三英寸半) 。 进行此项练习需要比肩部宽度更近的压握。 提示 : 您的手臂应伸展手臂, barbell 应该在地板上方。 这将是你的起始位置 。","将上臂固定在固定位置上, 当您在呼吸时将比塞普的重量卷起来。 只有前臂可以移动 。 继续移动直到您的比塞普完全签约, 哑铃处于肩膀水平 。 当您挤压比塞普时, 请将合同位置保持一秒钟 。","慢慢地开始把巴铃 回到你呼吸的起点。 提示: 随时避免摇摆动作 。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Dumbbell_Curl":{"sourceName":"Seated Dumbbell Curl","name":"坐姿哑铃弯举","instructions":["坐在平坦的长凳上,每只手都有一个哑铃,胳膊肘应该离躯体很近。","转动手掌,让他们面对你的躯体。这是你的起点。","在握住上臂固定时, 弯曲重量, 并开始扭动手腕, 一旦哑铃通过你的大腿, 手掌在运动结束时会朝前摆动 。 请确定您在呼吸时会把二头肌绑起来, 并确保只有前臂能动 。 继续运动, 直到您的二头肌完全收缩, 哑铃处于肩部水平 。 当您挤压两头肌时, 请将合同位置保持一秒钟 。","慢慢地开始把哑铃 带回起步位置 当你的呼吸,当你旋转手腕 回到中性控制。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Dumbbell_Inner_Biceps_Curl":{"sourceName":"Seated Dumbbell Inner Biceps Curl","name":"坐姿哑铃内侧弯举","instructions":["坐在平板凳的尽头,每只手都有一个哑铃,手伸直。肘部应该离躯体很近。","旋转手掌,使手向内对准中性位置。这是你的起始位置。","扶起上臂,把哑铃卷起来 抬起手掌,把前臂和外形保持一模一样","只有前臂才应该移动。 继续移动直到您的二头肌完全被连接, 哑铃在肩膀上。 当您挤压二头肌时, 请保持一秒钟的合同位置 。","慢慢地开始把哑铃带回你呼吸时的起点。 当你放下哑铃时,请记住旋转手臂,以便你能够回到中性控制状态。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Dumbbell_Palms-Down_Wrist_Curl":{"sourceName":"Seated Dumbbell Palms-Down Wrist Curl","name":"坐姿哑铃俯掌腕弯举","instructions":["先把两个哑铃放在地板上 放在平板凳前","坐在平板凳的边缘,双腿在肩部宽度之间。","你用手抓住两只哑铃,然后抬起两只耳臂,使你的前臂靠在大腿上,手掌朝下。手腕应挂在大腿的边缘。","呼气，向上弯曲手腕。","吸气时慢慢地将手腕降低到起始位置 。 请在这部分练习中确保吸入 。 提示: 您的前臂应保持固定, 因为手腕是进行此项练习所需的唯一动作 。","按建议次数重复。","完成后,只要把哑铃降低到地板上"],"instructionStatus":"complete"},"Seated_Dumbbell_Palms-Up_Wrist_Curl":{"sourceName":"Seated Dumbbell Palms-Up Wrist Curl","name":"坐姿哑铃仰掌腕弯举","instructions":["先把两个哑铃放在地板上 放在平板凳前","坐在平板凳的边缘,双腿在肩部宽度之间。","用手抓住两只哑铃,然后举起两只哑钟,以便你的前臂用手掌对着大腿休息。你的手腕应该挂在大腿的边缘。","呼气，向上弯曲手腕。","吸气时慢慢地将手腕降低到起始位置 。 请在这部分练习中确保吸入 。 提示: 您的前臂应保持固定, 因为手腕是进行此项练习所需的唯一动作 。","按建议次数重复。","完成后,只要把哑铃降低到地板上"],"instructionStatus":"complete"},"Seated_Dumbbell_Press":{"sourceName":"Seated Dumbbell Press","name":"坐姿哑铃推举","instructions":["抓住几只哑铃 坐在军事记者席上 或者有后背支持的公用长椅上 把哑铃放在大腿上","用你的大腿把哑铃弄上肩高 来一次把哑铃弄干净","旋转手腕,让手掌向前看。这是你的起始位置。","当你呼气时,把哑铃推到顶部","暂停一下 慢慢回到起点 吸气的时候","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Flat_Bench_Leg_Pull-In":{"sourceName":"Seated Flat Bench Leg Pull-In","name":"坐姿平板凳收腿","instructions":["坐在长凳上,双腿伸展在你面前,双臂伸到长凳两侧。你的躯体应该从长凳上向后倾斜45度角。这将是你的起步位置。","当你同时移动你的躯体靠近它们的时候, 跪在你的膝盖上。 当你们执行这个动作的时候, 呼气吧.","暂停一下 吸气时回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Floor_Hamstring_Stretch":{"sourceName":"Seated Floor Hamstring Stretch","name":"坐姿地板腘绳肌拉伸","instructions":["坐在垫子上,右腿伸展在你面前,左腿弯曲,脚放在右大腿上。","从臀部向前倾斜,伸到脚踝,直到腿部有伸展。请稍等15秒,然后为另一侧重复。"],"instructionStatus":"complete"},"Seated_Front_Deltoid":{"sourceName":"Seated Front Deltoid","name":"坐姿前三角肌","instructions":["坐在地上,双腿弯曲,你的伙伴站在你身后。把手伸直,手掌对着地。想把它们挪到你身后,就像你的助手握着手腕一样。这是你的起步位置。","保持你的肘直,试图移动 你的手臂在前面, 你的伴侣轻轻限制你 防止任何实际行动10 -20秒。","放松你的肌肉 让你的搭档轻轻地 增加肩膀和胸部的伸展"],"instructionStatus":"complete"},"Seated_Glute":{"sourceName":"Seated Glute","name":"坐姿臀部","instructions":["你 膝盖 弯曲 的 坐位 、 要 跨过 一 条 脚踝 、 你 的 伙伴 要 站 在 你 身后 . 现在 向前 倾斜 、 如 你 的伙伴 用 手 扶住 你 的肩膀 . 这 将 作 你 的 先行 位置","试图将你的躯体推回10 -20秒, 因为你的伴侣阻止了任何实际移动 你的躯体。","现在放松你的肌肉,因为你的伴侣 增加伸展, 轻轻地推动你的躯体向前10 -20秒。"],"instructionStatus":"complete"},"Seated_Good_Mornings":{"sourceName":"Seated Good Mornings","name":"坐姿早安式体前屈","instructions":["在电源架上设置一个盒子。 针针应该放在合适的高度。 开始放在横杆下, 放在肩膀的后部, 而不是在陷阱上。 将肩部的刀片挤在一起, 将肘部往前旋转, 试图弯曲肩膀的栏。","从架子上移开栏杆, 在你的下背上竖起一个紧的拱门。 保持头朝前。 背部、 肩膀和核心紧紧, 将膝盖和臀部推出来, 开始下降 。 坐好臀部, 直到你坐在盒子上 。 这将是你的起点 。","保持条子的紧紧, 尽可能地弯下腰来。 如果您把钉子设置在平行处, 您不仅有安全性, 如果失败, 而且知道何时可以停止 。","暂停在针头上方 并逆转运动 直到你的躯体直立。"],"instructionStatus":"complete"},"Seated_Hamstring":{"sourceName":"Seated Hamstring","name":"坐姿腘绳肌","instructions":["你 的 腿 伸 展 、 使 你 的 同 伴 站 在 你 身 后 . 现在 向 前 倾 斜 、 如 你 的 合 伴 用 手 扶 住 肩 . 这 就 作 你 的 先 位","试图将你的躯体推回10 -20秒, 因为你的伴侣阻止了任何实际移动 你的躯体。","现在放松你的肌肉,因为你的伴侣 增加伸展, 轻轻地推动你的躯体向前10 -20秒。"],"instructionStatus":"complete"},"Seated_Hamstring_and_Calf_Stretch":{"sourceName":"Seated Hamstring and Calf Stretch","name":"坐姿腘绳肌及小腿拉伸","instructions":["绕圈带、绳子或带子绕一英尺,两条腿都长着,这是你的起步位置","稍稍倾斜, 拉起腰带, 将脚趾往后拉。 保持这个位置 10 - 20 秒, 然后与另一条腿重复 。"],"instructionStatus":"complete"},"Seated_Head_Harness_Neck_Resistance":{"sourceName":"Seated Head Harness Neck Resistance","name":"坐姿头带颈部抗阻","instructions":["把脖子绑在平板凳的尽头。一旦你选择了重量,就坐在平板椅的尽头,双脚宽于肩部宽度。你的脚趾应该注意。","慢慢地向前移动你的躯体, 直至它几乎与地板平行。 使用两只手, 稳妥地将脖子绑在头上。 提示 : 确保重量仍然躺在地板上, 以防止颈部出现任何压力 。 现在用双手抓住重量, 并举起你的躯体直到它几乎与地面垂直 。 注意: 您的头部和躯体需要稍微倾斜才能进行此项操作 。","现在把双手放在膝盖上 这是起步位置","慢慢地低低脖子 直到下巴在呼吸时 抚摸胸部的上部","在呼气的时候,把你的脖子 回到起点。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Leg_Curl":{"sourceName":"Seated Leg Curl","name":"坐姿腿弯举","instructions":["按身高调整器械滚垫，坐好并将背部贴紧靠背。","将小腿后侧靠近踝部的位置放在活动滚垫上，固定大腿上方的压腿垫，双手握住侧把手，双腿向前伸展，脚尖自然朝前。","呼气，屈膝将滚垫尽可能向大腿后方拉动，保持躯干稳定，顶峰停留一秒。","吸气，缓慢恢复起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Seated_Leg_Tucks":{"sourceName":"Seated Leg Tucks","name":"坐姿收膝","instructions":["坐在长凳上,双腿伸展在你面前,双臂伸到长凳两侧。你的躯体应该从长凳上向后倾斜45度角。这将是你的起步位置。","当你同时移动你的躯体靠近它们的时候, 跪在你的膝盖上。 当你们执行这个动作的时候, 呼气吧.","暂停一下 吸气时回到起点","按建议次数重复。"],"instructionStatus":"complete"},"Seated_One-Arm_Dumbbell_Palms-Down_Wrist_Curl":{"sourceName":"Seated One-Arm Dumbbell Palms-Down Wrist Curl","name":"坐姿单臂哑铃俯掌腕弯举","instructions":["坐在平板凳上 右手拿着哑铃","双脚平放地面，间距略宽于肩。","右前臂靠在右上大腿上部,手掌靠下。提示: 手腕的后部要放在膝盖上。 这将是你的起点。","尽量把哑铃放下来 紧紧抓住哑铃 吸气","现在尽可能地把哑铃卷高, 尽可能地收缩前臂和呼气。 在你再次收缩之前, 请保持收缩 。 Tip: 唯一的动作应该发生在手腕上 。","执行建议的重复次数,交换手臂并重复移动。"],"instructionStatus":"complete"},"Seated_One-Arm_Dumbbell_Palms-Up_Wrist_Curl":{"sourceName":"Seated One-Arm Dumbbell Palms-Up Wrist Curl","name":"坐姿单臂哑铃仰掌腕弯举","instructions":["坐在平板凳上 右手拿着哑铃","双脚平放地面，间距略宽于肩。","右前臂靠在右上大腿顶部,手掌举高。提示: 手腕的前部要放在膝盖上。 这将是你的起始位置 。","尽量把哑铃放下来 紧紧抓住哑铃 吸气","现在尽可能地把哑铃卷高, 尽可能地收缩前臂和呼气。 在你再次收缩之前, 请保持收缩 。 Tip: 唯一的动作应该发生在手腕上 。","执行建议的重复次数,交换手臂并重复移动。"],"instructionStatus":"complete"},"Seated_One-arm_Cable_Pulley_Rows":{"sourceName":"Seated One-arm Cable Pulley Rows","name":"坐姿单臂绳索滑轮划船","instructions":["要进入起始位置,先坐在机器上, 把你的脚放在前台或十字栏上, 保证你的膝盖稍微弯曲, 而不是锁上。","当你保持背部的自然对齐 并抓住左臂的单把手系紧","手臂伸展后拉回, 直到你的脚部有90度角。 你的背部应该稍微伸直, 胸口应该伸直。 当你扶着前面的吧台时, 你应该感觉很宽。 右臂可以被腰部保持。 这是运动的起始位置 。","保持躯干固定, 拉回把手向你的躯干, 同时保持手臂靠近它 当你旋转手腕的时候, 你的手在腹部的时候, 它处于中性的位置 。 当您进行运动的时候, 呼吸一下。 在那个时候, 您应该用力挤压你的后肌肉 。","保持收缩一秒钟, 慢慢回到原来的位置, 呼吸。 提示 : 当您回到起始位置时, 请记住旋转手腕, 以便棕榈树再次向下 。","重复建议的重复次数,然后用右手进行相同的移动。"],"instructionStatus":"complete"},"Seated_Overhead_Stretch":{"sourceName":"Seated Overhead Stretch","name":"坐姿过顶拉伸","instructions":["直接坐到锻炼垫上","触摸你的脚底 与你的脚 在你的臀部前面六到八英寸。","一只手放在你旁边的地板上 另一只手放在你的头后面","把手肘抬到天花板上 将你的躯体伸到另一边"],"instructionStatus":"complete"},"Seated_Palm-Up_Barbell_Wrist_Curl":{"sourceName":"Seated Palm-Up Barbell Wrist Curl","name":"坐姿仰掌杠铃腕弯举","instructions":["用双手和手举起来,握着一个巴铃; 双手在肩膀宽度上拉开。","双脚平放地面，间距略宽于肩。","左手伸出来,把前臂放在大腿顶上,手掌举高。提示:手腕前部要放在膝盖上,这是你的起步位置。","尽量降低吧台,同时吸气和保持紧握。","现在,在伸展前臂和呼气时,尽可能高地弯曲杆。将收缩放在顶部一秒钟,Tip:只有手腕才能动。"],"instructionStatus":"complete"},"Seated_Palms-Down_Barbell_Wrist_Curl":{"sourceName":"Seated Palms-Down Barbell Wrist Curl","name":"坐姿俯掌杠铃腕弯举","instructions":["用手和手朝下握个巴铃; 手在肩膀宽度上拉开。","双脚平放地面，间距略宽于肩。","左手伸出来,把前臂放在大腿上部,手掌放下。提示:手腕的后部放在膝盖上,这是你的起步位置。","尽量降低吧台,同时吸气和保持紧握。","现在,在伸展前臂和呼气时,尽可能高地弯曲杆。将收缩放在顶部一秒钟,Tip:只有手腕才能动。"],"instructionStatus":"complete"},"Seated_Side_Lateral_Raise":{"sourceName":"Seated Side Lateral Raise","name":"坐姿侧向侧平举","instructions":["举几只哑铃,坐在平板凳的尽头,双脚固定在地上。用手掌把哑铃拿住,双臂靠在两侧,这是你的起步位置。","保持躯干固定( 不摇动 ) , 把 哑铃 举到你 的 一边 , 手肘 稍微弯曲 , 双手 稍微向前倾斜 , 好像 倒在 玻璃里 。 继续 向上 , 直到 你 的 手臂 与 地板 平行 。 当您执行 此动作 时 呼气 , 在顶部 暂停一下 。","吸气时把哑铃慢慢降低到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Triceps_Press":{"sourceName":"Seated Triceps Press","name":"坐姿肱三头肌推举","instructions":["坐在长凳上,背靠着,用两只手抓住一个哑铃,然后将它握在肩膀上。提示:一个更好的办法是,有人把它交给你,特别是当它非常重的时候。抵抗应该用拇指放在你的手掌上。手掌应该朝内,这是你的起步位置。","将上臂紧贴头部,垂直放在地上,将阻力降低到头部后部半圆形运动,直到前臂触摸到两肢。提示:上臂应保持静止,只有前臂应动。当你迈出这一步时,呼吸。","用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Seated_Two-Arm_Palms-Up_Low-Pulley_Wrist_Curl":{"sourceName":"Seated Two-Arm Palms-Up Low-Pulley Wrist Curl","name":"坐姿双臂低位绳索仰掌腕弯举","instructions":["把长凳放在有巴铃或EZ Curl附件的低滑轮机前面。","把长凳移得足够远,这样,当你把把手伸到大腿顶部时,就会在电缆上产生,因为重量堆叠正在移动。","现在用两只手握住手柄 手掌举起来 用肩臂握住","后退,坐在长凳上 脚肩膀宽度相隔, 牢牢地在地板上。","把前臂放在大腿上 手腕的背部放在膝盖上","尽量降低吧台,同时吸气和保持紧握。","现在在收缩前臂时尽可能地把吧台卷高。 提示: 只有手腕可以移动, 而不是前臂 。","顶部第二次收缩后 回到你吸气时的起点","按建议次数重复。"],"instructionStatus":"complete"},"See-Saw_Press_Alternating_Side_Press":{"sourceName":"See-Saw Press (Alternating Side Press)","name":"跷跷板式交替侧推","instructions":["用一只手抓个哑铃 站起来","将哑铃移到胸前/肩上,然后旋转手腕,使手掌朝你方向移动,好像你准备执行阿诺德出版社。这是你的起步位置。","现在,当手腕旋转时,开始伸展左臂,使手掌向前移动。 手肘在抬举重量时也应伸出来。 同时, 你也会从臀部弯曲到对面。 提示: 如果您的动作正确, 应该看起来像您试图在身体右手侧伸展一些头部, 但用左手。 当您进行动作时, 呼吸 。","一旦你到达顶部位置 呼吸。然后,随着重量 完全延伸 上面,你弯到你的右手侧, 开始向左移动。","按建议次数重复。"],"instructionStatus":"complete"},"Shotgun_Row":{"sourceName":"Shotgun Row","name":"霰弹枪式划船","instructions":["在低线上加一个把手。","选择正确重量后, 以宽阔的姿势向后站几英尺。 您的手臂应该伸展, 肩膀应该向前。 这将是你的起始位置 。","举起手来,拉起肩膀,伸动肘部。拉起手腕,把手掌向上翻转。","短暂停顿后，回到起始位置。"],"instructionStatus":"complete"},"Shoulder_Circles":{"sourceName":"Shoulder Circles","name":"肩部绕环","instructions":["肩膀放松 手臂放松 肩膀放松 肩膀放松 肩膀轻轻地 肩膀向前 向上 向后 向下","反转方向。 您可以同时交替肩膀或同时交替进行此项练习 。"],"instructionStatus":"complete"},"Shoulder_Press_-_With_Bands":{"sourceName":"Shoulder Press - With Bands","name":"肩推使用弹力带","instructions":["首先,站在一个练习带上,让紧张状态从手臂开始。拉住把手,举起手来,使两侧的手都肩高。","旋转手腕,使手掌朝前看。你的手肘应该弯曲,上臂和前臂要排到躯干上。这是你的起始位置。","当你呼气的时候 把手举起来 直到你的手臂完全伸高"],"instructionStatus":"complete"},"Shoulder_Raise":{"sourceName":"Shoulder Raise","name":"肩部平举","instructions":["把手伸到一边 肩膀抬到耳朵上 然后往后退"],"instructionStatus":"complete"},"Shoulder_Stretch":{"sourceName":"Shoulder Stretch","name":"肩部拉伸","instructions":["左手伸过身体 直握着"],"instructionStatus":"complete"},"Side-Lying_Floor_Stretch":{"sourceName":"Side-Lying Floor Stretch","name":"侧向仰卧地板拉伸","instructions":["先躺到左边 左膝弯曲 以稳住你的肌肤","右腿伸直,右脚放在左后方的地板上。右手伸直头部,轻轻拉伸右手腕,伸展身体的整个右侧。切换侧面。"],"instructionStatus":"complete"},"Side_Bridge":{"sourceName":"Side Bridge","name":"侧向臀桥","instructions":[],"instructionStatus":"none"},"Side_Hop-Sprint":{"sourceName":"Side Hop-Sprint","name":"侧向跳跃冲刺","instructions":["站在锥形或障碍物的一边。","开始钻探 绕过障碍物 跳出着陆 回到你开始的地方","尽快跳到一个指定号码或重复,然后在降落最后跳时短距离冲刺完成这个钻头。"],"instructionStatus":"complete"},"Side_Jackknife":{"sourceName":"Side Jackknife","name":"侧向两头起","instructions":[],"instructionStatus":"none"},"Side_Lateral_Raise":{"sourceName":"Side Lateral Raise","name":"站姿哑铃侧平举","instructions":["站直，双手各持一只哑铃，自然垂于身体两侧，掌心朝向身体。","保持躯干稳定，不摆动借力，肘部微屈，将哑铃向两侧抬起至手臂约与地面平行。手腕自然，避免强行内旋；抬起时呼气，顶端停留一秒。","吸气，缓慢将哑铃放回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Side_Laterals_to_Front_Raise":{"sourceName":"Side Laterals to Front Raise","name":"侧平举接前平举","instructions":["站着站着 站着别动一对哑铃 这是你的起点","肘部微屈，将重量沿身体前方抬至肩部高度，避免摆动或借力。","在运动的顶端 移动重量 在你的前面, 保持你的手臂延伸。","用控制动作降低重量","在接下来的重复中,将前面的重量提高到肩高,然后将重量向侧移动。","把重量降低到起始位置"],"instructionStatus":"complete"},"Side_Leg_Raises":{"sourceName":"Side Leg Raises","name":"侧向腿部平举","instructions":["站在椅子旁边, 你可以作为支持。 站在一条腿上。 这将是你的开始位置 。","保持你的腿直, 把它抬到最远的侧面, 并把它倒下来, 允许它穿过相反的腿。","重复这个摆动动作5 -10次 增加运动范围"],"instructionStatus":"complete"},"Side_Lying_Groin_Stretch":{"sourceName":"Side Lying Groin Stretch","name":"侧向仰卧腹股沟拉伸","instructions":["从右侧躺下来 右膝跪在前方 稳定躯体","头放在右手或肩膀上,左腿抬高,靠膝盖或脚后部。","左膝向左肩拉开左膝,同时按住脚或膝盖到地上。要拉紧这一伸展,请将左腿拉直。切开两侧。"],"instructionStatus":"complete"},"Side_Neck_Stretch":{"sourceName":"Side Neck Stretch","name":"侧向颈部拉伸","instructions":["从肩膀放松开始 轻轻地将头朝肩膀倾斜","用轻轻的拉伸头部的侧面"],"instructionStatus":"complete"},"Side_Standing_Long_Jump":{"sourceName":"Side Standing Long Jump","name":"侧向站姿长杠跳跃","instructions":["开始站在你的脚的臀部宽度分开 运动姿势。你的头和胸应该抬起来,膝盖和臀部稍微弯曲。这是你的起步位置。","向右倾斜 伸展臀部 膝盖 脚踝 跳入空中","陆地面对相同的方向 与你的脚臀宽度分开, 吸收冲击 通过你的下体。"],"instructionStatus":"complete"},"Side_To_Side_Chins":{"sourceName":"Side To Side Chins","name":"左右移动反手引体向上","instructions":["采用宽握距正握引体向上杆。","双臂伸展在你面前 握着大把的绳子 把你的躯体带回30度左右","拉起你的躯体, 向左靠, 直到酒吧几乎通过拉起肩膀和上臂来触摸你的上胸。 当您执行运动的这一部分时, 呼气 。 提示 : 集中力量挤压后部肌肉, 一旦你到达全部合同位置 。 上部的躯体应该保持静止, 因为它在空间中移动( 不摇动 ) , 只有手臂应该移动 。 前臂不应该做其他工作, 除了屏住栏外 。","收缩一秒钟后,吸气 当你回到起点。","现在, 拉起你的躯干, 并倾斜到右手边, 直到酒吧几乎通过拉起肩膀和上臂来触摸你的上胸口。 当您执行运动的这一部分时, 呼气 。 提示 : 集中力量挤压后部肌肉, 一旦你到达全部合同位置 。 上部的躯干应该保持静止, 因为它在空间中移动, 只有手臂应该移动 。 前臂不应该做其他工作, 除了屏住栏外 。","收缩一秒钟后,吸气 当你回到起点。","重复步骤 3-6 , 直到您为每侧执行规定的重复次数 。"],"instructionStatus":"complete"},"Side_Wrist_Pull":{"sourceName":"Side Wrist Pull","name":"侧向腕部拉伸","instructions":["这个伸展最能站立。 将左臂跨过身体的中线, 并将左手腕握在右手下, 放在臀部的顶部。 开始伸展, 左臂弯曲 。","慢慢拉直,拉拉,抬到肩膀高度,像图象一样。感觉这个伸展从你的背部开始,而不是肩膀, 不要拉太用力在肩膀关节上。切换侧面。"],"instructionStatus":"complete"},"Side_to_Side_Box_Shuffle":{"sourceName":"Side to Side Box Shuffle","name":"箱间左右滑步","instructions":["站在盒子的一边 左脚躺在盒子中间","开始跳到盒子的另一边,右脚降落在盒子上,左脚降落在地板上。","继续绕着盒子来回摇晃"],"instructionStatus":"complete"},"Single-Arm_Cable_Crossover":{"sourceName":"Single-Arm Cable Crossover","name":"单臂绳索夹胸","instructions":["首先把滑轮移到高位, 选择要使用的阻力, 并在每只手中取一个把手 。","手伸在前面的两只滑轮前面,抬起手来。你的头和胸应该抬起来,靠在前面,脚应该扭起来。这是你的起步位置。","左臂保持原位,右臂伸展到侧面,肘部保持稍微弯曲。右臂应该与身体垂直,大约肩部。","把你的手拉回身体的中线 回到起步位置","请稍候, 重复在对面的运动 。 继续前后交替重复次数 。"],"instructionStatus":"complete"},"Single-Arm_Linear_Jammer":{"sourceName":"Single-Arm Linear Jammer","name":"单臂直线推举机推举","instructions":["将条杆置入地雷或固定在拐角处。 将条杆加到适当的重量 。","举起栏杆,用一只手或两只手抬起肩膀。 采取一个宽大的姿势。 这将是你的起点 。","通过伸展肘部,按下重量来进行运动。 爆炸性地移动, 将臀部和膝盖完全伸展, 产生最大强度 。","回到起始位置。"],"instructionStatus":"complete"},"Single-Arm_Push-Up":{"sourceName":"Single-Arm Push-Up","name":"单臂俯卧撑","instructions":["开始在地上安放。 移动到一个支撑你的脚趾和一只手臂的位子上。 您的工作手臂应该直接放在肩膀下, 完全伸展。 您的腿应该伸展, 而对于这个动作, 您可能需要一个更宽的基座, 比起正常的俯卧撑, 您的脚可以更远的分开 。","保持好姿势,把手放在背后,这是你的起点","放下手肘,直到你触碰地面","慢慢下降,反向方向 伸展手臂回到起点"],"instructionStatus":"complete"},"Single-Cone_Sprint_Drill":{"sourceName":"Single-Cone Sprint Drill","name":"单锥桶冲刺训练","instructions":["这个钻头教人快速的脚步动作。 你需要一个锥体。 开始站在锥体旁边, 一只手背和一只手向前。","尽快砍下脚,用手臂挡住 围住锥子,用暴力的脚动起来","环绕锥形三次后休息"],"instructionStatus":"complete"},"Single-Leg_High_Box_Squat":{"sourceName":"Single-Leg High Box Squat","name":"单腿高箱深蹲","instructions":["将一个盒子放在架子上,将一个带子或绳子放在盒子上方。","站在它前面, 站到盒子上 完全站立的位置, 让你的另外一条腿没有支持。 保持乐队平衡 。","在同一条腿上上下上下,然后转向另一边。"],"instructionStatus":"complete"},"Single-Leg_Hop_Progression":{"sourceName":"Single-Leg Hop Progression","name":"单腿跳跃进阶训练","instructions":["在你面前排列一个锥形线。 假设一个轻松的站姿, 平衡在一条腿上。 抬起你的膝盖。 这将是你的起点 。","跳过去,跳起来 和降落同条腿 在锥形上。","用反跳跃从锥体跳到锥体","最后,转过身去 回到另一条腿上"],"instructionStatus":"complete"},"Single-Leg_Lateral_Hop":{"sourceName":"Single-Leg Lateral Hop","name":"单腿侧向跳","instructions":["站在锥形或障碍物的侧面 进入起步位置 膝盖稍微弯曲的腿上","首先,执行一个反跳跃 跳过锥形。","降落在你的跳腿上, 并立即反弹出来 通过跳回开始的位置。","继续来回走来走去"],"instructionStatus":"complete"},"Single-Leg_Leg_Extension":{"sourceName":"Single-Leg Leg Extension","name":"单腿腿屈伸","instructions":["请在机器上坐好, 并调整位置, 使您处于合适的位置 。 垫子应该与小腿的下部相对, 而不是与脚踝相接触 。 调整座位, 以便轴点与您的膝盖一致 。 请选择适合您能力的重量 。","保持良好的姿势, 完全延长一条腿, 暂停在运动的顶部。","回到起点,不要让体重停止, 保持肌肉紧张。","按目标次数重复。"],"instructionStatus":"complete"},"Single-Leg_Stride_Jump":{"sourceName":"Single-Leg Stride Jump","name":"单腿跨步跳","instructions":["站在一个盒子的侧面,你的内脚在上面, 靠近边缘。","开始将手臂向上摆动,当你推穿顶部腿时, 尽可能地往上跳, 试图将膝盖向上推。","陆地与你开始的位置相同 利用你的内腿减速撞击"],"instructionStatus":"complete"},"Single_Dumbbell_Raise":{"sourceName":"Single Dumbbell Raise","name":"单哑铃平举","instructions":["用两只手握住一个哑铃, 而不是把手柄。你的手臂应该伸展, 腰部应该被吊着。这是你的起步位置。","抬高重量,直到肩膀以上,保持手臂伸展。你的躯体和臀部应该在整个运动中保持固定。","回到起点,重复建议重复的次数。"],"instructionStatus":"complete"},"Single_Leg_Butt_Kick":{"sourceName":"Single Leg Butt Kick","name":"单腿后踢腿","instructions":["开始站在一条腿上,膝盖弯起,这是你的起步位置","使用反动跳跃, 向上移动 通过伸展的臀部,膝盖, 和脚踝 被绑的腿。","立刻伸动膝盖 用跳腿的脚跟摸你的屁股","将腿回到臀部和地面下的一个部分弯曲的位置。 你的反腿应该在整个钻头保持相对相同的位置。"],"instructionStatus":"complete"},"Single_Leg_Glute_Bridge":{"sourceName":"Single Leg Glute Bridge","name":"单腿臀桥","instructions":["仰卧地面，屈膝，双脚平踩地面。","抬起一条腿，将膝盖拉向胸部，另一脚保持支撑。","支撑脚蹬地，伸展髋部，使臀部离开地面。","在能控制的范围内充分伸髋，顶端短暂停顿，再缓慢回到起始位置。"],"instructionStatus":"complete"},"Single_Leg_Push-off":{"sourceName":"Single Leg Push-off","name":"单腿蹬伸","instructions":["站在地上,一脚躺在盒子上,脚跟靠近边缘。","用脚踩在盒子顶上 尽量抬高 伸展臀部和膝盖","地上的脚在盒子上方 另一只脚又回到起点"],"instructionStatus":"complete"},"Sit-Up":{"sourceName":"Sit-Up","name":"仰卧起坐","instructions":["趴在地上,把脚放在不动的东西下,或让伙伴抱住它们,你的腿应该弯在膝盖上。","把手放在头后面,用手指锁起来,这是起步位置","提高你的上身, 以便用你的大腿制造一个假想的V形状。 当进行这部分的锻炼时, 呼吸 。","一旦你感觉一下收缩, 将你的上身 回到开始位置,同时吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Sit_Squats":{"sourceName":"Sit Squats","name":"坐姿深蹲","instructions":["双脚与肩同宽站立，作为起始姿势。","屈膝屈髋，臀部向后坐，开始动作。","继续, 直到您已经蹲下过一段路程, 但都平行, 并快速地倒转运动, 直到您返回到起始位置 。 重复重复 5- 10 次 。"],"instructionStatus":"complete"},"Skating":{"sourceName":"Skating","name":"滑冰步","instructions":["滑冰是一种有趣的活动,可以有效地改善心血管呼吸机能和肌肉耐力,需要相对良好的平衡和协调,必须学习滑冰的基本原理,包括翻转和停转,并穿戴防护装置,以避免可能受伤。","你可以以舒适的速度滑冰30分钟。如果你想玩心脏游戏,请用间歇滑冰——每五分钟滑冰两分钟,用剩下的三分钟来恢复。 150磅的人通常会在30分钟内用舒适的速度滑雪约175卡路里,类似于快速行走。"],"instructionStatus":"complete"},"Sled_Drag_-_Harness":{"sourceName":"Sled Drag - Harness","name":"背带拖雪橇","instructions":["首先,用想要的重量装上雪橇,并绑上拉绳。你可以用把手拉,用带子拉,或者把拉链绑在重量带上。","无论是向前还是向后,都靠在旅行和进步的方向上,穿过臀部和膝盖。"],"instructionStatus":"complete"},"Sled_Overhead_Backward_Walk":{"sourceName":"Sled Overhead Backward Walk","name":"雪橇过顶向后行走","instructions":["将双把手绑在绳子或链子连接的雪橇上,将雪橇加到轻重上。","面对雪橇, 后退到线上有些张力。 把手放在头顶上, 肘部伸展。 这将是你的起始位置 。","向后走,把手臂举高在头顶上 避免手动"],"instructionStatus":"complete"},"Sled_Overhead_Triceps_Extension":{"sourceName":"Sled Overhead Triceps Extension","name":"雪橇过顶肱三头肌伸展","instructions":["使用链条或绳子将双把手绑在雪橇上。将雪橇加载到适当的负荷上。","手举起来,手举起来 手举在一起,手掌对着对方。手肘要用柔软的肘向上,这是你的起步位置。","伸伸手肘伸直手臂,确保你的上臂保持位置 隔离三角形","全面扩展后,请往前走,把绳索拉开。你们可以保持双脚的弯曲,以取得更大的稳定性。"],"instructionStatus":"complete"},"Sled_Push":{"sourceName":"Sled Push","name":"推雪橇","instructions":["把你的推力雪橇加满想要的重量","采取运动姿势, 伸展手臂, 握住手柄, 尽可能快地推动雪橇, 集中伸展你的臀部和膝盖, 以强化你的后颈链 。"],"instructionStatus":"complete"},"Sled_Reverse_Flye":{"sourceName":"Sled Reverse Flye","name":"雪橇反向飞鸟","instructions":["将双把手绑在绳子或链子连接的雪橇上,将雪橇加到轻重上。","面对雪橇, 后退到线上有些张力。 将两把手柄的臂长放在腰部左右。 稍微弯下膝盖, 保持胸前和头部。 这将是你的起点 。","在不伸动肘部的情况下,把把手向上拉开,用一些外部旋转来进行逆向飞翔。你的手掌应该朝前看。","回到起步位置 退后几步 离开防线"],"instructionStatus":"complete"},"Sled_Row":{"sourceName":"Sled Row","name":"雪橇划船","instructions":["将双把手绑在绳子或链子连接的雪橇上。 将雪橇加到适当的重量上。 面对雪橇, 后退到线上有些张力 。","每只手都有一个把手, 稍微弯下膝盖, 保持你的头和胸部, 并开始你的手臂伸展。","为了启动运动, 伸展肘部 当你拿起肩部的刀片, 拉着雪橇向你。","退后一步或两步,让紧张线重复。"],"instructionStatus":"complete"},"Sledgehammer_Swings":{"sourceName":"Sledgehammer Swings","name":"大锤摆动","instructions":["需要轮胎和锤子来做这个练习。 站在轮胎前面两英尺处, 摆起一个弯曲的姿势。 踩起锤子。","如果你是右手,你的左手应该放在手柄的底部, 你的右手应该被掐住 靠近头部。","当你把雪橇抬起来时,你的右手滑向头部;当你摇动时,你的左手会滑下来,与左手一起。用手用力压轮胎。控制轮胎上锤子的弹出。","在另一边重复一遍"],"instructionStatus":"complete"},"Smith_Incline_Shoulder_Raise":{"sourceName":"Smith Incline Shoulder Raise","name":"史密斯机上斜肩部平举","instructions":["在铁匠机下方放置一个嵌入的长凳。 将巴铃放在躺下时可以达到的高度, 手臂几乎完全伸展。 一旦选择了您需要的重量, 请躺到嵌入的凳子上, 确保您的肩膀在巴铃下对齐 。","用肩部宽度伸展的手柄,把绳子从架子上抬起来,用手肘稍微弯一下,这是你的起步位置。","当你呼吸的时候,抬起吧台,直到你的手臂完全伸展。注意:应该感觉到肩膀的收缩。","暂停一下,把酒吧 回到你呼吸的起点","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Smith_Machine_Behind_the_Back_Shrug":{"sourceName":"Smith Machine Behind the Back Shrug","name":"史密斯机背后耸肩","instructions":["用大腿水平的吧台, 装上适当的重量。","你们应当站在后面的铁杆上,用肩膀拉住铁杆,把重量拿开。你们应当用头和胸抬起来,手臂伸开。这是你们的起步位置。","肩膀抬直发动运动 运动期间不要伸展手臂或手腕","短暂暂停后,重量返回到起始位置。","重复想要的重复次数,然后用钩子来拉住重量。"],"instructionStatus":"complete"},"Smith_Machine_Bench_Press":{"sourceName":"Smith Machine Bench Press","name":"史密斯机卧推","instructions":["将平板凳放在铁匠机下方。 现在将巴铃放在躺下时可以到达的高度, 手臂几乎完全伸展。 一旦选择了所需的重量, 就会躺在平板凳上。 使用比肩膀宽的伸缩手柄, 将铁棒从架子上解开, 并用锁住的手臂将它紧握在你的头上。 这将是你的起始位置 。","当你呼吸的时候 慢慢下来 直到你感觉到中间胸口的酒吧","稍稍暂停一下, 当呼吸时, 将栏杆带回起步位置, 并用胸肌将栏杆推开。 将手臂锁在合同位置上, 抱一下, 然后慢慢地开始下降 。 提示 : 跳下去至少需要两倍的时间 。","按规定次数重复该动作。","吃完后,把酒吧锁回架子里"],"instructionStatus":"complete"},"Smith_Machine_Bent_Over_Row":{"sourceName":"Smith Machine Bent Over Row","name":"史密斯机俯身划船","instructions":["将铁匠机器上的巴铃 设定在膝盖下方两英寸高处","稍微弯下膝盖,把身体往前抬,弯腰,背部保持直直,直到几乎与地板平行。提示:确保头部保持高高。","现在用手柄抓住巴铃,把它从铁匠机架上解开。然后让它直接挂在你面前,当你的手臂伸展到地板和躯干上时。这是你的起步位置。","在保持躯体固定状态的同时, 抬起气管, 保持肘部靠近身体, 并且不要用前臂做任何事, 除了保持重量。 在顶部合同位置, 挤压后肌肉, 并保持一秒钟 。","吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Calf_Raise":{"sourceName":"Smith Machine Calf Raise","name":"史密斯机提踵","instructions":["将块块或重量板放置在Smith 机器的巴下方。 将栏设为与您的高度最匹配的位置。 一旦选择了正确的高度, 并装入了栏, 请用脚的球踩在盘上, 然后将栏设在肩膀的背上 。","双手朝前拿着吧台, 旋转吧台打开它。 这将是你的起始位置 。","抬高脚跟, 推下脚球, 将小腿伸到收缩的顶部。 您的膝盖应该保持宽大 。 在您开始倒下之前, 请先保持一下约定的位置 。","慢慢地回到起点 呼吸的时候 低跟鞋","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Close-Grip_Bench_Press":{"sourceName":"Smith Machine Close-Grip Bench Press","name":"史密斯机窄握距卧推","instructions":["将平板凳放在铁匠机下方。 将巴铃放在躺着时可以达到的高度, 手臂几乎完全伸展。 一旦选择了所需的重量, 就会躺在平板上。 使用紧紧和伸缩的手柄( 面向前方的手柄) , 将绳子从架子上解开, 并用手锁紧地紧紧地握住。 这将是你的起始位置 。","当你呼吸的时候,慢慢下来,直到你感觉到你的中胸的吧台。提示:相对于普通的板凳压力,要保证肘部随时靠近躯体,以便最大限度地增加三头肌的参与。","顶峰停留一秒后，呼气并用肱三头肌发力，将杠铃推回起始位置。手臂伸直后保持一秒，再缓慢下放。注意：下放时间至少应是推起时间的两倍。","按规定次数重复该动作。","吃完后,把酒吧锁回架子里"],"instructionStatus":"complete"},"Smith_Machine_Decline_Press":{"sourceName":"Smith Machine Decline Press","name":"史密斯机下斜推举","instructions":["在架子上设一个下降板, 使酒吧在你的胸部上方。 装上适当的重量, 并让您在凳子上的位置 。","旋转条子从架子上解开它, 并完全伸展你的手臂。 你的背部应该稍微伸直, 肩部的刀片应该收回。 这将是你的起始位置 。","开始运动 举起手来 把手伸低到胸前","暂停一下,然后伸展你的手臂 将重量推回到起点","在完成所需重复次数后,旋转条形以拉伸重量。"],"instructionStatus":"complete"},"Smith_Machine_Hang_Power_Clean":{"sourceName":"Smith Machine Hang Power Clean","name":"史密斯机悬垂高翻","instructions":["将栏杆放在膝盖高处,并装载到适当的重量。","在肩膀宽度之外,用手握住铁棒,把铁棒从机器中解开。你的手臂应该用头和胸部伸展。你的肘部应该用肩膀向上和向下划出来。你的臀部应该回来,把紧张塞进筋里。这是你的起步位置。","通过大力伸展臀部和膝盖, 加速进入酒吧, 确保在运动的这一部分保持手臂直。","完全延伸后,将臀部和膝盖反转,降低接收位置。","允许手臂在这一点上灵活, 旋转手肘在酒吧周围 接受它在你的肩膀上。","穿过臀部和膝盖 站到一个站着的姿势 胸围在肩膀上 完成运动"],"instructionStatus":"complete"},"Smith_Machine_Hip_Raise":{"sourceName":"Smith Machine Hip Raise","name":"史密斯机髋部平举","instructions":["将凳子放在架子上, 并加载到适当的重量 。 躺到凳子上, 把脚底放在杆子上 。 解开棒子, 伸展腿部 。 您可能需要用手来帮助您 。 为了增加稳定性, 请抓住史密斯机器的两侧 。 这将是你的起始位置 。","启动运动,旋转你的骨盆,旋转你的脊椎,将你的臀部从长椅上抬起来。在整个运动中保持小弯曲。","暂停一下,把臀部还给长椅","按目标次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Incline_Bench_Press":{"sourceName":"Smith Machine Incline Bench Press","name":"史密斯机上斜卧推","instructions":["在铁匠机下方放置一个刺线长凳。 将巴铃放在躺下时可以达到的高度, 手臂几乎完全伸展。 一旦选择了所需的重量, 请躺到刺线长椅上, 并确保你的上胸与巴铃对齐。 使用比肩部宽的伸伸缩杆( 向前的手掌) , 将铁棒从架上解开, 用锁住的手臂将它紧贴在你的头上。 这将是你的起始位置 。","当你吸气的时候 慢慢下来 直到你感觉到胸前的酒吧","稍稍暂停一下, 当呼吸时, 将栏杆带回起步位置, 并用胸肌将栏杆推开。 将手臂锁在合同位置上, 抱一下, 然后慢慢地开始下降 。 提示 : 跳下去至少需要两倍的时间 。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Smith_Machine_Leg_Press":{"sourceName":"Smith Machine Leg Press","name":"史密斯机腿举","instructions":["将史密斯机器放在离地面几英尺处。 确保它处于安全状态。 在将巴装到适当的重量之后, 将它放在巴下。 将你的脚放在巴上, 将膝盖塞在胸部上。 这将是你的起点 。","开始运动时, 开车穿过你的脚把酒吧往上移动, 伸展臀部和膝盖。 不要锁上你的膝盖 。","在动议的顶端,暂停一下,然后回到起点。"],"instructionStatus":"complete"},"Smith_Machine_One-Arm_Upright_Row":{"sourceName":"Smith Machine One-Arm Upright Row","name":"史密斯机单臂直立划船","instructions":["用大腿水平的吧台, 装上适当的重量。","请大张旗鼓地抓住吧台,卸下重量,把你的手从吧台拿开。你的手臂应该伸展,当你抬起头胸的时候。这是你的起步位置。","开始运动时要伸动肘部, 用肘尖举起上臂。 继续直到你的上臂与地板平行 。","短暂暂停后,将重量返回到起始位置。","重复想要的重复次数,然后用钩子来拉住重量。"],"instructionStatus":"complete"},"Smith_Machine_Overhead_Shoulder_Press":{"sourceName":"Smith Machine Overhead Shoulder Press","name":"史密斯机过顶肩推","instructions":["首先,在铁匠机下放置一个平板凳(或最好是有后背支撑的板凳)。 将巴铃放在高处,这样当坐在平板凳上时,手臂必须几乎完全伸到巴铃上。","一旦你达到正确的高度, 请稍稍坐在巴铃后面, 以便从鼻子的顶端到巴铃之间有一个想象中的直线。 您的脚应该静止。 抓住巴铃, 手掌向前, 打开它, 并举起它, 使你的手臂完全伸展 。 这是起始位置 。","慢慢地开始降低巴铃,直到它与你的下巴水平 和吸入。","然后在呼气时用肩膀把巴铃抬回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Pistol_Squat":{"sourceName":"Smith Machine Pistol Squat","name":"史密斯机手枪式深蹲","instructions":["首先,先把酒吧设置为最符合您的高度的位置。 站到下面, 将酒吧置于您的肩膀后面 。","把手举起来 伸大腿 把它解开","将前面的一条腿向前移动大约12英寸。 将前面的另一条腿伸出来, 把它挡在地上。 随时注意, 保持一个中性或略微弯曲的脊椎。 这将是你的起点 。","保持良好的姿势, 降低自己 通过柔软的膝盖和臀部,","稍稍停在底部,然后回到起步位置,通过脚跟,伸展膝盖和臀部。"],"instructionStatus":"complete"},"Smith_Machine_Reverse_Calf_Raises":{"sourceName":"Smith Machine Reverse Calf Raises","name":"史密斯机反向提踵","instructions":["调整铁匠机上的巴铃 以适应你的高度 并调整一个在酒吧下方的升起平台","脚跟紧紧地站在台上,双脚的球伸出来,用肩部宽度的姿势将脚趾向前移动。","现在,把肩膀放在巴铃下,同时保持描述的脚姿势,把巴铃推向上面,把臀部和膝盖伸直,直到你的躯体站起来。膝盖应保持稍微弯曲,不要锁住。这是你的起步位置。提示:你背上的巴铃只是为了平衡。","将脚的球抬高, 尽量把脚趾伸高, 并伸展你的小腿。 确保膝盖始终保持固定。 任何时候都不得弯曲。 在你开始下沉之前, 请先保持约定的位置 。","慢慢地回到起点 呼吸的时候 降低脚趾和脚趾的球","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Squat":{"sourceName":"Smith Machine Squat","name":"史密斯机深蹲","instructions":["按身高设置横杆高度并装好重量。站到横杆下，使横杆横放在颈部下方的肩后上部。","双手正握横杆，解除锁扣，蹬地伸腿并挺直躯干，将杠铃抬离支架。","双脚约与肩同宽，脚尖略外展，抬头目视前方，保持背部自然曲线。可按训练目标调整站距。","吸气，缓慢屈膝下蹲，按原动作要求下降至大腿略低于平行位置；根据自身控制能力及舒适度调整深度，膝盖沿脚尖方向移动。","呼气，双脚蹬地，伸展双腿回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Stiff-Legged_Deadlift":{"sourceName":"Smith Machine Stiff-Legged Deadlift","name":"史密斯机直腿硬拉","instructions":["首先,将铁匠机上的栏杆设为大腿中间的高度。一旦选择了正确的高度并装入了栏杆,请用肩宽的绳索(向前接)抓住栏杆。如果使用大量重量,可能需要一些手腕环绕。","举起栏杆, 将手臂完全伸展, 背部保持直。 站立在你的躯干上, 用肩膀宽度或狭小的姿势把腿拉开。 膝盖应该稍微弯下。 这是你的起始位置 。","保持膝盖固定, 将巴铃降低到你的脚顶上, 弯下腰, 保持你的背部保持直。 继续前进, 仿佛你会从地板上摘东西, 直到你感到大腿有伸展。 当您执行这个动作时, 呼气 。","开始把你的躯干再直起来, 一旦你感受到了腿骨伸展, 将臀部和腰部伸展到回到起点。 当您执行此项动作时, 吸气 。","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Upright_Row":{"sourceName":"Smith Machine Upright Row","name":"史密斯机直立划船","instructions":["首先,将铁匠机上的栏杆设为大腿中间的高度。一旦选择了正确的高度并装入了栏杆,请用肩宽的绳索(向前接)抓住栏杆。如果使用大量重量,可能需要一些手腕环绕。","抬起巴铃,把手臂伸直 肘部应该有点弯曲,这是起步位置","使用侧肩来抬举吧台, 当您呼气时 。 酒吧应该靠近身体 。 继续举起它直到它接近下巴 。 提示: 您的肘部应该驱动运动 。 当您抬起吧台时, 您的肘应该一直高于前臂 。 另外, 保持您的躯干固定, 暂停一下 。","吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Smith_Single-Leg_Split_Squat":{"sourceName":"Smith Single-Leg Split Squat","name":"史密斯机单腿分腿蹲","instructions":["首先,在铁匠机身后方放张2-3英尺的平板凳。 然后, 将条杆设在最符合你的高度上。 一旦正确的高度被选中, 条杆被装满, 便踩在吧台下, 将你肩膀的背部( 略微放在颈部下方) 放在它上方 。","用两只手在两边用两只手抓住吧, 将它打开并举起架子,","将双腿放在吧台下面 将另一条腿往后伸 将脚的顶部放在长椅上","开始通过弯曲膝盖, 使膝盖与头部保持直立的姿势。 继续往下, 直至上腿与小腿之间的角小于90度( 也就是上腿与地板平行的点 ) 。 当您执行运动的这一部分时, 吸入。 提示 : 如果您进行正确的练习, 膝盖前部应该用直径与前部直直直的脚趾做一个假想的直线 。 如果您的膝盖超过想象的直线( 如果已经过脚趾) , 那么您就会对膝盖施加不适当的压力, 并且动作是不正确的 。","开始抬起吧台,当你呼气的时候 用脚跟推地板, 主要是当你再次伸直腿 回到起步位置。","按建议次数重复。","换腿,重复动作"],"instructionStatus":"complete"},"Snatch":{"sourceName":"Snatch","name":"抓举","instructions":["把脚放在肩膀宽度的姿势上,把巴铃放在脚趾和脚其他部位之间的连接上。","手掌朝下握着, 弯下膝盖, 并保持后方平坦, 用比肩膀宽宽的绳索抓住吧台。 把臀部往下拉, 确保身体像坐在椅子上一样掉下来。 这将是你的起始位置 。","开始推地板,就像一个移动的平台 用你的脚,并同时开始举起巴铃 保持它接近你的腿。","当酒吧到达你的大腿中间, 用你的腿推地板 并举起你的身体 一个完整的延伸 在爆炸运动。","抬起你的肩膀 在一个摇摆的运动 当你把吧台 举起你的肘向侧 并保持他们 上酒吧尽可能长的时间。","现在,在一个非常快速但强大的运动中, 你必须让你的身体 下巴铃 当它达到一个足够高的点 它可以控制并下降 同时锁住你的手臂","通过从蹲下位置上爬出来完成电梯,最终完成运动。 在电梯的尾端,两脚应该都上线,手臂应该完全伸展,把巴铃放在上面。"],"instructionStatus":"complete"},"Snatch_Balance":{"sourceName":"Snatch Balance","name":"抓举平衡","instructions":["开始是脚在拉动位置, 兵营在肩膀的后部拉扯, 手放在一个宽阔的抢夺握。","用一小下巴 和膝盖开, 并大力驾驶在吧台下, 将脚向接收位置过渡。","接受关在蹲下下方的铁棒。 躯体应该保持垂直, 降低两腿之间的臀部 。","继续下降到完全深度, 并返回到一个常态位置。 仔细降低重量 。"],"instructionStatus":"complete"},"Snatch_Deadlift":{"sourceName":"Snatch Deadlift","name":"抓举硬拉","instructions":["拖车加强了抢车的第一次拉车力。 开始时要用大拉车抓住停在平台上的巴铃。 脚应该直接放在臀部下方, 脚会转过来。 蹲到吧台, 将背部保持绝对的伸展, 头朝前看 。","启动运动, 驾驶高跟鞋, 抬起臀部。 后角应该保持原样, 直到酒吧通过膝盖 。","在那个时候,当你躺下时,将你的臀部开进吧台。通过倒转运动,将栏杆送回平台。"],"instructionStatus":"complete"},"Snatch_Pull":{"sourceName":"Snatch Pull","name":"抓举拉","instructions":["将你的臀部放下来 重心放在高跟鞋上 背部直直 头朝前 胸前 肩膀放在吧台前","第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来是第二次拉动,这是拉动加速度的主要来源。 当酒吧接近中间高位时,开始伸展到臀部。 在跳动中,通过伸展臀部、膝盖和脚踝加速,使用速度将酒吧向上移动。","不必为加速重量而积极拉动手臂;在第二次拉动结束时,身体应完全拉长,稍微向后倾。 全面拉长应该是暴力的和突然的,并确保延长的长度不会超过必要的时间。"],"instructionStatus":"complete"},"Snatch_Shrug":{"sourceName":"Snatch Shrug","name":"抓举耸肩","instructions":["从大腿中间处挂着吧台开始, 你可以用钩子或上手握住。 你的背应该直直, 稍微向前倾。","将肩膀伸向耳朵。虽然这种练习通常会比抢来重得多,但可以避免超负荷,直到行刑速度放慢。"],"instructionStatus":"complete"},"Snatch_from_Blocks":{"sourceName":"Snatch from Blocks","name":"垫块起始抓举","instructions":["开始在箱子上或高处的摊位上装满了巴铃。 应该在吧台上大张旗鼓。 脚应该直接在臀部下方, 并按需要将脚转出来。 将臀部放下, 胸前和头朝前看。 肩膀应该放在吧台前, 手肘要指着。 这将是起始位置 。","开始第一次拉 通过驾驶 通过前高跟鞋, 抬起酒吧 从盒子。","进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。","当您将脚移到接收位置时, 当您提升了酒吧的顶部时, 将自己拉到酒吧下面 。 脚应该移到臀部外面, 必要时会转过来 。 尽可能低地接收酒吧, 手臂会完全伸展到顶部 。","将栏杆固定在高跟鞋前部,头和胸抬高,开过脚的高跟鞋,移动到一个站立位置。小心把重量还给箱子。"],"instructionStatus":"complete"},"Speed_Band_Overhead_Triceps":{"sourceName":"Speed Band Overhead Triceps","name":"速度弹力带过顶肱三头肌伸展","instructions":["这个练习把一个带子固定在地上。我们用一个嵌入板凳把带子固定到底部, 站在板凳上。 或者,这个可以站到板凳上进行。","首先,把乐队拉到头后面, 握紧手柄和肘部,这是你的起点。","为了进行运动,通过肘部伸直你的手臂, 确保你的上臂保持原位。","暂停,然后回到起点。"],"instructionStatus":"complete"},"Speed_Box_Squat":{"sourceName":"Speed Box Squat","name":"速度箱式深蹲","instructions":["把安全固定在地上的带子绑在吧台上。你可能需要掐住这些带子,以取得足够的张力。","在此练习中使用一个适当的高度框。 将栏加载到仍然需要努力的重量, 但不会太重, 速度会受到影响。 通常情况下, 这将在您最大代表值的 50- 70% 之间 。","将铁杆放在你的上背上, 肩部的刀片收回, 伸向后, 所有紧紧的头部脚趾。 这将是开始的位置 。","解开棍子,将自己放在盒子前面。坐在臀部后面直到你坐在盒子上,确保你处于控制之下,不要坠落到表面。","暂停一下,然后从盒子里爆炸 穿过臀部和膝盖"],"instructionStatus":"complete"},"Speed_Squats":{"sourceName":"Speed Squats","name":"速度深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用一个肩宽中等的姿势将腿部定位。 保持头部向上看会使你失去平衡, 并保持直背。 这将是你的起点 。 (注意: 为了本次讨论的目的, 我们将使用以整体发展为目标的中位姿势; 但是您可以选择脚足部分讨论的三种姿势中的任何一种 。)","开始通过弯曲膝盖, 保持头部直立的姿势。 继续往下, 直至上腿和小腿之间的角小于90度( 这是上腿与地板平行的点 ) 。 当您执行运动的这一部分时, 吸入 。 提示 : 如果您做对了运动, 膝盖前部应该做一个假想的直线, 直径与前部的直指垂直。 如果您的膝盖超过想象的直线( 如果跨过脚趾 ) , 那么您就会在膝盖上施加不适当的压力, 并且动作是不正确的 。","开始尽可能快地提高栏杆,而不要在呼气时用脚跟按住地板,主要当再次拉直腿,然后回到起步位置。注意:你应该尽可能快地进行这些练习,但不要打破完美的形态,不要有动力。","按建议次数重复。"],"instructionStatus":"complete"},"Spell_Caster":{"sourceName":"Spell Caster","name":"施法者转体","instructions":["每只手都握着哑铃,你的脚要宽一些,你的臀部和膝盖要宽一些,这是你的起步位置。","开始运动 将两个哑铃拉到臀部旁边 旋转你的躯干","保持你的手臂直和 哑铃平行与地面, 旋转你的躯干 摇摆重量到你的对面。","继续交替, 从一边转到另一边, 直到组合完成 。"],"instructionStatus":"complete"},"Spider_Crawl":{"sourceName":"Spider Crawl","name":"蜘蛛式爬行","instructions":["开始在地板上做一个易变的姿势。 支持您的双手和脚趾的重量, 双脚和身体的重量。 您的手臂应该弯到90度。 这将是你的起点 。","启动运动,将脚从地上抬起。外部旋转腿部,将膝盖抬向肘部,尽可能向前。","把这条腿还给起步位置 然后在对面重复"],"instructionStatus":"complete"},"Spider_Curl":{"sourceName":"Spider Curl","name":"蜘蛛式弯举","instructions":["首先设置您通常会坐的传教士席上的栏杆。 一定要对齐巴铃, 使其平衡, 并且不会掉下来 。","移动到传教士长椅的前侧(通常是手臂躺着的那部分) 并让自己躺在45度的斜坡上 用你的躯体和胃压在传道士长凳的前侧","确保你的脚(特别是脚趾)放在地板上,将你的上臂放在牧师座椅内侧的垫子上。","用你的手臂抓住巴铃 握紧手柄 肩膀宽度相隔或相距较近","慢慢地开始把巴铃抬高并呼气。 保持合同位置一秒钟, 当你挤压biceps。","慢慢开始把巴铃 回到你呼吸的起点","按建议次数重复。"],"instructionStatus":"complete"},"Spinal_Stretch":{"sourceName":"Spinal Stretch","name":"脊柱拉伸","instructions":["坐在椅子上 这样你的背就直了 脚就栽在地上","手指放在头后面 手肘伸出来 下巴放下来","然后往前倾斜,扭动你的躯体 把手肘伸到膝盖里面的地板上","回到正前方,然后重复到另一边"],"instructionStatus":"complete"},"Split_Clean":{"sourceName":"Split Clean","name":"分腿翻举","instructions":["用木头在地板上,紧贴着树皮,在腿外握紧手。 将你的臀部放下,重心放在高跟鞋上,背部直直,头朝前,胸前,肩膀就放在吧台前面。 这将是你的起步位置。","第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。","随着全面扩展的完成,通过大力摇摆和伸展胳膊肘向上和向外伸展,向第三个拉动。 在峰值扩展时,用力拉倒自己,将你的手肘按在吧台下旋转。","接受吧台时, 双脚分开, 积极地向前移动一英尺, 向后移动一英尺 。 酒吧应该被拉到长肩上, 轻轻地用手轻轻地触摸喉咙 。 继续往下跌到最下面的位置, 这将有助于恢复 。","驾车穿过高跟鞋,让身体保持直立,手肘抬起来,然后把脚抬起来。"],"instructionStatus":"complete"},"Split_Jerk":{"sourceName":"Split Jerk","name":"分腿挺举","instructions":["站在肩膀前的重量,从下巴开始。用脚直接放在臀部下,用脚伸直膝盖,不要将臀部向后移动。","只需稍微往下走, 并尽可能地向下移动。 穿过高跟鞋, 产生尽可能多的速度和力气, 并且当酒吧离开肩膀时, 一定要把你的头移开。 当脚离开地面的时候, 脚必须尽快放入接收位置 。","短短的一瞬间,脚部没有积极向着平台前进,运动员推杆的努力会把他们推倒。脚部应该移动到一个分裂的姿势上,一英尺向前,一英尺后,膝盖部分弯曲。用上面锁住的手臂来接收吧台。","回到一个站立位置, 将双脚聚集在一起。"],"instructionStatus":"complete"},"Split_Jump":{"sourceName":"Split Jump","name":"分腿跳跃","instructions":["膝盖弯曲 后膝几乎接近地面","确保前膝在脚的中线。","伸展双腿 跳得越高越好 挥动手臂升起来","当你跳起来时,把脚抬起来, 让他们回到他们最初的位置,当你降落的时候。","重新回到起点 减轻冲击"],"instructionStatus":"complete"},"Split_Snatch":{"sourceName":"Split Snatch","name":"分腿抓举","instructions":["开始在地板上装满了巴铃。 酒吧应该靠近或触摸树皮, 并且应该对酒吧大张旗鼓。 脚应该直接在臀部下方, 并按需要把脚转出来。 把臀部放下, 胸部抬起来, 头朝前看。 肩膀应该就在酒吧前面。 这将是起步位置 。","首先从高跟鞋前面开过去,从地面抬起栏杆。后角应保持原样,直到栏杆通过膝盖。","进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。","当您将脚移到接收位置时, 当您将酒吧的顶部抬高时, 将自己拉到吧台下。 脚应该大力移动到一个分割的位置, 向后一英尺。 尽可能低地接收酒吧, 手臂会完全伸展到头部 。","将铁杆固定在高跟鞋前 头胸抬高 穿过高跟鞋 移动到一个站立的位置","小心点把重物还到地板上"],"instructionStatus":"complete"},"Split_Squat_with_Dumbbells":{"sourceName":"Split Squat with Dumbbells","name":"哑铃分腿蹲","instructions":["将自己置于一个交错的姿势 与后脚抬高和前脚向前。","每只手都握个哑铃 让他们挂在两边 这就是你的起点","开始下降, 膝盖和臀部向下移动。 保持良好的姿势, 保持运动。 在运动时将前膝与脚保持一致 。","在运动的底部,开车穿过脚跟,把膝盖和臀部伸展,回到起步位置。"],"instructionStatus":"complete"},"Split_Squats":{"sourceName":"Split Squats","name":"分腿深蹲","instructions":["立立立立立立立,跳到一条腿上 一个腿往前,一个腿往后, 伸动膝盖,轻轻地降低臀部。","当你下降时,立即向反方向, 站起来跳跃, 倒转你的腿的位置。每条腿重复5-10次。"],"instructionStatus":"complete"},"Squat_Jerk":{"sourceName":"Squat Jerk","name":"深蹲挺举","instructions":["站在肩膀前部的重量, 从下巴开始。 用你的脚直接放在臀部下, 膝盖不要向后移动。 只往下一点, 并尽可能地向后移动 。 通过高跟鞋, 尽可能地创造速度和力气, 并且当酒吧离开肩膀时, 一定要把头移开。","当脚离开地面的时候,脚必须尽快放在接收位置上。在脚不积极朝平台行驶的短暂时刻,运动员推杆的努力会把他们推倒。脚应该大力移动到臀部外,必要时会转过来。用完全蹲着的身体接收吧台,手臂会完全伸展到顶部。","将铁棒固定在高跟鞋前部,你的头和胸抬起来, 将双脚的高跟车开到一个站立的位置。 仔细地将重量返回到地板上 。"],"instructionStatus":"complete"},"Squat_with_Bands":{"sourceName":"Squat with Bands","name":"深蹲使用弹力带","instructions":["在袖子上设置带子, 固定在带钉、架子或哑铃上, 以便有适当的张力。","开始在吧台下跨过肩膀的后部。 将肩部的刀片挤在一起, 将肘部往前旋转, 试图弯下肩膀。 从架子上移开栏杆, 在你的下背上竖起一个紧的拱门, 并回到位置上。 将双脚放宽一些, 使背部、 臀部、 吸附器和子更加强调。 保持头朝前看 。","背部、 肩膀和核心紧紧, 将膝盖和臀部推出来, 然后开始下降。 请尽可能地与臀部坐在一起 。 理想的情况是, 您的臀部应该与地面垂直。 下方的巴位需要更大的躯干, 以保持条纹在高跟鞋上。 继续直到您打破平行, 也就是臀部的折痕与膝盖的顶部一致 。","重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"complete"},"Squat_with_Chains":{"sourceName":"Squat with Chains","name":"深蹲使用链条","instructions":["安装链条时，先将引导链环绕在杠铃套筒上，再用弹簧扣连接主链。调整引导链长度，确保动作顶端仍有几节链条留在地面。","开始在吧台下跨过肩膀的后部。 将肩部的刀片挤在一起, 将肘部往前旋转, 试图弯下肩膀。 从架子上移开栏杆, 在你的下背上竖起一个紧的拱门, 并回到位置上。 将双脚放宽一些, 使背部、 臀部、 吸附器和子更加强调。 保持头朝前看 。","背部、 肩膀和核心紧紧, 将膝盖和臀部推出来, 然后开始下降。 请尽可能地与臀部坐在一起 。 理想的情况是, 您的臀部应该与地面垂直。 下方的巴位需要更大的躯干, 以保持条纹在高跟鞋上。 继续直到您打破平行, 也就是臀部的折痕与膝盖的顶部一致 。","重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"complete"},"Squat_with_Plate_Movers":{"sourceName":"Squat with Plate Movers","name":"杠铃片移动深蹲","instructions":["首先,先把铁杆放在肩膀下方的架子上。 将一个重量板放在从架子上返回几英尺的地上。 一旦铁棒装满, 便踩到它下面, 然后把肩膀的背放在它上。","用两只手抓住吧台 把它从架子上拉下来 先用你的腿推 并同时伸直你的躯干","离架子远一点,用脚尖轻轻的尖尖 将你的头抬高一点,这是你的起点","开始通过弯下膝盖和臀部慢慢降低巴子。 继续往下直到上腿和小腿之间的角小到略小于90度。","抬起吧台 抬起吧台 抬起吧台 抬起吧台 抬起吧台 抬起吧台","在运动的顶端, 侧脚, 把你的脚 放在盘子的对面。","用你的内足,推重板, 滑过地板,你只是站在那里。","将你的内足放在重量板上, 采取一个宽的姿势, 下一次重复。"],"instructionStatus":"complete"},"Squats_-_With_Bands":{"sourceName":"Squats - With Bands","name":"深蹲使用弹力带","instructions":["首先, 确保锻炼乐团在身体的左侧和右侧均匀分开。 要做到这一点, 请用手抓住乐团的两侧, 并将双脚放在乐团的中间 。 您的脚应该相互分开, 并肩宽度 。","当保持带子时, 每一边的高度应该相同。 您应该使用直线握手( 直面的手柄) , 并且将带子的手柄放在您脸上 。 这是开始的位置 。","慢慢地弯下膝盖 放下腿 这样你的大腿在呼气的时候 与地板平行","用脚跟把身体推到起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Stairmaster":{"sourceName":"Stairmaster","name":"登阶机","instructions":["要开始, 请踩上楼梯主, 从菜单中选择想要的选项。 您可以选择手动设置, 或者您可以选择要运行的程序 。 通常, 您可以输入您的年龄和重量来估计锻炼过程中燃烧的热量 。","按固定的节奏把腿往上拉,把踏板往下推,但不是一直推到地板上。建议你保持对把手的控制,以免摔倒。把手可以用来监测心跳,帮助你保持适当的强度。","台阶高手提供方便、心血管治疗,通常影响比外出运行要小。 他们通常比其他心血管设备难得多。 150磅的人通常会在30分钟内燃烧300多卡路里,而步行的卡路里则约为175卡路里。"],"instructionStatus":"complete"},"Standing_Alternating_Dumbbell_Press":{"sourceName":"Standing Alternating Dumbbell Press","name":"站姿交替哑铃推举","instructions":["每只手都有一个哑铃。把哑铃举到肩膀上,手掌朝前,手肘朝前,手肘朝前。这是你的起步位置。","把一只手臂伸直 按住哑铃 保持手不动","短暂暂停后,将重量返回到起始位置。","重复反面,继续交错"],"instructionStatus":"complete"},"Standing_Barbell_Calf_Raise":{"sourceName":"Standing Barbell Calf Raise","name":"站姿杠铃提踵","instructions":["为了安全起见,这项练习最好在蹲下架内进行。 首先, 开始将酒吧设置在与您的高度最匹配的架子上。 一旦选择正确的高度, 并且将酒吧装满, 将酒吧踩在吧台下面, 并把酒吧放在你肩膀的背上( 略低于颈部 ) 。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离开架子, 用肩部宽度中等的姿势将腿部定位。 保持头部向上看会使你失去平衡, 并保持直背。 膝盖应该保持稍微弯曲, 永远不要锁定。 这将是你的起始位置 。 提示 : 为了更好的运动范围, 您也可以将脚的球放在木块上, 但要小心, 因为此选项需要更多的平衡和坚固的块块 。","呼气并伸展踝关节，尽可能抬高脚跟，同时收缩小腿肌肉。全程保持膝关节固定，不要屈膝。顶峰收缩保持一秒，再缓慢下放。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Barbell_Press_Behind_Neck":{"sourceName":"Standing Barbell Press Behind Neck","name":"站姿杠铃颈后推举","instructions":["此练习最好在蹲下架内进行, 以便更容易地取出吧台。 首先, 将酒吧设置在与您的高度最匹配的架子上。 一旦选择正确的高度, 并且将酒吧装满, 将您肩膀的背部( 略微放在颈部以下) 放在吧台下 。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用肩部宽度中等的姿势将腿部定位, 脚趾稍稍指一下。 进行此项练习时, 背部应该保持直。 这将是你的起始位置 。","在呼吸的时候 伸出双臂 将巴铃抬高","保持收缩一秒钟 并降低巴铃 回到起点 吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Bent-Over_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing Bent-Over One-Arm Dumbbell Triceps Extension","name":"站姿屈过顶单臂哑铃肱三头肌伸展","instructions":["用一只哑铃和手掌面对你的躯干, 轻轻地弯下你的膝盖, 把你的躯干向前, 弯下腰, 同时保持背部直直直到它几乎与地板平行。 确保你保持头部高高。","上臂应靠近躯干,与地板平行,前臂指向地板,因为手握着重量。提示:前臂与上臂之间应有90度角。这是你的起始位置。","保持上臂的固定状态, 使用三角形来提升重量, 直至前臂与地面平行, 整个手臂被延伸。 和许多其他手臂练习一样, 只有前臂动作 。","在顶部第二次收缩后 慢慢地把哑铃 降低到你吸入时的起点","按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing Bent-Over Two-Arm Dumbbell Triceps Extension","name":"站姿屈过顶双臂哑铃肱三头肌伸展","instructions":["每只手都有一个哑铃,手掌对着你的躯干, 轻轻地弯下膝盖, 把你的躯干向前, 弯下腰, 并保持背部直直直到几乎与地板平行。 请确保头部向上。 当前臂指向地板时, 手举重时, 前臂应该向前臂和上臂之间有90度角。 这是你的起始位置 。","保持上臂的固定状态, 使用三角形来提升重量, 直至前臂与地面平行, 整个手臂被延伸。 和许多其他手臂练习一样, 只有前臂动作 。","在顶部第二次收缩之后 慢慢地把哑铃 降低到你吸气时的起点","按规定次数重复该动作。"],"instructionStatus":"complete"},"Standing_Biceps_Cable_Curl":{"sourceName":"Standing Biceps Cable Curl","name":"站姿肱二头肌绳索弯举","instructions":["举起手来, 抬起头来, 举起脚来, 扶起一根挂在低滑轮上的卷绳。 拿起肩膀宽度的绳索, 把手肘紧贴着躯干。 手掌要直直直地对着。 这将是你的起步位置 。","保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。","慢慢开始把卷发棒 回到你呼吸的起点","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Biceps_Stretch":{"sourceName":"Standing Biceps Stretch","name":"站姿肱二头肌拉伸","instructions":["手放在背后 手放在手掌上 手伸直 然后旋转 手朝下 手朝下","举起双臂 抱住你 直到你感觉到你的二头肌的伸展"],"instructionStatus":"complete"},"Standing_Bradford_Press":{"sourceName":"Standing Bradford Press","name":"站姿布拉德福德推举","instructions":["将一个装满的横杆放在一个架子上。 在肩膀宽度上, 用一个直截了当的握手, 从横杆在肩膀的前面开始。 这是你的起始位置 。","启动电梯,将肘部伸展到顶部按下吧台,避免在头部后部移动重量时锁定肘部。","把手肘放低到头部的后部 直到右手肘形成","把手肘伸开,把吧台抬到头上","把酒吧降低到起点","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Standing_Cable_Chest_Press":{"sourceName":"Standing Cable Chest Press","name":"站姿绳索胸推","instructions":["将双滑轮定位到胸高并选择适当的重量。 在电缆前站一脚或两脚, 每只手握一脚。 您可以错开您的姿势, 以取得更好的稳定性 。","将上臂放在90度角与肩部刀片一起。 这将是你的起点。","保持身体的其余部分固定, 通过肘部延伸 按住把手向前, 把它们放在你面前。","暂停运动的顶端, 并返回起步位置。"],"instructionStatus":"complete"},"Standing_Cable_Lift":{"sourceName":"Standing Cable Lift","name":"站姿绳索上拉","instructions":["连接塔上的标准把手, 并移动电缆到最低滑轮位置。","用你那一边的绳索,用一只手抓住把手,然后离开塔台。你应该离滑轮近一点,而绳索的重量则很紧张。你的伸展臂应该与绳索对齐。","肩膀宽度分开 蹲下用两只手抓住手柄","在一个动作中,拉起把手 并穿过你的身体 直到你的手臂 在一个完全延伸的位置 在你的头上。","保持你的背直 手臂紧贴你的身体 当你的后脚 并调整你的腿 以获得全面的运动。","举起手来,然后你的身体 慢慢回到中立的位置","重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"Standing_Cable_Wood_Chop":{"sourceName":"Standing Cable Wood Chop","name":"站姿绳索木砍劈","instructions":["把标准把手连接到塔上 把电缆移到最高滑轮位置","用你那一边的绳索,用一只手抓住把手,然后离开塔台。你应该离滑轮近一点,而绳索的重量则很紧张。你的伸展臂应该与绳索对齐。","肩膀宽度分开,用另一只手向上伸展,用两只手抓住手柄。你的手臂仍然应该伸展。","只要一动,把把手拉下来 穿过你的身体 到你的前膝,同时旋转你的躯干。","保持你的背部和手臂 直和核心 紧紧的,而你穿你的后脚 弯下你的膝盖 以获得全面的运动。","保持立场和直臂 慢慢回到中立位置","重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"complete"},"Standing_Calf_Raises":{"sourceName":"Standing Calf Raises","name":"站姿器械提踵","instructions":["按身高调整提踵器械的肩垫高度。","双肩置于肩垫下，前脚掌稳固踩住踏板，脚跟悬空。伸展髋膝关节使身体直立，膝盖保持微屈，不要锁死；脚尖可按动作变式调整方向。","呼气，踝关节跖屈，尽可能抬高脚跟并收缩小腿肌肉，保持膝关节角度稳定，顶峰停留一秒。","吸气，缓慢降低脚跟，直到小腿有适度拉伸感。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Standing_Concentration_Curl":{"sourceName":"Standing Concentration Curl","name":"站姿集中式弯举","instructions":["用手拿个哑铃 向前倾斜 让你的工作手臂伸直 手肘指向地面","手肘伸缩,将重量弯曲,保持上臂固定。 在重复的顶部, 伸动双冰棒和暂停。","把哑铃放回起步位置","按规定次数重复该动作。"],"instructionStatus":"complete"},"Standing_Dumbbell_Calf_Raise":{"sourceName":"Standing Dumbbell Calf Raise","name":"站姿哑铃提踵","instructions":["站在你的躯壳上, 举起两只哑铃放在你手上。 将脚球放在一个坚固和稳定的木板上( 大约2-3英寸高) , 而你的脚跟伸出来触摸地板。 这将是你的起点 。","当脚趾直指(以所有部位均一击),向内(以外头为主)或向外(以内头为主 ) , 将高跟鞋从地板上举起, 当你通过连接小腿而呼气时。 保持顶部收缩一秒钟 。","当你吸气时, 回到起点 慢慢降低脚跟。","按建议时长重复。"],"instructionStatus":"complete"},"Standing_Dumbbell_Press":{"sourceName":"Standing Dumbbell Press","name":"站姿哑铃推举","instructions":["肩膀宽度相隔, 每只手都拿个哑铃。 抬起哑铃头高, 肘部伸开, 大约90度。 这将是你的起点 。","保持严格的技术 没有腿驱动或向后倾斜, 伸展到肘部 提高重量 直接在你的头上。","暂停,慢慢地把重量 恢复到起点"],"instructionStatus":"complete"},"Standing_Dumbbell_Reverse_Curl":{"sourceName":"Standing Dumbbell Reverse Curl","name":"站姿哑铃反向弯举","instructions":["首先,你应当用手伸直,用手掌伸直。你的双臂应当伸展,双脚应当伸展。这是起步姿势。","将上臂固定在固定位置上, 将重量弯曲, 当您在呼吸时将比塞普绑紧。 只有前臂可以移动 。 继续移动, 直到您的比塞普完全连接, 哑铃处于肩膀水平 。 当您挤压肌肉时, 请将合同位置保持一秒钟 。","吸气，缓慢将哑铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Dumbbell_Straight-Arm_Front_Delt_Raise_Above_Head":{"sourceName":"Standing Dumbbell Straight-Arm Front Delt Raise Above Head","name":"站姿哑铃直臂前平举过顶","instructions":["把哑铃放在大腿前 手掌对着大腿","手臂保持直,肘部稍微弯曲,但锁好,这是你的起点","用半圆形的动作把哑铃抬起来 让你呼气时的长度保持平衡","慢慢地回到起点 使用相同的路径 你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Dumbbell_Triceps_Extension":{"sourceName":"Standing Dumbbell Triceps Extension","name":"站姿哑铃肱三头肌伸展","instructions":["首先,用两只手握着的哑铃站起来。你的双脚应该相距近肩宽度。慢慢地用两只双手抓住哑铃,把它举到头上,直到两只手完全伸展。","抵抗应该放在你的手掌上,用拇指围住它。手掌应该朝天花板顶上,这是你的起点。","将上臂紧贴头部,手肘紧贴地板,将阻力降低到头部后部,直到前臂触摸到两肢。提示:上臂应保持静止,只有前臂应移动。当您执行这一步骤时,呼吸。","用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Dumbbell_Upright_Row":{"sourceName":"Standing Dumbbell Upright Row","name":"站姿哑铃直立划船","instructions":["每只手要用比肩膀宽度小一点的绳索,来捏一个哑铃。哑铃应该放在你的大腿上。你的臂膀要伸展,手肘要稍微弯曲,背要直。这是你的起步位置。","用你的肩膀来抬起哑铃,当你呼气的时候。哑铃应该靠近身体, 当你移动的时候,肘部应该驱动运动。 继续举起它们, 直到它们接近你的下巴。 提示: 肘部应该推动运动。 当你举起哑铃的时候, 你的肘部应该一直高于你的前臂。 另外, 保持你的躯干固定, 暂停一下运动的顶部 。","把哑铃慢慢地降低到起步位置。 吸气, 当你做这部分的运动。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Elevated_Quad_Stretch":{"sourceName":"Standing Elevated Quad Stretch","name":"站姿垫高股四头肌拉伸","instructions":["从站在你的背上开始 离长凳或脚步两到三英尺远","脚后抬一条腿,脚在脚上休息, 要么在脚上,要么在脚的球上, 无论你觉得最舒服。","保持你的膝盖稍微弯曲 避免膝盖伸展到脚趾之外"],"instructionStatus":"complete"},"Standing_Front_Barbell_Raise_Over_Head":{"sourceName":"Standing Front Barbell Raise Over Head","name":"站姿杠铃前平举过顶","instructions":["首先,你手里拿着一个巴铃直立。你应该用手掌向下伸直,而不是肩膀宽度拉紧。","你们的脚应该相互分开 手肘应该稍微弯曲,这是起步位置","抬起巴铃,直到它直接在你的头上 呼气时。 当每次重复时,要保持手肘稍稍弯曲。","一旦你感觉到收缩, 开始降低巴铃 回到开始的位置 当你吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Gastrocnemius_Calf_Stretch":{"sourceName":"Standing Gastrocnemius Calf Stretch","name":"站姿腓肠肌小腿拉伸","instructions":["右脚跟伸展膝盖,往前靠,用右手抓住右脚趾。左膝应稍微弯曲,背应直。","将左手放在左腿上 左手放在左腿上","右脚指向膝盖 直到你的小腿有伸展"],"instructionStatus":"complete"},"Standing_Hamstring_and_Calf_Stretch":{"sourceName":"Standing Hamstring and Calf Stretch","name":"站姿腘绳肌及小腿拉伸","instructions":["绕着一条腰带 带子或绳子绕着一只脚","弯下腰 保持前锋直 现在把前脚的脚趾从地上抬起来往前倾","用腰带拉上脚的顶部 增加小牛的伸展 保持10 -20秒 与另一只脚重复"],"instructionStatus":"complete"},"Standing_Hip_Circles":{"sourceName":"Standing Hip Circles","name":"站姿髋部绕环","instructions":["开始站在一条腿上 保持垂直的支撑","将无支撑的膝盖提升到90度,这是你的起点","尽量把臀部打开 试着用膝盖做个大圆圈","慢一点再重复一次,然后在另一边重复。"],"instructionStatus":"complete"},"Standing_Hip_Flexors":{"sourceName":"Standing Hip Flexors","name":"站姿髋屈肌拉伸","instructions":["左脚在右脚前 左脚在右脚前","膝盖弯曲,右臀向前伸脚后跟。但是,你无法在这个位置上得到一个彻底的、深的伸展,因为要放松臀部的伸展器,并同时站在那里是困难的。切换侧面。"],"instructionStatus":"complete"},"Standing_Inner-Biceps_Curl":{"sourceName":"Standing Inner-Biceps Curl","name":"站姿肱二头肌内侧弯举","instructions":["每只手都举起一个哑铃 肘部应该离躯体很近 你的腿应该离肩部很近","旋转手掌,使手向内对准中性位置。这是你的起始位置。","扶住上臂时, 将重量卷起来, 并在你呼吸的时候把两颗冰球绑起来。 手腕应该转弯, 这样当重量完全升高的时候, 你就会被压住。","只有前臂才应该移动。 继续移动, 直到您的二头肌完全连接, 哑铃在肩膀上。 提示 : 将前臂与外形三角形保持对齐 。","保持合同位置一秒钟 当你挤压biceps。","慢慢地开始把哑铃带回你呼吸时的起始位置。 记住在降低重量时旋转手腕, 以便向中性控制方向转换 。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Lateral_Stretch":{"sourceName":"Standing Lateral Stretch","name":"站姿侧拉伸","instructions":["膝盖稍微弯曲,比臀部远一点","右手放在右臀上 支撑脊椎","左臂竖直,左手放在头后,将右手伸到右侧。","保持双腿之间的均匀体重( 不要倾斜到左臀) 。 切换两侧 。"],"instructionStatus":"complete"},"Standing_Leg_Curl":{"sourceName":"Standing Leg Curl","name":"站姿腿弯举","instructions":["调整机杆以适应你的身高 并躺在你的躯体弯曲的腰部 正面约30 - 45度(因为角位置更适合斜纹招生) 杠杆垫在你的右腿的背部(小腿下面只有几英寸) 右腿的顶部。","保持身体弯曲, 确保您的腿被完全拉伸 并抓住机器的侧把手。 将脚趾放在正前方。 这将是你的起始位置 。","当你呼气时,尽量把右腿弯起来,不从垫子上抬起上腿。一旦你击中了完全合约的位置,就保持它一秒钟。","吸入时,把腿放回原位,重复建议重复的次数。","现在对左腿做同样的锻炼"],"instructionStatus":"complete"},"Standing_Long_Jump":{"sourceName":"Standing Long Jump","name":"站姿长杠跳跃","instructions":["此钻头最好在沙子或其他软着陆表面进行。 确保您能够测量距离 。 站立在局部的蹲地位置, 肩膀宽度分开 。","利用大手臂摆动和双腿的反动 尽可能往前跳","试图用脚踏在前面 尽可能的伸展你的腿","测量从着陆点到起点的距离并跟踪结果。"],"instructionStatus":"complete"},"Standing_Low-Pulley_Deltoid_Raise":{"sourceName":"Standing Low-Pulley Deltoid Raise","name":"站姿低位绳索三角肌平举","instructions":["首先站在低滑轮的右侧。用左手穿过身体,拿起一根手柄,紧紧挂在低滑轮上,手伸直,手伸向前方,右手抓住机器,以获得更好的支撑和平衡。","请确保你的背部是勃起的,双脚是肩宽的,这是起步位置。","开始用左手 穿过你的身体 直到它升到肩高,同时呼气。","感受一下顶部的收缩 开始慢慢地降低把手 回到最初的开始位置 同时吸入。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Standing_Low-Pulley_One-Arm_Triceps_Extension":{"sourceName":"Standing Low-Pulley One-Arm Triceps Extension","name":"站姿低位绳索单臂肱三头肌伸展","instructions":["用左臂在低滑轮机旁边抓一个手柄。 将手柄从机器移到身体的侧面, 手臂完全伸展。 现在用两只手将手柄抬到头顶上, 手掌面向前方。 保持左臂完全垂直( 与地板垂直) , 右手放在左肘上, 帮助保持其稳定 。 这是起始位置 。","将上臂紧贴头部,垂直放在地上,将阻力降低到头部后部的半圆形运动,直到前臂触摸到两肢。提示:上臂应保持静止,只有前臂应动。当你迈出这一步时,呼吸。","回到起始位置, 使用三角形来提高单把手。 当您执行此步骤时, 吸气 。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Standing_Military_Press":{"sourceName":"Standing Military Press","name":"站姿军事推举推举","instructions":["首先在蹲下架上放置一个胸高的巴铃。 一旦您选择了重量, 请用直线( 向前对面的手柄) 抓住巴铃。 一定要将巴铃拉得比肩膀宽的宽度大 。","稍微弯下膝盖,把巴铃放在领骨上。把巴铃抬起来,放在胸前。退后一步,把肩膀宽度分开。","一旦你拿起正确长度的巴铃, 用锁住手臂的方式将酒吧举起头来。 按住肩部和头部前面一点。 这是你的起步位置。","你吸气的时候 慢慢地把酒吧降到锁骨上","呼气，将杠铃抬回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Olympic_Plate_Hand_Squeeze":{"sourceName":"Standing Olympic Plate Hand Squeeze","name":"站姿奥林匹克杠铃片手挤压","instructions":["首先,用中性手柄(对准手柄)将一个重量板放在每个手的臂长度的山脊上,然后直立起来。你们的脚应该相互分开,这是你们的起步位置。","降低板块直到手指几乎伸长, 但仍可以保持重量。 当您降低板块时, 吸入 。","现在把车牌抬回起点 举起手来","按训练计划规定的次数重复。"],"instructionStatus":"complete"},"Standing_One-Arm_Cable_Curl":{"sourceName":"Standing One-Arm Cable Curl","name":"站姿单臂绳索弯举","instructions":["首先从低滑轮机旁边的单把手开始。 请确定您离机器足够远, 以便您的手臂能支撑重量 。","确保你的上臂是固定的, 垂直的在地板上, 手肘和手掌朝前。 您的不举臂应该抓住你的腰部, 这样可以保持平衡 。","慢慢开始将单把手向上弯曲,同时保持上臂固定,直到你的前臂在呼气时触摸你的双臂。提示:只有前臂才能移动。","保持收缩姿势 当你挤压双胞胎 然后把单把手 回到开始位置 当你吸入。","按建议次数重复。","练习时换武器"],"instructionStatus":"complete"},"Standing_One-Arm_Dumbbell_Curl_Over_Incline_Bench":{"sourceName":"Standing One-Arm Dumbbell Curl Over Incline Bench","name":"站姿单臂哑铃斜板弯举","instructions":["你们当站在长椅的后面,好像你们要为某人做观察者一样。你们用一只手把哑铃放在长凳上,然后用一只手固定在长凳上。","将不举手的位置放在斜椅的角落或侧面。 胸口应该按在斜板的顶部, 脚应该按在地板上宽的姿势。 这是起始位置 。","在保持上臂固定时, 将哑铃向上卷动, 当您在呼吸时, 只有前臂可以移动 。 继续移动, 直到您的双臂完全连接, 哑铃处于肩膀水平 。 请将合同位置保持一秒钟 。","吸气，缓慢将哑铃放回起始位置。","按建议次数重复。","练习时换武器"],"instructionStatus":"complete"},"Standing_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing One-Arm Dumbbell Triceps Extension","name":"站姿单臂哑铃肱三头肌伸展","instructions":["首先,用一只哑铃举起手来。你的双脚应宽于肩部。现在,用哑铃把手臂伸到头上。提示:你的手的小手指应面对天花板,手掌应朝前。哑铃应放在头顶上。","这是你的起点","将上臂紧贴头部和直角放在地上,将阻力降低到头部后部,直到前臂触摸两肢。提示:上臂应保持静止,只有前臂应移动。当您执行这一步骤时,呼吸。","用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Standing_Overhead_Barbell_Triceps_Extension":{"sourceName":"Standing Overhead Barbell Triceps Extension","name":"站姿过顶杠铃肱三头肌伸展","instructions":["首先,用手伸近肩部宽度的伸手握住barbell或e-z条。你的脚应该是肩部宽的。","现在把巴铃抬高头顶,直到手臂完全伸展。保持肘部。这是你的起点。","将上臂紧贴头部和肘部,直贴地板,将阻力降低到头部后部,直到前臂触摸到两肢。提示:上臂应保持静止,只有前臂应动。当你迈出这一步时,呼吸。","回到起始位置, 使用三环来提高巴铃。 当您执行这个步骤时, 呼气 。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Palm-In_One-Arm_Dumbbell_Press":{"sourceName":"Standing Palm-In One-Arm Dumbbell Press","name":"站姿单臂哑铃对握推举","instructions":["首先,用一只手用一只哑铃,用一只中性手把手臂伸向另一边。用另一只手扶住一个伸直的长凳,保持平衡。","您的脚应该相互隔开。 现在慢慢地抬起哑铃, 直到您用手臂创造出90度角。 注意: 您的前臂应该垂直到地板上。 继续在整个练习中保持中性控制 。","慢慢地把哑铃抬起来,直到你的手臂完全伸展。","吸入会降低体重 直到你的手臂再次达到90度角","感觉一下收缩,然后在呼气时把重量抬回起始位置。 记住要坚持在伸缩的长凳上,并保持脚势,以便在运动期间保持平衡。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"complete"},"Standing_Palms-In_Dumbbell_Press":{"sourceName":"Standing Palms-In Dumbbell Press","name":"站姿哑铃对握推举","instructions":["开始在每只手中有一个哑铃, 用中性手柄将手臂完全伸向侧面。 您的脚应该相互分开, 缓慢地举起哑铃, 直到用手臂创造出90度角 。 注意: 您的前臂应该与地板垂直。 这是起始位置 。","继续在整个练习中保持中立控制。 慢慢地把哑铃抬起来, 直到你的手臂完全伸展。","吸入会降低重量 直到你的手臂再次达到90度角","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl":{"sourceName":"Standing Palms-Up Barbell Behind The Back Wrist Curl","name":"站姿杠铃背后仰掌腕弯举","instructions":["从直立开始,用伸伸的握手(手将背对着臀部),用手肩宽,紧紧握在腰后。","你们应该直视前方 双脚相互宽广 这是开始的位置","在呼气时,通过将手腕弯成半圆形向天花板移动,慢慢地将巴铃抬高。注意:手腕应该是这一练习的唯一身体部分。","保持收缩一秒钟, 降低巴铃 回到开始位置,同时吸入。","按建议次数重复。","完成后, 将barbell 降低到蹲地架或地板上, 弯下膝盖 。 提示 : 要么从蹲地架上捡起它, 要么让一个伙伴把它交给你 。"],"instructionStatus":"complete"},"Standing_Pelvic_Tilt":{"sourceName":"Standing Pelvic Tilt","name":"站姿骨盆倾斜","instructions":["开始你的脚 臀部距离分开。","稍微弯下膝盖 保持它们柔软和温柔","你也许想把骨盆往前 向后 向后 向后 然后再把尾骨往前"],"instructionStatus":"complete"},"Standing_Rope_Crunch":{"sourceName":"Standing Rope Crunch","name":"站姿绳索卷腹","instructions":["把绳子绑在高滑轮上 选择适当的重量","站在铁丝塔上 双手放在肩膀上 抓住绳子 放在胸前","通过伸展脊椎 尽可能把重量压低","保持峰值收缩一段时间 然后再回到起点"],"instructionStatus":"complete"},"Standing_Soleus_And_Achilles_Stretch":{"sourceName":"Standing Soleus And Achilles Stretch","name":"站姿比目鱼肌及跟腱拉伸","instructions":["双脚相距相距相距, 一只脚稍微在另一只脚前。","双膝弯曲,把后脚跟放在地上,转过身来"],"instructionStatus":"complete"},"Standing_Toe_Touches":{"sourceName":"Standing Toe Touches","name":"站姿脚趾触碰","instructions":["站在你前面和后面一些空间","弯腰 保持腿直 直到你放松 让你的上半身挂在你面前"],"instructionStatus":"complete"},"Standing_Towel_Triceps_Extension":{"sourceName":"Standing Towel Triceps Extension","name":"站姿毛巾肱三头肌伸展","instructions":["首先,两只手都伸到头顶上,双手握着毛巾的一端。你的肘部应该伸进去,手伸到地上,手掌对着对面,双脚应该肩膀宽。这是起步位置。","现在与你的伴侣进行沟通,以便他/她能够抓住毛巾的另一侧来进行抵抗。保持你的上臂靠近你的头部(手肘),直到地板上,在你的头部后部用半圆形运动降低抵抗力,直到你的前臂触碰你的小肋骨。提示:上臂应该保持静止,只有前臂应该移动。当你迈出这一步时,呼吸。","回到起步位置,用三叉戟来抬起毛巾。当您执行这个步骤时,请呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Standing_Two-Arm_Overhead_Throw":{"sourceName":"Standing Two-Arm Overhead Throw","name":"站姿双臂过顶投掷","instructions":["双手握着药球 开始伸到头后面的药球 当你稍微弯下膝盖往后倾时","用暴力把球往前扔 扭动臀部 用全身来完成运动","药丸球可以扔到伴侣或墙上,当它反弹时接受它。"],"instructionStatus":"complete"},"Star_Jump":{"sourceName":"Star Jump","name":"星形跳","instructions":["开始放松姿势 肩膀宽度分开 手臂紧贴身体","开始移动, 蹲下, 并爆炸后尽可能高。 完全扩展你的整个身体, 使你的腿和手臂远离身体 。","当你降落时,把你的四肢 重新进入,吸收你的影响 通过腿。"],"instructionStatus":"complete"},"Step-up_with_Knee_Raise":{"sourceName":"Step-up with Knee Raise","name":"踏台阶接提膝","instructions":["双脚站在一起 面对一个适当高度的盒子或长凳","开始运动, 将左脚放在长凳上方。 伸展前腿的臀部和膝盖, 站到盒子上。 当您站在盒子上时, 伸展右膝和臀部, 抬起膝盖, 如您能那样高。","倒转这个动作,从盒子里下来, 然后在相反的腿上重复顺序。"],"instructionStatus":"complete"},"Step_Mill":{"sourceName":"Step Mill","name":"踏步登阶机","instructions":["要开始, 请踩上继子机, 从菜单中选择想要的选项 。 您可以选择手动设置, 或者您可以选择要运行的程序 。 通常, 您可以输入您的年龄和重量来估计锻炼过程中燃烧的热量 。 使用谨慎, 以免您在爬楼梯时绊倒 。 建议您保持对控柄的控制, 这样您就不会跌倒 。","脚踏车可以提供方便、心血管治疗,通常比外出运行的热量燃烧速度要低,通常比其他心血管设备要难得多。 150磅的人通常会在30分钟内燃烧300多卡,而步行的热量约为175卡。"],"instructionStatus":"complete"},"Stiff-Legged_Barbell_Deadlift":{"sourceName":"Stiff-Legged Barbell Deadlift","name":"直腿杠铃硬拉","instructions":["使用手握( 向下对面的棕榈树) 抓一块条。 如果使用大量重量, 您可能需要一些手腕环 。","直立地站着, 用肩膀宽度或较窄的姿势使腿间距。 膝盖应该稍微弯曲。 这是你的起始位置 。","保持膝盖固定, 将巴铃降低到你的脚顶上, 弯到臀部上, 保持你的背部保持直。 继续前进, 仿佛你会从地板上捡到东西, 直到你感到腿筋有伸展。 吸入这个动作 。","开始把你的躯体再直直地抬起来, 延长臀部直到你回到起点。 当您执行此动作时, 呼气 。","按建议次数重复。"],"instructionStatus":"complete"},"Stiff-Legged_Dumbbell_Deadlift":{"sourceName":"Stiff-Legged Dumbbell Deadlift","name":"直腿哑铃硬拉","instructions":["抓住几只哑铃 紧紧握在你的肩上","直立地站着, 用肩膀宽度或较窄的姿势使腿间距。 膝盖应该稍微弯曲。 这是你的起始位置 。","保持膝盖固定, 将哑铃降低到你的脚顶上, 弯下腰, 保持你的背部保持直。 继续前进, 仿佛你会从地板上捡到东西, 直到你感到大腿有伸展。 当您执行这个动作时, 呼气 。","开始把你的躯体再直直地抬起来, 延长你的臀部和腰部, 直到你回到起点。 吸气, 当你执行这个动作时 。","按建议次数重复。"],"instructionStatus":"complete"},"Stiff_Leg_Barbell_Good_Morning":{"sourceName":"Stiff Leg Barbell Good Morning","name":"直腿腿部杠铃早安式体前屈","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用肩部宽度中等的姿势定位腿部。 保持头部的高度, 保持头仰向下, 使你失去平衡, 并保持直背。 这将是你的起始位置 。","保持腿的固定状态, 吸气时弯下臀部向前移动, 降低身体, 直至与地板平行 。","开始抬起吧台 当你呼气的时候 把你的躯干抬回起步位置","按建议次数重复。"],"instructionStatus":"complete"},"Stomach_Vacuum":{"sourceName":"Stomach Vacuum","name":"真空腹","instructions":["首先,用肩膀的宽度站直。把你的手放在臀部上。这是起步位置。","现在慢慢吸气,然后尽可能多地呼气,同时尽可能多地将你的胃塞进去并保持这个姿势。试着想象一下你的肚号触摸你的脊椎。","一个等离子收缩大约20秒。 在 20 秒内, 尝试正常呼吸。 然后吸入, 将胃部恢复到起始位置 。","一旦练习过这项练习, 请尝试进行超过 20 秒的练习。 提示: 您可以在40- 60 秒内工作 。","重复建议的数量 。"],"instructionStatus":"complete"},"Straight-Arm_Dumbbell_Pullover":{"sourceName":"Straight-Arm Dumbbell Pullover","name":"直臂哑铃上拉","instructions":["将一只哑铃竖直放在平板凳上。","确保哑铃稳固放在凳子上方，身体横向垂直于凳面躺下，只有肩部支撑在凳面上，形成十字姿势。髋部低于凳面，双膝弯曲，双脚稳固踩地，头部悬于凳子外。","用两只手捏住哑铃,然后用双臂将它直压在胸前。两只手掌应该按在哑铃的下侧。这是你的起步位置。注意:要始终确保练习用的哑铃是安全的。用松动盘子的哑铃可以使哑铃碎裂,摔倒在你的脸上。","保持双臂直直 慢慢降低头部后面的弧线 呼吸直到胸口有伸展","沿下放时的弧线将哑铃抬回起始位置，完成时呼气。","在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"complete"},"Straight-Arm_Pulldown":{"sourceName":"Straight-Arm Pulldown","name":"绳索直臂下拉","instructions":["以宽于肩的正握距握住高位下拉器械长杆，向后退约60厘米。","躯干屈髋前倾约30°，双臂向前充分伸展，肘部微屈；必要时调整站位，收紧背阔肌，准备动作。","呼气，保持肘部角度稳定，收缩背阔肌将横杆下拉至大腿旁。","吸气，保持手臂伸展，缓慢还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Straight_Bar_Bench_Mid_Rows":{"sourceName":"Straight Bar Bench Mid Rows","name":"直杆凳上中位划船","instructions":["将一个满载的巴铃放在凳子的尽头。 站在巴子后面的长凳上, 使用一个介质, 直截了当的握住。 站在你的臀部背部和胸部上, 保持一个中性脊椎。 这将是你的起点 。","把酒吧排成一排,拿起肩部的刀片,伸展肘部。","经过短暂的停顿 慢慢地把酒吧恢复到起点 保证一路往下走"],"instructionStatus":"complete"},"Straight_Raises_on_Incline_Bench":{"sourceName":"Straight Raises on Incline Bench","name":"上斜凳直臂前平举","instructions":["将杠铃放在上斜凳头端后方的地面上。","躺到长凳上,握紧绳索,从地板上拿起巴铃,保持手臂直直。让酒吧挂直。这是你的起步位置。","首先,在你的头前举起巴铃 保持你的手臂伸展。","回到起始位置。"],"instructionStatus":"complete"},"Stride_Jump_Crossover":{"sourceName":"Stride Jump Crossover","name":"跨步交叉跳","instructions":["站在一个盒子的侧面,你的内脚在上面, 靠近边缘。","开始将手臂向上摆动,当你推穿顶部腿时, 尽可能地往上跳, 试图将膝盖向上推。","陆地处于你开始的相反位置, 在盒子的对面。 最初放在盒子上的脚现在将躺在地上, 而现在的脚在盒子上。","重复移动, 穿越到另一边。"],"instructionStatus":"complete"},"Sumo_Deadlift":{"sourceName":"Sumo Deadlift","name":"相扑硬拉","instructions":["开始在地面上装满一杆。 接近吧台, 使吧台交叉到脚中间。 脚应该放得非常宽, 靠近领子。 弯腰拉住吧台。 胳膊应该直接放在肩膀下, 放在腿内, 可以用直伸的握手, 混合的握手或钩柄握住。 放松肩膀, 肩膀实际上会拉长你的手臂 。","深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"complete"},"Sumo_Deadlift_with_Bands":{"sourceName":"Sumo Deadlift with Bands","name":"弹力带相扑硬拉","instructions":["使用短带将它们绕过酒吧,然后在开始之前插入它们,然后设置它们。确保它们位于你脚的后半部,直接进入地板。","开始在地面上装满一杆。 接近吧台, 使吧台交叉到脚中间。 脚应该放得非常宽, 靠近颈圈。 弯腰拉住棍子。 胳膊应该直接放在肩膀下, 放在腿内, 你可以用直伸的握手, 混合的握手或钩子握手 。","深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"complete"},"Sumo_Deadlift_with_Chains":{"sourceName":"Sumo Deadlift with Chains","name":"链条相扑硬拉","instructions":["你可以把链子绑在吧台的袖子上,或者把中间的绳子套在吧台上,这样一来,重量就会增加。试图把链子的端部从盘子上移开,这样,当减低重量时,就不会击中它们。","开始在地面上装满一杆。 接近吧台, 使吧台交叉到脚中间。 脚应该放得非常宽, 靠近领子。 弯腰拉住吧台。 胳膊应该直接放在肩膀下, 放在腿内, 可以用直伸的握手, 混合的握手或钩柄握住。 放松肩膀, 肩膀实际上会拉长你的手臂 。","深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"complete"},"Superman":{"sourceName":"Superman","name":"超人式","instructions":["开始, 直躺, 脸朝下 或练习垫子。 您的手臂应该完全伸展到前面。 这是起始位置 。","同时举起你的手臂、腿和胸膛, 将收缩控制在两秒钟内。 提示 : 挤压你的下半身, 以获得这次演习的最佳结果 。 记住在此运动中要呼气 。 注意 : 当您保持合同位置时, 当您正在飞行时, 您应该看起来像超人 。","慢慢地开始放下你的手臂,腿和胸部 回到开始的位置,同时吸入。","按训练计划规定的次数重复。"],"instructionStatus":"complete"},"Supine_Chest_Throw":{"sourceName":"Supine Chest Throw","name":"仰卧胸部投掷","instructions":["当你没有伴侣或足够坚固的墙壁时,这个钻头对胸腔穿透来说是件好事。","从你胸口的球开始 用两只手放在底部","爆炸 穿过肘部 尽可能把球投到你头上","球落下来时用两只手接球"],"instructionStatus":"complete"},"Supine_One-Arm_Overhead_Throw":{"sourceName":"Supine One-Arm Overhead Throw","name":"仰卧单臂过顶投掷","instructions":["跪在地上,用一只手抓住球,把手臂伸到头后面,这是你的起步位置","启动运动在肩膀上, 将球直接扔到你面前 当你坐起来,试图去 最大距离。","球可以投给伴侣,也可以弹出墙壁。"],"instructionStatus":"complete"},"Supine_Two-Arm_Overhead_Throw":{"sourceName":"Supine Two-Arm Overhead Throw","name":"仰卧双臂过顶投掷","instructions":["跪着趴在地上","用两只手抓住球,把手臂伸到头后面,这是你的起点","启动运动在肩膀上, 将球直接扔到你面前 当你坐起来,试图去 最大距离。","球可以投给伴侣,也可以弹出墙壁。"],"instructionStatus":"complete"},"Suspended_Fallout":{"sourceName":"Suspended Fallout","name":"悬挂式身体前倾","instructions":["调整带子,把柄放在适当的高度,腰部以下。","开始站立并抓住把手。 向带子倾斜, 移动到一个伸缩位置。 这将是你的起始位置 。","保持双臂直直, 更靠近悬浮带, 让你的身体更靠近地面, 让你的肩膀伸展, 举起你的手臂, 并举起你的头。","保持中性脊椎 保持身体其余部分的直线 你的肩膀是唯一可以移动的关节","在峰值收缩期间暂停,然后回到起点。"],"instructionStatus":"complete"},"Suspended_Push-Up":{"sourceName":"Suspended Push-Up","name":"悬挂式俯卧撑","instructions":["将悬浮带固定在架子或其他物体的顶部。","倾斜到带子上, 每只手都有一个把手, 并移动到一个俯卧撑的木板位置。 您应该离地面很近, 并且保持良好的姿势。","保持一个直的,僵硬的躯体, 缓慢下降 通过允许肘部灵活。","继续直到你的肘部断开90度, 暂停之前, 您将返回到起始位置 。"],"instructionStatus":"complete"},"Suspended_Reverse_Crunch":{"sourceName":"Suspended Reverse Crunch","name":"悬挂式反向卷腹","instructions":["固定一组悬吊带, 把手挂在地上。 将自己移到离架子远处的俯卧撑板上 。","把脚放在把手上。你应该保持直立的姿势, 不允许臀部腐烂。 这将是你的开始位置 。","开始运动时要用膝盖和臀部的伸缩, 将膝盖拉到躯干上。 当你这样做的时候, 向前倾斜你的骨盆, 让你的脊椎可以伸动。","在控制运动的顶端, 回到起点。"],"instructionStatus":"complete"},"Suspended_Row":{"sourceName":"Suspended Row","name":"悬挂式划船","instructions":["在胸高处悬吊带子。 每只手拿一个把手,然后向后倾斜。 保持身体的勃起, 头部和胸部的壮大。 手臂应该完全伸展。 这将是你的起步位置 。","开始用手肘来启动运动, 慢慢拉起肩部的刀片","动议暂停后 回到起点"],"instructionStatus":"complete"},"Suspended_Split_Squat":{"sourceName":"Suspended Split Squat","name":"悬挂式分腿蹲","instructions":["吊住你的皮带,把柄从地板上拉到18到30英寸","面对设置,把后脚放在后面的把手上,头朝前,胸朝前,膝盖稍微弯曲,这是你的起步位置。","通过膝盖和臀部的伸缩, 降低到地面上, 保持脚跟的重量, 并保持整个练习的姿势 。","在运动的底部, 倒转运动, 通过臀部和膝盖 回到起点。"],"instructionStatus":"complete"},"Svend_Press":{"sourceName":"Svend Press","name":"斯文德推举","instructions":["开始站立","按下两个轻量级板块和你的手。 将板块紧紧放在胸前, 使胸肌肉发生等离子收缩。 您的手指应该向前。 这是您的起始位置 。","握紧手掌之间的盘子 将手臂伸直 在你的面前","暂停在运动的顶部, 然后慢慢回到起点。"],"instructionStatus":"complete"},"T-Bar_Row_with_Handle":{"sourceName":"T-Bar Row with Handle","name":"T杠划船（V形把手）","instructions":["将杠铃一端固定在地雷管或稳固支座内，另一端装入合适重量。","跨站在杠铃上方，将V形划船把手套在靠近杠铃片的位置，利用髋部和腿部发力站起。","采用宽站距，臀部向后、挺胸，双臂伸直，作为起始姿势。","夹紧肩胛骨并屈肘，将重量拉向上腹部，避免猛拉或借力。","顶峰短暂停顿，缓慢回到起始位置。"],"instructionStatus":"complete"},"Tate_Press":{"sourceName":"Tate Press","name":"泰特推举","instructions":["趴在平板凳上,手举着哑铃,手举着大腿,手掌对着对方。","使用大腿来帮助你拉起哑铃, 一次清洗哑铃一只手臂, 以便在肩膀宽度上将它们放在你面前。 注意: 当把哑铃放在你面前时, 请用直伸的手柄确保手臂宽度大于肩部宽度。 允许手肘指点。 这是你的起始位置 。","保持上臂的固定状态, 缓慢地将哑铃以半圆形移动, 直到它们吸入时触摸上膛。 保持对哑铃的完全控制, 不要移动上臂, 也不让胸部的哑铃休息 。","当你呼吸时, 使用您的三节曲和相同的半圆形动作来移动哑铃, 但倒着移动。 试图让哑铃在它们上移时一起移动。 将您的手臂锁在合同位置上, 保持一秒钟, 然后开始再次缓慢下降 。 提示 : 降下来至少需要两倍的时间 。","按照训练计划规定的次数重复该动作。"],"instructionStatus":"complete"},"The_Straddle":{"sourceName":"The Straddle","name":"跨坐","instructions":["开始坐好 直立的姿势 开始在V前伸展双腿","双手放在地上 尽量往前倾 保持10到20秒"],"instructionStatus":"complete"},"Thigh_Abductor":{"sourceName":"Thigh Abductor","name":"坐姿髋外展（器械）","instructions":["坐上髋外展器械，选择合适重量，将双腿置于正确位置，握住两侧把手，上半身保持稳定。","呼气，双腿缓慢向外打开，推动器械靠垫。","顶峰收缩一秒后吸气，控制双腿回到起始位置，保持上身稳定。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Thigh_Adductor":{"sourceName":"Thigh Adductor","name":"坐姿髋内收（器械）","instructions":["坐上髋内收器械，选择合适重量，将双腿置于靠垫上，双手握住侧把手，上身保持稳定。","呼气，缓慢收拢双腿，推动器械靠垫。","顶峰收缩一秒后吸气，缓慢打开双腿恢复起始姿势，避免快速冲击或借力。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Tire_Flip":{"sourceName":"Tire Flip","name":"翻轮胎","instructions":["开始抓住轮胎的底部,然后把脚往后移一点,你的胸部应该往轮胎里开。","抬起轮胎 伸展到臀部 膝盖和脚踝 开进轮胎然后抬起来","当轮胎达到45度角时,请往前走,将膝盖开进轮胎中。当您这样做时,请调整对轮胎上部的抓力,并尽可能用力推向前以完成转弯。请重复。"],"instructionStatus":"complete"},"Toe_Touchers":{"sourceName":"Toe Touchers","name":"摸脚尖","instructions":["首先,趴在地上,或用背压在地上的一个锻炼垫子。你的手臂应该放在两侧,手要朝下。","你们的腿应该相互触碰 慢慢地把腿抬高到空中 直到它们几乎垂直到地板上 膝盖稍微弯下","将手臂移开,从地上45度角度全面伸展。这是起步位置。","将下背按在地板上, 慢慢抬起脚趾, 用手触摸脚趾。 记住在进行这部分练习时要呼气 。","慢慢地开始将你的躯体和手臂 降低到开始的位置,同时吸入。 记住要保持你的手臂直指你的脚趾。","按建议次数重复。"],"instructionStatus":"complete"},"Torso_Rotation":{"sourceName":"Torso Rotation","name":"躯干旋转","instructions":["举起手来,举起手来,举起手来,举起手来,把手臂伸开,球直直伸出来,这是你的起步位置。","将身体旋转到一边, 移动时眼睛盯着球。 现在, 旋转回到相反的方向。 重复重复 10 - 20 。"],"instructionStatus":"complete"},"Trail_Running_Walking":{"sourceName":"Trail Running/Walking","name":"越野跑/徒步","instructions":["跑步或徒步在足迹上行走会很快导致血液抽动和心脏跳动。 请确定您有好鞋。 当您用小腿和臀部的肌肉拉上山丘时, 膝盖、 关节和脚踝会吸收回落的重力。 在您走下坡时, 采取较小的步骤, 保持膝盖弯曲以减少撞击, 并放慢速度以避免坠落 。","150磅的人可以沿山坡行走30分钟燃烧200多卡路里,而在平坦的表面则可以燃烧175卡路里。 如果运行这条路,150磅的人可以在30分钟内燃烧500多卡路里的热量。"],"instructionStatus":"complete"},"Trap_Bar_Deadlift":{"sourceName":"Trap Bar Deadlift","name":"斜方肌杠硬拉","instructions":["此练习将一个陷阱栏( 也称为十六进制栏) 装入适当的重量, 放在地上。 站在设备中心, 抓住两个把手 。","低低臀部 向前看 抬起胸膛","从高跟鞋开始运动 伸展你的臀部和膝盖","在行动完成后,将重量降低到控制之下的地面。"],"instructionStatus":"complete"},"Tricep_Dumbbell_Kickback":{"sourceName":"Tricep Dumbbell Kickback","name":"肱三头肌哑铃后踢","instructions":["以每只手和手掌中的哑铃开始, 直直地对着你的躯干。 请保持背部的弯曲, 膝盖向前弯, 腰部向前弯 。 您的躯干应该几乎与地板平行 。 请确保头部向上。 您的上臂应该靠近身体部位, 与地板平行。 您的前臂应该指向地板, 您要抓住重量。 您的前臂和上臂之间应该有一个90度角的角 。 这是您的起始位置 。","现在,保持你的上臂固定, 呼气并用你的三头肌来提升重量直到手臂完全扩展。 专注于移动前臂 。","在顶部收缩短暂暂停后 吸气 慢慢地把哑铃降低到起步位置","按规定次数重复该动作。"],"instructionStatus":"complete"},"Tricep_Side_Stretch":{"sourceName":"Tricep Side Stretch","name":"肱三头肌侧向拉伸","instructions":["把右臂伸过身体和左肩,用左手握住肘部,直到你感到胸口有伸展。再为另一只手臂重复一遍。"],"instructionStatus":"complete"},"Triceps_Overhead_Extension_with_Rope":{"sourceName":"Triceps Overhead Extension with Rope","name":"绳索过顶肱三头肌伸展","instructions":["将绳子绑在低滑轮上,在选择适当的重量后,用双手抓住绳子,脸朝下离开电缆。","把手放在头后, 手肘直直地指向头部。 手肘应该灵活地开始, 你可以弯曲脚, 轻轻地向机器倾斜, 以创造更大的稳定性。 这将是你的起点 。","为了进行运动 伸展到肘部 保持上臂的姿势 举起双手","在运动的顶部挤压你的三头肌, 慢慢降低重量回到起始位置。"],"instructionStatus":"complete"},"Triceps_Pushdown":{"sourceName":"Triceps Pushdown","name":"绳索下压","instructions":["将直杆或弯杆连接到高位滑轮，采用正握，双手约与肩同宽。","站稳，躯干略微前倾，上臂贴近身体并保持不动。","呼气，伸展肘关节，将把手下压至大腿前侧。","底部短暂停顿，吸气并缓慢回到起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Triceps_Pushdown_-_Rope_Attachment":{"sourceName":"Triceps Pushdown - Rope Attachment","name":"绳索肱三头肌下压","instructions":["在高位滑轮安装绳索把手，双手对握，掌心相对。","站直并略微前倾，上臂贴近躯干、垂直于地面，前臂朝向滑轮，作为起始位置。","呼气，收缩肱三头肌并伸肘，将绳索向下拉至大腿两侧，手臂充分伸展。上臂保持固定，仅前臂移动。","顶峰保持一秒，吸气并缓慢将绳索还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Triceps_Pushdown_-_V-Bar_Attachment":{"sourceName":"Triceps Pushdown - V-Bar Attachment","name":"绳索下压（V把）","instructions":["将V巴放在高滑轮上,肩膀宽度用手握住。","直直直直地站着, 并有一个非常小的倾角, 将上臂靠近你的身体, 并垂直地放在地板上。 前臂应该指向滑轮, 当它们握着棍子的时候。 拇指应该比小手指高。 这是你的起始位置 。","使用三头肌,把条子拿下来,直到它碰到你的大腿前部,手臂完全伸展到地板上。上臂应始终保持静止,只应移动前臂。当您进行运动时,应呼气。","在合同职位被再次搁置后, 慢慢地将V- bar 带到起点。 当您执行此步骤时, 请呼吸 。","按建议次数重复。"],"instructionStatus":"complete"},"Triceps_Stretch":{"sourceName":"Triceps Stretch","name":"肱三头肌拉伸","instructions":["把手放在头后面 抓住手肘 轻轻拉一下"],"instructionStatus":"complete"},"Tuck_Crunch":{"sourceName":"Tuck Crunch","name":"收膝卷腹","instructions":["首先,趴在地上,或用背压在地上的一个锻炼垫子。你的手臂应该放在两侧,手要朝下。","双腿应该用一个脚环绕另一个脚踝来交叉。 慢慢地将双腿抬高,直到你的大腿在膝盖上弯曲。 注意:膝盖和脚趾应该与地板平行,而不是大腿平行。","把胳膊从地板上移开,然后穿过它们, 让他们躺在你的胸口上。这是开始的位置。","将你的下背按在地板上, 慢慢抬起你的躯体。 记住在进行这部分练习时要呼气 。","慢慢地开始将你的躯体 降低到开始的位置,同时吸入。","按建议次数重复。"],"instructionStatus":"complete"},"Two-Arm_Dumbbell_Preacher_Curl":{"sourceName":"Two-Arm Dumbbell Preacher Curl","name":"双臂哑铃牧师凳弯举","instructions":["拿起一个双臂的哑铃,把上臂放在传教士的凳子上,或伸直的凳子。哑铃应该放在肩上。这是你的起步位置。","当你呼吸的时候,慢慢地降低哑铃 直到你的上臂伸展, 和二头肌完全拉伸。","当你呼气时,用二头肌把重量卷起来 直到你的二头肌完全收缩, 哑铃在肩膀高度。","肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。"],"instructionStatus":"complete"},"Two-Arm_Kettlebell_Clean":{"sourceName":"Two-Arm Kettlebell Clean","name":"双臂壶铃翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。","将水壶铃头伸到肩膀上, 伸展腿部和臀部, 将水壶铃头举到肩膀上。 手腕也这样旋转 。","把水壶铃放回起步位置重复"],"instructionStatus":"complete"},"Two-Arm_Kettlebell_Jerk":{"sourceName":"Two-Arm Kettlebell Jerk","name":"双臂壶铃挺举","instructions":["清理肩膀上的两个水壶铃。 在把水壶铃摇到肩膀上时, 将水壶铃从腿部和臀部上拉开, 将手腕旋转, 使手掌朝前看。 蹲低几英寸, 并快速倒转运动, 将两个水壶铃都推上肩膀上。 刚推完后, 立即蹲下, 躲在水壶铃下。 一旦水壶铃被锁上, 站起来完成运动 。"],"instructionStatus":"complete"},"Two-Arm_Kettlebell_Military_Press":{"sourceName":"Two-Arm Kettlebell Military Press","name":"双臂壶铃军事推举推举","instructions":["清洗两根壶铃, 擦干净你的肩膀。 当把壶铃摇到肩膀上时, 要通过伸展腿部和臀部, 来清理你的肩膀上的壶铃。 旋转手腕, 使手掌朝前看 。","按下水壶铃。 当水壶铃响过头时, 倾斜到重量上, 以便把水壶铃敲在头后面。 一定要收紧你的水壶、 屁股和胃, 以便增加稳定性 。"],"instructionStatus":"complete"},"Two-Arm_Kettlebell_Row":{"sourceName":"Two-Arm Kettlebell Row","name":"双臂壶铃划船","instructions":["将两只小叮当放在脚前 轻轻地弯下膝盖 然后尽量把屁股推出来","抓起两只小叮当,拉到肚子上,拿起肩部刀片,伸展肘部。保持背部直直。低调,重复。"],"instructionStatus":"complete"},"Underhand_Cable_Pulldowns":{"sourceName":"Underhand Cable Pulldowns","name":"反握高位下拉","instructions":["坐上高位下拉器械，调整压腿垫，使大腿固定，防止身体被配重拉起。","双手反握横杆，掌心朝向自己，握距窄于肩宽。","双臂伸展，躯干后倾约30°，腰背保持自然曲线并挺胸。","呼气，带动肩部及上臂向下向后，将横杆拉向上胸，肘部靠近身体，顶峰收缩背肌；躯干稳定，前臂主要负责握杆。","顶端停留一秒，吸气缓慢放回横杆，直至手臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Upper_Back-Leg_Grab":{"sourceName":"Upper Back-Leg Grab","name":"上背部及腿后侧拉伸","instructions":["坐着的时候 弯下腰 从下面用双臂拥抱你的大腿","膝盖要紧,腿要伸直,胸口要伸到膝盖上。你还可以伸展中间,把膝盖的背拉开,就像拥抱它们一样。"],"instructionStatus":"complete"},"Upper_Back_Stretch":{"sourceName":"Upper Back Stretch","name":"上部背部拉伸","instructions":["手伸出来时 手举起来 手举起来 手举起来"],"instructionStatus":"complete"},"Upright_Barbell_Row":{"sourceName":"Upright Barbell Row","name":"直立杠铃划船","instructions":["用略小于肩部宽度的手柄捏一个巴铃。 酒吧应该用手臂伸展,肘部稍微弯曲, 放在大腿顶上。 后面应该直。 这将是你的起点 。","现在呼气,用肩膀的两侧来抬起吧台,抬起肘部和侧面。 当扶起的时候,把吧台紧贴身体。 继续抬起吧室, 直到它接近下巴。 提示: 你的肘部应该驱动运动, 并且应该一直高于前臂。 记住要保持身体的固定状态, 在运动的顶端暂停一秒钟 。","吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Upright_Cable_Row":{"sourceName":"Upright Cable Row","name":"直立绳索划船","instructions":["拔出一条直线绳索,附在一条低滑轮上,上面有一条略小于肩部宽度的绳索。这个绳子应放在大腿的顶部。你的胳膊应伸展,手肘应稍弯,背部应直。这是你的起步位置。","用肩膀抬起绳索,当你呼气的时候。 条子应该靠近身体, 继续抬起它, 直到它接近下巴。 提示: 肘部应该驱动运动。 当你抬起绳子时, 肘部总是会高于前臂。 另外, 保持躯干固定, 暂停在运动的顶部一秒钟 。","吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Upright_Row_-_With_Bands":{"sourceName":"Upright Row - With Bands","name":"直立划船使用弹力带","instructions":["首先, 站在一个练习带上, 使紧张状态从手臂的长度开始。 用略小于肩部宽度的伸伸手柄来拉开把手柄。 把手柄应该放在大腿的顶部。 您的手臂应该伸展, 手肘应该稍微弯曲, 背应该直。 这将是你的起始位置 。","使用侧肩来抬起把手。 把手应该靠近身体, 当你移动的时候。 继续抬起手柄, 直到他们接近下巴。 提示: 您的肘部应该驱动运动。 当你抬起把手的时候, 您的肘部分应该一直高于前臂。 另外, 请保持脚趾固定, 暂停一下 。","把手慢慢往下移到起始位置。 当您执行这部分动作时, 吸气 。","按建议次数重复。"],"instructionStatus":"complete"},"Upward_Stretch":{"sourceName":"Upward Stretch","name":"向上伸展","instructions":["双手伸出头顶 手掌触摸","慢慢地把你的手举起来 背部保持直。"],"instructionStatus":"complete"},"V-Bar_Pulldown":{"sourceName":"V-Bar Pulldown","name":"V把高位下拉","instructions":["坐在一台拖拉机上 上面的滑轮上有一台V -Bar","调整机器的膝盖 以适应你的身高。这些垫子将防止你的身体被 与酒吧相连的抵抗运动所唤醒。","用手掌对着对方抓住V巴。 胸口伸出来, 稍微靠后一点( 大约30度) , 以更好地接触拉特。 这将是你的起始位置 。","使用拉链, 拉下绳子, 挤压肩部刀片。 继续直到你的胸口接近V- bar 。 执行此动作时呼气 。 提示: 在整个动作中保持躯体静止 。","保持合同位置后 慢慢地把酒吧 回到起点 当你呼吸。","重复规定重复次数。"],"instructionStatus":"complete"},"V-Bar_Pullup":{"sourceName":"V-Bar Pullup","name":"V把引体向上","instructions":["从将V-bar中间放在拉起栏中间开始(假设您正在使用的拉起站没有中性抓柄柄)。 V-bar把手将朝下,以便您通过使用拉起棒挂起。","一旦你稳妥地放置了V巴, 就会从每边拿起一根棍子, 并挂起它。 把你的胸口伸出来, 稍微往后倾一点, 以便更好地使用拉特。 这将是你的起点 。","使用 lats, 拉起你的躯干, 轻轻地将头靠在后面, 这样你就不会用下巴棒打自己。 继续直到你的胸部接近 V bar 。 当您执行这个动作时, 呼气 。","保持合同位置后 慢慢地把身体 降回到开始的位置","重复规定重复次数。"],"instructionStatus":"complete"},"Vertical_Swing":{"sourceName":"Vertical Swing","name":"垂直摆动","instructions":["允许哑铃在两腿之间挂起手臂 用两只手握住它 保持你的背部和头部","扭动两腿之间的哑铃 扭动臀部 稍微弯下膝盖","将你的臀部、膝盖和脚踝 推向上方 将头部的哑巴摇动","当你降落时,吸收撞击 通过你的腿 并画哑铃到你的躯干 在下一次重复之前。"],"instructionStatus":"complete"},"Walking_Treadmill":{"sourceName":"Walking, Treadmill","name":"行走跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。","Treadmills 提供方便、心血管治疗,通常比步行出外效果要小。 当走路时,你应该以中速的速度移动,而不是休闲的速度移动。作为低强度的活动,行走不会燃烧像其他活动一样多的卡路里,但是仍然能带来很大的好处。 150磅的人会燃烧大约175卡路里每小时走4英里30分钟,而450卡路里跑得比走路快一倍。 保持正确的姿势, 并且只在必要时保持手柄, 比如, 跳下或检查心脏速度时。"],"instructionStatus":"complete"},"Weighted_Ball_Hyperextension":{"sourceName":"Weighted Ball Hyperextension","name":"负重健身球挺身","instructions":["首先,躺到锻炼球上,你的躯体对着球,平行在地板上。脚的球应该压在地板上,以帮助保持平衡。在下巴或颈部后面放一个加权板。这是起步位置。","弯腰和背部,慢慢地抬起你的躯体。 记住在这次运动中要呼气。","将你的背部收缩一秒钟 吸气时将你的躯干 降回到起点","按训练计划规定的次数重复。"],"instructionStatus":"complete"},"Weighted_Ball_Side_Bend":{"sourceName":"Weighted Ball Side Bend","name":"负重健身球侧屈","instructions":["首先,躺在一个锻炼球上 左侧的躯体(乳头,臀部和肩膀) 压在球上。","您的脚应该放在地板上, 您的双腿被交叉, 并挂在球上。 抓住一个重量级板块, 右手直接放在您的头的右侧 。 提示 : 请确保板的光滑侧面 放在您的头上 。","把左臂放在身体上, 使手掌放在胸前。 在左臂和上臂之间应该有一个右角度。 这是起始位置 。","抬起你的躯体侧面,在呼吸时在腰部上横向伸展。","保持收缩一秒钟 慢慢地回到起点 吸气","按建议次数重复。","切开侧面重复练习"],"instructionStatus":"complete"},"Weighted_Bench_Dip":{"sourceName":"Weighted Bench Dip","name":"负重凳臂屈伸","instructions":["为了进行这项练习,你必须在背后安一长凳,在背前安一长板。长板要与你的身体垂直,紧紧靠你身体的两只手,紧紧地坐在一长板上,肩宽地分开。你的胳膊要宽一些。","双腿将伸展到另一张长凳上方。 您的双腿应该与地板平行, 您的躯体要与地板平行。 请将哑铃放在您的大腿上。 注意: 此练习最好与伴侣一起进行, 因为将重量放在您的大凳上, 可能会在无助的情况下造成伤害。 这将是你的起始位置 。","吸气并屈肘缓慢下降身体，直到上臂与前臂夹角略小于90°。整个动作中肘部尽量靠近身体，前臂始终朝下。","利用你的三头肌 让你的躯体再次升起, 抬起自己 回到起始位置 同时呼气。","按建议次数重复。"],"instructionStatus":"complete"},"Weighted_Crunches":{"sourceName":"Weighted Crunches","name":"负重卷腹","instructions":["趴在地上 躺在凳子上 膝盖弯曲90度角","胸前举重,不然就压在身上,这是你的起步位置","现在,呼气和慢慢地开始把你肩膀从地板上卷下来。你的肩膀应该从地板上爬出来大约4英寸,而你的下背则留在地板上。","在运动的顶端, 伸展你的腹部 并保持短暂的暂停。","然后吸气,慢慢地降低 回到起点。"],"instructionStatus":"complete"},"Weighted_Jump_Squat":{"sourceName":"Weighted Jump Squat","name":"负重跳跃深蹲","instructions":["将一个轻装的巴铃放在肩膀背上。您也可以使用重量背心、沙袋或其他类型的阻力来进行此项练习。","重量应该足够轻,不会大大减慢你的步伐。你的脚应该放在肩膀宽度之外,头部和胸部抬起。这将是你的起步位置。","使用反向动作, 部分蹲下, 并立即倒转方向 从地面爆炸, 延伸到你的臀部、 膝盖和脚踝。 在整个跳跃中保持良好的姿势 。","当你回到地面,吸收冲击 通过你的腿。"],"instructionStatus":"complete"},"Weighted_Pull_Ups":{"sourceName":"Weighted Pull Ups","name":"负重拉踏台阶","instructions":["将 重量 放在 浸泡带 上 、 紧紧 放在 你 腰上 。 用手 的 手 向前 抓住 拉杆 。 中等 握手 时 , 双手 的 宽度 应该是 中等 的 。 两臂 都 要 在 你 面前 伸展 、 按 所 选 的 握棒 。","你会想把你的躯体带回大约30度的同时 在你的背部下方做一个弯曲 并伸出胸膛,这是你的起点","现在,呼气并拉起你的躯干,直到你的头在你的手上。当你到达顶级合同位置时, 集中力量来回挤压你的肩上的刀片。","在最高级合同职位上短暂的一瞬间之后, 吸气,慢慢地将你的躯干 降回到起点,你的手臂伸展,你的领带完全拉伸。"],"instructionStatus":"complete"},"Weighted_Sissy_Squat":{"sourceName":"Weighted Sissy Squat","name":"负重西西式深蹲","instructions":["站直,双脚肩宽,脚尖举高,用一只手握住蹲着的架子和对手的束子,将盘子放在胸前。这是你的起步位置。","当你用一只手臂抱住自己时,请弯下膝盖,慢慢地将你的骨骼和膝盖伸向地面。当你的上下两腿几乎形成90度角时,吸气并停下来。保持伸展位置一秒钟。","握一秒钟后,用大腿肌肉 把你的躯干带回起步位置","按建议时长重复。"],"instructionStatus":"complete"},"Weighted_Sit-Ups_-_With_Bands":{"sourceName":"Weighted Sit-Ups - With Bands","name":"负重坐踏台阶使用弹力带","instructions":["首先把绳子绑在滑板凳的底部。把把手放在滑板凳的内部,这样躺下时,你就可以达到它们两个。","将双腿从下降机中移开, 直到它们被固定住。 现在用两只手伸到锻炼波段。 使用绳索( 向前伸动) 握住把手柄。 将腿放在领骨上, 将手腕旋转到中性柄上 。 注意: 您的手臂在整个练习中应该保持固定状态 。 这是起始位置 。","将身体向上移动, 直至上身在呼气时垂直到地板上。 将收缩维持在第二位, 然后将上身往下移到开始位置, 吸入 。","按建议次数重复。"],"instructionStatus":"complete"},"Weighted_Squat":{"sourceName":"Weighted Squat","name":"负重深蹲","instructions":["首先将两张平板椅的肩部宽度分开。 站在上面, 用你觉得舒服的重量将加权带包在腰部上。 请确定脚趾正对面 。","一旦你站直了,双腿之间的重量就悬在两腿之间, 将双臂伸展到身体的一侧。这是起步位置。","开始在膝盖上保持直立的姿势, 头部向上。 继续往下, 直至上腿和小腿之间的角小于90度( 这是上腿与地板平行的点 ) 。 当您执行运动的这一部分时, 吸入。 提示 : 如果您正确进行运动, 膝盖前部应该用直径做一个假想的直线, 直径与前部的直指垂直 。 如果您的膝盖超过想象的直线( 如果跨过脚趾 ) , 那么您就会对膝盖施加不适当的压力, 并且动作不正确 。","开始移动身体, 开始用脚球推平板凳的地板, 主要是在您重新拉直腿并回到起始位置时。 当您进行这部分练习时, 呼气 。","按建议次数重复。"],"instructionStatus":"complete"},"Wide-Grip_Barbell_Bench_Press":{"sourceName":"Wide-Grip Barbell Bench Press","name":"宽握距杠铃卧推","instructions":["坐在平板凳上,脚固定在地板上。用距离肩膀宽度约3英寸的伸展杆,把绳子从架子上抬起来,用锁住的手臂紧紧地扶住。这个棒子将直直地伸到身体和地板上。这是你的起步位置。","当你呼吸的时候 慢慢下来 直到你感觉到中间胸口的酒吧","稍稍暂停一下, 当呼吸时, 将酒吧带回起始位置, 并用胸部肌肉将酒吧推开。 将手臂锁住, 将胸口挤到合同位置, 保持一下, 然后开始慢慢下来 。 提示 : 降下来至少需要两倍于升起的时间 。","按规定次数重复该动作。"],"instructionStatus":"complete"},"Wide-Grip_Decline_Barbell_Bench_Press":{"sourceName":"Wide-Grip Decline Barbell Bench Press","name":"宽握距下斜杠铃卧推","instructions":["躺回一个弯曲的凳子上, 脚被牢牢地锁在凳子前方。 用一个宽的、 伸展的手柄, 距离肩膀宽度大约三英寸, 把铁棒从架子上举起来, 用手锁住。 棍子会与身体和地板垂直。 这将是你的起始位置 。","当你呼吸的时候 慢慢下来 直到你感觉到你的下胸的酒吧","稍稍暂停一下, 当呼吸时, 将酒吧带回起始位置, 并用胸部肌肉将酒吧推开。 将手臂锁住, 将胸口挤到合同位置, 保持一下, 然后开始慢慢下来 。 提示 : 降下来至少需要两倍于升起的时间 。","按规定次数重复该动作。"],"instructionStatus":"complete"},"Wide-Grip_Decline_Barbell_Pullover":{"sourceName":"Wide-Grip Decline Barbell Pullover","name":"宽握距下斜杠铃上拉","instructions":["躺到一个弯曲的凳子上, 两条腿都牢牢地锁在位置上。 用直伸的握手( 手对着手) 伸到头后面的barbell。 练习时, 一定要抓住宽度大于肩部宽度的barball。 使用手臂, 慢慢地把barbell从地板上抬起来 。","如果位置合适,你的手臂应该完全伸展 并且垂直到地板上。这是起步位置。","开始将巴铃以半圆形的动作向下移动, 仿佛你会把它放在地板上, 但是, 当手臂与地板平行时停止。 提示 : 一直保持手臂的伸展 。 运动应该只在肩膀关节发生 。 当您执行运动的这一部分时, 吸入 。","现在在呼气时把巴铃抬起来,直到你回到起点。 记住时刻要完全控制巴铃。","按照训练计划规定的次数重复该动作。","完成后,慢慢降低巴铃 回到你的头部,并释放它。"],"instructionStatus":"complete"},"Wide-Grip_Lat_Pulldown":{"sourceName":"Wide-Grip Lat Pulldown","name":"宽握高位下拉","instructions":["坐在高位下拉器械上，使用连接顶部滑轮的长杆。根据身高调整压腿垫，使大腿固定，避免身体被配重拉起。","掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直，躯干向后倾约30°，保持腰背自然曲线并挺胸，作为起始姿势。","呼气，带动肩部和上臂向下、向后，将横杆拉至上胸附近。顶峰主动收缩背部肌肉，躯干保持稳定，前臂主要负责握住横杆，避免用手臂单独发力。","顶峰夹紧肩胛骨并保持一秒，随后吸气，缓慢放回横杆，直至双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Wide-Grip_Pulldown_Behind_The_Neck":{"sourceName":"Wide-Grip Pulldown Behind The Neck","name":"宽握距下拉后侧颈部","instructions":["坐到高位下拉器械上，双手握住顶部滑轮连接的宽杆。调整膝垫高度，使其贴合大腿，防止下拉时身体被配重带起。","以手掌向前的手掌抓住吧。 手掌要宽一些, 需要用比肩部宽的距离拉开你的手。 中等的把手需要用与肩部宽度相等的距离拉出来, 并用比肩膀宽小的距离拉近。","双臂伸展在你面前, 握着所选的握带宽度, 举起头来。 想象一下从酒吧中心到颈部后面的一条虚构的线。 这是你的起点 。","呼吸时, 将条子拉下来, 直到它通过拉肩和上臂来抚摸你脖子的背部。 提示 : 一旦你到达完全合约的位置, 就会集中挤压后面的肌肉。 上部的肌肉应该保持静止, 只有手臂应该移动。 前臂不应该做其他工作, 除了握着条子之外; 因此不要试图用前臂拉下吧 。","紧紧紧紧地把肩部的刀片挤在一起, 慢慢地把栏杆抬回起步位置, 当手臂完全伸展, 杆子完全拉伸。 在这部分运动中吸入 。","按规定次数重复该动作。"],"instructionStatus":"complete"},"Wide-Grip_Rear_Pull-Up":{"sourceName":"Wide-Grip Rear Pull-Up","name":"宽握距后侧引体向上","instructions":["采用宽握距正握引体向上杆。","双臂伸展在你面前 握着吧台 抬起你的躯干 抬起头来 从拉起的吧台到脖子的后部","拉起你的躯干,直到吧台靠近你的脖子。 要做到这一点, 请将肩膀和上臂往下拉, 并稍微向前倾一点。 当您执行运动的这一部分时, 呼气 。 提示 : 一旦你到达了完全合同的位置, 就会集中挤压后面的肌肉 。 顶部的躯干应该保持静止, 因为它在空间中移动, 只有手臂应该移动 。 前臂不应该做其他工作, 只能保持栏杆 。","顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。","按规定次数重复该动作。"],"instructionStatus":"complete"},"Wide-Grip_Standing_Barbell_Curl":{"sourceName":"Wide-Grip Standing Barbell Curl","name":"宽握距站姿杠铃弯举","instructions":["举起手来, 举起头来, 手举起来, 把手举起来。 手掌应该朝前看。 手肘应该靠近身体。 这将是你的起始位置 。","保持上臂固定，呼气并弯举重量，收缩肱二头肌。注意：只有前臂移动。","继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Wide_Stance_Barbell_Squat":{"sourceName":"Wide Stance Barbell Squat","name":"宽距站距杠铃深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离架子远一点, 用脚趾的宽度姿势把腿放好。 头抬高一点, 低头会让你失去平衡, 并保持直背。 这将是你的起点 。","缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。","呼气，以脚跟蹬地，同时伸直双腿，将杠铃抬起并回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Wide_Stance_Stiff_Legs":{"sourceName":"Wide Stance Stiff Legs","name":"宽站距直腿硬拉","instructions":["开始在地板上装满一个巴铃。 采取宽阔的姿势, 然后弯下臀来抓吧台。 你的臀部应该尽可能后退, 腿应该几乎直。 保持你的背部, 头部和胸部。 这将是你的起步位置 。","开始运动时要用臀部, 当允许手臂挂直时, 把它们往前推。 继续直到你站直, 然后慢慢地将重量返回到起始位置 。 对于连续的代表来说, 重量不需要触碰地板 。"],"instructionStatus":"complete"},"Wind_Sprints":{"sourceName":"Wind Sprints","name":"风冲刺跑","instructions":["手脚应该伸长,这是你的起步位置","开始快速抬起膝盖,不要摇动身体或腿","立刻把腿转过来 抬起膝盖 尽可能高","继续双腿交替,直到完成整套任务。"],"instructionStatus":"complete"},"Windmills":{"sourceName":"Windmills","name":"风车式","instructions":["双臂伸向两侧,双腿直直躺,这是你的起步位置","抬起一条腿,快速穿过身体 试图触摸地 靠近相反的手。","返回起始位置, 用相反的腿重复。 继续交替进行 10 - 20 重复 。"],"instructionStatus":"complete"},"Worlds_Greatest_Stretch":{"sourceName":"World's Greatest Stretch","name":"世界最佳拉伸","instructions":["这是三段延伸。 开始是往前跳, 前脚平在地上, 脚脚在脚趾上。 膝盖弯曲, 蹲下, 直到膝盖接近地面。 保持躯干直立, 并保持这个位置 10 20 秒 。","现在,把手臂放在你前腿的同一侧, 手肘放在脚边。另一只手应该放在地上, 与你的主腿平行, 以帮助支持你完成这一段的伸展。","10 - 20 秒后, 把手放在前脚的两侧。 将前脚的脚趾从地上抬高, 并调整腿部。 您可能需要重新定位后腿来这样做 。 请保持 10 -20 秒, 然后重复另一侧的整个序列 。"],"instructionStatus":"complete"},"Wrist_Circles":{"sourceName":"Wrist Circles","name":"腕部绕环","instructions":["从直立开始,你的双脚相互隔开,将双臂伸到两侧,直到双臂完全伸展,与双肩均匀的高度平行。提示:你的躯体和双臂应写上字母“T:手掌应朝下。这是起步位置。”","除了手腕外, 保持整个身体的固定状态, 开始在圆形运动中旋转手腕 。 提示 : 您正在尝试用手作为刷子来绘制圆圈 。 当您进行此项练习时, 正常呼吸 。","按建议次数重复。"],"instructionStatus":"complete"},"Wrist_Roller":{"sourceName":"Wrist Roller","name":"腕力滚轮","instructions":["首先,你应当用伸伸的手柄(手掌)直立地抓住手腕滚动器。你的脚应该被肩膀分开。","慢慢地举起两只手臂, 直到它们完全伸展, 与你面前的地板平行。 注意: 确定绳索不会被滚筒缠住。 您的整个身体应该保持固定, 除了前臂。 这是起始位置 。","一次旋转一只手腕 向上移动 将绳子绕过滚筒 将重量提升到吧台","一旦重量达到巴, 慢慢开始降低重量 通过旋转手腕 向下运动,直到重量到达起始位置。","重复在您的程序内规定的重复次数 。"],"instructionStatus":"complete"},"Wrist_Rotations_with_Straight_Bar":{"sourceName":"Wrist Rotations with Straight Bar","name":"直杆腕部旋转","instructions":["用手和手朝下握个巴铃; 手按肩宽度。 这将是你的起点 。","每只手相互交错, 伸展手腕来进行动作, 仿佛你正在卷起报纸。 继续前后交替, 直到失败 。","旋转手腕,向相反方向旋转, 继续交替运动直到失败 。"],"instructionStatus":"complete"},"Yoke_Walk":{"sourceName":"Yoke Walk","name":"扛架行走","instructions":["枷锁通常是用枷锁装置完成的,但有时是用冰箱或其他重物完成的。","开始是把仪器从肩膀后部拉开,头朝前和向后伸直,通过驾车从高跟鞋上抬起枷锁。","使用短短的、 快速的步态开始快速行走。 您可以持有枷锁的侧边站位来帮助固定它并保持它的位置。 继续尽可能快的距离, 通常为 75- 100 英尺 。"],"instructionStatus":"complete"},"Zercher_Squats":{"sourceName":"Zercher Squats","name":"泽奇尔深蹲","instructions":["此练习最好在蹲下架内进行, 以安全为目的 。 首先, 开始将栏设在最符合您的高度的架子上 。 正确的高度应该位于腰部上方, 但位于胸部下方 。 一旦选择正确的高度, 并装入了栏杆, 双手将锁定在手臂上方, 并将栏杆放在前臂和上臂之间 。","抬起吧台, 使它处于你的前臂顶端。 如果您稳住吧台, 它应该看起来像你的手臂交叉了, 但有一个横穿他们的吧台。","离开深蹲架，双脚采用与肩同宽的中等站距，脚尖略微外展。始终抬头目视前方，避免低头导致失去平衡，同时保持背部挺直。这是起始姿势。（此处以中等站距为例，可根据训练目标选择宽站距或窄站距。）","开始通过弯曲膝盖, 保持头部直立的姿势。 继续往下, 直至上腿和小腿之间的角小于90度( 这是上腿与地板平行的点 ) 。 当您执行运动的这一部分时, 吸入 。 提示 : 如果您做对了运动, 膝盖前部应该做一个假想的直线, 直径与前部的直指垂直。 如果您的膝盖超过想象的直线( 如果跨过脚趾 ) , 那么您就会在膝盖上施加不适当的压力, 并且动作是不正确的 。","开始抬起吧台,当你呼气的时候, 用脚的球推地板, 主要是当你再把腿拉直,然后回到起步位置。","按建议次数重复。"],"instructionStatus":"complete"},"Zottman_Curl":{"sourceName":"Zottman Curl","name":"佐特曼弯举","instructions":["身体直立站好，双手各持一只哑铃，手臂自然垂于身体两侧，肘部靠近躯干。","确保手掌对着对方,这是你的起点","在保持上臂固定时, 将重量弯曲, 当您在呼吸时将比塞普绑紧。 只有前臂可以移动 。 您的手腕应该旋转, 以便您有一个固定的手腕。 继续移动, 直到您的比塞普完全连接好, 哑铃处于肩膀水平 。","保持合同位置一秒钟 当你挤压biceps。","现在,在签约的位置, 旋转你的手腕 直到现在你有一个 脉冲( 面向下) 抓住拇指 在比小指更高的位置。","慢慢地 开始把哑铃拿下来 使用电动控制。","当哑铃关上你的大腿, 开始旋转手腕, 这样你就可以回到一个中立的手柄。","按建议次数重复。"],"instructionStatus":"complete"},"Zottman_Preacher_Curl":{"sourceName":"Zottman Preacher Curl","name":"佐特曼牧师凳弯举","instructions":["你们当在每只手中拿一只哑铃,你们当把你们的上臂放在传教士的凳子上,或放在斜椅上。哑铃应放在肩高处,肘部应伸缩。手掌要伸直,手掌要握住哑铃。这是你们的起步位置。","当你呼吸时, 慢慢降低哑铃 保持棕榈下 直到你的上臂被伸展, 你的比塞普完全被拉伸。","手腕在运动的底部旋转 这样手掌就会向上移动","当你呼气的时候,用你的二头肌把重量卷起来,直到它们完全合好,哑铃在肩高处。再次记住,为了确保完全收缩,你必须把小手指放在拇指上。","紧紧地在合同位置挤压二头肌 转动手腕 让手掌再次向下朝下","按建议次数重复。"],"instructionStatus":"complete"}}};
(function () {
  "use strict";
  var locale = window.__GO2FGYM_CN__ || {};
  var ui = locale.ui || {};
  var terms = locale.terms || {};
  var exercises = locale.exercises || {};
  var uiLower = Object.create(null);
  var termLower = Object.create(null);
  var exerciseByName = Object.create(null);
  var exerciseByChineseName = Object.create(null);
  Object.keys(ui).forEach(function (key) { uiLower[key.toLowerCase()] = ui[key]; });
  Object.keys(terms).forEach(function (key) { termLower[key.toLowerCase()] = terms[key]; });
  Object.keys(exercises).forEach(function (id) {
    var item = exercises[id];
    if (item && item.sourceName) exerciseByName[item.sourceName.toLowerCase()] = item;
    if (item && item.name) exerciseByChineseName[item.name.toLowerCase()] = item;
  });

  function dynamicText(value) {
    var m;
    if ((m = value.match(/^(\\d+) exercises for (.+?) stored on this phone(?:, updated (.+?))?\\. Photos and instructions from free-exercise-db \\(public domain\\)\\.$/i))) {
      var equipment = m[2].split(/\\s*,\\s*|\\s+and\\s+/i).map(function (name) {
        return termLower[name.trim().toLowerCase()] || name.trim();
      }).join("、");
      return "本机已保存 " + m[1] + " 个动作（" + equipment + "）" + (m[3] ? "，更新于 " + m[3] : "") + "。图片与教学说明来自 free-exercise-db（公共领域）。";
    }
    if ((m = value.match(/^(\\d+)\\s+exercises?$/i))) return m[1] + " 个动作";
    if ((m = value.match(/^(\\d+)\\s+selected:?$/i))) return "已选择 " + m[1] + " 个";
    if ((m = value.match(/^Show\\s+(\\d+)\\s+exercises?$/i))) return "查看 " + m[1] + " 个动作";
    if ((m = value.match(/^Pick\\s+(\\d+)\\s+exercises?$/i))) return "选择 " + m[1] + " 个动作";
    if ((m = value.match(/^Workout\\s+\\((\\d+)\\)$/i))) return "训练（" + m[1] + "）";
    if ((m = value.match(/^(\\d+)\\s+sets?$/i))) return m[1] + " 组";
    if ((m = value.match(/^(\\d+)\\s+workouts?$/i))) return m[1] + " 次训练";
    if ((m = value.match(/^Remove set\\s+(\\d+)$/i))) return "移除第 " + m[1] + " 组";
    if ((m = value.match(/^Complete\\s+(\\d+)$/i))) return "完成第 " + m[1] + " 组";
    if ((m = value.match(/^Set\\s+(\\d+) reps$/i))) return "设置第 " + m[1] + " 组次数";
    if ((m = value.match(/^Set\\s+(\\d+) weight in (.+)$/i))) return "设置第 " + m[1] + " 组重量（" + m[2] + "）";
    if ((m = value.match(/^Weight in (.+)$/i))) return "重量（" + m[1] + "）";
    if ((m = value.match(/^Rest\\s+(\\d+) seconds longer$/i))) return "休息再延长 " + m[1] + " 秒";
    if ((m = value.match(/^Last time, (.+): (.+)$/i))) return "上次训练（" + m[1] + "）：" + m[2];
    if ((m = value.match(/^Go2FGym v(.+)$/i))) return "Go2FGym 版本 " + m[1];
    if ((m = value.match(/^New version (.+)$/i))) return "发现新版本 " + m[1];
    if ((m = value.match(/^Preview: (.+)$/i))) return "预览：" + m[1];
    if ((m = value.match(/^Preview (.+)$/i))) return "预览：" + m[1];
    if ((m = value.match(/^Add a set to (.+)$/i))) return "为「" + m[1] + "」添加一组";
    if ((m = value.match(/^Complete exercise$/i))) return "完成动作";
    if ((m = value.match(/^Do (.+) next$/i))) return "下一步：" + m[1];
    if ((m = value.match(/^(\\d+) days ago$/i))) return m[1] + " 天前";
    if ((m = value.match(/^(\\d+) this week$/i))) return "本周 " + m[1] + " 次训练";
    if ((m = value.match(/^This week, Monday to Sunday$/i))) return "本周（周一至周日）";
    if ((m = value.match(/^This week: (\\d+) workouts?, (\\d+) sets?(?:, (.+) lifted)?\\.$/i))) return "本周：" + m[1] + " 次训练，" + m[2] + " 组" + (m[3] ? "，累计举起 " + m[3] : "") + "。";
    if ((m = value.match(/^Set (\\d+) of (\\d+)(.*)$/i))) return "第 " + m[1] + " 组 / 共 " + m[2] + " 组" + m[3];
    if ((m = value.match(/^Writing a (.+) title and description…$/i))) return "正在撰写" + m[1] + "风格的标题和描述…";
    if ((m = value.match(/^Build next workout: (.+), based on (.+)$/i))) return "根据 " + m[2] + " 生成下一次训练：" + m[1];
    if ((m = value.match(/^You have Go2FGym (.+)\\. New versions come through the App Store \\(or TestFlight\\)\\.$/i))) return "当前使用 Go2FGym " + m[1] + "。新版本通过 App Store（或 TestFlight）提供。";
    if ((m = value.match(/^You have (.+)\\. Here’s what you get:$/i))) return "当前版本：" + m[1] + "。本次更新包括：";
    if ((m = value.match(/^Blueprint (.+) · since (.+) (.+)$/i))) return "蓝图 " + m[1] + " · 自 " + m[2] + " " + m[3];
    if ((m = value.match(/^About (.+) min, (.+), (.+)\\.$/i))) return "约 " + m[1] + " 分钟，" + m[2] + "，" + m[3] + "。";
    if ((m = value.match(/^Counting since (.+)$/i))) return "统计起始日期：" + m[1];
    return value;
  }

  var exerciseNameRules = [
    ["Romanian Deadlift", "罗马尼亚硬拉", true], ["Triceps Pushdown", "肱三头肌绳索下压", true],
    ["Rear Delt Fly", "反向飞鸟", true], ["Reverse Fly", "反向飞鸟", true],
    ["Lateral Raise", "侧平举", true], ["Front Raise", "前平举", true], ["Calf Raise", "提踵", true],
    ["Leg Extension", "腿屈伸", true], ["Leg Curl", "腿弯举", true], ["Leg Press", "腿举", true],
    ["Shoulder Press", "肩推", true], ["Chest Press", "胸推", true], ["Bench Press", "卧推", true],
    ["Cable Crossover", "绳索夹胸", true], ["Chest Fly", "胸部飞鸟", true],
    ["Hip Thrust", "臀推", true], ["Glute Bridge", "臀桥", true],
    ["Russian Twist", "俄罗斯转体", true], ["Mountain Climber", "登山跑", true],
    ["Jumping Jack", "开合跳", true], ["Box Jump", "箱跳", true], ["Good Morning", "早安式体前屈", true],
    ["Chin-Up", "反手引体向上", true], ["Chin Up", "反手引体向上", true],
    ["Pull-Up", "引体向上", true], ["Pull Up", "引体向上", true],
    ["Push-Up", "俯卧撑", true], ["Pushups", "俯卧撑", true],
    ["Back Extension", "背部伸展", true], ["Triceps Extension", "肱三头肌伸展", true],
    ["Deadlift", "硬拉", true], ["Squat", "深蹲", true], ["Row", "划船", true],
    ["Curl", "弯举", true], ["Flyes", "飞鸟", true], ["Fly", "飞鸟", true],
    ["Pushdown", "下压", true], ["Pulldown", "下拉", true], ["Pull Down", "下拉", true],
    ["Lunge", "弓步蹲", true], ["Shrug", "耸肩", true], ["Plank", "平板支撑", true],
    ["Crunches", "卷腹", true], ["Crunch", "卷腹", true], ["Sit-Up", "仰卧起坐", true],
    ["Dip", "臂屈伸", true], ["Kickback", "后踢", true], ["Leg Raise", "抬腿", true],
    ["Ab Roller", "腹肌滚轮", true], ["Air Bike", "风阻单车", true],
    ["Ankle Circles", "踝关节绕环", true], ["Arm Circles", "手臂绕环", true],
    ["Around The Worlds", "环绕飞鸟", true], ["Band Pull Apart", "弹力带反向拉开", true],
    ["Band Skull Crusher", "弹力带仰卧臂屈伸", true], ["Barbell Ab Rollout", "杠铃腹肌滚轮", true],
    ["Barbell Side Bend", "杠铃侧屈", true], ["Bicycling, Stationary", "固定单车", true],
    ["Bicycling", "骑行", true], ["Jump Rope", "跳绳", true], ["Step Ups", "踏台阶", true],
    ["Step Up", "踏台阶", true], ["Windmill", "风车式", true], ["Swing", "摆动", true],
    ["Clean", "翻举", true], ["Snatch", "抓举", true], ["Jerk", "挺举", true],
    ["Stretch", "拉伸", true], ["Rotations", "旋转", true], ["Rotation", "旋转", true],
    ["Twist", "转体", true], ["Reach", "伸展", true], ["March", "踏步", true],
    ["Walk", "行走", true], ["Run", "跑步", true], ["Drag", "拖行", true],
    ["Throw", "投掷", true], ["Pull Apart", "反向拉开", true], ["Rollout", "滚轮伸展", true],
    ["Flexion", "屈曲", true], ["Abduction", "外展", true], ["Adduction", "内收", true],
    ["Press", "推举", true], ["Raise", "平举", true],
    ["Bicep", "肱二头肌", false], ["Biceps", "肱二头肌", false],
    ["Tricep", "肱三头肌", false], ["Triceps", "肱三头肌", false],
    ["Hamstring", "腘绳肌", false], ["Adductor", "内收肌", false],
    ["Chest", "胸部", false], ["Shoulder", "肩部", false], ["Back", "背部", false],
    ["Glute", "臀部", false], ["Calf", "小腿", false], ["Forearm", "前臂", false],
    ["Advanced", "进阶", false], ["Beginner", "初级", false], ["Intermediate", "中级", false],
    ["Underhand", "反手", false], ["Overhand", "正手", false], ["Neutral Grip", "对握", false],
    ["Grip", "握距", false], ["Kneeling", "跪姿", false], ["Prone", "俯卧", false],
    ["Supine", "仰卧", false], ["One Arm", "单臂", false], ["Two Arm", "双臂", false],
    ["Dumbbell", "哑铃", false], ["Barbell", "杠铃", false], ["Kettlebell", "壶铃", false],
    ["Smith Machine", "史密斯机", false], ["Resistance Band", "弹力带", false],
    ["Cable", "绳索", false], ["Machine", "器械", false], ["Bodyweight", "徒手", false],
    ["Incline", "上斜", false], ["Decline", "下斜", false], ["Seated", "坐姿", false],
    ["Standing", "站姿", false], ["Lying", "仰卧", false], ["Bent Over", "俯身", false],
    ["Stiff-Legged", "直腿", false], ["Close-Grip", "窄握距", false], ["Wide-Grip", "宽握距", false],
    ["Medium-Grip", "中握距", false], ["Close Grip", "窄握距", false], ["Wide Grip", "宽握距", false],
    ["Medium Grip", "中握距", false], ["Single-Arm", "单臂", false], ["One-Arm", "单臂", false],
    ["Alternating", "交替", false], ["Alternate", "交替", false], ["Reverse", "反向", false],
    ["Front", "前", false], ["Lateral", "侧", false], ["Rear", "后侧", false],
    ["Overhead", "过顶", false], ["Hammer", "锤式", false], ["Arnold", "阿诺德", false]
  ];

  function translateExerciseName(value) {
    var result = value;
    var hasMovement = false;
    exerciseNameRules.forEach(function (rule) {
      var escaped = rule[0].replace(/[-[\\]{}()*+?.,\\\\^$|#\\s]/g, "\\\\$&");
      var pattern = new RegExp("(^|[^A-Za-z])" + escaped + "(?=$|[^A-Za-z])", "ig");
      if (pattern.test(result)) {
        result = result.replace(pattern, function (match, prefix) { return prefix + rule[1]; });
        if (rule[2]) hasMovement = true;
      }
    });
    if (!hasMovement || /[A-Za-z]/.test(result)) return null;
    return result.replace(/\\s*[-–]\\s*/g, "").replace(/\\s+/g, "").trim();
  }

  function translateString(value) {
    if (!value) return value;
    if (Object.prototype.hasOwnProperty.call(ui, value)) return ui[value];
    var lower = value.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(uiLower, lower)) return uiLower[lower];
    if (Object.prototype.hasOwnProperty.call(termLower, lower)) return termLower[lower];
    var exercise = exerciseByName[lower];
    if (exercise && exercise.name) return exercise.name;
    return dynamicText(value);
  }

  function currentExercise() {
    var title = document.querySelector("#app h1.title");
    if (!title) return null;
    var sourceNode = title.querySelector("[data-cn-source]");
    var sourceName = title.getAttribute("data-cn-source") ||
      (sourceNode && sourceNode.getAttribute("data-cn-source")) ||
      title.textContent.trim();
    var key = sourceName.toLowerCase();
    return exerciseByName[key] || exerciseByChineseName[title.textContent.trim().toLowerCase()] || null;
  }

  function translateTextNode(node) {
    var parent = node.parentElement;
    if (!parent || parent.closest("script,style,noscript,textarea,pre,code")) return;
    var raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    var value = raw.trim();
    var translated = null;
    var stepList = parent.closest(".steps");
    if (stepList) {
      var exercise = currentExercise();
      var item = parent.closest("li");
      if (exercise && Array.isArray(exercise.instructions) && item) {
        var index = Array.prototype.indexOf.call(stepList.querySelectorAll("li"), item);
        if (index >= 0 && exercise.instructions[index]) translated = exercise.instructions[index];
      }
    }
    if (translated == null) translated = translateString(value);
    if (translated == null && (parent.matches(".ex-name, h1.title") || parent.closest(".pv-head"))) translated = translateExerciseName(value);
    if (translated && translated !== value) {
      if (!parent.hasAttribute("data-cn-source")) parent.setAttribute("data-cn-source", value);
      var leading = raw.match(/^\\s*/)[0];
      var trailing = raw.match(/\\s*$/)[0];
      node.nodeValue = leading + translated + trailing;
    }
  }

  function translateAttributes(element) {
    ["placeholder", "title", "aria-label", "alt"].forEach(function (name) {
      if (!element.hasAttribute || !element.hasAttribute(name)) return;
      var value = element.getAttribute(name);
      var translated = translateString(value);
      if (translated && translated !== value) element.setAttribute(name, translated);
    });
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { translateTextNode(node); return; }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1) translateAttributes(node);
    var children = Array.prototype.slice.call(node.childNodes || []);
    children.forEach(walk);
  }

  function start() {
    document.documentElement.lang = "zh-CN";
    walk(document.documentElement);
    if (window.__GO2FGYM_CN_OBSERVER__) window.__GO2FGYM_CN_OBSERVER__.disconnect();
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === "characterData") translateTextNode(record.target);
        else if (record.type === "attributes") translateAttributes(record.target);
        else Array.prototype.forEach.call(record.addedNodes || [], walk);
      });
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt"]
    });
    window.__GO2FGYM_CN_OBSERVER__ = observer;
    window.__GO2FGYM_CN_READY__ = true;
  }

  if (document.documentElement) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();

</script></body></html>`;
}

// ---------------------------------------------------------------- web UI (runs inside the WebView)
function webApp() {
  "use strict";
  const BOOT = window.__INIT || {};   // handed over by window.__boot (safe-startup recipe)
  const CFG = BOOT.cfg || { unit: "kg", rest: 90, equipment: [] };
  const UNIT = CFG.unit;

  const GROUPS = [
    { key: "chest", label: "Chest", muscles: ["chest"], plate: "red" },
    { key: "back", label: "Back", muscles: ["lats", "middle back", "lower back", "traps"], plate: "blue" },
    { key: "legs", label: "Legs", muscles: ["quadriceps", "hamstrings", "calves", "adductors", "abductors"], plate: "yellow" },
    { key: "shoulders", label: "Shoulders", muscles: ["shoulders", "neck"], plate: "green" },
    { key: "arms", label: "Arms", muscles: ["biceps", "triceps", "forearms"], plate: "white" },
    { key: "glutes", label: "Glutes", muscles: ["glutes"], plate: "steel" },
    { key: "core", label: "Core", muscles: ["abdominals"], plate: "iron" },
  ];
  const GROUP_OF = {};
  GROUPS.forEach((g) => g.muscles.forEach((m) => (GROUP_OF[m] = g)));
  const TYPES = [
    { key: "strength", label: "Strength", cats: ["strength", "powerlifting"] },
    { key: "stretch", label: "Stretching", cats: ["stretching"] },
    { key: "power", label: "Plyo and cardio", cats: ["plyometrics", "cardio"] },
    { key: "all", label: "All types", cats: null },
  ];
  const EQ_LABEL = {
    "body only": "Bodyweight", dumbbell: "Dumbbell", barbell: "Barbell", kettlebells: "Kettlebell",
    bands: "Bands", "e-z curl bar": "EZ bar", other: "Other", "medicine ball": "Medicine ball",
    "exercise ball": "Exercise ball", "foam roll": "Foam roller",
  };
  const LEVEL = { beginner: 0, intermediate: 1, expert: 2 };
  const ICON = {
    train: '<svg viewBox="0 0 24 24"><path d="M3 10v4M6.5 7v10M17.5 7v10M21 10v4M6.5 12h11"/></svg>',
    workout: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.8M9.5 3h5"/></svg>',
    history: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    progress: '<svg viewBox="0 0 24 24"><path d="M3 20h18M6 16v-4M11 16V8M16 16v-6M20 16V5"/></svg>',
  };
  const CLUB_URL = "https://www.instagram.com/7amclub__/";
  // Go2FGym logo: the dumbbell on a dark tile (header mark, empty Workout tab, launch screen)
  const LOGO_ART = '<g transform="rotate(-20 120 112)"><path d="M82 112 H158" stroke="#F6F7F9" stroke-width="13" stroke-linecap="round"/><rect x="62" y="74" width="22" height="76" rx="8" fill="#A3E635"/><rect x="156" y="74" width="22" height="76" rx="8" fill="#A3E635"/><rect x="44" y="90" width="14" height="44" rx="6" fill="#F6F7F9"/><rect x="182" y="90" width="14" height="44" rx="6" fill="#F6F7F9"/></g><path d="M50 184 H94 M70 204 H106" stroke="#2DD4BF" stroke-width="7" stroke-linecap="round"/>';
  const LOGO = '<svg viewBox="0 0 240 240" aria-hidden="true">' + LOGO_ART + '</svg>';
  const IDLE_MARK = '<svg class="idleMark" viewBox="0 0 240 240" role="img" aria-label="Go2FGym logo">' + LOGO_ART + '</svg>';
  const TABS = [
    { key: "train", label: "Train" },
    { key: "workout", label: "Workout" },
    { key: "history", label: "History" },
    { key: "progress", label: "Progress" },
  ];

  const S = {
    usageAsk: !!BOOT.usageAsk,   // the one-time question (usage-analytics)
    lib: [], byId: {},
    history: BOOT.history || { sessions: [] },
    meta: BOOT.meta || null,
    tab: "train", trainView: "home", detailId: null,
    groups: new Set(), muscle: "all", eq: "all", type: "strength", q: "",
    session: BOOT.draft || null,
    imgs: {}, pending: new Set(), queue: new Set(),
    rest: { end: 0, total: 0, beeped: true },
    openSession: null, armed: null, sync: null,
    histView: "calendar", cal: null, stravaMode: {}, focusId: null, reviewIds: new Set(),
    goal: ["run", "sprint", "strength", "look", "bb"].includes(CFG.goal) ? CFG.goal : "strength",
    consent: !!(BOOT.consent && BOOT.consent.version === CFG.disclaimerVersion),
    showDisclaimer: false,
    ai: {
      hasKey: !!(BOOT.ai && BOOT.ai.hasKey), bg: !BOOT.ai || BOOT.ai.bg !== false, auto: !BOOT.ai || BOOT.ai.autoAnalyze !== false,
      autoStrava: !BOOT.ai || BOOT.ai.autoStrava !== false,
      stravaMode: (BOOT.ai && ["serious", "funny", "neutral"].includes(BOOT.ai.stravaMode)) ? BOOT.ai.stravaMode : "funny",
    },
    aiBusy: null, plan: null,
    builder: { groups: [], equipment: [], minutes: 45, intensity: "moderate", note: "" },
    acceptedAt: BOOT.consent ? BOOT.consent.acceptedAt : null,
    scroll: {}, outbox: [],
  };

  const $ = (s) => document.querySelector(s);
  const $app = $("#app");
  const $tabs = $("#tabs");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
  const num = (v) => {
    if (v === "" || v == null) return null;
    const n = parseFloat(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  };
  const fmtNum = (n) => (Math.round(n * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 });
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const day = (iso) => new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const minutesBetween = (a, b) => Math.max(1, Math.round((new Date(b) - new Date(a)) / 60000));
  const elapsed = (start) => `${minutesBetween(start, new Date())} min`;
  const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const send = (type, payload) => S.outbox.push({ type, payload });
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

  function setLib(lib) {
    S.lib = lib || [];
    S.byId = {};
    S.lib.forEach((e) => (S.byId[e.id] = e));
  }

  // ------------------------------------------------ toast
  let toastT = null;
  function toast(msg, isError) {
    const t = $("#toast");
    t.textContent = msg;
    t.className = `show${isError ? " err" : ""}`;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.className = ""), isError ? 5000 : 2200);
  }

  // ------------------------------------------------ audio (rest timer)
  // Go2FGym never plays audio itself. In Scriptable's web view, starting any Web Audio or media stops music from
  // other apps (Spotify, YouTube, podcasts), whatever the page asks for. The end-of-rest sound is an iOS
  // notification instead (scheduled by the script): notification sounds play over music without stopping it.
  function unlockAudio() {}
  function releaseAudio() {}
  function beep() {}
  function audioOff() {}
  function audioOffSoon() {}
  let restSound = false;
  const silentBeepOn = () => false;
  // Tell the script when the current rest ends (0 = no rest), so it can schedule or cancel the notification.
  function restNotify() {
    const tg = S.rest.end && typeof showTarget === "function" && S.session ? showTarget() : null;
    send("rest", { at: S.rest.end || 0, next: tg ? `${tg.en.name}, set ${tg.si + 1}` : "" });
  }

  // ------------------------------------------------ history helpers
  const sessionsDesc = () => [...S.history.sessions].sort((a, b) => b.start.localeCompare(a.start));
  function lastSets(id) {
    for (const s of sessionsDesc()) {
      const en = s.entries.find((x) => x.id === id);
      if (en && en.sets.length) return { date: s.start, sets: en.sets };
    }
    return null;
  }
  function fmtSet(x) {
    return x.w ? `${x.r} reps at ${fmtNum(x.w)} ${UNIT}` : `${x.r} reps`;
  }
  function fmtSets(sets) {
    const same = sets.every((x) => x.w === sets[0].w && x.r === sets[0].r);
    if (same) return sets.length > 1 ? `${sets.length} × ${fmtSet(sets[0])}` : fmtSet(sets[0]);
    return sets.map((x) => (x.w ? `${fmtNum(x.w)} ${UNIT} × ${x.r}` : `${x.r}`)).join(", ");
  }
  const e1rm = (x) => (x.w ? x.w * (1 + x.r / 30) : x.r);
  function volume(entries) {
    let v = 0, n = 0;
    entries.forEach((en) => en.sets.forEach((x) => { n++; if (x.w && x.r) v += x.w * x.r; }));
    return { v, n };
  }
  function trendFor(id) {
    const pts = [];
    [...S.history.sessions].sort((a, b) => a.start.localeCompare(b.start)).forEach((s) => {
      const en = s.entries.find((x) => x.id === id);
      if (en && en.sets.length) pts.push({ d: s.start, v: Math.max(...en.sets.map(e1rm)), w: en.sets.some((x) => x.w) });
    });
    if (pts.length < 2) return "";
    const W = 300, H = 70, pad = 6;
    const vs = pts.map((p) => p.v);
    const lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo || 1;
    const xy = pts.map((p, i) => [pad + (i * (W - 2 * pad)) / (pts.length - 1), H - pad - ((p.v - lo) * (H - 2 * pad)) / span]);
    const last = pts[pts.length - 1];
    const label = last.w ? `Estimated one-rep max, now ${fmtNum(Math.round(last.v * 10) / 10)} ${UNIT}` : `Best set, now ${Math.round(last.v)} reps`;
    return `<h2>Progress</h2><p class="muted small">${esc(label)} across ${pts.length} workouts.</p>
      <svg class="trend" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${xy.map((p) => p.join(",")).join(" ")}"/>
      ${xy.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3"/>`).join("")}</svg>`;
  }

  // ------------------------------------------------ session
  function ensureSession() {
    if (!S.session) S.session = { id: uid(), start: new Date().toISOString(), groups: [...S.groups], entries: [] };
    return S.session;
  }
  const inSession = (id) => !!(S.session && S.session.entries.some((x) => x.id === id));
  function addToSession(id) {
    const ex = S.byId[id];
    if (!ex) return;
    const s = ensureSession();
    if (s.entries.some((x) => x.id === id)) return;
    const last = lastSets(id);
    const sets = last
      ? last.sets.map((x) => ({ w: x.w, r: x.r, done: false }))
      : [{ w: null, r: null, done: false }];
    s.entries.push({ id, name: ex.n, sets });
    ex.pm.forEach((m) => {
      const g = GROUP_OF[m];
      if (g && !s.groups.includes(g.key)) s.groups.push(g.key);
    });
    saveDraft();
  }
  let draftT = null;
  function saveDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(() => send("draft", { session: S.session }), 400);
  }
  function startRest(seconds, activity) {
    const secs = seconds || CFG.rest;
    S.rest = { end: Date.now() + secs * 1000, total: secs, beeped: false, label: activity || "" };
    restNotify();   // the end-of-rest sound is an iOS notification; it never stops other apps' audio
    const lbl = $("#rest .rest-label");   // a between-sets activity replaces the word "Rest"
    if (lbl) { lbl.textContent = activity ? `🏃 ${activity}` : "Rest"; lbl.classList.toggle("act", !!activity); }
    tick();
  }
  function finish() {
    const s = S.session;
    if (!s) return;
    const entries = s.entries
      .map((en) => ({ id: en.id, name: en.name, sets: en.sets.filter((x) => x.r > 0).map((x) => ({ w: x.w, r: x.r })) }))
      .filter((en) => en.sets.length);
    if (!entries.length) return toast("Enter reps for at least one set first.", true);
    const done = { id: s.id, start: s.start, end: new Date().toISOString(), groups: s.groups, entries };
    if (s.title) done.title = s.title;
    S.history.sessions = S.history.sessions.filter((x) => x.id !== done.id).concat(done);
    clearTimeout(draftT);
    send("save", { session: done });
    S.session = null;
    S.rest.end = 0;
    restNotify();
    S.tab = "history";
    S.openSession = done.id;
    focusDay(done.start);
    render();
    if (S.ai.hasKey && S.ai.bg && (S.ai.auto || S.ai.autoStrava)) {
      toast(S.ai.auto ? "Workout saved. Your AI coach is reviewing it…" : "Workout saved");
      (async () => {
        if (S.ai.auto) await analyze(done.id);
        if (S.ai.autoStrava && S.ai.hasKey) await stravaPost(done.id, S.ai.stravaMode);
      })();
    } else toast("Workout saved");
  }

  // ------------------------------------------------ images
  let flushT = null;
  function want(id) {
    const e = S.byId[id];
    if (!e || !e.has || S.imgs[id] || S.pending.has(id)) return;
    S.queue.add(id);
    clearTimeout(flushT);
    flushT = setTimeout(flushImages, 120);
  }
  function flushImages() {
    const ids = [...S.queue].slice(0, 12);
    ids.forEach((id) => { S.queue.delete(id); S.pending.add(id); });
    if (ids.length) send("images", { ids });
    if (S.queue.size) flushT = setTimeout(flushImages, 400);
  }
  function paintImages(id) {
    const arr = S.imgs[id];
    if (!arr) return;
    document.querySelectorAll("img[data-img]").forEach((img) => {
      if (img.dataset.img !== id) return;
      const src = arr[+img.dataset.f] || arr[0];
      if (src && img.getAttribute("src") !== src) img.src = src;
      img.hidden = false;
    });
  }
  function imgTag(id, f, cls) {
    const arr = S.imgs[id];
    const src = arr && (arr[f] || arr[0]);
    return `<img${cls ? ` class="${cls}"` : ""} data-img="${esc(id)}" data-f="${f}" alt="" ${src ? `src="${src}"` : "hidden"}>`;
  }
  let io = null;
  function observeThumbs() {
    if (io) io.disconnect();
    const els = document.querySelectorAll(".thumb[data-id]");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => want(el.dataset.id));
    io = new IntersectionObserver(
      (es) => es.forEach((en) => { if (en.isIntersecting) { want(en.target.dataset.id); io.unobserve(en.target); } }),
      { rootMargin: "400px" }
    );
    els.forEach((el) => { if (!S.imgs[el.dataset.id]) io.observe(el); });
  }

// ── AI settings sheet (app-blueprints · ai-configuration) ──
  // Opened with window.__aiOpen(); the Scriptable side pushes state with window.__aiState(state).
  var AIS=null, aiIsOpen=false, aiArmed=null, aiLoading={};
  var AI_PN={ anthropic:'Claude', openai:'OpenAI' };
  var AI_FEAT={"workout_plan": "Workout plans", "workout_review": "Workout reviews", "strava_post": "Strava posts", "test": "Connection tests", "other": "Other"};
  var AI_JOBS=[{"title": "Coach after each workout", "text": "When you finish a workout, the AI coach reviews it and writes a Strava post. About two requests per workout."}];
  function aiSend(act,data){ send(act,data); }
  function aiEsc(t){ var d=document.createElement('div'); d.textContent=String(t==null?'':t); return d.innerHTML; }
  function aiFmtN(n){ return n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1)+'k':String(n); }
  function aiRel(t){ var s=Math.max(0,Math.round((Date.now()-t)/1000)); if(s<60) return 'just now'; if(s<3600) return Math.round(s/60)+' min ago'; if(s<86400) return Math.round(s/3600)+' h ago'; return Math.round(s/86400)+' d ago'; }
  function aiDayStr(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function aiArm(k){ aiArmed=k; renderAI(); setTimeout(function(){ if(aiArmed===k){ aiArmed=null; renderAI(); } },3500); }
  function aiSheet(){
    var el=document.getElementById('aisheet');
    if(!el){
      el=document.createElement('div'); el.id='aisheet'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','AI settings');
      document.body.appendChild(el);
      el.addEventListener('click',aiClick);
      el.addEventListener('change',function(e){ e.stopPropagation(); if(e.target.classList.contains('modelsel')) aiSend('aimodel',{p:e.target.getAttribute('data-p'),v:e.target.value}); });
    }
    return el;
  }
  window.__aiOpen=function(){ aiIsOpen=true; renderAI(); aiSend('aistate',{}); };
  window.__aiState=function(s){ AIS=s; aiLoading={}; renderAI(); if(typeof window.__aiChanged==='function') window.__aiChanged(s); };
  window.__aiToast=function(t){
    if(!t) return; if(typeof toast==='function') return toast(t);
    var el=document.getElementById('aitoast'); if(!el){ el=document.createElement('div'); el.id='aitoast'; el.setAttribute('aria-live','polite'); document.body.appendChild(el); }
    el.textContent=t; el.classList.add('on'); clearTimeout(el.tm); el.tm=setTimeout(function(){ el.classList.remove('on'); },2600);
  };
  function aiUsageBlock(p,P){
    var days=[], now=new Date(), i;
    for(i=13;i>=0;i--){ var d=new Date(now); d.setDate(d.getDate()-i); days.push(aiDayStr(d)); }
    var tot=function(k){ var x=P.days[k]; return x?x.in+x.out:0; };
    var max=Math.max.apply(null,[1].concat(days.map(tot))), month=AIS.today.slice(0,7);
    var monthTot=Object.keys(P.days).filter(function(k){ return k.indexOf(month)===0; }).reduce(function(n,k){ return n+P.days[k].in+P.days[k].out; },0);
    var rows=function(obj,label){ return Object.keys(obj).sort(function(a,b){ return (obj[b].in+obj[b].out)-(obj[a].in+obj[a].out); }).map(function(k){ var x=obj[k];
      return '<tr><td>'+aiEsc(label(k))+'</td><td>'+x.calls+'</td><td>'+aiFmtN(x.in)+'</td><td>'+aiFmtN(x.out)+'</td></tr>'; }).join(''); };
    return '<div class="ucard"><div class="aic-h"><b>'+AI_PN[p]+'</b><span class="muted small">'+P.calls+' request'+(P.calls===1?'':'s')+'</span></div>'+
      '<div class="ustat"><div><b>'+aiFmtN(P.in+P.out)+'</b><small>total tokens</small></div><div><b>'+aiFmtN(P.in)+'</b><small>input</small></div><div><b>'+aiFmtN(P.out)+'</b><small>output</small></div></div>'+
      '<p class="note">Today '+aiFmtN(tot(AIS.today))+' tokens — this month '+aiFmtN(monthTot)+' tokens</p>'+
      '<div class="ubars" aria-label="Tokens per day, last 14 days">'+days.map(function(k){ var v=tot(k); return '<span style="height:'+Math.max(v?6:2,v/max*100)+'%" class="'+(v?'':'zero')+'" title="'+k+': '+v+' tokens"></span>'; }).join('')+'</div>'+
      '<div class="ubars-l"><span>2 weeks ago</span><span>Today</span></div>'+
      '<table class="utab"><tr><th>Feature</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.features,function(k){ return AI_FEAT[k]||k; })+'</table>'+
      '<table class="utab"><tr><th>Model</th><th>Requests</th><th>In</th><th>Out</th></tr>'+rows(P.models,function(k){ return k; })+'</table></div>';
  }
  function renderAI(){
    var el=aiSheet(), keep=el.scrollTop;
    el.classList.toggle('open',aiIsOpen);
    if(!aiIsOpen) return;
    if(!AIS){ el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body"><p class="muted pad">Loading…</p></div>'; return; }
    var A=AIS;
    var card=function(p){
      var key=A.keys[p], ml=(A.models[p]||{}).list||[], cur=A.model[p];
      var opts=ml.some(function(m){ return m.id===cur; })?ml:[{id:cur,name:cur}].concat(ml);   // keep the chosen model visible
      return '<div class="aicard '+(A.provider===p?'active':'')+'">'+
        '<div class="aic-h"><b>'+AI_PN[p]+'</b>'+(A.provider===p?'<span class="badge-ai">In use</span>':key?'<button class="sm" data-aiact="aiprov" data-v="'+p+'">Use '+AI_PN[p]+'</button>':'')+'</div>'+
        '<div class="aic-row"><span class="lbl">API key</span>'+(key?'<code>'+aiEsc(key)+'</code>':'<span class="muted">Not set</span>')+'</div>'+
        '<div class="aic-btns"><button class="sm '+(key?'':'primary')+'" data-aiact="aikey" data-v="'+p+'">'+(key?'Change key':'Add key')+'</button>'+
          (key?'<button class="sm" data-aiact="aitest" data-v="'+p+'">Test connection</button><button class="sm danger '+(aiArmed==='rm'+p?'armed':'')+'" data-aiact="airm" data-v="'+p+'">'+(aiArmed==='rm'+p?'Confirm':'Remove')+'</button>':'')+'</div>'+
        '<label class="aic-row lbl" for="ms-'+p+'">Model</label>'+
        '<select id="ms-'+p+'" class="modelsel" data-p="'+p+'">'+opts.map(function(m){ return '<option value="'+aiEsc(m.id)+'" '+(m.id===cur?'selected':'')+'>'+aiEsc(m.name)+(m.name!==m.id?' — '+aiEsc(m.id):'')+'</option>'; }).join('')+'</select>'+
        '<div class="aic-btns"><button class="sm" data-aiact="aimodels" data-v="'+p+'" '+(key&&!aiLoading[p]?'':'disabled')+'>'+(aiLoading[p]?'Loading…':ml.length?'Refresh model list':'Load my models')+'</button>'+
          '<span class="note">'+(ml.length?ml.length+' models, updated '+aiRel(A.models[p].at):key?'Loads the models your key can use':'Add a key to load models')+'</span></div>'+
      '</div>';
    };
    var order=A.provider==='openai'?['openai','anthropic']:['anthropic','openai'];
    var used=Object.keys(A.usage.p).filter(function(p){ return A.usage.p[p].calls; });
    var jobs=AI_JOBS.length?AI_JOBS.map(function(j){
        return '<div class="srow"><div class="grow"><b>'+aiEsc(j.title)+'</b><small class="muted">'+aiEsc(j.text)+'</small></div>'+
          '<button class="switch '+(A.ai?'on':'')+'" data-aiact="aitoggle" aria-label="'+aiEsc(j.title)+'"></button></div>'; }).join('')
      :'<p class="muted pad"></p>';
    el.innerHTML='<div class="sh-head"><h2>AI</h2><button class="link" data-aiact="aiclose">Done</button></div><div class="sh-body">'+
      '<p class="hint">Keys stay in this iPhone’s Keychain. Only the provider marked “In use” is called.</p>'+
      order.map(card).join('')+
      '<h3 class="sec">What AI does</h3>'+jobs+
      '<h3 class="sec">Token usage</h3>'+
      (used.length?used.map(function(p){ return aiUsageBlock(p,A.usage.p[p]); }).join(''):'<p class="muted pad">No AI requests yet.</p>')+
      (used.length?'<div class="aic-btns"><span class="note">Counting since '+new Date(A.usage.since).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})+'</span>'+
        '<button class="sm danger '+(aiArmed==='reset'?'armed':'')+'" data-aiact="usagereset">'+(aiArmed==='reset'?'Confirm reset':'Reset counters')+'</button></div>':'')+
    '</div>';
    el.scrollTop=keep;   // re-renders must not jump the user back to the top
  }
  function aiClick(e){
    e.stopPropagation();   // the sheet's taps never reach the app's own click handler
    if(e.target.closest('select, option, input, textarea')) return;
    var t=e.target.closest('[data-aiact]'); if(!t||t.disabled) return;
    var act=t.getAttribute('data-aiact'), v=t.getAttribute('data-v');
    if(act==='aiclose'){ aiIsOpen=false; aiArmed=null; renderAI(); return; }
    if(act==='aikey'||act==='aitest'||act==='aiprov'||act==='aitoggle'){ if(act==='aitest') window.__aiToast('Testing '+AI_PN[v]+'…'); aiSend(act,{v:v}); return; }
    if(act==='aimodels'){ aiLoading[v]=1; renderAI(); aiSend('aimodels',{v:v}); return; }
    if(act==='airm'){ if(aiArmed==='rm'+v){ aiArmed=null; aiSend('airm',{v:v}); } else aiArm('rm'+v); return; }
    if(act==='usagereset'){ if(aiArmed==='reset'){ aiArmed=null; aiSend('usagereset',{}); } else aiArm('reset'); return; }
  }
  // Keys and the background switch changed in AI settings apply straight away.
  window.__aiChanged = (s) => {
    const changed = S.ai.hasKey !== s.hasKey || S.ai.bg !== s.ai;
    S.ai.hasKey = s.hasKey;
    S.ai.bg = s.ai;
    if (!s.hasKey && (S.trainView === "ai" || S.trainView === "plan") && !S.plan) S.trainView = "home";
    if (changed) render();
    const st = document.getElementById("s-aistatus"), P = s.usage.p[s.provider];   // the AI settings row in Settings
    if (st) st.textContent = s.hasKey ? `${AI_PN[s.provider]} — ${s.model[s.provider]}${P && P.calls ? ` — ${aiFmtN(P.in + P.out)} tokens used` : ""}` : "Add a Claude or OpenAI key for the AI coach";
  };

  // The in-app updates blueprint's name for the update hook (HG.showUpdate stays for older callers).
  window.__showUpdate = (u) => HG.showUpdate(u);

  // ── AI invitation (app-blueprints · ai-invitation) ── ES5, no backticks, as in the blueprint.
  window.__aiInvite = function (c) {
    var tries = 0;
    (function wait() {
      // Never over the launch screen, another sheet (or the exercise preview), or a task the app says can't be interrupted.
      var busy = document.querySelector("#splash:not(.gone)") || document.getElementById("upd") || document.getElementById("aiinv") ||
        document.querySelector(".sheet.open, #cfgsheet.open, #aisheet.open, #pv") || (window.canInvite && !window.canInvite());
      if (busy) { if (++tries < 40) setTimeout(wait, 500); return; }   // gives up after 20 s; it comes back another day
      setTimeout(function () { if (!document.getElementById("aiinv")) showInvite(c); }, 600);
    })();
  };
  function escI(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
  function showInvite(c) {
    var el = document.createElement("div");
    el.id = "aiinv";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "aiinv-t");
    el.innerHTML = '<div class="aiinv-card">' +
      '<div class="aiinv-spark" aria-hidden="true">✦</div>' +
      '<h2 id="aiinv-t">' + escI(c.title) + '</h2>' +
      '<p class="aiinv-lead">Add an AI key and these switch on:</p>' +
      '<ul class="aiinv-perks">' + c.perks.slice(0, 3).map(function (p, i) {
        return '<li style="--i:' + i + '"><span class="aiinv-ico" aria-hidden="true">' + escI(p.icon) + '</span>' + escI(p.text) + '</li>';
      }).join("") + '</ul>' +
      '<ol class="aiinv-steps"><li>Get a key from Claude or OpenAI</li><li>Paste it in AI settings</li><li>That’s it: these turn on at once</li></ol>' +
      '<button class="aiinv-go" data-inv="open">Turn on AI</button>' +
      '<div class="aiinv-row"><button class="aiinv-later" data-inv="later">Later</button>' +
      '<button class="aiinv-never" data-inv="never">Don’t remind me again</button></div></div>';
    el.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-inv]") : null;
      if (!b && e.target !== el) return;      // taps inside the card do nothing
      closeInvite(b ? b.dataset.inv : "later");   // a tap on the dimmed backdrop counts as Later
    });
    document.body.appendChild(el);
    send("aiinvite", { v: "shown" });
    var go = el.querySelector(".aiinv-go"); if (go && go.focus) go.focus();
  }
  function closeInvite(what) {
    var el = document.getElementById("aiinv"); if (!el || el.classList.contains("out")) return;
    el.classList.add("out");
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    send("aiinvite", { v: what });
    if (what === "open") setTimeout(function () {
      window.__aiOpen();   // the same thing the Settings row's "ai-open" action does
      // Go2FGym's AI sheet marks its buttons data-aiact and draws itself again when its state arrives from Scriptable
      // (a moment later), so the pulse is put back on the new "Add key" button until it has run.
      var until = Date.now() + 2600;
      (function nudge() {
        // The Add key of the provider in use: its card is the one marked .active (ai-invitation 1.2.1).
        var add = document.querySelector('#aisheet .aicard.active [data-aiact="aikey"]') || document.querySelector('#aisheet [data-aiact="aikey"]');
        if (add && !add.classList.contains("aiinv-nudge")) { add.classList.add("aiinv-nudge"); if (add.scrollIntoView) add.scrollIntoView({ block: "center" }); }
        if (Date.now() < until) setTimeout(nudge, 100);
        else if (add) add.classList.remove("aiinv-nudge");
      })();
    }, 280);
  }
  // No invitation before the disclaimer is accepted, during a workout (a session with exercises, its rest timer
  // included) or while the library downloads: those moments must not be interrupted.
  window.canInvite = function () { return !!S.consent && !(S.session && S.session.entries.length) && !S.sync; };

  // ------------------------------------------------ Settings (app-blueprints · settings): every change applies at once and is saved; Done closes
  const EQ_NAMES = { "body only": "Body weight", dumbbell: "Dumbbells", barbell: "Barbell", bands: "Bands", kettlebells: "Kettlebells", "e-z curl bar": "E-Z curl bar", "medicine ball": "Medicine ball", "exercise ball": "Exercise ball", "foam roll": "Foam roller", other: "Other" };
  const LOOK = Object.assign({ theme: "auto", density: "comfortable", font: "sans", textSize: 1 }, BOOT.look || {});
  let SET = null, cfgOpen = false, cfgArmed = false;
  const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  function applyLook() {
    const root = document.documentElement;
    root.dataset.theme = LOOK.theme === "auto" ? (darkMQ.matches ? "night" : "ink") : LOOK.theme;
    root.dataset.font = LOOK.font;
    root.style.setProperty("--ts", LOOK.textSize);
    document.body.classList.remove("d-comfortable", "d-compact", "d-tiny");
    document.body.classList.add("d-" + LOOK.density);
  }
  const onDark = () => { if (LOOK.theme === "auto") applyLook(); };
  if (darkMQ.addEventListener) darkMQ.addEventListener("change", onDark); else if (darkMQ.addListener) darkMQ.addListener(onDark);
  const cfgSheet = () => {
    let el = document.getElementById("cfgsheet");
    if (!el) {
      el = document.createElement("div"); el.id = "cfgsheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Settings");
      document.body.appendChild(el);
      el.addEventListener("click", cfgClick);
      el.addEventListener("change", cfgChange);
    }
    return el;
  };
  const cfgItem = (k) => { for (const sec of SET.cfgSchema) for (const d of sec.items) if (d.k === k) return d; return null; };
  const cfgChanged = (k) => { const d = cfgItem(k); return !!d && JSON.stringify(SET.cfg[k]) !== JSON.stringify(d.def); };
  const fmtCfg = (d, v) => (d.step && d.step < 1 ? Number(v).toFixed(String(d.step).split(".")[1].length) : String(v));
  const segRow = (k, opts, cur, act) => `<div class="seg wide">${opts.map(([v, l]) => `<button class="${String(cur) === String(v) ? "on" : ""}" data-act="${act || "look"}" data-k="${k}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
  function lookHTML() {
    const P = SET.palettes, themes = [["auto", "Auto"]].concat(Object.keys(P).map((k) => [k, k[0].toUpperCase() + k.slice(1)]));
    return `<div class="lk-row"><span class="lk-l">Colours</span><div class="sws">${themes.map(([k, l]) => {
        const st = k === "auto" ? `background:linear-gradient(135deg,${P.ink.paper} 50%,${P.night.sheet} 50%);color:${P.night.signal}` : `background:${P[k].paper};color:${P[k].ink}`;
        return `<button class="sw ${LOOK.theme === k ? "on" : ""}" data-act="look" data-k="theme" data-v="${k}" aria-label="${l} colours"><span class="prev" style="${st}">Aa<i style="background:${(P[k] || P.night).signal}"></i></span><small>${l}</small></button>`;
      }).join("")}</div></div>
      <div class="lk-row"><span class="lk-l">Layout</span>${segRow("density", [["comfortable", "Comfortable"], ["compact", "Compact"], ["tiny", "Tiny"]], LOOK.density)}</div>
      <div class="lk-row"><span class="lk-l">Text size</span>${segRow("textSize", [[0.92, "Small"], [1, "Default"], [1.12, "Large"], [1.25, "Larger"]], LOOK.textSize)}</div>
      <div class="lk-row"><span class="lk-l">Headline font</span>${segRow("font", [["sans", "Sans serif"], ["serif", "Serif"]], LOOK.font)}</div>`;
  }
  const swRow = (k, label, help, on, act) => `<div class="srow"><div class="grow"><b>${esc(label)}</b>${help ? `<small>${esc(help)}</small>` : ""}</div><button class="switch ${on ? "on" : ""}" data-act="${act || "toggle"}" data-v="${esc(k)}" aria-label="${esc(label)}"></button></div>`;
  function fieldHTML(d) {
    const v = SET.cfg[d.k], ch = cfgChanged(d.k);
    const reset = ch ? `<button class="link small" data-act="cfgreset" data-k="${d.k}">Reset</button>` : "";
    const head = `<div class="cfg-h"><b>${esc(d.label)}</b>${reset}</div>${d.help ? `<small class="muted">${esc(d.help)}</small>` : ""}`;
    return `<div class="cfg ${ch ? "ch" : ""}">${head}
      <div class="stepper"><button data-act="cfgstep" data-k="${d.k}" data-v="-1" aria-label="Decrease" ${v <= d.min ? "disabled" : ""}>−</button>
      <input class="cfgin" data-k="${d.k}" value="${fmtCfg(d, v)}" inputmode="decimal" aria-label="${esc(d.label)}">
      <button data-act="cfgstep" data-k="${d.k}" data-v="1" aria-label="Increase" ${v >= d.max ? "disabled" : ""}>+</button>
      <span class="unit">${esc(d.unit || "")}</span><span class="range">${fmtCfg(d, d.min)}–${fmtCfg(d, d.max)}${ch ? ` — original ${fmtCfg(d, d.def)}` : ""}</span></div></div>`;
  }
  // Settings › Built with (settings blueprint 2.0.1, Step 9): a tap shows what a blueprint is, from text bundled in the app.
  var bpOpen = null;   // a blueprint id, "*" for About blueprints, or null
  var BP_KEYS = ["what", "does", "drives", "why"];
  var BP_EN = {"fields": ["What it is", "What it does", "What it drives", "Why it matters"], "allTitle": "About blueprints", "allSub": "What they are and why every app has them", "kick": "Blueprint", "kickAll": "Built with", "none": "This version of the app carries no description of this blueprint.", "all": {"what": "Shared designs this app and its sister apps are built from, one for each part they have in common.", "does": "Each one fixes how its part works: what you see, the words used, where data is kept and the safety rules.", "drives": "Every row above; each says which version this app follows, and since which version of the app.", "why": "A fix or improvement made once reaches every app the same way, so the apps stay alike and dependable."}};
  var BP_I18N = {};   // the About text in the app's other languages (BLUEPRINT_ABOUT stays English)
  function bpT(k) { var t = BP_I18N["en"]; return t && t[k] != null ? t[k] : BP_EN[k]; }
  function bpEl() {
    var el = document.getElementById("bpabout");
    if (!el) {
      el = document.createElement("div"); el.id = "bpabout"; el.setAttribute("aria-hidden", "true"); document.body.appendChild(el);
      el.addEventListener("click", function (e) { e.stopPropagation(); var t = e.target.closest("[data-act]"); if (t && t.getAttribute("data-act") === "bpclose") { bpOpen = null; renderBp(); } });
    }
    return el;
  }
  function renderBp() {
    var el = bpEl(), b = null, items = (BP_I18N["en"] || {}).items || {};
    SET.blueprints.forEach(function (x) { if (x.id === bpOpen) b = x; });
    var a = bpOpen === "*" ? bpT("all") : b ? (items[b.id] || (SET.blueprintAbout || {})[b.id]) : null;
    el.classList.toggle("open", !!(a || b)); el.setAttribute("aria-hidden", a || b ? "false" : "true");
    if (!a && !b) return;   // closing: keep the old content while the card slides away
    var F = bpT("fields");
    el.innerHTML = '<div class="bp-dim" data-act="bpclose"></div><div class="bp-card" role="dialog" aria-modal="true" aria-labelledby="bp-h">' +
      '<div class="bp-top"><div class="grow"><small class="bp-kick">' + esc(b ? bpT("kick") : bpT("kickAll")) + '</small><h2 id="bp-h">' + esc(b ? b.name : bpT("allTitle")) + '</h2>' +
      (b ? '<small class="muted">' + esc("Blueprint " + b.version + " · since " + SET.appName + " " + b.since) + '</small>' : '') + '</div><button class="link" data-act="bpclose">' + esc("Done") + '</button></div>' +
      (a ? BP_KEYS.map(function (k, i) { return '<h3 class="bp-l">' + esc(F[i]) + '</h3><p class="bp-p">' + esc(a[k]) + '</p>'; }).join("") : '<p class="bp-p muted">' + esc(bpT("none")) + '</p>') + '</div>';
    el.querySelector(".bp-card").scrollTop = 0;
  }
  function builtWithHTML() {
    return `<h3 class="sec">Built with</h3><p class="hint">${esc(SET.appName)} is built from shared blueprints that the other apps use too. Tap one to see what it does.</p>
      ${SET.blueprints.map((b) => `<button class="srow bp" data-act="bpabout" data-v="${esc(b.id)}"><div class="grow"><b>${esc(b.name)}</b><small class="muted">Blueprint ${esc(b.version)} · since ${esc(SET.appName)} ${esc(b.since)}</small></div><span class="chev" aria-hidden="true">›</span></button>`).join("")}
      <button class="srow bp" data-act="bpabout" data-v="${esc("*")}"><div class="grow"><b>About blueprints</b><small class="muted">${esc(bpT("allSub"))}</small></div><span class="chev" aria-hidden="true">›</span></button>`;
  }
  let libDirty = false;
  // Settings blueprint 1.1.0: each section's rows in one card (.grp), built right after every render.
  // A heading's explanation (p.hint right under it) and the changed-count footer (.cfg-foot) stay outside.
  function cardSections(body) {
    if (!body) return;
    var inSec = false, grp = null, kids = Array.prototype.slice.call(body.children);
    kids.forEach(function (n) {
      var c = n.classList;
      if (n.tagName === "H3" && c.contains("sec")) { inSec = true; grp = null; return; }
      if (!inSec || c.contains("grp") || c.contains("cfg-foot")) { grp = null; return; }
      if (!grp && n.tagName === "P" && c.contains("hint")) return;
      if (!grp) { grp = document.createElement("div"); grp.className = "grp"; body.insertBefore(grp, n); }
      grp.appendChild(n);
    });
  }
  function renderCfg() {
    const el = cfgSheet(), keep = el.scrollTop;
    el.classList.toggle("open", cfgOpen);
    document.body.style.overflow = cfgOpen ? "hidden" : "";
    if (!cfgOpen || !SET) return;
    const s = SET.settings, changed = Object.keys(SET.cfg).filter(cfgChanged).length;
    el.innerHTML = `<div class="sh-head"><h2>Settings</h2><button class="link" data-act="cfgclose">Done</button></div><div class="sh-body">
      <p class="hint">Changes apply right away and are kept on this iPhone.</p>
      <h3 class="sec">Appearance</h3>${lookHTML()}
      <h3 class="sec">Workout</h3>
      <div class="lk-row"><span class="lk-l">Weight unit</span>${segRow("unit", [["kg", "kg"], ["lb", "lb"]], s.unit, "set")}<small class="muted">The app redraws in this unit when you close Settings</small></div>
      ${swRow("restAlert", "Sound when rest is over", "Plays your iPhone's notification sound when a rest ends, also with the phone locked. Your music keeps playing. The first time, iOS asks to allow notifications for Scriptable.", s.restAlert !== false)}
      <h3 class="sec">Library</h3>
      <p class="hint">Equipment you own. Exercises for it appear in the library.</p>
      ${SET.equipmentAll.map((q) => swRow(q, EQ_NAMES[q] || q, "", s.equipment.includes(q), "equip")).join("")}
      ${swRow("strongman", "Strongman exercises", "Need special gear", s.strongman)}
      ${swRow("olympic", "Olympic weightlifting", "Need a platform and a coach", s.olympic)}
      ${libDirty ? `<div class="srow"><div class="grow"><b>Download photos for new equipment</b><small>The library updates when you close Settings; photos need a download</small></div><button class="sm" data-act="sync">Update library</button></div>` : ""}
      <h3 class="sec">History</h3>
      ${swRow("icloudBackup", "Back up history to iCloud Drive", SET.icloudOk === false ? "Needs iCloud Drive: this iPhone isn't signed in to iCloud, so history stays on the phone" : "iCloud Drive › Scriptable › Go2FGym-backup", s.icloudBackup)}
      <h3 class="sec">AI coach</h3>
      <div class="srow"><div class="grow"><b>Keys, models and token usage</b><small id="s-aistatus">${esc(SET.hasKey ? SET.aiStatus : "Add a Claude or OpenAI key for the AI coach")}</small></div><button class="sm" data-act="ai-open">AI settings</button></div>
      <div class="lk-row"><span class="lk-l">Default Strava post tone</span>${segRow("stravaMode", [["serious", "Serious"], ["funny", "Funny"], ["neutral", "Neutral"]], s.stravaMode, "set")}</div>
      ${SET.usageAvailable ? `<h3 class="sec">Privacy</h3>
      ${swRow("shareUsage", "Share anonymous usage", "Counts like app opens, workouts finished and AI plans made, with a random install ID. Never your exercises, weights, notes or Strava account. Off removes the ID.", s.shareUsage)}
      <div class="srow"><div class="grow"><b>Test the connection</b><small id="usagemsg" class="muted" aria-live="polite">${esc(SET.usageStatus || "Sends one test event now and shows PostHog’s answer.")}</small></div><button class="sm" data-act="usage-test">Send test</button></div>` : ""}
      <h3 class="sec">Updates</h3>
      ${SET.nativeShell
        ? `<div class="srow"><div class="grow"><b>Updates</b><small class="muted">You have Go2FGym ${esc(SET.version)}. New versions come through the App Store (or TestFlight).</small></div></div>`
        : `${swRow("checkUpdates", "Offer new versions", `You have Go2FGym ${SET.version}. “Later” waits two days.`, s.checkUpdates)}
      <div class="srow"><div class="grow"><b>Check for updates now</b><small id="updmsg" class="muted" aria-live="polite"></small></div><button class="sm" data-act="updcheck">Check</button></div>`}
      <div class="srow"><div class="grow"><b>Start-up log</b><small class="muted">What happened the last times Go2FGym opened</small></div><button class="sm" data-act="startlog">${startLogText == null ? "Show" : "Hide"}</button></div>
      <pre id="startlog" class="startlog" ${startLogText == null ? "hidden" : ""}>${esc(startLogText || "")}</pre>
      ${SET.cfgSchema.map((sec) => `<h3 class="sec">${esc(sec.title)}</h3>${sec.items.map(fieldHTML).join("")}`).join("")}
      <div class="cfg-foot"><span class="note">${changed ? `${changed} setting${changed === 1 ? "" : "s"} changed` : "All settings are at their original values"}</span>
        ${changed ? `<button class="sm danger ${cfgArmed ? "armed" : ""}" data-act="cfgall">${cfgArmed ? "Confirm reset" : "Reset all"}</button>` : ""}</div>
      ${builtWithHTML()}</div>`;
    cardSections(el.querySelector(".sh-body"));   // Settings 1.1.0: one card per section
    el.scrollTop = keep;   // re-renders must not jump back to the top
  }
  // Settings › Updates › Start-up log: the text Scriptable sent (HG.onStartLog), or null while hidden. Kept across re-renders.
  let startLogText = null;
  function openSettings() { if (cfgOpen) return; cfgOpen = true; libDirty = false; startLogText = null; send("settings-get", {}); renderCfg(); }
  function closeSettings() { bpOpen = null; renderBp(); cfgOpen = false; cfgArmed = false; renderCfg(); send("settings-done", {}); }
  function cfgClick(e) {
    e.stopPropagation();   // the sheet's taps never reach the app's own click handler
    if (e.target.closest("select, option, input, textarea")) return;
    const t = e.target.closest("[data-act]"); if (!t || t.disabled) return;
    const act = t.dataset.act, v = t.dataset.v, k = t.dataset.k;
    if (act === "cfgclose") return closeSettings();
    if (act === "look") { const val = k === "textSize" ? +v : v; LOOK[k] = val; applyLook(); renderCfg(); return send("set", { k, v: val }); }
    if (act === "set") { SET.settings[k] = v; renderCfg(); return send("set", { k, v }); }
    if (act === "toggle") { SET.settings[v] = !SET.settings[v]; if (v === "strongman" || v === "olympic") libDirty = true; if (v === "silentBeep") CFG.silentBeep = SET.settings[v]; renderCfg(); return send("set", { k: v, v: SET.settings[v] }); }
    if (act === "equip") { libDirty = true; return send("equip", { v }); }
    if (act === "cfgreset") return send("cfg", { k, reset: 1 });
    if (act === "cfgstep") { const d = cfgItem(k), step = d.step || 1; SET.cfg[k] = Number(Math.min(d.max, Math.max(d.min, Number(SET.cfg[k]) + step * +v)).toFixed(2)); renderCfg(); return send("cfg", { k, v: SET.cfg[k] }); }
    if (act === "cfgall") {
      if (cfgArmed) { cfgArmed = false; return send("cfg", { k: "*" }); }
      cfgArmed = true; renderCfg(); setTimeout(() => { if (cfgArmed) { cfgArmed = false; renderCfg(); } }, 3500); return;
    }
    if (act === "ai-open") return window.__aiOpen();
    if (act === "bpabout") { bpOpen = v; return renderBp(); }
    if (act === "usage-test") { const um = document.getElementById("usagemsg"); t.disabled = true; if (um) um.textContent = "Sending…"; return send("usage-test", {}); }
    if (act === "updcheck") { const um = document.getElementById("updmsg"); t.disabled = true; if (um) um.textContent = "Checking…"; return send("update-check", {}); }
    if (act === "sync") { closeSettings(); return send("sync", {}); }
    if (act === "startlog") {   // the bridge is a message queue: Scriptable answers with HG.onStartLog
      if (startLogText != null) { startLogText = null; return renderCfg(); }
      t.disabled = true; return send("startlog", {});
    }
  }
  function cfgChange(e) {
    e.stopPropagation();
    if (e.target.classList.contains("cfgin")) send("cfg", { k: e.target.dataset.k, v: e.target.value });
  }
  applyLook();

  // ------------------------------------------------ AI coach
  const INTENSITY = [
    { key: "easy", label: "Easy" },
    { key: "moderate", label: "Moderate" },
    { key: "hard", label: "Hard" },
  ];
  const GROUP_KEYS = GROUPS.map((g) => g.key);

  // ------------------------------------------------ training goals: they steer the muscle map and the next workout
  // target = working sets a week per muscle group (about 10–20 for growth; less where the goal needs little).
  const GOALS = [
    { key: "run", icon: "🏃", label: "Running", target: { glutes: 12, legs: 12, core: 10, back: 8, shoulders: 4, chest: 4, arms: 3 },
      focus: "strong glutes, legs and core for an efficient, injury-resistant stride",
      scheme: "3–4 sets of 10–15 reps, 45–75 s rest; single-leg and hip-stability work (lunges, step-ups, hip thrusts, calf raises) and anti-rotation core", intensity: "moderate" },
    { key: "sprint", icon: "⚡", label: "Sprinting", target: { glutes: 14, legs: 14, core: 8, back: 8, shoulders: 4, chest: 4, arms: 4 },
      focus: "explosive hip extension and a strong posterior chain",
      scheme: "4–6 sets of 3–6 explosive reps, 2–3 min rest; hip thrusts, deadlift variations, jump squats, split squats, calves and core", intensity: "hard" },
    { key: "strength", icon: "💪", label: "Strength", target: { legs: 12, back: 12, chest: 10, glutes: 8, shoulders: 8, core: 6, arms: 6 },
      focus: "overall strength on the big compound lifts",
      scheme: "4–5 sets of 3–6 reps on compound lifts with 2–3 min rest, then 1–2 accessories for 8–10 reps", intensity: "hard" },
    { key: "look", icon: "✨", label: "Aesthetics", target: { chest: 12, back: 12, shoulders: 12, arms: 12, legs: 8, glutes: 8, core: 8 },
      focus: "a balanced, defined physique: shoulders, arms, chest and back",
      scheme: "3–4 sets of 8–12 reps close to failure, 60–90 s rest; side raises and arm work for shape, balanced upper body", intensity: "moderate" },
    { key: "bb", icon: "🏆", label: "Bodybuilding", target: { chest: 16, back: 16, shoulders: 14, arms: 14, legs: 14, glutes: 10, core: 8 },
      focus: "maximum muscle and symmetry for a bodybuilding stage",
      scheme: "4 sets of 8–15 reps near failure, 60–90 s rest; 2–3 exercises per muscle from different angles, controlled tempo", intensity: "hard" },
  ];
  const goalOf = (k) => GOALS.find((g) => g.key === k) || GOALS[2];
  const STATUS = {
    need: { label: "Needs attention", color: "#ef4444" },
    low: { label: "Low", color: "#f59e0b" },
    ok: { label: "On track", color: "#22a559" },
    over: { label: "Overtrained", color: "#8b5cf6" },
  };
  // Last 7 days of working sets per group against the goal's weekly target, plus recovery.
  function goalInput() {
    const g = goalOf(S.goal);
    return { goal: g.label, focus: g.focus, scheme: g.scheme, weekly_set_targets: g.target };
  }
  function muscleInsights(goalKey) {
    const goal = goalOf(goalKey || S.goal);
    const w7 = Object.fromEntries(groupStats(7).map((x) => [x.group, x]));
    const rows = GROUPS.map((g) => {
      const x = w7[g.key];
      const sets = x.sets_last_7_days, target = goal.target[g.key], d = x.days_since_trained;
      const r = sets / target;
      const status = r > 1.4 ? "over" : r >= 0.8 ? "ok" : r >= 0.4 ? "low" : "need";
      return { g, sets, target, r, status, days: d, recovering: d != null && d < 1 && sets > 0 };
    });
    const pick = rows.filter((x) => x.status !== "over" && x.status !== "ok" && !x.recovering)
      .sort((a, b) => (b.target - b.sets) - (a.target - a.sets) || b.target - a.target);
    const fallback = rows.filter((x) => x.status !== "over").sort((a, b) => (b.target - b.sets) - (a.target - a.sets));
    const next = (pick.length ? pick : fallback).slice(0, 2).map((x) => x.g.key);
    return { goal, rows, next };
  }
  function goalChips() {
    return `<div class="goal-chips" role="group" aria-label="Training goal">${GOALS.map((g) =>
      `<button class="goal-chip" data-a="goal" data-v="${g.key}" aria-pressed="${S.goal === g.key}"><span>${g.icon}</span>${g.label}</button>`).join("")}</div>`;
  }
  // A simple front and back figure; each muscle group is coloured by its status.
  function bodyMap(ins, small) {
    const col = {};
    ins.rows.forEach((x) => (col[x.g.key] = STATUS[x.status].color));
    const part = (k, shape) => shape.replace("/>", ` fill="${col[k]}" class="bm-p${ins.rows.find((x) => x.g.key === k).recovering ? " rec" : ""}"><title>${GROUPS.find((g) => g.key === k).label}</title></${shape.match(/^<(\w+)/)[1]}>`);
    const n = (shape) => shape.replace("/>", ` class="bm-n"/>`);
    const fig = (cx, back) => {
      const o = (x) => cx + x;
      return [
        n(`<circle cx="${o(0)}" cy="20" r="13"/>`), n(`<rect x="${o(-5)}" y="32" width="10" height="9" rx="3"/>`),
        part("shoulders", `<ellipse cx="${o(-27)}" cy="52" rx="12" ry="10"/>`), part("shoulders", `<ellipse cx="${o(27)}" cy="52" rx="12" ry="10"/>`),
        back ? part("back", `<path d="M${o(-19)} 44 L${o(19)} 44 L${o(16)} 112 Q${o(0)} 120 ${o(-16)} 112 Z"/>`)
          : part("chest", `<rect x="${o(-21)}" y="44" width="20" height="24" rx="8"/>`) + part("chest", `<rect x="${o(1)}" y="44" width="20" height="24" rx="8"/>`),
        back ? "" : part("core", `<rect x="${o(-15)}" y="71" width="30" height="44" rx="8"/>`),
        part("arms", `<rect x="${o(-43)}" y="62" width="13" height="40" rx="6"/>`), part("arms", `<rect x="${o(30)}" y="62" width="13" height="40" rx="6"/>`),
        part("arms", `<rect x="${o(-45)}" y="105" width="11" height="36" rx="5"/>`), part("arms", `<rect x="${o(34)}" y="105" width="11" height="36" rx="5"/>`),
        back ? part("glutes", `<ellipse cx="${o(-10)}" cy="128" rx="11" ry="11"/>`) + part("glutes", `<ellipse cx="${o(10)}" cy="128" rx="11" ry="11"/>`)
          : n(`<rect x="${o(-18)}" y="117" width="36" height="18" rx="7"/>`),
        part("legs", `<rect x="${o(-19)}" y="${back ? 142 : 138}" width="17" height="${back ? 54 : 58}" rx="8"/>`), part("legs", `<rect x="${o(2)}" y="${back ? 142 : 138}" width="17" height="${back ? 54 : 58}" rx="8"/>`),
        part("legs", `<rect x="${o(-17)}" y="200" width="13" height="40" rx="6"/>`), part("legs", `<rect x="${o(4)}" y="200" width="13" height="40" rx="6"/>`),
        `<text class="bm-t" x="${o(0)}" y="256" text-anchor="middle">${back ? "Back" : "Front"}</text>`,
      ].join("");
    };
    return `<svg class="bmap${small ? " small" : ""}" viewBox="0 0 230 262" role="img" aria-label="Muscle map for ${esc(ins.goal.label)}: ${esc(ins.rows.map((x) => `${x.g.label} ${STATUS[x.status].label.toLowerCase()}`).join(", "))}">${fig(60, false)}${fig(170, true)}</svg>`;
  }
  function insightRows(ins) {
    const order = { need: 0, low: 1, over: 2, ok: 3 };
    return [...ins.rows].sort((a, b) => order[a.status] - order[b.status] || a.r - b.r).map((x) => {
      const w = Math.min(100, Math.round((x.sets / (x.target * 1.6)) * 100)), t = Math.round((1 / 1.6) * 100);
      return `<div class="ins-row"><span class="ins-name"><i class="dot pl-${x.g.plate}"></i>${x.g.label}</span>
        <span class="ins-bar" title="${x.sets} of ${x.target} sets this week"><i style="width:${w}%;background:${STATUS[x.status].color}"></i><b style="left:${t}%"></b></span>
        <span class="ins-n">${x.sets}/${x.target}</span>
        <span class="ins-s" style="color:${STATUS[x.status].color}">${STATUS[x.status].label}${x.recovering ? " · recovering" : ""}</span></div>`;
    }).join("");
  }
  function nextCard(small) {
    const ins = muscleInsights();
    const labels = ins.next.map((k) => GROUPS.find((g) => g.key === k).label);
    const legend = Object.values(STATUS).map((v) => `<span class="lg"><i class="dot" style="background:${v.color}"></i>${v.label}</span>`).join("");
    return `<section class="nextcard${small ? " small" : ""}">
      <h2>${small ? "What's next" : "Your goal"}</h2>
      ${goalChips()}
      <p class="muted small goal-why">${esc(cap(ins.goal.focus))}. Targets are working sets a week; colours show your last 7 days.</p>
      <div class="ins-top">${bodyMap(ins, small)}
        <div class="ins-next"><span class="ins-k">Train next for ${esc(ins.goal.label.toLowerCase())}</span>
          <b class="ins-groups">${ins.next.map((k) => `<i class="dot pl-${GROUPS.find((g) => g.key === k).plate}"></i>`).join("")} ${esc(labels.join(" + "))}</b>
          <span class="muted small">${esc(ins.goal.scheme.split(";")[0])}</span></div></div>
      <div class="legend">${legend}</div>
      ${small ? "" : `<div class="ins-rows">${insightRows(ins)}</div>`}
      <div class="ins-btns">${S.ai.hasKey ? `<button class="primary" data-a="build-goal">✨ Build next workout</button>` : ""}
        <button class="${S.ai.hasKey ? "secondary" : "primary"}" data-a="pick-goal">Pick ${esc(labels.join(" + "))} exercises</button></div>
    </section>`;
  }
  const libEquipment = () => [...new Set(S.lib.map((e) => e.eq))];
  const isoDay = (d) => new Date(d).toISOString().slice(0, 10);
  const groupOf = (id) => { const ex = S.byId[id]; return ex ? GROUP_OF[ex.pm[0]] : null; };
  const setsText = (sets) => sets.map((x) => (x.w ? `${x.w}${UNIT}x${x.r}` : `${x.r} reps`)).join(", ");

  let aiSeq = 0;
  const aiWaiting = {};
  function aiCall(name, instructions, input, schema) {
    return new Promise((resolve) => {
      const rid = `r${++aiSeq}`;
      aiWaiting[rid] = resolve;
      send("ai", { rid, name, instructions, input: JSON.stringify(input), schema });
    });
  }

  function groupStats(days, excludeId) {
    const since = Date.now() - days * 864e5;
    const out = {};
    GROUPS.forEach((g) => (out[g.key] = { group: g.key, sets: 0, sessions: 0, last: null }));
    S.history.sessions.filter((s) => s.id !== excludeId).forEach((s) => {
      const touched = new Set();
      s.entries.forEach((en) => {
        const g = groupOf(en.id);
        if (!g) return;
        touched.add(g.key);
        if (new Date(s.start) >= since) out[g.key].sets += en.sets.length;
      });
      touched.forEach((k) => {
        if (new Date(s.start) >= since) out[k].sessions++;
        if (!out[k].last || s.start > out[k].last) out[k].last = s.start;
      });
    });
    return Object.values(out).map((o) => ({
      group: o.group, [`sets_last_${days}_days`]: o.sets, [`sessions_last_${days}_days`]: o.sessions,
      days_since_trained: o.last ? Math.floor((Date.now() - new Date(o.last)) / 864e5) : null,
    }));
  }
  function previousFor(id, before) {
    const s = sessionsDesc().find((x) => x.start < before && x.entries.some((en) => en.id === id && en.sets.length));
    return s ? { date: isoDay(s.start), sets: setsText(s.entries.find((en) => en.id === id).sets) } : null;
  }

  // The plan prompt. Priority order matters: safety, then the user's own words, then the form, then defaults.
  const PLAN_INSTRUCTIONS = [
    "You are an expert strength and conditioning coach planning ONE workout for this user.",
    "PRIORITY ORDER, highest first: (1) safety: pain or injury in the note always wins; (2) user_note: the user's own words; (3) the form choices in request (target muscles, equipment, minutes, intensity); (4) the defaults below. A higher priority always overrides a lower one.",
    "USER_NOTE RULES. Treat every explicit request in user_note as a hard requirement and follow it literally:",
    "- Numbers are exact: '5 sets' means sets = 5 for every exercise unless the note limits it to some; 'reps of 8', '20 minutes', '4 rounds', '3 exercises' likewise.",
    "- Effort words set the intensity even if the form says otherwise: 'super hard', 'brutal', 'max effort' mean the hardest level, close to failure, short rests; 'easy', 'recovery' mean light.",
    "- Activities between sets ('run between sets', 'a lap around the stadium after each set', 'skip rope between sets', 'burpees in between') go in between_sets of EVERY exercise they apply to, written as a clear instruction with an amount, e.g. 'Run 1 lap around the stadium (about 400 m), then start the next set'. Set rest_seconds to the time that activity takes plus a short breather (a 400 m lap is about 90 to 150 s).",
    "- Activities that are not in the candidates (running, stairs, skipping, sprints, swimming) are never exercises: put them in between_sets, warmup or cooldown. Never invent ids.",
    "- Named styles you do not know (for example a club or community name like '7am style') are interpreted from the rest of the note: keep the note's spirit (early, intense, outdoor, minimal rest) and say how you read it in requests.",
    "- If the requests do not fit the minutes chosen, keep the requests and use fewer exercises (at least 2), and say so in summary.",
    "REQUESTS CHECKLIST. In requests, list every separate request found in user_note, in the user's words, and how the plan meets it (one short sentence each). Set done to false only if a request is impossible with the candidates or unsafe, and explain why in how. Empty list if there is no note.",
    "DEFAULTS (only where user_note says nothing):",
    "- Use ONLY exercises from candidates, referenced by exact id. Big compound movements first, isolation and core last. Usually 4 to 7 exercises.",
    "- If target is 'auto', choose the muscle groups that are most due from recent_training and balance push, pull, legs and core. Avoid loading a group hard if it was trained in the last 48 hours unless asked.",
    "- training_goal steers exercise choice, sets, reps, rest and order (follow its scheme and focus) wherever user_note and request say nothing; name the goal in summary.",
    "- Intensity: easy = 2 sets of 12 to 15 reps, about 3 reps in reserve; moderate = 3 sets of 8 to 12, 2 reps in reserve; hard = 4 sets of 6 to 10, 1 rep in reserve.",
    "- Time: about 5 minutes of warm-up, then 2 to 3 minutes per working set including rest and any between_sets activity.",
    "- rest_seconds 45 to 180 normally; longer only to fit a between_sets activity. between_sets is an empty string when nothing is asked.",
    "- Weights: when a candidate shows the user's last performance, keep that weight or progress by at most about 5 percent if all reps were done; for a harder effort add reps or sets rather than big jumps in weight. With no history set weight_kg to null and tell them to pick a weight that leaves the right reps in reserve. Bodyweight exercises have weight_kg null.",
    "WRITING. note: one short practical form cue per exercise, at most 15 words. title: at most 5 words and should reflect the note's style. summary: one sentence on the focus and how the note was applied. warmup and cooldown: one or two sentences each. Simplified Chinese, kilograms.",
  ].join("\n");
  const PLAN_SCHEMA = {
    type: "object", additionalProperties: false,
    required: ["title", "summary", "estimated_minutes", "warmup", "cooldown", "requests", "exercises"],
    properties: {
      title: { type: "string" }, summary: { type: "string" }, estimated_minutes: { type: "integer" },
      warmup: { type: "string" }, cooldown: { type: "string" },
      requests: { type: "array", items: {
        type: "object", additionalProperties: false, required: ["request", "how", "done"],
        properties: { request: { type: "string" }, how: { type: "string" }, done: { type: "boolean" } },
      } },
      exercises: { type: "array", items: {
        type: "object", additionalProperties: false,
        required: ["id", "sets", "reps", "rest_seconds", "weight_kg", "between_sets", "note"],
        properties: {
          id: { type: "string" }, sets: { type: "integer" }, reps: { type: "integer" },
          rest_seconds: { type: "integer" }, weight_kg: { type: ["number", "null"] },
          between_sets: { type: "string" }, note: { type: "string" },
        },
      } },
    },
  };

  const REVIEW_INSTRUCTIONS = [
    "You are a supportive but honest strength coach reviewing a home workout that was just logged.",
    "Base everything on the data given. Never invent numbers or exercises.",
    "headline: one encouraging sentence that names something specific from the workout.",
    "went_well: 1 to 3 points, e.g. progress versus the previous time (compare weights and reps in previous).",
    "watch_out: 0 to 3 points, e.g. a drop in reps, a very high or low volume, an imbalance such as lots of push and no pull. Empty if nothing stands out.",
    "focus_next: 2 to 4 muscle groups to prioritise in the next sessions, chosen from undertrained groups in last_4_weeks and balance (push/pull, upper/lower, core), with intensity light, moderate or hard and a sensible number of working sets for one session.",
    "Do not put a group that was trained hard today in focus_next with hard intensity.",
    "training_goal is what the user trains for (running, sprinting, strength, aesthetics or bodybuilding): judge balance against its weekly_set_targets, choose focus_next for it, and name it where it matters.",
    "recovery: one sentence on when today's muscles are ready again (typically 48 to 72 hours).",
    "next_workout: the groups for the next session, when (e.g. 'Tomorrow' or 'In 2 days'), and a one-sentence idea.",
    "Keep every string under 25 words. Simplified Chinese. This is not medical advice; if anything suggests pain, recommend rest and a professional.",
  ].join(" ");
  const REVIEW_SCHEMA = {
    type: "object", additionalProperties: false,
    required: ["headline", "went_well", "watch_out", "focus_next", "recovery", "next_workout"],
    properties: {
      headline: { type: "string" },
      went_well: { type: "array", items: { type: "string" } },
      watch_out: { type: "array", items: { type: "string" } },
      focus_next: { type: "array", items: {
        type: "object", additionalProperties: false, required: ["group", "intensity", "sets", "why"],
        properties: {
          group: { type: "string", enum: GROUP_KEYS },
          intensity: { type: "string", enum: ["light", "moderate", "hard"] },
          sets: { type: "integer" }, why: { type: "string" },
        },
      } },
      recovery: { type: "string" },
      next_workout: {
        type: "object", additionalProperties: false, required: ["groups", "when", "idea"],
        properties: { groups: { type: "array", items: { type: "string", enum: GROUP_KEYS } }, when: { type: "string" }, idea: { type: "string" } },
      },
    },
  };

  function openBuilder(groups) {
    const eqs = libEquipment();
    S.builder.groups = (groups || [...S.groups]).filter((k) => GROUP_KEYS.includes(k));
    S.builder.equipment = S.builder.equipment.filter((q) => eqs.includes(q));
    if (!S.builder.equipment.length) S.builder.equipment = eqs;
    S.tab = "train";
    S.detailId = null;
    S.trainView = "ai";
    render();
  }

  // "5 sets", "5 x 10", "five sets" → 5 (only when it clearly applies to the whole workout)
  function noteSets(note) {
    if (!note) return null;
    const words = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    const m = note.toLowerCase().match(/\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten)\s*(?:sets?\b|x\s*\d)/);
    if (!m) return null;
    const n = words[m[1]] || parseInt(m[1], 10);
    return n >= 1 && n <= 10 ? n : null;
  }

  async function buildPlan() {
    if (S.aiBusy) return;
    const b = S.builder;
    const muscles = (b.groups.length ? GROUPS.filter((g) => b.groups.includes(g.key)) : GROUPS).flatMap((g) => g.muscles);
    const cands = S.lib.filter((e) => b.equipment.includes(e.eq) && e.cat !== "stretching" && e.pm.some((m) => muscles.includes(m)));
    if (!cands.length) {
      S.trainView = "ai";
      render();
      return toast("No exercises match that equipment and those muscles.", true);
    }
    const now = new Date().toISOString();
    const note = b.note.trim();
    const wantSets = noteSets(note);
    const input = {
      user_note: note || null,
      today: isoDay(now),
      request: {
        target: b.groups.length ? b.groups : "auto",
        equipment: b.equipment.map((q) => EQ_LABEL[q] || q),
        minutes: b.minutes, intensity: b.intensity, note: note || null,
      },
      recent_training: groupStats(14),
      training_goal: goalInput(),
      last_sessions: sessionsDesc().slice(0, 5).map((s) => ({
        date: isoDay(s.start), groups: s.groups, exercises: s.entries.map((en) => `${en.name}: ${setsText(en.sets)}`),
      })),
      candidates: cands.map((e) => {
        const prev = previousFor(e.id, now);
        return [e.id, e.n, EQ_LABEL[e.eq] || e.eq, e.lv, e.mech || "", e.pm.join("/"), prev ? `last ${prev.date}: ${prev.sets}` : ""].join(" | ");
      }),
    };
    S.aiBusy = "plan";
    render();
    const res = await aiCall("workout_plan", PLAN_INSTRUCTIONS, input, PLAN_SCHEMA);
    S.aiBusy = null;
    if (!res) {
      if (!S.plan) S.trainView = "ai";
      return render();
    }
    const clamp = (n, lo, hi, d) => (Number.isFinite(+n) ? Math.min(hi, Math.max(lo, Math.round(+n))) : d);
    const seen = new Set();
    const exercises = (res.exercises || []).filter((x) => S.byId[x.id] && !seen.has(x.id) && seen.add(x.id)).map((x) => ({
      id: x.id, name: S.byId[x.id].n,
      sets: wantSets || clamp(x.sets, 1, 10, 3), reps: clamp(x.reps, 1, 100, 10), rest: clamp(x.rest_seconds, 20, 600, CFG.rest),
      w: x.weight_kg > 0 ? Math.round(x.weight_kg * 2) / 2 : null, note: String(x.note || "").slice(0, 140),
      between: String(x.between_sets || "").trim().slice(0, 160),
    }));
    if (!exercises.length) {
      toast("The AI coach didn't return usable exercises. Try again.", true);
      if (!S.plan) S.trainView = "ai";
      return render();
    }
    S.plan = {
      title: String(res.title || "Your workout").slice(0, 60), summary: String(res.summary || ""),
      minutes: clamp(res.estimated_minutes, 5, 180, b.minutes), warmup: String(res.warmup || ""), cooldown: String(res.cooldown || ""),
      exercises, by: res._by || "",
      requests: (Array.isArray(res.requests) ? res.requests : []).slice(0, 8).map((r) => ({
        request: String(r.request || "").slice(0, 120), how: String(r.how || "").slice(0, 200), done: r.done !== false,
      })).filter((r) => r.request),
    };
    if (wantSets) {   // the app guarantees an explicit "N sets" even if the AI drifted
      const req = S.plan.requests.find((r) => /sets?\b/i.test(r.request));
      if (!req) S.plan.requests.unshift({ request: `${wantSets} sets`, how: `Every exercise has ${wantSets} sets.`, done: true });
    }
    S.trainView = "plan";
    render();
  }

  // "Run 1 lap around the stadium (about 400 m), then start the next set" → "Run 1 lap around the stadium"
  const shortActivity = (t) => String(t).split(/[,(.;]| then /i)[0].trim().slice(0, 48);

  function startPlan() {
    const p = S.plan;
    const groups = [];
    p.exercises.forEach((x) => { const g = groupOf(x.id); if (g && !groups.includes(g.key)) groups.push(g.key); });
    S.session = {
      id: uid(), start: new Date().toISOString(), groups, title: p.title,
      entries: p.exercises.map((x) => ({
        id: x.id, name: x.name, rest: x.rest, note: x.note, between: x.between || "",
        sets: Array.from({ length: x.sets }, () => ({ w: x.w, r: x.reps, done: false })),
      })),
    };
    saveDraft();
    S.trainView = "home";
    S.tab = "workout";
    render();
    toast("Workout ready. Go!");
  }

  async function analyze(id) {
    const s = S.history.sessions.find((x) => x.id === id);
    if (!s || S.aiBusy) return;
    if (!S.ai.hasKey) return toast("Add a Claude or OpenAI key in AI settings first.", true);
    const input = {
      today: isoDay(new Date()),
      training_goal: goalInput(),
      workout: {
        date: isoDay(s.start), title: s.title || null,
        duration_minutes: s.end ? minutesBetween(s.start, s.end) : null,
        exercises: s.entries.map((en) => {
          const ex = S.byId[en.id];
          const g = groupOf(en.id);
          return {
            name: en.name, group: g ? g.key : null, muscles: ex ? ex.pm : [], level: ex ? ex.lv : null,
            sets: setsText(en.sets), previous: previousFor(en.id, s.start),
          };
        }),
      },
      last_4_weeks: groupStats(28, s.id),
      equipment: libEquipment().map((q) => EQ_LABEL[q] || q),
    };
    S.aiBusy = `an:${id}`;
    render();
    const res = await aiCall("workout_review", REVIEW_INSTRUCTIONS, input, REVIEW_SCHEMA);
    S.aiBusy = null;
    const s2 = S.history.sessions.find((x) => x.id === id);
    if (res && s2) {
      const s = s2;
      const str = (v) => String(v || "").slice(0, 240);
      const arr = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean).slice(0, 4) : []);
      s.ai = {
        at: new Date().toISOString(), headline: str(res.headline), went_well: arr(res.went_well), watch_out: arr(res.watch_out),
        focus_next: (res.focus_next || []).filter((f) => GROUP_KEYS.includes(f.group)).slice(0, 4).map((f) => ({
          group: f.group, intensity: ["light", "moderate", "hard"].includes(f.intensity) ? f.intensity : "moderate",
          sets: Math.max(1, Math.min(20, Math.round(+f.sets || 3))), why: str(f.why),
        })),
        recovery: str(res.recovery), by: res._by || "",
        next: {
          groups: ((res.next_workout || {}).groups || []).filter((k) => GROUP_KEYS.includes(k)),
          when: str((res.next_workout || {}).when), idea: str((res.next_workout || {}).idea),
        },
      };
      send("save", { session: s });
      S.openSession = id;
    }
    render();
  }

  function keyBox() {
    return `<div class="keybox"><p class="small"><b>Connect the AI coach.</b> Add a Claude or OpenAI key in AI settings. It stays in this iPhone's Keychain and is only sent to that provider.</p>
      <div class="keyrow"><button class="chip" data-a="aisettings">AI settings</button></div></div>`;
  }

  function renderBuilder() {
    const b = S.builder;
    const busy = S.aiBusy === "plan";
    const bchip = (v, on, label) => `<button class="chip" data-a="b-chip" data-v="${esc(v)}" aria-pressed="${on}">${esc(label)}</button>`;
    return `<header class="bar"><button class="back" data-a="home">‹ Muscles</button>
        <button class="hbtn${busy ? " busy" : ""}" data-a="build" ${busy || !S.ai.hasKey || !b.equipment.length ? "disabled" : ""}>${busy ? "Building…" : "Build workout"}</button></header>
      <h1 class="title">Build my workout</h1>
      <p class="lead">Tell the AI coach what you want. It picks exercises from your library, sets weights from your history and fits it all into your time.</p>
      <h2>What to train</h2>
      <div class="chips wrap">${bchip("auto", !b.groups.length, "Let AI decide")}${GROUPS.map((g) => bchip(`g:${g.key}`, b.groups.includes(g.key), g.label)).join("")}</div>
      <h2>Equipment you have</h2>
      <div class="chips wrap">${libEquipment().map((q) => bchip(`e:${q}`, b.equipment.includes(q), EQ_LABEL[q] || cap(q))).join("")}</div>
      <h2>Time</h2>
      <div class="seg seg4">${[20, 30, 45, 60].map((m) => `<button data-a="b-min" data-v="${m}" aria-pressed="${b.minutes === m}">${m} min</button>`).join("")}</div>
      <h2>Intensity</h2>
      <div class="seg">${INTENSITY.map((i) => `<button data-a="b-int" data-v="${i.key}" aria-pressed="${b.intensity === i.key}">${i.label}</button>`).join("")}</div>
      <h2>Anything else?</h2>
      <textarea class="search" data-in="b-note" rows="2" placeholder="Optional, e.g. lower back is a bit sore, or I want to get better at bench press">${esc(b.note)}</textarea>
      ${S.ai.hasKey ? "" : keyBox()}
      <p class="muted small">${busy ? "<b>Building your workout…</b> " : ""}${S.ai.hasKey ? "Tap <b>Build workout</b> at the top when you're ready. " : "Add a key in AI settings to enable <b>Build workout</b>. "}AI suggestions can be wrong. Check every weight before you lift it.</p>`;
  }

  function renderBuilding() {
    const b = S.builder;
    const labels = b.groups.length ? b.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ") : "Muscles picked by the AI";
    const level = (INTENSITY.find((i) => i.key === b.intensity) || INTENSITY[1]).label.toLowerCase();
    return `<header class="bar"><button class="back" data-a="b-edit">‹ Options</button></header>
      <p class="kicker">✨ Your AI coach</p>
      <h1 class="title busy">Building your next workout…</h1>
      <p class="lead"><b>${esc(labels)}</b>, about ${b.minutes} min, ${level}${b.why ? `, based on ${esc(b.why)}` : ""}. Weights come from your last sessions.</p>
      <div class="list skel">${[0, 1, 2, 3].map(() => `<div class="ex plan-ex"><div class="thumb"></div><div><div class="sk sk1"></div><div class="sk sk2"></div></div></div>`).join("")}</div>
      <p class="muted small">This usually takes a few seconds. Tap Settings to change the choices.</p>`;
  }

  function renderPlan() {
    const p = S.plan;
    if (!p) return S.aiBusy === "plan" ? renderBuilding() : renderBuilder();
    const busy = S.aiBusy === "plan";
    const total = p.exercises.reduce((n, x) => n + x.sets, 0);
    const replacing = S.session && S.session.entries.length;
    const rows = p.exercises.map((x) => `<div class="ex plan-ex pv-row" data-a="open" data-v="${esc(x.id)}">
        <div class="thumb" data-id="${esc(x.id)}">${imgTag(x.id, 0)}<span>${esc(initials(x.name))}</span></div>
        <div><div class="ex-name">${esc(x.name)}</div>
        <div class="ex-meta"><b>${x.sets} × ${x.reps}${x.w ? ` at ${fmtNum(x.w)} ${UNIT}` : ""}</b>, rest ${x.rest} s</div>
        ${x.between ? `<div class="ex-meta between">🏃 Between sets: ${esc(x.between)}</div>` : ""}
        ${x.note ? `<div class="ex-meta">${esc(x.note)}</div>` : ""}</div>
        <button class="pv-btn" data-a="preview" data-v="${esc(x.id)}" aria-label="Preview ${esc(x.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>`).join("");
    return `<header class="bar"><button class="back" data-a="b-edit">‹ Options</button>
        <button class="hbtn${S.armed === "plan-start" ? " armed" : ""}" data-a="plan-start">${S.armed === "plan-start" ? "Tap to replace" : "Start ›"}</button></header>
      <p class="kicker"><span class="badge-ai">${esc(p.by ? `✦ AI workout by ${p.by}` : "✦ AI workout")}</span></p>
      <h1 class="title">${esc(p.title)}</h1>
      <p class="lead">${esc(p.summary)}</p>
      ${p.requests && p.requests.length ? `<div class="reqs"><p class="reqs-h">Your requests</p>${p.requests.map((r) => `<div class="req${r.done ? "" : " no"}"><span class="req-ck">${r.done ? "✓" : "!"}</span><div><b>${esc(r.request)}</b><span>${esc(r.how)}</span></div></div>`).join("")}</div>` : ""}
      <p class="muted small">About ${p.minutes} min, ${plural(p.exercises.length, "exercise")}, ${plural(total, "set")}.</p>
      ${p.warmup ? `<h2>Warm-up</h2><p>${esc(p.warmup)}</p>` : ""}
      <h2>Exercises</h2><div class="list">${rows}</div>
      ${p.cooldown ? `<h2>Cool-down</h2><p>${esc(p.cooldown)}</p>` : ""}
      <button class="primary${S.armed === "plan-start" ? " armed" : ""}" data-a="plan-start">${S.armed === "plan-start" ? "Tap again to replace your current workout" : "Start this workout"}</button>
      <button class="secondary" data-a="plan-start-add">Start and add exercises</button>
      <button class="secondary${busy ? " busy" : ""}" data-a="build" ${busy ? "disabled" : ""}>${busy ? "Building another…" : "Build another"}</button>
      <p class="muted small">${replacing ? "Starting replaces the workout in progress. " : ""}Weights without history are left for you to choose. AI suggestions can be wrong.</p>`;
  }

  function renderAnalysis(s) {
    const busy = S.aiBusy === `an:${s.id}`;
    if (!s.ai && !S.ai.hasKey) return "";   // the AI coach is hidden without a key
    if (!s.ai)
      return `<button class="ai-btn${busy ? " busy" : ""}" data-a="analyze" data-v="${esc(s.id)}" ${busy || S.aiBusy ? "disabled" : ""}>${busy ? "Your AI coach is reviewing this workout…" : "✨ Analyze with AI coach"}</button>`;
    const a = s.ai;
    const list = (title, items) => (items.length ? `<h3>${title}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
    const focus = a.focus_next.map((f) => {
      const g = GROUPS.find((x) => x.key === f.group);
      return `<div class="focus-row"><div class="focus-top"><i class="dot pl-${g.plate}"></i><b>${g.label}</b>
        <span class="int int-${f.intensity}">${cap(f.intensity)}, ${plural(f.sets, "set")}</span></div>
        <p class="muted small">${esc(f.why)}</p></div>`;
    }).join("");
    const nextLabels = a.next.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ");
    return `<div class="coach">
      <p class="kicker"><span class="badge-ai">${esc(a.by ? `✦ AI review by ${a.by}` : "✦ AI review")}</span></p>
      <p class="coach-h">${esc(a.headline)}</p>
      ${list("Went well", a.went_well)}${list("Watch", a.watch_out)}
      ${focus ? `<h3>Focus next</h3>${focus}` : ""}
      ${a.recovery ? `<h3>Recovery</h3><p>${esc(a.recovery)}</p>` : ""}
      ${a.next.idea ? `<h3>Next workout${a.next.when ? `: ${esc(a.next.when)}` : ""}</h3><p>${nextLabels ? `<b>${esc(nextLabels)}.</b> ` : ""}${esc(a.next.idea)}</p>` : ""}
      <button class="link small" data-a="reanalyze" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>${busy ? "Analyzing…" : "Analyze again"}</button>
    </div>`;
  }

  // ------------------------------------------------ views
  const selectedMuscles = () => GROUPS.filter((g) => S.groups.has(g.key)).flatMap((g) => g.muscles);
  const countFor = (muscles) => S.lib.filter((e) => e.pm.some((m) => muscles.includes(m))).length;
// Serialized into the upstream WebView's webApp function at build time.
const exerciseSearchCache = new WeakMap();
function exerciseMatches(e, query, locale) {
  const norm = value => String(value || "").normalize("NFKC").toLowerCase().trim();
  const compact = value => norm(value).replace(/[\s_\-–—/（）(),，、]+/g, "");
  const q = norm(query);
  if (!q) return true;
  locale = locale || {};
  const entry = (locale.exercises || {})[e.id] || {};
  const terms = locale.terms || {};
  const aliases = [
    ["卧推", "bench press", "胸推", "chest press"],
    ["高位下拉", "高位拉背", "lat pulldown", "lat pull down"],
    ["引体向上", "引体", "pullup", "pull-up", "chin-up"],
    ["侧平举", "lateral raise", "侧举"],
    ["反向飞鸟", "rear delt fly", "reverse fly", "后束飞鸟"],
    ["面拉", "face pull"],
    ["划船", "row"],
    ["腿举", "蹬腿", "leg press", "倒蹬"],
    ["腿屈伸", "腿伸展", "leg extension"],
    ["腿弯举", "leg curl", "腿弯曲"],
    ["肩推", "肩上推举", "shoulder press", "overhead press"],
    ["臀推", "hip thrust"],
    ["臀桥", "glute bridge"],
    ["俯卧撑", "pushup", "push-up"],
    ["深蹲", "squat"],
    ["硬拉", "deadlift"],
    ["弓步蹲", "箭步蹲", "lunge"],
    ["绳索", "滑轮", "cable"],
    ["自重", "徒手", "bodyweight", "body only"],
    ["肱二头肌", "二头肌", "二头", "biceps"],
    ["肱三头肌", "三头肌", "三头", "triceps"],
    ["三角肌后束", "后三角肌", "肩后束", "rear delt"],
    ["背阔肌", "背阔", "lats"],
    ["胸肌", "胸部", "chest"],
    ["腹肌", "腹部", "abdominals"],
    ["史密斯机", "史密斯", "smith"],
    ["弯举", "curl"],
    ["提踵", "calf raise"],
    ["夹胸", "crossover"],
    ["飞鸟", "fly", "flyes"]
  ];
  let cached = exerciseSearchCache.get(e);
  if (!cached || cached.locale !== locale) {
  const fields = [e.n, e.id, entry.name, entry.sourceName, e.eq, e.cat, e.lv, e.mech, ...(e.pm || []), ...(e.sm || [])];
  const base = fields.flatMap(v => [v, terms[norm(v)], terms[v]]).filter(Boolean);
  const initial = base.map(compact);
  const wordFields = base.map(v => norm(v).replace(/[_\-–—/]+/g, " "));
  const hasAlias = v => /[a-z]/i.test(v) ? wordFields.some(f => (" " + f.replace(/[^a-z0-9 ]/g," ") + " ").includes(" " + norm(v).replace(/[_\-–—/]+/g," ") + " ")) : initial.some(f => f.includes(compact(v)));
  for (const group of aliases) {
    if (group.some(hasAlias)) base.push(...group);
  }
  cached = {locale, haystack: base.map(compact).join(" ")};
  exerciseSearchCache.set(e, cached);
  }
  const haystack = cached.haystack;
  if (haystack.includes(compact(q))) return true;
  const tokens = q.split(/[\s,，、]+/).filter(Boolean);
  if (tokens.length > 1) return tokens.every(t => haystack.includes(compact(t)));
  // Chinese users often omit spaces: e.g. "哑铃卧推", "绳索二头".
  // Segment only by known search terms, requiring every segment to match.
  const needle = compact(q);
  const vocabulary = [...new Set(aliases.flat().concat(["哑铃","杠铃","弹力带","壶铃","器械","坐姿","站姿","俯身","仰卧","上斜","下斜","平板","单臂","双臂","单腿","宽握","窄握","反握","正握","胸部","背部","腿部","肩部","臀部","核心"]).map(compact))].filter(v => v.length > 1).sort((a,b)=>b.length-a.length);
  const reachable = new Set([0]);
  for (let i=0; i<needle.length; i++) {
    if (!reachable.has(i)) continue;
    for (const term of vocabulary) if (needle.startsWith(term,i) && haystack.includes(term)) reachable.add(i+term.length);
  }
  return reachable.has(needle.length);
}

  function listItems() {
    const muscles = S.muscle !== "all" ? [S.muscle] : selectedMuscles();
    const t = TYPES.find((x) => x.key === S.type);
    const q = S.q.trim().toLowerCase();
    return S.lib
      .filter((e) => e.pm.some((m) => muscles.includes(m)))
      .filter((e) => S.eq === "all" || e.eq === S.eq)
      .filter((e) => !t || !t.cats || t.cats.includes(e.cat))
      .filter((e) => exerciseMatches(e, q, window.__GO2FGYM_CN__))
      .sort((a, b) =>
        (a.mech === "compound" ? 0 : 1) - (b.mech === "compound" ? 0 : 1) ||
        (LEVEL[a.lv] || 0) - (LEVEL[b.lv] || 0) ||
        a.n.localeCompare(b.n)
      );
  }
  const metaLine = (e) => [EQ_LABEL[e.eq] || cap(e.eq), e.lv, e.mech].filter(Boolean).map((x, i) => (i ? x : cap(x))).join(", ");
  const eqNames = () => CFG.equipment.map((q) => (EQ_LABEL[q] || q).toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1");

  function syncProgress() {
    const s = S.sync || {};
    const pct = s.total ? Math.round((s.done / s.total) * 100) : 4;
    return `<div class="sync" id="sync"><p>${esc(s.phase || "Starting")}${s.total ? `: ${s.done} of ${s.total}` : ""}</p>
      <div class="progress"><i style="width:${pct}%"></i></div>
      <p class="muted small">Keep this screen open until it finishes. Photos already downloaded are skipped next time.</p></div>`;
  }

  function appHeader() {
    return `<header class="brand"><span class="brand-mark">${LOGO}</span><span class="brand-name">Go2<span class="x">F</span>Gym</span>
      <button class="club" data-a="club" aria-label="Inspired by the 7AM Club community. Opens their Instagram.">Inspired by <b>7AM Club</b> <span aria-hidden="true">↗</span></button>
      <button class="icon" data-a="settings" aria-label="Settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button></header>${usageAskHTML()}`;
  }
  // Anonymous usage (app-blueprints · usage-analytics): the one-time question, under the header
  function usageAskHTML() {
    return S.usageAsk ? `<section id="usageask" aria-label="Anonymous usage"><b>Help improve Go2FGym?</b><p>Share anonymous counts, like app opens, workouts finished and AI plans made. Never your exercises, weights, notes or Strava account. You can change this in Settings.</p><div class="uabtns"><button class="primary" data-a="usage-yes">Yes, share</button><button class="ghost" data-a="usage-no">No thanks</button></div></section>` : "";
  }

  function renderDisclaimer() {
    const first = !S.consent;
    return `${first ? appHeader() : `<header class="bar"><button class="back" data-a="close-disclaimer">‹ Back</button></header>`}
      <h1 class="${first ? "hero" : "title"}">Train at your own risk</h1>
      <div class="disclaimer">
        <p>Go2FGym shows exercise photos and instructions for general information only. It is not medical, physiotherapy or coaching advice.</p>
        <p>Check with a doctor before you start, especially if you have an injury or a health condition, are pregnant, or haven't trained for a while.</p>
        <p>Learn each movement with light weights, warm up, use safety stops or a spotter for heavy barbell work, and stop straight away if you feel pain, dizziness or shortness of breath.</p>
        <p>The exercise data comes from a third-party public-domain source and may contain mistakes.</p>
        <p>The optional AI coach is an automated language model. Its workouts, weights and analysis are generated automatically, can be wrong, and are no substitute for a qualified coach or doctor.</p>
        <p><b>You use this app and do these exercises entirely at your own risk.</b> To the fullest extent permitted by law, the author is not responsible or liable for any injury, health problem, loss or damage arising from using the app or doing the exercises.</p>
      </div>
      ${first
        ? `<button class="primary" data-a="accept">I understand and accept</button>
           <p class="muted small">You'll only be asked once. The full text is always available from the Train screen.</p>`
        : `<p class="muted small">Accepted ${S.acceptedAt ? esc(day(S.acceptedAt)) : "earlier"}.</p>`}`;
  }

  function renderLibraryEmpty() {
    return `${appHeader()}<h1 class="hero">Set up your gym</h1>
      <p class="lead">Download the exercise library once: about 470 exercises for ${esc(eqNames())}, each with two photos and step-by-step instructions (roughly 36 MB). After that, everything works offline.</p>
      ${S.sync ? syncProgress() : `<button class="primary" data-a="sync">Download library</button>`}
      <p class="muted small">Source: free-exercise-db on GitHub, released into the public domain.</p>`;
  }

  const missingPhotos = () => S.lib.filter((e) => !e.has).length;

  function plateHTML(g) {
    const on = S.groups.has(g.key);
    return `<button class="plate pl-${g.plate}" data-a="plate" data-v="${g.key}" aria-pressed="${on}">
      <span class="pl-name">${g.label}</span><span class="pl-count">${countFor(g.muscles)}</span><span class="pl-ck" aria-hidden="true">✓</span></button>`;
  }

  function renderHome() {
    if (!S.lib.length) return renderLibraryEmpty();
    const sel = S.groups.size;
    const s = S.session;
    const resume = s && s.entries.length
      ? `<button class="resume" data-a="tab" data-v="workout"><span>Workout in progress</span><b>${plural(s.entries.length, "exercise")}, ${elapsed(s.start)}</b></button>`
      : "";
    return `${appHeader()}<h1 class="hero">Train what today?</h1>
      <div class="rack-head">${S.groups.size
        ? `<p class="lead sel-sum"><b>${S.groups.size} selected:</b> ${esc(GROUPS.filter((g) => S.groups.has(g.key)).map((g) => g.label).join(" + "))}</p>
           <button class="clear-sel" data-a="plates-clear" aria-label="Unselect all muscle groups">✕ Clear all</button>`
        : `<p class="lead">Load one or more plates.</p>`}</div>
      ${resume}
      <div class="rack${S.groups.size ? " has-sel" : ""}">${GROUPS.map(plateHTML).join("")}</div>
      <button class="primary" data-a="browse" ${sel ? "" : "disabled"}>${sel ? `Show ${countFor(selectedMuscles())} exercises` : "Pick a muscle group"}</button>
      ${S.ai.hasKey ? `<button class="secondary ai" data-a="builder">✨ Build a workout with AI</button>` : ""}
      <footer class="lib">
        <p class="muted small">${S.lib.length} exercises for ${esc(eqNames())} stored on this phone${S.meta ? `, updated ${esc(day(S.meta.syncedAt))}` : ""}. Photos and instructions from free-exercise-db (public domain).</p>
        ${missingPhotos() && !S.sync ? `<p class="small"><b>${plural(missingPhotos(), "exercise")} ${missingPhotos() === 1 ? "has" : "have"} no photos yet.</b> Tap Update library to download them.</p>` : ""}
        <div class="row">${S.sync ? "" : `<button class="link" data-a="sync">Update library</button>`}<button class="link danger" data-a="disclaimer">Disclaimer</button></div>
        ${S.sync ? syncProgress() : ""}
        <p class="ver">Go2FGym v${esc(BOOT.version || "")}</p>
      </footer>`;
  }

  function chip(kind, v, label) {
    return `<button class="chip" data-a="filter" data-v="${esc(kind + "|" + v)}" aria-pressed="${S[kind] === v}">${esc(label)}</button>`;
  }
  function exRow(e) {
    const on = inSession(e.id);
    return `<div class="ex" data-a="open" data-v="${esc(e.id)}">
      <div class="thumb" data-id="${esc(e.id)}">${imgTag(e.id, 0)}<span>${esc(initials(e.n))}</span></div>
      <div><div class="ex-name">${esc(e.n)}</div><div class="ex-meta">${esc(metaLine(e))}</div></div>
      <button class="add${on ? " on" : ""}" data-a="add" data-v="${esc(e.id)}" aria-label="${on ? "Remove from workout" : "Add to workout"}">${on ? "✓" : "+"}</button></div>`;
  }
  function resultsHTML() {
    const items = listItems();
    if (!items.length) return `<p class="empty-line">No exercises match these filters. Try another equipment or type.</p>`;
    return `<p class="muted small count">${items.length} exercise${items.length > 1 ? "s" : ""}</p><div class="list">${items.map(exRow).join("")}</div>`;
  }
  function toWorkoutBtn() {
    const n = S.session ? S.session.entries.length : 0;
    return n ? `<button class="hbtn" data-a="tab" data-v="workout">✓ Workout (${n})</button>` : "";
  }
  // Open the exercise list for adding to the running workout, filtered to its muscle groups.
  function addExercises() {
    const keys = S.session ? sessionGroups(S.session).map((g) => g.key) : [];
    S.tab = "train";
    S.detailId = null;
    S.q = "";
    S.muscle = "all";
    if (keys.length) { S.groups = new Set(keys); S.trainView = "list"; }
    else S.trainView = "home";
    render();
  }

  // Quick preview pop-up: the photo demo and the essentials, with a way into the full page. Closes itself after 10 s.
  const PV_SECONDS = 10;
  let pvTimer = null;
  function closePreview() {
    clearInterval(pvTimer);
    pvTimer = null;
    const el = $("#pv");
    if (el) el.remove();
  }
  function openPreview(id) {
    closePreview();
    const e = S.byId[id];
    if (!e) return;
    want(id);
    const last = lastSets(id);
    const el = document.createElement("div");
    el.id = "pv";
    el.innerHTML = `<div class="pv-card" role="dialog" aria-modal="true" aria-label="Preview: ${esc(e.n)}">
      <div class="pv-head"><b>${esc(e.n)}</b><button class="pv-x" data-a="pv-close" aria-label="Close preview">×</button></div>
      <div class="stage pv-stage" data-frame="play">${e.has ? imgTag(e.id, 0, "f0") + imgTag(e.id, 1, "f1") : `<p class="noimg">No photos downloaded for this exercise yet.</p>`}</div>
      <p class="small pv-meta">${esc(metaLine(e))}. Works <b>${esc(e.pm.map(cap).join(", "))}</b>.</p>
      ${last ? `<p class="small muted pv-meta">Last time, ${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : ""}
      <div class="pv-actions"><button class="secondary" data-a="pv-close">Close</button><button class="primary" data-a="pv-open" data-v="${esc(id)}">Open exercise ›</button></div>
      <div class="pv-bar" aria-hidden="true"><i></i></div>
      <p class="pv-auto">Closes in <span>${PV_SECONDS}</span> s</p>
    </div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (ev) => { if (ev.target === el) closePreview(); });   // tap outside closes
    const t0 = Date.now();
    pvTimer = setInterval(() => {
      const left = Math.max(0, PV_SECONDS - Math.floor((Date.now() - t0) / 1000));
      const n = el.querySelector(".pv-auto span");
      if (n) n.textContent = left;
      if (Date.now() - t0 >= PV_SECONDS * 1000) closePreview();
    }, 250);
  }

  function renderList() {
    const groups = GROUPS.filter((g) => S.groups.has(g.key));
    const muscles = selectedMuscles().filter((m) => S.lib.some((e) => e.pm.includes(m)));
    const eqs = [...new Set(S.lib.map((e) => e.eq))];
    return `<header class="bar"><button class="back" data-a="home">‹ Muscles</button>${toWorkoutBtn()}</header>
      <h1 class="title">${esc(groups.map((g) => g.label).join(" + "))}</h1>
      ${S.session && S.session.entries.length ? `<p class="add-hint">Adding to <b>${esc(S.session.title || "your workout")}</b>: tap <b>+</b> on an exercise, then <b>Workout</b> at the top to go back.</p>` : ""}
      ${muscles.length > 1 ? `<div class="chips">${chip("muscle", "all", "All muscles")}${muscles.map((m) => chip("muscle", m, cap(m))).join("")}</div>` : ""}
      <div class="chips">${chip("eq", "all", "Any equipment")}${eqs.map((q) => chip("eq", q, EQ_LABEL[q] || cap(q))).join("")}</div>
      <div class="chips">${TYPES.map((t) => chip("type", t.key, t.label)).join("")}</div>
      <input class="search" type="search" placeholder="Search exercises" value="${esc(S.q)}" data-in="q" autocomplete="off" autocorrect="off">
      <div id="results">${resultsHTML()}</div>`;
  }

  function muscleTags(list) {
    return list.map((m) => {
      const g = GROUP_OF[m];
      return `<span class="tag"><i class="dot pl-${g ? g.plate : "steel"}"></i>${esc(cap(m))}</span>`;
    }).join("");
  }
  // ------------------------------------------------ exercise gallery: browse the list you came from without leaving
  function galleryIds(id) {
    let ids = [], from = "";
    if (S.tab === "train" && S.trainView === "list") { ids = listItems().map((x) => x.id); from = "exercise list"; }
    else if (S.tab === "train" && S.trainView === "plan" && S.plan) { ids = S.plan.exercises.map((x) => x.id); from = "plan"; }
    else if (S.tab === "workout" && S.session) { ids = S.session.entries.map((x) => x.id); from = "workout"; }
    ids = ids.filter((x) => S.byId[x]);
    return ids.includes(id) ? { ids, from } : { ids: [id], from: "" };
  }
  function galleryState() {
    const g = S.detailList && S.detailList.ids.includes(S.detailId) ? S.detailList : { ids: [S.detailId], from: "" };
    return { ...g, i: g.ids.indexOf(S.detailId) };
  }
  function galThumb(id, cur) {
    const x = S.byId[id];
    return `<button class="gal-th${cur ? " cur" : ""}" data-a="gal" data-v="${esc(id)}" aria-label="${esc(x.n)}"${cur ? ' aria-current="true"' : ""}>
      <span class="gal-img" data-id="${esc(id)}">${imgTag(id, 0)}<span class="gal-in">${esc(initials(x.n))}</span>${inSession(id) ? '<i class="gal-ok">✓</i>' : ""}</span>
      <span class="gal-name">${esc(x.n)}</span></button>`;
  }
  function galleryGo(id) {
    if (!id || id === S.detailId) return;
    S.detailId = id;
    render();
  }
  let galIo = null;
  function galleryAfterRender(k) {
    let strip = $("#gal-strip");
    if (!strip) return;
    if (k && k.keep && k.keep !== strip && k.keep.childElementCount === strip.childElementCount) {
      strip.replaceWith(k.keep);   // the same thumbnails, already loaded and where they were
      strip = k.keep;
      strip.scrollLeft = k.left;
      strip.querySelectorAll(".gal-th").forEach((t) => {
        const cur = t.dataset.v === S.detailId;
        t.classList.toggle("cur", cur);
        if (cur) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
        const box = t.querySelector(".gal-img"), ok = box && box.querySelector(".gal-ok"), on = inSession(t.dataset.v);
        if (on && !ok && box) box.insertAdjacentHTML("beforeend", '<i class="gal-ok">✓</i>');
        if (!on && ok) ok.remove();
      });
    } else k = null;
    const cur = strip.querySelector(".gal-th.cur");
    const target = cur ? cur.offsetLeft - (strip.clientWidth - cur.offsetWidth) / 2 : 0;
    if (k && k.switched) {
      strip.scrollTo({ left: target, behavior: "smooth" });   // glide from where it is to the new one
      const st = $(".det-stage");
      if (st) st.classList.add("swap");
    } else if (!k) strip.scrollLeft = target;   // first open: centred at once; other redraws keep the user's scroll
    const g = galleryState();
    [g.ids[g.i - 1], g.ids[g.i + 1]].forEach((id) => id && want(id));   // neighbours ready for a quick swipe
    if (galIo) galIo.disconnect();
    if (!("IntersectionObserver" in window)) { g.ids.slice(Math.max(0, g.i - 6), g.i + 7).forEach(want); return; }
    galIo = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { want(en.target.dataset.id); galIo.unobserve(en.target); } }), { root: strip, rootMargin: "0px 240px" });
    strip.querySelectorAll(".gal-img[data-id]").forEach((el) => { if (!S.imgs[el.dataset.id]) galIo.observe(el); });
  }
  // Swipe the photo left or right to move through the gallery.
  let galSwipe = null;
  document.addEventListener("pointerdown", (ev) => {
    const st = ev.target.closest && ev.target.closest(".det-stage");
    galSwipe = st && !ev.target.closest("button") ? { x: ev.clientX, y: ev.clientY, t: Date.now() } : null;
  });
  document.addEventListener("pointerup", (ev) => {
    if (!galSwipe) return;
    const dx = ev.clientX - galSwipe.x, dy = ev.clientY - galSwipe.y;
    galSwipe = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const g = galleryState();
    if (g.ids.length > 1) galleryGo(g.ids[(g.i + (dx < 0 ? 1 : -1) + g.ids.length) % g.ids.length]);
  });

  function renderDetail() {
    const e = S.byId[S.detailId];
    if (!e) return `<p class="empty-line">Exercise not found.</p>`;
    const on = inSession(e.id);
    const last = lastSets(e.id);
    const back = S.tab === "workout" ? "Workout" : S.tab === "history" ? "History" : "Exercises";
    const gal = galleryState();
    return `<header class="bar"><button class="back" data-a="close-detail">‹ ${back}</button>${S.tab === "workout" ? "" : toWorkoutBtn()}</header>
      <h1 class="title">${esc(e.n)}</h1>
      <div class="stage det-stage" data-frame="play">${e.has ? imgTag(e.id, 0, "f0") + imgTag(e.id, 1, "f1") : `<p class="noimg">Photos not downloaded. Tap Update library on the Train tab.</p>`}
        ${gal.ids.length > 1 ? `<button class="gal-nav prev" data-a="gal-step" data-v="-1" aria-label="Previous exercise"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="gal-nav next" data-a="gal-step" data-v="1" aria-label="Next exercise"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>` : ""}
        <button class="gal-add${on ? " on" : ""}" data-a="add" data-v="${esc(e.id)}" aria-label="${on ? "In your workout. Tap to remove." : "Add to workout"}">${on ? "✓ Added" : "＋ Add"}</button></div>
      ${gal.ids.length > 1 ? `<div class="gal"><div class="gal-strip" id="gal-strip">${gal.ids.map((id) => galThumb(id, id === e.id)).join("")}</div>
        <p class="gal-count">${gal.i + 1} of ${gal.ids.length}${gal.from ? ` · ${esc(gal.from)}` : ""}. Swipe the photo or tap a thumbnail.</p></div>` : ""}
      ${e.has ? `<div class="seg" role="group" aria-label="Demo frame">
        <button data-a="frame" data-v="0" aria-pressed="false">Start</button>
        <button data-a="frame" data-v="play" aria-pressed="true">Play</button>
        <button data-a="frame" data-v="1" aria-pressed="false">End</button></div>` : ""}
      <p class="muted">${esc(metaLine(e))}${e.force ? `, ${esc(e.force)} movement` : ""}</p>
      <h2>Works</h2><div class="tags">${muscleTags(e.pm)}</div>
      ${e.sm.length ? `<h2>Also helps</h2><div class="tags quiet">${muscleTags(e.sm)}</div>` : ""}
      <h2>How to do it</h2><ol class="steps">${e.ins.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
      <p class="note">Use a weight you can control with good form, and stop if anything hurts. You train at your own risk.</p>
      ${last ? `<h2>Last time</h2><p>${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : ""}
      ${trendFor(e.id)}
      <div class="cta">${on
        ? `<button class="primary" data-a="tab" data-v="workout">Go to workout</button>`
        : `<button class="primary" data-a="add" data-v="${esc(e.id)}">Add to workout</button>`}</div>`;
  }

  // ------------------------------------------------ workout order, completing exercises, drag and drop
  const firstOpen = (list) => { const i = list.findIndex((x) => !x.completed); return i < 0 ? list.length : i; };
  // Where "Up next" puts an exercise: right after the exercises already started, or first among the open ones.
  // In progress: tapped or typed into, or with a ticked set (and not completed).
  const inProgress = (en) => !en.completed && (!!en.active || en.sets.some((y) => y.done));
  const statusText = (en) => (inProgress(en) ? "● In progress" : S.focusId === en.id ? "▶ Up now" : "");
  // Tapping a card (or typing in it) starts that exercise. Untouched ones that were only tapped stop being "in progress".
  function activate(ei, rerender) {
    const list = S.session && S.session.entries;
    const en = list && list[ei];
    if (!en || en.completed) return;
    if (en.active && S.focusId === en.id) return;
    list.forEach((x) => { if (x !== en && x.active && !x.sets.some((y) => y.done)) x.active = false; });
    en.active = true;
    en.startedAt = en.startedAt || Date.now();
    S.focusId = en.id;
    saveDraft();
    if (rerender) return render();
    document.querySelectorAll("#app .entry[data-ei]").forEach((el) => {   // light update: keeps the keyboard open
      const x = list[+el.dataset.ei];
      if (!x || x.completed) return;
      el.classList.toggle("focus", S.focusId === x.id);
      el.classList.toggle("active", inProgress(x));
      const st = el.querySelector(".entry-status");
      if (st) st.textContent = statusText(x);
    });
  }
  function upNextIndex(ei) {
    const list = S.session.entries.filter((_, i) => i !== ei);
    let at = -1;
    list.forEach((x, i) => { if (inProgress(x)) at = i; });
    return at >= 0 ? at + 1 : firstOpen(list);
  }
  function moveEntry(from, to) {
    const list = S.session.entries;
    const [m] = list.splice(from, 1);
    list.splice(Math.max(0, Math.min(list.length, to)), 0, m);
  }
  function entrySummary(en) {
    const done = en.sets.filter((x) => x.done && x.r > 0);
    const reps = done.reduce((n, x) => n + x.r, 0);
    const kg = done.reduce((n, x) => n + (x.w ? x.w * x.r : 0), 0);
    const mins = en.startedAt && en.doneAt ? Math.max(1, Math.round((en.doneAt - en.startedAt) / 60000)) : null;
    return [kg ? `${fmtNum(kg)} ${UNIT}` : "", `${reps} reps`, mins ? `${mins} min` : ""].filter(Boolean).join(" · ");
  }
  function scrollToFocus() {
    const list = S.session ? S.session.entries : [];
    const i = list.findIndex((x) => x.id === S.focusId);
    const el = i >= 0 ? document.querySelector(`#app .entry[data-ei="${i}"]`) : null;
    if (!el) return;
    const bar = document.querySelector("#app .bar");
    const top = el.getBoundingClientRect().top + window.scrollY - (bar ? bar.getBoundingClientRect().bottom : 60) - 10;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
  function completeEntry(ei) {
    const list = S.session.entries;
    const en = list[ei];
    const now = Date.now();
    en.sets.forEach((x) => { if (x.r > 0 && !x.done) { x.done = true; x.t = x.t || now; } });
    if (!en.sets.some((x) => x.done)) return toast("Log at least one set first.", true);
    en.completed = true;
    en.doneAt = now;
    en.startedAt = en.startedAt || Math.min(...en.sets.filter((x) => x.t).map((x) => x.t), now);
    moveEntry(ei, firstOpen(list.filter((_, i) => i !== ei)));   // completed ones collect at the top
    en.active = false;
    const next = list.find((x) => inProgress(x)) || list.find((x) => !x.completed);
    S.focusId = next ? next.id : null;
    saveDraft();
    render();
    if (next) setTimeout(scrollToFocus, 30);
    toast(next ? `${en.name} done. Next: ${next.name}` : `${en.name} done. That's every exercise!`);
  }

  // Drag and drop by the ⠿ handle (pointer events, so it works with touch and mouse).
  let drag = null;
  function dragTarget(center) {
    let n = 0;
    drag.rects.forEach((r, i) => { if (i !== drag.from && r.top + r.h / 2 < center) n++; });
    return n;
  }
  document.addEventListener("pointerdown", (ev) => {
    const h = ev.target.closest && ev.target.closest(".drag");
    if (!h || !S.session || S.tab !== "workout") return;
    const el = h.closest(".entry");
    const els = [...document.querySelectorAll("#app .entry")];
    ev.preventDefault();
    drag = {
      el, els, from: els.indexOf(el), startY: ev.clientY, scroll0: window.scrollY, pid: ev.pointerId, to: els.indexOf(el),
      rects: els.map((e) => { const r = e.getBoundingClientRect(); return { top: r.top + window.scrollY, h: r.height }; }),
    };
    drag.gap = drag.rects.length > 1 ? Math.max(0, drag.rects[1].top - drag.rects[0].top - drag.rects[0].h) : 12;
    el.classList.add("dragging");
    document.body.classList.add("is-dragging");
    try { h.setPointerCapture(ev.pointerId); } catch (e) { /* not supported */ }
  });
  document.addEventListener("pointermove", (ev) => {
    if (!drag || ev.pointerId !== drag.pid) return;
    ev.preventDefault();
    if (ev.clientY < 110) window.scrollBy(0, -14);
    else if (ev.clientY > window.innerHeight - 130) window.scrollBy(0, 14);
    const dy = ev.clientY - drag.startY + (window.scrollY - drag.scroll0);
    drag.el.style.transform = `translateY(${dy}px)`;
    const me = drag.rects[drag.from];
    drag.to = dragTarget(me.top + me.h / 2 + dy);
    const shift = me.h + drag.gap;
    drag.els.forEach((e, i) => {
      if (i === drag.from) return;
      const j = i < drag.from ? i : i - 1;   // index among the others
      let y = 0;
      if (i < drag.from && j >= drag.to) y = shift;
      if (i > drag.from && j < drag.to) y = -shift;
      e.style.transform = y ? `translateY(${y}px)` : "";
    });
  });
  function endDrag(ev) {
    if (!drag || (ev && ev.pointerId !== drag.pid)) return;
    const { from, to, els } = drag;
    els.forEach((e) => { e.style.transform = ""; e.classList.remove("dragging"); });
    document.body.classList.remove("is-dragging");
    drag = null;
    if (to !== from) { moveEntry(from, to); saveDraft(); }
    render();
  }
  document.addEventListener("pointerup", endDrag);
  document.addEventListener("click", (ev) => {
    if (S.tab !== "workout" || S.detailId || !S.session) return;
    const card = ev.target.closest && ev.target.closest("#app .entry[data-ei]:not(.done-row)");
    if (!card) return;
    const btn = ev.target.closest("[data-a]");
    if (btn && btn.dataset.a !== "done") return;   // other buttons do their own thing
    const typing = !!ev.target.closest("input");
    activate(+card.dataset.ei, !btn && !typing);   // a set tick re-renders by itself
  }, true);
  document.addEventListener("focusin", (ev) => {
    const inp = ev.target.closest && ev.target.closest("#app .entry[data-ei] input");
    if (inp && S.tab === "workout") activate(+inp.closest(".entry").dataset.ei, false);
  });
  document.addEventListener("pointercancel", endDrag);

  // ------------------------------------------------ live workout stats (pinned in the Workout header)
  const FUN = [   // [kg, one, many, emoji]
    [70, "an adult person", "adult people", "🧍"], [100, "a newborn elephant", "newborn elephants", "🐘"],
    [250, "a baby grand piano", "baby grand pianos", "🎹"], [300, "a grizzly bear", "grizzly bears", "🐻"],
    [650, "a dairy cow", "dairy cows", "🐄"], [1100, "a small car", "small cars", "🚗"], [1500, "a hippo", "hippos", "🦛"],
    [5500, "an African elephant", "African elephants", "🐘"], [8000, "a T. rex", "T. rexes", "🦖"],
    [11000, "a school bus", "school buses", "🚌"], [36000, "a loaded truck", "loaded trucks", "🚛"], [150000, "a blue whale", "blue whales", "🐋"],
  ];
  function funLine(total) {
    const kg = UNIT === "lb" ? total * 0.4536 : total;
    if (kg < 1) return "💪 Tick your first set and the counting starts.";
    let i = FUN.length - 1;
    while (i >= 0 && FUN[i][0] > kg) i--;
    const next = FUN[i + 1];
    if (i < 0) return `${next[3]} ${Math.round((kg / next[0]) * 100)}% of the way to ${next[1]}.`;
    const [w, one, many, emo] = FUN[i];
    const x = Math.floor((kg / w) * 10) / 10;
    return `${emo} You've lifted ${x < 1.1 ? one : `${fmtNum(x)} ${many}`}${next ? `. Next: ${next[1]} ${next[3]}` : ". Legendary."}`;
  }
  // ------------------------------------------------ milestones: progress and the Lift show
  // Where the total stands: the milestone passed (cur), the next one, and how far along the way (0..1).
  function milestone(total) {
    const kg = UNIT === "lb" ? total * 0.4536 : total;
    let i = FUN.length - 1;
    while (i >= 0 && FUN[i][0] > kg) i--;
    const cur = i >= 0 ? FUN[i] : null, next = FUN[i + 1] || null;
    const from = cur ? cur[0] : 0, to = next ? next[0] : from;
    const p = next ? Math.max(0, Math.min(1, (kg - from) / (to - from))) : 1;
    const toUnit = (k) => (UNIT === "lb" ? k / 0.4536 : k);
    return { kg, i, cur, next, p, nextIn: next ? toUnit(to) : null, leftIn: next ? Math.max(0, toUnit(to) - total) : 0 };
  }
  function mbarHTML(total) {
    const m = milestone(total);
    const pct = Math.round(m.p * 100);
    const text = !m.next ? `${m.cur[3]} Legendary: past ${m.cur[1]}!`
      : total < 1 ? `Next up: ${m.next[1]} (${fmtNum(Math.round(m.nextIn))} ${UNIT})`
      : `${pct}% of the way to ${m.next[1]}, ${fmtNum(Math.round(m.leftIn))} ${UNIT} to go`;
    return `<button class="mbar" data-a="show-open" aria-label="${esc(text)}. Tap for the full-screen lift show.">
      <span class="mb-e">${m.cur ? m.cur[3] : "💪"}</span>
      <span class="mb-track"><i style="width:${pct}%"></i></span>
      <span class="mb-e">${m.next ? m.next[3] : "🏆"}</span>
      <span class="mb-x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></span>
      <span class="mb-t">${esc(text)}</span></button>`;
  }
  function liveTotals(s) {
    let sets = 0, reps = 0, kg = 0;
    s.entries.forEach((en) => en.sets.forEach((x) => { if (x.done && x.r > 0) { sets++; reps += x.r; if (x.w) kg += x.w * x.r; } }));
    const mins = Math.max(1, (Date.now() - new Date(s.start)) / 60000);   // at least a minute, so early pace stays sensible
    return { sets, reps, kg, mins, pace: kg / mins };
  }
  // The exercise the big "Log next set" button ticks: the one in focus, else one in progress, else the next open one.
  function nextSetTarget() {
    const list = S.session ? S.session.entries : [];
    const pick = list.find((x) => x.id === S.focusId && !x.completed) || list.find((x) => !x.completed && (x.active || x.sets.some((y) => y.done))) || list.find((x) => !x.completed);
    if (!pick) return null;
    const ei = list.indexOf(pick);
    const si = pick.sets.findIndex((x) => !x.done);
    return { ei, si, en: pick, ready: si >= 0 && pick.sets[si].r > 0 };
  }

  // Captions: built-in ones rotate; the AI writes one on request and when a milestone falls.
  const CAPTIONS = [
    (c) => `${c.cur ? `Already lifted ${c.cur[1]}.` : "Warming up."} ${c.next ? `${cap(c.next[1])} is next on the menu.` : "Nothing left to lift on Earth."}`,
    (c) => `Pace: ${fmtNum(Math.round(c.pace))} ${UNIT} a minute. ${c.next ? `${cap(c.next[1])} is getting nervous.` : ""}`,
    (c) => (c.next && c.pace > 0 && c.t.kg > 0 ? `At this pace, ${c.next[1]} goes up in about ${Math.max(1, Math.round(c.leftIn / c.pace))} min.` : "The bar is loaded. The phone is filming. No excuses."),
    (c) => `${c.t.sets} ${c.t.sets === 1 ? "set" : "sets"}, ${c.t.reps} reps, ${c.mins} min. The neighbours think it's an earthquake.`,
    (c) => (c.ex ? `${c.ex}: doing the heavy lifting so the coffee tastes better.` : "Go to the f***g gym. Done. Now lift."),
    (c) => (c.next ? `${Math.round(c.p * 100)}% of ${c.next[1]}. Don't you dare stop now.` : "Legend status. Even the whale is impressed."),
    (c) => (c.cur ? `Somewhere, ${c.cur[2]} are filing a complaint.` : "First set loading. The gym clock is watching."),
    (c) => `${fmtNum(Math.round(c.t.kg))} ${UNIT} moved before most people found their keys.`,
  ];
  let capIdx = -1, capTimer = null, capAiAt = 0;
  function capContext() {
    const t = liveTotals(S.session);
    const m = milestone(t.kg);
    const tg = nextSetTarget();
    return { ...m, t, pace: t.pace, mins: Math.round(t.mins), ex: tg ? tg.en.name : "" };
  }
  function localCaption() {
    const c = capContext();
    let i;
    do { i = Math.floor(Math.random() * CAPTIONS.length); } while (CAPTIONS.length > 1 && i === capIdx);
    capIdx = i;
    setCaption(CAPTIONS[i](c).replace(/\s+/g, " ").trim(), false);
  }
  function setCaption(text, ai) {
    const el = $("#sh-cap");
    if (!el) return;
    el.classList.remove("in");
    void el.offsetWidth;
    el.innerHTML = `${ai ? '<span class="sh-ai">✨ AI</span>' : ""}${esc(text)}`;
    el.classList.add("in");
  }
  async function aiCaption(reason) {
    if (!S.ai.hasKey || !S.session || Date.now() - capAiAt < 20000) return;
    capAiAt = Date.now();
    const c = capContext();
    const btn = $("#sh-ai-btn");
    if (btn) btn.classList.add("busy");
    const res = await aiCall("show_caption",
      ["Write ONE short, funny caption for a live gym video overlay that will be shared on Strava.",
        "Use the facts given: total lifted, what it equals in real-world objects, the next object to lift, pace per minute, time, sets, reps and the current exercise.",
        reason === "milestone" ? "A milestone was just passed: celebrate it." : "Pick the funniest angle.",
        "At most 14 words and at most one emoji. Witty, self-ironic and motivating. Never mock bodies, weight or looks. No hashtags. Simplified Chinese."].join(" "),
      { reason, total: `${fmtNum(Math.round(c.t.kg))} ${UNIT}`, equals: c.cur ? c.cur[1] : "not yet a person", next_object: c.next ? c.next[1] : "none, legendary",
        percent_to_next: Math.round(c.p * 100), pace_per_min: `${Math.round(c.pace)} ${UNIT}`, minutes: c.mins, sets: c.t.sets, reps: c.t.reps, exercise: c.ex || null },
      { type: "object", additionalProperties: false, required: ["caption"], properties: { caption: { type: "string" } } });
    if (btn) btn.classList.remove("busy");
    if (res && res.caption && $("#show")) setCaption(String(res.caption).slice(0, 140), true);
  }

  // The set you're on: kept with the workout (saved in the draft), so the show and a restart come back to it.
  function setCur(ei, si) {
    const en = S.session && S.session.entries[ei];
    if (en) S.session.cur = { id: en.id, si: Math.max(0, Math.min(si, en.sets.length - 1)) };
  }
  // After a set is logged: the next open set of that exercise, else the next exercise with an open set.
  function advanceCur(ei) {
    const list = S.session.entries;
    const own = list[ei].sets.findIndex((x) => !x.done);
    if (own >= 0) return setCur(ei, own);
    for (let k = 1; k <= list.length; k++) {
      const j = (ei + k) % list.length, x = list[j];
      const si = x.completed ? -1 : x.sets.findIndex((y) => !y.done);
      if (si >= 0) return setCur(j, si);
    }
    setCur(ei, list[ei].sets.length - 1);
  }
  // The set being edited in the show: the current one, else the next set to do.
  function showTarget() {
    const list = S.session ? S.session.entries : [];
    const cur = S.session && S.session.cur;
    if (cur) {
      const ei = list.findIndex((x) => x.id === cur.id);
      if (ei >= 0 && cur.si < list[ei].sets.length) return { ei, si: cur.si, en: list[ei] };
      S.session.cur = null;
    }
    const t = nextSetTarget();
    if (!t) return null;
    return t.si < 0 ? { ei: t.ei, si: t.en.sets.length - 1, en: t.en } : { ei: t.ei, si: t.si, en: t.en };
  }
  const STEP = () => (UNIT === "lb" ? 5 : 2.5);

  function openShow() {
    if (!S.session || $("#show")) return;
    const t = liveTotals(S.session);
    S.showIdx = milestone(t.kg).i;
    S.showPane = "lift";
    edKey = "";   // a new show has an empty editor: always draw it
    const el = document.createElement("div");
    el.id = "show";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Lift show");
    el.innerHTML = `<div class="sh-top"><button class="sh-x" data-a="show-close" aria-label="Back to the workout">
        <svg viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button>
      <span class="sh-live"><i></i>GO2FGYM LIVE</span><b id="sh-clock" class="sh-clock"></b></div>
      <div class="sh-restbar" id="sh-restbar" hidden><i class="sh-rb-fill"></i>
        <span class="sh-rb-l"><b id="sh-rb-time">0:00</b><span id="sh-rb-sub">Rest</span></span>
        <button data-a="rest-add" aria-label="Rest 30 seconds longer">+30 s</button><button data-a="rest-skip" aria-label="Skip the rest">Skip</button></div>
      <div class="sh-stage" id="sh-stage">
        <button class="sh-pane-btn" id="sh-pane-btn" data-a="show-pane"></button>
        <div class="sh-lift" id="sh-lift">
          <div class="sh-scale" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
          <div class="sh-shelf" id="sh-shelf"></div>
          <div class="sh-target" id="sh-target"><span id="sh-emo"></span><i class="sh-shadow"></i></div>
          <div class="sh-lifter" aria-hidden="true">🏋️</div>
          <div class="sh-burst" id="sh-burst" aria-live="polite"></div>
        </div>
        <div class="sh-plan" id="sh-plan" hidden></div>
      </div>
      <div class="sh-bar"><i id="sh-fill"></i><span id="sh-goal"></span></div>
      <div class="sh-stats">
        <div><b id="sh-kg"></b><span>${UNIT} lifted</span></div><div><b id="sh-sets"></b><span>sets</span></div>
        <div><b id="sh-reps"></b><span>reps</span></div><div><b id="sh-pace"></b><span>${UNIT}/min</span></div></div>
      <div class="sh-capwrap"><p class="sh-cap" id="sh-cap"></p>${S.ai.hasKey ? `<button class="sh-ai-btn" id="sh-ai-btn" data-a="show-ai" aria-label="New AI caption">✨</button>` : ""}</div>
      <div class="sh-ed" id="sh-ed"></div>`;
    document.body.appendChild(el);
    document.body.classList.add("show-open");
    el.addEventListener("input", (ev) => {   // typing kg or reps for the set in the editor
      const k = ev.target.dataset && ev.target.dataset.sh;
      if (!k) return;
      const tg = showTarget();
      if (!tg) return;
      const set = tg.en.sets[tg.si];
      const n = num(ev.target.value);
      set[k] = k === "r" ? (n == null ? null : Math.round(n)) : n;
      showEdited();
    });
    updateShow(true);
    localCaption();
    clearInterval(capTimer);
    capTimer = setInterval(localCaption, 9000);
  }
  // The rest banner in the show: countdown and a draining bar, then GO! with the next set.
  function showRest() {
    const bar = $("#sh-restbar");
    if (!bar) return;
    const sh = $("#show");
    const left = S.rest.end ? Math.ceil((S.rest.end - Date.now()) / 1000) : 0;
    if (!S.rest.end) { bar.hidden = true; bar.classList.remove("go"); sh.classList.remove("resting"); return; }
    bar.hidden = false;
    if (left > 0) {
      bar.classList.remove("go");
      sh.classList.add("resting");
      $("#sh-rb-time").textContent = mmss(left);
      const tg = showTarget();
      $("#sh-rb-sub").textContent = `Rest${S.rest.label ? ` · ${S.rest.label}` : ""}${tg ? ` · next: ${tg.en.name}, set ${tg.si + 1}` : ""}`;
      bar.style.setProperty("--p", String(Math.max(0, Math.min(1, left / (S.rest.total || 1)))));
    } else if (!bar.classList.contains("go")) {
      sh.classList.remove("resting");
      bar.classList.add("go");
      $("#sh-rb-time").textContent = "GO!";
      const tg = showTarget();
      $("#sh-rb-sub").textContent = tg ? `${tg.en.name} · set ${tg.si + 1}` : "Next set";
      bar.style.setProperty("--p", "0");
      sh.classList.remove("flash"); void sh.offsetWidth; sh.classList.add("flash");   // time's up: a green flash over the show
    }
  }
  function showEdited() {   // a value changed in the show: save it, refresh totals; the workout re-renders on close
    S.showDirty = true;
    saveDraft();
    updateShow();
  }
  function closeShow() {
    clearInterval(capTimer);
    edKey = "";
    const el = $("#show");
    if (el) el.remove();
    document.body.classList.remove("show-open");
    if (S.showDirty) { S.showDirty = false; render(); }
  }
  function celebrate(m) {
    const b = $("#sh-burst");
    if (!b) return;
    const bits = ["🎉", "✨", "💪", "🔥", m[3], "⭐"];
    b.innerHTML = `<div class="sh-win">LIFTED ${esc(m[1].toUpperCase())}! ${m[3]}</div>` +
      Array.from({ length: 22 }, (_, i) => `<span style="left:${Math.round(Math.random() * 100)}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg">${bits[i % bits.length]}</span>`).join("");
    const st = $("#sh-lift");
    if (st) { st.classList.remove("won"); void st.offsetWidth; st.classList.add("won"); setTimeout(() => st.classList.remove("won"), 1300); }   // the next target then rises from the bottom
    setTimeout(() => { if (b) b.innerHTML = ""; }, 3200);
  }
  // The workout inside the show: every exercise with its sets; tap a set to edit it, ＋ adds one.
  function showPlanHTML() {
    const list = S.session.entries;
    const tg = showTarget();
    return list.map((en, ei) => {
      want(en.id);
      const doneN = en.sets.filter((x) => x.done).length;
      const chips = en.sets.map((x, si) => {
        const sel = tg && tg.ei === ei && tg.si === si;
        return `<button class="sp-chip${x.done ? " done" : ""}${sel ? " sel" : ""}" data-a="show-pick" data-v="${ei}:${si}" aria-label="Set ${si + 1}${x.done ? ", done" : ""}">
          <b>${si + 1}</b><span>${x.w ? fmtNum(x.w) : "BW"}×${x.r || "–"}</span></button>`;
      }).join("");
      return `<div class="sp-row${en.completed ? " complete" : ""}${tg && tg.ei === ei ? " cur" : ""}">
        <button class="sp-head" data-a="show-pick" data-v="${ei}:-1"><span class="sp-thumb" data-id="${esc(en.id)}">${imgTag(en.id, 0)}</span>
          <span class="sp-name">${esc(en.name)}</span><span class="sp-n">${en.completed ? "✓" : `${doneN}/${en.sets.length}`}</span></button>
        <div class="sp-chips">${chips}<button class="sp-chip add" data-a="show-addset" data-v="${ei}" aria-label="Add a set to ${esc(en.name)}">＋</button></div></div>`;
    }).join("") || `<p class="sh-none">No exercises yet.</p>`;
  }
  let edKey = "";
  function updateEditor() {
    const ed = $("#sh-ed");
    if (!ed) return;
    const tg = showTarget();
    if (!tg) { ed.innerHTML = `<p class="sh-alldone">All exercises complete 🎉</p>`; edKey = ""; return; }
    const set = tg.en.sets[tg.si];
    want(tg.en.id);
    const key = `${tg.en.id}:${tg.si}:${set.done}:${tg.en.sets.length}`;
    if (key !== edKey || !ed.firstElementChild) {   // also redraw if the editor is empty for any reason
      edKey = key;
      ed.innerHTML = `<div class="sh-ed-top">
          <button class="sh-mini-btn" data-a="show-pv" data-v="${esc(tg.en.id)}" aria-label="Preview ${esc(tg.en.name)}">
            <span class="stage sh-mini" data-frame="play">${imgTag(tg.en.id, 0, "f0")}${imgTag(tg.en.id, 1, "f1")}<span class="sh-mini-i">${esc(initials(tg.en.name))}</span></span>
            <span class="sh-mini-play" aria-hidden="true">▶</span></button>
          <div class="sh-ed-name"><button class="sh-ed-nb" data-a="show-pv" data-v="${esc(tg.en.id)}">${esc(tg.en.name)}</button><span>Set ${tg.si + 1} of ${tg.en.sets.length}${set.done ? " · logged" : ""}</span><span class="sh-rest" id="sh-rest"></span></div>
          <div class="sh-ed-nav"><button data-a="show-nav" data-v="-1" aria-label="Previous set"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button data-a="show-nav" data-v="1" aria-label="Next set"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
        <div class="sh-ed-row">
          <div class="sh-step"><button data-a="show-step" data-v="w:-1" aria-label="Less weight">−</button>
            <label><input data-sh="w" id="sh-w" inputmode="decimal" placeholder="Body" aria-label="Weight in ${UNIT}"><span>${UNIT}</span></label>
            <button data-a="show-step" data-v="w:1" aria-label="More weight">+</button></div>
          <div class="sh-step"><button data-a="show-step" data-v="r:-1" aria-label="Fewer reps">−</button>
            <label><input data-sh="r" id="sh-r" inputmode="numeric" placeholder="0" aria-label="Reps"><span>reps</span></label>
            <button data-a="show-step" data-v="r:1" aria-label="More reps">+</button></div></div>
        <button class="sh-log${set.done ? " undo" : ""}" id="sh-log" data-a="show-log"></button>`;
    }
    for (const [k, id] of [["w", "#sh-w"], ["r", "#sh-r"]]) {   // never overwrite what's being typed
      const inp = $(id);
      if (inp && document.activeElement !== inp) inp.value = set[k] == null ? "" : String(set[k]);
    }
    const log = $("#sh-log");
    if (log) {
      log.disabled = !set.done && !(set.r > 0);
      log.innerHTML = set.done ? `<b>↺ Undo set ${tg.si + 1}</b><span>It goes back to not done</span>`
        : !(set.r > 0) ? `<b>Enter reps</b><span>then log set ${tg.si + 1}</span>`
        : `<b>✓ Log set ${tg.si + 1}</b><span>${set.w ? `${fmtNum(set.w)} ${UNIT} × ` : ""}${set.r} reps</span>`;
    }
  }
  function updateShow(first) {
    const el = $("#show");
    if (!el || !S.session) return;
    const t = liveTotals(S.session);
    const m = milestone(t.kg);
    const set = (id, v) => { const x = $(id); if (x) x.textContent = v; };
    set("#sh-clock", clock(S.session.start));
    set("#sh-kg", fmtNum(Math.round(t.kg)));
    set("#sh-sets", t.sets);
    set("#sh-reps", t.reps);
    set("#sh-pace", t.kg ? fmtNum(Math.round(t.pace)) : "0");
    set("#sh-emo", m.next ? m.next[3] : "🏆");
    set("#sh-goal", m.next ? `${m.next[3]} ${cap(m.next[1].replace(/^an? /, ""))}: ${fmtNum(Math.round(t.kg))} / ${fmtNum(Math.round(m.nextIn))} ${UNIT} · ${Math.round(m.p * 100)}%` : `Past ${m.cur[1]}. Legendary.`);
    const fill = $("#sh-fill");
    if (fill) fill.style.width = `${Math.round(m.p * 100)}%`;
    const tgt = $("#sh-target");
    if (tgt) tgt.style.setProperty("--p", m.p.toFixed(3));
    const shelf = $("#sh-shelf");
    if (shelf) shelf.innerHTML = m.i < 0 ? "" : FUN.slice(0, m.i + 1).map((f) => `<span title="${esc(f[1])}">${f[3]}</span>`).join("");
    const plan = S.showPane === "plan";
    const lift = $("#sh-lift"), pl = $("#sh-plan"), pb = $("#sh-pane-btn");
    if (lift) lift.hidden = plan;
    if (pl) { pl.hidden = !plan; if (plan) { const y = pl.scrollTop; pl.innerHTML = showPlanHTML(); pl.scrollTop = y; } }
    if (pb) pb.innerHTML = plan ? `<span>${m.next ? m.next[3] : "🏆"}</span> Lift` : `<span>≡</span> Workout`;
    updateEditor();
    if (!first && S.showIdx != null && m.i > S.showIdx) {
      if (plan) { S.showPane = "lift"; return updateShow(); }   // show the moment it falls
      celebrate(FUN[m.i]);
      aiCaption("milestone");
    }
    S.showIdx = m.i;
  }

  function clock(start) {
    const sec = Math.max(0, Math.floor((Date.now() - new Date(start)) / 1000));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), ss = String(sec % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  }
  function wstatsInner(s) {
    let sets = 0, reps = 0, kg = 0;
    s.entries.forEach((en) => en.sets.forEach((x) => { if (x.done && x.r > 0) { sets++; reps += x.r; if (x.w) kg += x.w * x.r; } }));
    const doneEx = s.entries.filter((x) => x.completed).length;
    return `<div class="ws ws-time"><b id="wclock">${clock(s.start)}</b><span>time</span></div>
      <div class="ws"><b>${fmtNum(Math.round(kg))}</b><span>${UNIT} lifted</span></div>
      <div class="ws"><b>${sets}</b><span>${sets === 1 ? "set" : "sets"}</span></div>
      <div class="ws"><b>${reps}</b><span>reps</span></div>
      <div class="ws"><b>${doneEx}/${s.entries.length}</b><span>done</span></div>
      ${mbarHTML(kg)}`;
  }
  function updateWStats() {
    const el = $("#wstats");
    if (el && S.session) el.innerHTML = wstatsInner(S.session);
    updateShow();
  }

  function renderWorkout() {
    const s = S.session;
    if (!s || !s.entries.length)
      return `<header class="bar"><h1 class="title">Workout</h1></header>
        <div class="empty">${IDLE_MARK}<p>No exercises yet. Pick the muscles you want to train and add exercises with <b>+</b>${S.ai.hasKey ? ", or let the AI coach build the whole workout" : ""}.</p>
        <button class="primary" data-a="go-muscles">Choose muscles</button>
        ${S.ai.hasKey && S.history.sessions.length ? `<button class="secondary ai" data-a="build-next-h">✨ Build next workout</button>` : ""}</div>`;
    const t = volume(s.entries.map((en) => ({ sets: en.sets.filter((x) => x.done) })));
    const entries = s.entries.map((en, ei) => {
      const grip = `<button class="drag" data-ei="${ei}" aria-label="Drag ${esc(en.name)} to reorder"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>`;
      if (en.completed) {
        const sum = entrySummary(en);
        const g = groupOf(en.id);
        const open = S.reviewIds.has(en.id);
        const when = en.startedAt ? new Date(en.startedAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : "";
        return `<section class="entry done-row${open ? " open" : ""}" data-ei="${ei}"><div class="done-line">${grip}
          <button class="done-main" data-a="review" data-v="${esc(en.id)}" aria-expanded="${open}" aria-label="${esc(en.name)}, completed. Tap to ${open ? "hide" : "see"} the sets.">
          <span class="ck">✓</span><b>${esc(en.name)}</b>
          <span class="dl-meta">${g ? `<i class="dot pl-${g.plate}" title="${g.label}"></i>` : ""}${esc(sum)}${g ? ` · ${g.label}` : ""}</span></button></div>
          ${open ? `<div class="done-detail">
            <div class="done-sets">${en.sets.filter((x) => x.done && x.r > 0).map((x, i) => `<span class="ds"><b>${i + 1}</b> ${x.w ? `${fmtNum(x.w)} ${UNIT} × ` : ""}${x.r}</span>`).join("")}</div>
            ${when ? `<p class="muted small">Started ${esc(when)}${en.doneAt ? `, completed ${esc(new Date(en.doneAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }))}` : ""}.</p>` : ""}
            <div class="done-acts"><button class="link" data-a="open" data-v="${esc(en.id)}">Exercise page ›</button>
            <button class="chip" data-a="reopen" data-v="${ei}">↺ Resume</button></div></div>` : ""}</section>`;
      }
      const last = lastSets(en.id);
      const started = inProgress(en);
      const focus = S.focusId === en.id;
      const nextIdx = upNextIndex(ei);
      const rows = en.sets.map((x, si) => `<div class="set-row${x.done ? " done" : ""}">
          <span class="n">${si + 1}</span>
          <input data-in="w" data-ei="${ei}" data-si="${si}" inputmode="decimal" placeholder="Body" value="${x.w == null ? "" : esc(x.w)}" aria-label="Set ${si + 1} weight in ${UNIT}">
          <input data-in="r" data-ei="${ei}" data-si="${si}" inputmode="numeric" placeholder="0" value="${x.r == null ? "" : esc(x.r)}" aria-label="Set ${si + 1} reps">
          <button class="tick" data-a="done" data-v="${ei}:${si}" aria-label="${x.done ? "Mark set as not done" : "Mark set as done"}">✓</button>
          <button class="x" data-a="rm-set" data-v="${ei}:${si}" aria-label="Remove set ${si + 1}">×</button></div>`).join("");
      return `<section class="entry${focus ? " focus" : ""}${started ? " active" : ""}" data-ei="${ei}">
        <p class="entry-status">${statusText(en)}</p>
        <div class="entry-head">${grip}<button class="entry-name" data-a="open" data-v="${esc(en.id)}">${esc(en.name)}</button>
        <button class="pv-btn" data-a="preview" data-v="${esc(en.id)}" aria-label="Preview ${esc(en.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>
        ${en.between ? `<p class="small between-note">🏃 <b>Between sets:</b> ${esc(en.between)}</p>` : ""}
        ${en.note ? `<p class="small coach-note">✨ ${esc(en.note)}${en.rest ? ` ${en.between ? "Allow" : "Rest"} ${en.rest} s.` : ""}</p>` : ""}
        ${last ? `<p class="muted small">Last time, ${esc(day(last.date))}: ${esc(fmtSets(last.sets))}</p>` : `<p class="muted small">First time logging this one.</p>`}
        <div class="set-row head"><span>Set</span><span>${UNIT}</span><span>Reps</span><span></span><span></span></div>
        ${rows}
        <div class="entry-actions">
          <button class="ea-btn ea-rm ea-left${S.armed === "rm" + ei ? " armed" : ""}" data-a="rm-entry" data-v="${ei}" aria-label="${S.armed === "rm" + ei ? "Tap again to remove" : "Remove"} ${esc(en.name)}"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9L17.5 7M10 11v5.5M14 11v5.5"/></svg></span><span class="ea-t">${S.armed === "rm" + ei ? "Tap again" : "Remove"}</span></button>
          <div class="ea-mid"><button class="ea-btn ea-add" data-a="add-set" data-v="${ei}" aria-label="Add a set to ${esc(en.name)}"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span class="ea-t">Add set</span></button>
          ${nextIdx !== ei && !started ? `<button class="ea-btn ea-up" data-a="up-next" data-v="${ei}" aria-label="Do ${esc(en.name)} next"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></span><span class="ea-t">Up next</span></button>` : ""}</div>
          <button class="ea-btn ea-done cmp-btn" data-a="complete" data-v="${ei}" aria-label="Complete ${esc(en.name)}" title="Complete exercise"><span class="ea-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ea-t">Complete</span></button></div></section>`;
    }).join("");
    return `<header class="bar wbar"><h1 class="title">${esc(s.title || "Workout")}</h1><button class="hbtn" data-a="add-ex">＋ Add exercises</button>
        <div class="wstats" id="wstats" aria-live="off">${wstatsInner(s)}</div></header>
      <p class="muted small" id="totals">Tap ✓ after each set and the green circle to complete an exercise; drag ⠿ to reorder.</p>
      ${entries}
      <button class="secondary" data-a="add-ex">＋ Add exercises</button>
      <button class="primary${S.armed === "finish" ? " armed" : ""}" data-a="finish">${S.armed === "finish" ? "Tap again to save" : "Finish workout"}</button>
      <button class="link danger${S.armed === "discard" ? " armed" : ""}" data-a="discard">${S.armed === "discard" ? "Tap again to discard" : "Discard workout"}</button>`;
  }

  // ------------------------------------------------ calendar, history, progress
  const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  function sessionGroups(s) {
    const keys = new Set();
    s.entries.forEach((en) => { const g = groupOf(en.id); if (g) keys.add(g.key); });
    if (!keys.size) (s.groups || []).forEach((k) => keys.add(k));
    return GROUPS.filter((g) => keys.has(g.key));
  }
  const dotsFor = (groups) => groups.map((g) => `<i class="dot pl-${g.plate}" title="${g.label}"></i>`).join("");
  function focusDay(iso) {
    const d = new Date(iso);
    S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: ymd(d) };
    S.histView = "calendar";
  }
  function ensureCal() {
    if (S.cal) return;
    const latest = sessionsDesc()[0];
    const now = new Date();
    const inMonth = latest && new Date(latest.start).getMonth() === now.getMonth() && new Date(latest.start).getFullYear() === now.getFullYear();
    S.cal = { y: now.getFullYear(), m: now.getMonth(), sel: inMonth ? ymd(latest.start) : null };
  }

  function sessCard(s, forceOpen) {
    const v = volume(s.entries);
    const open = forceOpen || S.openSession === s.id;
    return `<section class="sess${open ? " open" : ""}">
      <button class="sess-head" data-a="sess" data-v="${esc(s.id)}" aria-expanded="${open}">
        <span><b>${esc(day(s.start))}${s.ai ? ' <i class="ai-mark" title="Analyzed by AI coach">✨</i>' : ""}</b><span class="muted small">${s.title ? `${esc(s.title)}, ` : ""}${s.end ? `${minutesBetween(s.start, s.end)} min, ` : ""}${plural(s.entries.length, "exercise")}, ${plural(v.n, "set")}${v.v ? `, ${fmtNum(v.v)} ${UNIT}` : ""}</span></span>
        <span class="dots">${dotsFor(sessionGroups(s))}</span></button>
      ${open ? `<div class="sess-body">${s.entries.map((en) => `<div class="sess-ex">
          <button class="entry-name" data-a="open" data-v="${esc(en.id)}">${esc(en.name)}</button>
          <span class="muted small">${esc(fmtSets(en.sets))}</span></div>`).join("")}
        ${renderAnalysis(s)}
        ${sessionsDesc()[0] && sessionsDesc()[0].id === s.id ? nextCard(true) : ""}
        ${renderStrava(s)}
        <div class="row"><button class="link" data-a="repeat" data-v="${esc(s.id)}">Repeat this workout</button>
        <button class="link danger${S.armed === "del" + s.id ? " armed" : ""}" data-a="del-sess" data-v="${esc(s.id)}">${S.armed === "del" + s.id ? "Tap to delete" : "Delete"}</button></div></div>` : ""}
    </section>`;
  }

  function renderCalendar(ss) {
    ensureCal();
    const { y, m, sel } = S.cal;
    const first = new Date(y, m, 1);
    const pad = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const byDay = {};
    ss.forEach((s) => { const k = ymd(s.start); (byDay[k] = byDay[k] || []).push(s); });
    const todayK = ymd(new Date());
    const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "narrow" }));
    let cells = "";
    for (let i = 0; i < pad; i++) cells += `<div class="cd empty"></div>`;
    for (let d = 1; d <= days; d++) {
      const k = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const list = byDay[k];
      const groups = list ? GROUPS.filter((g) => list.some((s) => sessionGroups(s).includes(g))) : [];
      cells += `<button class="cd${list ? " has" : ""}${k === todayK ? " today" : ""}${k === sel ? " sel" : ""}" data-a="cal-day" data-v="${k}" ${list ? "" : "disabled"}
        aria-label="${esc(new Date(y, m, d).toLocaleDateString(undefined, { day: "numeric", month: "long" }))}${list ? `: ${groups.map((g) => g.label).join(", ")}` : ""}">
        <span class="cd-n">${d}</span><span class="cd-dots">${dotsFor(groups.slice(0, 4))}${groups.length > 4 ? `<span class="cd-more">+${groups.length - 4}</span>` : ""}</span></button>`;
    }
    const monthSessions = ss.filter((s) => { const d = new Date(s.start); return d.getFullYear() === y && d.getMonth() === m; });
    const mv = volume(monthSessions.flatMap((s) => s.entries));
    const trainedDays = new Set(monthSessions.map((s) => ymd(s.start))).size;
    const groupDays = GROUPS.map((g) => ({ g, n: new Set(monthSessions.filter((s) => sessionGroups(s).includes(g)).map((s) => ymd(s.start))).size }));
    const monthName = first.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const selList = sel && byDay[sel] ? byDay[sel] : null;
    const isCurrent = y === new Date().getFullYear() && m === new Date().getMonth();
    return `<div class="cal">
        <div class="cal-head"><button class="cal-nav" data-a="cal-prev" aria-label="Previous month">‹</button><b>${esc(monthName)}</b>
        <button class="cal-nav" data-a="cal-next" aria-label="Next month" ${isCurrent ? "disabled" : ""}>›</button></div>
        <div class="cal-grid">${weekdays.map((w) => `<span class="cal-wd">${esc(w)}</span>`).join("")}${cells}</div>
      </div>
      <p class="small month-sum">${monthSessions.length ? `${esc(monthName.split(" ")[0])}: ${plural(monthSessions.length, "workout")} on ${plural(trainedDays, "day")}, ${plural(mv.n, "set")}${mv.v ? `, ${fmtNum(mv.v)} ${UNIT} lifted` : ""}.` : "No workouts this month yet."}</p>
      ${monthSessions.length ? `<div class="legend">${groupDays.map(({ g, n }) => `<span class="lg${n ? "" : " zero"}"><i class="dot pl-${g.plate}"></i>${g.label} <b>${n}</b></span>`).join("")}</div>
      <p class="muted small">Dots show the muscle groups trained that day; numbers count training days this month.</p>` : ""}
      ${selList ? selList.map((s2) => sessCard(s2, true)).join("") : monthSessions.length ? `<p class="empty-line">Tap a day with dots to see the workout.</p>` : ""}`;
  }

  function renderHistory() {
    const ss = sessionsDesc();
    const head = `<header class="bar"><h1 class="title">History</h1>${ss.length ? nextButton() : ""}</header>`;
    if (!ss.length) return head + `<div class="empty"><p>Finished workouts show up here, with every set you logged.</p></div>`;
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const week = ss.filter((s) => new Date(s.start) >= monday);
    const wv = volume(week.flatMap((s) => s.entries));
    const summary = week.length
      ? `This week: ${plural(week.length, "workout")}, ${plural(wv.n, "set")}${wv.v ? `, ${fmtNum(wv.v)} ${UNIT} lifted` : ""}.`
      : "No workouts yet this week.";
    const seg = `<div class="seg seg2"><button data-a="hist-view" data-v="calendar" aria-pressed="${S.histView === "calendar"}">Calendar</button>
      <button data-a="hist-view" data-v="list" aria-pressed="${S.histView === "list"}">List</button></div>`;
    return head + `<p class="lead">${esc(summary)}</p>` + seg + (S.histView === "calendar" ? renderCalendar(ss) : ss.map((s) => sessCard(s)).join("")) +
      `<button class="link" data-a="export">Export CSV</button>`;
  }

  function weekStart(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  function renderProgress() {
    const asc = [...S.history.sessions].sort((a, b) => a.start.localeCompare(b.start));
    const head = `<header class="bar"><h1 class="title">Progress</h1>${asc.length ? nextButton() : ""}</header>`;
    if (!asc.length) return head + nextCard(false) + `<div class="empty"><p>Log a few workouts and your trends show up here: weekly volume by muscle group, balance, and your best lifts.</p></div>`;
    // weekly sets stacked by muscle group, last 12 weeks
    const thisWeek = weekStart(new Date());
    const weeks = Array.from({ length: 12 }, (_, i) => {
      const start = new Date(thisWeek);
      start.setDate(start.getDate() - 7 * (11 - i));
      return { start, sets: Object.fromEntries(GROUPS.map((g) => [g.key, 0])), total: 0, n: 0 };
    });
    asc.forEach((s) => {
      const w = weeks.find((x) => { const end = new Date(x.start); end.setDate(end.getDate() + 7); return new Date(s.start) >= x.start && new Date(s.start) < end; });
      if (!w) return;
      w.n++;
      s.entries.forEach((en) => { const g = groupOf(en.id); if (g) { w.sets[g.key] += en.sets.length; w.total += en.sets.length; } });
    });
    const W = 336, H = 150, padL = 22, padB = 18, bw = (W - padL) / 12;
    const max = Math.max(10, ...weeks.map((w) => w.total));
    const yS = (v) => ((H - padB - 6) * v) / max;
    const ticks = [0, Math.round(max / 2), max];
    const bars = weeks.map((w, i) => {
      let y = H - padB;
      const x = padL + i * bw + bw * 0.16;
      const segs = GROUPS.map((g) => {
        const h = yS(w.sets[g.key]);
        if (!h) return "";
        y -= h;
        return `<rect class="f-${g.plate}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${h.toFixed(1)}"><title>${g.label}: ${w.sets[g.key]} sets</title></rect>`;
      }).join("");
      const label = i % 3 === 0 || i === 11 ? `<text class="ax" x="${(x + bw * 0.34).toFixed(1)}" y="${H - 4}" text-anchor="middle">${i === 11 ? "Now" : w.start.toLocaleDateString(undefined, { day: "numeric", month: "numeric" })}</text>` : "";
      return segs + label;
    }).join("");
    const grid = ticks.map((t) => `<line class="gl" x1="${padL}" x2="${W}" y1="${(H - padB - yS(t)).toFixed(1)}" y2="${(H - padB - yS(t)).toFixed(1)}"/><text class="ax" x="${padL - 4}" y="${(H - padB - yS(t) + 3).toFixed(1)}" text-anchor="end">${t}</text>`).join("");
    // streak of weeks with at least one workout
    let streak = 0;
    for (let i = 11; i >= 0; i--) { if (weeks[i].n) streak++; else if (i === 11) continue; else break; }
    // balance, last 4 weeks
    const stats = groupStats(28);
    const maxSets = Math.max(1, ...stats.map((x) => x.sets_last_28_days));
    const balance = stats.map((x) => {
      const g = GROUPS.find((y) => y.key === x.group);
      const d = x.days_since_trained;
      return `<div class="bal"><span class="bal-name"><i class="dot pl-${g.plate}"></i>${g.label}</span>
        <span class="bal-bar"><i class="pl-${g.plate}" style="width:${Math.round((x.sets_last_28_days / maxSets) * 100)}%"></i></span>
        <span class="bal-n">${x.sets_last_28_days}</span>
        <span class="bal-d muted small">${d == null ? "not yet" : d === 0 ? "today" : d === 1 ? "1 day" : `${d} days`}</span></div>`;
    }).join("");
    // best lifts
    const lifts = {};
    asc.forEach((s) => s.entries.forEach((en) => {
      if (!en.sets.length) return;
      const best = Math.max(...en.sets.map(e1rm));
      (lifts[en.id] = lifts[en.id] || { id: en.id, name: en.name, pts: [], weighted: false }).pts.push({ d: s.start, v: best });
      if (en.sets.some((x) => x.w)) lifts[en.id].weighted = true;
    }));
    const top = Object.values(lifts).filter((l) => l.pts.length >= 2).sort((a, b) => b.pts.length - a.pts.length || a.name.localeCompare(b.name)).slice(0, 6);
    const spark = (pts) => {
      const vs = pts.map((p) => p.v), lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1;
      const xy = pts.map((p, i) => `${(2 + (i * 86) / (pts.length - 1)).toFixed(1)},${(26 - ((p.v - lo) * 22) / sp).toFixed(1)}`).join(" ");
      return `<svg class="mini" viewBox="0 0 90 30" aria-hidden="true"><polyline points="${xy}"/></svg>`;
    };
    const liftRows = top.map((l) => {
      const a = l.pts[0].v, b = l.pts[l.pts.length - 1].v, diff = b - a;
      const now = l.weighted ? `${fmtNum(Math.round(b * 10) / 10)} ${UNIT} est. max` : `${Math.round(b)} reps best set`;
      const delta = Math.abs(diff) < 0.05 ? "no change yet" : `${diff > 0 ? "+" : "−"}${l.weighted ? `${fmtNum(Math.round(Math.abs(diff) * 10) / 10)} ${UNIT}` : `${Math.round(Math.abs(diff))} reps`} since ${new Date(l.pts[0].d).toLocaleDateString(undefined, { day: "numeric", month: "short" })}`;
      return `<button class="lift" data-a="open" data-v="${esc(l.id)}"><span><b>${esc(l.name)}</b><span class="muted small">${now}, <span class="${diff > 0.05 ? "up" : diff < -0.05 ? "down" : ""}">${delta}</span></span></span>${spark(l.pts)}</button>`;
    }).join("");
    const month = asc.filter((s) => { const d = new Date(s.start), n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); });
    const mv = volume(month.flatMap((s) => s.entries));
    const due = [...stats].sort((a, b) => (b.days_since_trained ?? 99) - (a.days_since_trained ?? 99))[0];
    const dueG = GROUPS.find((g) => g.key === due.group);
    return head + nextCard(false) + `<p class="lead">This month: ${plural(month.length, "workout")}, ${plural(mv.n, "set")}${mv.v ? `, ${fmtNum(mv.v)} ${UNIT} lifted` : ""}.
        ${streak ? `${streak >= 2 ? `<b>${streak} weeks in a row</b> with at least one workout.` : "Trained this week."}` : ""}</p>
      <h2>Sets per week</h2>
      <svg class="weeks" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sets per week for the last 12 weeks, stacked by muscle group">${grid}${bars}</svg>
      <div class="legend">${GROUPS.map((g) => `<span class="lg"><i class="dot pl-${g.plate}"></i>${g.label}</span>`).join("")}</div>
      <h2>Muscle balance, last 4 weeks</h2>
      <p class="muted small">Working sets per muscle group, and days since you last trained it. Most due: <b>${dueG.label}</b>.</p>
      <div class="balance">${balance}</div>
      ${top.length ? `<h2>Your lifts</h2><p class="muted small">Best set per workout as an estimated one-rep max (reps for bodyweight moves). Tap one for details.</p><div class="lifts">${liftRows}</div>` : ""}`;
  }

  // ------------------------------------------------ next workout + last-workout pill
  function nextSuggestion() {
    // The goal picks the muscle groups; the AI coach's idea from the last review rides along when it agrees.
    const ins = muscleInsights();
    const latest = sessionsDesc()[0];
    const ai = latest && latest.ai && latest.ai.next;
    const idea = ai && ai.groups && ai.groups.some((k) => ins.next.includes(k)) ? ai.idea || "" : "";
    return { groups: ins.next, intensity: ins.goal.intensity, why: `your ${ins.goal.label.toLowerCase()} goal`, idea };
  }
  function usualMinutes() {
    const ds = sessionsDesc().slice(0, 6).filter((s) => s.end).map((s) => minutesBetween(s.start, s.end)).sort((a, b) => a - b);
    if (!ds.length) return S.builder.minutes;
    const med = ds[Math.floor(ds.length / 2)];
    return [20, 30, 45, 60].reduce((best, m) => (Math.abs(m - med) < Math.abs(best - med) ? m : best), 45);
  }
  function buildNextNow(fromGoal) {
    const n = fromGoal ? { groups: muscleInsights().next, intensity: goalOf(S.goal).intensity, why: `your ${goalOf(S.goal).label.toLowerCase()} goal`, idea: "" } : nextSuggestion();
    const eqs = libEquipment();
    S.builder = {
      groups: n.groups.filter((k) => GROUP_KEYS.includes(k)),
      equipment: S.builder.equipment.filter((q) => eqs.includes(q)).length ? S.builder.equipment.filter((q) => eqs.includes(q)) : eqs,
      minutes: usualMinutes(), intensity: n.intensity || "moderate",
      note: n.idea ? `My coach suggested: ${n.idea}`.slice(0, 300) : "",
      why: n.why,
    };
    S.tab = "train";
    S.detailId = null;
    if (!S.ai.hasKey) {
      S.trainView = "ai";
      render();
      return toast("Add a Claude or OpenAI key in AI settings to build workouts instantly.", true);
    }
    S.plan = null;
    S.trainView = "plan";
    buildPlan();
  }
  function nextButton() {
    const n = nextSuggestion();
    const labels = n.groups.map((k) => GROUPS.find((g) => g.key === k).label).join(" + ");
    return `<button class="hbtn" data-a="build-next-h" aria-label="Build next workout: ${esc(labels)}, based on ${esc(n.why)}">✨ Build next</button>`;
  }
  function relDay(iso) {
    const a = new Date(iso); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    const d = Math.round((b - a) / 864e5);
    if (d === 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d < 7) return a.toLocaleDateString(undefined, { weekday: "short" });
    return a.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }
  function updateLast() {
    const el = $("#last");
    const s = S.consent ? sessionsDesc()[0] : null;
    if (!s) { el.hidden = true; return; }
    const gs = sessionGroups(s);
    const mins = s.end ? minutesBetween(s.start, s.end) : null;
    el.innerHTML = `<span class="last-1"><span class="last-k">Last</span>${esc(relDay(s.start))}${mins ? `, ${mins} min` : ""}</span>
      <span class="last-2"><span class="dots">${dotsFor(gs)}</span>${gs.length ? `${plural(gs.length, "group")}: ${esc(gs.map((g) => g.label).join(", "))}` : plural(s.entries.length, "exercise")}</span>`;
    el.setAttribute("aria-label", `Last workout ${relDay(s.start)}: ${gs.map((g) => g.label).join(", ")}${mins ? `, ${mins} minutes` : ""}. Opens it in History.`);
    el.dataset.v = s.start;
    el.hidden = false;
  }
  function layoutBand() {
    // Scriptable draws its Close/share bar over the top of the page, under the status bar.
    // When that bar is there (tall inset), the pill sits in the middle of its row, between
    // Close and share. Otherwise a slim row is added below the status bar for it.
    const probe = $("#sat");
    const inset = probe ? probe.offsetHeight : 0;
    const root = document.documentElement.style;
    if (inset >= 80) {
      root.setProperty("--band", `${inset}px`);
      root.setProperty("--pill-top", `${inset - 22 - 17}px`);
      root.setProperty("--pill-max", "min(62vw, calc(100vw - 150px))");
    } else {
      root.setProperty("--band", `${inset + 44}px`);
      root.setProperty("--pill-top", `${inset + 5}px`);
      root.setProperty("--pill-max", "calc(100vw - 24px)");
    }
  }

  // ------------------------------------------------ update sheet
  function showUpdateSheet() {
    const u = S.update;
    if (!u || !S.consent || $("#upd")) return;
    const ov = document.createElement("div");
    ov.id = "upd";
    const cards = (u.highlights || []).slice(0, 3).map((h) => `<div class="updi"><span class="updic">${esc(h.icon || "✨")}</span>
      <div><b>${esc(h.title)}</b><span>${esc(h.text || "")}</span></div></div>`).join("");
    const more = u.skipped > 1 ? ` (and ${u.skipped - 1} more update${u.skipped > 2 ? "s" : ""})` : "";
    ov.innerHTML = `<div class="updp" role="dialog" aria-modal="true" aria-label="Update available">
      <div class="updtag">New version ${esc(u.latest)}</div>
      <h2 class="updt">${esc(u.title || "An update is ready")}</h2>
      <div class="upds">You have ${esc(u.current)}${esc(more)}. Here’s what you get:</div>
      <div class="updl">${cards}</div>
      <div class="updmsg" aria-live="polite"></div>
      <button class="updgo" data-a="upd-now">Update now</button>
      <button class="updlater" data-a="upd-later">Later, remind me in 2 days</button></div>`;
    document.body.appendChild(ov);
    ov.addEventListener("click", (e) => { if (e.target === ov) updLater(); }); // outside = Later
  }
  function updLater() {
    const ov = $("#upd");
    if (!ov) return;
    ov.remove();
    S.update = null;
    send("update-later", {});
  }
  function updNow(btn) {
    const ov = $("#upd");
    const msg = ov.querySelector(".updmsg");
    const later = ov.querySelector(".updlater");
    btn.disabled = true;
    btn.textContent = "Updating…";
    later.hidden = true;
    msg.textContent = "";
    send("update-now", {});
  }

  // ------------------------------------------------ Strava post
  const STRAVA_MODES = [
    { key: "serious", label: "Serious" },
    { key: "funny", label: "Funny" },
    { key: "neutral", label: "Neutral" },
  ];
  const STRAVA_TONE = {
    serious: "Tone: serious and focused, like an athlete's training log. Lead with the main lifts and any progress. Calm and confident, no jokes.",
    funny: "Tone: funny and self-ironic, like a teammate teasing with affection: home-gym life, the bench as a loyal friend, early alarms if early_start is true, and the app name Go2FGym, short for 'go to the f***ing gym' (always write it as Go2FGym). Build one clever joke on a real detail and still mention the key work.",
    neutral: "Tone: neutral and informative. A plain summary of the focus, duration, main lifts and any progress.",
  };
  const STRAVA_SCHEMA = {
    type: "object", additionalProperties: false, required: ["title", "description"],
    properties: { title: { type: "string" }, description: { type: "string" } },
  };
  function liftLine(en) {
    const same = en.sets.every((x) => x.w === en.sets[0].w && x.r === en.sets[0].r);
    if (same) return `${en.name}: ${en.sets.length}×${en.sets[0].r}${en.sets[0].w ? ` @ ${fmtNum(en.sets[0].w)} ${UNIT}` : ""}`;
    return `${en.name}: ${en.sets.map((x) => (x.w ? `${fmtNum(x.w)}×${x.r}` : `${x.r}`)).join(", ")}${en.sets.some((x) => x.w) ? ` ${UNIT}` : ""}`;
  }
  function personalBests(s) {
    return s.entries.filter((en) => en.sets.length).map((en) => {
      const prior = S.history.sessions.filter((x) => x.start < s.start).flatMap((x) => x.entries.filter((e) => e.id === en.id)).flatMap((e) => e.sets);
      if (!prior.length) return null;
      const now = Math.max(...en.sets.map(e1rm)), before = Math.max(...prior.map(e1rm));
      return now > before + 0.05 ? en.name : null;
    }).filter(Boolean);
  }
  function stravaTemplate(s) {
    const groups = sessionGroups(s).map((g) => g.label);
    const v = volume(s.entries);
    const pbs = personalBests(s);
    const title = `${groups.length ? groups.join(" + ") : "Strength"} at home`;
    const lines = [
      `${s.end ? `${minutesBetween(s.start, s.end)} min home strength session, ` : "Home strength session, "}${plural(v.n, "set")}${v.v ? `, ${fmtNum(v.v)} ${UNIT} lifted` : ""}.`,
      ...[...s.entries].sort((a, b) => b.sets.length - a.sets.length).slice(0, 4).map(liftLine),
    ];
    if (pbs.length) lines.push(`New best: ${pbs.join(", ")}.`);
    return { title, description: lines.join("\n"), basic: true };
  }
  async function stravaPost(id, mode) {
    const s = S.history.sessions.find((x) => x.id === id);
    if (!s || S.aiBusy) return;
    if (!S.ai.hasKey) return toast("Add a Claude or OpenAI key in AI settings first.", true);
    const start = new Date(s.start);
    const v = volume(s.entries);
    const input = {
      mode,
      workout: {
        date: isoDay(s.start), weekday: start.toLocaleDateString("en", { weekday: "long" }),
        start_time: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        early_start: start.getHours() < 8, duration_minutes: s.end ? minutesBetween(s.start, s.end) : null,
        title: s.title || null, muscle_groups: sessionGroups(s).map((g) => g.label),
        total_sets: v.n, total_kg_lifted: Math.round(v.v),
        exercises: s.entries.map((en) => ({ lifts: liftLine(en), previous: previousFor(en.id, s.start) })),
        personal_bests_today: personalBests(s),
      },
    };
    const instructions = [
      "You write the title and description for a Strava activity: a home strength workout. Write in Simplified Chinese.",
      "Use only the facts given. Never invent numbers, exercises, places or people.",
      "Title: at most 8 words, at most one emoji.",
      "Description: 2 to 5 short lines separated by newlines. You may list 2 to 4 key lifts like 'Dumbbell Bench Press: 3×10 @ 22 kg'. Mention personal bests if there are any. At most 500 characters. No hashtags.",
      "Never mock body, weight, age or looks.",
      STRAVA_TONE[mode],
    ].join(" ");
    S.aiBusy = `st:${id}`;
    render();
    const res = await aiCall("strava_post", instructions, input, STRAVA_SCHEMA);
    S.aiBusy = null;
    const s2 = S.history.sessions.find((x) => x.id === id);
    if (res && res.title && s2) {
      const s = s2;
      s.strava = Object.assign({}, s.strava, { [mode]: { title: String(res.title).slice(0, 120), description: String(res.description || "").slice(0, 700), by: res._by || "" } });
      S.stravaMode[id] = mode;
      send("save", { session: s });
    }
    render();
  }
  function renderStrava(s) {
    // Without a key only the Neutral template is offered: AI tones are hidden, not disabled.
    const mode = S.ai.hasKey ? S.stravaMode[s.id] || S.ai.stravaMode : "neutral";
    const busy = S.aiBusy === `st:${s.id}`;
    let post = s.strava && s.strava[mode];
    if (!post && !S.ai.hasKey && mode === "neutral") post = stravaTemplate(s);
    const modes = S.ai.hasKey ? STRAVA_MODES : STRAVA_MODES.filter((x) => x.key === "neutral");
    const seg = `<div class="seg">${modes.map((x) => `<button data-a="st-mode" data-v="${esc(s.id)}|${x.key}" aria-pressed="${mode === x.key}" ${S.aiBusy ? "disabled" : ""}>${x.label}</button>`).join("")}</div>`;
    let body;
    if (busy) body = `<p class="busy small">Writing a ${mode} title and description…</p>`;
    else if (post)
      body = `${post.basic ? `<span class="badge-ex">Template — no AI</span>` : `<span class="badge-ai">${esc(post.by ? `✦ AI-written by ${post.by}` : "✦ AI-written")}</span>`}<div class="st-post"><p class="st-title">${esc(post.title)}</p><p class="st-desc">${esc(post.description)}</p></div>
        <div class="st-actions"><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|title">Copy title</button><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|description">Copy description</button><button class="chip" data-a="st-copy" data-v="${esc(s.id)}|both">Copy both</button></div>
        ${post.basic ? `<p class="muted small">Add a Claude or OpenAI key in AI settings (Train tab, bottom) for AI-written posts in any tone.</p>` : `<button class="link small" data-a="st-gen" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>Write another ${mode} version</button>`}`;
    else body = `<button class="ai-btn" data-a="st-gen" data-v="${esc(s.id)}" ${S.aiBusy ? "disabled" : ""}>✨ Write a ${mode} Strava post</button>`;
    return `<div class="strava"><p class="kicker st-k">Strava post</p>${seg}${body}</div>`;
  }

  function renderTabs() {
    const n = S.session ? S.session.entries.length : 0;
    $tabs.innerHTML = TABS.map((t) => `<button data-a="tab" data-v="${t.key}"${S.tab === t.key ? ' aria-current="page"' : ""}>
      ${ICON[t.key]}<span>${t.label}${t.key === "workout" && n ? ` (${n})` : ""}</span></button>`).join("");
  }

  // ------------------------------------------------ render
  const viewKey = () => (!S.consent ? "consent" : S.showDisclaimer ? "disclaimer" : S.detailId ? `detail:${S.detailId}` : S.tab === "train" ? `train:${S.trainView}` : S.tab);
  let currentKey = null;
  function render() {
    const key = viewKey();
    const same = currentKey === key;
    const y = window.scrollY;
    if (currentKey && !same) S.scroll[currentKey] = y;
    // Switching exercises inside the gallery keeps the filmstrip itself (no redraw, no flicker) and the page position.
    const keepStrip = S.detailId && currentKey && currentKey.startsWith("detail:") && key.startsWith("detail:") ? $("#gal-strip") : null;
    const gk = keepStrip ? { keep: keepStrip, left: keepStrip.scrollLeft, switched: !same } : null;
    $app.innerHTML = !S.consent || S.showDisclaimer ? renderDisclaimer()
      : S.detailId ? renderDetail()
      : S.tab === "train" ? (!S.lib.length ? renderHome() : S.trainView === "list" ? renderList() : S.trainView === "ai" ? renderBuilder() : S.trainView === "plan" ? renderPlan() : renderHome())
      : S.tab === "workout" ? renderWorkout() : S.tab === "progress" ? renderProgress() : renderHistory();
    if (S.consent) renderTabs();
    else $tabs.innerHTML = "";
    updateLast();
    if ($("#show")) updateShow();
    window.scrollTo(0, same || (gk && gk.switched) ? y : key.startsWith("detail:") ? 0 : S.scroll[key] || 0);
    currentKey = key;
    if (S.detailId) { want(S.detailId); galleryAfterRender(gk); }
    else if (S.tab === "train" && (S.trainView === "list" || S.trainView === "plan")) observeThumbs();
  }

  function tick() {
    const el = $("#rest");
    const now = Date.now();
    if (S.rest.end) {
      const left = Math.ceil((S.rest.end - now) / 1000);
      el.hidden = false;
      if (left > 0) {
        el.classList.remove("go");
        el.querySelector(".rest-time").textContent = mmss(left);
        el.style.setProperty("--p", String(1 - left / (S.rest.total || 1)));
      } else {
        if (!S.rest.beeped) {
          S.rest.beeped = true;
          beep();
          releaseAudio(1500);
          if (restSound) { restSound = false; audioOffSoon(2000); }   // after the beep, other music can play again
          el.classList.add("go");
          el.querySelector(".rest-time").textContent = "Go";
          document.body.classList.remove("restgo"); void document.body.offsetWidth; document.body.classList.add("restgo");
          setTimeout(() => document.body.classList.remove("restgo"), 1800);
          el.style.setProperty("--p", "1");
        }
        if (now - S.rest.end > 4000) S.rest.end = 0;
      }
    } else {
      el.hidden = true;
      releaseAudio(300);
      if (restSound) { restSound = false; audioOff(); }   // skipped, finished or discarded before the beep
    }
    const e2 = $("#elapsed");
    if (e2 && S.session) e2.textContent = elapsed(S.session.start);
    const wc = $("#wclock");
    if (wc && S.session) wc.textContent = clock(S.session.start);
    const shc = $("#sh-clock");
    if (shc && S.session) shc.textContent = clock(S.session.start);
    const shr = $("#sh-rest");
    if (shr) { const left = S.rest.end ? Math.ceil((S.rest.end - Date.now()) / 1000) : 0; shr.textContent = left > 0 ? `Rest ${mmss(left)}` : ""; }
    showRest();
  }

  // ------------------------------------------------ interactions
  let armT = null;
  function arm(key, fn) {
    clearTimeout(armT);
    if (S.armed === key) { S.armed = null; fn(); return; }
    S.armed = key;
    render();
    armT = setTimeout(() => { if (S.armed === key) { S.armed = null; render(); } }, 3000);
  }
  const ij = (v) => v.split(":").map(Number);

  const A = {
    builder: () => openBuilder(),
    "b-chip": (v) => {
      const b = S.builder;
      if (v === "auto") b.groups = [];
      else if (v.startsWith("g:")) { const k = v.slice(2); b.groups = b.groups.includes(k) ? b.groups.filter((x) => x !== k) : b.groups.concat(k); }
      else if (v.startsWith("e:")) { const q = v.slice(2); b.equipment = b.equipment.includes(q) ? b.equipment.filter((x) => x !== q) : b.equipment.concat(q); }
      render();
    },
    "b-min": (v) => { S.builder.minutes = +v; render(); },
    "b-int": (v) => { S.builder.intensity = v; render(); },
    "b-edit": () => { S.trainView = "ai"; render(); },
    build: () => buildPlan(),
    "plan-start": () => (S.session && S.session.entries.length ? arm("plan-start", startPlan) : startPlan()),
    analyze: (v) => analyze(v),
    reanalyze: (v) => { const s = S.history.sessions.find((x) => x.id === v); if (s && !S.aiBusy) { delete s.ai; analyze(v); } },
    goal: (v) => { if (!GOALS.some((g) => g.key === v)) return; S.goal = v; send("set", { k: "goal", v }); render(); },
    "build-goal": () => buildNextNow(true),
    "pick-goal": () => { S.groups = new Set(muscleInsights().next); S.muscle = "all"; S.detailId = null; S.tab = "train"; S.trainView = "list"; render(); },
    "build-next": (v) => {
      const s = S.history.sessions.find((x) => x.id === v);
      const f = s && s.ai && s.ai.focus_next.find((x) => s.ai.next.groups.includes(x.group));
      if (f) S.builder.intensity = f.intensity === "light" ? "easy" : f.intensity;
      openBuilder(s && s.ai ? s.ai.next.groups : []);
    },
    aisettings: () => window.__aiOpen(),
    settings: () => openSettings(),
    "usage-yes": () => { send("usage-consent", { on: "1" }); S.usageAsk = false; render(); HG.toast("Thank you! Change it any time in Settings."); },
    "usage-no": () => { send("usage-consent", { on: "0" }); S.usageAsk = false; render(); HG.toast("No problem. Nothing is shared."); },
    "upd-now": (v, t) => updNow(t),
    "upd-later": () => updLater(),
    "upd-close": () => { const uo = $("#upd"); if (uo) uo.remove(); },
    accept: () => {
      S.consent = true;
      S.acceptedAt = new Date().toISOString();
      send("accept", { version: CFG.disclaimerVersion });
      render();
      showUpdateSheet();
    },
    disclaimer: () => { S.showDisclaimer = true; render(); },
    "close-disclaimer": () => { S.showDisclaimer = false; render(); },
    tab: (v) => { S.showDisclaimer = false; S.detailId = null; S.tab = v; S.armed = null; render(); },
    plate: (v) => { S.groups.has(v) ? S.groups.delete(v) : S.groups.add(v); S.muscle = "all"; render(); },
    "plates-clear": () => { S.groups.clear(); S.muscle = "all"; render(); },
    browse: () => { if (S.groups.size) { S.trainView = "list"; S.q = ""; render(); } },
    home: () => { S.trainView = "home"; render(); },
    filter: (v) => { const i = v.indexOf("|"); S[v.slice(0, i)] = v.slice(i + 1); render(); },
    open: (v) => { S.detailList = galleryIds(v); S.detailId = v; render(); },
    gal: (v) => galleryGo(v),
    "gal-step": (v) => { const g = galleryState(); if (g.ids.length > 1) galleryGo(g.ids[(g.i + Number(v) + g.ids.length) % g.ids.length]); },
    preview: (v) => openPreview(v),
    "pv-close": () => closePreview(),
    "pv-open": (v) => { closePreview(); S.detailList = galleryIds(v); S.detailId = v; render(); },
    "add-ex": () => addExercises(),
    "go-muscles": () => { S.tab = "train"; S.detailId = null; S.trainView = "home"; render(); },
    "plan-start-add": () => {
      const go = () => { startPlan(); addExercises(); };
      return S.session && S.session.entries.length ? arm("plan-start-add", go) : go();
    },
    "close-detail": () => { S.detailId = null; S.detailList = null; render(); },
    add: (v) => {
      if (inSession(v)) {
        const s = S.session;
        const i = s.entries.findIndex((x) => x.id === v);
        if (s.entries[i].sets.some((x) => x.done)) return toast("Already has logged sets. Remove it from the Workout tab.");
        s.entries.splice(i, 1);
        saveDraft();
        toast("Removed from workout");
      } else {
        addToSession(v);
        toast("Added to workout");
      }
      render();
    },
    "add-set": (v) => {
      const en = S.session.entries[+v];
      const prev = en.sets[en.sets.length - 1];
      en.sets.push({ w: prev ? prev.w : null, r: prev ? prev.r : null, done: false });
      saveDraft();
      render();
    },
    "rm-set": (v) => {
      const [ei, si] = ij(v);
      const en = S.session.entries[ei];
      en.sets.splice(si, 1);
      if (!en.sets.length) en.sets.push({ w: null, r: null, done: false });
      saveDraft();
      render();
    },
    "show-open": () => openShow(),
    "show-close": () => closeShow(),
    "show-ai": () => { capAiAt = 0; aiCaption("tap"); },
    "show-log": () => {
      const tg = showTarget();
      if (!tg) return;
      const set = tg.en.sets[tg.si];
      if (!set.done && !(set.r > 0)) return;
      A.done(`${tg.ei}:${tg.si}`);   // logging moves the current set on; undoing stays on it
      updateShow();
    },
    "show-pv": (v) => openPreview(v),   // the same 10-second preview as on the workout screen, over the show
    "show-pane": () => { S.showPane = S.showPane === "plan" ? "lift" : "plan"; updateShow(); },
    "show-pick": (v) => {
      const [ei, si] = v.split(":").map(Number);
      const en = S.session.entries[ei];
      if (!en) return;
      const s2 = si >= 0 ? si : Math.max(0, en.sets.findIndex((x) => !x.done));
      setCur(ei, s2 < 0 ? en.sets.length - 1 : s2);
      if (en.completed) { en.completed = false; en.active = true; delete en.doneAt; }
      S.focusId = en.id;
      showEdited();
    },
    "show-addset": (v) => {
      const en = S.session.entries[+v];
      const prev = en.sets[en.sets.length - 1];
      en.sets.push({ w: prev ? prev.w : null, r: prev ? prev.r : null, done: false });
      if (en.completed) { en.completed = false; en.active = true; delete en.doneAt; }
      setCur(+v, en.sets.length - 1);
      S.focusId = en.id;
      showEdited();
    },
    "show-nav": (v) => {
      const tg = showTarget();
      if (!tg) return;
      const flat = [];
      S.session.entries.forEach((en, ei) => { if (!en.completed || ei === tg.ei) en.sets.forEach((_, si) => flat.push([ei, si])); });
      const i = flat.findIndex(([a, b]) => a === tg.ei && b === tg.si);
      const nx = flat[(i + Number(v) + flat.length) % flat.length];
      if (nx) { setCur(nx[0], nx[1]); saveDraft(); edKey = ""; updateShow(); }
    },
    "show-step": (v) => {
      const tg = showTarget();
      if (!tg) return;
      const [k, d] = v.split(":");
      const set = tg.en.sets[tg.si];
      if (k === "w") set.w = Math.max(0, Math.round(((set.w || 0) + Number(d) * STEP()) * 100) / 100) || null;
      else set.r = Math.max(0, (set.r || 0) + Number(d)) || null;
      showEdited();
    },
    done: (v) => {
      const [ei, si] = ij(v);
      const en = S.session.entries[ei];
      const set = en.sets[si];
      if (!set.done && !(set.r > 0)) return toast("Enter reps first.", true);
      set.done = !set.done;
      if (set.done) {
        set.t = Date.now();
        en.startedAt = en.startedAt || set.t;
        S.focusId = en.id;
        advanceCur(ei);
        startRest(en.rest, en.between ? shortActivity(en.between) : "");
      } else setCur(ei, si);
      saveDraft();
      render();
    },
    "rm-entry": (v) => arm("rm" + v, () => { S.session.entries.splice(+v, 1); saveDraft(); render(); }),
    "up-next": (v) => {
      const ei = +v;
      const en = S.session.entries[ei];
      moveEntry(ei, upNextIndex(ei));
      S.focusId = en.id;
      saveDraft();
      render();
      setTimeout(scrollToFocus, 30);
      toast(`${en.name} is up next`);
    },
    complete: (v) => completeEntry(+v),
    review: (v) => { S.reviewIds.has(v) ? S.reviewIds.delete(v) : S.reviewIds.add(v); render(); },
    reopen: (v) => {
      const en = S.session.entries[+v];
      en.completed = false;
      en.active = true;
      delete en.doneAt;
      S.reviewIds.delete(en.id);
      S.focusId = en.id;
      saveDraft();
      render();
    },
    finish: () => arm("finish", finish),
    discard: () => arm("discard", () => {
      S.session = null;
      clearTimeout(draftT);
      send("draft", { session: null });
      S.rest.end = 0;
      restNotify();
      render();
      toast("Workout discarded");
    }),
    "rest-add": () => {
      const base = Math.max(S.rest.end, Date.now());
      S.rest = { end: base + 30000, total: Math.max(S.rest.total, Math.ceil((base + 30000 - Date.now()) / 1000)), beeped: false, label: S.rest.label || "" };
      restNotify();
      tick();
    },
    "rest-skip": () => { S.rest.end = 0; restNotify(); tick(); },
    sync: () => {
      if (S.sync) return;
      S.sync = { phase: "Starting download", done: 0, total: 0 };
      send("sync", {});
      render();
    },
    sess: (v) => { S.openSession = S.openSession === v ? null : v; render(); },
    "hist-view": (v) => { S.histView = v; render(); },
    "cal-day": (v) => { S.cal.sel = S.cal.sel === v ? null : v; render(); },
    "cal-prev": () => { const d = new Date(S.cal.y, S.cal.m - 1, 1); S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: null }; render(); },
    "cal-next": () => { const d = new Date(S.cal.y, S.cal.m + 1, 1); S.cal = { y: d.getFullYear(), m: d.getMonth(), sel: null }; render(); },
    "build-next-h": () => buildNextNow(),
    last: (v) => { focusDay(v); S.detailId = null; S.showDisclaimer = false; S.tab = "history"; render(); },
    "st-mode": (v) => {
      const [id, mode] = v.split("|");
      S.stravaMode[id] = mode;
      const s = S.history.sessions.find((x) => x.id === id);
      if (s && !(s.strava && s.strava[mode]) && S.ai.hasKey) stravaPost(id, mode);
      else render();
    },
    "st-gen": (v) => stravaPost(v, S.stravaMode[v] || S.ai.stravaMode),
    "st-copy": (v) => {
      const [id, what] = v.split("|");
      const s = S.history.sessions.find((x) => x.id === id);
      if (!s) return;
      const mode = S.stravaMode[id] || S.ai.stravaMode;
      const post = (s.strava && s.strava[mode]) || stravaTemplate(s);
      const text = what === "title" ? post.title : what === "description" ? post.description : `${post.title}\n\n${post.description}`;
      send("copy", { text, label: what === "title" ? "Title" : what === "description" ? "Description" : "Title and description" });
    },
    "del-sess": (v) => arm("del" + v, () => {
      S.history.sessions = S.history.sessions.filter((x) => x.id !== v);
      send("delete", { id: v });
      render();
      toast("Workout deleted");
    }),
    repeat: (v) => {
      if (S.session && S.session.entries.length) return toast("Finish or discard the current workout first.", true);
      const src = S.history.sessions.find((x) => x.id === v);
      if (!src) return;
      S.session = {
        id: uid(), start: new Date().toISOString(), groups: [...(src.groups || [])],
        entries: src.entries.map((en) => ({ id: en.id, name: en.name, sets: en.sets.map((x) => ({ w: x.w, r: x.r, done: false })) })),
      };
      saveDraft();
      S.tab = "workout";
      render();
    },
    export: () => send("export", {}),
    club: () => send("open", { url: CLUB_URL }),
    frame: (v) => {
      const st = $(".stage");
      if (st) st.dataset.frame = v;
      document.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    },
  };

  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-a]");
    if (!t || t.disabled) return;
    const fn = A[t.dataset.a];
    if (fn) { ev.preventDefault(); fn(t.dataset.v, t); }
  });

  document.addEventListener("input", (ev) => {
    const t = ev.target;
    const k = t.dataset && t.dataset.in;
    if (!k) return;
    if (k === "b-note") { S.builder.note = t.value.slice(0, 300); return; }
    if (k === "q") {
      S.q = t.value;
      const r = $("#results");
      if (r) { r.innerHTML = resultsHTML(); observeThumbs(); }
      return;
    }
    const en = S.session && S.session.entries[+t.dataset.ei];
    const set = en && en.sets[+t.dataset.si];
    if (!set) return;
    const n = num(t.value);
    set[k] = k === "r" ? (n == null ? null : Math.round(n)) : n;
    if (!set.done) setCur(+t.dataset.ei, +t.dataset.si);
    if (set.done) updateWStats();
    saveDraft();
  });

  // ------------------------------------------------ bridge for Scriptable
  window.HG = {
    drain() { const o = S.outbox; S.outbox = []; return JSON.stringify(o); },
    onImages(id, arr) { S.pending.delete(id); if (arr && arr.length) { S.imgs[id] = arr; paintImages(id); } },
    onSync(p) {
      S.sync = p;
      const el = $("#sync");
      if (el) el.outerHTML = syncProgress();
      else if (S.tab === "train" && !S.detailId) render();
    },
    onLibrary(lib, meta) {
      setLib(lib);
      S.meta = meta;
      S.sync = null;
      S.imgs = {};
      S.pending.clear();
      render();
      toast(`Library ready: ${lib.length} exercises${meta && meta.failed ? `. ${meta.failed} photos failed, tap Update library to retry.` : ""}`, !!(meta && meta.failed));
    },
    onHistory() {
      // Saves are echoed back; the in-app copy is already the newest, so just refresh the view.
      if (S.tab === "history" && !S.detailId) render();
    },
    onError(msg) { S.sync = null; render(); toast(msg, true); },
    onAI(rid, out) {
      const done = aiWaiting[rid];
      delete aiWaiting[rid];
      out = out || {};
      if (out.needKey) {
        S.ai.hasKey = false;
        toast("Add a Claude or OpenAI key in AI settings to use the AI coach.", true);
      } else if (out.error) toast(`AI coach: ${out.error}`, true);
      if (done) done(out.data ? Object.assign(out.data, { _by: out.by }) : null);
    },
    onSettings(st) {   // fresh Settings state from the Scriptable side
      SET = st;
      CFG.rest = st.cfg.restSeconds;
      CFG.silentBeep = st.settings.silentBeep === true;
      S.ai.stravaMode = st.settings.stravaMode;
      renderCfg();
    },
    onUsageTest(ok, msg) {   // Settings › Privacy › Send test: PostHog's answer
      const um = document.getElementById("usagemsg"), b = document.querySelector('#cfgsheet [data-act="usage-test"]');
      if (um) um.textContent = (ok ? "✓ " : "✗ ") + msg; if (b) b.disabled = false;
    },
    onUpdateCheck(msg, available) {
      const um = document.getElementById("updmsg"), b = document.querySelector('#cfgsheet [data-act="updcheck"]');
      if (um) um.textContent = msg; if (b) b.disabled = false;
      if (available) closeSettings();
    },
    showUpdate(u) {
      if (!u || !u.latest) return;
      S.update = u;
      showUpdateSheet(); // waits for the disclaimer to be accepted on a first launch
    },
    onUpdateDone(ok, res) {
      const ov = $("#upd");
      if (!ov) return;
      const btn = ov.querySelector(".updgo");
      const msg = ov.querySelector(".updmsg");
      const later = ov.querySelector(".updlater");
      if (ok) {
        S.update = null;
        ov.querySelector(".updtag").textContent = `Updated to ${res}`;
        msg.innerHTML = "<b>✓ Done.</b> Close the app and open it again to start using the new version.";
        btn.disabled = false;
        btn.textContent = "Got it";
        btn.dataset.a = "upd-close";
      } else {
        msg.textContent = res || "Update failed";
        btn.disabled = false;
        btn.textContent = "Try again";
        later.hidden = false;
      }
    },
    onStartLog(txt) { startLogText = txt || "Nothing logged yet."; renderCfg(); },
    toast(msg, isError) { toast(msg, isError); },
  };

  setLib(BOOT.lib);
  if (S.session && S.session.entries && S.session.entries.length) {
    S.tab = "workout";
    setTimeout(() => toast("Unfinished workout restored"), 300);
  } else S.session = null;
  render();
  layoutBand();
  window.addEventListener("resize", layoutBand);
  setInterval(tick, 250);
}

// ---------------------------------------------------------------- styles
const CSS = `
#aisheet{--ai-paper:var(--bg);--ai-sheet:var(--surface);--ai-rule:var(--line);--ai-ink:var(--ink);--ai-muted:var(--muted);--ai-signal:var(--accent);--ai-wash:color-mix(in srgb,var(--ai-signal) 14%,transparent);--ai-danger:#d93636;
  position:fixed;inset:0;z-index:60;background:var(--ai-paper);color:var(--ai-ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;font:15px/1.4 -apple-system,system-ui,sans-serif;text-align:left}
#aisheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#aisheet *{box-sizing:border-box}
#aisheet button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation}
#aisheet .sh-head{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;background:var(--ai-paper);border-bottom:1px solid var(--ai-rule)}
#aisheet .sh-head h2{margin:0;font-size:22px;font-weight:700}
#aisheet .sh-body{padding:4px 16px calc(28px + env(safe-area-inset-bottom,0px));max-width:680px;margin:0 auto}
#aisheet .link{color:var(--ai-signal);font-weight:600;font-size:17px;padding:8px 0 8px 12px}
#aisheet .hint{font-size:14px;color:var(--ai-muted);margin:12px 0 0}
#aisheet .muted{color:var(--ai-muted)} #aisheet .small{font-size:13px} #aisheet .pad{padding:4px 0 8px;margin:0}
#aisheet .note{font-size:12.5px;color:var(--ai-muted);margin:6px 0 0}
#aisheet .sec{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--ai-muted);margin:24px 0 8px}
#aisheet .sm{font-size:14px;font-weight:600;padding:8px 12px;border-radius:9px;border:1px solid var(--ai-rule);background:var(--ai-sheet);color:var(--ai-ink)}
#aisheet .sm.primary{background:var(--ai-signal);border-color:var(--ai-signal);color:#fff}
#aisheet .srow{display:flex;align-items:center;gap:12px;background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:12px 14px;margin:8px 0}
#aisheet .grow{flex:1;min-width:0} #aisheet .grow b{display:block;font-weight:600} #aisheet .grow small{display:block;font-size:13px;margin-top:2px}
#aisheet .switch{flex:none;width:51px;height:31px;border-radius:16px;background:var(--ai-rule);position:relative;transition:background .2s}
#aisheet .switch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
#aisheet .switch.on{background:var(--ai-signal)} #aisheet .switch.on::after{transform:translateX(20px)}
#aisheet .aicard,#aisheet .ucard{background:var(--ai-sheet);border:1px solid var(--ai-rule);border-radius:14px;padding:14px;margin:14px 0}
#aisheet .aicard.active{border-color:var(--ai-signal);box-shadow:0 0 0 1px var(--ai-signal)}
#aisheet .aic-h{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:17px}
#aisheet .aic-row{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:14px}
#aisheet .aic-row.lbl,#aisheet .aic-row .lbl{font-weight:600}
#aisheet code{font:13px ui-monospace,Menlo,monospace;background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:6px;padding:2px 6px}
#aisheet .aic-btns{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
#aisheet .sm[disabled]{opacity:.5}
#aisheet .modelsel{display:block;width:100%;margin-top:6px;font:16px -apple-system,system-ui,sans-serif;color:var(--ai-ink);background:var(--ai-paper);border:1px solid var(--ai-rule);border-radius:9px;padding:9px 10px}
#aisheet .danger{color:var(--ai-danger)} #aisheet .danger.armed{background:var(--ai-danger);color:#fff;border-color:var(--ai-danger)}
#aisheet .ustat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}
#aisheet .ustat div{background:var(--ai-paper);border-radius:10px;padding:8px 10px}
#aisheet .ustat b{display:block;font-size:20px;font-weight:700}
#aisheet .ustat small{color:var(--ai-muted);font-size:12px}
#aisheet .ubars{display:flex;align-items:flex-end;gap:3px;height:56px;margin-top:10px}
#aisheet .ubars span{flex:1;background:var(--ai-signal);border-radius:3px 3px 0 0;min-height:2px}
#aisheet .ubars span.zero{background:var(--ai-rule)}
#aisheet .ubars-l{display:flex;justify-content:space-between;font-size:11.5px;color:var(--ai-muted);margin-top:4px}
#aisheet .utab{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}
#aisheet .utab th{text-align:left;font-weight:600;color:var(--ai-muted);padding:4px 4px 4px 0;border-bottom:1px solid var(--ai-rule)}
#aisheet .utab td{padding:6px 4px 6px 0;border-bottom:1px solid var(--ai-rule);word-break:break-word}
#aisheet .utab th:not(:first-child),#aisheet .utab td:not(:first-child){text-align:right;white-space:nowrap}
#aitoast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:61;transform:translate(-50%,20px);opacity:0;visibility:hidden;max-width:90vw;padding:10px 16px;border-radius:18px;background:var(--ink);color:var(--bg);font:14px/1.35 -apple-system,system-ui,sans-serif;text-align:center;pointer-events:none;transition:transform .25s,opacity .25s,visibility 0s linear .25s}
#aitoast.on{transform:translate(-50%,0);opacity:1;visibility:visible;transition:transform .25s,opacity .25s}
.badge-ai{display:inline-block;font-size:12px;font-weight:700;color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,transparent);border-radius:6px;padding:2px 8px}
.badge-ex{display:inline-block;font-size:12px;font-weight:600;color:var(--muted);border:1px dashed var(--muted);border-radius:6px;padding:1px 8px}
.st-post{margin-top:8px}
:root{
  --ts:1; --serif: ui-serif, "New York", Georgia, serif; --sans: -apple-system, system-ui, "Helvetica Neue", sans-serif;
  --condensed:"Avenir Next Condensed","AvenirNextCondensed-Bold","Arial Narrow",system-ui,sans-serif;
  --display:var(--condensed); --body:var(--sans);
  --accent-ink:#FFFFFF;
  --p-red:#C8102E;--p-blue:#1F4E9E;--p-yellow:#F2B705;--p-green:#2E8B3E;--p-white:#F4F4F1;--p-steel:#7B8794;
  --thumb:64px; --expad:10px 12px; --entrypad:12px 14px 4px;
}
html[data-font=serif]{--display:var(--serif)}
${PALETTE_CSS}
:root{--bg:var(--paper);--surface:var(--sheet);--line:var(--rule);--accent:var(--signal)}
body.d-compact{--thumb:48px;--expad:7px 12px}
body.d-tiny{--thumb:0px;--expad:8px 12px}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:var(--bg);color:var(--ink);font:calc(16px * var(--ts))/1.45 var(--body);-webkit-text-size-adjust:100%}
body{padding:var(--band,env(safe-area-inset-top,0px)) 0 calc(150px + env(safe-area-inset-bottom,0px))}
body::before{content:"";position:fixed;inset:0 0 auto;height:var(--band,env(safe-area-inset-top,0px));background:var(--bg);z-index:10}
#sat{position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none}
#last{position:fixed;z-index:12;left:50%;top:var(--pill-top,5px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  height:34px;max-width:var(--pill-max,calc(100vw - 24px));padding:0 12px;border-radius:12px;background:var(--surface);border:1px solid var(--line);
  font:500 calc(11.5px * var(--ts))/1.1 var(--body);color:var(--muted);white-space:nowrap;overflow:hidden}
#last[hidden]{display:none}
#last .last-1,#last .last-2{display:flex;align-items:center;gap:5px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#last .last-1{color:var(--ink);font-weight:600}
#last .last-k{font-weight:800;color:var(--accent);text-transform:uppercase;font-size:calc(9.5px * var(--ts));letter-spacing:.06em}
#last .dots{gap:3px;flex:none}#last .dot{width:7px;height:7px}
.hbtn{flex:none;background:var(--accent);color:var(--accent-ink);font:700 calc(15px * var(--ts))/1 var(--body);padding:9px 14px;border-radius:999px;white-space:nowrap;text-align:center}
.hbtn:disabled{opacity:.4}
.hbtn.armed{background:var(--ink);color:var(--bg)!important;text-decoration:none}
#app{max-width:640px;margin:0 auto;padding:0 16px 32px}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit}
button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
h2{font:700 calc(20px * var(--ts))/1.2 var(--display);margin:22px 0 8px}
p{margin:0 0 10px}
.muted{color:var(--muted)}.small{font-size:calc(14px * var(--ts))}
.hero{font:800 calc(46px * var(--ts))/.95 var(--display);margin:14px 0 8px;letter-spacing:-.01em}
.brand{display:flex;align-items:center;gap:8px;min-height:56px;padding:6px 0 8px;border-bottom:1px solid var(--line)}
.brand-mark svg{display:block;width:30px;height:30px;border-radius:8px;background:#0E1116;box-shadow:inset 0 0 0 1px rgba(246,247,249,.14)}
.brand-name .x{color:var(--brand-f)}
.idleMark{display:block;width:76px;height:76px;margin:0 auto 14px;border-radius:18px;background:#0E1116}
.brand-name{font:800 calc(19px * var(--ts))/1 var(--display);margin-right:auto;letter-spacing:-.01em}
.club{font-size:calc(13px * var(--ts));color:var(--muted);padding:8px 0 8px 8px;min-width:0;text-align:right;line-height:1.2}
.club b{white-space:nowrap}
.club b{color:var(--ink);font-weight:700}
.club span{color:var(--accent);font-weight:700}
.title{font:800 calc(32px * var(--ts))/1.02 var(--display);margin:6px 0 12px;letter-spacing:-.01em}
.lead{color:var(--muted);margin-bottom:16px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;position:sticky;top:var(--band,env(safe-area-inset-top,0px));background:var(--bg);z-index:5}
.bar .title{margin:10px 0}
.back{display:inline-flex;align-items:center;gap:2px;font:600 calc(15px * var(--ts))/1 var(--body);color:var(--ink);background:var(--surface);border:1px solid var(--line);
  padding:8px 13px 8px 10px;border-radius:999px;white-space:nowrap}
.bar .back:first-child{margin-right:auto}
.add-hint{font-size:calc(14px * var(--ts));background:var(--surface);border-left:3px solid var(--accent);border-radius:8px;padding:8px 10px;margin:0 0 10px}
.pv-btn{flex:none;width:34px;height:34px;border-radius:17px;display:grid;place-items:center;border:1px solid var(--line);background:var(--bg);color:var(--ink)}
.pv-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.entry-head{align-items:center}.entry-head .entry-name{flex:1;text-align:left}
.wbar{flex-wrap:wrap;row-gap:6px;padding-bottom:8px;box-shadow:0 1px 0 var(--line)}
.wbar .title{font-size:calc(26px * var(--ts));flex:1;min-width:0}
.wstats{flex-basis:100%;display:grid;grid-template-columns:1.25fr 1.35fr 0.8fr 0.9fr 0.9fr;gap:6px}
.ws{background:var(--surface);border-radius:10px;padding:6px 4px 5px;text-align:center;min-width:0}
.ws b{display:block;font:800 calc(19px * var(--ts))/1.05 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ws span{display:block;font-size:calc(10.5px * var(--ts));color:var(--muted);text-transform:uppercase;letter-spacing:.04em;margin-top:2px;white-space:nowrap}
.ws-time b{color:var(--accent)}
.mbar{grid-column:1/-1;display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;column-gap:8px;row-gap:3px;width:100%;padding:6px 10px;border-radius:12px;background:var(--surface);text-align:left}
.mb-e{font-size:20px;line-height:1}
.mb-track{height:10px;border-radius:5px;background:var(--bg);overflow:hidden;box-shadow:inset 0 0 0 1px var(--line)}
.mb-track i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 60%,#ffcc00));transition:width .8s cubic-bezier(.2,.8,.2,1)}
.mb-x svg{width:18px;height:18px;fill:none;stroke:var(--muted);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block}
.mb-t{grid-column:1/-1;font-size:calc(12.5px * var(--ts));color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.show-open{overflow:hidden}
#show{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:8px;padding:calc(var(--band,44px) + 6px) 18px calc(18px + env(safe-area-inset-bottom,0px));
  background:radial-gradient(120% 70% at 50% 0%,#3a0d14 0%,#121417 55%,#0b0c0e 100%);color:#fff;overflow:hidden}
.sh-top{display:flex;align-items:center;justify-content:space-between}
.sh-x{width:40px;height:40px;border-radius:20px;background:rgba(255,255,255,.12);display:grid;place-items:center}
.sh-x svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sh-live{display:flex;align-items:center;gap:6px;font:800 13px/1 var(--body);letter-spacing:.12em;color:#ff5a6e}
.sh-live i{width:9px;height:9px;border-radius:5px;background:#ff2d48;animation:shblink 1.2s steps(2) infinite}
@keyframes shblink{50%{opacity:.2}}
.sh-clock{font:800 26px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-stage{position:relative;flex:1;min-height:150px;border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.09));overflow:hidden}
.sh-scale{position:absolute;left:10px;top:12%;bottom:16%;display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:rgba(255,255,255,.35);border-left:2px dashed rgba(255,255,255,.15);padding-left:6px}
.sh-target{position:absolute;left:50%;bottom:calc(16% + var(--p,0) * 52%);transform:translateX(-50%);transition:bottom 1.2s cubic-bezier(.2,.9,.2,1.1);text-align:center}
.sh-target span{display:block;font-size:min(30vw,130px);line-height:1;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55));animation:shbob 2.4s ease-in-out infinite}
@keyframes shbob{50%{transform:translateY(-6px) rotate(-2deg)}}
.sh-shadow{display:block;margin:6px auto 0;width:60%;height:10px;border-radius:50%;background:rgba(0,0,0,.45);filter:blur(4px)}
.sh-lifter{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);font-size:44px}
.sh-lift.won .sh-target{animation:shfly 1.1s ease-in forwards}
@keyframes shfly{0%{transform:translateX(-50%) scale(1)}40%{transform:translateX(-50%) scale(1.25)}100%{transform:translate(-50%,-160%) scale(.6);opacity:0}}
.sh-burst{position:absolute;inset:0;pointer-events:none}
.sh-burst span{position:absolute;top:-10%;font-size:28px;animation:shfall 2.6s ease-in forwards}
@keyframes shfall{to{transform:translateY(120vh) rotate(var(--r));opacity:.2}}
.sh-win{position:absolute;left:50%;top:18%;transform:translateX(-50%);white-space:nowrap;padding:10px 16px;border-radius:14px;background:#ffcc00;color:#14181c;font:800 22px/1 var(--display);box-shadow:0 10px 30px rgba(0,0,0,.4);animation:shpop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes shpop{from{transform:translateX(-50%) scale(.3)}}
.sh-bar{position:relative;height:22px;border-radius:11px;background:rgba(255,255,255,.12);overflow:hidden}
.sh-bar i{position:absolute;inset:0 auto 0 0;border-radius:11px;background:linear-gradient(90deg,#ff2d48,#ffcc00);transition:width 1.2s cubic-bezier(.2,.9,.2,1)}
.sh-bar span{position:absolute;inset:0;display:grid;place-items:center;font:800 13px/1 var(--body);text-shadow:0 1px 2px rgba(0,0,0,.6);white-space:nowrap;overflow:hidden;padding:0 8px}
.sh-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.sh-stats div{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 4px;text-align:center}
.sh-stats b{display:block;font:800 24px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-stats span{display:block;margin-top:3px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.sh-shelf{position:absolute;left:10px;right:10px;bottom:8px;display:flex;justify-content:flex-end;gap:4px;font-size:18px;opacity:.9}
.sh-lbl,.sh-none{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);margin-right:4px}
.sh-capwrap{display:flex;align-items:center;gap:8px}
.sh-cap{flex:1;margin:0;min-height:40px;font:700 16px/1.25 var(--body);color:#fff}
.sh-cap.in{animation:shcap .5s ease}
@keyframes shcap{from{opacity:0;transform:translateY(6px)}}
.sh-ai{display:inline-block;margin-right:6px;padding:2px 6px;border-radius:6px;background:rgba(255,204,0,.2);color:#ffcc00;font-size:11px;vertical-align:2px}
.sh-ai-btn{flex:none;width:42px;height:42px;border-radius:21px;background:rgba(255,255,255,.12);font-size:20px}
.sh-rest{display:block;font:700 13px/1.1 var(--body);color:#ffcc00;min-height:13px}
.sh-log{display:flex;flex-direction:column;align-items:center;gap:3px;padding:11px;border-radius:14px;background:#2e8b3e;color:#fff;text-align:center;width:100%}
.sh-log.undo{background:rgba(255,255,255,.14)}
.sh-restbar{position:relative;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 14px;border-radius:14px;background:#1f2a44;overflow:hidden;flex:none}
.sh-restbar[hidden]{display:none}
.sh-rb-fill{position:absolute;inset:0 auto 0 0;width:calc(var(--p,1) * 100%);background:linear-gradient(90deg,#2b5bd7,#4f8cff);transition:width .3s linear}
.sh-rb-l{position:relative;flex:1;min-width:0;display:flex;flex-direction:column}
.sh-rb-l b{font:800 30px/1 var(--display);font-variant-numeric:tabular-nums}
.sh-rb-l span{font-size:12.5px;color:rgba(255,255,255,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-restbar button{position:relative;flex:none;padding:9px 12px;border-radius:999px;background:rgba(0,0,0,.35);color:#fff;font:700 14px/1 var(--body)}
.sh-restbar.go{background:#1f8a3c;animation:shgo .6s ease 3}
.sh-restbar.go .sh-rb-fill{display:none}
@keyframes shgo{50%{transform:scale(1.03);box-shadow:0 0 24px 4px rgba(46,200,90,.7)}}
#show.resting .sh-stage{box-shadow:inset 0 0 0 2px #4f8cff}
#show.flash::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 6px #2ec85a,inset 0 0 80px rgba(46,200,90,.55);animation:shflash 1.6s ease forwards}
@keyframes shflash{0%,30%{opacity:1}100%{opacity:0}}
body.restgo::after{content:"";position:fixed;inset:0;z-index:30;pointer-events:none;box-shadow:inset 0 0 0 6px #2ec85a,inset 0 0 70px rgba(46,200,90,.5);animation:shflash 1.6s ease forwards}
#rest.go{animation:shgo .6s ease 3}
@media (prefers-reduced-motion:reduce){.sh-restbar.go,#rest.go{animation:none}#show.flash::after,body.restgo::after{animation:none;opacity:0}}
.sh-pane-btn{position:absolute;top:8px;right:8px;z-index:3;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:rgba(0,0,0,.45);color:#fff;font:700 14px/1 var(--body);backdrop-filter:blur(6px)}
.sh-pane-btn span{font-size:16px}
.sh-lift{position:absolute;inset:0}.sh-lift[hidden],.sh-plan[hidden]{display:none}
.sh-plan{position:absolute;inset:0;overflow-y:auto;padding:46px 10px 10px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.sp-row{background:rgba(255,255,255,.07);border-radius:12px;padding:8px}
.sp-row.cur{box-shadow:0 0 0 2px #ffcc00}
.sp-row.complete{opacity:.6}
.sp-head{display:flex;align-items:center;gap:8px;width:100%;color:#fff;text-align:left}
.sp-thumb{position:relative;flex:none;width:34px;height:34px;border-radius:8px;overflow:hidden;background:#fff}
.sp-thumb img{width:100%;height:100%;object-fit:cover}
.sp-name{flex:1;min-width:0;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sp-n{font-size:12px;color:rgba(255,255,255,.65);font-weight:700}
.sp-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}
.sp-chip{display:flex;flex-direction:column;align-items:center;min-width:46px;padding:5px 6px;border-radius:9px;background:rgba(255,255,255,.1);color:#fff;font-size:11px;line-height:1.2}
.sp-chip b{font-size:13px}.sp-chip.done{background:#2e8b3e}
.sp-chip.sel{box-shadow:0 0 0 2px #ffcc00}
.sp-chip.add{justify-content:center;font-size:18px;min-width:38px}
.sh-ed{background:rgba(255,255,255,.08);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:8px}
.sh-ed-top{display:flex;align-items:center;gap:10px}
.sh-mini{position:relative;flex:none;width:58px;height:58px;aspect-ratio:auto;margin:0;border-radius:10px;background:#fff}
.sh-mini-i{position:absolute;inset:0;display:grid;place-items:center;color:#5a636c;font:800 16px var(--display);z-index:0}
.sh-mini img{z-index:1}
.sh-ed-name{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.sh-ed-name b,.sh-ed-nb{font:800 17px/1.15 var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sh-ed-nb{display:block;max-width:100%;padding:0;background:none;color:#fff;text-align:left}
.sh-mini-btn{position:relative;flex:none;padding:0;background:none;border-radius:10px}
.sh-mini-btn .sh-mini{display:block}
.sh-mini-play{position:absolute;right:-4px;bottom:-4px;z-index:2;width:22px;height:22px;border-radius:11px;background:var(--accent);color:#fff;font-size:10px;line-height:22px;text-align:center;box-shadow:0 0 0 2px #181b20}
body.show-open #pv [data-a="pv-open"]{display:none}
body.show-open #pv .pv-actions{display:flex;grid-template-columns:1fr}
body.show-open #pv .pv-actions button{flex:1;width:100%}
.sh-ed-name>span{font-size:13px;color:rgba(255,255,255,.7)}
.sh-ed-nav{display:flex;gap:6px}
.sh-ed-nav button{width:36px;height:36px;border-radius:18px;background:rgba(255,255,255,.12);display:grid;place-items:center}
.sh-ed-nav svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sh-ed-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.sh-step{display:flex;align-items:center;background:rgba(0,0,0,.25);border-radius:12px;overflow:hidden}
.sh-step button{flex:none;width:40px;height:46px;color:#fff;font-size:24px;font-weight:700}
.sh-step label{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center}
.sh-step input{width:100%;background:transparent;border:0;color:#fff;text-align:center;font:800 22px/1 var(--display);padding:4px 0 0;-webkit-appearance:none}
.sh-step input::placeholder{color:rgba(255,255,255,.45)}
.sh-step input:focus{outline:none}
.sh-step:focus-within{box-shadow:0 0 0 2px #ffcc00}
.sh-step label span{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.55);padding-bottom:4px}
.sh-alldone{margin:6px 0;text-align:center;font:700 18px var(--body)}
.sh-log b{font:800 20px/1 var(--display)}.sh-log span{font-size:13px;opacity:.9}
.sh-log:disabled{background:rgba(255,255,255,.12);color:rgba(255,255,255,.7);font-weight:700}
@media (prefers-reduced-motion:reduce){.sh-target span,.sh-live i{animation:none}.sh-target,.sh-bar i,.mb-track i{transition:none}}
.wfun{grid-column:1/-1;margin:0;font-size:calc(13px * var(--ts));color:var(--ink);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.drag{flex:none;width:28px;height:36px;margin-left:-8px;display:grid;place-items:center;color:var(--muted);touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}
.drag svg{width:18px;height:18px;fill:currentColor}
.entry{transition:transform .18s ease,box-shadow .18s ease}
.entry.dragging{transition:none;position:relative;z-index:30;box-shadow:0 12px 30px rgba(0,0,0,.3)}
body.is-dragging{-webkit-user-select:none;user-select:none}
.entry.focus{box-shadow:0 0 0 2px var(--accent)}
.entry-status{margin:0 0 2px;font-size:calc(12px * var(--ts));font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:.05em}
.entry-actions{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:16px 0 10px}
.entry-actions .ea-left{justify-self:start}
.ea-mid{display:flex;align-items:flex-start;justify-content:center;gap:14px}
.entry-actions .ea-done{justify-self:end}
.ea-btn{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:56px;background:none;padding:0;color:var(--ink)}
.ea-ic{width:40px;height:40px;border-radius:20px;border:2px solid currentColor;display:grid;place-items:center;transition:background .15s ease,color .15s ease}
.ea-ic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.ea-t{font-size:calc(11px * var(--ts));font-weight:600;line-height:1;white-space:nowrap;color:var(--muted)}
.ea-rm{color:var(--muted)}
.ea-rm.armed{color:var(--accent)!important;text-decoration:none}
.ea-rm.armed .ea-ic{background:var(--accent);border-color:var(--accent);color:#fff}
.ea-rm.armed .ea-t{color:var(--accent)}
.ea-add{color:var(--accent)}
.ea-up{color:var(--ink)}
.ea-done{color:var(--done)}
.ea-done .ea-t{color:var(--done)}
.entry.active .ea-done .ea-ic{background:color-mix(in srgb,var(--done) 16%,transparent)}
.cmp-btn{flex:none}
.entry-status:empty{display:none}
.entry.active:not(.focus){box-shadow:0 0 0 1.5px color-mix(in srgb,var(--accent) 45%,transparent)}
.done-line{display:flex;align-items:center;gap:4px}
.done-detail{padding:2px 4px 6px 30px}
.done-sets{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}
.ds{font-size:calc(13px * var(--ts));background:var(--bg);border-radius:8px;padding:4px 8px}
.ds b{color:var(--muted);margin-right:4px}
.done-acts{display:flex;align-items:center;justify-content:space-between;gap:10px}
.done-row{display:flex;flex-direction:column;align-items:stretch;padding:6px 10px 6px 14px;opacity:.92}
.done-row.open{opacity:1}
.done-main{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:6px 0;text-align:left;white-space:nowrap;overflow:hidden}
.done-main .ck{flex:none;width:22px;height:22px;border-radius:11px;background:var(--done);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:800}
.done-main b{flex:0 1 auto;max-width:32%;overflow:hidden;text-overflow:ellipsis;font-size:calc(15px * var(--ts))}
.dl-meta{flex:1;min-width:0;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);font-size:calc(13px * var(--ts))}
.dl-meta .dot{display:inline-block;vertical-align:-1px;margin-right:4px}
.plan-ex.pv-row{grid-template-columns:64px 1fr 34px}
#pv{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px}
.pv-card{width:100%;max-width:440px;background:var(--surface);color:var(--ink);border-radius:18px;padding:14px 14px 10px;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden}
.pv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px}
.pv-head b{font:800 calc(21px * var(--ts))/1.15 var(--display)}
.pv-x{flex:none;width:32px;height:32px;border-radius:16px;background:var(--bg);font-size:22px;line-height:1;text-align:center}
.pv-stage{margin:0 0 8px}
.pv-meta{margin:0 0 4px}
.pv-actions{display:grid;grid-template-columns:1fr 1.4fr;gap:8px;margin-top:10px}
.pv-actions .primary,.pv-actions .secondary{margin:0;white-space:nowrap;font-size:calc(17px * var(--ts));padding:13px 10px}
.pv-bar{height:4px;border-radius:2px;background:var(--line);margin:12px 0 4px;overflow:hidden}
.pv-bar i{display:block;height:100%;background:var(--accent);transform-origin:left;animation:pvbar 10s linear forwards}
@keyframes pvbar{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.pv-auto{font-size:12px;color:var(--muted);text-align:center;margin:0}
.link{color:var(--accent);font-weight:600;padding:10px 0}
.link.danger{color:var(--muted)}
.armed{color:var(--accent)!important;text-decoration:underline}
.primary{display:block;width:100%;margin:14px 0 6px;padding:15px 16px;border-radius:12px;background:var(--accent);color:var(--accent-ink);font:700 calc(20px * var(--ts))/1 var(--display);text-align:center}
.primary:disabled{opacity:.35}
.primary.armed{background:var(--ink);color:var(--bg)!important;text-decoration:none}
.secondary{display:block;width:100%;margin:6px 0;padding:13px 16px;border-radius:12px;border:1.5px solid var(--line);font-weight:600;text-align:center}
.rack{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;margin:20px 0 10px}
.plate{position:relative;aspect-ratio:1;border-radius:50%;background:var(--pc);color:var(--pi);
  box-shadow:inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10),inset 0 0 0 1px rgba(0,0,0,.25);transition:transform .15s ease,box-shadow .15s ease}
.plate::after{content:"";position:absolute;left:50%;top:50%;width:17%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);
  background:var(--bg);box-shadow:inset 0 0 0 3px rgba(0,0,0,.28),0 0 0 4px rgba(0,0,0,.12)}
.pl-name{position:absolute;left:8%;right:8%;top:20%;text-align:center;font:800 calc(17px * var(--ts))/1 var(--display);letter-spacing:-.01em}
.pl-count{position:absolute;left:0;right:0;bottom:19%;text-align:center;font:600 calc(13px * var(--ts))/1 var(--body);opacity:.8;font-variant-numeric:tabular-nums}
.plate[aria-pressed="true"]{transform:scale(1.05);box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--ink),inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10)}
.plate{transition:transform .18s ease,opacity .18s ease,filter .18s ease,box-shadow .18s ease}
.rack.has-sel .plate[aria-pressed="false"]{opacity:.38;filter:grayscale(.65) brightness(.85);transform:scale(.93)}
.rack .plate[aria-pressed="true"]{transform:scale(1.07);box-shadow:0 0 0 4px var(--bg),0 0 0 8px var(--accent),0 10px 26px color-mix(in srgb,var(--accent) 45%,transparent),inset 0 0 0 5px rgba(0,0,0,.16),inset 0 0 0 9px rgba(255,255,255,.10)}
.pl-ck{position:absolute;top:-4px;right:-4px;z-index:2;width:30px;height:30px;border-radius:15px;background:var(--accent);color:#fff;font:800 17px/1 var(--body);display:none;place-items:center;box-shadow:0 0 0 3px var(--bg)}
.plate[aria-pressed="true"] .pl-ck{display:grid}
.rack-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px}
.rack-head .lead{margin:0}
.sel-sum{color:var(--ink)!important;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sel-sum b{color:var(--accent)}
.clear-sel{flex:none;padding:7px 12px;border-radius:999px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);font:600 calc(14px * var(--ts))/1 var(--body);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.plate{transition:none}}
@media (prefers-color-scheme:dark){.pl-iron{box-shadow:inset 0 0 0 5px rgba(255,255,255,.14),inset 0 0 0 1.5px rgba(255,255,255,.35)}}
.pl-red{--pc:var(--p-red);--pi:#fff}.pl-blue{--pc:var(--p-blue);--pi:#fff}.pl-yellow{--pc:var(--p-yellow);--pi:#1A1A12}
.pl-green{--pc:var(--p-green);--pi:#fff}.pl-white{--pc:var(--p-white);--pi:#1A1D20}.pl-steel{--pc:var(--p-steel);--pi:#fff}.pl-iron{--pc:var(--p-iron);--pi:#E9ECEF}
.resume{display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;border-radius:12px;background:var(--ink);color:var(--bg);margin:4px 0 6px}
.lib{margin-top:26px;padding-top:14px;border-top:1px solid var(--line)}
.sync{margin:14px 0}.progress{height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:8px 0}
.progress i{display:block;height:100%;background:var(--accent);transition:width .3s}
.chips{display:flex;gap:8px;overflow-x:auto;margin:0 -16px 8px;padding:2px 16px;scrollbar-width:none}
.chips::-webkit-scrollbar{display:none}
.chip{flex:none;padding:7px 13px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font-size:calc(14px * var(--ts));white-space:nowrap}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.search{width:100%;font:16px var(--body);padding:11px 14px;margin:6px 0 4px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);-webkit-appearance:none}
.count{margin:10px 2px 6px}
.list{background:var(--surface);border-radius:14px;overflow:hidden}
.ex{display:grid;grid-template-columns:var(--thumb) 1fr 42px;gap:12px;align-items:center;padding:var(--expad);border-top:1px solid var(--line)}
.ex:first-child{border-top:0}
.ex-name{font-weight:600;line-height:1.25}.ex-meta{font-size:calc(13px * var(--ts));color:var(--muted);margin-top:2px}
.thumb{position:relative;width:var(--thumb);height:var(--thumb);border-radius:8px;background:var(--bg);overflow:hidden;display:grid;place-items:center}
.thumb span{font:800 calc(18px * var(--ts)) var(--display);color:var(--muted)}
.thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff}
.add{width:40px;height:40px;border-radius:50%;border:2px solid var(--ink);font-size:calc(22px * var(--ts));line-height:1;text-align:center}
.add.on{background:var(--done);border-color:var(--done);color:#fff;font-size:calc(18px * var(--ts))}
.stage{position:relative;aspect-ratio:4/3;background:#fff;border-radius:14px;overflow:hidden;margin:4px 0 8px}
.stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.stage .f1{animation:frame 2.4s ease-in-out infinite}
@keyframes frame{0%,35%{opacity:0}50%,85%{opacity:1}100%{opacity:0}}
.stage[data-frame="0"] .f1{animation:none;opacity:0}.stage[data-frame="1"] .f1{animation:none;opacity:1}
@media (prefers-reduced-motion:reduce){.stage[data-frame="play"] .f1{animation:none;opacity:0}}
.noimg{position:absolute;inset:0;display:grid;place-items:center;padding:20px;text-align:center;color:#5A636C;margin:0}
.seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--surface);border-radius:10px;padding:3px;margin-bottom:12px}
.seg button{padding:7px 0;border-radius:8px;font-size:calc(14px * var(--ts));font-weight:600;text-align:center;color:var(--muted)}
.seg button[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tag{display:inline-flex;align-items:center;gap:6px;font-size:calc(14px * var(--ts));padding:4px 10px;border-radius:6px;background:var(--surface)}
.tags.quiet .tag{background:transparent;border:1px solid var(--line)}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--pc);box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.steps{padding-left:22px;margin:0}.steps li{margin:0 0 10px;padding-left:4px}
.trend{width:100%;height:70px;display:block}
.trend polyline{fill:none;stroke:var(--accent);stroke-width:2.5;vector-effect:non-scaling-stroke}
.trend circle{fill:var(--accent)}
.cta{margin-top:18px}
.det-stage{touch-action:pan-y;-webkit-user-select:none;user-select:none}
.det-stage img{pointer-events:none;-webkit-user-drag:none;user-drag:none}   /* swipes reach the stage, never an image drag */
.gal-nav{position:absolute;top:50%;z-index:2;width:38px;height:38px;margin-top:-19px;border-radius:19px;background:rgba(0,0,0,.45);display:grid;place-items:center;backdrop-filter:blur(4px)}
.gal-nav.prev{left:8px}.gal-nav.next{right:8px}
.gal-nav svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.gal-add{position:absolute;top:8px;right:8px;z-index:2;padding:7px 12px;border-radius:999px;background:var(--accent);color:#fff;font:700 calc(14px * var(--ts))/1 var(--body);box-shadow:0 2px 8px rgba(0,0,0,.25)}
.gal-add.on{background:var(--done)}
.gal{margin:2px 0 10px}
.gal-strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity}
.gal-strip::-webkit-scrollbar{display:none}
.gal-th{flex:none;width:76px;display:flex;flex-direction:column;gap:4px;text-align:left;scroll-snap-align:center;opacity:.72}
.gal-th.cur{opacity:1}
.gal-img{position:relative;width:76px;height:57px;border-radius:9px;overflow:hidden;background:var(--surface);display:grid;place-items:center}
.gal-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff}
.gal-in{font:800 15px var(--display);color:var(--muted)}
.gal-th.cur .gal-img{box-shadow:0 0 0 3px var(--accent)}
.gal-img{transition:box-shadow .2s ease}.gal-th{transition:opacity .2s ease}
.det-stage.swap{animation:galin .28s ease}
@keyframes galin{from{opacity:.25}}
@media (prefers-reduced-motion:reduce){.det-stage.swap{animation:none}}
.gal-ok{position:absolute;right:3px;bottom:3px;width:18px;height:18px;border-radius:9px;background:var(--done);color:#fff;font:800 11px/18px var(--body);text-align:center;font-style:normal}
.gal-name{font-size:calc(11px * var(--ts));line-height:1.2;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.gal-count{margin:2px 0 0;font-size:calc(12px * var(--ts));color:var(--muted)}
.ver{font-size:calc(12px * var(--ts));color:var(--muted);margin:14px 0 0;opacity:.8}
#upd{position:fixed;inset:0;z-index:48;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.updp{width:100%;max-width:640px;background:var(--surface);color:var(--ink);border-radius:22px 22px 0 0;padding:20px 18px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;
  box-shadow:0 -8px 30px rgba(0,0,0,.25)}
.updtag{align-self:flex-start;background:var(--accent);color:#fff;font-size:calc(12px * var(--ts));font-weight:800;padding:4px 10px;border-radius:999px}
.updt{margin:6px 0 0;font:800 calc(26px * var(--ts))/1.1 var(--display)}
.upds{color:var(--muted);font-size:calc(14px * var(--ts))}
.updl{display:flex;flex-direction:column;gap:10px;margin:8px 0 6px}
.updi{display:flex;gap:12px;align-items:flex-start;background:var(--bg);border-radius:14px;padding:12px}
.updic{font-size:calc(24px * var(--ts));line-height:1.1;flex:none}
.updi b{display:block;font-size:calc(15px * var(--ts))}
.updi span{display:block;color:var(--muted);font-size:calc(13px * var(--ts));line-height:1.35;margin-top:2px}
.updmsg{font-size:calc(14px * var(--ts))}.updmsg:empty{display:none}
.updgo{padding:14px;border-radius:12px;background:var(--accent);color:#fff;font:700 calc(19px * var(--ts))/1 var(--display);text-align:center}
.updgo:disabled{opacity:.6}
.updlater{padding:12px;border-radius:12px;background:var(--bg);color:var(--ink);font-weight:600;text-align:center}
.updlater[hidden]{display:none}
.chips.wrap{flex-wrap:wrap;overflow:visible;margin:0 0 6px;padding:2px 0}
.seg4{grid-template-columns:repeat(4,1fr)}
.seg2{grid-template-columns:repeat(2,1fr)}
.cal{background:var(--surface);border-radius:14px;padding:10px 8px 8px}
.cal-head{display:flex;align-items:center;justify-content:space-between;padding:0 4px 8px}
.cal-head b{font:800 calc(20px * var(--ts))/1 var(--display)}
.cal-nav{width:40px;height:36px;font-size:calc(24px * var(--ts));line-height:1;text-align:center;color:var(--accent);border-radius:8px}
.cal-nav:disabled{opacity:.25}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.cal-wd{text-align:center;font-size:calc(12px * var(--ts));font-weight:700;color:var(--muted);padding-bottom:4px}
.cd{position:relative;aspect-ratio:1/1.08;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:5px;gap:3px;text-align:center}
.cd .cd-n{font-size:calc(14px * var(--ts));font-weight:600;color:var(--muted);line-height:1}
.cd.has{background:var(--bg)}
.cd.has .cd-n{color:var(--ink);font-weight:800}
.cd.today .cd-n{color:var(--accent)}
.cd.today{box-shadow:inset 0 0 0 1.5px var(--accent)}
.cd.sel{background:var(--ink)}.cd.sel .cd-n{color:var(--bg)}
.cd-dots{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:30px}
.cd-dots .dot{width:8px;height:8px}
.cd.sel .dot{box-shadow:0 0 0 1px var(--bg)}
.cd-more{font-size:calc(10px * var(--ts));font-weight:700;color:var(--muted);line-height:8px}
.cd:disabled{cursor:default}
.month-sum{margin:12px 2px 6px}
.legend{display:flex;flex-wrap:wrap;gap:6px 12px;margin:4px 2px 6px}
.lg{display:inline-flex;align-items:center;gap:5px;font-size:calc(13px * var(--ts))}
.lg b{font-variant-numeric:tabular-nums}
.lg.zero{opacity:.45}
.weeks{width:100%;height:auto;display:block;background:var(--surface);border-radius:14px;padding:8px 6px 2px}
.weeks .gl{stroke:var(--line);stroke-width:1}
.weeks .ax{font:calc(10px * var(--ts)) var(--body);fill:var(--muted)}
.weeks rect{stroke:rgba(0,0,0,.18);stroke-width:.5}
.f-red{fill:var(--p-red)}.f-blue{fill:var(--p-blue)}.f-yellow{fill:var(--p-yellow)}.f-green{fill:var(--p-green)}.f-white{fill:var(--p-white)}.f-steel{fill:var(--p-steel)}.f-iron{fill:var(--p-iron)}
@media (prefers-color-scheme:dark){.weeks rect{stroke:rgba(255,255,255,.22)}}
.balance{background:var(--surface);border-radius:14px;padding:6px 12px}
.nextcard{background:var(--surface);border-radius:16px;padding:12px 14px 14px;margin:6px 0 18px}
.nextcard h2{margin:0 0 8px}
.goal-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -2px;padding:2px}
.goal-chips::-webkit-scrollbar{display:none}
.goal-chip{flex:none;display:flex;align-items:center;gap:5px;padding:7px 11px;border-radius:999px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:600 calc(13.5px * var(--ts))/1 var(--body);white-space:nowrap}
.goal-chip[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
.goal-why{margin:8px 0 4px}
.ins-top{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px;align-items:center}
.bmap{width:100%;height:auto;display:block}
.bm-n{fill:color-mix(in srgb,var(--ink) 16%,transparent)}
.bm-p{stroke:var(--surface);stroke-width:1.5}
.bm-p.rec{stroke:var(--ink);stroke-dasharray:3 2;stroke-width:1.5}
.bm-t{font-size:11px;fill:var(--muted)}
.ins-next{display:flex;flex-direction:column;gap:5px}
.ins-k{font-size:calc(11.5px * var(--ts));text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.ins-groups{font:800 calc(20px * var(--ts))/1.15 var(--display)}
.ins-groups .dot{margin-right:2px}
.nextcard .legend{margin:8px 0 4px}
.ins-rows{margin:6px 0 4px}
.ins-row{display:grid;grid-template-columns:86px 1fr 40px 104px;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:calc(13px * var(--ts))}
.ins-name{display:flex;align-items:center;gap:6px}
.ins-bar{position:relative;height:9px;border-radius:5px;background:var(--bg)}
.ins-bar i{position:absolute;inset:0 auto 0 0;border-radius:5px}
.ins-bar b{position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--ink);opacity:.55}
.ins-n{text-align:right;font-variant-numeric:tabular-nums;color:var(--muted)}
.ins-s{font-weight:700;font-size:calc(12px * var(--ts))}
.ins-btns{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.ins-btns button{margin:0}
.bal{display:grid;grid-template-columns:92px 1fr 26px 74px;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}
.bal:first-child{border-top:0}
.bal-name{display:flex;align-items:center;gap:6px;font-size:calc(14px * var(--ts));font-weight:600}
.bal-bar{height:10px;border-radius:5px;background:var(--bg);overflow:hidden}
.bal-bar i{display:block;height:100%;border-radius:5px;background:var(--pc);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.bal-n{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.bal-d{text-align:right}
.lifts{background:var(--surface);border-radius:14px;overflow:hidden}
.lift{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:11px 14px;border-top:1px solid var(--line)}
.lift:first-child{border-top:0}
.lift b{display:block;font-weight:600;line-height:1.25}
.lift .up{color:var(--done);font-weight:700}.lift .down{color:var(--accent);font-weight:700}
.mini{width:90px;height:30px;flex:none}
.mini polyline{fill:none;stroke:var(--accent);stroke-width:2;vector-effect:non-scaling-stroke}
.strava{margin:12px 0 4px;padding:12px 14px;border-radius:12px;background:var(--bg)}
.st-k{color:#FC4C02;margin:0 0 8px}
.st-post{background:var(--surface);border-radius:10px;padding:10px 12px;margin-bottom:8px}
.st-title{font-weight:800;margin:0 0 4px}
.st-desc{white-space:pre-line;margin:0;font-size:calc(15px * var(--ts))}
.st-actions{display:flex;flex-wrap:wrap;gap:6px}
textarea.search{resize:none;line-height:1.4}
.secondary.ai{border-color:var(--accent);color:var(--accent);font-weight:700}
.busy{animation:pulse 1.2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.busy{animation:none}}
.kicker{font-size:calc(13px * var(--ts));font-weight:700;color:var(--accent);margin:8px 0 0}
.keybox{background:var(--surface);border-radius:14px;padding:14px;margin:18px 0 4px;border:1.5px dashed var(--accent)}
.keyrow{display:flex;gap:8px;align-items:center}
.keyrow input{flex:1;min-width:0;font:16px var(--body);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink);-webkit-appearance:none}
.plan-ex{grid-template-columns:64px 1fr}
.skel .sk{height:12px;border-radius:6px;background:var(--line);margin:6px 0}
.skel .sk1{width:70%}.skel .sk2{width:45%}
.skel{animation:pulse 1.2s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.skel{animation:none}}
.plan-ex .ex-meta b{color:var(--ink);font-weight:700}
.coach-note{margin:2px 0 4px;color:var(--ink)}
.ai-btn{display:block;width:100%;margin:12px 0 4px;padding:12px;border-radius:12px;border:1.5px solid var(--accent);color:var(--accent);font-weight:700;text-align:center}
.coach{margin:12px 0 4px;padding:12px 14px;border-radius:12px;background:var(--bg)}
.coach .kicker{margin:0 0 2px}
.coach-h{font:800 calc(20px * var(--ts))/1.2 var(--display);margin:0 0 6px}
.coach h3{font-size:calc(13px * var(--ts));text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:14px 0 4px}
.coach ul{margin:0;padding-left:18px}.coach li{margin:0 0 4px}
.focus-row{padding:6px 0;border-top:1px solid var(--line)}
.focus-top{display:flex;align-items:center;gap:8px}
.focus-row p{margin:2px 0 0 18px}
.int{margin-left:auto;font-size:calc(13px * var(--ts));font-weight:700;padding:2px 8px;border-radius:6px}
.int-light{background:rgba(46,139,62,.16);color:var(--done)}
.int-moderate{background:rgba(242,183,5,.22);color:var(--ink)}
.int-hard{background:rgba(200,16,46,.15);color:var(--accent)}
/* Launch screen (app-blueprints · launch-screen 1.0.0) */
.splash{--sp-bg:#0E1116;--sp-ink:#F6F7F9;--sp-accent:#A3E635;--sp-accent2:#2DD4BF;--sp-muted:#9AA3AE;--sp-font:var(--display);
  position:fixed;inset:0;z-index:90;background:var(--sp-bg);color:var(--sp-ink);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;cursor:pointer;
  animation:spOut .4s ease 2.4s forwards}
.splash.gone{display:none}
.spIcon{width:148px;height:148px;opacity:0;transform:scale(.86);animation:spIn .5s cubic-bezier(.2,.9,.3,1.2) .05s forwards}
.spIcon svg{width:100%;height:100%;display:block;overflow:visible}
.spFrame{fill:none;stroke:var(--sp-ink);stroke-opacity:.35;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:0;animation:spFade .4s ease .25s forwards}
.spDraw{fill:none;stroke:var(--sp-ink);stroke-width:13;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:spDraw .8s ease-in-out .15s forwards}
.spPop{fill:var(--sp-accent);transform-box:fill-box;transform-origin:center;transform:scale(0);animation:spPop .45s cubic-bezier(.3,1.7,.5,1) .75s forwards}
.spDetail{fill:var(--sp-ink);opacity:0;animation:spFade .3s ease 1.05s forwards}
.spSweep{fill:none;stroke:var(--sp-accent2);stroke-width:7;stroke-linecap:round;opacity:0;transform:translateX(var(--sp-sweep-from,-120px));animation:spSweep 1s ease-in-out .95s forwards}
.spWord{font:800 40px/1 var(--sp-font,ui-rounded,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;opacity:0;transform:translateY(10px);animation:spUp .45s ease 1.05s forwards}
.spWord span{color:var(--sp-accent)}
.spTag{font:600 15px/1.3 -apple-system,system-ui,sans-serif;letter-spacing:.06em;color:var(--sp-muted);opacity:0;transform:translateY(8px);animation:spUp .45s ease 1.4s forwards}
@keyframes spIn{to{opacity:1;transform:scale(1)}}
@keyframes spFade{to{opacity:1}}
@keyframes spDraw{to{stroke-dashoffset:0}}
@keyframes spPop{to{transform:scale(1)}}
@keyframes spSweep{0%{opacity:0}15%{opacity:1}100%{opacity:1;transform:translateX(0)}}
@keyframes spUp{to{opacity:1;transform:none}}
@keyframes spOut{to{opacity:0;visibility:hidden}}
@media (prefers-reduced-motion:reduce){
  .splash *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}
  .splash{animation:spOut .3s ease 1.6s forwards!important}
}
.ai-mark{font-style:normal;font-size:calc(14px * var(--ts))}
.row{flex-wrap:wrap;gap:0 18px}
.note{font-size:calc(14px * var(--ts));color:var(--muted);border-left:3px solid var(--accent);padding:2px 0 2px 10px;margin:4px 0 0}
.disclaimer{background:var(--surface);border-radius:14px;padding:16px 16px 6px;margin:8px 0 6px}
.disclaimer p{margin:0 0 12px}
.empty{padding:30px 0}.empty-line{padding:20px 4px;color:var(--muted)}
.entry{background:var(--surface);border-radius:14px;padding:12px 14px 4px;margin:0 0 12px}
.entry-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.entry-name{font:800 calc(21px * var(--ts))/1.1 var(--display);padding:4px 0;color:var(--ink)}
.set-row{display:grid;grid-template-columns:26px 1fr 1fr 44px 28px;gap:8px;align-items:center;margin-top:8px}
.set-row.head{font-size:calc(12px * var(--ts));color:var(--muted);margin-top:4px}
.set-row .n{font-weight:700;color:var(--muted);text-align:center}
.set-row input{width:100%;font:600 17px var(--body);padding:9px 6px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);text-align:center;-webkit-appearance:none}
.tick{height:40px;border-radius:8px;border:2px solid var(--line);font-weight:800;text-align:center;color:var(--muted)}
.set-row.done .tick{background:var(--done);border-color:var(--done);color:#fff}
.set-row.done input{border-color:transparent;background:transparent}
.x{height:40px;color:var(--muted);font-size:calc(20px * var(--ts));text-align:center}
#rest{position:fixed;left:12px;right:12px;bottom:calc(68px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:14px;
  padding:10px 16px;border-radius:14px;background:var(--ink);color:var(--bg);z-index:19;overflow:hidden;max-width:616px;margin:0 auto}
#rest[hidden]{display:none}
.rest-fill{position:absolute;inset:0 auto 0 0;width:calc(var(--p,0) * 100%);background:currentColor;opacity:.13;transition:width .25s linear}
.rest-label{font-size:calc(14px * var(--ts));opacity:.75;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rest:has(.rest-label.act){flex-wrap:wrap;row-gap:2px}
.rest-label.act{opacity:1;font-weight:700;flex-basis:100%;order:-1;position:relative}
.between-note{margin:2px 0 4px;padding:6px 9px;border-radius:8px;background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--ink)}
.ex-meta.between{color:var(--ink);font-weight:600}
.reqs{background:var(--surface);border-radius:12px;padding:10px 12px;margin:4px 0 10px}
.reqs-h{margin:0 0 6px;font-size:calc(12px * var(--ts));font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.req{display:flex;gap:8px;padding:5px 0;border-top:1px solid var(--line)}
.req:first-of-type{border-top:0}
.req-ck{flex:none;width:20px;height:20px;border-radius:10px;background:var(--done);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:800;margin-top:1px}
.req.no .req-ck{background:var(--accent)}
.req b{display:block;font-size:calc(14px * var(--ts))}
.req div span{display:block;font-size:calc(13px * var(--ts));color:var(--muted)}
.rest-time{font:800 calc(28px * var(--ts))/1 var(--display);font-variant-numeric:tabular-nums;margin-right:auto;min-width:3ch}
#rest button{font-weight:700;font-size:calc(15px * var(--ts));padding:6px 0;position:relative}
#rest.go{background:var(--done);color:#fff}
#toast{position:fixed;left:50%;top:calc(var(--band,44px) + 8px);transform:translate(-50%,-8px);max-width:88vw;padding:8px 16px;border-radius:12px;
  background:var(--ink);color:var(--bg);font-size:calc(15px * var(--ts));font-weight:600;z-index:30;pointer-events:none;text-align:center;
  opacity:0;visibility:hidden;transition:opacity .2s ease,transform .2s ease,visibility .2s}
#toast.show{opacity:1;visibility:visible;transform:translate(-50%,0)}#toast.err{background:var(--accent);color:#fff}
#tabs{position:fixed;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(4,1fr);background:var(--surface);border-top:1px solid var(--line);
  padding-bottom:env(safe-area-inset-bottom,0px);z-index:20}
#tabs button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:9px 0 10px;font:600 calc(12px * var(--ts)) var(--body);color:var(--muted)}
#tabs button[aria-current="page"]{color:var(--ink)}
#tabs svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sess{background:var(--surface);border-radius:14px;margin:0 0 10px;overflow:hidden}
.sess-head{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:13px 14px}
.sess-head b{display:block;font:800 calc(19px * var(--ts))/1.15 var(--display)}
.dots{display:flex;gap:4px;flex:none}
.sess-body{padding:0 14px 6px;border-top:1px solid var(--line)}
.sess-ex{padding:10px 0 8px;border-bottom:1px solid var(--line)}
.sess-ex .entry-name{font-size:calc(18px * var(--ts));display:block}
.row{display:flex;justify-content:space-between}
@media (min-width:520px){.rack{grid-template-columns:repeat(4,1fr)}}

/* Tiny: one line per exercise without the photo, one line per workout in History; logging sets stays full size */
body.d-tiny .thumb{display:none}
body.d-tiny .ex{column-gap:0}
body.d-tiny .ex-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.d-tiny .ex-meta{display:none}
body.d-tiny .sess-head{padding:8px 14px}
body.d-tiny .sess-head b{display:inline;font-size:calc(16px * var(--ts));margin-right:6px}
body.d-tiny .sess-head>span:first-child{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.d-tiny .sess-head>span:first-child>span{display:inline}
body.d-compact .sess-head{padding:10px 14px}
.brand .icon{width:36px;height:36px;border-radius:18px;display:grid;place-items:center;background:var(--sheet);border:1px solid var(--rule);color:var(--ink);flex:none;margin-left:6px}
.brand .icon svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
/* Settings sheet (scoped: the app already uses .seg, .chip and .row) */
#cfgsheet{position:fixed;inset:0;z-index:50;background:var(--paper);color:var(--ink);transform:translateY(102%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;text-align:left}
#bpabout{position:fixed;inset:0;z-index:52;pointer-events:none}
#bpabout.open{pointer-events:auto}
.bp-dim{position:absolute;inset:0;background:rgba(0,0,0,.45);opacity:0;transition:opacity .2s}
#bpabout.open .bp-dim{opacity:1}
.bp-card{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--paper);color:var(--ink);border-top:1px solid var(--rule);border-radius:20px 20px 0 0;padding:18px 20px calc(env(safe-area-inset-bottom) + 28px);transform:translateY(102%);transition:transform .28s ease}
#bpabout.open .bp-card{transform:none}
.bp-top{display:flex;align-items:flex-start;gap:12px;margin-bottom:6px}
.bp-top .grow{flex:1;min-width:0}
.bp-kick{display:block;font:700 calc(11.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--signal)}
.bp-card h2{font:700 calc(24px * var(--ts))/1.15 var(--display);margin:4px 0 4px}
.bp-l{font:700 calc(12.5px * var(--ts))/1.2 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:20px 0 6px}
.bp-p{margin:0;font-size:calc(16px * var(--ts));line-height:1.45}
@media (prefers-reduced-motion: reduce){.bp-card,.bp-dim{transition:none}}
#cfgsheet.open{transform:none;visibility:visible;transition:transform .28s ease}
#cfgsheet button{font:inherit;color:inherit;background:none;border:0;border-radius:0;padding:0;font-weight:inherit;cursor:pointer;text-align:inherit}
#cfgsheet .sh-head{position:sticky;top:0;z-index:2;background:var(--paper);display:flex;justify-content:space-between;align-items:center;padding:calc(env(safe-area-inset-top) + 14px) 18px 12px;border-bottom:1px solid var(--rule)}
#cfgsheet .sh-head h2{font:700 calc(24px * var(--ts))/1 var(--display);margin:0}
#cfgsheet .sh-body{padding:16px 18px calc(env(safe-area-inset-bottom) + 40px);max-width:680px;margin:0 auto}
#cfgsheet .link{color:var(--signal);font-weight:600;font-size:16px}
#cfgsheet .link.small{font-size:calc(14px * var(--ts))}
#cfgsheet .hint{font-size:calc(13px * var(--ts));color:var(--muted);margin:8px 2px 0}
#cfgsheet .muted{color:var(--muted)}
#cfgsheet .sec{display:block;font:700 calc(17px * var(--ts))/1.2 var(--display);color:var(--ink);margin:26px 0 6px}
#cfgsheet .srow{display:flex;align-items:center;gap:8px;padding:11px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .grow{flex:1;min-width:0}
#cfgsheet .grow b{display:block;font-weight:600}
#cfgsheet .grow small{display:block;font-size:calc(13px * var(--ts));color:var(--ink-2)}
#cfgsheet .switch{width:46px;height:28px;border-radius:14px;background:var(--rule);position:relative;flex:none;transition:background .2s}
#cfgsheet .switch::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:11px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .2s}
#cfgsheet .switch.on{background:var(--signal)}
#cfgsheet .switch.on::after{transform:translateX(18px)}
#cfgsheet .sm{font-size:calc(13px * var(--ts));padding:6px 11px;border-radius:8px;border:1px solid var(--rule);background:var(--sheet);white-space:nowrap;flex:none}
#cfgsheet .danger{color:var(--danger)}
#cfgsheet .danger.armed{background:var(--danger);color:#fff;border-color:var(--danger)}
#cfgsheet .seg{display:flex;flex:none;gap:0;padding:0;border:1px solid var(--rule);border-radius:9px;overflow:hidden;background:var(--sheet)}
#cfgsheet .seg button{font-size:calc(12.5px * var(--ts));padding:6px 10px;color:var(--ink-2);white-space:nowrap}
#cfgsheet .seg button.on{background:var(--ink);color:var(--paper);font-weight:600}
#cfgsheet .seg.wide button{flex:1;text-align:center;padding:9px 4px;font-size:calc(13.5px * var(--ts))}
#cfgsheet .lk-row{margin:10px 0 14px}
#cfgsheet .lk-l{display:block;font-size:calc(13px * var(--ts));font-weight:600;color:var(--ink-2);margin-bottom:6px}
#cfgsheet .sws{display:flex;gap:12px;overflow-x:auto;scrollbar-width:none;padding:3px 3px 2px}
#cfgsheet .sws::-webkit-scrollbar{display:none}
#cfgsheet .sw{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none}
#cfgsheet .sw .prev{position:relative;width:50px;height:50px;border-radius:13px;display:grid;place-items:center;border:1px solid rgba(127,127,127,.35);font:700 18px/1 var(--display)}
#cfgsheet .sw .prev i{position:absolute;right:6px;bottom:6px;width:9px;height:9px;border-radius:5px}
#cfgsheet .sw.on .prev{outline:2.5px solid var(--signal);outline-offset:2px}
#cfgsheet .sw small{font-size:12px;color:var(--ink-2)}
#cfgsheet .sw.on small{color:var(--ink);font-weight:600}
#cfgsheet .cfg{padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg.ch .cfg-h b::after{content:"";display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--signal);margin-left:7px;vertical-align:2px}
#cfgsheet .cfg-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
#cfgsheet .cfg-h b{font-weight:600}
#cfgsheet .cfg small{display:block;font-size:calc(13px * var(--ts));margin-top:2px}
#cfgsheet .stepper{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}
#cfgsheet .stepper button{width:38px;height:36px;border-radius:9px;border:1px solid var(--rule);background:var(--sheet);font-size:20px;font-weight:600;text-align:center}
#cfgsheet .stepper button[disabled]{opacity:.35}
#cfgsheet .stepper input{width:86px;text-align:center;font:600 16px var(--sans);padding:7px 6px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}
#cfgsheet .stepper .unit{font-size:calc(14px * var(--ts));color:var(--ink-2);min-width:2.5em}
#cfgsheet .stepper .range{flex-basis:100%;font-size:calc(12px * var(--ts));color:var(--muted)}
#cfgsheet .cfgin.wide,#cfgsheet .cfgsel{display:block;width:100%;margin-top:8px;font:16px/1.45 var(--sans);padding:9px 11px;border-radius:9px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);-webkit-appearance:none;appearance:none}
#cfgsheet textarea.cfgsel{resize:none}
#cfgsheet .cfgin:focus,#cfgsheet .cfgsel:focus{outline:2px solid var(--signal);outline-offset:-1px}
#cfgsheet .cfg-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:18px}
/* Settings blueprint 1.1.0: sections are cards under small muted capitals */
#cfgsheet h3.sec{font:700 calc(12.5px * var(--ts, 1))/1.2 var(--sans, -apple-system, system-ui, sans-serif);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:28px 4px 8px}
#cfgsheet .grp{background:var(--sheet);border:1px solid var(--rule);border-radius:16px;padding:0 16px;overflow:hidden}
#cfgsheet .grp>*:last-child{border-bottom:0}
#cfgsheet .grp .lk-row{margin:0;padding:12px 0;border-bottom:1px solid var(--rule)}
#cfgsheet .cfg-foot{margin:10px 4px 0}
#cfgsheet .note{font-size:12.5px;color:var(--muted)}
#cfgsheet .srow.bp{width:100%;text-align:left}
#cfgsheet .chev{flex:none;color:var(--muted);font-size:calc(20px * var(--ts));line-height:1}
#cfgsheet input{-webkit-user-select:text;user-select:text}
/* Safe start-up (app-blueprints · recipe safe-startup): the placeholder until __boot, the stalled-start note, Settings › Start-up log */
.booting{display:flex;align-items:center;justify-content:center;gap:10px;padding:80px 20px;color:var(--muted);font-size:calc(14px * var(--ts))}
.booting.note{flex-direction:column;text-align:center;color:var(--ink-2);padding:60px 24px;border-left:0;margin:0}
.booting.note b{font-size:calc(18px * var(--ts));color:var(--ink)}
.booting.note pre,.startlog{max-width:100%;overflow:auto;text-align:left;font:12px/1.45 ui-monospace,Menlo,monospace;background:var(--sheet);border:1px solid var(--rule);border-radius:10px;padding:10px;color:var(--ink-2);white-space:pre-wrap;-webkit-user-select:text;user-select:text}
.startlog{margin:8px 0;max-height:260px}
.busy-dot{width:15px;height:15px;flex:none;border-radius:50%;border:2px solid var(--rule);border-top-color:var(--signal);animation:bdspin .8s linear infinite}
@keyframes bdspin{to{transform:rotate(360deg)}}
/* AI invitation (app-blueprints · ai-invitation): above Settings and the AI sheet, below the update sheet and the launch screen */
#usageask{background:var(--sheet);border:1px solid var(--rule);border-radius:18px;padding:14px 16px;margin:0 0 14px}
#usageask b{font-size:calc(16px * var(--ts))}
#usageask p{margin:6px 0 12px;color:var(--muted);font-size:calc(14px * var(--ts));line-height:1.4}
.uabtns{display:flex;gap:10px}
.uabtns button{flex:1}
#aiinv{position:fixed;inset:0;z-index:47;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.45);animation:aiinvFade .25s ease both}
#aiinv.out{animation:aiinvFadeOut .24s ease both}
.aiinv-card{position:relative;width:100%;max-width:380px;background:var(--sheet);color:var(--ink);border:1px solid var(--rule);border-radius:24px;padding:26px 22px 16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:aiinvUp .5s cubic-bezier(.2,.9,.3,1.2) both}
#aiinv.out .aiinv-card{animation:aiinvDown .24s ease both}
.aiinv-spark{width:56px;height:56px;margin:-4px auto 10px;border-radius:18px;display:grid;place-items:center;font-size:calc(30px * var(--ts));color:var(--signal);background:var(--signal-wash);animation:aiinvTwinkle 2.4s ease-in-out .5s infinite}
#aiinv h2{margin:0 0 6px;font-family:var(--display);font-size:calc(23px * var(--ts));line-height:1.2;font-weight:800}
.aiinv-lead{margin:0 0 14px;color:var(--ink-2);font-size:calc(15px * var(--ts))}
.aiinv-perks{list-style:none;margin:0 0 14px;padding:0;text-align:left}
.aiinv-perks li{display:flex;gap:10px;align-items:center;padding:9px 12px;margin-bottom:6px;border-radius:12px;background:var(--signal-wash);font-size:calc(15px * var(--ts));font-weight:600;animation:aiinvPerk .4s ease both;animation-delay:calc(.25s + var(--i) * .09s)}
.aiinv-ico{flex:none;width:22px;text-align:center}
.aiinv-steps{margin:0 0 16px;padding-left:22px;text-align:left;color:var(--muted);font-size:calc(13px * var(--ts));line-height:1.6}
.aiinv-go{display:block;width:100%;border:0;border-radius:14px;padding:14px;font:700 calc(17px * var(--ts)) var(--display);color:var(--sheet);background:var(--signal);animation:aiinvGlow 1.6s ease-in-out .9s 2}
.aiinv-go:focus{outline:none}
.aiinv-go:focus-visible{box-shadow:0 0 0 4px var(--signal-wash)}
.aiinv-row{display:flex;justify-content:space-between;gap:8px;margin-top:6px}
.aiinv-later,.aiinv-never{border:0;background:none;padding:12px 6px;color:var(--muted);font:600 calc(14px * var(--ts)) var(--sans, inherit)}
.aiinv-later{color:var(--ink-2)}
.aiinv-nudge{animation:aiinvGlow 1.2s ease-in-out 2}
@keyframes aiinvFade{from{opacity:0}to{opacity:1}}
@keyframes aiinvFadeOut{from{opacity:1}to{opacity:0}}
@keyframes aiinvUp{from{opacity:0;transform:translateY(40px) scale(.94)}to{opacity:1;transform:none}}
@keyframes aiinvDown{to{opacity:0;transform:translateY(24px) scale(.97)}}
@keyframes aiinvPerk{from{opacity:0;transform:translateX(-12px)}to{opacity:1;transform:none}}
@keyframes aiinvTwinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.12) rotate(12deg)}}
@keyframes aiinvGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 6px var(--signal-wash)}}
@media (prefers-reduced-motion:reduce){
  #aiinv,#aiinv.out,.aiinv-card,#aiinv.out .aiinv-card,.aiinv-perks li,.aiinv-spark,.aiinv-go,.aiinv-nudge{animation:none}
  #aiinv.out{opacity:0;transition:opacity .2s}
  .busy-dot{animation-duration:2.4s}
}
`;

// ---------------------------------------------------------------- run (app-blueprints · recipe safe-startup)
// A run marks itself as open while its window is on screen. A new run waits at most 1.5 s for an older
// window to close, then opens anyway: quick taps on the widget don't stack up copies.
const lockFm = FileManager.local();
const RUN_LOCK = lockFm.joinPath(lockFm.temporaryDirectory(), APP_ID + '-running');
let lockTimer = null;
const lockAge = () => { try { return lockFm.fileExists(RUN_LOCK) ? Date.now() - Number(lockFm.readString(RUN_LOCK)) : Infinity; } catch (e) { return Infinity; } };
const pause = ms => new Promise(r => Timer.schedule(ms, false, r));
async function waitForOtherWindow() { for (let waited = 0; lockAge() < 2500 && waited < 1500; waited += 300) await pause(300); }
function holdLock() {
  const beat = () => { try { lockFm.writeString(RUN_LOCK, String(Date.now())); } catch (e) {} };
  beat(); lockTimer = Timer.schedule(1000, true, beat);
}
function releaseLock() {
  if (lockTimer) { lockTimer.invalidate(); lockTimer = null; }
  try { if (lockFm.fileExists(RUN_LOCK)) lockFm.remove(RUN_LOCK); } catch (e) {}
}
// Talks to the page with a time limit, so a stuck page can't stall the app.
const ev = (js, ms = 20000) => Promise.race([wv.evaluateJavaScript(js, false), pause(ms).then(() => { throw new Error("the page didn't respond in " + ms / 1000 + " s"); })]);

async function bootApp(isClosed) {
  const t0 = Date.now();
  startLog(`Go2FGym ${VERSION}: reading data`);
  await loadData();
  startLog(`data read in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${history.sessions.length} workouts, ${lib.length} exercises${loadIssues.length ? "; missing: " + loadIssues.join(", ") : ""}${loadRepaired.length ? "; started fresh: " + loadRepaired.join(", ") : ""}`);
  if (isClosed()) return;
  aiMigrate(["go2fgym-openai-key"]);   // 1.5.x kept one OpenAI key under another name (app runs only; it saves only data that was read)
  await handOver();                    // the library in pieces, then window.__boot
  let seen = "";
  try { seen = await ev(`document.visibilityState + ", " + innerWidth + "x" + innerHeight`, 5000); } catch (e) { seen = String(e.message || e); }
  startLog(`screen ready in ${((Date.now() - t0) / 1000).toFixed(1)} s (page: ${seen})`);
  track("app_open", { layout: settings.density, theme: settings.theme, ai_key: !!aiKey(), unit: settings.unit });
  if (loadIssues.length) js(`HG.toast(${J("Some of your data is still coming from iCloud. Nothing will be saved until you reopen Go2FGym.")},true)`);
  else if (loadRepaired.length) js(`HG.toast(${J("Some of your data couldn't be read, so Go2FGym kept a copy and started it fresh.")},true)`);
  // Deferred work, once the first screen is drawn: the widget's snapshot, then updates (and the AI invitation), then the widget's icon.
  Timer.schedule(700, false, () => {
    if (isClosed() || !dataLoaded) return;
    widgetSave();
  });
  Timer.schedule(3500, false, () => {
    if (isClosed()) return;
    checkForUpdate().then((u) => {
      pendingUpdate = u;
      if (u && !isClosed()) return js(`window.__showUpdate(${J(u)})`);   // the sheet waits for the disclaimer on a first launch
    }).catch(() => {}).then(() => { if (!isClosed()) inviteIfDue(); });   // AI invitation: after the update check, never with an offer
  });
  Timer.schedule(6000, false, () => { widgetIcon(); });
}

async function main() {
  await waitForOtherWindow();
  wv = new WebView();
  // A page built before its window is on screen can stay blank on some iPhones (the page runs, nothing is drawn),
  // most often when opened from the widget. So: an empty dark window first, then the real page built inside it.
  await wv.loadHTML('<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#0E1116"></body></html>');
  const presented = wv.present(true);
  holdLock();
  await pause(300);                          // let the window finish appearing
  startLog("window on screen");
  await Promise.race([wv.loadHTML(buildHTML()), pause(15000)]);   // the launch screen, drawn on screen
  let closed = false;
  presented.then(() => { closed = true; releaseLock(); flushUsage(); }, () => { closed = true; releaseLock(); flushUsage(); });
  bootApp(() => closed).catch(e => {         // runs beside the window: closing it never waits on this
    startLog("start-up failed: " + (e.message || e));
    let log = "";
    try { log = FileManager.local().readString(LOG_PATH).split("\n").slice(-12).join("\n"); } catch (x) {}
    if (!closed) wv.evaluateJavaScript(`window.__bootNote("Go2FGym couldn't open", ${J(log)})`, false).catch(() => {});
  });
  // Instead of only awaiting the window: the page's messages are collected until it closes (see pump).
  while (!closed) {
    await pump(() => !closed);
    await pause(200);
  }
  await pump(() => false);                   // catch anything queued right before closing
  closed = true;
  releaseLock();
  // Nothing else to save: every change was saved when it was made, and write() skips data that was never read.
  widgetSave();                              // only when the data was read
}

// Settings are loaded first, before every branch (app, widget and Shortcuts runs all use the saved choices); data is read in each branch.
await loadSettings();
if (config.runsInWidget || config.runsInAccessoryWidget) {
  await loadData(true);
  await runWidget();             // never builds or presents a WebView, Alert or QuickLook
} else {
  await main();
}
Script.complete();
