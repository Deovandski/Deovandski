// Performance budget: what each built page costs a visitor before they touch anything, checked against
// perf-budget.json after `npm run build`. The deploy runs it and writes the table into the run's summary; a page over
// budget warns there (it never blocks a deploy), and `node scripts/perf-budget.mjs` exits 1 so a Claude session or a
// reviewer sees it before opening a pull request (see .claude/skills/perf-review/).
//
// Per page (English; the translated copies follow their English page):
//   html     the page itself, gzipped (what GitHub Pages sends)
//   css      render-blocking stylesheets in <head>, gzipped
//   js       every script the page runs at load (module scripts and what they import, not import() on demand), gzipped
//   eager    <img> without loading="lazy" (each one downloads at load, even inside a hidden tab)
//
//   node scripts/perf-budget.mjs              table + exit 1 when a page is over budget
//   node scripts/perf-budget.mjs --markdown   the same table as Markdown (the deploy's summary)
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
const budget = JSON.parse(fs.readFileSync('perf-budget.json', 'utf8'));
const md = process.argv.includes('--markdown');
const gz = (buf) => gzipSync(buf, { level: 6 }).length;
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const file = (href) => path.join(DIST, decodeURI(href.split(/[?#]/)[0]).replace(/^\/+/, ''));

const langs = new Set(JSON.parse(fs.readFileSync('content/i18n/config.json', 'utf8')).languages);
const pages = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (dir === DIST && (langs.has(e.name) || e.name === '_astro' || e.name === 'fonts')) continue;
      walk(p);
    } else if (e.name === 'index.html') pages.push(path.relative(DIST, p).split(path.sep).join('/'));
  }
};
walk(DIST);

function measure(page) {
  const html = fs.readFileSync(path.join(DIST, page), 'utf8');
  const head = html.slice(0, html.indexOf('</head>') + 1 || undefined);
  let css = 0;
  for (const m of head.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) if (fs.existsSync(file(m[1]))) css += gz(fs.readFileSync(file(m[1])));
  for (const m of head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) css += gz(Buffer.from(m[1]));
  // Scripts: each <script src> plus everything it statically imports; inline scripts too.
  const seen = new Set();
  const stack = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => file(m[1]));
  while (stack.length) {
    const f = path.normalize(stack.pop());
    if (seen.has(f) || !fs.existsSync(f)) continue;
    seen.add(f);
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:\bfrom|\bimport)\s*["'](\.{1,2}\/[^"']+)["']/g)) stack.push(path.join(path.dirname(f), m[1]));
  }
  let js = [...seen].reduce((n, f) => n + gz(fs.readFileSync(f)), 0);
  for (const m of html.matchAll(/<script\b(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)) js += gz(Buffer.from(m[1]));
  // An <img> with a real src (not data-src, not a data: URL) and no lazy loading downloads at load.
  const eager = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\bloading="lazy"/.test(m[0]) && /(?<![-\w])src="(?!data:)/.test(m[0])).length;
  return { html: gz(Buffer.from(html)), css, js, eager };
}

const rows = [];
let over = 0;
for (const page of pages.sort()) {
  // Each home page tab's own page (/gamer/, #406) shares one budget, "tab", unless it has its own line in "pages".
  const isTab = /\bdata-facet-page="/.test(fs.readFileSync(path.join(DIST, page), 'utf8'));
  const limit = { ...budget.default, ...(isTab ? budget.tab : {}), ...(budget.pages[page] ?? {}) };
  const got = measure(page);
  const bad = Object.keys(got).filter((k) => limit[k] != null && got[k] > (k === 'eager' ? limit[k] : limit[k] * 1024));
  if (bad.length) over++;
  rows.push({ page, got, limit, bad });
}

const cell = (r, k) => {
  const v = k === 'eager' ? String(r.got[k]) : kb(r.got[k]);
  const lim = k === 'eager' ? String(r.limit[k]) : `${r.limit[k]} KB`;
  return r.bad.includes(k) ? `**${v}** (budget ${lim})` : v;
};
if (md) {
  console.log(`### Performance budget${over ? `: ${over} page${over === 1 ? '' : 's'} over` : ': all pages within budget'}\n`);
  console.log('| Page | HTML (gzip) | Blocking CSS (gzip) | JS at load (gzip) | Eager images |');
  console.log('| --- | --- | --- | --- | --- |');
  for (const r of rows) console.log(`| ${r.bad.length ? '⚠️ ' : ''}\`/${r.page.replace(/index\.html$/, '')}\` | ${cell(r, 'html')} | ${cell(r, 'css')} | ${cell(r, 'js')} | ${cell(r, 'eager')} |`);
  console.log('\nBudgets live in `perf-budget.json`; see .claude/rules/performance.md.');
} else {
  for (const r of rows)
    console.log(
      `${r.bad.length ? 'OVER ' : 'ok   '} /${r.page.replace(/index\.html$/, '').padEnd(14)} html ${kb(r.got.html).padStart(7)}  css ${kb(r.got.css).padStart(6)}  js ${kb(r.got.js).padStart(7)}  eager ${String(r.got.eager).padStart(3)}${r.bad.length ? `   over: ${r.bad.join(', ')}` : ''}`,
    );
  console.log(over ? `perf-budget: ${over} page(s) over budget (perf-budget.json)` : 'perf-budget: every page within budget');
}
process.exit(over ? 1 : 0);
