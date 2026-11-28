// Data behind the clickable headline cards on Home. All from Sharon's country file.
import type { HeadlineData } from "@/components/HeadlineExplorer";
import type { Point } from "@/components/GroupScatter";
import { GROUPS } from "./contract";
import { COUNTRIES, HEADLINES, MEDIANS, OFFICIAL } from "./countries";
import { unbankedAdults } from "./insights";

function byRegion(pick: (c: (typeof COUNTRIES)[number]) => { value: number; weight: number } | null, mode: "sum" | "weighted") {
  const acc = new Map<string, { s: number; w: number }>();
  for (const c of COUNTRIES) {
    const v = pick(c);
    if (!v) continue;
    const a = acc.get(c.region) ?? { s: 0, w: 0 };
    a.s += mode === "sum" ? v.value : v.value * v.weight;
    a.w += v.weight;
    acc.set(c.region, a);
  }
  return [...acc.entries()]
    .map(([label, a]) => ({ label, value: mode === "sum" ? a.s : a.s / (a.w || 1) }))
    .sort((a, b) => b.value - a.value);
}

export function headlineData(): HeadlineData {
  const unbanked = COUNTRIES.flatMap((c) => {
    const u = unbankedAdults(c);
    return u === null ? [] : [{ code: c.country_code, label: c.country_name, value: u }];
  }).sort((a, b) => b.value - a.value);

  const points: Point[] = COUNTRIES.flatMap((x) =>
    x.inclusion_pillar === null || x.green_pillar === null
      ? []
      : [{ code: x.country_code, name: x.country_name, x: x.inclusion_pillar, y: x.green_pillar, group: x.group, score: x.readiness_score }],
  );

  return {
    unbanked: {
      total: HEADLINES.unbanked_adults,
      sharePct: OFFICIAL.unbankedSharePct,
      economies: HEADLINES.economies,
      topCountries: unbanked.slice(0, 10),
      byRegion: byRegion((c) => {
        const u = unbankedAdults(c);
        return u === null ? null : { value: u, weight: 1 };
      }, "sum"),
    },
    gender: {
      weighted: OFFICIAL.genderGapPts,
      byRegion: byRegion(
        (c) => (c.gender_gap_pts === null || c.adult_population === null ? null : { value: c.gender_gap_pts, weight: c.adult_population }),
        "weighted",
      ),
      widest: COUNTRIES.flatMap((c) => (c.gender_gap_pts === null ? [] : [{ code: c.country_code, label: c.country_name, value: c.gender_gap_pts }]))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8),
    },
    leaders: {
      leaders: HEADLINES.leaders,
      scored: HEADLINES.scored,
      groups: GROUPS.map((g) => ({ group: g, count: COUNTRIES.filter((c) => c.group === g).length })),
      points,
      medians: MEDIANS,
    },
  };
}
