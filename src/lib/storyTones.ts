/**
 * Sheet colours for client stories, shades of the business card, light to dark, plus
 * the two supporting photos shown beside the cover. Shoots added in the
 * dashboard get the neutral fallback.
 */
type Tone = { bg: string; fg: string; focus?: string; photos?: string[] };

const TONES: Record<string, Tone> = {
  "proj-1": {
    bg: "#dfcfbd",
    fg: "#2b1f19",
    focus: "75% 50%",
    photos: ["/work/gender-reveal-picnic/13.jpg", "/work/gender-reveal-picnic/14.jpg"],
  },
  "proj-2": {
    bg: "#c9ab84",
    fg: "#2b1f19",
    photos: ["/work/autumn-family/04.jpg", "/work/autumn-family/16.jpg"],
  },
  "proj-4": { bg: "#574135", fg: "#efeae5" },
  "proj-5": { bg: "#2b1f19", fg: "#efeae5" },
};

export function storyTone(projectId: string): Tone {
  return TONES[projectId] ?? { bg: "var(--paper-elevated)", fg: "var(--ink)" };
}
