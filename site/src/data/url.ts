// GitHub Pages serves the site under a sub-path (`base` in astro.config.mjs).
// Wrap every root-relative link and asset path in the templates with this.
export const url = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, "") + path;
