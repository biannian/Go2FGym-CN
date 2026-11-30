import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { Script, runInNewContext } from "node:vm";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = async (name) => JSON.parse(await readFile(path.join(ROOT, name), "utf8"));
const ui = await readJSON("translations/ui.zh-CN.json");
const terms = await readJSON("translations/terms.zh-CN.json");
const exercises = await readJSON("translations/exercises.zh-CN.json");
const packageConfig = await readJSON("package.json");
const releases = await readJSON("releases.json");
const upstream = await readJSON("upstream.json");
const exerciseData = await readJSON("exercise-data.json");
const exerciseReport = await readJSON("dist/exercise-translation-report.json");
const counted = Object.values(exercises).flatMap(item => item.instructions);
const validChinese = line => typeof line === "string" && /[\u3400-\u9fff]/.test(line) && !/[A-Za-z]{4,}(?:\s+[A-Za-z]{3,}){3,}/.test(line);
if (counted.length !== exerciseReport.instructionCount ||
    counted.filter(validChinese).length !== exerciseReport.translatedInstructionCount) {
  throw new Error("Exercise translation report disagrees with actual Chinese instruction coverage.");
}
if (packageConfig.requireCompleteInstructions &&
    (counted.some(line => !validChinese(line)) || exerciseReport.partiallyTranslatedExercises || exerciseReport.untranslatedInstructionExercises)) {
  throw new Error("Refusing publication: at least one exercise instruction is still untranslated.");
}
if (Object.keys(exercises).length !== exerciseData.expectedCount || exerciseReport.exerciseNamesTranslated !== exerciseData.expectedCount) {
  throw new Error("Expected all " + exerciseData.expectedCount + " exercise names to be localized.");
}
if (exerciseReport.exerciseCount !== exerciseData.expectedCount || exerciseReport.translatedInstructionCount < 1) {
  throw new Error("Exercise localization report is incomplete.");
}
for (const [id, item] of Object.entries(exercises)) {
  if (!item.sourceName || !item.name || !Array.isArray(item.instructions)) throw new Error("Invalid exercise translation entry: " + id);
  if (item.instructions.some((line) => line !== null && (typeof line !== "string" || !line.trim()))) throw new Error("Invalid translated instruction entry: " + id);
  if (/[A-Za-z]/.test(item.name.replace(/\b(?:BOSU|JM|V|T)\b/gi, ""))) throw new Error("English remains in exercise name: " + id + " => " + item.name);
}
for (const [name, data] of [["ui", ui], ["terms", terms], ["exercises", exercises]]) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error(name + " translation file must contain a JSON object.");
}
for (const [id, item] of Object.entries(exercises)) {
  if (!item.sourceName || !item.name || !Array.isArray(item.instructions)) throw new Error("Invalid exercise translation entry: " + id);
  if (item.instructions.some((line) => line !== null && (typeof line !== "string" || !line.trim()))) throw new Error("Invalid instruction translation: " + id);
}
const output = path.join(ROOT, "dist", "Go2FGym-CN.js");
const source = await readFile(output, "utf8");
const firstLines = source.split(/\r?\n/).slice(0, 3).join("\n");
if (!firstLines.includes("Variables used by Scriptable") || !firstLines.includes("icon-color:")) throw new Error("Scriptable metadata comments must remain the first lines of the generated file.");
if (!source.includes("window.__GO2FGYM_CN__ = ")) throw new Error("Localization payload was not injected.");
if (!source.includes("__GO2FGYM_CN_READY__")) throw new Error("Localization runtime was not injected.");
if (!source.includes('<html lang="zh-CN"')) throw new Error("HTML lang attribute was not localized.");
if (!source.includes("Write in Simplified Chinese") && !source.includes("Simplified Chinese")) throw new Error("AI prompts were not localized.");
const check = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
if (check.status !== 0) throw new Error("Generated Scriptable file failed JavaScript syntax check:\\n" + (check.stderr || check.stdout));
// Render the actual generated HTML, not just the outer Scriptable JS.
const htmlStart = source.indexOf("function buildHTML() {");
const htmlEndMarker = "</body></html>" + String.fromCharCode(96) + ";\n}";
const htmlEnd = source.indexOf(htmlEndMarker, htmlStart);
if (htmlStart < 0 || htmlEnd < 0) throw new Error("Cannot locate generated HTML builder.");
const htmlBuilder = source.slice(htmlStart, htmlEnd + htmlEndMarker.length);
const html = runInNewContext(htmlBuilder + "\nbuildHTML()", {
  CSS: "",
  lookState: () => ({ shown: "light", font: "system", textSize: 1, density: "normal" }),
  webApp: function () {}
});
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
if (scripts.length !== 2) throw new Error("Expected exactly two complete scripts in generated HTML.");
if ((html.match(/<\/body>/gi) || []).length !== 1 || (html.match(/<\/html>/gi) || []).length !== 1) {
  throw new Error("Generated HTML contains premature body or HTML closing tags.");
}
const runtime = await readFile(path.join(ROOT, "runtime/localize.js"), "utf8");
const expectedBootstrap = "window.__GO2FGYM_CN__ = " + JSON.stringify({ locale: "zh-CN", ui, terms, exercises }) + ";\n" + runtime;
const actualBootstrap = scripts[1][1];
if (actualBootstrap.trim() !== expectedBootstrap.trim()) throw new Error("Rendered localization script differs from the original bootstrap; check escaping and replacement tokens.");
for (const [i, match] of scripts.entries()) new Script(match[1], { filename: "webview-script-" + i + ".js" });
if (!html.endsWith("</script></body></html>")) throw new Error("Unexpected content after WebView script.");

// Execute the extracted localization script against a minimal DOM fixture.
// This verifies startup and the MutationObserver path for dynamically rendered labels.
function fixture(label) {
  const parent = {
    nodeType: 1, childNodes: [], attributes: {},
    closest: () => null, matches: () => false,
    hasAttribute(name) { return Object.hasOwn(this.attributes, name); },
    getAttribute(name) { return this.attributes[name] ?? null; },
    setAttribute(name, value) { this.attributes[name] = value; }
  };
  const node = { nodeType: 3, nodeValue: label, parentElement: parent };
  parent.childNodes.push(node);
  return { parent, node };
}
const cases = [
  ["Train", "训练"], ["Workout", "当前训练"], ["History", "训练历史"], ["Progress", "训练进度"],
  ["Shoulders", "肩部"], ["Arms", "手臂"], ["Glutes", "臀部"], ["Core", "核心"],
  ["Pick a muscle group", "选择一个训练肌群"], ["Update library", "更新动作库"],
  ["Disclaimer", "免责声明"], ["Wide-Grip Lat Pulldown", exercises["Wide-Grip_Lat_Pulldown"].name],
  ["466 exercises for bodyweight, dumbbell, barbell and bands stored on this phone, updated 11月30日 周一. Photos and instructions from free-exercise-db (public domain).", "本机已保存 466 个动作（自重、哑铃、杠铃、弹力带），更新于 11月30日 周一。图片与教学说明来自 free-exercise-db（公共领域）。"]
].map(([input, expected]) => ({ ...fixture(input), expected }));
const root = { nodeType: 1, childNodes: cases.map(x => x.parent), hasAttribute: () => false };
let mutationCallback;
const window = {};
runInNewContext(actualBootstrap, {
  window,
  document: { documentElement: root },
  MutationObserver: class {
    constructor(callback) { mutationCallback = callback; }
    observe() {}
    disconnect() {}
  }
});
if (!window.__GO2FGYM_CN_READY__ || root.lang !== "zh-CN") throw new Error("Localization runtime did not initialize.");
for (const item of cases) {
  if (item.node.nodeValue !== item.expected) throw new Error("WebView translation mismatch: " + item.node.nodeValue + " != " + item.expected);
}
const dynamic = fixture("Show 25 exercises");
mutationCallback([{ type: "childList", addedNodes: [dynamic.parent] }]);
if (dynamic.node.nodeValue !== "查看 25 个动作") throw new Error("Dynamic WebView translation failed.");
console.log("Verified rendered WebView scripts, localization startup and dynamic text translation.");

// Execute the helper actually embedded in webApp, not a standalone copy.
const searchSource = await readFile(path.join(ROOT, "runtime/search.js"), "utf8");
if (!source.includes(searchSource) || !source.includes(".filter((e) => exerciseMatches(e, q, window.__GO2FGYM_CN__))")) throw new Error("Bilingual search patch missing.");
const search = runInNewContext(searchSource + "\nexerciseMatches", {});
const searchLocale = { exercises, terms };
const checkSearch = (id, queries, negative = []) => {
  const item = exercises[id];
  if (!item) throw new Error("Missing search test exercise: " + id);
  const e = { id, n: item.sourceName, pm: [], sm: [] };
  for (const q of queries) if (!search(e, q, searchLocale)) throw new Error("Search missed " + id + ": " + q);
  for (const q of negative) if (search(e, q, searchLocale)) throw new Error("Search false positive " + id + ": " + q);
};
checkSearch("Dumbbell_Bench_Press", ["卧推","哑铃卧推","哑铃 卧推","Dumbbell bench press","BENCH PRESS","胸推","  哑铃  "], ["杠铃卧推","硬拉"]);
checkSearch("Wide-Grip_Lat_Pulldown", ["高位下拉","高位拉背","宽握 下拉","lat pulldown"], ["深蹲","哑铃卧推"]);
checkSearch("Pullups", ["引体","引体向上","pull-up"]);
checkSearch("Leg_Press", ["腿举","倒蹬","leg press"]);
checkSearch("Seated_Cable_Rows", ["坐姿划船","绳索 划船","cable row"]);
console.log("Verified bilingual exercise search and aliases.");

const info = await readJSON("dist/build-info.json");
const installer = await readFile(path.join(ROOT, "install-cn.js"), "utf8");
const installerCheck = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: installer, encoding: "utf8" });
if (installerCheck.status !== 0) throw new Error("Chinese installer failed JavaScript syntax check:\n" + (installerCheck.stderr || installerCheck.stdout));
for (const file of ["scripts/build.mjs", "scripts/sync-upstream.mjs"]) {
  const scriptCheck = spawnSync(process.execPath, ["--check", path.join(ROOT, file)], { encoding: "utf8" });
  if (scriptCheck.status !== 0) throw new Error(file + " failed JavaScript syntax check:\n" + (scriptCheck.stderr || scriptCheck.stdout));
}
if (!installer.includes("https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/dist/Go2FGym-CN.js") || !installer.includes("const APP_ID = 'go2fgym'")) throw new Error("Chinese installer URL or app identity is incorrect.");
if (upstream.commit !== info.ref) throw new Error("Build info does not match the pinned upstream commit.");
if (!source.includes("const VERSION = '" + packageConfig.scriptVersion + "';")) throw new Error("Generated app version does not match package.json.");
if (!info.sourcePatches || !info.promptEdits || !info.upstreamVersion) throw new Error("Build metadata does not report the upstream version and applied patches.");
if (info.version !== packageConfig.scriptVersion) throw new Error("Generated app version does not match package.json scriptVersion.");
if (!source.includes("const APP_ID = 'go2fgym'")) throw new Error("The upstream storage identity must remain unchanged.");
if (!source.includes("const REPO_RAW = 'https://raw.githubusercontent.com/biannian/Go2FGym-CN/main/';")) throw new Error("In-app updates must point to the Chinese repository.");
if (!source.includes("const SCRIPT_FILE = 'dist/Go2FGym-CN.js';")) throw new Error("In-app updates must download the generated Chinese bundle.");
if (releases.script !== "dist/Go2FGym-CN.js") throw new Error("releases.json must point to the generated Chinese bundle.");
if (!Array.isArray(releases.releases) || !releases.releases.some((item) => item && item.version === info.version)) throw new Error("releases.json must include the successfully built version.");
console.log("Verified Go2FGym-CN", info.version, "| upstream", info.upstreamVersion, "from", info.ref, "| source patches:", info.sourcePatches, "| prompt edits:", info.promptEdits);
console.log("UI:", Object.keys(ui).length, "| terms:", Object.keys(terms).length, "| exercises:", Object.keys(exercises).length, "| instruction coverage:", exerciseReport.instructionCoveragePercent + "%", "| bytes:", (await stat(output)).size);
