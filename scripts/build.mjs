import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = async (name) => JSON.parse(await readFile(path.join(ROOT, name), "utf8"));
const upstream = await readJSON("upstream.json");
const packageConfig = await readJSON("package.json");
const releases = await readJSON("releases.json");
const ref = process.env.UPSTREAM_REF || upstream.commit;
if (!ref) throw new Error("upstream.json must pin a commit or UPSTREAM_REF must be set.");

const sourceUrl = "https://raw.githubusercontent.com/" + upstream.repository + "/" + ref + "/" + upstream.source_file;
console.log("Fetching upstream source:", sourceUrl);
const response = await fetch(sourceUrl, { headers: { "User-Agent": "Go2FGym-CN-build" } });
if (!response.ok) throw new Error("Upstream download failed: HTTP " + response.status);
let source = await response.text();
if (!source.includes("function buildHTML()")) throw new Error("Upstream HTML builder anchor was not found; inspect upstream changes before updating the patch.");
const upstreamVersionMatch = source.match(/const VERSION = '([^']+)';/);
const upstreamVersion = upstreamVersionMatch ? upstreamVersionMatch[1] : upstream.version || "unknown";
const version = packageConfig.scriptVersion || upstreamVersion;
if (!upstreamVersionMatch) throw new Error("Could not identify the upstream VERSION declaration.");
source = source.replace(upstreamVersionMatch[0], "const VERSION = '" + version + "';");

const ui = await readJSON("translations/ui.zh-CN.json");
const terms = await readJSON("translations/terms.zh-CN.json");
const exercises = await readJSON("translations/exercises.zh-CN.json");
const exerciseReport = await readJSON("dist/exercise-translation-report.json");
const runtime = await readFile(path.join(ROOT, "runtime/localize.js"), "utf8");
const localePayload = { locale: "zh-CN", ui, terms, exercises };
const bootstrap = "window.__GO2FGYM_CN__ = " + JSON.stringify(localePayload) + ";\n" + runtime;

function escapeTemplateLiteral(value) {
  return value.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

const marker = "</script></body></html>";
const markerCount = source.split(marker).length - 1;
if (markerCount !== 1) throw new Error("Expected exactly one WebView closing marker, found " + markerCount + ". Upstream HTML structure changed.");
const scriptTag = "<script>\n" + escapeTemplateLiteral(bootstrap) + "\n</script>";
// A replacement string would expand $&, $' and $` contained in the injected JS.
// Use a callback so the bootstrap is inserted literally.
if (/<\/script\b/i.test(bootstrap)) throw new Error("Unsafe closing script tag inside localization bootstrap.");
source = source.replace(marker, () => "</script>" + scriptTag + "</body></html>");

const langAnchor = '<html lang="en"';
if (!source.includes(langAnchor)) throw new Error("Expected HTML language anchor was not found.");
source = source.replace(langAnchor, '<html lang="zh-CN"');

const searchRuntime = await readFile(path.join(ROOT, "runtime/search.js"), "utf8");
const sourceEdits = [
  {
    name: "bilingual search helper",
    from: "  function listItems() {",
    to: searchRuntime + "\n  function listItems() {"
  },
  {
    name: "bilingual exercise matching",
    from: ".filter((e) => !q || e.n.toLowerCase().includes(q))",
    to: ".filter((e) => exerciseMatches(e, q, window.__GO2FGYM_CN__))"
  },
  {
    name: "Chinese update repository",
    from: "const REPO_RAW = 'https://raw.githubusercontent.com/gadominas/Go2FGym/main/';",
    to: "const REPO_RAW = 'https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/';"
  },
  {
    name: "Chinese update bundle path",
    from: "const SCRIPT_FILE = 'Go2FGym.js';   // the script's file name in the repository",
    to: "const SCRIPT_FILE = 'dist/Go2FGym-CN.js';   // generated Chinese bundle path"
  },
  {
    name: "upstream widget icon",
    from: "icon: REPO_RAW + 'docs/icon-1024.png',",
    to: "icon: 'https://raw.githubusercontent.com/gadominas/Go2FGym/main/docs/icon-1024.png',"
  },
  {
    name: "widget words",
    from: "words: { open: 'Tap to open', nothing: 'Nothing to show yet.', updated: 'Updated', yesterday: 'yesterday' },",
    to: "words: { open: '点击打开', nothing: '暂无训练记录', updated: '更新于', yesterday: '昨天' },"
  },
  {
    name: "widget set count",
    from: 'const sets = (n) => n + (n === 1 ? " set" : " sets");',
    to: 'const sets = (n) => n + " 组";'
  },
  {
    name: "widget empty state",
    from: 'if (!last) return { empty: "No workouts yet. Tap to start one." };',
    to: 'if (!last) return { empty: "还没有训练记录。点击开始训练。" };'
  },
  {
    name: "widget group label helper",
    from: '  const last = list[0];\n  if (!last) return { empty: "还没有训练记录。点击开始训练。" };',
    to: '  const last = list[0];\n  const groupLabel = (groups) => groups.map((name) => ({ Chest: "胸部", Back: "背部", Legs: "腿部", Shoulders: "肩部", Arms: "手臂", Glutes: "臀部", Core: "核心" }[name] || name)).join("、");\n  if (!last) return { empty: "还没有训练记录。点击开始训练。" };'
  },
  {
    name: "widget row muscle groups",
    from: 'text: x.groups.join(", ") || "Workout"',
    to: 'text: groupLabel(x.groups) || "训练"'
  },
  {
    name: "widget hero muscle groups",
    from: 'title: last.groups.join(", ") || "Workout"',
    to: 'title: groupLabel(last.groups) || "训练"'
  },
  {
    name: "widget week label",
    from: 'sub: "This week, Monday to Sunday"',
    to: 'sub: "本周（周一至周日）"'
  },
  {
    name: "widget days ago",
    from: 'ago + " days ago"',
    to: 'ago + " 天前"'
  },
  {
    name: "widget weekly footer",
    from: 'footer: week.length + " this week"',
    to: 'footer: "本周 " + week.length + " 次训练"'
  }
];
let sourceEditCount = 1;
for (const edit of sourceEdits) {
  const count = source.split(edit.from).length - 1;
  if (count !== 1) throw new Error("Source patch '" + edit.name + "' expected one match, found " + count + ". Inspect upstream before updating.");
  source = source.replace(edit.from, () => edit.to);
  sourceEditCount++;
}

const promptEdits = [
  [/Write in English/g, "Write in Simplified Chinese"],
  [/Plain English/g, "Simplified Chinese"]
];
let promptEditCount = 0;
for (const [pattern, replacement] of promptEdits) {
  const matches = source.match(pattern);
  if (matches) promptEditCount += matches.length;
  source = source.replace(pattern, replacement);
}
if (promptEditCount === 0) throw new Error("No known English AI prompt anchors found; review the upstream prompt changes before building.");

const header = "// Go2FGym-CN localization build\n// Script version: " + version + "\n// Upstream: " + upstream.repository + "@" + ref + " (Go2FGym " + upstreamVersion + ")\n// Localization: zh-CN\n";
const sourceLines = source.split(/\r?\n/);
const scriptableHeader = sourceLines.slice(0, 3).join("\n");
if (!scriptableHeader.includes("Variables used by Scriptable") || !scriptableHeader.includes("icon-color:")) throw new Error("Scriptable metadata comments are not at the expected top of the upstream file.");
const outputSource = scriptableHeader + "\n" + header + sourceLines.slice(3).join("\n");
const output = path.join(ROOT, "dist", "Go2FGym-CN.js");
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, outputSource, "utf8");
await writeFile(path.join(ROOT, "dist", "build-info.json"), JSON.stringify({ upstream: upstream.repository, ref, upstreamVersion, version, locale: "zh-CN", sourcePatches: sourceEditCount, promptEdits: promptEditCount, exerciseCount: exerciseReport.exerciseCount, instructionCount: exerciseReport.instructionCount, translatedInstructionCount: exerciseReport.translatedInstructionCount, instructionCoveragePercent: exerciseReport.instructionCoveragePercent, fullyTranslatedExercises: exerciseReport.fullyTranslatedExercises, partiallyTranslatedExercises: exerciseReport.partiallyTranslatedExercises, untranslatedInstructionExercises: exerciseReport.untranslatedInstructionExercises, builtAt: new Date().toISOString() }, null, 2) + "\n", "utf8");
releases.script = "dist/Go2FGym-CN.js";
const previousReleases = Array.isArray(releases.releases) ? releases.releases : [];
if (!previousReleases.some((item) => item && item.version === version)) {
  const release = {
    version,
    title: "Go2FGym-CN " + version,
    highlights: [
      { title: "同步上游 Go2FGym " + upstreamVersion },
      { title: "完善简体中文界面与训练术语" },
      { title: "保留原有训练数据、设置与 AI 配置" }
    ]
  };
  releases.releases = [release].concat(previousReleases.filter((item) => item && item.version !== version)).slice(0, 20);
  await writeFile(path.join(ROOT, "releases.json"), JSON.stringify(releases, null, 2) + "\n", "utf8");
}
console.log("Built:", output);
console.log("Script version:", version, "| upstream version:", upstreamVersion, "| source patches:", sourceEditCount, "| prompt edits:", promptEditCount, "| UI translations:", Object.keys(ui).length, "| exercise names:", exerciseReport.exerciseNamesTranslated, "| instruction coverage:", exerciseReport.instructionCoveragePercent + "%");
