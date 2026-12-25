import { Link } from "@/i18n/navigation";
import { ScrollWords } from "@/components/motion/primitives";
import { softHyphens } from "@/lib/services";

const CORNERS = [
  "left-3 top-3 border-l border-t",
  "right-3 top-3 border-r border-t",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
];

/** The corner marks of a viewfinder. */
export function Viewfinder() {
  return CORNERS.map((c) => <span key={c} aria-hidden className={`absolute h-6 w-6 border-current ${c}`} />);
}

/**
 * Occasions without photos yet, shown as what they are: empty frames waiting for
 * their first picture. A frame disappears from here once a shoot lists the service.
 */
export function FirstFrames({
  title,
  body,
  cta,
  items,
  more,
}: {
  title: string;
  body: string;
  cta: string;
  items: { href: string; name: string }[];
  /** Set where only some of the frames are shown. */
  more?: string;
}) {
  if (!items.length) return null;
  // Two wide frames when that is what completes the rows of four (and of two).
  const wide = items.length % 4 === 2 ? [0, items.length - 1] : [];
  return (
    <section className="on-ink bg-espresso text-bone">
      <div className="flex flex-col gap-4 px-5 pb-6 pt-12 md:flex-row md:items-end md:justify-between md:px-8 md:pb-8 md:pt-20">
        <ScrollWords text={title} className="display text-[clamp(3.2rem,8vw,8.5rem)] text-[#dfcfbd]" />
        <p className="max-w-xs text-lg leading-snug md:pb-4">{body}</p>
      </div>
      <ul className="grid grid-cols-2 gap-px border-y border-[#dfcfbd]/20 bg-[#dfcfbd]/20 md:grid-cols-4">
        {items.map((s, i) => (
          <li key={s.href} className={`bg-espresso ${wide.includes(i) ? "col-span-2" : ""}`}>
            <Link
              href={s.href}
              className="first-frame group relative flex h-28 flex-col items-center justify-center overflow-hidden px-5 text-center transition-colors duration-300 hover:text-espresso focus-visible:text-espresso focus-visible:outline-offset-[-4px] md:h-56"
            >
              <span className="absolute inset-0 text-[#dfcfbd] transition-colors duration-300 group-hover:text-espresso group-focus-visible:text-espresso">
                <Viewfinder />
              </span>
              <span className={`display relative ${wide.includes(i) ? "text-[1.75rem] md:text-[2.6rem]" : "text-[1.2rem] md:text-[1.7rem]"}`}>{softHyphens(s.name)}</span>
              <span className="relative mt-2 hidden text-sm md:block md:opacity-0 md:transition-opacity md:duration-300 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                {cta}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {more ? (
        <p className="px-5 py-5 text-center md:py-7">
          <Link href="/services" className="link-line inline-block py-2">{more}</Link>
        </p>
      ) : null}
    </section>
  );
}
