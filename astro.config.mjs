// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH are filled in by the GitHub Pages workflow, so the
// same code works at deovandski.com (custom domain, base "/") or deovandski.github.io/Deovandski/.
export default defineConfig({
  site: process.env.SITE_URL || 'https://deovandski.com',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
  // Keeps the spaces between words as written. Astro 7's own default drops some, which would also give nearly every
  // paragraph a new hash and lose its translations (scripts/i18n.mjs).
  compressHTML: true,
  // My old blog's own code (content/old-blog/app/) imports Ember; this is the little of it that code needs (#711).
  vite: { resolve: { alias: { ember: fileURLToPath(new URL('./src/scripts/ember2016.ts', import.meta.url)) } } },
});
