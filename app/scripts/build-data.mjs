// Builds src/data/countries.json (and headline numbers) from Sharon's country file.
//
// Accepts two shapes:
//  1. The plan §7.4 contract (has readiness_score, group, pillars): used as is.
//  2. Sharon's raw indicator file (account_ownership, atms_per_100k, green_bonds_usd_per_adult, ...):
//     the Readiness Index is computed here with the exact method in plan §5.2:
//       - min-max scale each indicator 0–100 across countries
//       - average indicators inside each pillar, then average the 3 pillars equally
//       - a country missing a whole pillar gets "Insufficient data" (no guessing)
//       - groups split at the median Inclusion and median Green pillar scores
// Falls back to the mock sample if no file is found.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const candidates = [
  path.join(root, "..", "analysis", "country_master.csv"), // Sharon's finished index
  path.join(root, "..", "data", "processed", "country_master.csv"),
  path.join(root, "..", "country_master.csv"),
  path.join(root, "data", "country_master.csv"), // committed copy, used on Vercel
  path.join(root, "..", "data", "processed", "country_master_sample.csv"),
  path.join(root, "mock", "country_master_sample.csv"),
];
const src = candidates.find((p) => fs.existsSync(p));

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
const raw = body.map((r) => Object.fromEntries(cols.map((c, i) => [c, (r[i] ?? "").trim()])));
const num = (v) => {
  if (v === undefined || v === "" || /^(na|nan|null|none)$/i.test(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const has = (c) => cols.includes(c);
const GROUPS = new Set(["Leaders", "Inclusive but not green", "Green but excluding", "Lagging", "Insufficient data", "Not scored (high-income)"]);

let countries;
let indexSource;

if (has("readiness_score") && has("group")) {
  // Shape 1: Sharon's finished index.
  indexSource = "file";
  countries = raw.map((r) => ({
    country_code: r.country_code,
    country_name: r.country_name,
    region: r.region,
    income_group: r.income_group,
    adult_population: num(r.adult_population),
    account_ownership_pct: num(r.account_ownership_pct ?? r.account_ownership),
    mobile_money_pct: num(r.mobile_money_account),
    digital_payments_pct: num(r.digital_payments_pct ?? r.digital_payments),
    formal_saving_pct: num(r.formal_saving_pct ?? r.formal_saving),
    formal_borrowing_pct: num(r.formal_borrowing_pct ?? r.formal_borrowing),
    gender_gap_pts: num(r.gender_gap_pts),
    rich_poor_gap_pts: num(r.rich_poor_gap_pts),
    branches_per_100k: num(r.branches_per_100k),
    atms_per_100k: num(r.atms_per_100k),
    mm_agents_per_100k: num(r.mm_agents_per_100k),
    mm_accounts_per_1000: num(r.mm_accounts_per_1000),
    green_ind_1: num(r.green_ind_1),
    green_ind_2: num(r.green_ind_2),
    inclusion_pillar: num(r.inclusion_pillar),
    access_pillar: num(r.access_pillar),
    green_pillar: num(r.green_pillar),
    readiness_score: num(r.readiness_score),
    // Keep Sharon's group. A missing score is only valid for "Not scored" / "Insufficient data".
    group: !GROUPS.has(r.group) ? "Insufficient data" : num(r.readiness_score) === null && r.group !== "Not scored (high-income)" ? "Insufficient data" : r.group,
    notes: r.notes ?? "",
  }));
} else {
  // Shape 2: raw indicators. Compute the index (plan §5.2).
  indexSource = "computed";
  const PILLARS = {
    inclusion: ["account_ownership", "digital_payments", "formal_saving", "formal_borrowing"],
    access: ["branches_per_100k", "atms_per_100k", "mm_agents_per_100k", "mm_accounts_per_1000"],
    green: ["green_bonds_usd_per_adult", "env_tax_pct_gdp", "public_renew_inv_pct_gdp"],
  };
  const missingCols = Object.values(PILLARS).flat().filter((c) => !has(c));
  if (missingCols.length) {
    console.error(`build-data: ${path.basename(src)} is missing columns: ${missingCols.join(", ")}`);
    process.exit(1);
  }
  const scale = {};
  for (const c of Object.values(PILLARS).flat()) {
    const vals = raw.map((r) => num(r[c])).filter((v) => v !== null);
    scale[c] = { min: Math.min(...vals), max: Math.max(...vals) };
  }
  const scaled = (r, c) => {
    const v = num(r[c]);
    if (v === null) return null;
    const { min, max } = scale[c];
    return max === min ? 0 : ((v - min) / (max - min)) * 100;
  };
  const pillar = (r, list) => {
    const vals = list.map((c) => scaled(r, c)).filter((v) => v !== null);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const round1 = (v) => (v === null ? null : Math.round(v * 10) / 10);

  countries = raw.map((r) => {
    const inc = pillar(r, PILLARS.inclusion);
    const acc = pillar(r, PILLARS.access);
    const grn = pillar(r, PILLARS.green);
    const complete = inc !== null && acc !== null && grn !== null;
    const notes = [
      num(r.fas_year) ? `IMF FAS data year ${num(r.fas_year)}` : "No IMF FAS year",
      r.env_tax_year ? `environmental tax year ${r.env_tax_year}` : "no environmental tax data",
      complete ? "" : "a whole pillar is missing, so no index score",
    ].filter(Boolean).join("; ");
    return {
      country_code: r.country_code,
      country_name: r.country_name,
      region: r.region,
      income_group: r.income_group,
      adult_population: num(r.adult_population),
      account_ownership_pct: num(r.account_ownership),
      mobile_money_pct: num(r.mobile_money_account),
      digital_payments_pct: num(r.digital_payments),
      formal_saving_pct: num(r.formal_saving),
      formal_borrowing_pct: num(r.formal_borrowing),
      gender_gap_pts: num(r.gender_gap_pts),
      rich_poor_gap_pts: num(r.rich_poor_gap_pts),
      branches_per_100k: num(r.branches_per_100k),
      atms_per_100k: num(r.atms_per_100k),
      mm_agents_per_100k: num(r.mm_agents_per_100k),
      mm_accounts_per_1000: num(r.mm_accounts_per_1000),
      green_ind_1: num(r.green_bonds_usd_per_adult),
      green_ind_2: num(r.env_tax_pct_gdp),
      inclusion_pillar: round1(inc),
      access_pillar: round1(acc),
      green_pillar: round1(grn),
      readiness_score: complete ? round1((inc + acc + grn) / 3) : null,
      group: "Insufficient data",
      notes,
    };
  });

  const median = (xs) => {
    const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const scored = countries.filter((c) => c.readiness_score !== null);
  const mInc = median(scored.map((c) => c.inclusion_pillar));
  const mGrn = median(scored.map((c) => c.green_pillar));
  for (const c of scored) {
    const hi = c.inclusion_pillar >= mInc, hg = c.green_pillar >= mGrn;
    c.group = hi && hg ? "Leaders" : hi ? "Inclusive but not green" : hg ? "Green but excluding" : "Lagging";
  }
}

// Headline numbers for the Home page, computed from the same file.
const withPop = countries.filter((c) => c.adult_population !== null && c.account_ownership_pct !== null);
const totalAdults = withPop.reduce((s, c) => s + c.adult_population, 0);
const unbanked = withPop.reduce((s, c) => s + c.adult_population * (1 - c.account_ownership_pct / 100), 0);
const gapCountries = countries.filter((c) => c.adult_population !== null && c.gender_gap_pts !== null);
const gapWeighted =
  gapCountries.reduce((s, c) => s + c.gender_gap_pts * c.adult_population, 0) /
  (gapCountries.reduce((s, c) => s + c.adult_population, 0) || 1);
const headlines = {
  unbanked_adults: Math.round(unbanked),
  unbanked_share_pct: totalAdults ? Math.round((unbanked / totalAdults) * 1000) / 10 : null,
  economies: withPop.length,
  gender_gap_pts: Math.round(gapWeighted * 10) / 10,
  leaders: countries.filter((c) => c.group === "Leaders").length,
  scored: countries.filter((c) => c.readiness_score !== null).length,
};

const out = {
  source: path.basename(src),
  is_mock: src.includes(`${path.sep}mock${path.sep}`),
  index_source: indexSource,
  built_at: new Date().toISOString(),
  headlines,
  countries,
};
fs.writeFileSync(path.join(root, "src", "data", "countries.json"), JSON.stringify(out, null, 2));
console.log(
  `build-data: ${countries.length} countries from ${out.source}${out.is_mock ? " (MOCK)" : ""}, index ${indexSource}, ` +
    `${headlines.scored} scored, ${headlines.leaders} leaders`,
);
