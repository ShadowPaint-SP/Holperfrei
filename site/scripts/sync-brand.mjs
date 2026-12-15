import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(here, "..");
const brandRoot = resolve(siteRoot, "..", "brand");
const imgOut = resolve(siteRoot, "public", "img");

mkdirSync(imgOut, { recursive: true });

copyFileSync(resolve(brandRoot, "SVG", "wordmark-reverse.svg"), resolve(imgOut, "holperfrei.svg"));
copyFileSync(resolve(brandRoot, "SVG", "wordmark-ink.svg"), resolve(imgOut, "holperfrei-ink.svg"));

for (const asset of [
  "favicon.svg",
  "favicon.ico",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "site.webmanifest",
]) {
  copyFileSync(resolve(brandRoot, "Web", asset), resolve(imgOut, asset));
}

console.log("Synced approved brand assets into site/public/img/");
