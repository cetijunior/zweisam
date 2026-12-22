/**
 * The name set like on the business card: first word in the serif, the rest
 * below it in the widely spaced sans. Scales with the surrounding font size.
 */
export function Lockup({ name, className }: { name: string; className?: string }) {
  const [first, ...rest] = name.toLowerCase().split(" ");
  return (
    <span aria-hidden className={`inline-flex flex-col items-center leading-none ${className ?? ""}`}>
      <span className="-mr-[0.1em] font-[family-name:var(--font-heading)] tracking-[0.1em]">{first}</span>
      {rest.length ? <span className="-mr-[0.42em] mt-[0.16em] text-[0.34em] tracking-[0.42em]">{rest.join(" ")}</span> : null}
    </span>
  );
}
