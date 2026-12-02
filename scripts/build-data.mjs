// Combines data/events, data/strategies and data/entries into data/atlas.json,
// checks the files, and (with --site) copies everything the website needs into _site/.
// Usage: node scripts/build-data.mjs [--site]
import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from "node:fs";
import { join, basename } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const errors = [];

function readDir(dir) {
  const out = {};
  for (const f of readdirSync(join(root, "data", dir)).sort()) {
    if (!f.endsWith(".json") || f.startsWith("_")) continue;
    const id = basename(f, ".json");
    if (!/^[a-z0-9-]+$/.test(id)) errors.push(`data/${dir}/${f}: file names may only use a-z, 0-9 and hyphens`);
    try { out[id] = JSON.parse(readFileSync(join(root, "data", dir, f), "utf8")); }
    catch (e) { errors.push(`data/${dir}/${f}: not valid JSON (${e.message})`); }
  }
  return out;
}

const events = readDir("events");
const strategies = readDir("strategies");
const entries = readDir("entries");
const site = existsSync(join(root, "data/site.json")) ? JSON.parse(readFileSync(join(root, "data/site.json"), "utf8")) : {};
const Q = ["story", "audience", "ethics"];
const httpsOk = (u) => !u || /^https:\/\//.test(u);

for (const [id, e] of Object.entries(entries)) {
  const where = `data/entries/${id}.json`;
  if (!e.title) errors.push(`${where}: "title" is required`);
  if (!events[e.eventId]) errors.push(`${where}: eventId "${e.eventId}" does not match a file in data/events/`);
  for (const s of e.strategies || []) if (!strategies[s]) errors.push(`${where}: strategy "${s}" does not match a file in data/strategies/`);
  for (const q of e.q || []) if (!Q.includes(q)) errors.push(`${where}: research question "${q}" must be one of ${Q.join(", ")}`);
  for (const k of ["link", "report", "photos"]) if (!httpsOk(e[k])) errors.push(`${where}: "${k}" must start with https://`);
  for (const im of e.images || []) if (!existsSync(join(root, "assets/photos", im.file || ""))) errors.push(`${where}: photo "${im.file}" is missing from assets/photos/`);
}
for (const [id, v] of Object.entries(events)) {
  if (!v.name) errors.push(`data/events/${id}.json: "name" is required`);
  for (const im of v.images || []) if (!existsSync(join(root, "assets/photos", im.file || ""))) errors.push(`data/events/${id}.json: photo "${im.file}" is missing from assets/photos/`);
}
for (const [id, s] of Object.entries(strategies)) {
  if (!s.title) errors.push(`data/strategies/${id}.json: "title" is required`);
  if (s.q && !Q.includes(s.q)) errors.push(`data/strategies/${id}.json: "q" must be one of ${Q.join(", ")}`);
}

if (errors.length) {
  console.error("The atlas data has problems:\n- " + errors.join("\n- "));
  process.exit(1);
}

const atlas = { site, events, strategies, entries, builtAt: new Date().toISOString() };
writeFileSync(join(root, "data/atlas.json"), JSON.stringify(atlas));
console.log(`atlas.json: ${Object.keys(events).length} events, ${Object.keys(strategies).length} strategies, ${Object.keys(entries).length} entries`);

if (process.argv.includes("--site")) {
  const out = join(root, "_site");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "data"), { recursive: true });
  cpSync(join(root, "index.html"), join(out, "index.html"));
  cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
  cpSync(join(root, "data/atlas.json"), join(out, "data/atlas.json"));
  writeFileSync(join(out, ".nojekyll"), "");
  console.log("Site written to _site/");
}
