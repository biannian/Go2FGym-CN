import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = async (file) => JSON.parse(await readFile(path.join(ROOT, file), "utf8"));
const exerciseSource = await readJSON("exercise-data.json");
const manual = await readJSON("translations/exercises-manual.zh-CN.json");
const overrides = await readJSON("translations/exercise-name-overrides.zh-CN.json");
const tokenMap = await readJSON("translations/exercise-name-tokens.zh-CN.json");
const instructionPhrases = await readJSON("translations/instructions.zh-CN.json");
const packageConfig = await readJSON("package.json");
let machine = {};
try { machine = await readJSON("translations/instructions-machine.zh-CN.json"); }
catch (error) { if (error.code !== "ENOENT") throw error; }
function isChineseStep(value) {
  return typeof value === "string" && /[\u3400-\u9fff]/.test(value) &&
    !/[A-Za-z]{4,}(?:\s+[A-Za-z]{3,}){3,}/.test(value);
}
let machineInstructionCount = 0;
const runtime = await readFile(path.join(ROOT, "runtime/localize.js"), "utf8");

const url = "https://raw.githubusercontent.com/" + exerciseSource.repository + "/" + exerciseSource.commit + "/" + exerciseSource.file;
const response = await fetch(url, { headers: { "User-Agent": "Go2FGym-CN-exercise-i18n" } });
if (!response.ok) throw new Error("Could not fetch pinned exercise database: HTTP " + response.status);
const source = JSON.parse(await response.text()).filter((item) => item && item.id && item.name);
if (source.length !== exerciseSource.expectedCount) {
  throw new Error("Expected " + exerciseSource.expectedCount + " exercises, received " + source.length + ".");
}

const baseRules = [...runtime.matchAll(/\["([^"]+)",\s*"([^"]+)",\s*(true|false)\]/g)]
  .map((match) => [match[1], match[2]]);
const compositeRules = [
  ["Incline Bench Press", "上斜卧推"], ["Decline Bench Press", "下斜卧推"], ["Flat Bench Press", "平板卧推"],
  ["Bench Press - Powerlifting", "力量举卧推"], ["Bench Press - With Bands", "弹力带卧推"],
  ["Bench Press with Chains", "链条卧推"], ["Cable Crossover", "绳索夹胸"], ["Cable Crunch", "绳索卷腹"],
  ["Side Bend", "侧屈"], ["Side Lateral", "侧平举"], ["Battling Ropes", "战绳"], ["Battle Ropes", "战绳"],
  ["Farmer's Walk", "农夫行走"], ["Bent-Arm", "屈臂"], ["Bent Arm", "屈臂"],
  ["Bicycling, Stationary", "固定式健身车"], ["Bodyweight Mid Row", "自重反向划船"], ["BOSU Ball", "BOSU半球"],
  ["Pullover", "上拉"], ["High-Pulley", "高位绳索"], ["Low-Pulley", "低位绳索"],
  ["Rope Attachment", "绳索把手"], ["With Bands", "使用弹力带"], ["With Chains", "使用链条"],
  ["On Knees", "跪姿"], ["On The Knees", "跪姿"], ["With Neutral Grip", "采用对握"],
  ["Palms Facing In", "掌心相对"], ["Palms-In", "掌心相对"], ["Palms-Up", "掌心向上"],
  ["Palms-Down", "掌心向下"], ["Hands Overhead", "双手过顶"], ["On Exercise Ball", "置于健身球上"],
  ["With Feet Elevated", "抬脚"], ["Feet Elevated", "抬脚"], ["Behind The Back", "背后"],
  ["Behind Neck", "颈后"], ["With External Rotation", "接外旋"], ["One-Legged", "单腿"],
  ["One-Leg", "单腿"], ["Two-Dumbbell", "双哑铃"], ["Two-Arm", "双臂"], ["One-Arm", "单臂"],
  ["Single-Arm", "单臂"], ["Wide-Grip", "宽握距"], ["Close-Grip", "窄握距"],
  ["Medium-Grip", "中握距"], ["T-Bar", "T杠"], ["V-Bar", "V把"]
];
const rules = [...compositeRules, ...baseRules].sort((a, b) => b[0].length - a[0].length);

function escapeRegExp(value) {
  return value.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}
const missingNameTokens = new Set();
function translateName(sourceName) {
  if (overrides[sourceName]) return overrides[sourceName];
  let value = sourceName;
  for (const [english, chinese] of rules) {
    const pattern = new RegExp("(^|[^A-Za-z])" + escapeRegExp(english) + "(?=$|[^A-Za-z])", "ig");
    value = value.replace(pattern, (_, prefix) => prefix + chinese);
  }
  value = value.replace(/[()]/g, " ").replace(/[–—-]/g, " ").replace(/[,&]/g, " ").replace(/\s+/g, " ").trim();
  const result = [];
  for (const part of value.split(" ").filter(Boolean)) {
    if (!/[A-Za-z]/.test(part)) {
      result.push(part);
      continue;
    }
    const translated = tokenMap[part.toLowerCase()];
    if (translated === undefined) {
      missingNameTokens.add(part);
      result.push("未译");
    } else {
      result.push(translated);
    }
  }
  return result.join("");
}

const output = {};
let instructionCount = 0;
let translatedInstructionCount = 0;
let complete = 0;
let partial = 0;
let pending = 0;
for (const item of source) {
  const curated = manual[item.id];
  if (curated && curated.sourceName !== item.name) {
    throw new Error("Manual source name mismatch for " + item.id + ": " + curated.sourceName + " != " + item.name);
  }
  const name = curated?.name || translateName(item.name);
  if (/[A-Za-z]/.test(name.replace(/\b(?:BOSU|JM|V|T)\b/gi, ""))) {
    throw new Error("English remains in translated exercise name: " + item.id + " => " + name);
  }
  const originalInstructions = item.instructions || [];
  let instructions;
  if (curated) {
    instructions = curated.instructions;
    if (instructions.length !== originalInstructions.length) {
      throw new Error("Manual instruction count mismatch for " + item.id + ": source " + originalInstructions.length + ", translated " + instructions.length);
    }
  } else {
    instructions = originalInstructions.map((line) => {
      if (isChineseStep(instructionPhrases[line])) return instructionPhrases[line];
      if (isChineseStep(machine[line])) { machineInstructionCount++; return machine[line]; }
      return null;
    });
  }
  instructionCount += originalInstructions.length;
  if (instructions.some(line => line !== null && !isChineseStep(line))) throw new Error("Invalid Chinese instruction for " + item.id);
  translatedInstructionCount += instructions.filter(isChineseStep).length;
  const status = instructions.length === 0 ? "none" :
    instructions.every(Boolean) ? "complete" :
    instructions.some(Boolean) ? "partial" : "pending";
  if (status === "complete") complete++;
  else if (status === "partial") partial++;
  else if (status === "pending") pending++;
  output[item.id] = {
    sourceName: item.name,
    name,
    instructions,
    instructionStatus: status
  };
}
if (packageConfig.requireCompleteInstructions && instructionCount !== translatedInstructionCount) {
  throw new Error("Full translation required: " + translatedInstructionCount + "/" + instructionCount);
}
if (missingNameTokens.size) throw new Error("Missing exercise-name token translations: " + [...missingNameTokens].sort().join(", "));
await writeFile(path.join(ROOT, "translations/exercises.zh-CN.json"), JSON.stringify(output, null, 2) + "\n", "utf8");
const report = {
  source: exerciseSource.repository + "@" + exerciseSource.commit,
  exerciseCount: source.length,
  exerciseNamesTranslated: Object.keys(output).length,
  instructionCount,
  translatedInstructionCount,
  machineInstructionCount,
  instructionCoveragePercent: Number((translatedInstructionCount / instructionCount * 100).toFixed(1)),
  fullyTranslatedExercises: complete,
  partiallyTranslatedExercises: partial,
  untranslatedInstructionExercises: pending,
  generatedAt: new Date().toISOString()
};
await mkdir(path.join(ROOT, "dist"), { recursive: true });
await writeFile(path.join(ROOT, "dist/exercise-translation-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
console.log("Generated Chinese exercise library:", report);
