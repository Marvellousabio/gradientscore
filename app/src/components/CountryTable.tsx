"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ChevronRight } from "lucide-react";
import type { Country } from "@/lib/countries";
import { GROUPS, type Group } from "@/lib/contract";
import { fmt } from "@/lib/groups";
import { GroupBadge } from "./ui";
import { Flag } from "./Flag";

type Row = Country & { rank: number | null; unbanked: number | null };

const people = (n: number | null) =>
  n === null ? "—" : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n < 1000 ? "<1K" : `${Math.round(n / 1e3)}K`;

export function CountryTable({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Group | "All">("All");
  const [region, setRegion] = useState("All");
  const [sort, setSort] = useState<"ready" | "excluded">("ready");
  const PAGE = 20;
  const [limit, setLimit] = useState(PAGE);
  const regions = useMemo(() => [...new Set(rows.map((r) => r.region))].sort(), [rows]);

  const shown = rows
    .filter(
      (r) =>
        (group === "All" || r.group === group) &&
        (region === "All" || r.region === region) &&
        r.country_name.toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => (sort === "excluded" ? (b.unbanked ?? -1) - (a.unbanked ?? -1) : 0));
  const maxUnbanked = Math.max(1, ...rows.map((r) => r.unbanked ?? 0));

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div className="inline-flex self-start rounded-full bg-canvas p-1" role="group" aria-label="Sort countries">
          {([["ready", "Most ready"], ["excluded", "Most people excluded"]] as const).map(([k, label]) => (
            <button key={k} onClick={() => setSort(k)} aria-pressed={sort === k}
              className={`press h-9 rounded-full px-4 text-[13px] font-semibold ${sort === k ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {label}
            </button>
          ))}
        </div>
        <div role="tablist" aria-label="Filter by group" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 pr-8 [mask-image:linear-gradient(to_right,black_80%,transparent)] md:pr-1 md:[mask-image:none]">
          {(["All", ...GROUPS] as const).map((g) => (
            <button key={g} role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
              className={`press h-9 shrink-0 rounded-full px-3.5 text-[13px] font-medium ${group === g ? "bg-ink text-white" : "bg-canvas text-ink-2 hover:bg-line"}`}>
              {g}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search countries</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search countries"
              className="h-10 w-full rounded-full border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand" />
          </label>
          <label>
            <span className="sr-only">Region</span>
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="h-10 w-full rounded-full border border-line-strong bg-surface px-3 text-sm outline-none focus:border-brand sm:w-auto sm:max-w-[13rem]">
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
          <div className="mt-5 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-muted">
                <th className="rounded-l-md bg-canvas px-3 py-2.5 font-medium">Rank</th>
                <th className="bg-canvas px-3 py-2.5 font-medium">Country</th>
                <th className="bg-canvas px-3 py-2.5 font-medium">Group</th>
                <th className="bg-canvas px-3 py-2.5 text-right font-medium">No account</th>
                <th className="hidden bg-canvas px-3 py-2.5 text-right font-medium xl:table-cell">Inclusion</th>
                <th className="hidden bg-canvas px-3 py-2.5 text-right font-medium xl:table-cell">Access</th>
                <th className="hidden bg-canvas px-3 py-2.5 text-right font-medium xl:table-cell">Green</th>
                <th className="rounded-r-md bg-canvas px-3 py-2.5 text-right font-medium">Readiness</th>
              </tr>
            </thead>
            <tbody>
              {shown.slice(0, limit).map((r) => (
                <tr key={r.country_code} className="group border-b border-line last:border-0 hover:bg-brand-soft/50">
                  <td className="tnum px-3 py-3 text-muted">{r.rank ?? "—"}</td>
                  <td className="px-3 py-3">
                    <Link href={`/explore/${r.country_code}`} className="inline-flex items-center gap-2 font-medium text-ink after:absolute after:inset-0 group-hover:text-brand-ink" style={{ position: "relative" }}>
                      <Flag code={r.country_code} />
                      {r.country_name}
                    </Link>
                    <span className="block text-xs text-muted">{r.region}</span>
                  </td>
                  <td className="px-3 py-3"><GroupBadge group={r.group} size="sm" /></td>
                  <td className="px-3 py-3 text-right">
                    <span className="tnum font-medium">{people(r.unbanked)}</span>
                    {sort === "excluded" && r.unbanked !== null && (
                      <span className="mt-1 ml-auto block h-1 w-20 rounded-full bg-canvas">
                        <span className="grow-x block h-1 rounded-full bg-danger" style={{ width: `${(r.unbanked / maxUnbanked) * 100}%` }} />
                      </span>
                    )}
                  </td>
                  <td className="tnum hidden px-3 py-3 text-right xl:table-cell">{fmt.score(r.inclusion_pillar)}</td>
                  <td className="tnum hidden px-3 py-3 text-right xl:table-cell">{fmt.score(r.access_pillar)}</td>
                  <td className="tnum hidden px-3 py-3 text-right xl:table-cell">{fmt.score(r.green_pillar)}</td>
                  <td className="tnum px-3 py-3 text-right text-base font-semibold">{fmt.score(r.readiness_score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {/* Mobile list */}
          <ul className="mt-4 flex flex-col divide-y divide-line md:hidden">
            {shown.slice(0, limit).map((r) => (
              <li key={r.country_code}>
                <Link href={`/explore/${r.country_code}`} className="flex items-center gap-3 py-3">
                  <span className="tnum w-6 text-sm text-muted">{r.rank ?? "—"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium"><Flag code={r.country_code} /><span className="truncate">{r.country_name}</span></span>
                    <span className="mt-1 block"><GroupBadge group={r.group} size="sm" /></span>
                  </span>
                  <span className="tnum text-right">
                    <span className="block text-lg font-semibold">{sort === "excluded" ? people(r.unbanked) : fmt.score(r.readiness_score)}</span>
                    <span className="block text-xs text-muted">{sort === "excluded" ? "no account" : "readiness"}</span>
                  </span>
                  <ChevronRight size={18} className="text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {shown.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + PAGE * 2)} className="press mt-4 flex h-11 w-full items-center justify-center rounded-full border border-line-strong text-sm font-semibold hover:bg-canvas">
          Show more ({shown.length - limit} left)
        </button>
      )}
      <p className="mt-4 text-xs text-muted">Showing {Math.min(limit, shown.length)} of {shown.length} countries. Countries missing a whole pillar are listed last and not ranked.</p>
    </div>
  );
}
