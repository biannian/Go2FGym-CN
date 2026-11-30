import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const upstreamPath = path.join(ROOT, "upstream.json");
const upstream = JSON.parse(await readFile(upstreamPath, "utf8"));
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
const versionMatch = source.match(/const VERSION = ['\"]([^'\"]+)['\"]/);
upstream.commit = commit.sha;
upstream.version = versionMatch ? versionMatch[1] : "unknown";
upstream.checked_at = new Date().toISOString().slice(0, 10);
await writeFile(upstreamPath, JSON.stringify(upstream, null, 2) + "\n", "utf8");
console.log("Upstream advanced:", commit.sha, "version:", upstream.version);
