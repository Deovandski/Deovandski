/**
 * Checks the links between tabs in the built site (#475). Runs in npm's postbuild, before the translations, on the
 * English tab pages (dist/<tab>/index.html). Stops the build when:
 *   - a see-also line (.see-also) doesn't follow the standard: exactly one link, to a tab, whose text is that tab's
 *     name and whose line starts with that tab's icon (TabSeeAlso does all of this; a hand-written box usually doesn't),
 *     or that comes after a banner section (a RibbonBanner: Game Developer's "Actual Games", Author's "#HusbandOutWorld")
 *     or a numbered list (an <ol>: Life Architect's hacks; #489), or a video, chart, counter, card or parchment (#518);
 *   - a link inside a tab points to another tab, or to something inside one, that doesn't exist (a typo, a renamed tab
 *     whose old link has no alias, a removed heading);
 *   - two tabs point at each other but their lines don't both say so (`pair`, the ⇄), or a line says `pair` and the
 *     other tab's line back has gone missing (#491);
 *   - an old cross-link style (class="cross-link", "foodie-see-also") is back.
 * The rules are in CLAUDE.md, "Links between tabs". `node scripts/check-tab-links.mjs` runs it on its own.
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
for (const m of facetsSrc.matchAll(/^ {2}\{ id: '([a-z]+)', icon: '([^']+)', label: '([^']+)'/gm)) tabs.set(m[1], { icon: m[2], label: m[3] });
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
  if (panel.querySelector('.cross-link, .foodie-see-also')) problems.push(`${tab}: an old cross-link style is back (use TabSeeAlso).`);

  for (const box of panel.querySelectorAll('.see-also')) {
    lines += 1;
    const links = box.querySelectorAll('a');
    const text = box.textContent.replace(/\s+/g, ' ').trim();
    const where = `${tab}: see-also "${text.slice(0, 60)}…"`;
    if (links.length !== 1) { problems.push(`${where} has ${links.length} links; it needs exactly one.`); continue; }
    const href = (links[0].getAttribute('href') ?? '').replace(/^.*#/, '');
    // The tab it points to: data-to (TabSeeAlso), else the link itself; a spot inside a tab (#pets-peeta) must exist.
    const target = box.getAttribute('data-to') ?? href;
    const t = tabs.get(target);
    if (!t) { problems.push(`${where} points to "#${target}", which isn't a tab.`); continue; }
    if (href !== target && (!href.startsWith(`${target}-`) || !resolves(href))) problems.push(`${where} opens #${href}, which isn't in ${target}.`);
    if (box.getAttribute('data-from') !== tab) problems.push(`${where} isn't a TabSeeAlso from this tab (src/lib/tabLinks.ts).`);
    if (links[0].textContent.trim() !== t.label) problems.push(`${where}: the link should read "${t.label}", the tab's name.`);
    if (!text.startsWith(t.icon)) problems.push(`${where}: it should start with ${t.icon}, ${t.label}'s icon.`);
    if (target === tab) problems.push(`${where} points to its own tab.`);
    seeAlso.push({ from: tab, to: target, pair: box.hasAttribute('data-pair') });
    // Never after a banner section or a numbered list (#489): the line belongs with the tab's opening text.
    // Document order by position in the panel's element list (linkedom's compareDocumentPosition is unreliable here).
    const order = [...panel.querySelectorAll('*')];
    const at = order.indexOf(box);
    // ▶ Play's box and the Links box sit above everything and don't count.
    const before = (sel) =>
      [...panel.querySelectorAll(sel)].some((b) => !b.closest('.see-also, .gimmick-play, [data-links-panel]') && order.indexOf(b) < at);
    if (before('.ribbon-banner')) problems.push(`${where} comes after a banner section; move it up, right after the tab's opening text.`);
    if (before('ol')) problems.push(`${where} comes after a numbered list (like Life Architect's hacks); move it up, above the list.`);
    // Nor after a video, chart, counter, card or parchment (#518): those come after the lines, never before. Death's
    // clock is the one exception (its lines sit under it, above the story).
    const media = '.yt, iframe, figure.chart, .split-flap, .icon-meter, .parchment, .foodie-status, .mentour-card, .led-matrix';
    if (before(media)) problems.push(`${where} comes after a video, chart, counter or card; move it up, right after the tab's opening text.`);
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
  if (n !== 1) problems.push(`${l.from} → ${l.to} is in src/lib/tabLinks.ts but shows ${n} times on the ${l.from} tab; place <TabSeeAlso from="${l.from}" to="${l.to}" /> once.`);
}
for (const o of seeAlso) if (!listed.some((l) => l.from === o.from && l.to === o.to)) problems.push(`${o.from} → ${o.to} shows on the tab but isn't in src/lib/tabLinks.ts.`);
// Pairs (#491): ⇄ shows exactly when the other tab has a line back (TabSeeAlso works it out from the list).
for (const l of seeAlso) {
  const back = seeAlso.some((o) => o.from === l.to && o.to === l.from);
  if (back !== l.pair) problems.push(`${l.from} → ${l.to}: ⇄ is ${l.pair ? 'on' : 'off'}, but ${l.to} ${back ? 'has' : 'has no'} line back.`);
}

if (problems.length) {
  console.error(`check-tab-links: ${problems.length} problem(s) with the links between tabs (CLAUDE.md, "Links between tabs"):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`check-tab-links: ${lines} see-also lines (${seeAlso.filter((l) => l.pair).length / 2} pairs), every link between tabs leads somewhere.`);
