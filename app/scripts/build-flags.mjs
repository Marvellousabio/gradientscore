// Copies the flag SVG for every country the app shows into public/flags/<ISO3>.svg.
// Source: flag-icons (MIT). Run once after the country list changes: `npm run flags`, then commit.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const iso = require("i18n-iso-countries");

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "node_modules", "flag-icons", "flags", "4x3");
const out = path.join(root, "public", "flags");
fs.mkdirSync(out, { recursive: true });

const codes = new Set([
  ...JSON.parse(fs.readFileSync(path.join(root, "src", "data", "countries.json"), "utf8")).countries.map((c) => c.country_code),
  ...JSON.parse(fs.readFileSync(path.join(root, "src", "data", "model_countries.json"), "utf8")).countries.map((c) => c.code),
]);

// World Bank / Findex codes that aren't standard ISO 3166.
const SPECIAL = { XKX: "xk" };

const missing = [];
let copied = 0;
for (const code of [...codes].sort()) {
  const a2 = (SPECIAL[code] ?? iso.alpha3ToAlpha2(code) ?? "").toLowerCase();
  const file = path.join(src, `${a2}.svg`);
  if (!a2 || !fs.existsSync(file)) {
    missing.push(code);
    continue;
  }
  fs.copyFileSync(file, path.join(out, `${code}.svg`));
  copied++;
}
console.log(`build-flags: copied ${copied} flags to public/flags${missing.length ? `; no flag for ${missing.join(", ")}` : ""}`);
