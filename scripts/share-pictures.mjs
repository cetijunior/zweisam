// Cuts the 1200x630 link previews in public/share from the full photos: `node scripts/share-pictures.mjs`.
// The list is src/lib/share-pictures.json: photo -> height of the crop's centre (0 = top, 1 = bottom).
import { readFileSync, mkdirSync } from "node:fs";
import sharp from "sharp";

const [W, H] = [1200, 630];
const list = JSON.parse(readFileSync("src/lib/share-pictures.json", "utf8"));
mkdirSync("public/share", { recursive: true });
for (const [photo, centre] of Object.entries(list)) {
  const { data, info } = await sharp(`public/work/${photo}.jpg`).rotate().resize(W).toBuffer({ resolveWithObject: true });
  const top = Math.round(Math.min(info.height - H, Math.max(0, info.height * centre - H / 2)));
  await sharp(data).extract({ left: 0, top, width: W, height: H }).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/share/${photo.replace("/", "-")}.jpg`);
}
