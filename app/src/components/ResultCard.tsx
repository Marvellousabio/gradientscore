"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ArrowRight, ShieldCheck, Info, Lightbulb, Globe2, Loader2, Check } from "lucide-react";
import type { Prediction } from "@/lib/contract";
import { fmt } from "@/lib/groups";
import { Gauge } from "./Gauge";
import { CountUp } from "./CountUp";
import { Flag } from "./Flag";
import { Card, GroupBadge } from "./ui";

const BAND_STYLE = {
  Low: "bg-danger-soft text-danger",
  Medium: "bg-warn-soft text-warn",
  High: "bg-brand-soft text-brand-ink",
};

const BAND_TEXT = {
  Low: "People with this profile are unlikely to have an account.",
  Medium: "People with this profile are about as likely to have an account as not.",
  High: "People with this profile are likely to have an account.",
};

// `strength` is the size of the SHAP value in log-odds (from the model). Rough bands:
function strengthLabel(s: number) {
  if (s >= 0.5) return "Strong";
  if (s >= 0.2) return "Moderate";
  return "Slight";
}

const pctOf = (p: number) => Math.round(p * 100);
const stagger = (i: number) => ({ "--i": i }) as React.CSSProperties;

function WhatHelps({ result }: { result: Prediction }) {
  const levers = (result.levers ?? []).slice(0, 3);
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Lightbulb size={18} className="text-brand" aria-hidden />
        <h2 className="text-base font-semibold">What would help most</h2>
      </div>
      <p className="mt-1 text-[13px] text-muted">One change at a time.</p>
      {levers.length === 0 ? (
        <p className="mt-4 rounded-md bg-canvas px-3 py-3 text-[15px] text-ink-2">
          Phone, internet, work and education are already in place.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {levers.map((l, i) => {
            const before = pctOf(result.inclusion_probability);
            const after = pctOf(l.probability);
            return (
              <li key={l.key} className="enter" style={stagger(i + 1)}>
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0 text-[15px] leading-snug">
                    {i === 0 && <span className="pop mr-1.5 inline-block rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-ink" style={stagger(3)}>Biggest gain</span>}
                    If they {l.label.charAt(0).toLowerCase() + l.label.slice(1)}
                  </span>
                  <span className="tnum shrink-0 text-sm text-muted">
                    {before}% → <span className="font-semibold text-ink">{after}%</span>
                  </span>
                </div>
                <div className="relative mt-1.5 h-2 rounded-full bg-canvas" aria-hidden>
                  <div className="absolute inset-y-0 left-0 rounded-full bg-line-strong transition-[width] duration-700 ease-out" style={{ width: `${before}%` }} />
                  <div className="grow-x absolute inset-y-0 rounded-r-full bg-brand transition-[left,width] duration-700 ease-out" style={{ left: `${before}%`, width: `${Math.max(1, after - before)}%`, ...stagger(i + 3) }} />
                </div>
                <p className="mt-1 text-xs font-medium text-brand-ink">+<CountUp value={after - before} /> points</p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Compare({ result, countries, comparing, onCompare }: {
  result: Prediction; countries: { code: string; name: string }[]; comparing: boolean; onCompare: (code: string) => void;
}) {
  const cmp = result.comparison;
  if (!cmp) return null;
  const rows = [
    { name: result.country.name, code: result.country.code, p: result.inclusion_probability, here: true },
    { name: cmp.name, code: cmp.code, p: cmp.probability, here: false },
  ];
  const diff = pctOf(cmp.probability) - pctOf(result.inclusion_probability);
  return (
    <Card>
      <div className="flex items-center gap-2">
        <Globe2 size={18} className="text-brand" aria-hidden />
        <h2 className="text-base font-semibold">Same person, different country</h2>
      </div>
      <label className="mt-3 block">
        <span className="sr-only">Compare with</span>
        <select
          value={cmp.code}
          onChange={(e) => onCompare(e.target.value)}
          disabled={comparing}
          className="h-11 w-full rounded-sm border border-line-strong bg-surface px-3 text-[15px] outline-none focus:border-brand disabled:opacity-60"
        >
          {countries.filter((c) => c.code !== result.country.code).map((c) => (
            <option key={c.code} value={c.code}>Compare with {c.name}</option>
          ))}
        </select>
      </label>
      <div className={`mt-4 flex flex-col gap-3 transition-opacity ${comparing ? "opacity-50" : ""}`} aria-busy={comparing}>
        {rows.map((r, i) => (
          <div key={r.here ? "here" : cmp.code}>
            <div className="flex justify-between text-sm">
              <span className={`inline-flex items-center gap-2 ${r.here ? "font-semibold" : ""}`}><Flag code={r.code} size={18} />{r.name}</span>
              <span className="font-semibold"><CountUp value={pctOf(r.p)} suffix="%" /></span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-canvas">
              <div className={`grow-x h-2.5 rounded-full ${r.here ? "bg-ink" : "bg-brand"}`} style={{ width: `${Math.max(2, pctOf(r.p))}%`, ...stagger(i) }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
        {comparing && <Loader2 size={14} className="animate-spin" aria-hidden />}
        {Math.abs(diff) < 2
          ? `About the same chance in ${cmp.name}.`
          : `${diff > 0 ? "+" : "−"}${Math.abs(diff)} points in ${cmp.name}. Where someone lives matters more than any single personal trait.`}
      </p>
    </Card>
  );
}

export function ResultCard({ result, hasCountryPage, countries, comparing, onCompare }: {
  result: Prediction; hasCountryPage: boolean; countries: { code: string; name: string }[];
  comparing: boolean; onCompare: (code: string) => void;
}) {
  const pct = Math.round(result.inclusion_probability * 100);
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <Card className="enter">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold">Inclusion likelihood</h2>
          <span key={result.band} className={`pop rounded-full px-2.5 py-1 text-[13px] font-semibold ${BAND_STYLE[result.band]}`} style={stagger(6)}>{result.band}</span>
        </div>
        <div className="relative mt-2 flex flex-col items-center">
          <Gauge value={result.inclusion_probability} label={result.band} />
          <p className="-mt-14 text-[44px] font-semibold leading-none tracking-tight"><CountUp value={pct} suffix="%" duration={1100} /></p>
          <p className="mt-2 text-[13px] text-muted">likely to have a formal account</p>
        </div>
        <p className="mt-4 text-center text-[15px] text-ink-2">{BAND_TEXT[result.band]}</p>

        <h3 className="mt-6 text-sm font-semibold">Top reasons</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {result.top_factors.map((f, i) => {
            const up = f.effect === "raises";
            return (
              <li key={f.factor} className="enter flex items-center gap-3 rounded-md bg-canvas px-3 py-2.5" style={stagger(i + 4)}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${up ? "bg-brand-soft text-brand" : "bg-danger-soft text-danger"}`}>
                  {up ? <ArrowUpRight size={18} aria-hidden /> : <ArrowDownRight size={18} aria-hidden />}
                </span>
                <span className="flex-1 text-[15px] leading-snug">
                  {f.factor}<span className="sr-only"> {up ? "raises" : "lowers"} the chance</span>
                </span>
                <span className="text-xs font-medium text-muted">{strengthLabel(f.strength)}</span>
              </li>
            );
          })}
        </ul>
        {result.source !== "model" && (
          <p className="mt-4 flex items-center gap-2 text-[13px] text-warn">
            <Info size={15} aria-hidden />
            {result.source === "cached"
              ? "Cached result: the live model was slow, so this comes from our precomputed table."
              : "Estimated result: the live model was unavailable."}
          </p>
        )}
      </Card>

      <div className="enter" style={stagger(3)}><WhatHelps result={result} /></div>
      <div className="enter" style={stagger(5)}><Compare result={result} countries={countries} comparing={comparing} onCompare={onCompare} /></div>

      <Card className="enter" style={stagger(7)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">Country readiness</p>
            <p className="mt-0.5 flex items-center gap-2 text-base font-semibold"><Flag code={result.country.code} />{result.country.name}</p>
          </div>
          <p className="tnum text-right">
            <span className="text-[28px] font-semibold leading-none tracking-tight">{fmt.score(result.country.readiness_score)}</span>
            {result.country.readiness_score !== null && <span className="text-sm text-muted"> / 100</span>}
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <GroupBadge group={result.country.group} />
          {hasCountryPage && (
            <Link href={`/explore/${result.country.code}`} className="inline-flex h-11 items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
              See country <ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </Card>

      <p className="flex gap-2 px-1 text-[13px] leading-relaxed text-muted">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden />
        A pattern for similar people, not a verdict on one person. Never use it to decide credit.
      </p>
    </div>
  );
}

const STEPS = ["Reading the profile", "Running the inclusion model", "Explaining the result", "Testing what would help"];

export function ResultSkeleton() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 900);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <Card>
        <ol className="flex flex-col gap-2.5" aria-live="polite">
          {STEPS.map((label, i) => (
            <li key={label} className={`flex items-center gap-2.5 text-sm transition-colors duration-300 ${i <= step ? "text-ink" : "text-muted/60"}`}>
              <span className={`grid h-5 w-5 place-items-center rounded-full transition-colors duration-300 ${i < step ? "bg-brand text-white" : i === step ? "bg-brand-soft text-brand" : "bg-canvas"}`}>
                {i < step ? <Check size={12} strokeWidth={3} aria-hidden /> : i === step ? <Loader2 size={12} className="animate-spin" aria-hidden /> : null}
              </span>
              {i === step ? <span key={label} className="swap-in font-medium">{label}…</span> : label}
            </li>
          ))}
        </ol>
        <div className="mx-auto mt-6 h-28 w-52 rounded-t-full skeleton" />
        <div className="mt-6 flex flex-col gap-2">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-12 w-full" />)}
        </div>
      </Card>
      <Card><div className="skeleton h-24 w-full" /></Card>
    </div>
  );
}
