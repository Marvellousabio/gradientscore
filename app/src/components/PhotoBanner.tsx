import Image, { type StaticImageData } from "next/image";

/** Wide photo with an on-image credit. Unsplash photos (Unsplash License). */
export function PhotoBanner({
  src,
  alt,
  credit,
  focus = "50% 40%",
  className = "",
  priority = false,
}: {
  src: StaticImageData;
  alt: string;
  credit: string;
  focus?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <figure className={`relative aspect-[16/9] overflow-hidden rounded-lg bg-line sm:aspect-[21/8] ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(min-width: 1024px) 1100px, 100vw"
        placeholder="blur"
        className="object-cover"
        style={{ objectPosition: focus }}
      />
      <figcaption className="absolute bottom-2 left-2 rounded-full bg-black/45 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm">
        Photo: {credit} / Unsplash
      </figcaption>
    </figure>
  );
}
