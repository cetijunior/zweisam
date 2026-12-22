import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Aperture, Drift, LitText } from "@/components/motion/lens";
import { ScrollWords } from "@/components/motion/primitives";

type Photo = { src: string; alt: string };

/** Who is behind the studio: colour on one side, black and white on the other. */
export function Founders({
  headline,
  body,
  cta,
  left,
  right,
}: {
  headline: string;
  body: string;
  cta: string;
  left: Photo;
  right: Photo;
}) {
  return (
    <section className="overflow-hidden px-5 py-10 md:px-0 md:py-16">
      <div className="grid grid-cols-2 items-center gap-3 md:grid-cols-[1fr_1.35fr_1fr] md:gap-10">
        <Drift by={40}>
          <Aperture className="relative aspect-[3/4]">
            <Image src={left.src} alt={left.alt} fill sizes="(max-width:768px) 50vw, 30vw" className="object-cover object-[50%_28%]" />
          </Aperture>
        </Drift>
        <div className="order-last col-span-2 pt-4 md:order-none md:col-span-1 md:pt-0">
          <ScrollWords text={headline} className="display text-[clamp(2.6rem,5vw,5rem)]" />
          <LitText text={body} className="mt-6 text-lg leading-relaxed md:text-xl" />
          <Link href="/about" className="mt-5 inline-block py-3 underline decoration-1 underline-offset-[6px]">
            {cta}
          </Link>
        </div>
        <Drift by={-40}>
          <Aperture className="relative aspect-[3/4]" delay={0.12}>
            <Image src={right.src} alt={right.alt} fill sizes="(max-width:768px) 50vw, 30vw" className="object-cover object-[52%_25%]" />
          </Aperture>
        </Drift>
      </div>
    </section>
  );
}
