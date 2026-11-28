// Data for the /insights deep-dive pages. Everything is computed from Sharon's country file.
import type { Group } from "./contract";
import { GROUPS } from "./contract";
import { COUNTRIES, HEADLINES, OFFICIAL, type Country } from "./countries";
import { unbankedAdults } from "./insights";

export type Row = { code?: string; label: string; value: number; note?: string };
export type TableRow = { code: string; name: string; region: string; cells: (number | null)[] };

export const TOPICS = ["unbanked", "gender-gap", "leaders"] as const;
export type Topic = (typeof TOPICS)[number];

export const TOPIC_META: Record<Topic, { title: string; kicker: string; summary: string }> = {
  unbanked: {
    title: "Who has no account",
    kicker: "Adults without an account",
    summary: "Adults with no bank or mobile money account, by country, region and income group. Global Findex 2025.",
  },
  "gender-gap": {
    title: "The gender gap",
    kicker: "Gender gap in account ownership",
    summary: "Percentage points more men than women with an account. Positive means men are ahead. Global Findex 2025.",
  },
  leaders: {
    title: "Inclusive and green",
    kicker: "Countries that lead on both",
    summary: "Countries split into four groups by the median inclusion and green finance scores of the Readiness Index.",
  },
};

const sumBy = (key: (c: Country) => string, val: (c: Country) => number | null): Row[] => {
  const m = new Map<string, number>();
  for (const c of COUNTRIES) {
    const v = val(c);
    if (v === null) continue;
    m.set(key(c), (m.get(key(c)) ?? 0) + v);
  }
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
};

const weightedBy = (key: (c: Country) => string, val: (c: Country) => number | null): Row[] => {
  const m = new Map<string, { s: number; w: number; n: number }>();
  for (const c of COUNTRIES) {
    const v = val(c);
    if (v === null || c.adult_population === null) continue;
    const a = m.get(key(c)) ?? { s: 0, w: 0, n: 0 };
    a.s += v * c.adult_population;
    a.w += c.adult_population;
    a.n += 1;
    m.set(key(c), a);
  }
  return [...m.entries()]
    .map(([label, a]) => ({ label, value: a.s / a.w, note: `${a.n} countries` }))
    .sort((a, b) => b.value - a.value);
};

const INCOME_ORDER = ["Low income", "Lower middle income", "Upper middle income", "High income"];

export function unbankedData() {
  const rows = COUNTRIES.flatMap((c) => {
    const u = unbankedAdults(c);
    return u === null ? [] : [{ c, u }];
  }).sort((a, b) => b.u - a.u);
  const total = HEADLINES.unbanked_adults;
  return {
    total,
    top: rows.slice(0, 25).map(({ c, u }) => ({ code: c.country_code, label: c.country_name, value: u, note: `${Math.round(100 - (c.account_ownership_pct ?? 0))}% of adults` })),
    byRegion: sumBy((c) => c.region, unbankedAdults),
    byIncome: sumBy((c) => c.income_group || "Not classified", unbankedAdults).sort(
      (a, b) => INCOME_ORDER.indexOf(a.label) - INCOME_ORDER.indexOf(b.label),
    ),
    table: rows.map(({ c, u }) => ({
      code: c.country_code, name: c.country_name, region: c.region,
      cells: [u, c.account_ownership_pct === null ? null : 100 - c.account_ownership_pct, c.mobile_money_pct],
    })) as TableRow[],
    top10Share: rows.slice(0, 10).reduce((s, r) => s + r.u, 0) / total,
  };
}

export function genderData() {
  const withGap = COUNTRIES.filter((c) => c.gender_gap_pts !== null).sort((a, b) => b.gender_gap_pts! - a.gender_gap_pts!);
  return {
    weighted: OFFICIAL.genderGapPts,
    byRegion: weightedBy((c) => c.region, (c) => c.gender_gap_pts),
    byIncome: weightedBy((c) => c.income_group || "Not classified", (c) => c.gender_gap_pts).sort(
      (a, b) => INCOME_ORDER.indexOf(a.label) - INCOME_ORDER.indexOf(b.label),
    ),
    widest: withGap.slice(0, 20).map((c) => ({ code: c.country_code, label: c.country_name, value: c.gender_gap_pts!, note: c.region })),
    womenLead: withGap.filter((c) => c.gender_gap_pts! < 0).reverse().map((c) => ({ code: c.country_code, label: c.country_name, value: -c.gender_gap_pts!, note: c.region })),
    table: withGap.map((c) => ({ code: c.country_code, name: c.country_name, region: c.region, cells: [c.gender_gap_pts, c.rich_poor_gap_pts, c.account_ownership_pct] })) as TableRow[],
  };
}

export function leadersData() {
  const members = Object.fromEntries(
    GROUPS.map((g) => [
      g,
      COUNTRIES.filter((c) => c.group === g)
        .sort((a, b) => (b.readiness_score ?? -1) - (a.readiness_score ?? -1))
        .map((c) => ({ code: c.country_code, name: c.country_name, score: c.readiness_score })),
    ]),
  ) as Record<Group, { code: string; name: string; score: number | null }[]>;
  const regions = [...new Set(COUNTRIES.map((c) => c.region))].sort();
  return {
    members,
    byRegion: regions.map((r) => ({
      region: r,
      counts: GROUPS.map((g) => COUNTRIES.filter((c) => c.region === r && c.group === g).length),
    })),
  };
}
