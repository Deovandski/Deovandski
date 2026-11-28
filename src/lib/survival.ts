// The survival guide's chapters (content/survival/*.md, #344) and its "Help now" shortcuts: one source for the guide
// page (/survival/) and the mini guide in the Camping tab's ▶ Play (SurvivalKit.astro).
import type { MarkdownInstance } from 'astro';

export type Chapter = { n: number; id: string; title: string; tagline: string; scene: string; alt: string; source: string };

const files = import.meta.glob<MarkdownInstance<Chapter>>('/content/survival/[0-9]*.md', { eager: true });
export const chapters = Object.values(files).sort((a, b) => a.frontmatter.n - b.frontmatter.n);

// The chapters you need in a hurry.
export const helpNow = [
  { id: 'signaling', icon: '🆘', label: 'Get found' },
  { id: 'first-aid', icon: '🩹', label: 'Bleeding or hurt' },
  { id: 'water', icon: '💧', label: 'Water' },
  { id: 'cold', icon: '🥶', label: 'Freezing' },
  { id: 'desert', icon: '🥵', label: 'Too hot' },
  { id: 'direction', icon: '🧭', label: 'Lost' },
];

// The one-line warning, shown above the Camping tab's ▶ Play and under the guide's title (Deo, #344).
export const disclaimer = '⚠️ Info only, not professional advice. Don’t fucking sue my arse. Huehuehue.';
