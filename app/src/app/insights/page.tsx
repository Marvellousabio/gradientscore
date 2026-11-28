import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users, Landmark, Leaf } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { HEADLINES, OFFICIAL } from "@/lib/countries";
import { TOPIC_META, type Topic } from "@/lib/insightPages";

export const metadata: Metadata = { title: "Insights" };

const CARDS: { topic: Topic; icon: typeof Users; tone: string; stat: string; tabs: string[] }[] = [
  { topic: "unbanked", icon: Users, tone: "bg-danger-soft text-danger", stat: `${(HEADLINES.unbanked_adults / 1e9).toFixed(2)} billion adults`, tabs: ["Top countries", "By region", "By income group", "All countries"] },
  { topic: "gender-gap", icon: Landmark, tone: "bg-warn-soft text-warn", stat: `${OFFICIAL.genderGapPts}-point global gap (${OFFICIAL.nigeriaGenderGapPts} in Nigeria)`, tabs: ["By region", "Widest gaps", "Where women lead", "All countries"] },
  { topic: "leaders", icon: Leaf, tone: "bg-brand-soft text-brand", stat: `${HEADLINES.leaders} of ${HEADLINES.scored} countries lead`, tabs: ["The four groups", "Map of groups", "By region"] },
];

export default function InsightsPage() {
  return (
    <>
      <PageHeader title="Insights" subtitle="The three numbers behind Gradient Score, each with the detail by country, region and income group. All from Global Findex 2025 and the Readiness Index." />
      <div className="grid gap-4 lg:grid-cols-3">
        {CARDS.map((c, i) => {
          const Icon = c.icon;
          const meta = TOPIC_META[c.topic];
          return (
            <Link key={c.topic} href={`/insights/${c.topic}`} className="lift enter group flex flex-col rounded-lg border border-line bg-surface p-6" style={{ "--i": i } as React.CSSProperties}>
              <span className={`grid h-10 w-10 place-items-center rounded-md ${c.tone}`}><Icon size={20} strokeWidth={1.75} aria-hidden /></span>
              <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">{meta.kicker}</span>
              <span className="mt-1 text-xl font-semibold tracking-tight">{meta.title}</span>
              <span className="tnum mt-1 text-[15px] text-ink-2">{c.stat}</span>
              <span className="mt-4 flex flex-wrap gap-1.5">
                {c.tabs.map((t) => <span key={t} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted">{t}</span>)}
              </span>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-ink">
                Open <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
