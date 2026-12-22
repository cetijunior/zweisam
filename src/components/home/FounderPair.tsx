import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Unveil } from "@/components/motion/unveil";

type Photo = { src: string; alt: string; focus: string };

/** The two people behind the studio, side by side, with their card laid over the seam. */
export function FounderPair({ headline, cta, photos }: { headline: string; cta: string; photos: Photo[] }) {
  return (
    <section>
      <Link href="/about" className="group relative block overflow-hidden">
        <span className="grid grid-cols-2 gap-1">
          {photos.map((p, i) => (
            <Unveil key={p.src} delay={i * 0.18} className="relative h-[70svh] md:h-[100svh]">
              <Image src={p.src} alt={p.alt} fill sizes="(max-width:768px) 90vw, 60vw" className="object-cover transition-transform duration-[1.8s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" style={{ objectPosition: p.focus }} />
            </Unveil>
          ))}
        </span>
        <span className="absolute bottom-5 left-1/2 flex w-[min(88%,30rem)] -translate-x-1/2 flex-col items-center bg-sand px-6 py-7 text-center text-ink md:bottom-10 md:py-10">
          <h2 className="display max-w-[14ch] text-[clamp(1.9rem,3vw,3rem)]">{headline}</h2>
          <span className="link-line mt-5">{cta}</span>
        </span>
      </Link>
    </section>
  );
}
