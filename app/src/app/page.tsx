import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2, UserRoundSearch, Users, Landmark, Leaf, Building2, Smartphone } from "lucide-react";
import { ButtonLink, Card, GroupBadge, IconTile, StatCard } from "@/components/ui";
import { HEADLINES, RANKED } from "@/lib/countries";
import { fmt } from "@/lib/groups";
import { WarmUp } from "@/components/WarmUp";
import { CountUp } from "@/components/CountUp";

// Computed in scripts/build-data.mjs from Sharon's country_master.csv (Global Findex 2025 country data).
const HEADLINE_CARDS = [
  {
    icon: Users, tone: "danger" as const, label: "Adults without an account", value: <CountUp value={HEADLINES.unbanked_adults / 1e9} decimals={2} suffix=" billion" duration={1400} />,
    note: `${HEADLINES.unbanked_share_pct}% of adults across ${HEADLINES.economies} economies · Global Findex 2025`,
  },
  {
    icon: Landmark, tone: "warn" as const, label: "Gender gap in account ownership", value: <CountUp value={HEADLINES.gender_gap_pts} decimals={1} suffix=" pts" duration={1200} />,
    note: "Men minus women, weighted by adult population · Global Findex 2025",
  },
  {
    icon: Leaf, tone: "brand" as const, label: "Countries that lead on both", value: <><CountUp value={HEADLINES.leaders} duration={1200} /><span className="text-xl font-medium text-muted"> of {HEADLINES.scored}</span></>,
    note: "Above the median on inclusion and green finance · Readiness Index",
  },
];

export default function Home() {
  const top = RANKED.filter((c) => c.readiness_score !== null).slice(0, 5);
  return (
    <>
      <WarmUp />
      <section className="relative overflow-hidden rounded-lg bg-brand text-white">
        <div className="dots pointer-events-none absolute inset-0" aria-hidden />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden />
        <div className="relative grid gap-8 px-6 py-8 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
          <div>
            <p className="enter inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium text-white/90">
              <span className="relative flex h-2 w-2" aria-hidden>
                <span className="ping absolute inline-flex h-full w-full rounded-full bg-white/70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              For fintech teams and policymakers
            </p>
            <h1 className="enter mt-4 max-w-3xl text-[30px] font-semibold leading-[1.12] tracking-tight sm:text-[42px]" style={{ "--i": 1 } as React.CSSProperties}>
              See who is left out of formal finance, why, and where inclusive green finance can grow.
            </h1>
            <p className="enter mt-4 max-w-2xl text-[16px] leading-relaxed text-white/85" style={{ "--i": 2 } as React.CSSProperties}>
              Gradient Score predicts whether a type of person has an account, explains the reasons in plain English, and ranks
              countries on how ready they are for finance that is both inclusive and sustainable.
            </p>
            <div className="enter mt-7 flex flex-col gap-3 sm:flex-row" style={{ "--i": 3 } as React.CSSProperties}>
              <Link href="/check" className="press group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-brand-ink shadow-sm hover:bg-brand-soft">
                Check a profile <UserRoundSearch size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href="/explore" className="press group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[15px] font-semibold text-white hover:bg-white/10">
                Explore countries <Globe2 size={18} className="transition-transform duration-300 group-hover:rotate-12" aria-hidden />
              </Link>
            </div>
          </div>

          {/* Live product preview: real model output for the demo profile (27, female, rural Nigeria, no phone). */}
          <Link href="/check" aria-label="Try the example profile" className="enter group hidden rounded-lg bg-white p-5 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] transition-transform duration-300 hover:-translate-y-1 lg:block" style={{ "--i": 4 } as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-muted">Woman, 27, rural Nigeria</span>
              <span className="pop rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger" style={{ "--i": 6 } as React.CSSProperties}>Low</span>
            </div>
            <p className="mt-3 text-[40px] font-semibold leading-none tracking-tight"><CountUp value={9} suffix="%" duration={1200} /></p>
            <p className="mt-1 text-[13px] text-muted">likely to have a formal account</p>
            <div className="mt-4 rounded-md bg-canvas p-3">
              <p className="flex items-center gap-1.5 text-[13px] font-medium"><Smartphone size={14} className="text-brand" aria-hidden /> If she owned a phone</p>
              <div className="relative mt-2 h-2 rounded-full bg-line">
                <div className="absolute inset-y-0 left-0 rounded-full bg-line-strong" style={{ width: "9%" }} />
                <div className="grow-x absolute inset-y-0 rounded-r-full bg-brand" style={{ left: "9%", width: "22%", "--i": 6 } as React.CSSProperties} />
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-brand-ink"><ArrowUpRight size={13} aria-hidden /> 9% → 31%</p>
            </div>
            <p className="mt-3 flex items-center gap-1 text-[13px] font-medium text-brand-ink">
              Try it yourself <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </p>
          </Link>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {HEADLINE_CARDS.map((h, i) => <StatCard key={h.label} {...h} index={i + 2} />)}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="enter" style={{ "--i": 5 } as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Most ready countries</h2>
            <Link href="/explore" className="inline-flex h-10 items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
              See all <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ol className="mt-3 divide-y divide-line">
            {top.map((c, i) => (
              <li key={c.country_code}>
                <Link href={`/explore/${c.country_code}`} className="group -mx-2 flex items-center gap-3 rounded-md px-2 py-3 transition-colors hover:bg-canvas hover:text-brand-ink">
                  <span className="tnum w-5 text-sm text-muted">{i + 1}</span>
                  <span className="flex-1 font-medium">{c.country_name}</span>
                  <span className="hidden sm:inline"><GroupBadge group={c.group} size="sm" /></span>
                  <span className="tnum w-12 text-right font-semibold">{fmt.score(c.readiness_score)}</span>
                  <ArrowRight size={15} className="-ml-1 text-muted opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="enter" style={{ "--i": 6 } as React.CSSProperties}>
          <h2 className="text-base font-semibold">Who it&apos;s for</h2>
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex gap-3">
              <IconTile icon={Building2} />
              <div>
                <p className="font-medium">Fintech product and lending teams</p>
                <p className="mt-0.5 text-[15px] text-muted">See which groups are excluded, why, and which markets to prioritise.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <IconTile icon={Landmark} tone="info" />
              <div>
                <p className="font-medium">Policymakers and regulators</p>
                <p className="mt-0.5 text-[15px] text-muted">See where inclusion is weak, where green finance lags, and what drives both.</p>
              </div>
            </div>
          </div>
          <div className="mt-6 border-t border-line pt-5">
            <ButtonLink href="/about" variant="secondary" icon={ArrowRight}>How it works</ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}
