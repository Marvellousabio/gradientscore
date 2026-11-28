// Plain-English insights per country, computed from Sharon's country data (no invented numbers).
import type { Group } from "./contract";
import { COUNTRIES, type Country } from "./countries";

/** Adults without an account = adult population × (1 − account ownership). */
export function unbankedAdults(c: Country): number | null {
  if (c.adult_population === null || c.account_ownership_pct === null) return null;
  return c.adult_population * (1 - c.account_ownership_pct / 100);
}

export function formatPeople(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} billion`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million`;
  if (n >= 1e3) return `${Math.round(n / 1e3)} thousand`;
  return `${Math.round(n)}`;
}

function regionMean(region: string, key: keyof Country): number | null {
  const v = COUNTRIES.filter((c) => c.region === region).flatMap((c) => (typeof c[key] === "number" ? [c[key] as number] : []));
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** Rank by number of adults without an account (1 = most). */
export const UNBANKED_RANK: Map<string, number> = new Map(
  COUNTRIES.flatMap((c) => {
    const u = unbankedAdults(c);
    return u === null ? [] : [[c.country_code, u] as const];
  })
    .sort((a, b) => b[1] - a[1])
    .map(([code], i) => [code, i + 1]),
);

const OPPORTUNITY: Record<Group, string> = {
  Leaders: "Ready market for green finance products such as green savings, solar loans and climate insurance, delivered through existing accounts.",
  "Inclusive but not green": "People are already banked. The opportunity is green products layered on existing accounts and payments.",
  "Green but excluding": "Green finance exists but many people are shut out. The opportunity is inclusion first: low-cost accounts and mobile money.",
  Lagging: "Biggest gap on both fronts. Start with basic access (mobile money, agents, simple accounts), then add green products.",
  "Insufficient data": "Not enough data for a full picture. Treat any market decision here with care.",
  "Not scored (high-income)": "Mature, mostly banked market, outside the index's focus. The inclusion opportunity is in the smaller groups still left out.",
};

export type Insight = { headline: string; points: string[]; opportunity: string };

export function insightFor(c: Country): Insight {
  const points: string[] = [];
  const strengths: string[] = []; // shown last: least urgent
  const u = unbankedAdults(c);
  const uRank = UNBANKED_RANK.get(c.country_code);

  const headline =
    u !== null && c.account_ownership_pct !== null
      ? `${formatPeople(u)} adults in ${c.country_name} have no account: ${Math.round(100 - c.account_ownership_pct)}% of adults.`
      : `${c.country_name}: account ownership data is incomplete.`;

  if (uRank && uRank <= 20) points.push(`That is the ${ordinal(uRank)} largest excluded population of the ${UNBANKED_RANK.size} economies covered.`);

  // Weakest pillar relative to the region.
  const pillars = [
    { name: "inclusion", v: c.inclusion_pillar, r: regionMean(c.region, "inclusion_pillar") },
    { name: "access infrastructure", v: c.access_pillar, r: regionMean(c.region, "access_pillar") },
    { name: "green finance", v: c.green_pillar, r: regionMean(c.region, "green_pillar") },
  ].filter((p): p is { name: string; v: number; r: number } => p.v !== null && p.r !== null);
  if (pillars.length) {
    const worst = [...pillars].sort((a, b) => a.v - a.r - (b.v - b.r))[0];
    const best = [...pillars].sort((a, b) => b.v - b.r - (a.v - a.r))[0];
    if (worst.v < worst.r - 2) points.push(`Furthest behind its region on ${worst.name} (${worst.v.toFixed(1)} vs a ${c.region} average of ${worst.r.toFixed(1)}).`);
    if (best.v > best.r + 5 && best.name !== worst.name) strengths.push(`Ahead of its region on ${best.name} (${best.v.toFixed(1)} vs ${best.r.toFixed(1)}).`);
  }

  // Which gap is the bigger story.
  const g = c.gender_gap_pts, rp = c.rich_poor_gap_pts;
  if (g !== null && rp !== null) {
    if (g >= 8 && g >= rp) points.push(`The gender gap is wide: ${Math.round(g)} points more men than women have an account.`);
    else if (rp >= 15) points.push(`Income is the bigger divide: the richest 60% are ${Math.round(rp)} points more likely to have an account than the poorest 40%.`);
    else if (g < 0) points.push(`Women are slightly more likely than men to have an account (${Math.abs(Math.round(g))}-point reverse gap).`);
  }

  // Mobile money as the driver.
  if (c.mobile_money_pct !== null && c.account_ownership_pct) {
    const share = c.mobile_money_pct / c.account_ownership_pct;
    if (c.mobile_money_pct >= 20 && share >= 0.5) {
      points.push(`Mobile money is doing the heavy lifting: ${Math.round(c.mobile_money_pct)}% of adults use it, more than half of everyone with an account.`);
    } else if (c.mobile_money_pct < 10 && c.account_ownership_pct < 60) {
      points.push(`Mobile money is barely used (${Math.round(c.mobile_money_pct)}% of adults), an untapped route to reach the unbanked.`);
    }
  }

  return { headline, points: [...points, ...strengths].slice(0, 3), opportunity: OPPORTUNITY[c.group] };
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
