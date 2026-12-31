/**
 * Checks the links between tabs in the built site (#475, #548). Runs in npm's postbuild, before the translations, on the
 * English tab pages (dist/<tab>/index.html). Stops the build when:
 *   - an entry in a tab's ⇄ Facets box (TabFacets: `.links__entry` in the box with data-links-kind="facets") doesn't
 *     follow the standard: exactly one link, in its divider, to a tab (or a spot in it that exists), reading that tab's
 *     name and starting with its icon;
 *   - a link inside a tab points to another tab, or to something inside one, that doesn't exist (a typo, a renamed tab
 *     whose old link has no alias, a removed heading);
 *   - two tabs point at each other but their entries don't both say so (`pair`, the ⇄), or one says `pair` and the
 *     other tab's line back has gone missing (#491);
 *   - a line in src/lib/tabLinks.ts has no line back: every link goes both ways, so Facet Charts shows each tab on
 *     both sides (Deo, #560);
 *   - an old cross-link style (class="cross-link", "foodie-see-also", a see-also line in the text) is back.
 * The rules are in .claude/rules/tabs.md, "Links between tabs". `node scripts/check-tab-links.mjs` runs it on its own.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');
const facetsSrc = fs.readFileSync(path.join(ROOT, 'src/lib/facets.ts'), 'utf8');
const homeSrc = fs.readFileSync(path.join(ROOT, 'src/components/HomeFacets.astro'), 'utf8');

// The tabs (id, icon, label) and every sub-tab's link, read from the facet tree.
const tabs = new Map();
for (const m of facetsSrc.matchAll(/^ {2}\{\s+id: '([a-z]+)',\s+icon: '([^']+)',\s+label: '([^']+)'/gm)) tabs.set(m[1], { icon: m[2], label: m[3] });
const subHashes = new Set([...facetsSrc.matchAll(/hash: '#([a-z-]+)'/g)].map((m) => m[1]));
// Old links that still work: the `renamed` map in HomeFacets.astro.
const renamedBlock = homeSrc.match(/const renamed[^=]*=\s*\{([^}]*)\}/)?.[1] ?? '';
const aliases = new Set([...renamedBlock.matchAll(/'#([a-z-]+)'\s*:/g)].map((m) => m[1]));

const problems = [];
const idsOf = new Map();
const pageIds = (tab) => {
  if (!idsOf.has(tab)) {
    const file = path.join(DIST, tab, 'index.html');
    const ids = new Set();
    if (fs.existsSync(file)) {
      const html = fs.readFileSync(file, 'utf8');
      // What HomeFacets' link handler opens inside a tab: a heading or element (id), a switch option
      // (data-switch-hash="#biomarkers-exercise") or a pet (data-pet="peeta", opened by #pets-peeta).
      for (const m of html.matchAll(/\sid="([^"]+)"/g)) ids.add(m[1]);
      for (const m of html.matchAll(/data-switch-hash="#([^"]+)"/g)) ids.add(m[1]);
      for (const m of html.matchAll(/data-pet="([^"]+)"/g)) ids.add(`${tab}-${m[1]}`);
    }
    idsOf.set(tab, ids);
  }
  return idsOf.get(tab);
};
// "#gamer", "#concert-wishlist", "#biomarkers-exercise", "#aviation-play": does it lead somewhere?
const resolves = (hash) => {
  if (tabs.has(hash) || subHashes.has(hash) || aliases.has(hash)) return true;
  const tab = [...tabs.keys()].find((id) => hash.startsWith(`${id}-`));
  if (!tab) return null; // not a tab link at all (a heading on the same page, a gimmick)
  return hash === `${tab}-play` || hash === `${tab}-links` || pageIds(tab).has(hash);
};

let lines = 0;
const seeAlso = []; // { from, to, pair } for the pair check (#491)
for (const tab of tabs.keys()) {
  const file = path.join(DIST, tab, 'index.html');
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const { document } = parseHTML(html);
  const panel = document.querySelector(`#panel-${tab}`);
  if (!panel) continue;
  if (panel.querySelector('.cross-link, .foodie-see-also, .see-also')) problems.push(`${tab}: an old cross-link style is back (links to other tabs go in the ⇄ Facets box, TabFacets, #548).`);

  for (const box of panel.querySelectorAll('[data-links-kind="facets"] .links__entry')) {
    lines += 1;
    const heading = box.querySelector('.links__divider');
    const links = heading ? heading.querySelectorAll('a') : [];
    const text = (heading?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const where = `${tab}: ⇄ Facets entry "${text.slice(0, 60)}"`;
    if (links.length !== 1) { problems.push(`${where} has ${links.length} links in its divider; it needs exactly one.`); continue; }
    if (box.querySelectorAll('a').length !== 1 && box.querySelector('.links__text a')) problems.push(`${where}: its words have a link of their own; only the divider links.`);
    const href = (links[0].getAttribute('href') ?? '').replace(/^.*#/, '');
    const target = box.getAttribute('data-to') ?? href;
    const t = tabs.get(target);
    if (!t) { problems.push(`${where} points to "#${target}", which isn't a tab.`); continue; }
    if (href !== target && (!href.startsWith(`${target}-`) || !resolves(href))) problems.push(`${where} opens #${href}, which isn't in ${target}.`);
    if (box.getAttribute('data-from') !== tab) problems.push(`${where} isn't from this tab (src/lib/tabLinks.ts).`);
    if (links[0].textContent.trim() !== t.label) problems.push(`${where}: the link should read "${t.label}", the tab's name.`);
    if (!text.startsWith(t.icon)) problems.push(`${where}: it should start with ${t.icon}, ${t.label}'s icon.`);
    if (target === tab) problems.push(`${where} points to its own tab.`);
    seeAlso.push({ from: tab, to: target, pair: !!heading.querySelector('.links__pair') });
  }

  for (const a of panel.querySelectorAll('a[href*="#"]')) {
    const href = a.getAttribute('href') ?? '';
    if (/^https?:/.test(href) && !/deovandski\.com/.test(href)) continue;
    const hash = href.replace(/^.*#/, '');
    const ok = resolves(hash);
    if (ok === false || (ok === null && tabs.has(hash.split('-')[0]))) problems.push(`${tab}: the link "${a.textContent.trim().slice(0, 40)}" goes to #${hash}, which doesn't exist.`);
  }
}

// The list (#499): every line in src/lib/tabLinks.ts shows exactly once, in its own tab, and nothing else does.
const listed = [...fs.readFileSync(path.join(ROOT, 'src/lib/tabLinks.ts'), 'utf8').matchAll(/\{\s*from: ['"]([a-z]+)['"],\s*to: ['"]([a-z]+)['"]/g)].map((m) => ({ from: m[1], to: m[2] }));
for (const l of listed) {
  const n = seeAlso.filter((o) => o.from === l.from && o.to === l.to).length;
  if (n !== 1) problems.push(`${l.from} → ${l.to} is in src/lib/tabLinks.ts but shows ${n} times in the ${l.from} tab's ⇄ Facets box; it needs <TabFacets from="${l.from}" /> once.`);
}
for (const o of seeAlso) if (!listed.some((l) => l.from === o.from && l.to === o.to)) problems.push(`${o.from} → ${o.to} shows on the tab but isn't in src/lib/tabLinks.ts.`);
// Two-way (Deo, #560): every link has its line back, so every pair shows ⇄ and Facet Charts shows each tab on both sides.
for (const l of listed) {
  if (!listed.some((o) => o.from === l.to && o.to === l.from)) problems.push(`${l.from} → ${l.to} has no line back: add ${l.to} → ${l.from} to src/lib/tabLinks.ts (every link goes both ways).`);
}
// Pairs (#491): ⇄ shows exactly when the other tab has a line back (TabFacets works it out from the list).
for (const l of seeAlso) {
  const back = seeAlso.some((o) => o.from === l.to && o.to === l.from);
  if (back !== l.pair) problems.push(`${l.from} → ${l.to}: ⇄ is ${l.pair ? 'on' : 'off'}, but ${l.to} ${back ? 'has' : 'has no'} line back.`);
}

if (problems.length) {
  console.error(`check-tab-links: ${problems.length} problem(s) with the links between tabs (.claude/rules/tabs.md, "Links between tabs"):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`check-tab-links: ${lines} ⇄ Facets entries (${seeAlso.filter((l) => l.pair).length / 2} pairs), every link between tabs leads somewhere.`);
