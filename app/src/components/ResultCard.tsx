import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ArrowRight, ShieldCheck, Info } from "lucide-react";
import type { Prediction } from "@/lib/contract";
import { fmt } from "@/lib/groups";
import { Gauge } from "./Gauge";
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

export function ResultCard({ result, hasCountryPage }: { result: Prediction; hasCountryPage: boolean }) {
  const pct = Math.round(result.inclusion_probability * 100);
  return (
    <div className="flex flex-col gap-4" aria-live="polite">
      <Card>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-base font-semibold">Inclusion likelihood</h2>
          <span className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${BAND_STYLE[result.band]}`}>{result.band}</span>
        </div>
        <div className="relative mt-2 flex flex-col items-center">
          <Gauge value={result.inclusion_probability} label={result.band} />
          <p className="tnum -mt-14 text-[44px] font-semibold leading-none tracking-tight">{pct}%</p>
          <p className="mt-2 text-[13px] text-muted">likely to have a formal account</p>
        </div>
        <p className="mt-4 text-center text-[15px] text-ink-2">{BAND_TEXT[result.band]}</p>

        <h3 className="mt-6 text-sm font-semibold">Top reasons</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {result.top_factors.map((f) => {
            const up = f.effect === "raises";
            return (
              <li key={f.factor} className="flex items-center gap-3 rounded-md bg-canvas px-3 py-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${up ? "bg-brand-soft text-brand" : "bg-danger-soft text-danger"}`}>
                  {up ? <ArrowUpRight size={18} aria-hidden /> : <ArrowDownRight size={18} aria-hidden />}
                </span>
                <span className="flex-1 text-[15px] leading-snug">
                  {f.factor} <span className="text-muted">{up ? "raises" : "lowers"} this score</span>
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
              : "Preview result: the trained model is not connected yet."}
          </p>
        )}
      </Card>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-muted">Country readiness</p>
            <p className="mt-0.5 text-base font-semibold">{result.country.name}</p>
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
        This shows patterns for groups of people, not a verdict on one person. Gender, income and location are used to find and close exclusion gaps, never to deny anyone credit.
      </p>
    </div>
  );
}

export function ResultSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Calculating">
      <Card>
        <div className="skeleton h-5 w-40" />
        <div className="mx-auto mt-6 h-32 w-56 rounded-t-full skeleton" />
        <div className="skeleton mx-auto mt-4 h-4 w-64" />
        <div className="mt-6 flex flex-col gap-2">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-12 w-full" />)}
        </div>
      </Card>
      <Card><div className="skeleton h-16 w-full" /></Card>
    </div>
  );
}
