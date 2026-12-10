#!/usr/bin/env node
// Time Keeper pull (#550): copies the #HusbandOutWorld Time Keeper (the pocket watch, HusbandOutWorld#216) from the lore
// site into public/time-keeper/, so this site serves its own copy: nothing is fetched from another site when a page
// opens, and the installed app has it offline. Run it by hand when the lore site changes the Time Keeper, then commit:
//
//   npm run time-keeper                        # from https://www.husbandoutworld.com
//   node scripts/time-keeper.mjs --from <dir>  # from a HusbandOutWorld build folder instead (its _site/)
//
// What it copies: /js/time-keeper.js, /css/time-keeper.css, /data/time-keeper.json, /data/time-keeper.html and
// /data/time-keeper.<code>.html for each of this site's languages (content/i18n/config.json), and the watch's picture
// (the small copy the HTML shows). The HTML's picture address is pointed at the copy here; its two links (How to read a
// Time Keeper, #HusbandOutWorld) keep pointing at the lore site. Nothing else changes: the copies are never edited by
// hand (a new need is a new option in the lore repo), and pulled.json records where and when they came from.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://www.husbandoutworld.com';
const OUT = 'public/time-keeper';
const args = process.argv.slice(2);
const fromArg = args.indexOf('--from');
const from = fromArg >= 0 ? args[fromArg + 1] : '';
const langs = JSON.parse(fs.readFileSync('content/i18n/config.json', 'utf8')).languages.map((l) => l.code ?? l);

async function get(file, binary = false) {
  if (from) {
    const p = path.join(from, file);
    if (!fs.existsSync(p)) throw new Error(`time-keeper: ${p} isn't there (is ${from} a HusbandOutWorld build?)`);
    return binary ? fs.readFileSync(p) : fs.readFileSync(p, 'utf8');
  }
  const res = await fetch(SITE + '/' + file);
  if (!res.ok) throw new Error(`time-keeper: ${SITE}/${file} answered ${res.status}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
}

fs.mkdirSync(OUT, { recursive: true });
const written = [];
const put = (name, body) => {
  fs.writeFileSync(path.join(OUT, name), body);
  written.push(name);
};

put('time-keeper.js', await get('js/time-keeper.js'));
put('time-keeper.css', await get('css/time-keeper.css'));
const info = JSON.parse(await get('data/time-keeper.json'));
put('time-keeper.json', JSON.stringify(info, null, 1) + '\n');

// The picture the HTML shows (its small copy), named as on the lore site; the HTML points at it here instead.
const pictures = new Set();
const local = (html) =>
  html.replace(new RegExp(`${SITE.replace(/\./g, '\\.')}/media/([\\w.-]+\\.(?:webp|png|jpe?g))`, 'g'), (_, name) => {
    pictures.add(name);
    return `/time-keeper/${name}`;
  });
put('time-keeper.html', local(await get('data/time-keeper.html')));
for (const code of langs) {
  if (code === 'en') continue;
  if (!info.languages?.[code]) {
    console.warn(`time-keeper: the lore site has no ${code} Time Keeper; /${code}/ will show the English one.`);
    continue;
  }
  put(`time-keeper.${code}.html`, local(await get(`data/time-keeper.${code}.html`)));
}
for (const name of pictures) put(name, await get(`media/${name}`, true));

// Remove what an older pull left that this one didn't write (a renamed picture, a language the lore site dropped).
for (const f of fs.readdirSync(OUT)) if (!written.includes(f) && f !== 'pulled.json') fs.rmSync(path.join(OUT, f));
fs.writeFileSync(
  path.join(OUT, 'pulled.json'),
  JSON.stringify({ pulled: new Date().toISOString().slice(0, 10), from: from ? 'a HusbandOutWorld build folder' : SITE, files: written.sort() }, null, 1) + '\n',
);
console.log(`time-keeper: ${written.length} files into ${OUT}/ (${[...pictures].join(', ')})`);
