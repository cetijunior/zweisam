"use client";

import { motion, useReducedMotion } from "motion/react";

const SKYLINE = [
  // Church, dome, Brandenburg Gate, tower, city blocks, cathedral
  "M222 1083H246V1065H284V1030H290V1010H295L297 981L299 1010H303V1030H309V1058H321V1046H336V1024A28 20 0 0 1 390 1024V1046H405V1083H426V1036L418 1024L428 1010H470L476 1002L474 992L484 990L487 976L490 990L500 992L498 1002L504 1010H552L558 1024L550 1036V1083H565V1066L601 1044L611 1066H617L624 896",
  "M632 896L638 1075H658V1002H690V1058H710V1036H763V1066H790V1040H821V1017A32 34 0 0 1 885 1017V1040H922V1066H947V1019H978V1066H1005V1083H1033",
  "M627 858V764M627 858A19 19 0 1 1 626.9 858",
  "M436 1083V1040H447V1083M456 1083V1040H466V1083M477 1083V1040H497V1083M507 1083V1040H517V1083M527 1083V1040H538V1083",
  "M847 984V970H853V956V970H859V984",
];

/** The skyline from the logo, drawn as one fine line when it comes into view. */
export function Skyline({ className, delay = 0 }: { className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      aria-hidden
      viewBox="218 752 820 334"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      initial={reduce ? false : "hidden"}
      whileInView="drawn"
      viewport={{ once: true }}
    >
      {SKYLINE.map((d) => (
        <motion.path
          key={d}
          d={d}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, drawn: { pathLength: 1, opacity: 1 } }}
          transition={{ pathLength: { duration: 2.8, delay, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.2, delay } }}
        />
      ))}
    </motion.svg>
  );
}
