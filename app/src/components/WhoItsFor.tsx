import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import fintech from "../../public/photos/who-fintech.jpg";
import policy from "../../public/photos/who-policy.jpg";

// Unsplash photos (Unsplash License). Credits shown on each photo.
const AUDIENCES = [
  {
    title: "Fintech product and lending teams",
    line: "Who you're missing, and where to grow.",
    cta: "Check a profile",
    href: "/check",
    img: fintech,
    alt: "A customer paying by card at a market stall selling oranges, on a mobile payment terminal",
    credit: "Yoco Photography",
  },
  {
    title: "Policymakers and regulators",
    line: "Where inclusion and green finance lag.",
    cta: "Explore countries",
    href: "/explore",
    img: policy,
    alt: "A team meeting around a long conference table with laptops",
    credit: "Christina @ wocintechchat.com M",
  },
];

export function WhoItsFor() {
  return (
    <section className="rounded-lg border border-line bg-surface p-5 sm:p-6" aria-labelledby="who-heading">
      <h2 id="who-heading" className="text-base font-semibold">Who it&apos;s for</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {AUDIENCES.map((a) => (
          <li key={a.title}>
            <Link href={a.href} className="group block overflow-hidden rounded-md border border-line transition-shadow duration-300 hover:shadow-[0_10px_28px_-14px_rgb(17_20_18/0.25)]">
              <div className="relative aspect-[16/10] overflow-hidden bg-line">
                <Image
                  src={a.img}
                  alt={a.alt}
                  fill
                  sizes="(min-width: 1024px) 260px, (min-width: 640px) 45vw, 90vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="absolute bottom-2 left-2 right-2 w-fit rounded-md bg-black/45 px-2 py-0.5 text-[11px] leading-snug text-white backdrop-blur-sm">
                  Photo: {a.credit} / Unsplash
                </span>
              </div>
              <div className="p-4">
                <p className="font-medium leading-snug">{a.title}</p>
                <p className="mt-1 text-[14px] text-muted">{a.line}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-ink">
                  {a.cta} <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
