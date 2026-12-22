/**
 * Sheet colours for client stories, sampled from the photos themselves, plus
 * the two supporting photos shown beside the cover. Shoots added in the
 * dashboard get the neutral fallback.
 */
type Tone = { bg: string; fg: string; focus?: string; photos?: string[] };

const TONES: Record<string, Tone> = {
  "proj-1": {
    bg: "#c9dfe3",
    fg: "#161613",
    focus: "75% 50%",
    photos: ["/work/gender-reveal-picnic/13.jpg", "/work/gender-reveal-picnic/14.jpg"],
  },
  "proj-2": {
    bg: "#d8a73c",
    fg: "#161613",
    photos: ["/work/autumn-family/04.jpg", "/work/autumn-family/16.jpg"],
  },
  "proj-4": { bg: "#22382b", fg: "#efeae4" },
  "proj-5": { bg: "#14171f", fg: "#efeae4" },
};

export function storyTone(projectId: string): Tone {
  return TONES[projectId] ?? { bg: "var(--paper-elevated)", fg: "var(--ink)" };
}
