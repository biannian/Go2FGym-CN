import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = async (name) => JSON.parse(await readFile(path.join(ROOT, name), "utf8"));
const writeJSON = async (name, data) => writeFile(path.join(ROOT, name), JSON.stringify(data, null, 2) + "\n", "utf8");
const upstream = await readJSON("upstream.json");
const packageConfig = await readJSON("package.json");
const releases = await readJSON("releases.json");
const oldUpstreamVersion = upstream.version;
const api = "https://api.github.com/repos/" + upstream.repository + "/commits/" + upstream.branch;
const response = await fetch(api, { headers: { "Accept": "application/vnd.github+json", "User-Agent": "Go2FGym-CN-upstream-sync" } });
if (!response.ok) throw new Error("Could not inspect upstream commit: HTTP " + response.status);
const commit = await response.json();
if (!commit.sha) throw new Error("GitHub did not return an upstream commit SHA.");
if (commit.sha === upstream.commit) {
  console.log("Already up to date:", commit.sha);
  process.exit(0);
}
const rawUrl = "https://raw.githubusercontent.com/" + upstream.repository + "/" + commit.sha + "/" + upstream.source_file;
const sourceResponse = await fetch(rawUrl, { headers: { "User-Agent": "Go2FGym-CN-upstream-sync" } });
if (!sourceResponse.ok) throw new Error("Could not fetch the new upstream source: HTTP " + sourceResponse.status);
const source = await sourceResponse.text();
const versionLine = source.match(/const VERSION = [^\n]+/);
const upstreamVersion = versionLine && versionLine[0].split("'")[1];
if (!upstreamVersion) throw new Error("Could not identify the new upstream application version.");
upstream.commit = commit.sha;
upstream.version = upstreamVersion;
upstream.checked_at = new Date().toISOString().slice(0, 10);
let patchNumber = 1;
if (upstream.version === oldUpstreamVersion && packageConfig.scriptVersion) {
  const prefix = upstream.version + ".";
  if (packageConfig.scriptVersion.startsWith(prefix)) {
    const oldPatch = Number(packageConfig.scriptVersion.slice(prefix.length));
    if (Number.isFinite(oldPatch)) patchNumber = oldPatch + 1;
  }
}
packageConfig.scriptVersion = upstream.version + "." + patchNumber;
releases.script = "dist/Go2FGym-CN.js";
const nextRelease = {
  version: packageConfig.scriptVersion,
  title: "Go2FGym-CN " + packageConfig.scriptVersion,
  highlights: [
    { title: "同步上游 Go2FGym " + upstream.version },
    { title: "保留简体中文界面、动作翻译和中文训练术语" },
    { title: "修复与上游版本的兼容性" }
  ]
};
releases.releases = [nextRelease].concat((releases.releases || []).filter((item) => item && item.version !== nextRelease.version)).slice(0, 20);
await writeJSON("upstream.json", upstream);
await writeJSON("package.json", packageConfig);
await writeJSON("releases.json", releases);
console.log("Upstream advanced:", commit.sha, "| upstream:", upstream.version, "| Go2FGym-CN:", packageConfig.scriptVersion);
