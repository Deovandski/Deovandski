# Survival guide

The chapters of the Camping tab's survival guide (`/survival/`, #344): one file each, shown in the order of `n`.
Short and punchy, in Deo's voice, summarized from the U.S. Army survival manual FM 3-05.70 (2002). Facts come from
the manual only; the `source` line says which chapter. Medical text the manual got wrong by today's first-aid
standards is flagged in a `> **Heads up:**` note, never silently "fixed".

Frontmatter:
- `n` order, `id` the anchor (`/survival/#fire`), `title`, `tagline` (one line under the title)
- `scene` the pixel scene (`src/components/reusable/pixel-deo/survival.ts`) and `alt` its description
- `source` where the facts come from

English first; translations come one language per PR.
