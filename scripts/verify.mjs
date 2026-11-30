import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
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
