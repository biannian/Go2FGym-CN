import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = async (name) => JSON.parse(await readFile(path.join(ROOT, name), "utf8"));
const upstream = await readJSON("upstream.json");
const ref = process.env.UPSTREAM_REF || upstream.commit;
if (!ref) throw new Error("upstream.json must pin a commit or UPSTREAM_REF must be set.");

const sourceUrl = "https://raw.githubusercontent.com/" + upstream.repository + "/" + ref + "/" + upstream.source_file;
console.log("Fetching upstream source:", sourceUrl);
const response = await fetch(sourceUrl, { headers: { "User-Agent": "Go2FGym-CN-build" } });
if (!response.ok) throw new Error("Upstream download failed: HTTP " + response.status);
let source = await response.text();
if (!source.includes("function buildHTML()")) throw new Error("Upstream HTML builder anchor was not found; inspect upstream changes before updating the patch.");

const ui = await readJSON("translations/ui.zh-CN.json");
const terms = await readJSON("translations/terms.zh-CN.json");
const exercises = await readJSON("translations/exercises.zh-CN.json");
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
source = source.replace(marker, "</script>" + scriptTag + "</body></html>");

const langAnchor = '<html lang="en"';
if (!source.includes(langAnchor)) throw new Error("Expected HTML language anchor was not found.");
source = source.replace(langAnchor, '<html lang="zh-CN"');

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

const versionMatch = source.match(/const VERSION = ['\"]([^'\"]+)['\"]/);
const version = versionMatch ? versionMatch[1] : upstream.version || "unknown";
const header = "// Go2FGym-CN localization build\\n// Upstream: " + upstream.repository + "@" + ref + " (Go2FGym " + version + ")\\n// Localization: zh-CN\\n";
const output = path.join(ROOT, "dist", "Go2FGym-CN.js");
await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, header + source, "utf8");
await writeFile(path.join(ROOT, "dist", "build-info.json"), JSON.stringify({ upstream: upstream.repository, ref, version, locale: "zh-CN", promptEdits: promptEditCount, builtAt: new Date().toISOString() }, null, 2) + "\\n", "utf8");
console.log("Built:", output);
console.log("Upstream version:", version, "| prompt edits:", promptEditCount, "| UI translations:", Object.keys(ui).length, "| exercise translations:", Object.keys(exercises).length);
