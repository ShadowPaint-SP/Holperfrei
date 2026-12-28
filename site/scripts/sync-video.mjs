import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(here, "..");
const sourceVideo = resolve(siteRoot, "..", "assets", "holperfrei-smoke-video.mp4");
const videoOutDir = resolve(siteRoot, "public", "video");
const targetVideo = resolve(videoOutDir, "holperfrei-smoke-video.mp4");

if (!existsSync(sourceVideo)) {
  throw new Error(`Missing smoke video at ${sourceVideo}`);
}

mkdirSync(videoOutDir, { recursive: true });
copyFileSync(sourceVideo, targetVideo);
console.log("Synced smoke video into site/public/video/holperfrei-smoke-video.mp4");
