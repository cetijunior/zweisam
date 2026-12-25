import type { MetadataRoute } from "next";
import { readSiteData } from "@/lib/data/store";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await readSiteData();
  return {
    name: `${settings.studioName} — ${settings.location}`,
    short_name: settings.studioName,
    description: settings.taglineEn,
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee7",
    theme_color: "#f3eee7",
    icons: [{ src: "/icon.png", sizes: "any", type: "image/png" }],
  };
}
