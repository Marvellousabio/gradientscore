import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import genderPhoto from "../../../../public/photos/gender-gap.jpg";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GenderView, LeadersView, UnbankedView } from "@/components/InsightViews";
import type { Point } from "@/components/GroupScatter";
import { COUNTRIES, MEDIANS } from "@/lib/countries";
import { TOPICS, TOPIC_META, genderData, leadersData, unbankedData, type Topic } from "@/lib/insightPages";

// Three fixed pages, all pre-built.
export const instant = false;

export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  return { title: TOPIC_META[topic as Topic]?.title ?? "Insight not found" };
}

export default async function InsightPage({ params }: PageProps<"/insights/[topic]">) {
  const { topic } = await params;
  if (!TOPICS.includes(topic as Topic)) notFound();
  const t = topic as Topic;
  const meta = TOPIC_META[t];
  const next = TOPICS[(TOPICS.indexOf(t) + 1) % TOPICS.length];

  const points: Point[] = COUNTRIES.flatMap((x) =>
    x.inclusion_pillar === null || x.green_pillar === null
      ? []
      : [{ code: x.country_code, name: x.country_name, x: x.inclusion_pillar, y: x.green_pillar, group: x.group, score: x.readiness_score }],
  );

  return (
    <>
      <Link href="/insights" className="mb-4 inline-flex h-10 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} aria-hidden /> All insights
      </Link>
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">{meta.kicker}</p>
      <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">{meta.title}</h1>
      <p className="mb-6 mt-1.5 max-w-2xl text-[15px] leading-relaxed text-muted">{meta.summary}</p>

      {t === "gender-gap" && (
        <figure className="relative mb-6 aspect-[16/9] overflow-hidden rounded-lg bg-line sm:aspect-[21/8]">
          <Image
            src={genderPhoto}
            alt="A young woman smiling while holding a mobile phone"
            fill
            priority
            sizes="(min-width: 1024px) 1100px, 100vw"
            placeholder="blur"
            className="object-cover object-[50%_30%]"
          />
          <figcaption className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm">
            Photo: Hassan Kibwana / Unsplash
          </figcaption>
        </figure>
      )}

      <section className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        {t === "unbanked" && <UnbankedView d={unbankedData()} />}
        {t === "gender-gap" && <GenderView d={genderData()} />}
        {t === "leaders" && <LeadersView d={leadersData()} points={points} medians={MEDIANS} />}
      </section>

      <Link href={`/insights/${next}`} className="lift group mt-6 flex items-center justify-between rounded-lg border border-line bg-surface p-5">
        <span>
          <span className="block text-xs text-muted">Next insight</span>
          <span className="font-semibold">{TOPIC_META[next].title}</span>
        </span>
        <ArrowRight size={18} className="text-muted transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
      </Link>
    </>
  );
}
