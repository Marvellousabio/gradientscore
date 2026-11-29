import Image from "next/image";
import pos from "../../public/photos/market-pos-trader.jpg";
import veg from "../../public/photos/vegetable-market.jpg";
import women from "../../public/photos/market-women.jpg";

// Unsplash photos (Unsplash License). Credits shown on each photo.
const PHOTOS = [
  { src: pos, alt: "A woman selling tomatoes and peppers at a market stall beside a POS and data booth", credit: "Tunde Buremo" },
  { src: women, alt: "Women carrying goods on their heads through a busy market", credit: "Eva Blue" },
  { src: veg, alt: "A crowded open-air vegetable market with traders and buyers", credit: "Sehajpal Singh" },
];

/** "The people behind the numbers": swipeable on phones, three across on larger screens. */
export function PeopleStrip() {
  return (
    <section data-reveal className="mt-6" aria-labelledby="people-heading">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id="people-heading" className="text-base font-semibold">The people behind the numbers</h2>
          <p className="mt-0.5 text-[13px] text-muted">Traders and shoppers a fintech could reach next.</p>
        </div>
      </div>
      <ul className="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
        {PHOTOS.map((p, i) => (
          <li key={p.credit} className="relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-lg bg-line sm:aspect-[4/3] sm:w-auto">
            <Image
              src={p.src}
              alt={p.alt}
              fill
              sizes="(min-width: 1024px) 340px, (min-width: 640px) 33vw, 78vw"
              placeholder="blur"
              priority={i === 0}
              className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
            />
            <span className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm">
              Photo: {p.credit} / Unsplash
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
