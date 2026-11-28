"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ChevronRight } from "lucide-react";
import type { Country } from "@/lib/countries";
import { GROUPS, type Group } from "@/lib/contract";
import { fmt } from "@/lib/groups";
import { GroupBadge } from "./ui";

type Row = Country & { rank: number | null };

export function CountryTable({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Group | "All">("All");
  const [region, setRegion] = useState("All");
  const regions = useMemo(() => [...new Set(rows.map((r) => r.region))].sort(), [rows]);

  const shown = rows.filter(
    (r) =>
      (group === "All" || r.group === group) &&
      (region === "All" || r.region === region) &&
      r.country_name.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div role="tablist" aria-label="Filter by group" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {(["All", ...GROUPS] as const).map((g) => (
            <button key={g} role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
              className={`h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors ${group === g ? "bg-ink text-white" : "bg-canvas text-ink-2 hover:bg-line"}`}>
              {g}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search countries</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search countries"
              className="h-10 w-full rounded-full border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand" />
          </label>
          <label>
            <span className="sr-only">Region</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="h-10 max-w-[11rem] rounded-full border border-line-strong bg-surface px-3 text-sm outline-none focus:border-brand">
              <option value="All">All regions</option>
              {regions.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6 rounded-md bg-canvas px-4 py-10 text-center">
          <p className="font-semibold">No countries match</p>
          <p className="mt-1 text-sm text-muted">Try another name, or clear the filters.</p>
          <button onClick={() => { setQ(""); setGroup("All"); setRegion("All"); }} className="mt-3 h-10 rounded-full px-4 text-sm font-medium text-brand-ink hover:bg-brand-soft">Clear filters</button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <table className="mt-5 hidden w-full text-left text-sm md:table">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-muted">
                <th className="rounded-l-md bg-canvas px-3 py-2.5 font-medium">Rank</th>
                <th className="bg-canvas px-3 py-2.5 font-medium">Country</th>
                <th className="bg-canvas px-3 py-2.5 font-medium">Group</th>
                <th className="bg-canvas px-3 py-2.5 text-right font-medium">Inclusion</th>
                <th className="bg-canvas px-3 py-2.5 text-right font-medium">Access</th>
                <th className="bg-canvas px-3 py-2.5 text-right font-medium">Green</th>
                <th className="rounded-r-md bg-canvas px-3 py-2.5 text-right font-medium">Readiness</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.country_code} className="group border-b border-line last:border-0 hover:bg-brand-soft/50">
                  <td className="tnum px-3 py-3 text-muted">{r.rank ?? "—"}</td>
                  <td className="px-3 py-3">
                    <Link href={`/explore/${r.country_code}`} className="font-medium text-ink after:absolute after:inset-0 group-hover:text-brand-ink" style={{ position: "relative" }}>
                      {r.country_name}
                    </Link>
                    <span className="block text-xs text-muted">{r.region}</span>
                  </td>
                  <td className="px-3 py-3"><GroupBadge group={r.group} size="sm" /></td>
                  <td className="tnum px-3 py-3 text-right">{fmt.score(r.inclusion_pillar)}</td>
                  <td className="tnum px-3 py-3 text-right">{fmt.score(r.access_pillar)}</td>
                  <td className="tnum px-3 py-3 text-right">{fmt.score(r.green_pillar)}</td>
                  <td className="tnum px-3 py-3 text-right text-base font-semibold">{fmt.score(r.readiness_score)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile list */}
          <ul className="mt-4 flex flex-col divide-y divide-line md:hidden">
            {shown.map((r) => (
              <li key={r.country_code}>
                <Link href={`/explore/${r.country_code}`} className="flex items-center gap-3 py-3">
                  <span className="tnum w-6 text-sm text-muted">{r.rank ?? "—"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.country_name}</span>
                    <span className="mt-1 block"><GroupBadge group={r.group} size="sm" /></span>
                  </span>
                  <span className="tnum text-lg font-semibold">{fmt.score(r.readiness_score)}</span>
                  <ChevronRight size={18} className="text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-muted">Showing {shown.length} of {rows.length} countries. Countries missing a whole pillar are listed last and not ranked.</p>
    </div>
  );
}
