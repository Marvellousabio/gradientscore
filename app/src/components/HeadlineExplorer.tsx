"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Users, Landmark, Leaf, ArrowRight, X } from "lucide-react";
import type { Group } from "@/lib/contract";
import { GROUP_STYLE } from "@/lib/groups";
import { CountUp } from "./CountUp";
import { GroupScatter, type Point } from "./GroupScatter";

export type BarRow = { code?: string; label: string; value: number; note?: string };

export type HeadlineData = {
  unbanked: { total: number; sharePct: number | null; economies: number; topCountries: BarRow[]; byRegion: BarRow[] };
  gender: { weighted: number; byRegion: BarRow[]; widest: BarRow[] };
  leaders: { leaders: number; scored: number; groups: { group: Group; count: number }[]; points: Point[]; medians: { inclusion: number; green: number } };
};

type Key = "unbanked" | "gender" | "leaders";

const people = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : `${Math.round(n / 1e3)}K`);
const st = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Bars({ rows, format, color }: { rows: BarRow[]; format: (v: number) => string; color: string }) {
  const max = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  return (
    <ol className="flex flex-col gap-2.5">
      {rows.map((r, i) => {
        const inner = (
          <>
            <span className="tnum w-5 shrink-0 text-xs text-muted">{i + 1}</span>
            <span className="w-36 shrink-0 truncate text-sm sm:w-44">{r.label}</span>
            <span className="relative h-6 flex-1 overflow-hidden rounded-sm bg-canvas">
              <span className="grow-x absolute inset-y-0 left-0 rounded-sm" style={{ width: `${(Math.max(0, r.value) / max) * 100}%`, background: color, ...st(i) }} />
            </span>
            <span className="tnum w-16 shrink-0 text-right text-sm font-semibold">{format(r.value)}</span>
          </>
        );
        return (
          <li key={r.label} className="enter" style={st(i)}>
            {r.code ? (
              <Link href={`/explore/${r.code}`} className="group -mx-2 flex items-center gap-3 rounded-md px-2 py-0.5 transition-colors hover:bg-canvas">
                {inner}
              </Link>
            ) : (
              <div className="flex items-center gap-3 py-0.5">{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Panel({ k, d, onClose }: { k: Key; d: HeadlineData; onClose: () => void }) {
  const head = (title: string, sub: string) => (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-0.5 text-[13px] text-muted">{sub}</p>
      </div>
      <button type="button" onClick={onClose} aria-label="Close" className="press grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-canvas">
        <X size={18} aria-hidden />
      </button>
    </div>
  );

  if (k === "unbanked") {
    const u = d.unbanked;
    return (
      <>
        {head(`Where the ${(u.total / 1e9).toFixed(2)} billion are`, "Adults without a bank or mobile money account · Global Findex 2025. Click a country to open it.")}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="mb-3 text-sm font-semibold">10 countries with the most excluded adults</p>
            <Bars rows={u.topCountries} format={people} color="var(--color-danger)" />
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold">By region</p>
            <Bars rows={u.byRegion} format={people} color="color-mix(in srgb, var(--color-danger) 55%, white)" />
            <p className="mt-4 rounded-md bg-danger-soft px-3 py-2.5 text-[13px] leading-relaxed text-danger">
              The top 10 countries hold{" "}
              <span className="font-semibold">{Math.round((u.topCountries.reduce((s, r) => s + r.value, 0) / u.total) * 100)}%</span> of all excluded adults in the{" "}
              {u.economies} economies, so a few markets matter most.
            </p>
          </div>
        </div>
      </>
    );
  }

  if (k === "gender") {
    const g = d.gender;
    return (
      <>
        {head("The gender gap, region by region", "Percentage points more men than women with an account · weighted by adult population · Global Findex 2025.")}
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold">By region</p>
            <Bars rows={g.byRegion} format={(v) => `${v.toFixed(1)} pts`} color="var(--color-warn)" />
          </div>
          <div>
            <p className="mb-3 text-sm font-semibold">Widest gaps</p>
            <Bars rows={g.widest} format={(v) => `${Math.round(v)} pts`} color="color-mix(in srgb, var(--color-warn) 60%, white)" />
          </div>
        </div>
      </>
    );
  }

  const l = d.leaders;
  return (
    <>
      {head("Inclusive and green: who leads", "Groups split at the median inclusion and median green finance score · Readiness Index.")}
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ul className="flex flex-col gap-2">
          {l.groups.map((x, i) => (
            <li key={x.group} className="enter flex items-center gap-3 rounded-md border border-line p-3" style={st(i)}>
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: GROUP_STYLE[x.group].color }} aria-hidden />
              <span className="flex-1 text-sm font-medium">{x.group}</span>
              <span className="tnum text-lg font-semibold"><CountUp value={x.count} /></span>
            </li>
          ))}
          <Link href="/explore" className="press mt-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-sm font-medium text-white hover:bg-ink-2">
            Open the explorer <ArrowRight size={15} aria-hidden />
          </Link>
        </ul>
        <GroupScatter points={l.points} medians={l.medians} />
      </div>
    </>
  );
}

export function HeadlineExplorer({ data }: { data: HeadlineData }) {
  const [open, setOpen] = useState<Key | null>(null);
  const toggle = (k: Key) => setOpen((o) => (o === k ? null : k));

  const cards: { k: Key; icon: typeof Users; tone: string; label: string; value: React.ReactNode; note: string; cta: string }[] = [
    {
      k: "unbanked", icon: Users, tone: "bg-danger-soft text-danger", label: "Adults without an account",
      value: <CountUp value={data.unbanked.total / 1e9} decimals={2} suffix=" billion" duration={1400} />,
      note: `${data.unbanked.sharePct}% of adults across ${data.unbanked.economies} economies · Global Findex 2025`, cta: "See where they are",
    },
    {
      k: "gender", icon: Landmark, tone: "bg-warn-soft text-warn", label: "Gender gap in account ownership",
      value: <CountUp value={data.gender.weighted} decimals={1} suffix=" pts" duration={1200} />,
      note: "Men minus women, weighted by adult population · Global Findex 2025", cta: "See it by region",
    },
    {
      k: "leaders", icon: Leaf, tone: "bg-brand-soft text-brand", label: "Countries that lead on both",
      value: <><CountUp value={data.leaders.leaders} duration={1200} /><span className="text-xl font-medium text-muted"> of {data.leaders.scored}</span></>,
      note: "Above the median on inclusion and green finance · Readiness Index", cta: "See the four groups",
    },
  ];

  return (
    <div className="mt-6">
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c, i) => {
          const on = open === c.k;
          const Icon = c.icon;
          return (
            <button
              key={c.k}
              type="button"
              onClick={() => toggle(c.k)}
              aria-expanded={on}
              aria-controls="headline-panel"
              className={`lift press enter group flex flex-col gap-3 rounded-lg border bg-surface p-5 text-left sm:p-6 ${on ? "border-brand ring-2 ring-brand/20" : "border-line"}`}
              style={st(i + 2)}
            >
              <span className="flex items-center gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${c.tone}`}><Icon size={18} strokeWidth={1.75} aria-hidden /></span>
                <span className="text-sm font-medium text-ink-2">{c.label}</span>
              </span>
              <span className="tnum text-[32px] font-semibold leading-none tracking-tight">{c.value}</span>
              <span className="text-[13px] leading-snug text-muted">{c.note}</span>
              <span className={`mt-auto inline-flex items-center gap-1 text-[13px] font-semibold ${on ? "text-brand-ink" : "text-ink-2 group-hover:text-brand-ink"}`}>
                {on ? "Hide" : c.cta}
                <ChevronDown size={15} className={`transition-transform duration-300 ${on ? "rotate-180" : ""}`} aria-hidden />
              </span>
            </button>
          );
        })}
      </div>

      {open && (
        <section id="headline-panel" key={open} className="enter mt-4 rounded-lg border border-line bg-surface p-5 sm:p-6" aria-live="polite">
          <Panel k={open} d={data} onClose={() => setOpen(null)} />
        </section>
      )}
    </div>
  );
}
