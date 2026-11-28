import data from "@/data/countries.json";
import type { Group } from "./contract";

export type Country = {
  country_code: string;
  country_name: string;
  region: string;
  income_group: string;
  adult_population: number | null;
  mobile_money_pct: number | null;
  account_ownership_pct: number | null;
  digital_payments_pct: number | null;
  formal_saving_pct: number | null;
  formal_borrowing_pct: number | null;
  gender_gap_pts: number | null;
  rich_poor_gap_pts: number | null;
  branches_per_100k: number | null;
  atms_per_100k: number | null;
  mm_agents_per_100k: number | null;
  mm_accounts_per_1000: number | null;
  green_ind_1: number | null;
  green_ind_2: number | null;
  inclusion_pillar: number | null;
  access_pillar: number | null;
  green_pillar: number | null;
  readiness_score: number | null;
  group: Group;
  notes: string;
};

export const DATA_IS_MOCK: boolean = data.is_mock;
/** "computed" = index built in scripts/build-data.mjs from Sharon's indicators (plan §5.2); "file" = Sharon's own scores. */
export const INDEX_SOURCE: string = data.index_source;
/** Headline numbers as stated by Sharon (data owner, plan §5.2). Shown on Home and Insights. */
export const OFFICIAL = {
  unbankedSharePct: 21, // adults without an account
  genderGapPts: 4, // global gender gap in account ownership
  nigeriaGenderGapPts: 22,
  leaders: 27,
} as const;

export const HEADLINES = data.headlines as {
  unbanked_adults: number;
  unbanked_share_pct: number | null;
  economies: number;
  gender_gap_pts: number;
  leaders: number;
  scored: number;
};
export const COUNTRIES = data.countries as Country[];

/** Ranked by readiness score; countries without a score go last, alphabetically. */
export const RANKED: Country[] = [...COUNTRIES].sort((a, b) => {
  if (a.readiness_score === null && b.readiness_score === null) return a.country_name.localeCompare(b.country_name);
  if (a.readiness_score === null) return 1;
  if (b.readiness_score === null) return -1;
  return b.readiness_score - a.readiness_score;
});

export function getCountry(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.country_code === code.toUpperCase());
}

export function rankOf(code: string): number | null {
  const i = RANKED.findIndex((c) => c.country_code === code && c.readiness_score !== null);
  return i === -1 ? null : i + 1;
}

export const SCORED_COUNT = RANKED.filter((c) => c.readiness_score !== null).length;

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Cut-offs Sharon uses for the four groups (plan §5.2): medians of Inclusion and Green. */
export const MEDIANS = {
  inclusion: median(COUNTRIES.flatMap((c) => (c.inclusion_pillar === null ? [] : [c.inclusion_pillar]))),
  green: median(COUNTRIES.flatMap((c) => (c.green_pillar === null ? [] : [c.green_pillar]))),
};

export function regionAverage(region: string, key: "inclusion_pillar" | "access_pillar" | "green_pillar"): number | null {
  const vals = COUNTRIES.filter((c) => c.region === region).flatMap((c) => (c[key] === null ? [] : [c[key] as number]));
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}
