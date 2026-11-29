"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Search, Link2, Check } from "lucide-react";
import type { Group } from "@/lib/contract";
import { GROUPS } from "@/lib/contract";
import { GROUP_STYLE } from "@/lib/groups";
import type { Row, TableRow } from "@/lib/insightPages";
import type { unbankedData, genderData, leadersData } from "@/lib/insightPages";
import { Bars } from "./Bars";
import { GroupScatter, GroupLegend, type Point } from "./GroupScatter";
import { CountUp } from "./CountUp";

const people = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : `${Math.round(n / 1e3)}K`);
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

/* ---------- Tabs that live in the URL hash, so every tab has its own link ---------- */

type Tab = { id: string; label: string; content: React.ReactNode };

function Tabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0].id);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (tabs.some((t) => t.id === h)) setActive(h);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [tabs]);

  const pick = (id: string) => {
    setActive(id);
    window.history.replaceState(null, "", `#${id}`);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${active}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  // One underline that slides to the active tab.
  const listRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>(`#tab-${current.id}`);
      if (el) setBar({ left: el.offsetLeft + 8, width: el.offsetWidth - 16 });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [current.id]);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line">
        <div ref={listRef} role="tablist" className="relative no-scrollbar -mx-1 -mb-px flex gap-1 overflow-x-auto px-1 pr-8 [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:pr-1 sm:[mask-image:none]">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={t.id === current.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => pick(t.id)}
              className={`press relative h-11 shrink-0 px-3 text-sm font-medium transition-colors ${t.id === current.id ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
          <span aria-hidden className="pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-brand transition-[transform,width] duration-300 ease-out" style={{ width: bar.width, transform: `translateX(${bar.left}px)` }} />
        </div>
        <button type="button" onClick={() => void copy()} className="press hidden h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted hover:bg-canvas hover:text-ink sm:inline-flex">
          {copied ? <><Check size={14} className="text-brand" aria-hidden /> Copied</> : <><Link2 size={14} aria-hidden /> Link to this tab</>}
        </button>
      </div>
      <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`} key={current.id} className="enter pt-6">
        {current.content}
      </div>
    </div>
  );
}

/* ---------- Sortable, searchable table of all countries ---------- */

function CountryTable({ rows, columns }: { rows: TableRow[]; columns: { label: string; format: (v: number) => string }[] }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ i: number; dir: 1 | -1 }>({ i: 0, dir: -1 });
  const shown = useMemo(
    () =>
      rows
        .filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => ((a.cells[sort.i] ?? -Infinity) - (b.cells[sort.i] ?? -Infinity)) * sort.dir),
    [rows, q, sort],
  );
  return (
    <div>
      <label className="relative block max-w-xs">
        <span className="sr-only">Search countries</span>
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search countries" className="h-10 w-full rounded-full border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none focus:border-brand" />
      </label>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wide text-muted">
              <th className="rounded-l-md bg-canvas px-3 py-2.5 text-left font-medium">Country</th>
              {columns.map((c, i) => (
                <th key={c.label} className={`bg-canvas px-3 py-2.5 text-right font-medium ${i === columns.length - 1 ? "rounded-r-md" : ""}`} aria-sort={sort.i === i ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                  <button onClick={() => setSort((s) => ({ i, dir: s.i === i ? (s.dir === 1 ? -1 : 1) : -1 }))} className="inline-flex items-center gap-1 uppercase hover:text-ink">
                    {c.label}
                    {sort.i === i && (sort.dir === 1 ? <ArrowUp size={12} aria-hidden /> : <ArrowDown size={12} aria-hidden />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.code} className="border-b border-line last:border-0 hover:bg-brand-soft/40">
                <td className="px-3 py-2.5">
                  <Link href={`/explore/${r.code}`} className="font-medium hover:text-brand-ink hover:underline">{r.name}</Link>
                  <span className="block text-xs text-muted">{r.region}</span>
                </td>
                {columns.map((c, i) => (
                  <td key={c.label} className="tnum px-3 py-2.5 text-right">{r.cells[i] === null ? "—" : c.format(r.cells[i] as number)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">{shown.length} countries. Click a column to sort, a country to open it.</p>
    </div>
  );
}

function Callout({ children, tone = "brand" }: { children: React.ReactNode; tone?: "brand" | "danger" | "warn" }) {
  const t = { brand: "bg-brand-soft text-brand-ink", danger: "bg-danger-soft text-danger", warn: "bg-warn-soft text-warn" }[tone];
  return <p className={`mt-5 rounded-md px-4 py-3 text-[14px] leading-relaxed ${t}`}>{children}</p>;
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md bg-canvas p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-lg font-semibold leading-tight tracking-tight sm:text-2xl">{value}</p>
    </div>
  );
}

/* ---------- Topic views ---------- */

export function UnbankedView({ d }: { d: ReturnType<typeof unbankedData> }) {
  const pct = (v: number) => `${Math.round(v)}%`;
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Adults without an account" value={<CountUp value={d.total / 1e9} decimals={2} suffix=" billion" />} />
        <Stat label="Held by the top 10 countries" value={<CountUp value={Math.round(d.top10Share * 100)} suffix="%" />} />
        <Stat label="Largest single country" value={`${d.top[0].label}, ${people(d.top[0].value)}`} />
      </div>
      <Tabs
        tabs={[
          {
            id: "top-countries", label: "Top countries",
            content: (
              <>
                <Bars rows={d.top} format={people} color="var(--color-danger)" />
                <Callout tone="danger">A handful of large countries hold most of the excluded adults. Reaching them is where the biggest inclusion gains are for fintechs and policymakers.</Callout>
              </>
            ),
          },
          { id: "by-region", label: "By region", content: <Bars rows={d.byRegion} format={people} color="var(--color-danger)" /> },
          {
            id: "by-income", label: "By income group",
            content: (
              <>
                <Bars rows={d.byIncome} format={people} color="color-mix(in srgb, var(--color-danger) 60%, white)" />
                <Callout>Exclusion is not only a poor-country problem: middle-income countries hold large numbers of unbanked adults because of their size.</Callout>
              </>
            ),
          },
          {
            id: "all", label: "All countries",
            content: <CountryTable rows={d.table} columns={[{ label: "No account", format: people }, { label: "% of adults", format: pct }, { label: "Mobile money", format: pct }]} />,
          },
        ]}
      />
    </>
  );
}

export function GenderView({ d }: { d: ReturnType<typeof genderData> }) {
  const pts = (v: number) => `${v.toFixed(1)} pts`;
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Global gap" value={<CountUp value={d.weighted} suffix=" pts" />} />
        <Stat label="Widest gap" value={`${d.widest[0].label}, ${Math.round(d.widest[0].value)} pts`} />
        <Stat label="Countries where women lead" value={<CountUp value={d.womenLead.length} />} />
      </div>
      <Tabs
        tabs={[
          {
            id: "by-region", label: "By region",
            content: (
              <>
                <Bars rows={d.byRegion} format={pts} color="var(--color-warn)" />
                <Callout tone="warn">The gap is widest where overall inclusion is lowest. Products designed for women, such as agent networks and simple mobile accounts, close it fastest.</Callout>
              </>
            ),
          },
          { id: "widest", label: "Widest gaps", content: <Bars rows={d.widest} format={pts} color="var(--color-warn)" /> },
          {
            id: "women-lead", label: "Where women lead",
            content: d.womenLead.length ? (
              <>
                <Bars rows={d.womenLead} format={(v) => `+${v.toFixed(1)} pts`} color="var(--color-brand)" />
                <Callout>In these countries more women than men have an account. They show the gap is not inevitable.</Callout>
              </>
            ) : <p className="text-muted">No country has more women than men with an account.</p>,
          },
          { id: "by-income", label: "By income group", content: <Bars rows={d.byIncome} format={pts} color="color-mix(in srgb, var(--color-warn) 60%, white)" /> },
          {
            id: "all", label: "All countries",
            content: <CountryTable rows={d.table} columns={[{ label: "Gender gap", format: (v) => `${v.toFixed(1)}` }, { label: "Rich–poor gap", format: (v) => `${v.toFixed(1)}` }, { label: "Account %", format: (v) => `${Math.round(v)}%` }]} />,
          },
        ]}
      />
    </>
  );
}

export function LeadersView({ d, points, medians }: { d: ReturnType<typeof leadersData>; points: Point[]; medians: { inclusion: number; green: number } }) {
  const shown = GROUPS.filter((g) => g !== "Insufficient data" && g !== "Not scored (high-income)");
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {shown.map((g, i) => (
          <a key={g} href="#groups" className="lift enter rounded-md border border-line bg-surface p-4" style={st(i)}>
            <span className="flex items-center gap-2 text-xs font-medium" style={{ color: GROUP_STYLE[g].color }}>
              <span className="h-2 w-2 rounded-full" style={{ background: GROUP_STYLE[g].color }} aria-hidden />{g}
            </span>
            <span className="mt-1 block text-2xl font-semibold"><CountUp value={d.members[g].length} /></span>
          </a>
        ))}
      </div>
      <Tabs
        tabs={[
          {
            id: "groups", label: "The four groups",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                {[...shown, "Not scored (high-income)" as Group, "Insufficient data" as Group].map((g, gi) => (
                  <section key={g} id={`group-${g.toLowerCase().replace(/\s+/g, "-")}`} className="enter scroll-mt-24 rounded-md border border-line p-4" style={st(gi)}>
                    <h3 className="flex items-center gap-2 font-semibold"><span className="h-2.5 w-2.5 rounded-full" style={{ background: GROUP_STYLE[g].color }} aria-hidden />{g} <span className="text-sm font-normal text-muted">({d.members[g].length})</span></h3>
                    <p className="mt-1 text-[13px] text-muted">{GROUP_STYLE[g].blurb}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {d.members[g].map((c) => (
                        <li key={c.code}>
                          <Link href={`/explore/${c.code}`} className="press inline-flex h-8 items-center gap-1.5 rounded-full bg-canvas px-3 text-[13px] hover:bg-line">
                            {c.name}{c.score !== null && <span className="tnum text-muted">{c.score.toFixed(0)}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ),
          },
          {
            id: "map", label: "Map of groups",
            content: (
              <>
                <GroupScatter points={points} medians={medians} />
                <div className="mt-4"><GroupLegend /></div>
              </>
            ),
          },
          {
            id: "by-region", label: "By region",
            content: (
              <ul className="flex flex-col gap-4">
                {d.byRegion.map((r, i) => {
                  const total = r.counts.reduce((a, b) => a + b, 0) || 1;
                  return (
                    <li key={r.region} className="enter" style={st(i)}>
                      <div className="flex justify-between text-sm"><span className="font-medium">{r.region}</span><span className="text-muted">{total} countries</span></div>
                      <div className="mt-1.5 flex h-4 overflow-hidden rounded-full bg-canvas">
                        {r.counts.map((n, gi) => n > 0 && (
                          <span key={GROUPS[gi]} title={`${GROUPS[gi]}: ${n}`} className="grow-x h-full" style={{ width: `${(n / total) * 100}%`, background: GROUP_STYLE[GROUPS[gi]].color, ...st(i) }} />
                        ))}
                      </div>
                    </li>
                  );
                })}
                <li className="pt-2"><GroupLegend /></li>
              </ul>
            ),
          },
        ]}
      />
    </>
  );
}

export type { Row };
