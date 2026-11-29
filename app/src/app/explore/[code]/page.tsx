import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Landmark, Smartphone, Users, Scale, UserRoundSearch, Sparkles, Target } from "lucide-react";
import { insightFor } from "@/lib/insights";
import { More } from "@/components/More";
import { Flag } from "@/components/Flag";
import { ButtonLink, Card, GroupBadge, StatCard } from "@/components/ui";
import { PillarBars } from "@/components/PillarBars";
import { GroupScatter, type Point } from "@/components/GroupScatter";
import { COUNTRIES, MEDIANS, SCORED_COUNT, getCountry, rankOf, regionAverage } from "@/lib/countries";
import { GROUP_STYLE, fmt } from "@/lib/groups";

// All countries are pre-built, so waiting on params is near-instant. Opt out of the dev-only
// "instant navigation" check rather than wrapping the whole page in Suspense.
export const instant = false;

export function generateStaticParams() {
  return COUNTRIES.map((c) => ({ code: c.country_code }));
}

export async function generateMetadata({ params }: PageProps<"/explore/[code]">): Promise<Metadata> {
  const { code } = await params;
  return { title: getCountry(code)?.country_name ?? "Country not found" };
}

export default async function CountryPage({ params }: PageProps<"/explore/[code]">) {
  const { code } = await params;
  const c = getCountry(code);
  if (!c) notFound();
  const rank = rankOf(c.country_code);
  const insight = insightFor(c);

  const points: Point[] = COUNTRIES.flatMap((x) =>
    x.inclusion_pillar === null || x.green_pillar === null
      ? []
      : [{ code: x.country_code, name: x.country_name, x: x.inclusion_pillar, y: x.green_pillar, group: x.group, score: x.readiness_score }],
  );

  return (
    <>
      <Link href="/explore" className="mb-4 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} aria-hidden /> All countries
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">{c.region} · {c.income_group}</p>
          <h1 className="mt-1 flex items-center gap-3 text-[30px] font-semibold leading-tight tracking-tight"><Flag code={c.country_code} size={36} />{c.country_name}</h1>
          <div className="mt-2"><GroupBadge group={c.group} /></div>
        </div>
        <ButtonLink href={`/check?country=${c.country_code}`} icon={UserRoundSearch}>Check a profile here</ButtonLink>
      </div>

      <section className="enter mb-6 overflow-hidden rounded-lg border border-line bg-surface">
        <div className="grid gap-0 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="p-5 sm:p-6">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand"><Sparkles size={14} aria-hidden /> Key insight</p>
            <p className="mt-2 text-[20px] font-semibold leading-snug tracking-tight sm:text-[22px]">{insight.headline}</p>
            {insight.points.length > 0 && (
              <p className="mt-4 flex gap-2.5 text-[15px] leading-relaxed text-ink-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />{insight.points[0]}
              </p>
            )}
            {insight.points.length > 1 && (
              <More>
                <ul className="mt-2 flex flex-col gap-2">
                  {insight.points.slice(1).map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />{pt}
                    </li>
                  ))}
                </ul>
              </More>
            )}
          </div>
          <div className="border-t border-line bg-brand-soft/60 p-5 sm:p-6 md:border-l md:border-t-0">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-ink"><Target size={14} aria-hidden /> Opportunity for fintechs</p>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{insight.opportunity}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <p className="text-sm font-medium text-ink-2">Readiness score</p>
          <p className="tnum mt-2 text-[52px] font-semibold leading-none tracking-tight">
            {fmt.score(c.readiness_score)}
            {c.readiness_score !== null && <span className="text-lg font-medium text-muted"> / 100</span>}
          </p>
          <p className="tnum mt-2 text-sm text-muted">{rank ? `Ranked ${rank} of ${SCORED_COUNT}` : c.group === "Not scored (high-income)" ? "Not scored: high-income country" : "Not ranked: a whole pillar is missing"}</p>
          <p className="mt-5 rounded-md p-3 text-[13px] leading-relaxed" style={{ background: GROUP_STYLE[c.group].soft, color: GROUP_STYLE[c.group].color }}>
            {GROUP_STYLE[c.group].blurb}
          </p>
        </Card>

        <Card>
          <h2 className="mb-5 text-base font-semibold">Pillar scores</h2>
          <PillarBars
            regionName={c.region}
            bars={[
              { label: "Inclusion", value: c.inclusion_pillar, regionAvg: regionAverage(c.region, "inclusion_pillar") },
              { label: "Access infrastructure", value: c.access_pillar, regionAvg: regionAverage(c.region, "access_pillar") },
              { label: "Green finance", value: c.green_pillar, regionAvg: regionAverage(c.region, "green_pillar") },
            ]}
          />
        </Card>
      </div>

      <div data-reveal>
      <h2 className="mb-3 mt-8 text-base font-semibold">Key indicators</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Landmark} label="Adults with an account" value={fmt.pct(c.account_ownership_pct)} note="Bank or mobile money" />
        <StatCard icon={Users} tone="danger" label="Gender gap" value={fmt.pts(c.gender_gap_pts)} note="Men minus women with an account" />
        <StatCard icon={Scale} tone="warn" label="Rich–poor gap" value={fmt.pts(c.rich_poor_gap_pts)} note="Richest 60% minus poorest 40%" />
        <StatCard icon={Smartphone} tone="info" label="Mobile money account" value={fmt.pct(c.mobile_money_pct)} note="Adults with a mobile money account" />
      </div>

      </div>

      <Card data-reveal className="mt-6">
        <h2 className="text-base font-semibold">Where {c.country_name} sits</h2>
        <GroupScatter points={points} medians={MEDIANS} highlight={c.country_code} />
      </Card>

      {c.notes && <p className="mt-4 text-xs text-muted">Data notes: {c.notes}</p>}
    </>
  );
}
