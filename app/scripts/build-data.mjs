// Builds src/data/countries.json from Sharon's CSV (falls back to the mock sample).
// Fails loudly if a contract column (plan §7.4) is missing.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const candidates = [
  path.join(root, "..", "data", "processed", "country_master.csv"),
  path.join(root, "..", "data", "processed", "country_master_sample.csv"),
  path.join(root, "mock", "country_master_sample.csv"),
];
const src = candidates.find((p) => fs.existsSync(p));

const REQUIRED = "country_code,country_name,region,income_group,account_ownership_pct,digital_payments_pct,formal_saving_pct,formal_borrowing_pct,gender_gap_pts,rich_poor_gap_pts,branches_per_100k,atms_per_100k,mm_agents_per_100k,mm_accounts_per_1000,green_ind_1,green_ind_2,inclusion_pillar,access_pillar,green_pillar,readiness_score,group,notes".split(",");
const TEXT = new Set(["country_code", "country_name", "region", "income_group", "group", "notes"]);
const GROUPS = new Set(["Leaders", "Inclusive but not green", "Green but excluding", "Lagging", "Insufficient data"]);

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v !== "")) rows.push(row);
  return rows;
}

const [header, ...body] = parseCsv(fs.readFileSync(src, "utf8").replace(/^﻿/, ""));
const cols = header.map((h) => h.trim());
const missing = REQUIRED.filter((c) => !cols.includes(c));
if (missing.length) {
  console.error(`build-data: ${path.basename(src)} is missing columns: ${missing.join(", ")}`);
  process.exit(1);
}

const countries = body.map((r) => {
  const o = {};
  for (const c of REQUIRED) {
    const raw = (r[cols.indexOf(c)] ?? "").trim();
    if (TEXT.has(c)) o[c] = raw;
    else {
      const n = raw === "" || /^(na|nan|null)$/i.test(raw) ? null : Number(raw);
      o[c] = n === null || Number.isNaN(n) ? null : n;
    }
  }
  if (!GROUPS.has(o.group)) o.group = "Insufficient data";
  if (o.readiness_score === null) o.group = "Insufficient data";
  return o;
});

const out = {
  source: path.basename(src),
  is_mock: src.includes(`${path.sep}mock${path.sep}`),
  built_at: new Date().toISOString(),
  countries,
};
fs.writeFileSync(path.join(root, "src", "data", "countries.json"), JSON.stringify(out, null, 2));
console.log(`build-data: ${countries.length} countries from ${out.source}${out.is_mock ? " (MOCK)" : ""}`);
