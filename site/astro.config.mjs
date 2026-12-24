import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  site: "https://shadowpaint-sp.github.io",
  base: "/Holperfrei",
  build: {
    format: "directory",
  },
});
