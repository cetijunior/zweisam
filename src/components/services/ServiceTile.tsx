import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Unveil } from "@/components/motion/unveil";
import { softHyphens } from "@/lib/services";

/** A service with real photos: the picture, and its name on a slab. */
export function ServiceTile({ href, name, src, alt, delay = 0, first = false, now = false }: { href: string; name: string; src: string; alt: string; delay?: number; first?: boolean; now?: boolean }) {
  return (
    <Unveil now={now} delay={delay} className="relative h-[44svh] md:h-[62svh]">
      <Link href={href} className="group absolute inset-0 block focus-visible:outline-offset-[-6px]">
        <Image src={src} alt={alt} fill priority={first} sizes="(max-width:768px) 130vw, 60vw" className="object-cover object-[50%_35%] transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
        <h2 className="display absolute bottom-0 left-0 max-w-full bg-paper px-4 pb-2.5 pt-3 text-[clamp(1.6rem,2.1vw,2.3rem)] text-ink transition-colors duration-300 group-hover:bg-sand">
          {softHyphens(name)}
        </h2>
      </Link>
    </Unveil>
  );
}
