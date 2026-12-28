// Converted from the <helmet> blocks in design/project (12 Oct 2026); maintained by hand since.
export const DC_TITLE = "Sam Electronics · Every part. Every model. Every grade.";
/** Scripts the components expect on window, in load order (served from public/). */
export const DC_SCRIPTS: string[] = [
  "se-perf.js",
  "se-catalog.js",
  "se-shots.js",
  "se-models-extra.js",
  "se-model-new.js",
  "se-data.js",
  "image-slot.js",
  "se-parts-lib.js",
  "se-globe-data.js",
  "se-td-reel.js",
  "se-ipad-ad.js"
];
/** Font stylesheets. */
// R6 Part A: one font stylesheet (there were four: three near-identical copies plus 13 brand-wordmark fonts that the
// SVG logos no longer need). IBM Plex Sans Arabic is self-hosted (src/styles/arabic.css).
export const DC_FONT_CSS: string[] = [
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
];
