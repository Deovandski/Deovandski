/**
 * Keeps the site's opening text the same size everywhere (Deo, 2026-12-21: "put up a rule to prevent that from happening
 * again"). Runs in npm's prebuild, on the source (every <style> block in the .astro files under src/), so it needs no build. Stops the
 * build when a CSS rule sets a font-size on:
 *   - a tab's intro or story text (a class ending in "intro" or "story", like `.intro`, `.parchment__intro`, `.story`):
 *     it reads at body size, so it sets no font-size, or `var(--step-0)`;
 *   - a page's lede, the line under a page's h1 (a class ending in "lede", like `.lede`, `.specs__lede`):
 *     always `var(--step-1)`.
 * Only the rule's subject counts, so `.story :global(h2)` (a heading inside a story) is left alone. A deliberate
 * exception gets the comment `/* text-size: ok *\/` inside its rule, with the reason next to it.
 * The rules are in .claude/rules/site-parts.md, "Text sizes". `node scripts/check-text-sizes.mjs` runs it on its own.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OK = /\/\*\s*text-size:\s*ok\b/;

function* astroFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* astroFiles(p);
    else if (e.name.endsWith('.astro')) yield p;
  }
}

// The class on the selector's subject (its last compound), if any.
const subjectClass = (sel) => {
  const last = sel.trim().split(/\s+|>|\+|~/).filter(Boolean).pop() ?? '';
  const classes = [...last.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
  return classes.pop();
};

const problems = [];
for (const file of astroFiles(path.join(root, 'src'))) {
  const text = fs.readFileSync(file, 'utf8');
  for (const style of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const css = style[1];
    const offset = style.index + style[0].indexOf(css);
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const body = rule[2];
      const fs_ = body.match(/font-size:\s*([^;]+)/);
      if (!fs_ || OK.test(body)) continue;
      const value = fs_[1].trim();
      const selectors = rule[1].replace(/\/\*[\s\S]*?\*\//g, '').split(',');
      for (const sel of selectors) {
        const cls = subjectClass(sel);
        if (!cls) continue;
        let want;
        if (/(^|[-_])lede$/.test(cls)) want = value === 'var(--step-1)' ? null : 'var(--step-1) (a page lede)';
        else if (/(^|[-_])(intro|story)$/.test(cls)) want = value === 'var(--step-0)' ? null : 'no font-size, or var(--step-0) (intro or story text reads at body size)';
        else continue;
        if (!want) continue;
        const line = text.slice(0, offset + rule.index + (rule[1].length - rule[1].trimStart().length)).split('\n').length;
        problems.push(`${path.relative(root, file)}:${line}  ${sel.trim()} { font-size: ${value} } should be ${want}`);
      }
    }
  }
}

if (problems.length) {
  console.error(`Text sizes: ${problems.length} rule(s) break .claude/rules/site-parts.md › Text sizes:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log('Text sizes: every intro, story and lede matches.');
