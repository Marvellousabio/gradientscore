import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Landmark, Smartphone, Users, Scale, UserRoundSearch } from "lucide-react";
import { ButtonLink, Card, GroupBadge, MockNotice, StatCard } from "@/components/ui";
import { PillarBars } from "@/components/PillarBars";
import { GroupScatter, type Point } from "@/components/GroupScatter";
import { COUNTRIES, DATA_IS_MOCK, MEDIANS, SCORED_COUNT, getCountry, rankOf, regionAverage } from "@/lib/countries";
import { GROUP_STYLE, fmt } from "@/lib/groups";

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
          <h1 className="mt-1 text-[30px] font-semibold leading-tight tracking-tight">{c.country_name}</h1>
          <div className="mt-2"><GroupBadge group={c.group} /></div>
        </div>
        <ButtonLink href={`/check?country=${c.country_code}`} icon={UserRoundSearch}>Check a profile here</ButtonLink>
      </div>
      {DATA_IS_MOCK && <MockNotice>Preview: placeholder numbers, not real results.</MockNotice>}

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <p className="text-sm font-medium text-ink-2">Readiness score</p>
          <p className="tnum mt-2 text-[52px] font-semibold leading-none tracking-tight">
            {fmt.score(c.readiness_score)}
            {c.readiness_score !== null && <span className="text-lg font-medium text-muted"> / 100</span>}
          </p>
          <p className="tnum mt-2 text-sm text-muted">{rank ? `Ranked ${rank} of ${SCORED_COUNT}` : "Not ranked: a whole pillar is missing"}</p>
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

      <h2 className="mb-3 mt-8 text-base font-semibold">Key indicators</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Landmark} label="Adults with an account" value={fmt.pct(c.account_ownership_pct)} note="Bank or mobile money" />
        <StatCard icon={Users} tone="danger" label="Gender gap" value={fmt.pts(c.gender_gap_pts)} note="Men minus women with an account" />
        <StatCard icon={Scale} tone="warn" label="Rich–poor gap" value={fmt.pts(c.rich_poor_gap_pts)} note="Richest 60% minus poorest 40%" />
        <StatCard icon={Smartphone} tone="info" label="Mobile money account" value={fmt.pct(c.mobile_money_pct)} note="Adults with a mobile money account" />
      </div>

      <Card className="mt-6">
        <h2 className="text-base font-semibold">Where {c.country_name} sits</h2>
        <GroupScatter points={points} medians={MEDIANS} highlight={c.country_code} />
      </Card>

      {c.notes && <p className="mt-4 text-xs text-muted">Data notes: {c.notes}</p>}
    </>
  );
}
