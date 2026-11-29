import type { Metadata } from "next";
import Link from "next/link";
import Image, { type StaticImageData } from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { MiniScatter } from "@/components/MiniScatter";
import { HEADLINES, OFFICIAL } from "@/lib/countries";
import { TOPIC_META, type Topic } from "@/lib/insightPages";
import marketWomen from "../../../public/photos/market-women.jpg";
import genderPhoto from "../../../public/photos/gender-gap.jpg";

export const metadata: Metadata = { title: "Insights" };

type Media = { kind: "photo"; src: StaticImageData; alt: string; credit: string; focus: string } | { kind: "chart" };

const CARDS: { topic: Topic; stat: string; tabs: string[]; media: Media }[] = [
  {
    topic: "unbanked",
    stat: `${(HEADLINES.unbanked_adults / 1e9).toFixed(2)} billion adults`,
    tabs: ["Top countries", "By region", "By income group", "All countries"],
    media: { kind: "photo", src: marketWomen, alt: "Women carrying goods on their heads through a busy market", credit: "Eva Blue", focus: "50% 30%" },
  },
  {
    topic: "gender-gap",
    stat: `${OFFICIAL.genderGapPts}-point global gap (${OFFICIAL.nigeriaGenderGapPts} in Nigeria)`,
    tabs: ["By region", "Widest gaps", "Where women lead", "All countries"],
    media: { kind: "photo", src: genderPhoto, alt: "A young woman smiling while holding a mobile phone", credit: "Hassan Kibwana", focus: "60% 30%" },
  },
  {
    topic: "leaders",
    stat: `${HEADLINES.leaders} of ${HEADLINES.scored} countries lead`,
    tabs: ["The four groups", "Map of groups", "By region"],
    media: { kind: "chart" },
  },
];

export default function InsightsPage() {
  return (
    <>
      <PageHeader title="Insights" subtitle="The three numbers behind Gradient Score, in detail." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((c, i) => {
          const meta = TOPIC_META[c.topic];
          return (
            <Link
              key={c.topic}
              href={`/insights/${c.topic}`}
              className="lift enter group flex flex-col overflow-hidden rounded-lg border border-line bg-surface"
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-line">
                {c.media.kind === "photo" ? (
                  <>
                    <Image
                      src={c.media.src}
                      alt={c.media.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      style={{ objectPosition: c.media.focus }}
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm">
                      Photo: {c.media.credit} / Unsplash
                    </span>
                  </>
                ) : (
                  <MiniScatter className="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{meta.kicker}</span>
                <span className="mt-1 text-xl font-semibold tracking-tight">{meta.title}</span>
                <span className="tnum mt-1 text-[15px] text-ink-2">{c.stat}</span>
                <span className="mt-4 flex flex-wrap gap-1.5">
                  {c.tabs.map((t) => <span key={t} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-muted">{t}</span>)}
                </span>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand-ink">
                  Open <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
