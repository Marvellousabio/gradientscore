import Link from "next/link";
import { ArrowRight, Globe2, UserRoundSearch, Users, Landmark, Leaf, Building2 } from "lucide-react";
import { ButtonLink, Card, GroupBadge, IconTile, StatCard } from "@/components/ui";
import { HEADLINES, RANKED } from "@/lib/countries";
import { fmt } from "@/lib/groups";
import { WarmUp } from "@/components/WarmUp";

// Computed in scripts/build-data.mjs from Sharon's country_master.csv (Global Findex 2025 country data).
const billions = (n: number) => `${(n / 1e9).toFixed(2)} billion`;
const HEADLINE_CARDS = [
  {
    icon: Users, tone: "danger" as const, label: "Adults without an account", value: billions(HEADLINES.unbanked_adults),
    note: `${HEADLINES.unbanked_share_pct}% of adults across ${HEADLINES.economies} economies · Global Findex 2025`,
  },
  {
    icon: Landmark, tone: "warn" as const, label: "Gender gap in account ownership", value: `${HEADLINES.gender_gap_pts} pts`,
    note: "Men minus women, weighted by adult population · Global Findex 2025",
  },
  {
    icon: Leaf, tone: "brand" as const, label: "Countries that lead on both", value: `${HEADLINES.leaders} of ${HEADLINES.scored}`,
    note: "Above the median on inclusion and green finance · Readiness Index",
  },
];

export default function Home() {
  const top = RANKED.filter((c) => c.readiness_score !== null).slice(0, 5);
  return (
    <>
      <WarmUp />
      <section className="rounded-lg bg-brand px-6 py-8 text-white sm:px-10 sm:py-12">
        <p className="text-sm font-medium text-white/80">For fintech teams and policymakers</p>
        <h1 className="mt-2 max-w-3xl text-[30px] font-semibold leading-[1.15] tracking-tight sm:text-[40px]">
          See who is left out of formal finance, why, and where inclusive green finance can grow.
        </h1>
        <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/85">
          Gradient Score predicts whether a type of person has an account, explains the reasons in plain English, and ranks
          countries on how ready they are for finance that is both inclusive and sustainable.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/check" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-brand-ink hover:bg-brand-soft">
            Check a profile <UserRoundSearch size={18} aria-hidden />
          </Link>
          <Link href="/explore" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[15px] font-semibold text-white hover:bg-white/10">
            Explore countries <Globe2 size={18} aria-hidden />
          </Link>
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {HEADLINE_CARDS.map((h) => <StatCard key={h.label} {...h} />)}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Most ready countries</h2>
            <Link href="/explore" className="inline-flex h-10 items-center gap-1 text-sm font-medium text-brand-ink hover:underline">
              See all <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <ol className="mt-3 divide-y divide-line">
            {top.map((c, i) => (
              <li key={c.country_code}>
                <Link href={`/explore/${c.country_code}`} className="flex items-center gap-3 py-3 hover:text-brand-ink">
                  <span className="tnum w-5 text-sm text-muted">{i + 1}</span>
                  <span className="flex-1 font-medium">{c.country_name}</span>
                  <span className="hidden sm:inline"><GroupBadge group={c.group} size="sm" /></span>
                  <span className="tnum w-12 text-right font-semibold">{fmt.score(c.readiness_score)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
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
