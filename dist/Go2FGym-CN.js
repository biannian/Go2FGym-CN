// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: dumbbell;
// Go2FGym-CN localization build
// Script version: 1.25.0.5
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
const VERSION = '1.25.0.5';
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
window.__GO2FGYM_CN__ = {"locale":"zh-CN","ui":{"Train":"训练","History":"训练历史","Progress":"训练进度","Workout":"当前训练","Settings":"设置","Calendar":"日历","Library":"动作库","Exercises":"动作","Choose muscles":"选择训练肌群","Train what today?":"今天练哪里？","Load one or more plates.":"选择一个或多个肌群。","Strength":"力量训练","Stretching":"拉伸","Plyo and cardio":"爆发力与有氧","All types":"全部类型","Bodyweight":"自重","Dumbbell":"哑铃","Barbell":"杠铃","Kettlebell":"壶铃","Search exercises":"搜索动作","No exercises yet.":"暂无动作。","No exercises yet. Pick the muscles you want to train and add exercises with":"暂无动作。请选择训练肌群，然后添加动作。","No exercises match these filters. Try another equipment or type.":"没有符合筛选条件的动作。试试其他器械或类型。","Exercise not found.":"未找到该动作。","Open exercise ›":"打开动作 ›","Add to workout":"加入训练","Remove from workout":"从训练中移除","In your workout. Tap to remove.":"已在本次训练中，点击移除。","✓ Added":"✓ 已添加","＋ Add":"＋ 添加","Added to workout":"已加入训练","Removed from workout":"已从训练中移除","Add set":"添加一组","Add a set to {x}":"为「{x}」添加一组","Set":"组","Sets":"组数","Reps":"次数","Weight":"重量","Weight unit":"重量单位","Weight in {x}":"重量（{x}）","Enter reps":"输入次数","Complete":"完成","Complete exercise":"完成动作","All exercises complete 🎉":"所有动作都完成了 🎉","Done":"完成","Start":"开始","End":"结束","Play":"播放","Demo frame":"动作演示帧","Close":"关闭","Close preview":"关闭预览","Preview {x}":"预览：{x}","Preview: {x}":"预览：{x}","No photos downloaded for this exercise yet.":"该动作尚未下载图片。","Photos not downloaded. Tap Update library on the Train tab.":"尚未下载动作图片。请在「训练」页点击「更新动作库」。","Previous exercise":"上一个动作","Next exercise":"下一个动作","Previous month":"上个月","Next month":"下个月","Previous set":"上一组","Next set":"下一组","Last time":"上次训练","Last":"最近","Your lifts":"你的训练数据","Your requests":"你的要求","Requests":"训练要求","Anything else?":"还有其他要求吗？","What to train":"训练内容","Training goal":"训练目标","Intensity":"训练强度","Build workout":"生成训练计划","Build my workout":"生成我的训练计划","Build a workout with AI":"使用 AI 生成训练计划","Building your workout…":"正在生成训练计划…","Building your next workout…":"正在生成下一次训练…","Build next workout: {x}, based on {x}":"根据 {x}，生成下一次训练：{x}","Warm-up":"热身","Cool-down":"整理放松","Focus next":"下次重点","Recovery":"恢复情况","Next workout":"下一次训练","Up next":"接下来","Do {x} next":"下一步：{x}","Connect the AI coach.":"连接 AI 教练。","Turn on AI":"启用 AI","AI coach":"AI 教练","AI settings":"AI 设置","API key":"API 密钥","Get a key from Claude or OpenAI":"从 Claude 或 OpenAI 获取 API 密钥","Add a Claude or OpenAI key in AI settings. It stays in this iPhone's Keychain and is only sent to that provider.":"在 AI 设置中添加 Claude 或 OpenAI 密钥。密钥保存在此 iPhone 的钥匙串中，只会发送给对应服务商。","Add a Claude or OpenAI key in AI settings (Train tab, bottom) for AI-written posts in any tone.":"在 AI 设置中添加 Claude 或 OpenAI 密钥，即可用不同风格生成训练动态。","Paste it in AI settings":"请粘贴到 AI 设置中","Test connection":"测试连接","Test the connection":"测试连接","Send test":"发送测试","Model":"模型","Use {x}":"使用 {x}","In use":"使用中","Not set":"未设置","Add key":"添加密钥","Change key":"更换密钥","Remove":"移除","Reset":"重置","Reset counters":"重置计数","Confirm reset":"确认重置","Confirm":"确认","Keys, models and token usage":"密钥、模型与 Token 用量","Token usage":"Token 用量","No AI requests yet.":"暂时没有 AI 请求记录。","Tokens per day, last 14 days":"最近 14 天每日 Token 用量","Default Strava post tone":"Strava 动态默认风格","Strava post":"Strava 动态","New AI caption":"生成新的 AI 文案","Writing a {x} title and description…":"正在撰写{x}标题和描述…","Write another {x} version":"再生成一个{x}版本","Copy title":"复制标题","Copy description":"复制描述","Copy both":"全部复制","Yes, share":"是，分享","No thanks":"不了，谢谢","Help improve Go2FGym?":"帮助改进 Go2FGym？","Anonymous usage":"匿名使用统计","Privacy":"隐私","Appearance":"外观","Colours":"颜色","Layout":"布局","Text size":"文字大小","Headline font":"标题字体","Changes apply right away and are kept on this iPhone.":"更改会立即生效，并保存在此 iPhone 上。","The app redraws in this unit when you close Settings":"关闭设置后，应用会按此单位重新显示","Equipment you have":"你拥有的器械","Equipment you own. Exercises for it appear in the library.":"选择你拥有的器械，对应动作会显示在动作库中。","Set up your gym":"设置你的健身房","Download library":"下载动作库","Update library":"更新动作库","Download photos for new equipment":"下载新器械对应的动作图片","Update available":"有可用更新","Update now":"立即更新","Updates":"更新","Check for updates now":"立即检查更新","Later":"稍后","Later, remind me in 2 days":"稍后，2 天后提醒","New version {x}":"发现新版本 {x}","Start-up log":"启动日志","What happened the last times Go2FGym opened":"Go2FGym 最近几次启动情况","Disclaimer":"免责声明","I understand and accept":"我已阅读并接受","Train at your own risk":"训练风险由你自行承担","You use this app and do these exercises entirely at your own risk.":"使用本应用及进行相关训练的风险由你自行承担。","The exercise data comes from a third-party public-domain source and may contain mistakes.":"动作数据来自第三方公共领域数据源，可能存在错误。","Use a weight you can control with good form, and stop if anything hurts. You train at your own risk.":"选择自己能够规范控制的重量；如有疼痛请立即停止。训练风险由你自行承担。","Source: free-exercise-db on GitHub, released into the public domain.":"数据来源：GitHub 上的 free-exercise-db，已发布至公共领域。","Inspired by":"灵感来源","About blueprints":"关于设计蓝图","Built with":"构建说明","Check":"检查","Close Go2FGym and open it again. If it keeps happening, run the installer once more.":"关闭 Go2FGym 后重新打开。如果问题仍然存在，请重新运行安装程序。","Loading your workouts…":"正在加载训练数据…","Loading…":"加载中…","Still loading…":"仍在加载…","Workout in progress":"训练进行中","Back to the workout":"返回训练","Go to workout":"前往本次训练","Repeat this workout":"重复本次训练","Export CSV":"导出 CSV","Today":"今天","Out":"结束","In":"开始","Time":"时间","Rest":"休息","Skip":"跳过","Skip the rest":"跳过休息","Rest 30 seconds longer":"休息再延长 30 秒","Decrease":"减少","Increase":"增加","Less weight":"减轻重量","More weight":"增加重量","Fewer reps":"减少次数","More reps":"增加次数","Complete {x}":"完成 {x}","Set {x} reps":"设置第 {x} 组次数","Set {x} weight in {x}":"设置第 {x} 组重量（{x}）","Remove set {x}":"移除第 {x} 组","Drag {x} to reorder":"拖动 {x} 以调整顺序","Tap a day with dots to see the workout.":"点击带有圆点的日期查看训练记录。","Dots show the muscle groups trained that day; numbers count training days this month.":"圆点代表当天训练的肌群；数字代表本月训练天数。","Finished workouts show up here, with every set you logged.":"已完成的训练会显示在这里，包括记录的每一组。","Log a few workouts and your trends show up here: weekly volume by muscle group, balance, and your best lifts.":"记录几次训练后，这里会显示肌群每周训练量、肌群平衡和最佳训练表现。","Muscle balance, last 4 weeks":"最近 4 周肌群平衡","Sets per week":"每周组数","Sets per week for the last 12 weeks, stacked by muscle group":"最近 12 周各肌群每周训练组数","Working sets per muscle group, and days since you last trained it. Most due:":"各肌群有效训练组数，以及距离上次训练的天数。最需要训练：","Works":"主要训练肌群","Also helps":"辅助训练肌群","How to do it":"动作要领","First time logging this one.":"这是第一次记录该动作。","Last time, {x}: {x}":"上次训练（{x}）：{x}","Analyzed by AI coach":"由 AI 教练分析","Accepted {x}.":"已接受 {x}。","The library updates when you close Settings; photos need a download":"关闭设置后动作库会更新；图片需要单独下载","Keep this screen open until it finishes. Photos already downloaded are skipped next time.":"请保持此页面打开，直到下载完成。下次会跳过已下载的图片。","This usually takes a few seconds. Tap Settings to change the choices.":"通常只需几秒钟。点击设置可更改选项。","That’s it: these turn on at once":"完成后，这些功能会立即启用","Keys stay in this iPhone’s Keychain. Only the provider marked “In use” is called.":"密钥保存在此 iPhone 的钥匙串中。只有标记为“使用中”的服务商会被调用。","You'll only be asked once. The full text is always available from the Train screen.":"此问题只会询问一次。你可以随时在训练页面查看完整说明。","You have {x}{x}. Here’s what you get:":"当前版本：{x}{x}。本次更新包括：","You have Go2FGym {x}. New versions come through the App Store (or TestFlight).":"当前使用 Go2FGym {x}。新版本通过 App Store（或 TestFlight）提供。","Add an AI key and these switch on:":"添加 AI 密钥即可启用以下功能：","Template — no AI":"训练模板 — 未使用 AI","Feature":"功能","About {x} min, {x}, {x}.":"约 {x} 分钟，{x}，{x}。","GO2FGYM LIVE":"GO2FGYM 实时训练","LIFTED {x}! {x}":"累计举起 {x}！{x}","Pick. Lift. Log.":"选择 · 训练 · 记录","Go2FGym. Pick. Lift. Log.":"Go2FGym：选择 · 训练 · 记录","Body":"身体","Best set per workout as an estimated one-rep max (reps for bodyweight moves). Tap one for details.":"每次训练的最佳表现会换算为估算 1RM（自重动作显示次数）。点击条目查看详情。","Between sets:":"组间休息：","Exercise page ›":"动作详情 ›","Gym":"健身房","It goes back to not done":"将其恢复为未完成","List":"列表","Optional, e.g. lower back is a bit sore, or I want to get better at bench press":"可选，例如：下背部有些酸痛，或希望提高卧推表现。","Start and add exercises":"开始并添加动作","Tap Update library to download them.":"点击「更新动作库」下载图片。","Tap ✓ after each set and the green circle to complete an exercise; drag ⠿ to reorder.":"每组完成后点击 ✓；点击绿色圆圈完成动作；拖动 ⠿ 可以调整顺序。","What AI does":"AI 功能","Yesterday":"昨天","This week":"本周","No workouts yet this week.":"本周还没有训练记录。","No workouts yet. Tap to start one.":"还没有训练记录。点击开始训练。","Clear all":"全部清除","Pick a muscle group":"选择一个训练肌群","This week:":"本周：","Updated":"更新于","Tap to open":"点击打开","Nothing to show yet.":"暂无内容。"},"terms":{"chest":"胸部","back":"背部","legs":"腿部","shoulders":"肩部","arms":"手臂","glutes":"臀部","core":"核心","quadriceps":"股四头肌","hamstrings":"腘绳肌","calves":"小腿","adductors":"大腿内收肌","abductors":"大腿外展肌","lats":"背阔肌","middle back":"中背部","lower back":"下背部","traps":"斜方肌","neck":"颈部","biceps":"肱二头肌","triceps":"肱三头肌","forearms":"前臂","abdominals":"腹肌","body only":"徒手","bodyweight":"自重","dumbbell":"哑铃","barbell":"杠铃","kettlebells":"壶铃","kettlebell":"壶铃","bands":"弹力带","e-z curl bar":"曲杆","medicine ball":"药球","exercise ball":"健身球","foam roll":"泡沫轴","cable":"绳索器械","machine":"固定器械","other":"其他","strength":"力量训练","stretching":"拉伸","plyometrics":"增强式训练","cardio":"有氧训练","powerlifting":"力量举","easy":"轻松","moderate":"中等","hard":"高强度","light":"轻量","olympic weightlifting":"奥林匹克举重","strongman":"大力士训练"},"exercises":{"3_4_Sit-Up":{"sourceName":"3/4 Sit-Up","name":"四分之三仰卧起坐","instructions":["仰卧地面，固定双脚，双膝弯曲。","双手放在头后或头部两侧，背部贴地，作为起始姿势。","屈髋并卷曲脊柱，将躯干抬向膝部。","顶端躯干与地面垂直，再缓慢下降至全程的四分之三处。","按建议次数重复。"],"instructionStatus":"complete"},"90_90_Hamstring":{"sourceName":"90/90 Hamstring","name":"90/90腘绳肌动态拉伸","instructions":["仰卧，一条腿伸直平放。","另一侧髋关节和膝关节均屈曲90°，必要时用手扶住大腿，作为起始姿势。","向上伸直小腿，顶端短暂停顿，再回到起始姿势。","重复10–20次，换另一条腿。"],"instructionStatus":"complete"},"Ab_Crunch_Machine":{"sourceName":"Ab Crunch Machine","name":"器械卷腹","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Ab_Roller":{"sourceName":"Ab Roller","name":"腹肌滚轮","instructions":[null,null,null,null],"instructionStatus":"pending"},"Adductor":{"sourceName":"Adductor","name":"泡沫轴大腿内收肌放松","instructions":["俯卧，将一侧大腿放在泡沫轴上。","转动腿部，使泡沫轴接触大腿内侧，在可耐受的范围内将重量移到泡沫轴上。","尽量放松大腿内侧肌肉，在髋部与膝部之间滚动，遇到紧张点停留10–30秒。换另一侧重复。"],"instructionStatus":"complete"},"Adductor_Groin":{"sourceName":"Adductor/Groin","name":"辅助腹股沟拉伸","instructions":["仰卧，双脚向上抬起。","请同伴扶住双脚或踝部，在可控范围内向两侧打开双腿，作为起始姿势。","尝试并拢双腿，保持至少10秒，由同伴提供适度阻力，使双腿不移动。","放松腿部肌肉，让同伴缓慢将双腿向外打开至舒适的拉伸幅度。及时告知同伴拉伸程度，避免过度拉伸或受伤。"],"instructionStatus":"complete"},"Advanced_Kettlebell_Windmill":{"sourceName":"Advanced Kettlebell Windmill","name":"进阶壶铃风车式","instructions":[null,null,null,null],"instructionStatus":"pending"},"Air_Bike":{"sourceName":"Air Bike","name":"仰卧交替蹬车卷腹","instructions":["仰卧地面，下背部贴地，双手放在头部两侧。不要拉扯颈部，将肩部抬离地面进入卷腹姿势。","抬起双膝，使大腿大致垂直于地面、小腿与地面平行。","缓慢模拟蹬车动作，右腿向前伸展，左膝向内收，同时呼气向左侧卷腹，使右肘靠近左膝。","吸气，回到起始姿势。","换另一侧，左肘靠近右膝，同时呼气。","左右交替，直至两侧完成建议次数。"],"instructionStatus":"complete"},"All_Fours_Quad_Stretch":{"sourceName":"All Fours Quad Stretch","name":"四点跪姿股四头肌拉伸","instructions":["双手双膝支撑地面，抬起一侧小腿，用手握住该侧脚部。","握住脚或踝关节，保持膝关节屈曲，拉伸股四头肌及髋屈肌。","轻轻伸髋，使髋部朝地面方向移动，保持10–20秒后换侧。"],"instructionStatus":"complete"},"Alternate_Hammer_Curl":{"sourceName":"Alternate Hammer Curl","name":"交替锤式弯举","instructions":["自然站立，双手各持一只哑铃，手臂垂于身体两侧，肘部靠近躯干。","掌心朝向身体，保持躯干直立，作为起始姿势。","保持上臂固定，呼气并弯举右侧哑铃，直到肱二头肌充分收缩、哑铃到达肩部高度；顶端停留一秒并挤压肱二头肌。","吸气，缓慢将哑铃放回起始位置。","换左手重复该动作。","按建议次数左右交替完成。"],"instructionStatus":"complete"},"Alternate_Heel_Touchers":{"sourceName":"Alternate Heel Touchers","name":"交替摸脚跟卷腹","instructions":["仰卧地面，双膝弯曲，双脚踩地，间距约45–60厘米，双臂伸直置于身体两侧。","呼气，向右前方卷腹约8–10厘米，右手触碰右脚跟，保持收缩一秒。","吸气，缓慢回到起始姿势。","呼气，向左前方卷腹约8–10厘米，左手触碰左脚跟并停留一秒，再吸气还原。左右各一次算一次。","左右交替至规定次数。"],"instructionStatus":"complete"},"Alternate_Incline_Dumbbell_Curl":{"sourceName":"Alternate Incline Dumbbell Curl","name":"交替上斜哑铃弯举","instructions":[null,null,null,"换左手重复该动作，左右各完成一次算一次。","按建议次数左右交替完成。"],"instructionStatus":"partial"},"Alternate_Leg_Diagonal_Bound":{"sourceName":"Alternate Leg Diagonal Bound","name":"交替斜向跨跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Alternating_Cable_Shoulder_Press":{"sourceName":"Alternating Cable Shoulder Press","name":"交替绳索肩推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Alternating_Deltoid_Raise":{"sourceName":"Alternating Deltoid Raise","name":"交替侧平举","instructions":[null,"肘部微屈，将重量沿身体前方抬至肩部高度，避免摆动或借力。",null,null,null],"instructionStatus":"partial"},"Alternating_Floor_Press":{"sourceName":"Alternating Floor Press","name":"交替地板卧推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Alternating_Hang_Clean":{"sourceName":"Alternating Hang Clean","name":"交替悬垂翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。",null,null],"instructionStatus":"partial"},"Alternating_Kettlebell_Press":{"sourceName":"Alternating Kettlebell Press","name":"交替壶铃推举","instructions":["将两只壶铃翻至肩部位置。通过伸展双腿和髋部，将壶铃拉向肩部，同时翻转手腕。",null,null],"instructionStatus":"partial"},"Alternating_Kettlebell_Row":{"sourceName":"Alternating Kettlebell Row","name":"交替壶铃划船","instructions":[null,null,null],"instructionStatus":"pending"},"Alternating_Renegade_Row":{"sourceName":"Alternating Renegade Row","name":"交替俯身支撑划船","instructions":[null,null,null],"instructionStatus":"pending"},"Ankle_Circles":{"sourceName":"Ankle Circles","name":"踝关节绕环","instructions":["扶住深蹲架等稳固物体保持平衡。","将右脚抬离地面约5厘米，以大脚趾画圈带动踝关节旋转，一圈算一次，保持自然呼吸。","右脚完成后，换左脚重复。"],"instructionStatus":"complete"},"Ankle_On_The_Knee":{"sourceName":"Ankle On The Knee","name":"仰卧4字臀部拉伸","instructions":["仰卧，屈膝，双脚踩地。","将一侧脚踝搭在另一侧膝盖上。","双手抱住下方腿的大腿或膝部，将双腿拉向胸前，放松颈肩。保持10–20秒后换侧。"],"instructionStatus":"complete"},"Anterior_Tibialis-SMR":{"sourceName":"Anterior Tibialis-SMR","name":"胫骨前肌筋膜放松","instructions":["坐在地面，双膝弯曲，双脚踩地。","使用肌肉按摩滚轮或滚棒，对小腿前外侧肌肉施加适度压力。从膝下滚动至踝上，避开骨性突起，紧张点停留10–30秒，换侧重复。"],"instructionStatus":"complete"},"Anti-Gravity_Press":{"sourceName":"Anti-Gravity Press","name":"反重力推举","instructions":["将杠铃放在上斜凳头端后方的地面上。",null,null,null],"instructionStatus":"partial"},"Arm_Circles":{"sourceName":"Arm Circles","name":"手臂绕环","instructions":["站立，双臂向两侧伸直，与地面平行、与躯干呈90°。","双臂缓慢画直径约30厘米的圆，保持自然呼吸。","持续约10秒，然后反方向绕环。"],"instructionStatus":"complete"},"Arnold_Dumbbell_Press":{"sourceName":"Arnold Dumbbell Press","name":"阿诺德哑铃推举","instructions":["坐在带靠背的训练凳上，双手持哑铃于上胸前，掌心朝向自己，屈肘并将上臂靠近躯干，类似弯举的顶端姿势。","向上推起哑铃，同时转动手腕，使掌心逐渐朝前。","呼气，继续上推至双臂在头顶充分伸展。","顶端停留一秒，吸气缓慢下放，同时反向转动手腕，使掌心重新朝向身体。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Around_The_Worlds":{"sourceName":"Around The Worlds","name":"哑铃环绕飞鸟","instructions":[null,null,null],"instructionStatus":"pending"},"Atlas_Stone_Trainer":{"sourceName":"Atlas Stone Trainer","name":"阿特拉斯石训练","instructions":[null,null,null,null],"instructionStatus":"pending"},"Atlas_Stones":{"sourceName":"Atlas Stones","name":"阿特拉斯石搬运","instructions":[null,null,null,null],"instructionStatus":"pending"},"Axle_Deadlift":{"sourceName":"Axle Deadlift","name":"粗杆硬拉","instructions":[null,null,"杠铃经过膝盖后，主动向后拉杠，同时夹紧肩胛骨并将髋部向前顶。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"partial"},"Back_Flyes_-_With_Bands":{"sourceName":"Back Flyes - With Bands","name":"弹力带反向飞鸟","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Backward_Drag":{"sourceName":"Backward Drag","name":"倒向拖拽","instructions":[null,null],"instructionStatus":"pending"},"Backward_Medicine_Ball_Throw":{"sourceName":"Backward Medicine Ball Throw","name":"药球后抛","instructions":[null,null,null,null],"instructionStatus":"pending"},"Balance_Board":{"sourceName":"Balance Board","name":"平衡板训练","instructions":[null,null,null],"instructionStatus":"pending"},"Ball_Leg_Curl":{"sourceName":"Ball Leg Curl","name":"健身球腿弯举","instructions":[null,null,null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"Band_Assisted_Pull-Up":{"sourceName":"Band Assisted Pull-Up","name":"弹力带辅助引体向上","instructions":[null,null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"Band_Good_Morning":{"sourceName":"Band Good Morning","name":"弹力带早安式体前屈","instructions":[null,null,null],"instructionStatus":"pending"},"Band_Good_Morning_Pull_Through":{"sourceName":"Band Good Morning (Pull Through)","name":"弹力带早安式髋铰链","instructions":[null,null,null],"instructionStatus":"pending"},"Band_Hip_Adductions":{"sourceName":"Band Hip Adductions","name":"弹力带髋内收","instructions":[null,null,null,null,null,"换另一侧。"],"instructionStatus":"partial"},"Band_Pull_Apart":{"sourceName":"Band Pull Apart","name":"弹力带反向拉开","instructions":[null,null,null,null],"instructionStatus":"pending"},"Band_Skull_Crusher":{"sourceName":"Band Skull Crusher","name":"弹力带仰卧臂屈伸","instructions":[null,null,null],"instructionStatus":"pending"},"Barbell_Ab_Rollout":{"sourceName":"Barbell Ab Rollout","name":"杠铃腹肌滚轮","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Ab_Rollout_-_On_Knees":{"sourceName":"Barbell Ab Rollout - On Knees","name":"跪姿杠铃腹肌滚轮","instructions":[null,null,null,null],"instructionStatus":"pending"},"Barbell_Bench_Press_-_Medium_Grip":{"sourceName":"Barbell Bench Press - Medium Grip","name":"杠铃平板卧推","instructions":["仰卧在平板凳上，采用中等握距握住杠铃；双臂伸直，将杠铃从架上取下并稳定在胸部上方。","吸气，缓慢下放杠铃，直到杠铃轻触胸部中段。","短暂停顿后呼气，将杠铃推回起始位置，顶部收紧胸肌。","下放过程尽量控制得比推起过程更慢。","完成计划次数后，将杠铃安全放回支架。"],"instructionStatus":"complete"},"Barbell_Curl":{"sourceName":"Barbell Curl","name":"杠铃弯举","instructions":["站直，双手以肩宽反握杠铃，掌心朝前，肘部靠近躯干，作为起始姿势。","保持上臂固定，呼气并收缩肱二头肌，将杠铃向前上方弯举，仅前臂移动。","弯举至肱二头肌充分收缩、杠铃接近肩部高度，顶峰保持一秒。","吸气，缓慢将杠铃放回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Curls_Lying_Against_An_Incline":{"sourceName":"Barbell Curls Lying Against An Incline","name":"上斜凳仰卧杠铃弯举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Deadlift":{"sourceName":"Barbell Deadlift","name":"杠铃硬拉","instructions":["站在杠铃前方，双脚约与髋同宽。","屈髋屈膝并保持背部稳定，双手以适当握距握住杠铃。","蹬地伸膝，同时伸髋站起；杠铃沿身体附近移动，顶部站直并保持躯干稳定。","屈髋屈膝，控制杠铃沿身体下放，直到杠铃片回到地面。","按计划次数重复，整个过程避免借助惯性。"],"instructionStatus":"complete"},"Barbell_Full_Squat":{"sourceName":"Barbell Full Squat","name":"杠铃全蹲","instructions":[null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Glute_Bridge":{"sourceName":"Barbell Glute Bridge","name":"杠铃臀桥","instructions":[null,null,null],"instructionStatus":"pending"},"Barbell_Guillotine_Bench_Press":{"sourceName":"Barbell Guillotine Bench Press","name":"杠铃断头台卧推","instructions":[null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Barbell_Hack_Squat":{"sourceName":"Barbell Hack Squat","name":"杠铃哈克深蹲","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Hip_Thrust":{"sourceName":"Barbell Hip Thrust","name":"杠铃臀推","instructions":["坐在地面，身后放置训练凳，杠铃横放在双腿上；可使用杠铃垫减轻髋部压力。","将杠铃滚动至髋部正上方，向后倚靠训练凳，使肩胛骨靠近凳面上缘。","双脚蹬地并伸展髋部，将髋部向上推起；由肩胛骨和双脚支撑身体，达到顶端后控制下放，回到起始位置。"],"instructionStatus":"complete"},"Barbell_Incline_Bench_Press_-_Medium_Grip":{"sourceName":"Barbell Incline Bench Press - Medium Grip","name":"杠铃上斜卧推（中握距）","instructions":[null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Barbell_Incline_Shoulder_Raise":{"sourceName":"Barbell Incline Shoulder Raise","name":"杠铃上斜肩部平举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Lunge":{"sourceName":"Barbell Lunge","name":"杠铃弓步蹲","instructions":[null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,"呼气，以脚跟发力蹬地，回到起始位置。","按建议次数完成后，换左腿重复。"],"instructionStatus":"partial"},"Barbell_Rear_Delt_Row":{"sourceName":"Barbell Rear Delt Row","name":"杠铃后三角肌划船","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Rollout_from_Bench":{"sourceName":"Barbell Rollout from Bench","name":"凳上杠铃腹肌滚轮","instructions":[null,null,null],"instructionStatus":"pending"},"Barbell_Seated_Calf_Raise":{"sourceName":"Barbell Seated Calf Raise","name":"坐姿杠铃提踵","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Shoulder_Press":{"sourceName":"Barbell Shoulder Press","name":"坐姿杠铃肩推","instructions":["在深蹲架内坐在带靠背的训练凳上，将杠铃架调至头部略上方的高度，双手正握杠铃，掌心朝前。","将杠铃取下并推至头顶上方，控制杠铃位于头部略前方，建立稳定的推举姿势。","吸气，缓慢将杠铃下放至肩部高度。","呼气，将杠铃向上推回。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Shrug":{"sourceName":"Barbell Shrug","name":"杠铃耸肩","instructions":["双脚与肩同宽站立，双手正握杠铃于身体前方，掌心朝向大腿，握距略宽于肩；必要时可使用助力带。","呼气，尽可能向上耸肩，顶峰保持一秒，不要借助肱二头肌弯举杠铃。","吸气，缓慢放低肩部回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Barbell_Shrug_Behind_The_Back":{"sourceName":"Barbell Shrug Behind The Back","name":"杠铃背后耸肩","instructions":[null,null,"吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Side_Bend":{"sourceName":"Barbell Side Bend","name":"杠铃侧屈","instructions":[null,"保持背部挺直、抬头，只从腰部向右侧屈，尽可能向右弯曲。侧屈时吸气，保持一秒，再呼气回到起始姿势。注意：身体其他部位保持稳定。","然后向左侧屈，重复动作。保持一秒，再回到起始姿势。","按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Side_Split_Squat":{"sourceName":"Barbell Side Split Squat","name":"杠铃侧向分腿蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Barbell_Squat":{"sourceName":"Barbell Squat","name":"杠铃深蹲","instructions":["建议在深蹲架内进行。将杠铃架调整到略低于肩部的位置，确认重量和安全设置后再开始。","杠铃置于上背部，双手握杆，蹬地站起并从支架中取出杠铃。","双脚约与肩同宽，脚尖略微外展，保持躯干稳定、背部自然挺直。","屈髋屈膝缓慢下蹲，膝盖方向与脚尖一致，在自身活动度允许的范围内控制深度。","脚跟和全脚掌稳定蹬地，伸髋伸膝站起，回到起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Barbell_Squat_To_A_Bench":{"sourceName":"Barbell Squat To A Bench","name":"杠铃箱式深蹲","instructions":[null,null,null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。","离开深蹲架，双脚采用与肩同宽的中等站距，脚尖略微外展。始终抬头目视前方，避免低头导致失去平衡，同时保持背部挺直。这是起始姿势。（此处以中等站距为例，可根据训练目标选择宽站距或窄站距。）",null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Barbell_Step_Ups":{"sourceName":"Barbell Step Ups","name":"杠铃踏台阶","instructions":[null,"将右脚放在垫高平台上，通过伸展右侧髋关节和膝关节踏上平台。主要用脚跟发力，将身体抬起，再将左脚也放到平台上。上台发力时呼气。","吸气，屈曲右侧髋关节和膝关节，先用左腿向下踏回地面。随后将右脚放回左脚旁，恢复站立姿势。","右腿完成建议次数后，换左腿重复。"],"instructionStatus":"partial"},"Barbell_Walking_Lunge":{"sourceName":"Barbell Walking Lunge","name":"杠铃行走弓步蹲","instructions":[null,"单腿向前迈步，屈膝下沉髋部，直到后侧膝盖几乎触地。保持躯干直立，前侧膝盖位于脚掌上方。","以前侧脚跟蹬地，同时伸展双膝，站起回到起始姿势。","后侧脚向前迈步，在另一侧重复弓步蹲。"],"instructionStatus":"partial"},"Battling_Ropes":{"sourceName":"Battling Ropes","name":"战绳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Bear_Crawl_Sled_Drags":{"sourceName":"Bear Crawl Sled Drags","name":"熊爬拖雪橇","instructions":[null,null],"instructionStatus":"pending"},"Behind_Head_Chest_Stretch":{"sourceName":"Behind Head Chest Stretch","name":"辅助头后胸部拉伸","instructions":["坐直于地面，同伴站在身后。","双手放于头后，肘部向后打开，由同伴扶住双肘。","保持双手在头后，轻轻尝试向前收肘至少10秒，同伴提供阻力使肘部保持不动。","放松肌肉，由同伴轻轻向后拉肘至舒适幅度。及时沟通，避免过度拉伸。"],"instructionStatus":"complete"},"Bench_Dips":{"sourceName":"Bench Dips","name":"凳上臂屈伸","instructions":["背对稳固训练凳，双手约与肩同宽撑住凳边，双臂伸直，双腿向前伸展。","吸气，屈肘缓慢下降身体，原动作建议肘部夹角略小于90°；以肩部舒适、能够控制的幅度为限，肘部靠近身体，前臂朝下。","收缩肱三头肌，伸肘将身体推回起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Bench_Jump":{"sourceName":"Bench Jump","name":"越凳跳","instructions":["在身体前方约30–60厘米处放置稳固箱凳，双脚与肩同宽站立。","略微下蹲准备起跳，同时向后摆臂。","快速伸展髋、膝、踝关节向上跳起，双臂向前上方摆动。","跳过箱凳，屈膝落地，用双腿缓冲冲击。","转身面向相反方向，跳回箱凳另一侧。"],"instructionStatus":"complete"},"Bench_Press_-_Powerlifting":{"sourceName":"Bench Press - Powerlifting","name":"力量举卧推","instructions":[null,null,null,"杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"partial"},"Bench_Press_-_With_Bands":{"sourceName":"Bench Press - With Bands","name":"弹力带卧推","instructions":[null,null,null,"双手调整至与肩同宽后，向前旋转手腕，使掌心朝外，作为起始姿势。",null,null,"按照训练计划规定的次数重复该动作。"],"instructionStatus":"partial"},"Bench_Press_with_Chains":{"sourceName":"Bench Press with Chains","name":"链条卧推","instructions":[null,null,"从架上取下杠铃时不要让肩部前伸。用力握紧杠铃，想象将杠铃向两侧拉开。将杠铃下放至下胸部或上腹部，始终保持杠铃、手腕和肘部处于同一直线。","杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"partial"},"Bench_Sprint":{"sourceName":"Bench Sprint","name":"凳上冲刺跑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Bent-Arm_Barbell_Pullover":{"sourceName":"Bent-Arm Barbell Pullover","name":"屈臂杠铃上拉","instructions":[null,null,null,null,"在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"partial"},"Bent-Arm_Dumbbell_Pullover":{"sourceName":"Bent-Arm Dumbbell Pullover","name":"屈臂哑铃上拉","instructions":["将一只哑铃竖直放在平板凳上。","确保哑铃稳固放在凳子上方，身体横向垂直于凳面躺下，只有肩部支撑在凳面上，形成十字姿势。髋部低于凳面，双膝弯曲，双脚稳固踩地，头部悬于凳子外。",null,null,"沿下放时的弧线将哑铃抬回起始位置，完成时呼气。","在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"partial"},"Bent-Knee_Hip_Raise":{"sourceName":"Bent-Knee Hip Raise","name":"屈膝反向卷腹","instructions":["仰卧地面，双臂放于身体两侧。","双膝弯曲约75°，双脚抬离地面约5厘米。","保持屈膝角度，收缩下腹，将膝盖拉向身体，同时骨盆后卷使臀部离地。呼气，终点双膝位于胸部上方。","顶端收腹一秒，吸气缓慢还原，全程控制动作。","按建议次数重复。"],"instructionStatus":"complete"},"Bent_Over_Barbell_Row":{"sourceName":"Bent Over Barbell Row","name":"杠铃俯身划船","instructions":["双手正握杠铃，膝盖微屈，从髋部向前俯身，保持背部自然挺直，直到躯干接近与地面平行。","保持躯干稳定，呼气并将杠铃拉向身体，肘部贴近身体。","在顶部挤压背部肌群，短暂停顿后吸气，缓慢将杠铃放回起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench":{"sourceName":"Bent Over Dumbbell Rear Delt Raise With Head On Bench","name":"头靠凳俯身哑铃反向飞鸟","instructions":["双手各持哑铃站立，面前放置上斜凳。","保持腰背自然曲线，屈髋前倾至额头轻靠凳面、躯干接近水平。双臂自然垂下，掌心相对。","保持躯干不动、肘部微屈，呼气将哑铃向两侧抬起至手臂接近水平；不要摆动躯干或刻意把手臂拉向后方。","顶峰收缩一秒，缓慢下放哑铃。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Bent_Over_Low-Pulley_Side_Lateral":{"sourceName":"Bent Over Low-Pulley Side Lateral","name":"俯身低位绳索侧平举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Bent_Over_One-Arm_Long_Bar_Row":{"sourceName":"Bent Over One-Arm Long Bar Row","name":"俯身单臂长杠划船","instructions":["在奥林匹克杠铃的一端加装重量，并将另一端固定在墙角，或用重物压住，防止杠铃向后滑动。","向前屈髋，使躯干尽量接近与地面平行，膝盖微屈。",null,null,"缓慢将杠铃下放至起始位置，充分拉伸背阔肌。注意：不要让杠铃片触地。为了获得更大的活动幅度，建议使用较小直径的杠铃片。","按建议次数完成后，换另一侧手臂。"],"instructionStatus":"partial"},"Bent_Over_Two-Arm_Long_Bar_Row":{"sourceName":"Bent Over Two-Arm Long Bar Row","name":"俯身双臂长杠划船","instructions":["在奥林匹克杠铃的一端加装重量，并将另一端固定在墙角，或用重物压住，防止杠铃向后滑动。","向前屈髋，使躯干尽量接近与地面平行，膝盖微屈。",null,null,"缓慢将杠铃下放至起始位置，充分拉伸背阔肌。注意：不要让杠铃片触地。为了获得更大的活动幅度，建议使用较小直径的杠铃片。","按建议次数重复。"],"instructionStatus":"partial"},"Bent_Over_Two-Dumbbell_Row":{"sourceName":"Bent Over Two-Dumbbell Row","name":"双哑铃俯身划船","instructions":["双手各持一只哑铃，掌心朝向身体；膝盖微屈，从髋部俯身并保持背部挺直。","保持躯干不晃动，将哑铃沿身体两侧向上拉，肘部靠近身体。","在顶端收紧背部并短暂停顿，然后缓慢下放哑铃。","按计划次数重复。"],"instructionStatus":"complete"},"Bent_Over_Two-Dumbbell_Row_With_Palms_In":{"sourceName":"Bent Over Two-Dumbbell Row With Palms In","name":"俯身双哑铃对握划船","instructions":[null,null,"吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Bent_Press":{"sourceName":"Bent Press","name":"屈体推举","instructions":[null,null,null],"instructionStatus":"pending"},"Bicycling":{"sourceName":"Bicycling","name":"骑行","instructions":["坐上自行车，根据身高调整座椅高度。"],"instructionStatus":"complete"},"Bicycling_Stationary":{"sourceName":"Bicycling, Stationary","name":"固定式健身车","instructions":["坐上健身车，根据身高调整座椅高度。","选择所需训练模式，必要时先踩踏启动设备。可选手动模式或预设程序；通常可输入年龄和体重估算热量消耗。训练中可调整阻力，并通过把手上的心率传感器辅助控制强度。"],"instructionStatus":"complete"},"Board_Press":{"sourceName":"Board Press","name":"木板卧推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Body-Up":{"sourceName":"Body-Up","name":"前臂支撑转直臂支撑","instructions":["进入前臂平板支撑姿势，脚尖和前臂撑地，躯干保持直线，前臂间距约与肩同宽。","手掌用力撑地，同时伸展肘关节，将身体推起，保持躯干稳定。","控制屈肘，缓慢将前臂放回地面。","重复动作。"],"instructionStatus":"complete"},"Body_Tricep_Press":{"sourceName":"Body Tricep Press","name":"自重肱三头肌臂屈伸","instructions":["将横杆稳固固定在胸部高度。","双手与肩同宽握杆，后退约1–2米，双脚并拢、双臂伸直，使身体斜靠横杆。","屈肘，将身体缓慢向横杆靠近。","短暂停顿，再伸肘回到起始姿势。","熟练掌握自重版本后，原动作建议可在肩上增加链条负重。"],"instructionStatus":"complete"},"Bodyweight_Flyes":{"sourceName":"Bodyweight Flyes","name":"自重飞鸟","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Bodyweight_Mid_Row":{"sourceName":"Bodyweight Mid Row","name":"自重反向划船","instructions":[null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"Bodyweight_Squat":{"sourceName":"Bodyweight Squat","name":"徒手深蹲","instructions":["双脚约与肩同宽站立，可将双手放在头后或胸前。","屈髋屈膝，臀部向后向下移动，保持胸部抬起、躯干稳定。","在可控范围内下蹲，然后蹬地站起；膝盖始终朝向脚尖方向。"],"instructionStatus":"complete"},"Bodyweight_Walking_Lunge":{"sourceName":"Bodyweight Walking Lunge","name":"徒手行走弓步蹲","instructions":[null,"单腿向前迈步，屈膝下沉髋部，直到后侧膝盖几乎触地。保持躯干直立，前侧膝盖位于脚掌上方。","以前侧脚跟蹬地，同时伸展双膝，站起回到起始姿势。","后侧脚向前迈步，在另一侧重复弓步蹲。"],"instructionStatus":"partial"},"Bosu_Ball_Cable_Crunch_With_Side_Bends":{"sourceName":"Bosu Ball Cable Crunch With Side Bends","name":"BOSU球绳索侧屈卷腹","instructions":[null,null,null,null,null,null,null,null,null,null],"instructionStatus":"pending"},"Bottoms-Up_Clean_From_The_Hang_Position":{"sourceName":"Bottoms-Up Clean From The Hang Position","name":"悬垂位壶铃底朝上翻举","instructions":[null,null],"instructionStatus":"pending"},"Bottoms_Up":{"sourceName":"Bottoms Up","name":"仰卧举腿抬臀","instructions":["仰卧地面，双腿伸直，双臂放在身体两侧。","屈髋屈膝将双膝收向胸部，再向上伸直双腿至垂直地面；卷动骨盆并抬高臀部，使其离地。","短暂停顿后回到起始姿势。"],"instructionStatus":"complete"},"Box_Jump_Multiple_Response":{"sourceName":"Box Jump (Multiple Response)","name":"连续跳箱","instructions":[null,null,null],"instructionStatus":"pending"},"Box_Skip":{"sourceName":"Box Skip","name":"跳箱踏步","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Box_Squat":{"sourceName":"Box Squat","name":"箱式深蹲","instructions":[null,"先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，完成向上伸展。"],"instructionStatus":"partial"},"Box_Squat_with_Bands":{"sourceName":"Box Squat with Bands","name":"弹力带箱式深蹲","instructions":[null,"先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，动作结束后注意将杠铃安全放回架上。"],"instructionStatus":"partial"},"Box_Squat_with_Chains":{"sourceName":"Box Squat with Chains","name":"链条箱式深蹲","instructions":[null,"安装链条时，先将引导链环绕在杠铃套筒上，再用弹簧扣连接主链。调整引导链长度，确保动作顶端仍有几节链条留在地面。","先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，完成向上伸展。"],"instructionStatus":"partial"},"Brachialis-SMR":{"sourceName":"Brachialis-SMR","name":"肱肌筋膜放松","instructions":["侧卧，上臂外侧贴住泡沫轴，上臂与躯干大致处于同一直线。","抬高髋部，以手臂和双脚支撑体重，在可耐受范围内保持10–30秒，随后换侧。"],"instructionStatus":"complete"},"Bradford_Rocky_Presses":{"sourceName":"Bradford/Rocky Presses","name":"布拉德福德/洛基推举","instructions":[null,null,null,"呼气，将杠铃抬回起始位置。",null,"按建议次数左右交替完成。"],"instructionStatus":"partial"},"Butt-Ups":{"sourceName":"Butt-Ups","name":"前臂支撑提臀","instructions":["进入前臂平板支撑姿势，前臂和肘部撑地，肘关节弯曲90°。","背部略微向上拱起，而不是完全保持直线。","呼气，收紧腹肌，将臀部向上抬高，缩短肋骨与髋部之间的距离，形成高位支撑姿势。","吸气，缓慢下降回起始姿势，避免腰部下塌。","按建议次数重复。"],"instructionStatus":"complete"},"Butt_Lift_Bridge":{"sourceName":"Butt Lift (Bridge)","name":"臀桥","instructions":["仰卧地面，双臂置于身体两侧，双膝弯曲，双脚约与肩同宽。","呼气，主要通过脚跟蹬地抬高髋部，保持背部稳定，顶端停留一秒。","吸气，缓慢回到起始姿势。"],"instructionStatus":"complete"},"Butterfly":{"sourceName":"Butterfly","name":"蝴蝶式拉伸","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Chest_Press":{"sourceName":"Cable Chest Press","name":"绳索胸推","instructions":["调整至合适重量后坐好并握住把手。上臂与躯干约呈45°，抬头挺胸，肘部弯曲约90°。这是起始姿势。",null,null,null],"instructionStatus":"partial"},"Cable_Crossover":{"sourceName":"Cable Crossover","name":"高位绳索夹胸","instructions":["将两侧滑轮调至头部上方，选择合适阻力，双手各握一个把手。","向前迈一步，将双手拉至身体前方，躯干从髋部略向前倾，作为起始姿势。","肘部微屈，吸气，沿弧线向两侧打开双臂，直至胸部有拉伸感。保持躯干及肘部角度稳定，主要通过肩关节完成动作。","呼气，沿原弧线收拢双臂，回到起始位置。","在起始位置停留一秒，然后按计划重复。"],"instructionStatus":"complete"},"Cable_Crunch":{"sourceName":"Cable Crunch","name":"跪姿绳索卷腹","instructions":["跪在装有绳索把手的高位滑轮下方。","双手握住绳索，将手拉至面部两侧。","髋部略微屈曲，让配重带动躯干适度伸展，作为起始姿势。避免腰部过度反弓。","保持髋部相对固定，呼气并收缩腹肌，使躯干卷曲，肘部朝大腿中部移动，保持收缩一秒。","吸气，缓慢恢复起始姿势，全程保持腹肌张力；不要选择大到需要腰部代偿的重量。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Cable_Deadlifts":{"sourceName":"Cable Deadlifts","name":"绳索硬拉","instructions":[null,null,null,null],"instructionStatus":"pending"},"Cable_Hammer_Curls_-_Rope_Attachment":{"sourceName":"Cable Hammer Curls - Rope Attachment","name":"绳索锤式弯举","instructions":["在低位滑轮安装绳索把手，面向器械站立，距离约30厘米。","双手对握绳索，身体直立，腰背保持自然曲线。","肘部靠近身体两侧并保持固定，动作仅由前臂完成，作为起始姿势。","呼气，收缩肱二头肌，将绳索向上弯举至充分屈肘，保持上臂固定。","顶峰收缩一秒后，缓慢还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Cable_Hip_Adduction":{"sourceName":"Cable Hip Adduction","name":"绳索髋内收","instructions":[null,null,null,null,null,"吸气，缓慢回到起始位置。",null],"instructionStatus":"partial"},"Cable_Incline_Pushdown":{"sourceName":"Cable Incline Pushdown","name":"上斜绳索下压","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Incline_Triceps_Extension":{"sourceName":"Cable Incline Triceps Extension","name":"上斜绳索肱三头肌伸展","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Internal_Rotation":{"sourceName":"Cable Internal Rotation","name":"绳索肩内旋","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Cable_Iron_Cross":{"sourceName":"Cable Iron Cross","name":"绳索十字夹胸","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Cable_Judo_Flip":{"sourceName":"Cable Judo Flip","name":"绳索柔道翻转","instructions":[null,null,null,null,"调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"Cable_Lying_Triceps_Extension":{"sourceName":"Cable Lying Triceps Extension","name":"绳索仰卧肱三头肌伸展","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Cable_One_Arm_Tricep_Extension":{"sourceName":"Cable One Arm Tricep Extension","name":"绳索单臂肱三头肌伸展","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Cable_Preacher_Curl":{"sourceName":"Cable Preacher Curl","name":"绳索牧师凳弯举","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Rear_Delt_Fly":{"sourceName":"Cable Rear Delt Fly","name":"绳索反向飞鸟","instructions":[null,null,null,null],"instructionStatus":"pending"},"Cable_Reverse_Crunch":{"sourceName":"Cable Reverse Crunch","name":"绳索反向卷腹","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Cable_Rope_Overhead_Triceps_Extension":{"sourceName":"Cable Rope Overhead Triceps Extension","name":"绳索绳索过顶肱三头肌伸展","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Rope_Rear-Delt_Rows":{"sourceName":"Cable Rope Rear-Delt Rows","name":"绳索后三角肌划船","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Russian_Twists":{"sourceName":"Cable Russian Twists","name":"绳索俄罗斯转体","instructions":[null,null,null,null,null,null,"调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"Cable_Seated_Crunch":{"sourceName":"Cable Seated Crunch","name":"绳索坐姿卷腹","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Seated_Lateral_Raise":{"sourceName":"Cable Seated Lateral Raise","name":"绳索坐姿侧平举","instructions":[null,null,null,null,null,null,null],"instructionStatus":"pending"},"Cable_Shoulder_Press":{"sourceName":"Cable Shoulder Press","name":"绳索肩推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Cable_Shrugs":{"sourceName":"Cable Shrugs","name":"绳索耸肩","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cable_Wrist_Curl":{"sourceName":"Cable Wrist Curl","name":"绳索腕部弯举","instructions":[null,null,null,"吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"partial"},"Calf-Machine_Shoulder_Shrug":{"sourceName":"Calf-Machine Shoulder Shrug","name":"小腿器械肩部耸肩","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Calf_Press":{"sourceName":"Calf Press","name":"小腿推举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Calf_Press_On_The_Leg_Press_Machine":{"sourceName":"Calf Press On The Leg Press Machine","name":"腿举机提踵","instructions":[null,null,null,"吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Calf_Raise_On_A_Dumbbell":{"sourceName":"Calf Raise On A Dumbbell","name":"哑铃提踵","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Calf_Raises_-_With_Bands":{"sourceName":"Calf Raises - With Bands","name":"小腿平举使用弹力带","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Calf_Stretch_Elbows_Against_Wall":{"sourceName":"Calf Stretch Elbows Against Wall","name":"靠墙小腿拉伸（肘撑墙）","instructions":["面向墙壁站立，距离约60厘米。","身体前倾，双前臂撑墙。","尽量保持脚跟贴地，保持10–20秒。可通过调整与墙壁的距离改变拉伸强度。"],"instructionStatus":"complete"},"Calf_Stretch_Hands_Against_Wall":{"sourceName":"Calf Stretch Hands Against Wall","name":"靠墙小腿拉伸（手撑墙）","instructions":["面向墙壁站立，距墙约1米，双脚前后分开。","向前倾，双手撑墙，使后侧脚跟、髋部和头部大致保持直线。","尽量保持后侧脚跟贴地，保持10–20秒后换侧。"],"instructionStatus":"complete"},"Calves-SMR":{"sourceName":"Calves-SMR","name":"泡沫轴小腿放松","instructions":["坐在地面，将泡沫轴置于一侧小腿下方，另一条腿可交叠在其上方，也可踩地分担重量。","双手撑地，抬起臀部，使适度体重压在小腿肌肉上。从膝下滚至踝上，紧张点停留10–30秒，换侧重复。"],"instructionStatus":"complete"},"Car_Deadlift":{"sourceName":"Car Deadlift","name":"汽车硬拉","instructions":[null,null,null,null],"instructionStatus":"pending"},"Car_Drivers":{"sourceName":"Car Drivers","name":"方向盘转动","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Carioca_Quick_Step":{"sourceName":"Carioca Quick Step","name":"卡里奥卡交叉步","instructions":[null,null,null],"instructionStatus":"pending"},"Cat_Stretch":{"sourceName":"Cat Stretch","name":"猫式伸展","instructions":["双手双膝撑地。","收紧腹部，将脊柱、下背部和肩部向上拱起，颈部自然放松，头部下垂。","保持15秒。"],"instructionStatus":"complete"},"Catch_and_Overhead_Throw":{"sourceName":"Catch and Overhead Throw","name":"接球后过顶抛掷","instructions":[null,null,null],"instructionStatus":"pending"},"Chain_Handle_Extension":{"sourceName":"Chain Handle Extension","name":"链条把手伸展","instructions":[null,null,null],"instructionStatus":"pending"},"Chain_Press":{"sourceName":"Chain Press","name":"链条推举","instructions":[null,null,null],"instructionStatus":"pending"},"Chair_Leg_Extended_Stretch":{"sourceName":"Chair Leg Extended Stretch","name":"坐姿伸腿拉伸","instructions":["坐直在椅子上，双手抓住座椅两侧。","抬起一条腿，伸膝的同时勾起脚尖。","缓慢将该腿向外移动至可控幅度，再收回中央并放下。","换另一条腿重复。"],"instructionStatus":"complete"},"Chair_Lower_Back_Stretch":{"sourceName":"Chair Lower Back Stretch","name":"坐姿下背部侧向拉伸","instructions":["坐直在椅子上。","一侧手臂举过头顶，躯干向另一侧弯曲，空闲的手可扶住椅子。","保持10秒，换侧重复。"],"instructionStatus":"complete"},"Chair_Squat":{"sourceName":"Chair Squat","name":"椅子深蹲","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Chair_Upper_Body_Stretch":{"sourceName":"Chair Upper Body Stretch","name":"坐姿上身拉伸","instructions":["坐在椅子边缘，双手向后握住椅背。","伸直双臂，保持背部挺直，身体向前移动直到感到拉伸，保持20–30秒。"],"instructionStatus":"complete"},"Chest_And_Front_Of_Shoulder_Stretch":{"sourceName":"Chest And Front Of Shoulder Stretch","name":"胸部及肩前侧拉伸","instructions":["双腿并拢站立，双手持训练杆或木棍。","握距略宽于肩，掌心向下，将杆持于身体前方。","小心地将杆向上抬起并移至头后，只在肩关节舒适的活动范围内进行。"],"instructionStatus":"complete"},"Chest_Push_from_3_point_stance":{"sourceName":"Chest Push from 3 point stance","name":"三点支撑胸前推球","instructions":[null,null,null],"instructionStatus":"pending"},"Chest_Push_multiple_response":{"sourceName":"Chest Push (multiple response)","name":"胸前连续推球","instructions":[null,null,null,null],"instructionStatus":"pending"},"Chest_Push_single_response":{"sourceName":"Chest Push (single response)","name":"胸前单次推球","instructions":[null,null,null],"instructionStatus":"pending"},"Chest_Push_with_Run_Release":{"sourceName":"Chest Push with Run Release","name":"跑动后胸前推球","instructions":[null,null,null],"instructionStatus":"pending"},"Chest_Stretch_on_Stability_Ball":{"sourceName":"Chest Stretch on Stability Ball","name":"健身球胸部拉伸","instructions":["在健身球旁双手双膝撑地。","将一侧肘部放在球上，手臂向身体侧方打开。","保持肘部在球上，将躯干缓慢下沉至地面方向，保持20–30秒，换另一侧重复。"],"instructionStatus":"complete"},"Childs_Pose":{"sourceName":"Child's Pose","name":"婴儿式","instructions":["双手双膝撑地，双手向前移动。","臀部向后下沉至脚跟方向，手臂沿地面向前延伸，拉伸脊柱。","臀部坐稳后，将双手移至脚旁并放松，让呼吸带动背部起伏，额头放在地面。膝关节有问题时避免该姿势。"],"instructionStatus":"complete"},"Chin-Up":{"sourceName":"Chin-Up","name":"反手引体向上","instructions":["掌心朝向自己，以略窄于肩宽的握距握住单杠。","双臂伸直，躯干尽量直立，腰背保持自然曲线并挺胸。较直立的姿势有助于增加肱二头肌参与。","呼气，屈肘拉起身体，使头部接近单杠高度，肘部靠近身体。保持躯干稳定，避免摆动借力。","顶峰收缩肱二头肌并停留一秒，吸气缓慢下降，直至手臂伸直。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Chin_To_Chest_Stretch":{"sourceName":"Chin To Chest Stretch","name":"下巴贴胸颈部拉伸","instructions":["坐在地面。","双手交扣放于头后，拇指朝下、肘部朝前，轻轻引导头部向下，使下巴靠近胸部，保持20–30秒，避免用力拉扯颈部。"],"instructionStatus":"complete"},"Circus_Bell":{"sourceName":"Circus Bell","name":"马戏团壶铃","instructions":[null,null,null,null],"instructionStatus":"pending"},"Clean":{"sourceName":"Clean","name":"翻举","instructions":[null,null,"第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。",null,"立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"partial"},"Clean_Deadlift":{"sourceName":"Clean Deadlift","name":"翻举硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Clean_Pull":{"sourceName":"Clean Pull","name":"翻举拉","instructions":[null,null,null],"instructionStatus":"pending"},"Clean_Shrug":{"sourceName":"Clean Shrug","name":"翻举耸肩","instructions":[null,null],"instructionStatus":"pending"},"Clean_and_Jerk":{"sourceName":"Clean and Jerk","name":"翻挺","instructions":[null,"第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。",null,"立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。",null,null,null],"instructionStatus":"partial"},"Clean_and_Press":{"sourceName":"Clean and Press","name":"翻举推举","instructions":[null,null,null,null,null,null,null],"instructionStatus":"pending"},"Clean_from_Blocks":{"sourceName":"Clean from Blocks","name":"垫块起始翻举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Clock_Push-Up":{"sourceName":"Clock Push-Up","name":"时钟式爆发俯卧撑","instructions":["俯身，双手和脚尖撑地。","双臂伸直，双手约与肩同宽，身体保持直线。","屈肘下降，使胸部靠近地面。","底端快速伸肘推起身体，使双手离地并向侧方移动约30–45厘米。","向上发力时，将外侧脚向移动方向的反侧调整；离地时将身体转动约30°，准备下一次动作。","回到支撑姿势，沿圆周重复，直至回到初始方向。"],"instructionStatus":"complete"},"Close-Grip_Barbell_Bench_Press":{"sourceName":"Close-Grip Barbell Bench Press","name":"窄握杠铃卧推","instructions":["仰卧平板凳，采用约与肩同宽的窄握距，将杠铃从架上取下，双臂伸直支撑在胸部上方。","吸气，缓慢下放杠铃至胸部中间，肘部保持靠近躯干，以增加肱三头肌参与。","短暂停顿后呼气，利用肱三头肌将杠铃推回起始位置，顶端保持一秒，再缓慢下放。下放速度可慢于推起速度。","按计划规定的次数重复。","完成后将杠铃安全放回架上。"],"instructionStatus":"complete"},"Close-Grip_Dumbbell_Press":{"sourceName":"Close-Grip Dumbbell Press","name":"窄握距哑铃推举","instructions":["将一只哑铃竖直放在平板凳上。",null,null,null,null],"instructionStatus":"partial"},"Close-Grip_EZ-Bar_Curl_with_Band":{"sourceName":"Close-Grip EZ-Bar Curl with Band","name":"窄握距曲杆杠弯举弹力带","instructions":[null,null,"继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Close-Grip_EZ-Bar_Press":{"sourceName":"Close-Grip EZ-Bar Press","name":"窄握距曲杆杠推举","instructions":[null,null,null,null,"重复动作。"],"instructionStatus":"partial"},"Close-Grip_EZ_Bar_Curl":{"sourceName":"Close-Grip EZ Bar Curl","name":"窄握曲杆弯举","instructions":[null,"保持上臂固定，呼气并弯举重量，收缩肱二头肌。注意：只有前臂移动。","继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Close-Grip_Front_Lat_Pulldown":{"sourceName":"Close-Grip Front Lat Pulldown","name":"窄握正手高位下拉","instructions":["坐在高位下拉器械上，使用连接顶部滑轮的长杆。根据身高调整压腿垫，使大腿固定，避免身体被配重拉起。","掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直，躯干向后倾约30°，保持腰背自然曲线并挺胸，作为起始姿势。","呼气，带动肩部和上臂向下、向后，将横杆拉至上胸附近。顶峰主动收缩背部肌肉，躯干保持稳定，前臂主要负责握住横杆，避免用手臂单独发力。","顶峰夹紧肩胛骨并保持一秒，随后吸气，缓慢放回横杆，直至双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Close-Grip_Push-Up_off_of_a_Dumbbell":{"sourceName":"Close-Grip Push-Up off of a Dumbbell","name":"哑铃支撑窄距俯卧撑","instructions":["双手撑在稳固直立的哑铃上，以手和脚尖支撑体重，躯干稳定，肘部靠近身体，双臂伸直。","吸气，屈肘降低身体，保持身体直线，避免臀部抬高或下沉。","呼气，伸肘将身体推回起始姿势。","顶端短暂停顿后，按规定次数重复。"],"instructionStatus":"complete"},"Close-Grip_Standing_Barbell_Curl":{"sourceName":"Close-Grip Standing Barbell Curl","name":"窄握距站姿杠铃弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Cocoons":{"sourceName":"Cocoons","name":"收腹抱膝卷腹","instructions":["仰卧地面，双腿伸直，双臂向头后伸展。","将双膝收向胸部，卷动骨盆使臀部离地，同时卷曲脊柱，将双臂从头后向前摆动，完成卷腹。","短暂停顿后回到起始姿势。"],"instructionStatus":"complete"},"Conans_Wheel":{"sourceName":"Conan's Wheel","name":"科南之轮","instructions":[null,null],"instructionStatus":"pending"},"Concentration_Curls":{"sourceName":"Concentration Curls","name":"集中式弯举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Cross-Body_Crunch":{"sourceName":"Cross-Body Crunch","name":"交叉卷腹","instructions":["仰卧地面，双膝弯曲约60°。","双脚踩地，双手轻放头后。","呼气，卷腹并将右肩和右肘转向身体左侧，同时将左膝收向左肩。尝试让右肘靠近左膝，重点是腹肌收缩和肩部抬起，而非只移动肘部。","吸气缓慢还原，再用左肘与右膝重复。","左右交替至规定次数。"],"instructionStatus":"complete"},"Cross_Body_Hammer_Curl":{"sourceName":"Cross Body Hammer Curl","name":"横跨身体锤式弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Cross_Over_-_With_Bands":{"sourceName":"Cross Over - With Bands","name":"弹力带夹胸","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Crossover_Reverse_Lunge":{"sourceName":"Crossover Reverse Lunge","name":"交叉转体反向弓步蹲","instructions":["双脚与肩同宽站立，作为起始姿势。","一脚向后迈步，屈髋并弯曲前腿膝关节进行反向弓步蹲，同时将躯干转向前腿一侧。","短暂停顿后回到起始姿势，换侧交替重复。"],"instructionStatus":"complete"},"Crucifix":{"sourceName":"Crucifix","name":"十字架","instructions":[null,null],"instructionStatus":"pending"},"Crunch_-_Hands_Overhead":{"sourceName":"Crunch - Hands Overhead","name":"双手过顶卷腹","instructions":["仰卧地面，背部贴地，屈膝使大腿后侧与小腿夹角约60°。","双脚踩地，双臂向头顶方向伸展，双手交叠。","呼气，向前卷曲上身，使肩胛骨刚离开地面，双臂与头颈及肩部保持相对固定，不向前摆臂。顶端保持一秒。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Crunch_-_Legs_On_Exercise_Ball":{"sourceName":"Crunch - Legs On Exercise Ball","name":"健身球支撑卷腹","instructions":["仰卧地面，双脚放于健身球上，双膝弯曲90°。","双脚相距约8–10厘米，脚尖向内相触。","双手轻放头部两侧，肘部收拢，不要在头后交扣手指。","将下背部贴紧地面，集中腹部发力，作为起始姿势。","呼气，控制肩部卷起约10厘米，下背部始终贴地。顶端收紧腹肌并停留一秒，避免惯性借力。","吸气，缓慢还原。","按建议次数重复。"],"instructionStatus":"complete"},"Crunches":{"sourceName":"Crunches","name":"卷腹","instructions":["仰卧，屈膝并让双脚平放在地面，双手轻放在头部两侧，不要用手拉扯颈部。","轻轻收紧腹部，让下背部保持贴近地面。","呼气，缓慢抬起肩胛骨，使肩部离开地面一小段距离。","在顶部收紧腹肌并短暂停顿，避免依靠惯性完成动作。","吸气，缓慢将上背部放回地面。","按计划次数重复。"],"instructionStatus":"complete"},"Cuban_Press":{"sourceName":"Cuban Press","name":"古巴式推举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dancers_Stretch":{"sourceName":"Dancer's Stretch","name":"舞者式坐姿转体拉伸","instructions":["坐在地面。","右腿跨过左腿并屈膝，左腿伸直贴地。","左臂扶住右腿，右手撑地。","上身向右旋转，保持10–20秒，随后换侧。"],"instructionStatus":"complete"},"Dead_Bug":{"sourceName":"Dead Bug","name":"死虫式","instructions":["仰卧地面，双臂向上伸直，指向天花板。","抬起双腿，髋关节及膝关节屈曲约90°。","充分呼气，使肋骨下沉、下背部贴地，骨盆后倾并收紧臀肌。全程保持这一姿势。","伸展一侧髋膝关节，将该腿伸向地面上方。","保持腰椎及骨盆位置稳定，避免腰部反弓。","保持核心收紧，将该腿收回起始姿势。","换侧交替，直到完成整组。"],"instructionStatus":"complete"},"Deadlift_with_Bands":{"sourceName":"Deadlift with Bands","name":"硬拉使用弹力带","instructions":[null,null,"屈髋，将杠铃控制下放至地面。"],"instructionStatus":"partial"},"Deadlift_with_Chains":{"sourceName":"Deadlift with Chains","name":"硬拉使用链条","instructions":[null,null,null,"屈髋，将杠铃控制下放至地面。"],"instructionStatus":"partial"},"Decline_Barbell_Bench_Press":{"sourceName":"Decline Barbell Bench Press","name":"下斜杠铃卧推","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。",null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Decline_Close-Grip_Bench_To_Skull_Crusher":{"sourceName":"Decline Close-Grip Bench To Skull Crusher","name":"下斜窄握卧推接臂屈伸","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。",null,null,null,null,null,null],"instructionStatus":"partial"},"Decline_Crunch":{"sourceName":"Decline Crunch","name":"下斜卷腹","instructions":["将双腿固定在下斜凳末端，仰卧凳面。","双手轻放头部两侧，肘部收拢，不要在头后交扣手指。","将下背部贴紧凳面，开始卷起肩部。","呼气并收缩腹肌，使肩部离开凳面约10厘米，下背部始终贴凳。顶端收紧腹肌一秒，避免惯性借力。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Decline_Dumbbell_Bench_Press":{"sourceName":"Decline Dumbbell Bench Press","name":"下斜哑铃卧推","instructions":["将双腿固定在下斜凳末端，双手各持哑铃置于大腿上，掌心相对，仰卧于凳面。","躺稳后，将哑铃移至胸部上方，双手约与肩同宽。","旋转手腕使掌心朝前，作为起始姿势。","缓慢向两侧下放哑铃，全程控制重量，前臂大致垂直于地面；通常在下放时吸气。","呼气并收缩胸肌，将哑铃推起，顶峰停留一秒，再缓慢下放；下放时间可约为推起的两倍。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Decline_Dumbbell_Flyes":{"sourceName":"Decline Dumbbell Flyes","name":"下斜哑铃飞鸟","instructions":["将双腿固定在下斜凳末端，仰卧并双手各持一只哑铃，先放在大腿上，掌心相对。",null,null,null,"顶峰收缩停留一秒，然后按规定次数重复。"],"instructionStatus":"partial"},"Decline_Dumbbell_Triceps_Extension":{"sourceName":"Decline Dumbbell Triceps Extension","name":"下斜哑铃肱三头肌伸展","instructions":["将双腿固定在下斜凳末端，仰卧并双手各持一只哑铃，先放在大腿上，掌心相对。",null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Decline_EZ_Bar_Triceps_Extension":{"sourceName":"Decline EZ Bar Triceps Extension","name":"下斜曲杆肱三头肌伸展","instructions":["将双腿固定在下斜凳末端，然后缓慢仰卧在凳面上。",null,null,null,null],"instructionStatus":"partial"},"Decline_Oblique_Crunch":{"sourceName":"Decline Oblique Crunch","name":"下斜侧腹卷腹","instructions":["将双腿固定于下斜凳末端，缓慢仰卧。","抬起上身，使躯干与地面约呈35–45°。","一手放在头侧，另一手放于大腿。","呼气，缓慢卷起上身并向左转体，使右肘靠近左膝，顶端保持一秒。保持腹肌收紧、动作可控。","吸气，缓慢下降至起始姿势。","右侧完成规定次数后换左侧，注意转动躯干并感受顶端收缩。"],"instructionStatus":"complete"},"Decline_Push-Up":{"sourceName":"Decline Push-Up","name":"下斜俯卧撑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Decline_Reverse_Crunch":{"sourceName":"Decline Reverse Crunch","name":"下斜反向卷腹","instructions":["仰卧下斜凳，双手握住凳子上端，防止身体向下滑动。","收紧腹肌，使双腿并拢并伸至与地面平行，膝盖微屈。","呼气，将双腿收向躯干，同时卷动骨盆使臀部离开凳面，终点双膝靠近胸部。","收缩保持一秒，吸气并控制双腿回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Decline_Smith_Press":{"sourceName":"Decline Smith Press","name":"史密斯机下斜卧推","instructions":[null,null,null,"按规定次数重复该动作。",null],"instructionStatus":"partial"},"Deficit_Deadlift":{"sourceName":"Deficit Deadlift","name":"垫高硬拉","instructions":[null,null,"屈髋，将杠铃控制下放至地面。"],"instructionStatus":"partial"},"Depth_Jump_Leap":{"sourceName":"Depth Jump Leap","name":"深度跳跃","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dip_Machine":{"sourceName":"Dip Machine","name":"臂屈伸器械","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dips_-_Chest_Version":{"sourceName":"Dips - Chest Version","name":"双杠臂屈伸（胸部主导）","instructions":["双手撑住双杠，将身体支撑在杠上方，手臂伸直。","吸气并缓慢屈肘下降，躯干前倾约30°，肘部略向外打开，直至胸部有轻微拉伸感。","呼气，收缩胸肌将身体推回起始位置，顶端保持胸肌收缩一秒。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Dips_-_Triceps_Version":{"sourceName":"Dips - Triceps Version","name":"双杠臂屈伸（肱三头肌主导）","instructions":["双手撑住双杠，将身体支撑在杠上方，双臂接近伸直。","吸气，缓慢屈肘下降，躯干保持直立，肘部靠近身体以加强肱三头肌参与。原动作建议屈肘至90°。","呼气，收缩肱三头肌，将身体推回起始姿势。","按规定次数重复。"],"instructionStatus":"complete"},"Donkey_Calf_Raises":{"sourceName":"Donkey Calf Raises","name":"驴式提踵","instructions":[null,null,"呼气并伸展踝关节，尽可能抬高脚跟，同时收缩小腿肌肉。全程保持膝关节固定，不要屈膝。顶峰收缩保持一秒，再缓慢下放。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Double_Kettlebell_Alternating_Hang_Clean":{"sourceName":"Double Kettlebell Alternating Hang Clean","name":"双壶铃交替悬垂翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。",null,null],"instructionStatus":"partial"},"Double_Kettlebell_Jerk":{"sourceName":"Double Kettlebell Jerk","name":"双壶铃挺举","instructions":[null,null,"屈膝下沉身体，保持躯干直立。",null,null,null,null],"instructionStatus":"partial"},"Double_Kettlebell_Push_Press":{"sourceName":"Double Kettlebell Push Press","name":"双壶铃借力推举","instructions":[null,null,null],"instructionStatus":"pending"},"Double_Kettlebell_Snatch":{"sourceName":"Double Kettlebell Snatch","name":"双壶铃抓举","instructions":[null,null,null],"instructionStatus":"pending"},"Double_Kettlebell_Windmill":{"sourceName":"Double Kettlebell Windmill","name":"双壶铃风车式","instructions":[null,null,null,null],"instructionStatus":"pending"},"Double_Leg_Butt_Kick":{"sourceName":"Double Leg Butt Kick","name":"双腿后踢跳","instructions":["站立，双膝微屈。","快速屈髋屈膝略微下蹲，立即伸展双腿向上跳起。","上升时屈膝收起脚跟，尝试让脚跟靠近臀部。","落地时适度屈膝，以双腿缓冲冲击。"],"instructionStatus":"complete"},"Downward_Facing_Balance":{"sourceName":"Downward Facing Balance","name":"下犬式朝向平衡","instructions":[null,null],"instructionStatus":"pending"},"Drag_Curl":{"sourceName":"Drag Curl","name":"拖行弯举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Drop_Push":{"sourceName":"Drop Push","name":"下落推","instructions":[null,null,null],"instructionStatus":"pending"},"Dumbbell_Alternate_Bicep_Curl":{"sourceName":"Dumbbell Alternate Bicep Curl","name":"哑铃交替肱二头肌弯举","instructions":[null,null,null,"换左手重复该动作，左右各完成一次算一次。","按建议次数左右交替完成。"],"instructionStatus":"partial"},"Dumbbell_Bench_Press":{"sourceName":"Dumbbell Bench Press","name":"哑铃平板卧推","instructions":["仰卧在平板凳上，双手各持一只哑铃，先将哑铃放在大腿上，掌心相对。","借助大腿将哑铃依次抬起，举到胸部上方，双手与肩同宽。","转动手腕，使掌心朝前，哑铃位于胸部两侧；上臂与前臂约呈 90 度，始终控制好重量。","呼气，将哑铃向上推起，在顶部伸直手臂并收紧胸肌，短暂停留后缓慢下放。","按训练计划要求的次数重复动作。"],"instructionStatus":"complete"},"Dumbbell_Bench_Press_with_Neutral_Grip":{"sourceName":"Dumbbell Bench Press with Neutral Grip","name":"哑铃对握卧推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Bicep_Curl":{"sourceName":"Dumbbell Bicep Curl","name":"哑铃弯举","instructions":["自然站立，双手各持一只哑铃，手臂垂于身体两侧，掌心朝前，肘部靠近躯干。","保持上臂稳定，呼气并屈肘，将哑铃向肩部方向弯举。","在顶部收紧肱二头肌，短暂停顿后缓慢下放。","按计划次数重复，避免身体前后摆动借力。"],"instructionStatus":"complete"},"Dumbbell_Clean":{"sourceName":"Dumbbell Clean","name":"哑铃翻举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Floor_Press":{"sourceName":"Dumbbell Floor Press","name":"哑铃地板推举","instructions":[null,null,null],"instructionStatus":"pending"},"Dumbbell_Flyes":{"sourceName":"Dumbbell Flyes","name":"平板哑铃飞鸟","instructions":["仰卧平板凳，双手各持一只哑铃，先置于大腿上，掌心相对。","借助大腿将哑铃依次举至胸部上方，双手约与肩同宽、掌心相对，肘部保持微屈，作为起始姿势。","吸气，保持肘部微屈，沿宽弧线向两侧下放哑铃，直到胸部出现适度拉伸感。动作主要发生在肩关节，肘部角度保持稳定。","呼气，收缩胸肌，沿下放时的弧线将哑铃收回胸部上方。","顶峰收缩保持一秒，按规定次数重复。"],"instructionStatus":"complete"},"Dumbbell_Incline_Row":{"sourceName":"Dumbbell Incline Row","name":"哑铃上斜划船","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Incline_Shoulder_Raise":{"sourceName":"Dumbbell Incline Shoulder Raise","name":"哑铃上斜肩部平举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Lunges":{"sourceName":"Dumbbell Lunges","name":"哑铃弓步蹲","instructions":["身体直立，双手各持一只哑铃，垂于身体两侧。","右脚向前迈约60厘米，吸气并屈膝下沉，保持躯干直立与平衡。前膝沿脚尖方向移动，按原动作要求尽量保持前侧小腿接近垂直。","呼气，通过前脚蹬地，将身体推回起始姿势。","右腿完成规定次数后，换左腿重复。"],"instructionStatus":"complete"},"Dumbbell_Lying_One-Arm_Rear_Lateral_Raise":{"sourceName":"Dumbbell Lying One-Arm Rear Lateral Raise","name":"哑铃仰卧单臂后侧侧平举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Lying_Pronation":{"sourceName":"Dumbbell Lying Pronation","name":"哑铃前臂旋前","instructions":[null,null,null,null,"吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Lying_Rear_Lateral_Raise":{"sourceName":"Dumbbell Lying Rear Lateral Raise","name":"哑铃仰卧后侧侧平举","instructions":[null,null,null,null,"按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"partial"},"Dumbbell_Lying_Supination":{"sourceName":"Dumbbell Lying Supination","name":"哑铃前臂旋后","instructions":[null,null,null,null,"吸气，缓慢回到起始位置。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"partial"},"Dumbbell_One-Arm_Shoulder_Press":{"sourceName":"Dumbbell One-Arm Shoulder Press","name":"哑铃单臂肩推","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Dumbbell_One-Arm_Triceps_Extension":{"sourceName":"Dumbbell One-Arm Triceps Extension","name":"哑铃单臂肱三头肌伸展","instructions":[null,null,null,null,null,"按建议次数完成后，换另一侧手臂。"],"instructionStatus":"partial"},"Dumbbell_One-Arm_Upright_Row":{"sourceName":"Dumbbell One-Arm Upright Row","name":"哑铃单臂直立划船","instructions":[null,null,null,null,"按建议次数完成后，换另一侧手臂。"],"instructionStatus":"partial"},"Dumbbell_Prone_Incline_Curl":{"sourceName":"Dumbbell Prone Incline Curl","name":"哑铃俯卧上斜弯举","instructions":[null,null,null,null,null,"按建议时长重复。"],"instructionStatus":"partial"},"Dumbbell_Raise":{"sourceName":"Dumbbell Raise","name":"哑铃平举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Rear_Lunge":{"sourceName":"Dumbbell Rear Lunge","name":"哑铃后侧弓步蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Scaption":{"sourceName":"Dumbbell Scaption","name":"哑铃肩胛平面上举","instructions":[null,null,null],"instructionStatus":"pending"},"Dumbbell_Seated_Box_Jump":{"sourceName":"Dumbbell Seated Box Jump","name":"哑铃坐姿箱跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Seated_One-Leg_Calf_Raise":{"sourceName":"Dumbbell Seated One-Leg Calf Raise","name":"坐姿单腿哑铃提踵","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Dumbbell_Shoulder_Press":{"sourceName":"Dumbbell Shoulder Press","name":"哑铃肩推","instructions":["坐在有靠背的肩推凳或训练凳上，双手各持一只哑铃，将哑铃竖直放在大腿上。","借助大腿将哑铃依次抬至肩部高度。","转动手腕，使掌心朝前，进入起始姿势。","呼气，将哑铃向上推起，直到两只哑铃在头顶附近接触。","在顶端短暂停顿后，吸气并缓慢将哑铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"complete"},"Dumbbell_Shrug":{"sourceName":"Dumbbell Shrug","name":"哑铃耸肩","instructions":["站直，双手各持哑铃，手臂自然垂于身体两侧，掌心朝向躯干。","呼气，向上耸肩抬起哑铃，顶峰停留一秒。保持手臂伸直，不要弯肘借力，仅肩部上下移动。","缓慢放低肩部及哑铃，恢复原位。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Dumbbell_Side_Bend":{"sourceName":"Dumbbell Side Bend","name":"哑铃侧屈","instructions":[null,"保持背部挺直、抬头，只从腰部向右侧屈，尽可能向右弯曲。侧屈时吸气，保持一秒，再呼气回到起始姿势。注意：身体其他部位保持稳定。","然后向左侧屈，重复动作。保持一秒，再回到起始姿势。",null],"instructionStatus":"partial"},"Dumbbell_Squat":{"sourceName":"Dumbbell Squat","name":"哑铃深蹲","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Squat_To_A_Bench":{"sourceName":"Dumbbell Squat To A Bench","name":"哑铃箱式深蹲","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Dumbbell_Step_Ups":{"sourceName":"Dumbbell Step Ups","name":"哑铃踏台阶","instructions":["双手各持一只哑铃站直，掌心朝向大腿外侧。","右脚踩在稳固的平台上，呼气并伸展右髋、右膝，通过右脚发力踏上平台，再将左脚放上平台。","吸气，控制右髋、右膝屈曲，先让左脚踏回地面，再将右脚放回左脚旁。","右腿完成建议次数后，换左腿重复。"],"instructionStatus":"complete"},"Dumbbell_Tricep_Extension_-Pronated_Grip":{"sourceName":"Dumbbell Tricep Extension -Pronated Grip","name":"哑铃肱三头肌伸展旋前握距","instructions":[null,null,null,null],"instructionStatus":"pending"},"Dynamic_Back_Stretch":{"sourceName":"Dynamic Back Stretch","name":"背部动态拉伸","instructions":["双脚与肩同宽站立。","双臂伸直，从身体前方上摆5–10次，每次逐渐增加幅度，直至双臂举过头顶。"],"instructionStatus":"complete"},"Dynamic_Chest_Stretch":{"sourceName":"Dynamic Chest Stretch","name":"胸部动态拉伸","instructions":["站立，双臂向前伸直，双手并拢。","保持双臂伸直，快速向两侧后方打开，再收回前方，类似大幅度拍手。重复5–10次，逐渐加快速度，保持可控。"],"instructionStatus":"complete"},"EZ-Bar_Curl":{"sourceName":"EZ-Bar Curl","name":"曲杆杠弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"EZ-Bar_Skullcrusher":{"sourceName":"EZ-Bar Skullcrusher","name":"曲杆杠仰卧臂屈伸","instructions":[null,null,null,"重复动作。"],"instructionStatus":"partial"},"Elbow_Circles":{"sourceName":"Elbow Circles","name":"肘部绕环","instructions":["坐姿或站姿，双脚略微分开。","双手搭在肩上，双肘向外打开至肩部高度。","缓慢以肘部画圆，开始画圆时呼气，完成时吸气。"],"instructionStatus":"complete"},"Elbow_to_Knee":{"sourceName":"Elbow to Knee","name":"肘碰膝交叉卷腹","instructions":["仰卧，将右腿搭在屈曲的左膝上，双手放于头后，肩胛骨贴地。","卷曲脊柱并旋转躯干，使左肘靠近右膝。","回到起始姿势，完成目标次数后换侧。"],"instructionStatus":"complete"},"Elbows_Back":{"sourceName":"Elbows Back","name":"肘部后拉胸部拉伸","instructions":["身体直立站好。","双手放在下背部，手指向下，肘部朝外。","轻轻将双肘向后收拢，尝试使其相互靠近。"],"instructionStatus":"complete"},"Elevated_Back_Lunge":{"sourceName":"Elevated Back Lunge","name":"垫高背部弓步蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Elevated_Cable_Rows":{"sourceName":"Elevated Cable Rows","name":"垫高绳索划船","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Elliptical_Trainer":{"sourceName":"Elliptical Trainer","name":"椭圆机","instructions":["踏上椭圆机，选择所需模式，可使用手动模式或预设程序。通常可输入年龄和体重估算热量消耗，部分器械可调节坡度改变强度。","可通过把手上的心率传感器辅助监控心率，保持合适强度。"],"instructionStatus":"complete"},"Exercise_Ball_Crunch":{"sourceName":"Exercise Ball Crunch","name":"健身球卷腹","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Exercise_Ball_Pull-In":{"sourceName":"Exercise Ball Pull-In","name":"健身球收腹屈膝","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Extended_Range_One-Arm_Kettlebell_Floor_Press":{"sourceName":"Extended Range One-Arm Kettlebell Floor Press","name":"加大幅度单臂壶铃地板卧推","instructions":[null,null],"instructionStatus":"pending"},"External_Rotation":{"sourceName":"External Rotation","name":"外旋旋转","instructions":[null,null,null,null,"吸气，缓慢回到起始位置。","按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"partial"},"External_Rotation_with_Band":{"sourceName":"External Rotation with Band","name":"外旋旋转弹力带","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"External_Rotation_with_Cable":{"sourceName":"External Rotation with Cable","name":"绳索肩外旋","instructions":[null,null,null,null],"instructionStatus":"pending"},"Face_Pull":{"sourceName":"Face Pull","name":"绳索面拉","instructions":["面向装有绳索或双把手的高位滑轮站立，将把手拉向面部，同时双手向两侧分开，保持上臂大致与地面平行。"],"instructionStatus":"complete"},"Farmers_Walk":{"sourceName":"Farmer's Walk","name":"农夫行走","instructions":[null,null,null],"instructionStatus":"pending"},"Fast_Skipping":{"sourceName":"Fast Skipping","name":"快速交替跳步","instructions":["自然站立，一脚略微向前。","采用踏步接单脚跳的节奏，右脚连续两次接左脚连续两次，左右交替。","尽量缩短腾空时间，保持脚部快速接触地面，以可控速度快速跳步。"],"instructionStatus":"complete"},"Finger_Curls":{"sourceName":"Finger Curls","name":"手指弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Flat_Bench_Cable_Flyes":{"sourceName":"Flat Bench Cable Flyes","name":"平板凳绳索飞鸟","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Flat_Bench_Leg_Pull-In":{"sourceName":"Flat Bench Leg Pull-In","name":"平板凳收腿卷腹","instructions":["仰卧在垫上或平板凳上，双腿伸出凳端。","双手掌心向下垫在臀部下方，或握住凳边，双腿向前伸直。","呼气，屈膝并将大腿拉向腹部，直到双膝接近胸部，保持收缩一秒。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Flat_Bench_Lying_Leg_Raise":{"sourceName":"Flat Bench Lying Leg Raise","name":"平板凳仰卧举腿","instructions":["仰卧平板凳，双腿伸出凳端。","双手掌心向下垫在臀部下方，或握住凳边。","保持双腿接近伸直、膝盖微屈，呼气将双腿抬至与地面约呈90°，顶端收缩一秒。","吸气，缓慢将双腿放回起始位置。"],"instructionStatus":"complete"},"Flexor_Incline_Dumbbell_Curls":{"sourceName":"Flexor Incline Dumbbell Curls","name":"屈肌上斜哑铃弯举","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Floor_Glute-Ham_Raise":{"sourceName":"Floor Glute-Ham Raise","name":"地面臀腿弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Floor_Press":{"sourceName":"Floor Press","name":"地板推举","instructions":[null,null,null],"instructionStatus":"pending"},"Floor_Press_with_Chains":{"sourceName":"Floor Press with Chains","name":"地板推举使用链条","instructions":[null,null,null,null],"instructionStatus":"pending"},"Flutter_Kicks":{"sourceName":"Flutter Kicks","name":"俯卧交替打腿","instructions":["俯卧平板凳，髋部位于凳边，双腿伸直悬空，双手握住凳子前缘。","收紧臀肌和腘绳肌，将双腿抬至髋部高度。","抬起左腿，使其高于右腿。","降低左腿，同时抬起右腿。","像游泳打腿一样左右交替，直到两侧完成建议次数。保持动作可控及自然呼吸。"],"instructionStatus":"complete"},"Foot-SMR":{"sourceName":"Foot-SMR","name":"足底筋膜放松","instructions":["坐姿脱鞋，将足底按摩滚轮或类似圆柱物放在足弓下方，准备放松足底筋膜。","向下施加适度压力，沿足弓滚动，紧张处停留10–30秒，再换脚。"],"instructionStatus":"complete"},"Forward_Drag_with_Press":{"sourceName":"Forward Drag with Press","name":"前向拖拽推举","instructions":[null,null],"instructionStatus":"pending"},"Frankenstein_Squat":{"sourceName":"Frankenstein Squat","name":"科学怪人式深蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Freehand_Jump_Squat":{"sourceName":"Freehand Jump Squat","name":"徒手跳跃深蹲","instructions":["双臂交叉置于胸前。","抬头、背部挺直，双脚与肩同宽。","吸气，保持挺胸及背部稳定，下蹲至大腿与地面平行或在可控范围内更低。","呼气，主要以前脚掌蹬地，利用腿部爆发力向上跳起。","落地时屈膝缓冲，再下蹲准备下一跳。","按建议次数重复。"],"instructionStatus":"complete"},"Frog_Hops":{"sourceName":"Frog Hops","name":"青蛙跳","instructions":["双手置于头后，下蹲，保持躯干直立、目视前方。","向前跳跃，避免不必要地跳得过高。落地时用双腿缓冲，再次起跳，重复5–10次。"],"instructionStatus":"complete"},"Frog_Sit-Ups":{"sourceName":"Frog Sit-Ups","name":"青蛙式卷腹","instructions":["仰卧地面或训练垫，双腿向前伸直。","屈膝，双脚脚底相对，大腿外侧向地面打开。","在舒适范围内将双脚向身体拉近，保持大腿外侧接近地面，使双腿形成菱形。","双臂交叉于胸前，双手搭在对侧肩部。","呼气，下背部贴地，卷起躯干，幅度约为完整仰卧起坐的四分之一，顶端保持一秒。","吸气，缓慢还原。","按建议次数重复。"],"instructionStatus":"complete"},"Front_Barbell_Squat":{"sourceName":"Front Barbell Squat","name":"前杠铃深蹲","instructions":[null,null,null,"缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。",null,"按建议次数重复。"],"instructionStatus":"partial"},"Front_Barbell_Squat_To_A_Bench":{"sourceName":"Front Barbell Squat To A Bench","name":"杠铃前蹲至凳","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Front_Box_Jump":{"sourceName":"Front Box Jump","name":"前箱跳","instructions":[null,null,"从当前位置快速发力，通过伸展髋、膝、踝关节尽可能向上跳起，同时向前上方摆臂。",null],"instructionStatus":"partial"},"Front_Cable_Raise":{"sourceName":"Front Cable Raise","name":"前绳索平举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Front_Cone_Hops_or_hurdle_hops":{"sourceName":"Front Cone Hops (or hurdle hops)","name":"向前锥桶/栏架跳","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Front_Dumbbell_Raise":{"sourceName":"Front Dumbbell Raise","name":"交替哑铃前平举","instructions":["站直，双手持哑铃于大腿前方，手臂自然伸展，掌心朝向大腿。","保持躯干稳定，肘部微屈、掌心向下，呼气将左侧哑铃向前抬至接近或略高于肩部，顶端保持一秒后吸气。","缓慢下放左侧哑铃，同时抬起右侧哑铃。","左右交替进行，直至两侧均完成规定次数。"],"instructionStatus":"complete"},"Front_Incline_Dumbbell_Raise":{"sourceName":"Front Incline Dumbbell Raise","name":"前上斜哑铃平举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Front_Leg_Raises":{"sourceName":"Front Leg Raises","name":"站姿前后摆腿","instructions":["站在椅子或其他稳固支撑物旁，一手扶住。","保持腿部伸直，向前摆腿，再向下及向后摆动，幅度以柔韧性允许为限。重复5–10次后换侧。"],"instructionStatus":"complete"},"Front_Plate_Raise":{"sourceName":"Front Plate Raise","name":"前杠铃片平举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Front_Raise_And_Pullover":{"sourceName":"Front Raise And Pullover","name":"前平举接上拉","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Front_Squat_Clean_Grip":{"sourceName":"Front Squat (Clean Grip)","name":"前深蹲翻举握距","instructions":[null,null,null,null],"instructionStatus":"pending"},"Front_Squats_With_Two_Kettlebells":{"sourceName":"Front Squats With Two Kettlebells","name":"双壶铃前蹲","instructions":["将两只壶铃翻至肩部位置。通过伸展双腿和髋部，将壶铃拉向肩部，同时翻转手腕。",null,null],"instructionStatus":"partial"},"Front_Two-Dumbbell_Raise":{"sourceName":"Front Two-Dumbbell Raise","name":"双哑铃前平举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Full_Range-Of-Motion_Lat_Pulldown":{"sourceName":"Full Range-Of-Motion Lat Pulldown","name":"全程高位下拉","instructions":[null,null],"instructionStatus":"pending"},"Gironda_Sternum_Chins":{"sourceName":"Gironda Sternum Chins","name":"吉隆达胸骨引体向上","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Glute_Ham_Raise":{"sourceName":"Glute Ham Raise","name":"臀腿弯举","instructions":[null,null,null],"instructionStatus":"pending"},"Glute_Kickback":{"sourceName":"Glute Kickback","name":"四点跪姿屈膝后踢腿","instructions":["双手与肩同宽撑地，双膝跪地，髋膝屈曲，膝关节约呈90°，头部自然朝前。","呼气，保持右膝弯曲90°，收缩臀肌向后上方抬起右腿，直到大腿与背部大致平齐、小腿接近垂直地面。顶端停留一秒。","吸气，回到起始姿势，换左腿。","左右交替，直至完成建议次数。"],"instructionStatus":"complete"},"Goblet_Squat":{"sourceName":"Goblet Squat","name":"高脚杯深蹲","instructions":["站立，双手握住轻重量壶铃把手两侧，将壶铃靠近胸前。","挺胸抬头，保持腰背稳定，在双腿之间下蹲，下降至自身能稳定控制的深度；原动作描述为大腿后侧接近小腿。","底部短暂停顿，用肘部轻轻引导膝盖向外，保持膝盖与脚尖方向一致，然后站起。原动作建议重复10–20次。"],"instructionStatus":"complete"},"Good_Morning":{"sourceName":"Good Morning","name":"早安式体前屈","instructions":[null,null,null],"instructionStatus":"pending"},"Good_Morning_off_Pins":{"sourceName":"Good Morning off Pins","name":"安全销起始早安式体前屈","instructions":[null,null],"instructionStatus":"pending"},"Gorilla_Chin_Crunch":{"sourceName":"Gorilla Chin/Crunch","name":"反手引体接收膝卷腹","instructions":["采用略宽于肩的反握距悬垂于单杠。","屈膝90°，使小腿与地面平行、大腿垂直于地面。","呼气，同时做引体向上及收膝卷腹，直至鼻部接近单杠高度、双膝达到胸部高度，两项动作同时完成。","吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"complete"},"Groin_and_Back_Stretch":{"sourceName":"Groin and Back Stretch","name":"腹股沟及背部拉伸","instructions":["坐在地面，双膝弯曲，双脚脚底相对。","双手交扣于头后。","向前卷曲躯干，使双肘靠近大腿内侧，短暂停顿后抬头并伸直背部还原，重复10–20次。"],"instructionStatus":"complete"},"Groiners":{"sourceName":"Groiners","name":"双脚跳进式髋部动态拉伸","instructions":["进入俯卧撑起始姿势。","双脚同时向前跳，落在双手附近，保持抬头。","跳回起始姿势，立即重复，共10–20次。"],"instructionStatus":"complete"},"Hack_Squat":{"sourceName":"Hack Squat","name":"哈克深蹲","instructions":["背部贴紧器械靠垫，双肩置于肩垫下方。","双脚踩在踏板上，采用约与肩同宽的站距，脚尖略外展；抬头，背部始终贴紧靠垫。","双手握住侧方把手，解除安全锁（具体操作依器械设计而定）。","伸直双腿但不要锁死膝盖，作为起始姿势。可根据训练目标调整站距。","吸气，缓慢屈膝下蹲，背部保持贴垫，按原动作要求下降至大腿略低于平行的位置；深度以能稳定控制且无疼痛为限，膝盖沿脚尖方向移动。","呼气，通过双脚蹬踏板，伸展双腿回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hammer_Curls":{"sourceName":"Hammer Curls","name":"哑铃锤式弯举","instructions":["身体直立，双手各持一只哑铃，手臂自然下垂，肘部靠近躯干。","掌心朝向身体，采用对握姿势。","保持上臂和肘部固定，呼气，弯举哑铃至接近肩部高度，顶峰主动收缩肱二头肌。","短暂停顿后吸气，缓慢下放哑铃。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hammer_Grip_Incline_DB_Bench_Press":{"sourceName":"Hammer Grip Incline DB Bench Press","name":"锤式握法上斜哑铃卧推","instructions":[null,null,null,null,null,"按规定次数重复该动作。",null],"instructionStatus":"partial"},"Hamstring-SMR":{"sourceName":"Hamstring-SMR","name":"泡沫轴腘绳肌放松","instructions":["坐姿伸腿，将泡沫轴放于大腿后侧，双手撑在身体两侧或后方。","用双手撑起臀部，将体重适度转移到一侧腿的泡沫轴上，放松腘绳肌。","从髋部下方滚动到膝后上方，紧张点停留10–30秒，再换侧。"],"instructionStatus":"complete"},"Hamstring_Stretch":{"sourceName":"Hamstring Stretch","name":"仰卧腘绳肌拉伸","instructions":["仰卧，一条腿向上伸直，髋关节约屈曲90°，另一条腿平放地面。","将带子、弹力带或绳子套在前脚掌处。","拉动带子，使小腿和大腿后侧产生适度拉伸感，保持10–30秒后换侧。"],"instructionStatus":"complete"},"Handstand_Push-Ups":{"sourceName":"Handstand Push-Ups","name":"靠墙倒立俯卧撑","instructions":["背对墙壁，屈髋向前，双手与肩同宽撑地。","蹬腿进入靠墙倒立，双臂及双腿伸展，身体尽量保持直线。初学者需同伴保护，头部朝墙而非向下看。","吸气，缓慢屈肘下降，直到头部接近地面。必须控制下降速度，避免头颈部受伤。","呼气，缓慢推起身体，直至肘部接近伸直。","按建议次数重复。"],"instructionStatus":"complete"},"Hang_Clean":{"sourceName":"Hang Clean","name":"悬垂翻举","instructions":[null,null,"立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"partial"},"Hang_Clean_-_Below_the_Knees":{"sourceName":"Hang Clean - Below the Knees","name":"膝下悬垂翻举","instructions":[null,null,null,"立即通过脚跟蹬地起身，保持躯干直立、肘部抬高，直到完全站立。"],"instructionStatus":"partial"},"Hang_Snatch":{"sourceName":"Hang Snatch","name":"悬垂抓举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hang_Snatch_-_Below_Knees":{"sourceName":"Hang Snatch - Below Knees","name":"膝下悬垂抓举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hanging_Bar_Good_Morning":{"sourceName":"Hanging Bar Good Morning","name":"悬垂杠铃早安式体前屈","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hanging_Leg_Raise":{"sourceName":"Hanging Leg Raise","name":"悬垂直腿举腿","instructions":["采用宽握或中等握距悬垂于单杠上，双臂伸直，双腿自然下垂，骨盆略后倾。","呼气，收腹并抬起双腿，使双腿与躯干约呈90°，保持收缩一秒。","吸气，控制双腿缓慢回到起始位置，避免摆动。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Hanging_Pike":{"sourceName":"Hanging Pike","name":"悬垂折刀举腿","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Heaving_Snatch_Balance":{"sourceName":"Heaving Snatch Balance","name":"发力抓举平衡","instructions":[null,null,null],"instructionStatus":"pending"},"Heavy_Bag_Thrust":{"sourceName":"Heavy Bag Thrust","name":"重沙袋推举","instructions":[null,null,null],"instructionStatus":"pending"},"High_Cable_Curls":{"sourceName":"High Cable Curls","name":"高位绳索弯举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Hip_Circles_prone":{"sourceName":"Hip Circles (prone)","name":"髋部绕环俯卧","instructions":[null,null,null],"instructionStatus":"pending"},"Hip_Extension_with_Bands":{"sourceName":"Hip Extension with Bands","name":"髋部伸展使用弹力带","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hip_Flexion_with_Band":{"sourceName":"Hip Flexion with Band","name":"髋部屈曲弹力带","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hip_Lift_with_Band":{"sourceName":"Hip Lift with Band","name":"弹力带髋部抬升","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hug_A_Ball":{"sourceName":"Hug A Ball","name":"抱球收腹","instructions":[null,null,null],"instructionStatus":"pending"},"Hug_Knees_To_Chest":{"sourceName":"Hug Knees To Chest","name":"抱膝贴胸","instructions":[null,null,null],"instructionStatus":"pending"},"Hurdle_Hops":{"sourceName":"Hurdle Hops","name":"跨栏跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Hyperextensions_Back_Extensions":{"sourceName":"Hyperextensions (Back Extensions)","name":"挺身背部伸展","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Hyperextensions_With_No_Hyperextension_Bench":{"sourceName":"Hyperextensions With No Hyperextension Bench","name":"无专用挺身凳的背部挺身","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"IT_Band_and_Glute_Stretch":{"sourceName":"IT Band and Glute Stretch","name":"髂胫束及臀肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Iliotibial_Tract-SMR":{"sourceName":"Iliotibial Tract-SMR","name":"髂胫束束自我肌筋膜放松","instructions":[null,null,null],"instructionStatus":"pending"},"Inchworm":{"sourceName":"Inchworm","name":"蠕虫爬行","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Incline_Barbell_Triceps_Extension":{"sourceName":"Incline Barbell Triceps Extension","name":"上斜杠铃肱三头肌伸展","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Incline_Bench_Pull":{"sourceName":"Incline Bench Pull","name":"上斜凳划船","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Incline_Cable_Chest_Press":{"sourceName":"Incline Cable Chest Press","name":"上斜绳索胸推","instructions":["调整至合适重量后坐好并握住把手。上臂与躯干约呈45°，抬头挺胸，肘部弯曲约90°。这是起始姿势。",null,null],"instructionStatus":"partial"},"Incline_Cable_Flye":{"sourceName":"Incline Cable Flye","name":"上斜绳索飞鸟","instructions":[null,null,null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Incline_Dumbbell_Bench_With_Palms_Facing_In":{"sourceName":"Incline Dumbbell Bench With Palms Facing In","name":"上斜哑铃对握卧推","instructions":[null,null,null,null,null,"按规定次数重复该动作。",null],"instructionStatus":"partial"},"Incline_Dumbbell_Curl":{"sourceName":"Incline Dumbbell Curl","name":"上斜哑铃弯举","instructions":[null,null,"吸气，缓慢将哑铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Incline_Dumbbell_Flyes":{"sourceName":"Incline Dumbbell Flyes","name":"上斜哑铃旋转飞鸟","instructions":["双手各持哑铃，仰卧在倾角不超过30°的上斜凳上。","将双臂伸展至胸部上方，保持肘部微屈。","旋转手腕使掌心朝向自己，两手小指侧相邻，作为起始姿势。","吸气，沿弧线向两侧下放哑铃，同时旋转手腕；到达底端时双臂位于身体两侧，掌心朝上，肘部角度保持稳定。","呼气，沿原路径收拢双臂，并反向旋转手腕至起始姿势。动作主要发生在肩部及手腕，不主动屈伸肘关节。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Incline_Dumbbell_Flyes_-_With_A_Twist":{"sourceName":"Incline Dumbbell Flyes - With A Twist","name":"上斜哑铃旋转飞鸟","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Incline_Dumbbell_Press":{"sourceName":"Incline Dumbbell Press","name":"上斜哑铃卧推","instructions":["仰卧上斜凳，双手各持一只哑铃，先放在大腿上，掌心相对。","借助大腿将哑铃依次抬起至肩宽位置。","转动手腕使掌心朝前，进入起始姿势。","全程控制哑铃，呼气并收缩胸肌向上推起。","顶端手臂伸直，保持一秒，再缓慢下放；下放时间可约为推起的两倍。","按计划规定的次数重复。","完成后，将哑铃安全放回大腿，再放到地面。"],"instructionStatus":"complete"},"Incline_Hammer_Curls":{"sourceName":"Incline Hammer Curls","name":"上斜锤式弯举","instructions":[null,null,null],"instructionStatus":"pending"},"Incline_Inner_Biceps_Curl":{"sourceName":"Incline Inner Biceps Curl","name":"上斜内侧肱二头肌弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Incline_Push-Up":{"sourceName":"Incline Push-Up","name":"上斜俯卧撑","instructions":[null,null,null],"instructionStatus":"pending"},"Incline_Push-Up_Close-Grip":{"sourceName":"Incline Push-Up Close-Grip","name":"上斜俯卧撑窄握距","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。",null,"双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"partial"},"Incline_Push-Up_Depth_Jump":{"sourceName":"Incline Push-Up Depth Jump","name":"上斜俯卧撑深度跳跃","instructions":[null,null,null,null],"instructionStatus":"pending"},"Incline_Push-Up_Medium":{"sourceName":"Incline Push-Up Medium","name":"中距上斜俯卧撑","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。",null,"双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"partial"},"Incline_Push-Up_Reverse_Grip":{"sourceName":"Incline Push-Up Reverse Grip","name":"上斜俯卧撑反向握距","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。",null,"双脚站在杠铃后方，手臂和躯干伸直，作为起始姿势。","保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"partial"},"Incline_Push-Up_Wide":{"sourceName":"Incline Push-Up Wide","name":"宽距上斜俯卧撑","instructions":["面向史密斯机横杆或高度合适、稳固的垫高平台站立。",null,null,"保持身体呈一直线，屈肘将胸部向横杆靠近。","伸展肘关节，将身体推回起始位置。"],"instructionStatus":"partial"},"Intermediate_Groin_Stretch":{"sourceName":"Intermediate Groin Stretch","name":"中级腹股沟拉伸","instructions":[null,null],"instructionStatus":"pending"},"Intermediate_Hip_Flexor_and_Quad_Stretch":{"sourceName":"Intermediate Hip Flexor and Quad Stretch","name":"进阶髋屈肌及股四头肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Internal_Rotation_with_Band":{"sourceName":"Internal Rotation with Band","name":"内旋旋转弹力带","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Inverted_Row":{"sourceName":"Inverted Row","name":"反向划船","instructions":[null,null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Inverted_Row_with_Straps":{"sourceName":"Inverted Row with Straps","name":"吊带反向划船","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Iron_Cross":{"sourceName":"Iron Cross","name":"十字架侧平举","instructions":[],"instructionStatus":"none"},"Iron_Crosses_stretch":{"sourceName":"Iron Crosses (stretch)","name":"十字架拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Isometric_Chest_Squeezes":{"sourceName":"Isometric Chest Squeezes","name":"等长胸肌夹紧","instructions":[null,null,"保持建议时长。","缓慢放松，回到起始状态。",null],"instructionStatus":"partial"},"Isometric_Neck_Exercise_-_Front_And_Back":{"sourceName":"Isometric Neck Exercise - Front And Back","name":"颈部前后等长抗阻","instructions":[null,null,"保持建议时长。","缓慢放松，回到起始状态。",null],"instructionStatus":"partial"},"Isometric_Neck_Exercise_-_Sides":{"sourceName":"Isometric Neck Exercise - Sides","name":"颈部侧向等长抗阻","instructions":[null,null,"保持建议时长。","缓慢放松，回到起始状态。",null],"instructionStatus":"partial"},"Isometric_Wipers":{"sourceName":"Isometric Wipers","name":"等长收缩雨刷式","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"JM_Press":{"sourceName":"JM Press","name":"JM推举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Jackknife_Sit-Up":{"sourceName":"Jackknife Sit-Up","name":"两头起仰卧起坐","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Janda_Sit-Up":{"sourceName":"Janda Sit-Up","name":"扬达仰卧起坐","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Jefferson_Squats":{"sourceName":"Jefferson Squats","name":"杰斐逊深蹲","instructions":[null,null,null,null,null,null,null],"instructionStatus":"pending"},"Jerk_Balance":{"sourceName":"Jerk Balance","name":"挺举平衡","instructions":[null,null,null],"instructionStatus":"pending"},"Jerk_Dip_Squat":{"sourceName":"Jerk Dip Squat","name":"挺举臂屈伸深蹲","instructions":[null,null],"instructionStatus":"pending"},"Jogging_Treadmill":{"sourceName":"Jogging, Treadmill","name":"慢跑跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。",null],"instructionStatus":"partial"},"Keg_Load":{"sourceName":"Keg Load","name":"酒桶负重","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Arnold_Press":{"sourceName":"Kettlebell Arnold Press","name":"壶铃阿诺德推举","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Dead_Clean":{"sourceName":"Kettlebell Dead Clean","name":"壶铃硬拉翻举","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Figure_8":{"sourceName":"Kettlebell Figure 8","name":"壶铃绕腿8字","instructions":[null,null],"instructionStatus":"pending"},"Kettlebell_Halo":{"sourceName":"Kettlebell Halo","name":"壶铃绕头环绕","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Halo_With_Overhead_Extension":{"sourceName":"Kettlebell Halo with Overhead Extension","name":"壶铃绕头接过顶臂屈伸","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Hang_Clean":{"sourceName":"Kettlebell Hang Clean","name":"壶铃悬垂翻举","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_One-Legged_Deadlift":{"sourceName":"Kettlebell One-Legged Deadlift","name":"单腿壶铃硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Overhead_Triceps_Extension":{"sourceName":"Kettlebell Overhead Triceps Extension","name":"壶铃过顶肱三头肌伸展","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Pass_Between_The_Legs":{"sourceName":"Kettlebell Pass Between The Legs","name":"壶铃胯下传递","instructions":[null,null],"instructionStatus":"pending"},"Kettlebell_Pirate_Ships":{"sourceName":"Kettlebell Pirate Ships","name":"壶铃海盗式船式","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Pistol_Squat":{"sourceName":"Kettlebell Pistol Squat","name":"壶铃手枪式深蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Seated_Press":{"sourceName":"Kettlebell Seated Press","name":"壶铃坐姿推举","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Seesaw_Press":{"sourceName":"Kettlebell Seesaw Press","name":"壶铃跷跷板式推举","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Sumo_High_Pull":{"sourceName":"Kettlebell Sumo High Pull","name":"壶铃相扑高拉","instructions":[null,null],"instructionStatus":"pending"},"Kettlebell_Thruster":{"sourceName":"Kettlebell Thruster","name":"壶铃推蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kettlebell_Turkish_Get-Up_Lunge_style":{"sourceName":"Kettlebell Turkish Get-Up (Lunge style)","name":"壶铃土耳其起立（弓步式）","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Turkish_Get-Up_Squat_style":{"sourceName":"Kettlebell Turkish Get-Up (Squat style)","name":"壶铃土耳其起立（深蹲式）","instructions":[null,null,null],"instructionStatus":"pending"},"Kettlebell_Windmill":{"sourceName":"Kettlebell Windmill","name":"壶铃风车式","instructions":[null,null,null],"instructionStatus":"pending"},"Kipping_Muscle_Up":{"sourceName":"Kipping Muscle Up","name":"摆动借力肌肉上","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Knee_Across_The_Body":{"sourceName":"Knee Across The Body","name":"膝盖横跨身体拉伸","instructions":[null,null],"instructionStatus":"pending"},"Knee_Circles":{"sourceName":"Knee Circles","name":"膝绕环","instructions":[null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Knee_Hip_Raise_On_Parallel_Bars":{"sourceName":"Knee/Hip Raise On Parallel Bars","name":"双杠屈膝抬髋","instructions":[null,null,null,"吸气，缓慢回到起始姿势。","按建议次数重复。"],"instructionStatus":"partial"},"Knee_Tuck_Jump":{"sourceName":"Knee Tuck Jump","name":"膝收膝跳跃","instructions":[null,null,null],"instructionStatus":"pending"},"Kneeling_Arm_Drill":{"sourceName":"Kneeling Arm Drill","name":"跪姿手臂训练","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kneeling_Cable_Crunch_With_Alternating_Oblique_Twists":{"sourceName":"Kneeling Cable Crunch With Alternating Oblique Twists","name":"跪姿绳索卷腹交替转体","instructions":[null,null,null,null,null,null,null,null,null],"instructionStatus":"pending"},"Kneeling_Cable_Triceps_Extension":{"sourceName":"Kneeling Cable Triceps Extension","name":"跪姿绳索肱三头肌伸展","instructions":[null,null,null,null,null,"吸气，缓慢回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Kneeling_Forearm_Stretch":{"sourceName":"Kneeling Forearm Stretch","name":"跪姿前臂拉伸","instructions":[null,null],"instructionStatus":"pending"},"Kneeling_High_Pulley_Row":{"sourceName":"Kneeling High Pulley Row","name":"跪姿高位滑轮划船","instructions":[null,null,null],"instructionStatus":"pending"},"Kneeling_Hip_Flexor":{"sourceName":"Kneeling Hip Flexor","name":"跪姿髋部屈肌","instructions":[null,null],"instructionStatus":"pending"},"Kneeling_Jump_Squat":{"sourceName":"Kneeling Jump Squat","name":"跪姿跳跃深蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Kneeling_Single-Arm_High_Pulley_Row":{"sourceName":"Kneeling Single-Arm High Pulley Row","name":"跪姿单臂高位绳索划船","instructions":[null,null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"Kneeling_Squat":{"sourceName":"Kneeling Squat","name":"跪姿深蹲","instructions":[null,null,null],"instructionStatus":"pending"},"Landmine_180s":{"sourceName":"Landmine 180's","name":"地雷管180度","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Landmine_Linear_Jammer":{"sourceName":"Landmine Linear Jammer","name":"地雷管直线推举","instructions":[null,null,null,null,"回到起始位置。"],"instructionStatus":"partial"},"Lateral_Bound":{"sourceName":"Lateral Bound","name":"侧向跨跳","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Lateral_Box_Jump":{"sourceName":"Lateral Box Jump","name":"侧箱跳","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Lateral_Cone_Hops":{"sourceName":"Lateral Cone Hops","name":"侧向锥桶跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Lateral_Raise_-_With_Bands":{"sourceName":"Lateral Raise - With Bands","name":"侧平举使用弹力带","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Latissimus_Dorsi-SMR":{"sourceName":"Latissimus Dorsi-SMR","name":"背阔肌背部自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Leg-Over_Floor_Press":{"sourceName":"Leg-Over Floor Press","name":"跨腿地板卧推","instructions":[null,null,null],"instructionStatus":"pending"},"Leg-Up_Hamstring_Stretch":{"sourceName":"Leg-Up Hamstring Stretch","name":"抬腿腘绳肌拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Leg_Extensions":{"sourceName":"Leg Extensions","name":"坐姿腿屈伸","instructions":["选择合适重量，坐上腿屈伸器械，双手握侧把手，双脚朝前，小腿置于滚垫下方。调整滚垫至踝关节上方，并根据器械设置和个人舒适度调整起始屈膝角度，原动作建议约90°。","呼气，收缩股四头肌伸展膝关节，保持躯干贴稳座椅，顶端收缩一秒。","吸气，缓慢下放至起始角度，控制配重，不要超过设定的活动范围。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Leg_Lift":{"sourceName":"Leg Lift","name":"腿部抬起","instructions":[null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Leg_Press":{"sourceName":"Leg Press","name":"器械腿举","instructions":["坐上腿举器械，双脚踩在前方踏板上，站距约与肩同宽；可按训练目标调整脚距。","解除安全锁，向上推起踏板，双腿接近伸直但不要锁死膝关节，作为起始姿势。","吸气，缓慢下放踏板，按原动作建议屈膝至约90°，保持骨盆与背部稳定贴靠。","呼气，双脚稳固蹬踏板，以股四头肌发力回到起始姿势。","按规定次数重复，结束后确认安全锁完全锁定，再离开器械。"],"instructionStatus":"complete"},"Leg_Pull-In":{"sourceName":"Leg Pull-In","name":"收腿卷腹","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Leverage_Chest_Press":{"sourceName":"Leverage Chest Press","name":"杠杆式器械胸推","instructions":["装入合适重量，按身高调整座椅，使起始位置的把手位于胸肌中部或下部附近。","挺胸抬头，肩胛骨向后收紧，进入起始姿势。","伸展肘关节，将把手向前推出。","顶端短暂停顿后缓慢回到接近起始的位置，整组训练期间保持肌肉张力，避免配重完全归位。"],"instructionStatus":"complete"},"Leverage_Deadlift":{"sourceName":"Leverage Deadlift","name":"杠杆式硬拉","instructions":[null,null],"instructionStatus":"pending"},"Leverage_Decline_Chest_Press":{"sourceName":"Leverage Decline Chest Press","name":"杠杆式下斜胸推","instructions":[null,"伸展肘关节，将把手向前推出。","在顶端短暂停顿后，将重量缓慢放回接近起始位置，保持肌肉张力；整组完成前不要让配重完全归位。"],"instructionStatus":"partial"},"Leverage_High_Row":{"sourceName":"Leverage High Row","name":"杠杆式高位划船","instructions":[null,null,null,null],"instructionStatus":"pending"},"Leverage_Incline_Chest_Press":{"sourceName":"Leverage Incline Chest Press","name":"杠杆式上斜胸推","instructions":[null,"伸展肘关节，将把手向前推出。","在顶端短暂停顿后，将重量缓慢放回接近起始位置，保持肌肉张力；整组完成前不要让配重完全归位。"],"instructionStatus":"partial"},"Leverage_Iso_Row":{"sourceName":"Leverage Iso Row","name":"杠杆式单侧划船","instructions":[null,null,null],"instructionStatus":"pending"},"Leverage_Shoulder_Press":{"sourceName":"Leverage Shoulder Press","name":"杠杆式肩推","instructions":[null,null,null],"instructionStatus":"pending"},"Leverage_Shrug":{"sourceName":"Leverage Shrug","name":"杠杆式耸肩","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Linear_3-Part_Start_Technique":{"sourceName":"Linear 3-Part Start Technique","name":"直线三阶段起跑技术","instructions":[null,null,null,null],"instructionStatus":"pending"},"Linear_Acceleration_Wall_Drill":{"sourceName":"Linear Acceleration Wall Drill","name":"靠墙直线加速训练","instructions":[null,null,null,null],"instructionStatus":"pending"},"Linear_Depth_Jump":{"sourceName":"Linear Depth Jump","name":"直线深度跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Log_Lift":{"sourceName":"Log Lift","name":"原木举","instructions":[null,null,null],"instructionStatus":"pending"},"London_Bridges":{"sourceName":"London Bridges","name":"伦敦桥式","instructions":[null,null,null,null],"instructionStatus":"pending"},"Looking_At_Ceiling":{"sourceName":"Looking At Ceiling","name":"仰卧抬头看天花板","instructions":[null,null],"instructionStatus":"pending"},"Low_Cable_Crossover":{"sourceName":"Low Cable Crossover","name":"低位绳索夹胸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Low_Cable_Triceps_Extension":{"sourceName":"Low Cable Triceps Extension","name":"低位绳索肱三头肌伸展","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Low_Pulley_Row_To_Neck":{"sourceName":"Low Pulley Row To Neck","name":"低位绳索划船至颈部","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lower_Back-SMR":{"sourceName":"Lower Back-SMR","name":"下部背部自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Lower_Back_Curl":{"sourceName":"Lower Back Curl","name":"下部背部弯举","instructions":[null,null],"instructionStatus":"pending"},"Lunge_Pass_Through":{"sourceName":"Lunge Pass Through","name":"弓步穿越","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Lunge_Sprint":{"sourceName":"Lunge Sprint","name":"弓步蹲冲刺跑","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Bent_Leg_Groin":{"sourceName":"Lying Bent Leg Groin","name":"仰卧屈膝腹股沟拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Lying_Cable_Curl":{"sourceName":"Lying Cable Curl","name":"仰卧绳索弯举","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Cambered_Barbell_Row":{"sourceName":"Lying Cambered Barbell Row","name":"仰卧弯曲杠铃划船","instructions":[null,null,null,null],"instructionStatus":"pending"},"Lying_Close-Grip_Bar_Curl_On_High_Pulley":{"sourceName":"Lying Close-Grip Bar Curl On High Pulley","name":"仰卧窄握距杠弯举高位滑轮","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head":{"sourceName":"Lying Close-Grip Barbell Triceps Extension Behind The Head","name":"仰卧窄握距杠铃肱三头肌伸展后侧头部","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Close-Grip_Barbell_Triceps_Press_To_Chin":{"sourceName":"Lying Close-Grip Barbell Triceps Press To Chin","name":"仰卧窄握距杠铃肱三头肌推举下巴","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Crossover":{"sourceName":"Lying Crossover","name":"仰卧夹胸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Lying_Dumbbell_Tricep_Extension":{"sourceName":"Lying Dumbbell Tricep Extension","name":"仰卧哑铃肱三头肌伸展","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Face_Down_Plate_Neck_Resistance":{"sourceName":"Lying Face Down Plate Neck Resistance","name":"仰卧面下杠铃片颈部抗阻","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Face_Up_Plate_Neck_Resistance":{"sourceName":"Lying Face Up Plate Neck Resistance","name":"仰卧面上杠铃片颈部抗阻","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Glute":{"sourceName":"Lying Glute","name":"仰卧臀部","instructions":[null,null,null,null],"instructionStatus":"pending"},"Lying_Hamstring":{"sourceName":"Lying Hamstring","name":"仰卧腘绳肌","instructions":[null,null,null],"instructionStatus":"pending"},"Lying_High_Bench_Barbell_Curl":{"sourceName":"Lying High Bench Barbell Curl","name":"仰卧高位凳杠铃弯举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Leg_Curls":{"sourceName":"Lying Leg Curls","name":"俯卧腿弯举","instructions":["按身高调整器械滚垫，俯卧在腿弯举凳上，使滚垫贴于小腿后侧靠近踝关节的位置。倾斜式凳面也可用于此动作。","躯干贴稳凳面，双腿伸展，双手握住侧把手，脚尖自然朝前，作为起始姿势。","呼气并屈膝，将小腿尽可能向臀部方向弯起，保持大腿不离开凳面，顶峰停留一秒。","吸气，控制双腿恢复起始位置，按规定次数重复。"],"instructionStatus":"complete"},"Lying_Machine_Squat":{"sourceName":"Lying Machine Squat","name":"仰卧器械深蹲","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_One-Arm_Lateral_Raise":{"sourceName":"Lying One-Arm Lateral Raise","name":"仰卧单臂侧平举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Prone_Quadriceps":{"sourceName":"Lying Prone Quadriceps","name":"仰卧俯卧股四头肌","instructions":[null,null,null,null],"instructionStatus":"pending"},"Lying_Rear_Delt_Raise":{"sourceName":"Lying Rear Delt Raise","name":"仰卧后侧三角肌平举","instructions":[null,null,null,null,"按建议次数完成后，换另一侧手臂重复。"],"instructionStatus":"partial"},"Lying_Supine_Dumbbell_Curl":{"sourceName":"Lying Supine Dumbbell Curl","name":"仰卧仰卧哑铃弯举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Lying_T-Bar_Row":{"sourceName":"Lying T-Bar Row","name":"仰卧T杠划船","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Lying_Triceps_Press":{"sourceName":"Lying Triceps Press","name":"仰卧曲杆臂屈伸","instructions":["仰卧平板凳，双脚踩地，准备曲杆或直杆。","以中等握距正握杠铃，安全举至胸部上方，双臂伸直且大致垂直于地面，肘部靠拢。","吸气，保持上臂和肘部稳定，屈肘缓慢将杠铃下放至额头附近，避免碰撞头部。","呼气，收缩肱三头肌并伸肘，将杠铃举回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Machine_Bench_Press":{"sourceName":"Machine Bench Press","name":"坐姿器械胸推","instructions":["坐上胸推器械，选择合适的训练重量。","踩下器械辅助踏杆（若有），使把手前移，便于握住并伸展手臂。","掌心朝下握住把手，抬肘使上臂在身体两侧大致与地面平行，前臂朝前。将把手推至手臂伸展位置，作为起始姿势。","吸气，控制把手向身体方向回收。","呼气，收缩胸肌将把手向前推出，顶峰保持一秒。","按计划规定的次数重复。","完成后再次踩下辅助踏杆，缓慢将把手恢复至原始位置。"],"instructionStatus":"complete"},"Machine_Bicep_Curl":{"sourceName":"Machine Bicep Curl","name":"器械肱二头肌弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Machine_Preacher_Curls":{"sourceName":"Machine Preacher Curls","name":"器械牧师凳弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Machine_Shoulder_Military_Press":{"sourceName":"Machine Shoulder (Military) Press","name":"器械肩推","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Machine_Triceps_Extension":{"sourceName":"Machine Triceps Extension","name":"器械肱三头肌伸展","instructions":[null,null,null,null],"instructionStatus":"pending"},"Medicine_Ball_Chest_Pass":{"sourceName":"Medicine Ball Chest Pass","name":"药球胸前传球","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Medicine_Ball_Full_Twist":{"sourceName":"Medicine Ball Full Twist","name":"药球球全程转体","instructions":[null,null,null,null],"instructionStatus":"pending"},"Medicine_Ball_Scoop_Throw":{"sourceName":"Medicine Ball Scoop Throw","name":"药球铲式抛掷","instructions":[null,null,null],"instructionStatus":"pending"},"Middle_Back_Shrug":{"sourceName":"Middle Back Shrug","name":"中部背部耸肩","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Middle_Back_Stretch":{"sourceName":"Middle Back Stretch","name":"中部背部拉伸","instructions":[null,null],"instructionStatus":"pending"},"Mixed_Grip_Chin":{"sourceName":"Mixed Grip Chin","name":"混合握距反手引体向上","instructions":[null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Monster_Walk":{"sourceName":"Monster Walk","name":"怪兽走","instructions":[null,null,null],"instructionStatus":"pending"},"Mountain_Climbers":{"sourceName":"Mountain Climbers","name":"登山登山跑","instructions":[null,null],"instructionStatus":"pending"},"Moving_Claw_Series":{"sourceName":"Moving Claw Series","name":"移动爪式系列","instructions":[null,null,null],"instructionStatus":"pending"},"Muscle_Snatch":{"sourceName":"Muscle Snatch","name":"肌肉抓举","instructions":[null,null,null],"instructionStatus":"pending"},"Muscle_Up":{"sourceName":"Muscle Up","name":"双力臂","instructions":[null,null,null,null],"instructionStatus":"pending"},"Narrow_Stance_Hack_Squats":{"sourceName":"Narrow Stance Hack Squats","name":"窄距站距哈克深蹲","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Narrow_Stance_Leg_Press":{"sourceName":"Narrow Stance Leg Press","name":"窄距站距腿举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Narrow_Stance_Squats":{"sourceName":"Narrow Stance Squats","name":"窄距站距深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,"缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。",null,"按建议次数重复。"],"instructionStatus":"partial"},"Natural_Glute_Ham_Raise":{"sourceName":"Natural Glute Ham Raise","name":"自重臀腿弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Neck-SMR":{"sourceName":"Neck-SMR","name":"颈部自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Neck_Press":{"sourceName":"Neck Press","name":"颈部推举","instructions":[null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Oblique_Crunches":{"sourceName":"Oblique Crunches","name":"腹斜肌卷腹","instructions":[null,null,null,null,null,null,"左右交替进行，直到两侧均完成建议次数。"],"instructionStatus":"partial"},"Oblique_Crunches_-_On_The_Floor":{"sourceName":"Oblique Crunches - On The Floor","name":"地面侧腹卷腹","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Olympic_Squat":{"sourceName":"Olympic Squat","name":"奥林匹克深蹲","instructions":[null,null,null],"instructionStatus":"pending"},"On-Your-Back_Quad_Stretch":{"sourceName":"On-Your-Back Quad Stretch","name":"仰卧股四头肌拉伸","instructions":[null,null,null,"换另一侧。"],"instructionStatus":"partial"},"On_Your_Side_Quad_Stretch":{"sourceName":"On Your Side Quad Stretch","name":"侧卧股四头肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"One-Arm_Dumbbell_Row":{"sourceName":"One-Arm Dumbbell Row","name":"单臂哑铃划船","instructions":["准备平板凳和哑铃。","将右膝和右手分别支撑在凳面两端，屈髋前倾，使躯干接近与地面平行。","左手握住哑铃，手臂自然下垂，掌心朝向身体，保持腰背稳定。","呼气，将哑铃拉向胸部侧方，肘部贴近身体，躯干保持稳定。顶峰收缩背部肌肉，避免仅靠手臂拉动。","吸气，控制哑铃垂直下放至起始位置。","按计划规定的次数重复。","换另一侧手臂重复。"],"instructionStatus":"complete"},"One-Arm_Flat_Bench_Dumbbell_Flye":{"sourceName":"One-Arm Flat Bench Dumbbell Flye","name":"单臂平板凳哑铃飞鸟","instructions":[null,null,null,null,"顶峰收缩停留一秒，然后按规定次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One-Arm_High-Pulley_Cable_Side_Bends":{"sourceName":"One-Arm High-Pulley Cable Side Bends","name":"单臂高位绳索侧屈","instructions":[null,null,null,null,null,null,"重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"One-Arm_Incline_Lateral_Raise":{"sourceName":"One-Arm Incline Lateral Raise","name":"单臂上斜侧平举","instructions":[null,null,null,null,"按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One-Arm_Kettlebell_Clean":{"sourceName":"One-Arm Kettlebell Clean","name":"单臂壶铃翻举","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Clean_and_Jerk":{"sourceName":"One-Arm Kettlebell Clean and Jerk","name":"单臂壶铃翻挺","instructions":[null,null,"屈膝下沉身体，保持躯干直立。",null,null,null],"instructionStatus":"partial"},"One-Arm_Kettlebell_Floor_Press":{"sourceName":"One-Arm Kettlebell Floor Press","name":"单臂壶铃地板推举","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Jerk":{"sourceName":"One-Arm Kettlebell Jerk","name":"单臂壶铃挺举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。",null,null],"instructionStatus":"partial"},"One-Arm_Kettlebell_Military_Press_To_The_Side":{"sourceName":"One-Arm Kettlebell Military Press To The Side","name":"单臂壶铃侧向推举","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Para_Press":{"sourceName":"One-Arm Kettlebell Para Press","name":"单臂壶铃侧向推举","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Push_Press":{"sourceName":"One-Arm Kettlebell Push Press","name":"单臂壶铃借力推举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。",null],"instructionStatus":"partial"},"One-Arm_Kettlebell_Row":{"sourceName":"One-Arm Kettlebell Row","name":"单臂壶铃划船","instructions":[null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Snatch":{"sourceName":"One-Arm Kettlebell Snatch","name":"单臂壶铃抓举","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Split_Jerk":{"sourceName":"One-Arm Kettlebell Split Jerk","name":"单臂壶铃分腿挺举","instructions":["握住壶铃把手。通过伸展双腿和髋部，将壶铃拉向肩部并翻至肩前。翻转手腕，使掌心朝前。这是起始姿势。","屈膝下沉身体，保持躯干直立。",null,null,null],"instructionStatus":"partial"},"One-Arm_Kettlebell_Split_Snatch":{"sourceName":"One-Arm Kettlebell Split Snatch","name":"单臂壶铃分腿抓举","instructions":[null,null,null,null],"instructionStatus":"pending"},"One-Arm_Kettlebell_Swings":{"sourceName":"One-Arm Kettlebell Swings","name":"单臂壶铃摆动","instructions":[],"instructionStatus":"none"},"One-Arm_Long_Bar_Row":{"sourceName":"One-Arm Long Bar Row","name":"单臂长杠划船","instructions":[null,null,null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"One-Arm_Medicine_Ball_Slam":{"sourceName":"One-Arm Medicine Ball Slam","name":"单臂药球球砸球","instructions":[null,null,null,null],"instructionStatus":"pending"},"One-Arm_Open_Palm_Kettlebell_Clean":{"sourceName":"One-Arm Open Palm Kettlebell Clean","name":"单臂开掌壶铃翻举","instructions":[null,null,null,null],"instructionStatus":"pending"},"One-Arm_Overhead_Kettlebell_Squats":{"sourceName":"One-Arm Overhead Kettlebell Squats","name":"单臂过顶壶铃深蹲","instructions":[null,null,null],"instructionStatus":"pending"},"One-Arm_Side_Deadlift":{"sourceName":"One-Arm Side Deadlift","name":"单臂侧向硬拉","instructions":[null,null,null,null,"按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One-Arm_Side_Laterals":{"sourceName":"One-Arm Side Laterals","name":"单臂侧平举","instructions":[null,null,null,null,"按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One-Legged_Cable_Kickback":{"sourceName":"One-Legged Cable Kickback","name":"单腿绳索后踢","instructions":[null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"One_Arm_Against_Wall":{"sourceName":"One Arm Against Wall","name":"单臂靠墙拉伸","instructions":[null,null],"instructionStatus":"pending"},"One_Arm_Chin-Up":{"sourceName":"One Arm Chin-Up","name":"单臂反手引体向上","instructions":[null,null,null,"向下后拉肩部和上臂，将躯干拉起，直到横杆接近上胸部。发力时呼气。到达收缩位置时主动挤压背部肌肉。躯干保持稳定，主要由手臂完成拉动；前臂只负责握住横杆。","顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。","按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One_Arm_Dumbbell_Bench_Press":{"sourceName":"One Arm Dumbbell Bench Press","name":"单臂哑铃卧推","instructions":[null,null,null,null,null,"按照训练计划规定的次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One_Arm_Dumbbell_Preacher_Curl":{"sourceName":"One Arm Dumbbell Preacher Curl","name":"单臂哑铃牧师凳弯举","instructions":[null,null,null,"肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One_Arm_Floor_Press":{"sourceName":"One Arm Floor Press","name":"单臂地板推举","instructions":[null,null,null,null,null,null,"换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One_Arm_Lat_Pulldown":{"sourceName":"One Arm Lat Pulldown","name":"单臂背阔肌下拉","instructions":[null,null,null,null],"instructionStatus":"pending"},"One_Arm_Pronated_Dumbbell_Triceps_Extension":{"sourceName":"One Arm Pronated Dumbbell Triceps Extension","name":"单臂旋前哑铃肱三头肌伸展","instructions":[null,null,null,null,null,"换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"One_Arm_Supinated_Dumbbell_Triceps_Extension":{"sourceName":"One Arm Supinated Dumbbell Triceps Extension","name":"单臂旋后哑铃肱三头肌伸展","instructions":[null,null,null,null,null,"换另一侧手臂，重复动作。",null],"instructionStatus":"partial"},"One_Half_Locust":{"sourceName":"One Half Locust","name":"半蝗虫式","instructions":[null,null,null,null],"instructionStatus":"pending"},"One_Handed_Hang":{"sourceName":"One Handed Hang","name":"单手悬垂","instructions":[null],"instructionStatus":"pending"},"One_Knee_To_Chest":{"sourceName":"One Knee To Chest","name":"单膝抱胸拉伸","instructions":[null,null,null,null],"instructionStatus":"pending"},"One_Leg_Barbell_Squat":{"sourceName":"One Leg Barbell Squat","name":"单腿杠铃深蹲","instructions":[null,null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Open_Palm_Kettlebell_Clean":{"sourceName":"Open Palm Kettlebell Clean","name":"开掌壶铃翻举","instructions":[null,null,null],"instructionStatus":"pending"},"Otis-Up":{"sourceName":"Otis-Up","name":"奥蒂斯上","instructions":[null,null,null,null],"instructionStatus":"pending"},"Overhead_Cable_Curl":{"sourceName":"Overhead Cable Curl","name":"过顶绳索弯举","instructions":[null,null,null,null,null,"按训练计划规定的次数重复。"],"instructionStatus":"partial"},"Overhead_Lat":{"sourceName":"Overhead Lat","name":"过顶背阔肌","instructions":[null,null,null],"instructionStatus":"pending"},"Overhead_Slam":{"sourceName":"Overhead Slam","name":"过顶砸球","instructions":[null,null,null,null],"instructionStatus":"pending"},"Overhead_Squat":{"sourceName":"Overhead Squat","name":"过顶深蹲","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Overhead_Stretch":{"sourceName":"Overhead Stretch","name":"过顶拉伸","instructions":[null,null],"instructionStatus":"pending"},"Overhead_Triceps":{"sourceName":"Overhead Triceps","name":"过顶肱三头肌","instructions":[null,null,null],"instructionStatus":"pending"},"Pallof_Press":{"sourceName":"Pallof Press","name":"帕洛夫推举","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Pallof_Press_With_Rotation":{"sourceName":"Pallof Press With Rotation","name":"帕洛夫旋转推","instructions":[null,null,null,null,null,null,null,"重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Down Dumbbell Wrist Curl Over A Bench","name":"俯掌哑铃腕弯举","instructions":[null,"双膝跪地，身体朝向平板凳。",null,"呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"partial"},"Palms-Down_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Down Wrist Curl Over A Bench","name":"俯掌腕弯举","instructions":[null,"双膝跪地，身体朝向平板凳。",null,"呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"partial"},"Palms-Up_Barbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Up Barbell Wrist Curl Over A Bench","name":"仰掌杠铃腕弯举","instructions":[null,"双膝跪地，身体朝向平板凳。",null,"呼气，向上弯曲手腕。","吸气，缓慢将手腕放回起始位置。","保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"partial"},"Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench":{"sourceName":"Palms-Up Dumbbell Wrist Curl Over A Bench","name":"仰掌哑铃腕弯举","instructions":[null,"双膝跪地，身体朝向平板凳。",null,"呼气，向上弯曲手腕。",null,"保持前臂固定，动作仅由手腕完成。","按建议次数重复。"],"instructionStatus":"partial"},"Parallel_Bar_Dip":{"sourceName":"Parallel Bar Dip","name":"双杠臂屈伸","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Pelvic_Tilt_Into_Bridge":{"sourceName":"Pelvic Tilt Into Bridge","name":"骨盆后倾接臀桥","instructions":[null,null,null],"instructionStatus":"pending"},"Peroneals-SMR":{"sourceName":"Peroneals-SMR","name":"腓骨肌群筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Peroneals_Stretch":{"sourceName":"Peroneals Stretch","name":"腓骨肌群拉伸","instructions":[null,null],"instructionStatus":"pending"},"Physioball_Hip_Bridge":{"sourceName":"Physioball Hip Bridge","name":"健身球髋部臀桥","instructions":[null,null,null],"instructionStatus":"pending"},"Pin_Presses":{"sourceName":"Pin Presses","name":"安全销卧推","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Piriformis-SMR":{"sourceName":"Piriformis-SMR","name":"梨状肌自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Plank":{"sourceName":"Plank","name":"平板支撑","instructions":["俯卧撑姿势准备，以前臂和脚尖支撑身体，肘部位于肩部正下方。","收紧腹部和臀部，保持头部、躯干和腿部在一条直线上，维持稳定姿势。"],"instructionStatus":"complete"},"Plate_Pinch":{"sourceName":"Plate Pinch","name":"杠铃片捏握","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Plate_Twist":{"sourceName":"Plate Twist","name":"杠铃片转体","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Platform_Hamstring_Slides":{"sourceName":"Platform Hamstring Slides","name":"平台滑动腿弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Plie_Dumbbell_Squat":{"sourceName":"Plie Dumbbell Squat","name":"相扑式哑铃深蹲","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Plyo_Kettlebell_Pushups":{"sourceName":"Plyo Kettlebell Pushups","name":"增强式壶铃俯卧撑","instructions":[null,null,null],"instructionStatus":"pending"},"Plyo_Push-up":{"sourceName":"Plyo Push-up","name":"增强式俯卧撑","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Posterior_Tibialis_Stretch":{"sourceName":"Posterior Tibialis Stretch","name":"后侧胫骨肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Power_Clean":{"sourceName":"Power Clean","name":"力量翻举","instructions":[null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null],"instructionStatus":"pending"},"Power_Clean_from_Blocks":{"sourceName":"Power Clean from Blocks","name":"垫块起始高翻","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Power_Jerk":{"sourceName":"Power Jerk","name":"力量挺举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Power_Partials":{"sourceName":"Power Partials","name":"力量半程","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Power_Snatch":{"sourceName":"Power Snatch","name":"力量抓举","instructions":[null,null,"进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。",null,null],"instructionStatus":"partial"},"Power_Snatch_from_Blocks":{"sourceName":"Power Snatch from Blocks","name":"垫块起始高抓","instructions":[null,null,"进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。",null,null],"instructionStatus":"partial"},"Power_Stairs":{"sourceName":"Power Stairs","name":"力量登阶","instructions":[null,null,null,null],"instructionStatus":"pending"},"Preacher_Curl":{"sourceName":"Preacher Curl","name":"曲杆牧师凳弯举","instructions":["准备牧师凳和曲杆，双手握住内侧窄握位置，掌心朝前并随曲杆角度略向内倾。可请同伴协助递杆。","上臂贴住牧师凳靠垫，胸部靠稳，握住曲杆并弯举至肩部附近，作为起始姿势。","吸气，缓慢下放曲杆，直至肘部接近伸直、肱二头肌得到充分拉伸，避免强行锁死肘关节。","呼气，收缩肱二头肌将曲杆弯举至肩部附近，顶峰保持一秒。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Preacher_Hammer_Dumbbell_Curl":{"sourceName":"Preacher Hammer Dumbbell Curl","name":"牧师凳锤式哑铃弯举","instructions":[null,null,null,"肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。"],"instructionStatus":"partial"},"Press_Sit-Up":{"sourceName":"Press Sit-Up","name":"推举仰卧起坐","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Prone_Manual_Hamstring":{"sourceName":"Prone Manual Hamstring","name":"俯卧手动腘绳肌","instructions":[null,null,null],"instructionStatus":"pending"},"Prowler_Sprint":{"sourceName":"Prowler Sprint","name":"推雪橇冲刺跑","instructions":[null,null,null],"instructionStatus":"pending"},"Pull_Through":{"sourceName":"Pull Through","name":"绳索髋后拉","instructions":[null,null],"instructionStatus":"pending"},"Pullups":{"sourceName":"Pullups","name":"引体向上","instructions":["掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直悬垂，躯干略后倾（原动作约30°），保持腰背自然曲线并挺胸。","呼气，带动肩部和上臂向下向后，使身体上升，胸部朝向单杠。顶峰收缩背部，保持躯干稳定，避免摆动。前臂主要负责握杠。","顶峰停留一秒，吸气缓慢下降，直到双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Push-Up_Wide":{"sourceName":"Push-Up Wide","name":"宽距俯卧撑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Push-Ups_-_Close_Triceps_Position":{"sourceName":"Push-Ups - Close Triceps Position","name":"窄距肱三头肌俯卧撑","instructions":[null,"吸气，缓慢下降身体，直到胸部接近地面。",null,"在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"partial"},"Push-Ups_With_Feet_Elevated":{"sourceName":"Push-Ups With Feet Elevated","name":"抬脚俯卧撑","instructions":[null,null,"吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"partial"},"Push-Ups_With_Feet_On_An_Exercise_Ball":{"sourceName":"Push-Ups With Feet On An Exercise Ball","name":"双脚置于健身球俯卧撑","instructions":[null,null,"吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"partial"},"Push_Press":{"sourceName":"Push Press","name":"推推举","instructions":[],"instructionStatus":"none"},"Push_Press_-_Behind_the_Neck":{"sourceName":"Push Press - Behind the Neck","name":"颈后借力推举","instructions":[null,null,null],"instructionStatus":"pending"},"Push_Up_to_Side_Plank":{"sourceName":"Push Up to Side Plank","name":"俯卧撑转侧平板支撑","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Pushups":{"sourceName":"Pushups","name":"俯卧撑","instructions":["俯身撑地，双手略宽于肩，手臂伸直支撑身体，头部、躯干和腿部保持一条直线。","吸气，屈肘缓慢下降，直到胸部接近地面。","呼气，双手推地，将上半身推回起始位置，同时收紧胸部。","顶部短暂停顿，按计划次数重复。"],"instructionStatus":"complete"},"Pushups_Close_and_Wide_Hand_Positions":{"sourceName":"Pushups (Close and Wide Hand Positions)","name":"窄距与宽距交替俯卧撑","instructions":[null,"吸气，缓慢下降身体，直到胸部接近地面。","呼气，收缩胸肌，将上身推回起始位置，并主动夹紧胸部。","在顶峰收缩位置停留一秒，然后按规定次数重复。"],"instructionStatus":"partial"},"Pyramid":{"sourceName":"Pyramid","name":"金字塔式训练","instructions":[null,null],"instructionStatus":"pending"},"Quad_Stretch":{"sourceName":"Quad Stretch","name":"股四头肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Quadriceps-SMR":{"sourceName":"Quadriceps-SMR","name":"股四头肌自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Quick_Leap":{"sourceName":"Quick Leap","name":"快速跨跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Rack_Delivery":{"sourceName":"Rack Delivery","name":"杠铃架递送动作","instructions":[null,null,null],"instructionStatus":"pending"},"Rack_Pull_with_Bands":{"sourceName":"Rack Pull with Bands","name":"架上拉使用弹力带","instructions":[null,null,null],"instructionStatus":"pending"},"Rack_Pulls":{"sourceName":"Rack Pulls","name":"架上硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Rear_Leg_Raises":{"sourceName":"Rear Leg Raises","name":"后侧腿部平举","instructions":[null,null],"instructionStatus":"pending"},"Recumbent_Bike":{"sourceName":"Recumbent Bike","name":"卧式健身车","instructions":["首先坐上健身车，并根据身高调整座椅。","从菜单中选择所需模式，必要时先踩踏启动。可使用手动模式或选择预设程序。通常可输入年龄和体重来估算运动消耗；训练过程中可调整阻力，也可握住把手监测心率，帮助控制训练强度。",null],"instructionStatus":"partial"},"Return_Push_from_Stance":{"sourceName":"Return Push from Stance","name":"站姿回推","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Reverse_Band_Bench_Press":{"sourceName":"Reverse Band Bench Press","name":"反向弹力带辅助卧推","instructions":[null,null,"从架上取下杠铃时不要让肩部前伸。用力握紧杠铃，想象将杠铃向两侧拉开。将杠铃下放至下胸部或上腹部，始终保持杠铃、手腕和肘部处于同一直线。","杠铃触及躯干后短暂停顿，然后尽可能有力地向上推起。直到手臂伸直前，肘部保持靠近身体。"],"instructionStatus":"partial"},"Reverse_Band_Box_Squat":{"sourceName":"Reverse Band Box Squat","name":"反向弹力带箱式深蹲","instructions":[null,"先站到杠铃下方，将杠铃横放在肩后上方。夹紧肩胛骨并将肘部向前转，收紧上背部。将杠铃从架上取下，保持核心收紧、腰背自然伸展，后退至站位。站距加宽可更多刺激背部、臀肌、内收肌和腘绳肌；站距收窄则更偏向股四头肌。全程目视前方。","收紧背部、肩部和核心，屈膝并向后推髋开始下蹲。臀部向后坐，直到坐到箱凳上。理想情况下，小腿与地面垂直。坐到箱凳后短暂停顿，放松髋屈肌。切勿借助箱凳反弹起身。","重心放在脚跟，膝盖向外推，带动身体从箱凳上向上起身。保持全身紧绷，动作结束后注意将杠铃安全放回架上。"],"instructionStatus":"partial"},"Reverse_Band_Deadlift":{"sourceName":"Reverse Band Deadlift","name":"反向弹力带硬拉","instructions":[null,null,null,"杠铃经过膝盖后，主动向后拉杠，同时夹紧肩胛骨并将髋部向前顶。","屈髋，将杠铃控制下放至地面。"],"instructionStatus":"partial"},"Reverse_Band_Power_Squat":{"sourceName":"Reverse Band Power Squat","name":"反向弹力带力量深蹲","instructions":[null,null,null,"重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"partial"},"Reverse_Band_Sumo_Deadlift":{"sourceName":"Reverse Band Sumo Deadlift","name":"反向弹力带相扑硬拉","instructions":[null,null,"深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"partial"},"Reverse_Barbell_Curl":{"sourceName":"Reverse Barbell Curl","name":"反向杠铃弯举","instructions":[null,"保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Barbell_Preacher_Curls":{"sourceName":"Reverse Barbell Preacher Curls","name":"反向杠铃牧师凳弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Cable_Curl":{"sourceName":"Reverse Cable Curl","name":"反向绳索弯举","instructions":[null,"保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Crunch":{"sourceName":"Reverse Crunch","name":"反向卷腹","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Flyes":{"sourceName":"Reverse Flyes","name":"反向飞鸟","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Flyes_With_External_Rotation":{"sourceName":"Reverse Flyes With External Rotation","name":"反向飞鸟接外旋","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Grip_Bent-Over_Rows":{"sourceName":"Reverse Grip Bent-Over Rows","name":"反向握距屈过顶划船","instructions":[null,null,null,"吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Grip_Triceps_Pushdown":{"sourceName":"Reverse Grip Triceps Pushdown","name":"反向握距肱三头肌绳索下压","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Hyperextension":{"sourceName":"Reverse Hyperextension","name":"反向挺身","instructions":[null,null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Reverse_Machine_Flyes":{"sourceName":"Reverse Machine Flyes","name":"器械反向飞鸟","instructions":["将把手调整至反向飞鸟的起始位置，选定重量，调整座椅使把手与肩部等高。掌心朝内握住把手。","沿半圆弧线向身体两侧及后方拉开双手，收缩三角肌后束。","保持肘部微屈，主要通过肩关节完成动作。","在后方顶峰位置短暂停顿，再缓慢将把手放回起始位置。"],"instructionStatus":"complete"},"Reverse_Plate_Curls":{"sourceName":"Reverse Plate Curls","name":"反向杠铃片弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Reverse_Triceps_Bench_Press":{"sourceName":"Reverse Triceps Bench Press","name":"反向肱三头肌卧推","instructions":[null,null,"顶峰停留一秒后，呼气并用肱三头肌发力，将杠铃推回起始位置。手臂伸直后保持一秒，再缓慢下放。注意：下放时间至少应是推起时间的两倍。","按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Rhomboids-SMR":{"sourceName":"Rhomboids-SMR","name":"菱形肌自我肌筋膜放松","instructions":[null,null],"instructionStatus":"pending"},"Rickshaw_Carry":{"sourceName":"Rickshaw Carry","name":"农夫架搬运","instructions":[null,null],"instructionStatus":"pending"},"Rickshaw_Deadlift":{"sourceName":"Rickshaw Deadlift","name":"农夫架硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Ring_Dips":{"sourceName":"Ring Dips","name":"吊环臂屈伸","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Rocket_Jump":{"sourceName":"Rocket Jump","name":"火箭跳跃","instructions":[null,null,null],"instructionStatus":"pending"},"Rocking_Standing_Calf_Raise":{"sourceName":"Rocking Standing Calf Raise","name":"摇摆站姿提踵","instructions":[null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,null,"吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。",null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Rocky_Pull-Ups_Pulldowns":{"sourceName":"Rocky Pull-Ups/Pulldowns","name":"洛基式引体/下拉","instructions":["采用宽握距正握引体向上杆。","双臂向前伸直，按选定握距握住杠铃。躯干向后倾约30°，腰背自然伸展、挺胸。这是起始姿势。","向下后拉肩部和上臂，将躯干拉起，直到横杆接近上胸部。发力时呼气。到达收缩位置时主动挤压背部肌肉。躯干保持稳定，主要由手臂完成拉动；前臂只负责握住横杆。","顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。",null,null],"instructionStatus":"partial"},"Romanian_Deadlift":{"sourceName":"Romanian Deadlift","name":"罗马尼亚硬拉","instructions":["双手握住杠铃，站稳后保持膝盖微屈，背部自然挺直。","以髋关节为主向后推臀，杠铃贴近腿部向下移动。","当腘绳肌出现明显拉伸感时停止下放，不要为了追求幅度而弓背。","收紧臀部和大腿后侧，伸髋站回起始位置。","按计划次数重复，保持动作平稳可控。"],"instructionStatus":"complete"},"Romanian_Deadlift_from_Deficit":{"sourceName":"Romanian Deadlift from Deficit","name":"垫高起始罗马尼亚硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Rope_Climb":{"sourceName":"Rope Climb","name":"爬绳","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Rope_Crunch":{"sourceName":"Rope Crunch","name":"绳索卷腹","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Rope_Jumping":{"sourceName":"Rope Jumping","name":"绳索跳跃","instructions":[null,null],"instructionStatus":"pending"},"Rope_Straight-Arm_Pulldown":{"sourceName":"Rope Straight-Arm Pulldown","name":"绳索直臂下压","instructions":[null,null,null,null],"instructionStatus":"pending"},"Round_The_World_Shoulder_Stretch":{"sourceName":"Round The World Shoulder Stretch","name":"肩部环绕拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Rowing_Stationary":{"sourceName":"Rowing, Stationary","name":"划船机固定式","instructions":[null,null,null],"instructionStatus":"pending"},"Runners_Stretch":{"sourceName":"Runner's Stretch","name":"跑者拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Running_Treadmill":{"sourceName":"Running, Treadmill","name":"跑步跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。",null],"instructionStatus":"partial"},"Russian_Twist":{"sourceName":"Russian Twist","name":"俄罗斯转体","instructions":["仰卧地面，屈膝，可将双脚固定在稳固物体下方或由同伴协助固定。","抬起上身，使躯干与大腿形成V形，双手交握并向身体前方伸出。","呼气，将躯干向右侧转动，双臂随躯干移动。","保持收缩一秒，控制回到中间，再以相同方式转向左侧，保持自然呼吸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Sandbag_Load":{"sourceName":"Sandbag Load","name":"沙袋负重","instructions":[null,null,null,null],"instructionStatus":"pending"},"Scapular_Pull-Up":{"sourceName":"Scapular Pull-Up","name":"肩胛引体向上","instructions":[null,null,null],"instructionStatus":"pending"},"Scissor_Kick":{"sourceName":"Scissor Kick","name":"剪刀腿","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Scissors_Jump":{"sourceName":"Scissors Jump","name":"剪刀跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Band_Hamstring_Curl":{"sourceName":"Seated Band Hamstring Curl","name":"坐姿弹力带腘绳肌弯举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Barbell_Military_Press":{"sourceName":"Seated Barbell Military Press","name":"坐姿杠铃军事推举推举","instructions":[null,null,null,"呼气，将杠铃抬回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Seated_Barbell_Twist":{"sourceName":"Seated Barbell Twist","name":"坐姿杠铃转体","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Bent-Over_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Seated Bent-Over One-Arm Dumbbell Triceps Extension","name":"坐姿屈过顶单臂哑铃肱三头肌伸展","instructions":[null,null,null,null,null,"按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Seated_Bent-Over_Rear_Delt_Raise":{"sourceName":"Seated Bent-Over Rear Delt Raise","name":"坐姿屈过顶后侧三角肌平举","instructions":[null,null,null,null,"顶端收缩一秒后，缓慢将哑铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Seated_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Seated Bent-Over Two-Arm Dumbbell Triceps Extension","name":"坐姿屈过顶双臂哑铃肱三头肌伸展","instructions":[null,null,null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Seated_Biceps":{"sourceName":"Seated Biceps","name":"坐姿肱二头肌","instructions":[null,null,null],"instructionStatus":"pending"},"Seated_Cable_Rows":{"sourceName":"Seated Cable Rows","name":"坐姿绳索划船","instructions":["使用低位滑轮划船器械及V形把手（掌心相对）。坐稳，双脚踩住踏板，膝关节微屈，不要锁死。","保持背部自然曲线，略向前倾并握住V形把手。","双臂伸直，躯干回到大致直立的位置，挺胸，感受背阔肌拉伸，作为起始姿势。","保持躯干稳定，呼气，将把手拉向腹部，肘部靠近躯干，主动收缩背部肌肉。停留一秒，然后吸气缓慢伸臂还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Seated_Cable_Shoulder_Press":{"sourceName":"Seated Cable Shoulder Press","name":"坐姿绳索肩推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Calf_Raise":{"sourceName":"Seated Calf Raise","name":"坐姿提踵","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Calf_Stretch":{"sourceName":"Seated Calf Stretch","name":"坐姿小腿拉伸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Close-Grip_Concentration_Barbell_Curl":{"sourceName":"Seated Close-Grip Concentration Barbell Curl","name":"坐姿窄握距集中式杠铃弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Dumbbell_Curl":{"sourceName":"Seated Dumbbell Curl","name":"坐姿哑铃弯举","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Dumbbell_Inner_Biceps_Curl":{"sourceName":"Seated Dumbbell Inner Biceps Curl","name":"坐姿哑铃内侧弯举","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Dumbbell_Palms-Down_Wrist_Curl":{"sourceName":"Seated Dumbbell Palms-Down Wrist Curl","name":"坐姿哑铃俯掌腕弯举","instructions":[null,null,null,"呼气，向上弯曲手腕。",null,"按建议次数重复。",null],"instructionStatus":"partial"},"Seated_Dumbbell_Palms-Up_Wrist_Curl":{"sourceName":"Seated Dumbbell Palms-Up Wrist Curl","name":"坐姿哑铃仰掌腕弯举","instructions":[null,null,null,"呼气，向上弯曲手腕。",null,"按建议次数重复。",null],"instructionStatus":"partial"},"Seated_Dumbbell_Press":{"sourceName":"Seated Dumbbell Press","name":"坐姿哑铃推举","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Flat_Bench_Leg_Pull-In":{"sourceName":"Seated Flat Bench Leg Pull-In","name":"坐姿平板凳收腿","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Floor_Hamstring_Stretch":{"sourceName":"Seated Floor Hamstring Stretch","name":"坐姿地板腘绳肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Seated_Front_Deltoid":{"sourceName":"Seated Front Deltoid","name":"坐姿前三角肌","instructions":[null,null,null],"instructionStatus":"pending"},"Seated_Glute":{"sourceName":"Seated Glute","name":"坐姿臀部","instructions":[null,null,null],"instructionStatus":"pending"},"Seated_Good_Mornings":{"sourceName":"Seated Good Mornings","name":"坐姿早安式体前屈","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Hamstring":{"sourceName":"Seated Hamstring","name":"坐姿腘绳肌","instructions":[null,null,null],"instructionStatus":"pending"},"Seated_Hamstring_and_Calf_Stretch":{"sourceName":"Seated Hamstring and Calf Stretch","name":"坐姿腘绳肌及小腿拉伸","instructions":[null,null],"instructionStatus":"pending"},"Seated_Head_Harness_Neck_Resistance":{"sourceName":"Seated Head Harness Neck Resistance","name":"坐姿头带颈部抗阻","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Leg_Curl":{"sourceName":"Seated Leg Curl","name":"坐姿腿弯举","instructions":["按身高调整器械滚垫，坐好并将背部贴紧靠背。","将小腿后侧靠近踝部的位置放在活动滚垫上，固定大腿上方的压腿垫，双手握住侧把手，双腿向前伸展，脚尖自然朝前。","呼气，屈膝将滚垫尽可能向大腿后方拉动，保持躯干稳定，顶峰停留一秒。","吸气，缓慢恢复起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Seated_Leg_Tucks":{"sourceName":"Seated Leg Tucks","name":"坐姿收膝","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_One-Arm_Dumbbell_Palms-Down_Wrist_Curl":{"sourceName":"Seated One-Arm Dumbbell Palms-Down Wrist Curl","name":"坐姿单臂哑铃俯掌腕弯举","instructions":[null,"双脚平放地面，间距略宽于肩。",null,null,null,null],"instructionStatus":"partial"},"Seated_One-Arm_Dumbbell_Palms-Up_Wrist_Curl":{"sourceName":"Seated One-Arm Dumbbell Palms-Up Wrist Curl","name":"坐姿单臂哑铃仰掌腕弯举","instructions":[null,"双脚平放地面，间距略宽于肩。",null,null,null,null],"instructionStatus":"partial"},"Seated_One-arm_Cable_Pulley_Rows":{"sourceName":"Seated One-arm Cable Pulley Rows","name":"坐姿单臂绳索滑轮划船","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Seated_Overhead_Stretch":{"sourceName":"Seated Overhead Stretch","name":"坐姿过顶拉伸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Seated_Palm-Up_Barbell_Wrist_Curl":{"sourceName":"Seated Palm-Up Barbell Wrist Curl","name":"坐姿仰掌杠铃腕弯举","instructions":[null,"双脚平放地面，间距略宽于肩。",null,null,null],"instructionStatus":"partial"},"Seated_Palms-Down_Barbell_Wrist_Curl":{"sourceName":"Seated Palms-Down Barbell Wrist Curl","name":"坐姿俯掌杠铃腕弯举","instructions":[null,"双脚平放地面，间距略宽于肩。",null,null,null],"instructionStatus":"partial"},"Seated_Side_Lateral_Raise":{"sourceName":"Seated Side Lateral Raise","name":"坐姿侧向侧平举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Seated_Triceps_Press":{"sourceName":"Seated Triceps Press","name":"坐姿肱三头肌推举","instructions":[null,null,"用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。"],"instructionStatus":"partial"},"Seated_Two-Arm_Palms-Up_Low-Pulley_Wrist_Curl":{"sourceName":"Seated Two-Arm Palms-Up Low-Pulley Wrist Curl","name":"坐姿双臂低位绳索仰掌腕弯举","instructions":[null,null,null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"See-Saw_Press_Alternating_Side_Press":{"sourceName":"See-Saw Press (Alternating Side Press)","name":"跷跷板式交替侧推","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Shotgun_Row":{"sourceName":"Shotgun Row","name":"霰弹枪式划船","instructions":[null,null,null,"短暂停顿后，回到起始位置。"],"instructionStatus":"partial"},"Shoulder_Circles":{"sourceName":"Shoulder Circles","name":"肩部绕环","instructions":[null,null],"instructionStatus":"pending"},"Shoulder_Press_-_With_Bands":{"sourceName":"Shoulder Press - With Bands","name":"肩推使用弹力带","instructions":[null,null,null],"instructionStatus":"pending"},"Shoulder_Raise":{"sourceName":"Shoulder Raise","name":"肩部平举","instructions":[null],"instructionStatus":"pending"},"Shoulder_Stretch":{"sourceName":"Shoulder Stretch","name":"肩部拉伸","instructions":[null],"instructionStatus":"pending"},"Side-Lying_Floor_Stretch":{"sourceName":"Side-Lying Floor Stretch","name":"侧向仰卧地板拉伸","instructions":[null,null],"instructionStatus":"pending"},"Side_Bridge":{"sourceName":"Side Bridge","name":"侧向臀桥","instructions":[],"instructionStatus":"none"},"Side_Hop-Sprint":{"sourceName":"Side Hop-Sprint","name":"侧向跳跃冲刺","instructions":[null,null,null],"instructionStatus":"pending"},"Side_Jackknife":{"sourceName":"Side Jackknife","name":"侧向两头起","instructions":[],"instructionStatus":"none"},"Side_Lateral_Raise":{"sourceName":"Side Lateral Raise","name":"站姿哑铃侧平举","instructions":["站直，双手各持一只哑铃，自然垂于身体两侧，掌心朝向身体。","保持躯干稳定，不摆动借力，肘部微屈，将哑铃向两侧抬起至手臂约与地面平行。手腕自然，避免强行内旋；抬起时呼气，顶端停留一秒。","吸气，缓慢将哑铃放回起始位置。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Side_Laterals_to_Front_Raise":{"sourceName":"Side Laterals to Front Raise","name":"侧平举接前平举","instructions":[null,"肘部微屈，将重量沿身体前方抬至肩部高度，避免摆动或借力。",null,null,null,null],"instructionStatus":"partial"},"Side_Leg_Raises":{"sourceName":"Side Leg Raises","name":"侧向腿部平举","instructions":[null,null,null],"instructionStatus":"pending"},"Side_Lying_Groin_Stretch":{"sourceName":"Side Lying Groin Stretch","name":"侧向仰卧腹股沟拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Side_Neck_Stretch":{"sourceName":"Side Neck Stretch","name":"侧向颈部拉伸","instructions":[null,null],"instructionStatus":"pending"},"Side_Standing_Long_Jump":{"sourceName":"Side Standing Long Jump","name":"侧向站姿长杠跳跃","instructions":[null,null,null],"instructionStatus":"pending"},"Side_To_Side_Chins":{"sourceName":"Side To Side Chins","name":"左右移动反手引体向上","instructions":["采用宽握距正握引体向上杆。",null,null,null,null,null,null],"instructionStatus":"partial"},"Side_Wrist_Pull":{"sourceName":"Side Wrist Pull","name":"侧向腕部拉伸","instructions":[null,null],"instructionStatus":"pending"},"Side_to_Side_Box_Shuffle":{"sourceName":"Side to Side Box Shuffle","name":"箱间左右滑步","instructions":[null,null,null],"instructionStatus":"pending"},"Single-Arm_Cable_Crossover":{"sourceName":"Single-Arm Cable Crossover","name":"单臂绳索夹胸","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Single-Arm_Linear_Jammer":{"sourceName":"Single-Arm Linear Jammer","name":"单臂直线推举机推举","instructions":[null,null,null,"回到起始位置。"],"instructionStatus":"partial"},"Single-Arm_Push-Up":{"sourceName":"Single-Arm Push-Up","name":"单臂俯卧撑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Single-Cone_Sprint_Drill":{"sourceName":"Single-Cone Sprint Drill","name":"单锥桶冲刺训练","instructions":[null,null,null],"instructionStatus":"pending"},"Single-Leg_High_Box_Squat":{"sourceName":"Single-Leg High Box Squat","name":"单腿高箱深蹲","instructions":[null,null,null],"instructionStatus":"pending"},"Single-Leg_Hop_Progression":{"sourceName":"Single-Leg Hop Progression","name":"单腿跳跃进阶训练","instructions":[null,null,null,null],"instructionStatus":"pending"},"Single-Leg_Lateral_Hop":{"sourceName":"Single-Leg Lateral Hop","name":"单腿侧向跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Single-Leg_Leg_Extension":{"sourceName":"Single-Leg Leg Extension","name":"单腿腿屈伸","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Single-Leg_Stride_Jump":{"sourceName":"Single-Leg Stride Jump","name":"单腿跨步跳","instructions":[null,null,null],"instructionStatus":"pending"},"Single_Dumbbell_Raise":{"sourceName":"Single Dumbbell Raise","name":"单哑铃平举","instructions":[null,null,null],"instructionStatus":"pending"},"Single_Leg_Butt_Kick":{"sourceName":"Single Leg Butt Kick","name":"单腿后踢腿","instructions":[null,null,null,null],"instructionStatus":"pending"},"Single_Leg_Glute_Bridge":{"sourceName":"Single Leg Glute Bridge","name":"单腿臀桥","instructions":["仰卧地面，屈膝，双脚平踩地面。","抬起一条腿，将膝盖拉向胸部，另一脚保持支撑。","支撑脚蹬地，伸展髋部，使臀部离开地面。","在能控制的范围内充分伸髋，顶端短暂停顿，再缓慢回到起始位置。"],"instructionStatus":"complete"},"Single_Leg_Push-off":{"sourceName":"Single Leg Push-off","name":"单腿蹬伸","instructions":[null,null,null],"instructionStatus":"pending"},"Sit-Up":{"sourceName":"Sit-Up","name":"仰卧起坐","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Sit_Squats":{"sourceName":"Sit Squats","name":"坐姿深蹲","instructions":["双脚与肩同宽站立，作为起始姿势。","屈膝屈髋，臀部向后坐，开始动作。",null],"instructionStatus":"partial"},"Skating":{"sourceName":"Skating","name":"滑冰步","instructions":[null,null],"instructionStatus":"pending"},"Sled_Drag_-_Harness":{"sourceName":"Sled Drag - Harness","name":"背带拖雪橇","instructions":[null,null],"instructionStatus":"pending"},"Sled_Overhead_Backward_Walk":{"sourceName":"Sled Overhead Backward Walk","name":"雪橇过顶向后行走","instructions":[null,null,null],"instructionStatus":"pending"},"Sled_Overhead_Triceps_Extension":{"sourceName":"Sled Overhead Triceps Extension","name":"雪橇过顶肱三头肌伸展","instructions":[null,null,null,null],"instructionStatus":"pending"},"Sled_Push":{"sourceName":"Sled Push","name":"推雪橇","instructions":[null,null],"instructionStatus":"pending"},"Sled_Reverse_Flye":{"sourceName":"Sled Reverse Flye","name":"雪橇反向飞鸟","instructions":[null,null,null,null],"instructionStatus":"pending"},"Sled_Row":{"sourceName":"Sled Row","name":"雪橇划船","instructions":[null,null,null,null],"instructionStatus":"pending"},"Sledgehammer_Swings":{"sourceName":"Sledgehammer Swings","name":"大锤摆动","instructions":[null,null,null,null],"instructionStatus":"pending"},"Smith_Incline_Shoulder_Raise":{"sourceName":"Smith Incline Shoulder Raise","name":"史密斯机上斜肩部平举","instructions":[null,null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Smith_Machine_Behind_the_Back_Shrug":{"sourceName":"Smith Machine Behind the Back Shrug","name":"史密斯机背后耸肩","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Smith_Machine_Bench_Press":{"sourceName":"Smith Machine Bench Press","name":"史密斯机卧推","instructions":[null,null,null,"按规定次数重复该动作。",null],"instructionStatus":"partial"},"Smith_Machine_Bent_Over_Row":{"sourceName":"Smith Machine Bent Over Row","name":"史密斯机俯身划船","instructions":[null,null,null,null,"吸气，缓慢将重量下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Calf_Raise":{"sourceName":"Smith Machine Calf Raise","name":"史密斯机提踵","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Close-Grip_Bench_Press":{"sourceName":"Smith Machine Close-Grip Bench Press","name":"史密斯机窄握距卧推","instructions":[null,null,"顶峰停留一秒后，呼气并用肱三头肌发力，将杠铃推回起始位置。手臂伸直后保持一秒，再缓慢下放。注意：下放时间至少应是推起时间的两倍。","按规定次数重复该动作。",null],"instructionStatus":"partial"},"Smith_Machine_Decline_Press":{"sourceName":"Smith Machine Decline Press","name":"史密斯机下斜推举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Smith_Machine_Hang_Power_Clean":{"sourceName":"Smith Machine Hang Power Clean","name":"史密斯机悬垂高翻","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"Smith_Machine_Hip_Raise":{"sourceName":"Smith Machine Hip Raise","name":"史密斯机髋部平举","instructions":[null,null,null,"按目标次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Incline_Bench_Press":{"sourceName":"Smith Machine Incline Bench Press","name":"史密斯机上斜卧推","instructions":[null,null,null,"按规定次数重复该动作。","完成后，将杠铃安全放回支架。"],"instructionStatus":"partial"},"Smith_Machine_Leg_Press":{"sourceName":"Smith Machine Leg Press","name":"史密斯机腿举","instructions":[null,null,null],"instructionStatus":"pending"},"Smith_Machine_One-Arm_Upright_Row":{"sourceName":"Smith Machine One-Arm Upright Row","name":"史密斯机单臂直立划船","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Smith_Machine_Overhead_Shoulder_Press":{"sourceName":"Smith Machine Overhead Shoulder Press","name":"史密斯机过顶肩推","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Pistol_Squat":{"sourceName":"Smith Machine Pistol Squat","name":"史密斯机手枪式深蹲","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Smith_Machine_Reverse_Calf_Raises":{"sourceName":"Smith Machine Reverse Calf Raises","name":"史密斯机反向提踵","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Squat":{"sourceName":"Smith Machine Squat","name":"史密斯机深蹲","instructions":["按身高设置横杆高度并装好重量。站到横杆下，使横杆横放在颈部下方的肩后上部。","双手正握横杆，解除锁扣，蹬地伸腿并挺直躯干，将杠铃抬离支架。","双脚约与肩同宽，脚尖略外展，抬头目视前方，保持背部自然曲线。可按训练目标调整站距。","吸气，缓慢屈膝下蹲，按原动作要求下降至大腿略低于平行位置；根据自身控制能力及舒适度调整深度，膝盖沿脚尖方向移动。","呼气，双脚蹬地，伸展双腿回到起始姿势。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Smith_Machine_Stiff-Legged_Deadlift":{"sourceName":"Smith Machine Stiff-Legged Deadlift","name":"史密斯机直腿硬拉","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Smith_Machine_Upright_Row":{"sourceName":"Smith Machine Upright Row","name":"史密斯机直立划船","instructions":[null,null,null,"吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Smith_Single-Leg_Split_Squat":{"sourceName":"Smith Single-Leg Split Squat","name":"史密斯机单腿分腿蹲","instructions":[null,null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Snatch":{"sourceName":"Snatch","name":"抓举","instructions":[null,null,null,null,null,null,null],"instructionStatus":"pending"},"Snatch_Balance":{"sourceName":"Snatch Balance","name":"抓举平衡","instructions":[null,null,null,null],"instructionStatus":"pending"},"Snatch_Deadlift":{"sourceName":"Snatch Deadlift","name":"抓举硬拉","instructions":[null,null,null],"instructionStatus":"pending"},"Snatch_Pull":{"sourceName":"Snatch Pull","name":"抓举拉","instructions":[null,"第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。",null,null],"instructionStatus":"partial"},"Snatch_Shrug":{"sourceName":"Snatch Shrug","name":"抓举耸肩","instructions":[null,null],"instructionStatus":"pending"},"Snatch_from_Blocks":{"sourceName":"Snatch from Blocks","name":"垫块起始抓举","instructions":[null,null,"进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。",null,null],"instructionStatus":"partial"},"Speed_Band_Overhead_Triceps":{"sourceName":"Speed Band Overhead Triceps","name":"速度弹力带过顶肱三头肌伸展","instructions":[null,null,null,null],"instructionStatus":"pending"},"Speed_Box_Squat":{"sourceName":"Speed Box Squat","name":"速度箱式深蹲","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Speed_Squats":{"sourceName":"Speed Squats","name":"速度深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Spell_Caster":{"sourceName":"Spell Caster","name":"施法者转体","instructions":[null,null,null,null],"instructionStatus":"pending"},"Spider_Crawl":{"sourceName":"Spider Crawl","name":"蜘蛛式爬行","instructions":[null,null,null],"instructionStatus":"pending"},"Spider_Curl":{"sourceName":"Spider Curl","name":"蜘蛛式弯举","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Spinal_Stretch":{"sourceName":"Spinal Stretch","name":"脊柱拉伸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Split_Clean":{"sourceName":"Split Clean","name":"分腿翻举","instructions":[null,"第一拉阶段从脚跟蹬地开始，伸展膝关节。保持背部角度不变、双臂伸直，控制杠铃沿腿部上拉至膝盖上方。","接下来进入第二拉，这是高翻加速的主要阶段。当杠铃接近大腿中部时，开始伸展髋部。像纵跳一样快速伸展髋、膝、踝关节，借助速度带动杠铃上升。不要刻意用手臂拉动杠铃；第二拉结束时，身体应充分伸展、略微后倾，双臂仍保持伸直。",null,null,null],"instructionStatus":"partial"},"Split_Jerk":{"sourceName":"Split Jerk","name":"分腿挺举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Split_Jump":{"sourceName":"Split Jump","name":"分腿跳跃","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Split_Snatch":{"sourceName":"Split Snatch","name":"分腿抓举","instructions":[null,null,"进入第二拉阶段，快速伸展髋、膝和踝关节，将杠铃尽可能迅速地带起。杠铃应贴近身体。伸展至最高点时耸肩，并让肘部向两侧屈曲。",null,null,null],"instructionStatus":"partial"},"Split_Squat_with_Dumbbells":{"sourceName":"Split Squat with Dumbbells","name":"哑铃分腿蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Split_Squats":{"sourceName":"Split Squats","name":"分腿深蹲","instructions":[null,null],"instructionStatus":"pending"},"Squat_Jerk":{"sourceName":"Squat Jerk","name":"深蹲挺举","instructions":[null,null,null],"instructionStatus":"pending"},"Squat_with_Bands":{"sourceName":"Squat with Bands","name":"深蹲使用弹力带","instructions":[null,null,null,"重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"partial"},"Squat_with_Chains":{"sourceName":"Squat with Chains","name":"深蹲使用链条","instructions":["安装链条时，先将引导链环绕在杠铃套筒上，再用弹簧扣连接主链。调整引导链长度，确保动作顶端仍有几节链条留在地面。",null,null,"重心放在脚跟，膝盖向脚尖方向外推，带动身体向上起身，头部自然引领动作。保持全身紧绷，直到回到起始姿势。"],"instructionStatus":"partial"},"Squat_with_Plate_Movers":{"sourceName":"Squat with Plate Movers","name":"杠铃片移动深蹲","instructions":[null,null,null,null,null,null,null,null],"instructionStatus":"pending"},"Squats_-_With_Bands":{"sourceName":"Squats - With Bands","name":"深蹲使用弹力带","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Stairmaster":{"sourceName":"Stairmaster","name":"登阶机","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Alternating_Dumbbell_Press":{"sourceName":"Standing Alternating Dumbbell Press","name":"站姿交替哑铃推举","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Barbell_Calf_Raise":{"sourceName":"Standing Barbell Calf Raise","name":"站姿杠铃提踵","instructions":[null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,"呼气并伸展踝关节，尽可能抬高脚跟，同时收缩小腿肌肉。全程保持膝关节固定，不要屈膝。顶峰收缩保持一秒，再缓慢下放。","吸气，缓慢降低脚跟并屈踝，直到小腿有拉伸感，再回到起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Standing_Barbell_Press_Behind_Neck":{"sourceName":"Standing Barbell Press Behind Neck","name":"站姿杠铃颈后推举","instructions":[null,"双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Bent-Over_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing Bent-Over One-Arm Dumbbell Triceps Extension","name":"站姿屈过顶单臂哑铃肱三头肌伸展","instructions":[null,null,null,null,"按规定次数重复该动作。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing Bent-Over Two-Arm Dumbbell Triceps Extension","name":"站姿屈过顶双臂哑铃肱三头肌伸展","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Standing_Biceps_Cable_Curl":{"sourceName":"Standing Biceps Cable Curl","name":"站姿肱二头肌绳索弯举","instructions":[null,"保持上臂固定，呼气弯举重量并收缩肱二头肌，只有前臂移动。继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；顶峰停留一秒并挤压肌肉。",null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Biceps_Stretch":{"sourceName":"Standing Biceps Stretch","name":"站姿肱二头肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Standing_Bradford_Press":{"sourceName":"Standing Bradford Press","name":"站姿布拉德福德推举","instructions":[null,null,null,null,null,"按建议次数左右交替完成。"],"instructionStatus":"partial"},"Standing_Cable_Chest_Press":{"sourceName":"Standing Cable Chest Press","name":"站姿绳索胸推","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Cable_Lift":{"sourceName":"Standing Cable Lift","name":"站姿绳索上拉","instructions":[null,null,null,null,null,null,"重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"Standing_Cable_Wood_Chop":{"sourceName":"Standing Cable Wood Chop","name":"站姿绳索木砍劈","instructions":[null,null,null,null,null,null,"重复至力竭。","调整姿势后，在另一侧重复相同动作。"],"instructionStatus":"partial"},"Standing_Calf_Raises":{"sourceName":"Standing Calf Raises","name":"站姿器械提踵","instructions":["按身高调整提踵器械的肩垫高度。","双肩置于肩垫下，前脚掌稳固踩住踏板，脚跟悬空。伸展髋膝关节使身体直立，膝盖保持微屈，不要锁死；脚尖可按动作变式调整方向。","呼气，踝关节跖屈，尽可能抬高脚跟并收缩小腿肌肉，保持膝关节角度稳定，顶峰停留一秒。","吸气，缓慢降低脚跟，直到小腿有适度拉伸感。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Standing_Concentration_Curl":{"sourceName":"Standing Concentration Curl","name":"站姿集中式弯举","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Standing_Dumbbell_Calf_Raise":{"sourceName":"Standing Dumbbell Calf Raise","name":"站姿哑铃提踵","instructions":[null,null,null,"按建议时长重复。"],"instructionStatus":"partial"},"Standing_Dumbbell_Press":{"sourceName":"Standing Dumbbell Press","name":"站姿哑铃推举","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Dumbbell_Reverse_Curl":{"sourceName":"Standing Dumbbell Reverse Curl","name":"站姿哑铃反向弯举","instructions":[null,null,"吸气，缓慢将哑铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Standing_Dumbbell_Straight-Arm_Front_Delt_Raise_Above_Head":{"sourceName":"Standing Dumbbell Straight-Arm Front Delt Raise Above Head","name":"站姿哑铃直臂前平举过顶","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Dumbbell_Triceps_Extension":{"sourceName":"Standing Dumbbell Triceps Extension","name":"站姿哑铃肱三头肌伸展","instructions":[null,null,null,"用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。"],"instructionStatus":"partial"},"Standing_Dumbbell_Upright_Row":{"sourceName":"Standing Dumbbell Upright Row","name":"站姿哑铃直立划船","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Elevated_Quad_Stretch":{"sourceName":"Standing Elevated Quad Stretch","name":"站姿垫高股四头肌拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Front_Barbell_Raise_Over_Head":{"sourceName":"Standing Front Barbell Raise Over Head","name":"站姿杠铃前平举过顶","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Gastrocnemius_Calf_Stretch":{"sourceName":"Standing Gastrocnemius Calf Stretch","name":"站姿腓肠肌小腿拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Hamstring_and_Calf_Stretch":{"sourceName":"Standing Hamstring and Calf Stretch","name":"站姿腘绳肌及小腿拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Hip_Circles":{"sourceName":"Standing Hip Circles","name":"站姿髋部绕环","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Hip_Flexors":{"sourceName":"Standing Hip Flexors","name":"站姿髋屈肌拉伸","instructions":[null,null],"instructionStatus":"pending"},"Standing_Inner-Biceps_Curl":{"sourceName":"Standing Inner-Biceps Curl","name":"站姿肱二头肌内侧弯举","instructions":[null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Lateral_Stretch":{"sourceName":"Standing Lateral Stretch","name":"站姿侧拉伸","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Leg_Curl":{"sourceName":"Standing Leg Curl","name":"站姿腿弯举","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Standing_Long_Jump":{"sourceName":"Standing Long Jump","name":"站姿长杠跳跃","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Low-Pulley_Deltoid_Raise":{"sourceName":"Standing Low-Pulley Deltoid Raise","name":"站姿低位绳索三角肌平举","instructions":[null,null,null,null,"按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Standing_Low-Pulley_One-Arm_Triceps_Extension":{"sourceName":"Standing Low-Pulley One-Arm Triceps Extension","name":"站姿低位绳索单臂肱三头肌伸展","instructions":[null,null,null,"按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Standing_Military_Press":{"sourceName":"Standing Military Press","name":"站姿军事推举推举","instructions":[null,null,null,null,"呼气，将杠铃抬回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Standing_Olympic_Plate_Hand_Squeeze":{"sourceName":"Standing Olympic Plate Hand Squeeze","name":"站姿奥林匹克杠铃片手挤压","instructions":[null,null,null,"按训练计划规定的次数重复。"],"instructionStatus":"partial"},"Standing_One-Arm_Cable_Curl":{"sourceName":"Standing One-Arm Cable Curl","name":"站姿单臂绳索弯举","instructions":[null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Standing_One-Arm_Dumbbell_Curl_Over_Incline_Bench":{"sourceName":"Standing One-Arm Dumbbell Curl Over Incline Bench","name":"站姿单臂哑铃斜板弯举","instructions":[null,null,null,"吸气，缓慢将哑铃放回起始位置。","按建议次数重复。",null],"instructionStatus":"partial"},"Standing_One-Arm_Dumbbell_Triceps_Extension":{"sourceName":"Standing One-Arm Dumbbell Triceps Extension","name":"站姿单臂哑铃肱三头肌伸展","instructions":[null,null,null,"用肱三头肌发力将哑铃抬回起始位置，完成时呼气。","按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Standing_Overhead_Barbell_Triceps_Extension":{"sourceName":"Standing Overhead Barbell Triceps Extension","name":"站姿过顶杠铃肱三头肌伸展","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Palm-In_One-Arm_Dumbbell_Press":{"sourceName":"Standing Palm-In One-Arm Dumbbell Press","name":"站姿单臂哑铃对握推举","instructions":[null,null,null,null,null,"按建议次数重复。","换另一侧手臂，重复动作。"],"instructionStatus":"partial"},"Standing_Palms-In_Dumbbell_Press":{"sourceName":"Standing Palms-In Dumbbell Press","name":"站姿哑铃对握推举","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl":{"sourceName":"Standing Palms-Up Barbell Behind The Back Wrist Curl","name":"站姿杠铃背后仰掌腕弯举","instructions":[null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Standing_Pelvic_Tilt":{"sourceName":"Standing Pelvic Tilt","name":"站姿骨盆倾斜","instructions":[null,null,null],"instructionStatus":"pending"},"Standing_Rope_Crunch":{"sourceName":"Standing Rope Crunch","name":"站姿绳索卷腹","instructions":[null,null,null,null],"instructionStatus":"pending"},"Standing_Soleus_And_Achilles_Stretch":{"sourceName":"Standing Soleus And Achilles Stretch","name":"站姿比目鱼肌及跟腱拉伸","instructions":[null,null],"instructionStatus":"pending"},"Standing_Toe_Touches":{"sourceName":"Standing Toe Touches","name":"站姿脚趾触碰","instructions":[null,null],"instructionStatus":"pending"},"Standing_Towel_Triceps_Extension":{"sourceName":"Standing Towel Triceps Extension","name":"站姿毛巾肱三头肌伸展","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Standing_Two-Arm_Overhead_Throw":{"sourceName":"Standing Two-Arm Overhead Throw","name":"站姿双臂过顶投掷","instructions":[null,null,null],"instructionStatus":"pending"},"Star_Jump":{"sourceName":"Star Jump","name":"星形跳","instructions":[null,null,null],"instructionStatus":"pending"},"Step-up_with_Knee_Raise":{"sourceName":"Step-up with Knee Raise","name":"踏台阶接提膝","instructions":[null,null,null],"instructionStatus":"pending"},"Step_Mill":{"sourceName":"Step Mill","name":"踏步登阶机","instructions":[null,null],"instructionStatus":"pending"},"Stiff-Legged_Barbell_Deadlift":{"sourceName":"Stiff-Legged Barbell Deadlift","name":"直腿杠铃硬拉","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Stiff-Legged_Dumbbell_Deadlift":{"sourceName":"Stiff-Legged Dumbbell Deadlift","name":"直腿哑铃硬拉","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Stiff_Leg_Barbell_Good_Morning":{"sourceName":"Stiff Leg Barbell Good Morning","name":"直腿腿部杠铃早安式体前屈","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Stomach_Vacuum":{"sourceName":"Stomach Vacuum","name":"真空腹","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Straight-Arm_Dumbbell_Pullover":{"sourceName":"Straight-Arm Dumbbell Pullover","name":"直臂哑铃上拉","instructions":["将一只哑铃竖直放在平板凳上。","确保哑铃稳固放在凳子上方，身体横向垂直于凳面躺下，只有肩部支撑在凳面上，形成十字姿势。髋部低于凳面，双膝弯曲，双脚稳固踩地，头部悬于凳子外。",null,null,"沿下放时的弧线将哑铃抬回起始位置，完成时呼气。","在起始位置停留一秒，然后按规定次数重复动作。"],"instructionStatus":"partial"},"Straight-Arm_Pulldown":{"sourceName":"Straight-Arm Pulldown","name":"绳索直臂下拉","instructions":["以宽于肩的正握距握住高位下拉器械长杆，向后退约60厘米。","躯干屈髋前倾约30°，双臂向前充分伸展，肘部微屈；必要时调整站位，收紧背阔肌，准备动作。","呼气，保持肘部角度稳定，收缩背阔肌将横杆下拉至大腿旁。","吸气，保持手臂伸展，缓慢还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Straight_Bar_Bench_Mid_Rows":{"sourceName":"Straight Bar Bench Mid Rows","name":"直杆凳上中位划船","instructions":[null,null,null],"instructionStatus":"pending"},"Straight_Raises_on_Incline_Bench":{"sourceName":"Straight Raises on Incline Bench","name":"上斜凳直臂前平举","instructions":["将杠铃放在上斜凳头端后方的地面上。",null,null,"回到起始位置。"],"instructionStatus":"partial"},"Stride_Jump_Crossover":{"sourceName":"Stride Jump Crossover","name":"跨步交叉跳","instructions":[null,null,null,null],"instructionStatus":"pending"},"Sumo_Deadlift":{"sourceName":"Sumo Deadlift","name":"相扑硬拉","instructions":[null,"深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"partial"},"Sumo_Deadlift_with_Bands":{"sourceName":"Sumo Deadlift with Bands","name":"弹力带相扑硬拉","instructions":[null,null,"深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"partial"},"Sumo_Deadlift_with_Chains":{"sourceName":"Sumo Deadlift with Chains","name":"链条相扑硬拉","instructions":[null,null,"深吸一口气，向下沉髋并目视前方，保持挺胸。双脚向两侧蹬地，重心放在脚跟附近，同时伸展髋关节和膝关节。","杠铃经过膝盖后，身体略向后靠并将髋部向前顶，同时夹紧肩胛骨。","屈髋并控制重量，缓慢将其放回地面。"],"instructionStatus":"partial"},"Superman":{"sourceName":"Superman","name":"超人式","instructions":[null,null,null,"按训练计划规定的次数重复。"],"instructionStatus":"partial"},"Supine_Chest_Throw":{"sourceName":"Supine Chest Throw","name":"仰卧胸部投掷","instructions":[null,null,null,null],"instructionStatus":"pending"},"Supine_One-Arm_Overhead_Throw":{"sourceName":"Supine One-Arm Overhead Throw","name":"仰卧单臂过顶投掷","instructions":[null,null,null],"instructionStatus":"pending"},"Supine_Two-Arm_Overhead_Throw":{"sourceName":"Supine Two-Arm Overhead Throw","name":"仰卧双臂过顶投掷","instructions":[null,null,null,null],"instructionStatus":"pending"},"Suspended_Fallout":{"sourceName":"Suspended Fallout","name":"悬挂式身体前倾","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Suspended_Push-Up":{"sourceName":"Suspended Push-Up","name":"悬挂式俯卧撑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Suspended_Reverse_Crunch":{"sourceName":"Suspended Reverse Crunch","name":"悬挂式反向卷腹","instructions":[null,null,null,null],"instructionStatus":"pending"},"Suspended_Row":{"sourceName":"Suspended Row","name":"悬挂式划船","instructions":[null,null,null],"instructionStatus":"pending"},"Suspended_Split_Squat":{"sourceName":"Suspended Split Squat","name":"悬挂式分腿蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Svend_Press":{"sourceName":"Svend Press","name":"斯文德推举","instructions":[null,null,null,null],"instructionStatus":"pending"},"T-Bar_Row_with_Handle":{"sourceName":"T-Bar Row with Handle","name":"T杠划船（V形把手）","instructions":["将杠铃一端固定在地雷管或稳固支座内，另一端装入合适重量。","跨站在杠铃上方，将V形划船把手套在靠近杠铃片的位置，利用髋部和腿部发力站起。","采用宽站距，臀部向后、挺胸，双臂伸直，作为起始姿势。","夹紧肩胛骨并屈肘，将重量拉向上腹部，避免猛拉或借力。","顶峰短暂停顿，缓慢回到起始位置。"],"instructionStatus":"complete"},"Tate_Press":{"sourceName":"Tate Press","name":"泰特推举","instructions":[null,null,null,null,"按照训练计划规定的次数重复该动作。"],"instructionStatus":"partial"},"The_Straddle":{"sourceName":"The Straddle","name":"跨坐","instructions":[null,null],"instructionStatus":"pending"},"Thigh_Abductor":{"sourceName":"Thigh Abductor","name":"坐姿髋外展（器械）","instructions":["坐上髋外展器械，选择合适重量，将双腿置于正确位置，握住两侧把手，上半身保持稳定。","呼气，双腿缓慢向外打开，推动器械靠垫。","顶峰收缩一秒后吸气，控制双腿回到起始位置，保持上身稳定。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Thigh_Adductor":{"sourceName":"Thigh Adductor","name":"坐姿髋内收（器械）","instructions":["坐上髋内收器械，选择合适重量，将双腿置于靠垫上，双手握住侧把手，上身保持稳定。","呼气，缓慢收拢双腿，推动器械靠垫。","顶峰收缩一秒后吸气，缓慢打开双腿恢复起始姿势，避免快速冲击或借力。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Tire_Flip":{"sourceName":"Tire Flip","name":"翻轮胎","instructions":[null,null,null],"instructionStatus":"pending"},"Toe_Touchers":{"sourceName":"Toe Touchers","name":"摸脚尖","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Torso_Rotation":{"sourceName":"Torso Rotation","name":"躯干旋转","instructions":[null,null],"instructionStatus":"pending"},"Trail_Running_Walking":{"sourceName":"Trail Running/Walking","name":"越野跑/徒步","instructions":[null,null],"instructionStatus":"pending"},"Trap_Bar_Deadlift":{"sourceName":"Trap Bar Deadlift","name":"斜方肌杠硬拉","instructions":[null,null,null,null],"instructionStatus":"pending"},"Tricep_Dumbbell_Kickback":{"sourceName":"Tricep Dumbbell Kickback","name":"肱三头肌哑铃后踢","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Tricep_Side_Stretch":{"sourceName":"Tricep Side Stretch","name":"肱三头肌侧向拉伸","instructions":[null],"instructionStatus":"pending"},"Triceps_Overhead_Extension_with_Rope":{"sourceName":"Triceps Overhead Extension with Rope","name":"绳索过顶肱三头肌伸展","instructions":[null,null,null,null],"instructionStatus":"pending"},"Triceps_Pushdown":{"sourceName":"Triceps Pushdown","name":"绳索下压","instructions":["将直杆或弯杆连接到高位滑轮，采用正握，双手约与肩同宽。","站稳，躯干略微前倾，上臂贴近身体并保持不动。","呼气，伸展肘关节，将把手下压至大腿前侧。","底部短暂停顿，吸气并缓慢回到起始位置。","按计划次数重复。"],"instructionStatus":"complete"},"Triceps_Pushdown_-_Rope_Attachment":{"sourceName":"Triceps Pushdown - Rope Attachment","name":"绳索肱三头肌下压","instructions":["在高位滑轮安装绳索把手，双手对握，掌心相对。","站直并略微前倾，上臂贴近躯干、垂直于地面，前臂朝向滑轮，作为起始位置。","呼气，收缩肱三头肌并伸肘，将绳索向下拉至大腿两侧，手臂充分伸展。上臂保持固定，仅前臂移动。","顶峰保持一秒，吸气并缓慢将绳索还原。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Triceps_Pushdown_-_V-Bar_Attachment":{"sourceName":"Triceps Pushdown - V-Bar Attachment","name":"绳索下压（V把）","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Triceps_Stretch":{"sourceName":"Triceps Stretch","name":"肱三头肌拉伸","instructions":[null],"instructionStatus":"pending"},"Tuck_Crunch":{"sourceName":"Tuck Crunch","name":"收膝卷腹","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Two-Arm_Dumbbell_Preacher_Curl":{"sourceName":"Two-Arm Dumbbell Preacher Curl","name":"双臂哑铃牧师凳弯举","instructions":[null,null,null,"肱二头肌在顶峰收缩时用力挤压一秒，然后按建议次数重复。"],"instructionStatus":"partial"},"Two-Arm_Kettlebell_Clean":{"sourceName":"Two-Arm Kettlebell Clean","name":"双臂壶铃翻举","instructions":["将两只壶铃放在双脚之间，向后推髋并目视前方，进入起始姿势。",null,null],"instructionStatus":"partial"},"Two-Arm_Kettlebell_Jerk":{"sourceName":"Two-Arm Kettlebell Jerk","name":"双臂壶铃挺举","instructions":[null],"instructionStatus":"pending"},"Two-Arm_Kettlebell_Military_Press":{"sourceName":"Two-Arm Kettlebell Military Press","name":"双臂壶铃军事推举推举","instructions":[null,null],"instructionStatus":"pending"},"Two-Arm_Kettlebell_Row":{"sourceName":"Two-Arm Kettlebell Row","name":"双臂壶铃划船","instructions":[null,null],"instructionStatus":"pending"},"Underhand_Cable_Pulldowns":{"sourceName":"Underhand Cable Pulldowns","name":"反握高位下拉","instructions":["坐上高位下拉器械，调整压腿垫，使大腿固定，防止身体被配重拉起。","双手反握横杆，掌心朝向自己，握距窄于肩宽。","双臂伸展，躯干后倾约30°，腰背保持自然曲线并挺胸。","呼气，带动肩部及上臂向下向后，将横杆拉向上胸，肘部靠近身体，顶峰收缩背肌；躯干稳定，前臂主要负责握杆。","顶端停留一秒，吸气缓慢放回横杆，直至手臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Upper_Back-Leg_Grab":{"sourceName":"Upper Back-Leg Grab","name":"上背部及腿后侧拉伸","instructions":[null,null],"instructionStatus":"pending"},"Upper_Back_Stretch":{"sourceName":"Upper Back Stretch","name":"上部背部拉伸","instructions":[null],"instructionStatus":"pending"},"Upright_Barbell_Row":{"sourceName":"Upright Barbell Row","name":"直立杠铃划船","instructions":[null,null,"吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Upright_Cable_Row":{"sourceName":"Upright Cable Row","name":"直立绳索划船","instructions":[null,null,"吸气，缓慢将杠铃下放至起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Upright_Row_-_With_Bands":{"sourceName":"Upright Row - With Bands","name":"直立划船使用弹力带","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Upward_Stretch":{"sourceName":"Upward Stretch","name":"向上伸展","instructions":[null,null],"instructionStatus":"pending"},"V-Bar_Pulldown":{"sourceName":"V-Bar Pulldown","name":"V把高位下拉","instructions":[null,null,null,null,null,null],"instructionStatus":"pending"},"V-Bar_Pullup":{"sourceName":"V-Bar Pullup","name":"V把引体向上","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Vertical_Swing":{"sourceName":"Vertical Swing","name":"垂直摆动","instructions":[null,null,null,null],"instructionStatus":"pending"},"Walking_Treadmill":{"sourceName":"Walking, Treadmill","name":"行走跑步机","instructions":["踏上跑步机，从菜单中选择所需模式。多数跑步机提供手动模式，也可以选择预设程序。通常可输入年龄和体重，以估算训练消耗的热量；还可调整坡度来改变训练强度。",null],"instructionStatus":"partial"},"Weighted_Ball_Hyperextension":{"sourceName":"Weighted Ball Hyperextension","name":"负重健身球挺身","instructions":[null,null,null,"按训练计划规定的次数重复。"],"instructionStatus":"partial"},"Weighted_Ball_Side_Bend":{"sourceName":"Weighted Ball Side Bend","name":"负重健身球侧屈","instructions":[null,null,null,null,null,"按建议次数重复。",null],"instructionStatus":"partial"},"Weighted_Bench_Dip":{"sourceName":"Weighted Bench Dip","name":"负重凳臂屈伸","instructions":[null,null,"吸气并屈肘缓慢下降身体，直到上臂与前臂夹角略小于90°。整个动作中肘部尽量靠近身体，前臂始终朝下。",null,"按建议次数重复。"],"instructionStatus":"partial"},"Weighted_Crunches":{"sourceName":"Weighted Crunches","name":"负重卷腹","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Weighted_Jump_Squat":{"sourceName":"Weighted Jump Squat","name":"负重跳跃深蹲","instructions":[null,null,null,null],"instructionStatus":"pending"},"Weighted_Pull_Ups":{"sourceName":"Weighted Pull Ups","name":"负重拉踏台阶","instructions":[null,null,null,null],"instructionStatus":"pending"},"Weighted_Sissy_Squat":{"sourceName":"Weighted Sissy Squat","name":"负重西西式深蹲","instructions":[null,null,null,"按建议时长重复。"],"instructionStatus":"partial"},"Weighted_Sit-Ups_-_With_Bands":{"sourceName":"Weighted Sit-Ups - With Bands","name":"负重坐踏台阶使用弹力带","instructions":[null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Weighted_Squat":{"sourceName":"Weighted Squat","name":"负重深蹲","instructions":[null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Wide-Grip_Barbell_Bench_Press":{"sourceName":"Wide-Grip Barbell Bench Press","name":"宽握距杠铃卧推","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Wide-Grip_Decline_Barbell_Bench_Press":{"sourceName":"Wide-Grip Decline Barbell Bench Press","name":"宽握距下斜杠铃卧推","instructions":[null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Wide-Grip_Decline_Barbell_Pullover":{"sourceName":"Wide-Grip Decline Barbell Pullover","name":"宽握距下斜杠铃上拉","instructions":[null,null,null,null,"按照训练计划规定的次数重复该动作。",null],"instructionStatus":"partial"},"Wide-Grip_Lat_Pulldown":{"sourceName":"Wide-Grip Lat Pulldown","name":"宽握高位下拉","instructions":["坐在高位下拉器械上，使用连接顶部滑轮的长杆。根据身高调整压腿垫，使大腿固定，避免身体被配重拉起。","掌心朝前握住横杆，宽握距大于肩宽，中握距等于肩宽，窄握距小于肩宽。","双臂伸直，躯干向后倾约30°，保持腰背自然曲线并挺胸，作为起始姿势。","呼气，带动肩部和上臂向下、向后，将横杆拉至上胸附近。顶峰主动收缩背部肌肉，躯干保持稳定，前臂主要负责握住横杆，避免用手臂单独发力。","顶峰夹紧肩胛骨并保持一秒，随后吸气，缓慢放回横杆，直至双臂充分伸展、背阔肌得到拉伸。","按计划规定的次数重复。"],"instructionStatus":"complete"},"Wide-Grip_Pulldown_Behind_The_Neck":{"sourceName":"Wide-Grip Pulldown Behind The Neck","name":"宽握距下拉后侧颈部","instructions":["坐到高位下拉器械上，双手握住顶部滑轮连接的宽杆。调整膝垫高度，使其贴合大腿，防止下拉时身体被配重带起。",null,null,null,null,"按规定次数重复该动作。"],"instructionStatus":"partial"},"Wide-Grip_Rear_Pull-Up":{"sourceName":"Wide-Grip Rear Pull-Up","name":"宽握距后侧引体向上","instructions":["采用宽握距正握引体向上杆。",null,null,"顶峰收缩保持一秒后，吸气并缓慢放低躯干，回到起始姿势；此时双臂伸直、背阔肌充分拉伸。","按规定次数重复该动作。"],"instructionStatus":"partial"},"Wide-Grip_Standing_Barbell_Curl":{"sourceName":"Wide-Grip Standing Barbell Curl","name":"宽握距站姿杠铃弯举","instructions":[null,"保持上臂固定，呼气并弯举重量，收缩肱二头肌。注意：只有前臂移动。","继续弯举，直到肱二头肌充分收缩、杠铃到达肩部高度；保持一秒并主动挤压肱二头肌。","吸气，缓慢将杠铃放回起始位置。","按建议次数重复。"],"instructionStatus":"partial"},"Wide_Stance_Barbell_Squat":{"sourceName":"Wide Stance Barbell Squat","name":"宽距站距杠铃深蹲","instructions":["为确保安全，建议在深蹲架内完成该动作。首先将杠铃架调至适合自己的高度并装好重量。站到杠铃下方，让杠铃落在颈部下方、肩后上部（斜方肌）位置。","双手分别握住杠铃两侧，先用腿部蹬地，同时伸直躯干，将杠铃从架上提起。",null,"缓慢屈膝下放杠铃，保持躯干挺直、抬头目视前方，直到大腿与小腿夹角略小于90°（即大腿低于与地面平行的位置）。下放时吸气。注意：动作过程中留意膝盖与脚尖的相对位置，避免膝盖过度前移，确保动作稳定、无明显膝部不适。","呼气，以脚跟蹬地，同时伸直双腿，将杠铃抬起并回到起始姿势。","按建议次数重复。"],"instructionStatus":"partial"},"Wide_Stance_Stiff_Legs":{"sourceName":"Wide Stance Stiff Legs","name":"宽站距直腿硬拉","instructions":[null,null],"instructionStatus":"pending"},"Wind_Sprints":{"sourceName":"Wind Sprints","name":"风冲刺跑","instructions":[null,null,null,null],"instructionStatus":"pending"},"Windmills":{"sourceName":"Windmills","name":"风车式","instructions":[null,null,null],"instructionStatus":"pending"},"Worlds_Greatest_Stretch":{"sourceName":"World's Greatest Stretch","name":"世界最佳拉伸","instructions":[null,null,null],"instructionStatus":"pending"},"Wrist_Circles":{"sourceName":"Wrist Circles","name":"腕部绕环","instructions":[null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Wrist_Roller":{"sourceName":"Wrist Roller","name":"腕力滚轮","instructions":[null,null,null,null,null],"instructionStatus":"pending"},"Wrist_Rotations_with_Straight_Bar":{"sourceName":"Wrist Rotations with Straight Bar","name":"直杆腕部旋转","instructions":[null,null,null],"instructionStatus":"pending"},"Yoke_Walk":{"sourceName":"Yoke Walk","name":"扛架行走","instructions":[null,null,null],"instructionStatus":"pending"},"Zercher_Squats":{"sourceName":"Zercher Squats","name":"泽奇尔深蹲","instructions":[null,null,"离开深蹲架，双脚采用与肩同宽的中等站距，脚尖略微外展。始终抬头目视前方，避免低头导致失去平衡，同时保持背部挺直。这是起始姿势。（此处以中等站距为例，可根据训练目标选择宽站距或窄站距。）",null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Zottman_Curl":{"sourceName":"Zottman Curl","name":"佐特曼弯举","instructions":["身体直立站好，双手各持一只哑铃，手臂自然垂于身体两侧，肘部靠近躯干。",null,null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"},"Zottman_Preacher_Curl":{"sourceName":"Zottman Preacher Curl","name":"佐特曼牧师凳弯举","instructions":[null,null,null,null,null,"按建议次数重复。"],"instructionStatus":"partial"}}};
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
