// Service worker: lets the installed app (and the site in Chrome) open the Tracker, QR Code, Playground and Survival guide pages
// with no signal.
//
// What it saves on the phone:
//   - the Tracker (#554), QR Code, Playground, Survival guide (#344) and Field kit power-save (#382) pages with everything they load (CSS, scripts, images such as the header
//     logo and the Whack-a-Miku sprite), and the home page
//     with its CSS and scripts only, read from their HTML when the worker installs. A game whose data is a file of its
//     own names it in data-offline-src (#628), and that's saved with the page;
//   - afterwards, any CSS, script or font the site loads (small, and the file names change with
//     every build, so old copies are never served by mistake).
// What it never saves: photos from the galleries or anything from other websites, so it can't fill
// the phone's storage.
//
// Languages (#616): the worker installs the English copies. A translated page then tells it which language it's in
// (`keep-language`, sent by Base.astro), and it saves that language's copies of the same pages (/ja/survival/…), once.
// With no signal, a translated page that was never saved opens its English copy when there is one.
//
// Home page tabs (#406): the home page fetches each tab from its own page (/gamer/) when it opens. Those fetches are
// pages too (network first, saved), so a tab opened once still opens offline; one never opened shows its link.
//
// Pages: every page (the QR Code and Playground ones too) comes from the network first, so a new deploy
// shows on the first visit; if there's no answer within 4 seconds (or no signal), the saved copy is used.
// (The QR Code and Playground pages used to open from the saved copy first, which showed the old version
// after a deploy: #220.)
//
// The Time Keeper (#550): the #HusbandOutWorld pocket watch's files in /time-keeper/ (copied in from the lore site by
// npm run time-keeper, so their names never change) come from the network first, like pages, and are saved once seen,
// picture included, so the watch also works offline and a new pull shows on the next visit.
//
// Saved first: only Astro's own files (_astro/), whose names change whenever they do. A file that keeps its name from build
// to build (the manifest, an icon, a game's data) is network first like a page, or its saved copy would never change (#724).
//
// Change VERSION to throw away everything saved and start over.
// v12: the data files games name in data-offline-src (#628).
// v13: files that keep their name are network first, and when an address has moved the browser follows the move by itself: a
//      page that a worker fetched through a redirect is refused, so the visitor got an error or an old copy (#724).
const VERSION = 'v13';
const CACHE = `deovandski-${VERSION}`;
const SCOPE = new URL(self.registration.scope);
const QR = new URL('qr/', SCOPE).href;
const PLAYGROUND = new URL('playground/', SCOPE).href;
const SURVIVAL = new URL('survival/', SCOPE).href;
const FIELD_KIT = new URL('field-kit/', SCOPE).href; // the Field kit in power save (#382)
const TRACKER = new URL('tracker/', SCOPE).href; // the Inspection check, the installed app's first shortcut (#554)
const OFFLINE = [TRACKER, QR, PLAYGROUND, SURVIVAL, FIELD_KIT]; // pages that must work offline
const PAGES = [SCOPE.href, ...OFFLINE];
const HASHED = new URL('_astro/', SCOPE).href; // Astro's build files: a new name whenever their content changes
// A translated page's address and its English one: /ja/survival/ <-> /survival/. Every language code is two letters
// (content/i18n/config.json); so are two pages of the site's own, /pm/ and /qr/, which aren't languages.
const inLanguage = (page, lang) => SCOPE.href + lang + '/' + page.slice(SCOPE.href.length);
const englishOf = (page) => {
  const m = /^(?!pm\/|qr\/)([a-z]{2})\/(.*)$/.exec(page.slice(SCOPE.href.length));
  return page.startsWith(SCOPE.href) && m ? SCOPE.href + m[2] : null;
};
const isOffline = (page) => OFFLINE.includes(page) || OFFLINE.includes(englishOf(page));
const EXTRA = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/shortcut-tracker-96.png', 'icons/shortcut-qr-96.png', 'icons/shortcut-playground-96.png', 'favicon.png'].map(
  (p) => new URL(p, SCOPE).href,
);

// Same-origin files a page needs to draw itself: stylesheets, scripts, preloads, and (only when
// withImages is true) its <img src>. The home page is full of gallery photos, so it never gets images.
function assetsOf(html, pageUrl, withImages) {
  const found = new Set();
  const re = /<(?:link|script|img)\b[^>]*?\s(?:href|src)="([^"]+)"[^>]*>/gi;
  for (const m of html.matchAll(re)) {
    const tag = m[0];
    if (/^<img/i.test(tag) && !withImages) continue;
    if (/^<link/i.test(tag) && !/rel="(?:stylesheet|modulepreload|preload|icon)"/i.test(tag)) continue;
    const url = new URL(m[1].replace(/&amp;/g, '&'), pageUrl);
    if (url.origin === SCOPE.origin && url.href.startsWith(SCOPE.href)) found.add(url.href);
  }
  if (withImages) for (const m of html.matchAll(/\sdata-offline-src="([^"]+)"/g)) found.add(new URL(m[1], pageUrl).href);
  return [...found];
}

// Saves one page and the files it needs. The offline pages' files must all be saved; the home page's are best effort.
async function savePage(cache, page) {
  const res = await fetch(page, { cache: 'no-cache' });
  if (!res.ok) return false;
  const html = await res.clone().text();
  await cache.put(page, res);
  const offline = isOffline(page);
  // The pages share most of their CSS and scripts: fetch each file once, not once per page.
  const files = [];
  for (const f of assetsOf(html, page, offline)) if (!(await cache.match(f))) files.push(f);
  if (offline) await cache.addAll(files);
  else await Promise.allSettled(files.map((f) => cache.add(f)));
  return true;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const page of PAGES) await savePage(cache, page);
      await Promise.allSettled(EXTRA.map((f) => cache.add(f)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith('deovandski-') && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

// The same pages in the visitor's language (#616): only the ones not saved yet, one after the other.
async function keepLanguage(lang) {
  const cache = await caches.open(CACHE);
  for (const page of PAGES.map((p) => inLanguage(p, lang))) {
    if (!(await cache.match(page))) await savePage(cache, page).catch(() => {}); // no signal: the next visit tries again
  }
}

// "Save for offline" (the Survival guide's button, #344): the page asks to save one of the offline pages again, in
// English or in its own language, and hears back { ok } on the port it sent.
self.addEventListener('message', (event) => {
  const { data } = event;
  if (data?.type === 'keep-language' && /^[a-z]{2}$/.test(data.lang)) return event.waitUntil(keepLanguage(data.lang));
  if (data?.type !== 'save-page') return;
  const page = typeof data.url === 'string' && isOffline(data.url) ? data.url : null;
  const reply = (ok) => event.ports[0]?.postMessage({ ok });
  if (!page) return reply(false);
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => savePage(cache, page))
      .then(reply, () => reply(false)),
  );
});

// A page's address without its #hash or ?query, so /qr/?src=x and /qr/#top share one saved copy.
const pageKey = (url) => url.origin + url.pathname;

async function networkFirst(request, key) {
  const cache = await caches.open(CACHE);
  // no-cache: always ask the server whether the page changed (a cheap 304 when it hasn't), instead of
  // reusing the browser's own copy, which GitHub Pages lets it keep for up to 10 minutes. (A page request
  // can't be copied with new options, so it's fetched again by its address.)
  const redirect = request.mode === 'navigate' ? 'manual' : 'follow'; // a page that moved: the browser goes there itself
  const network = fetch(request.url, { cache: 'no-cache', credentials: 'same-origin', redirect }).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  const timeout = new Promise((resolve) => setTimeout(resolve, 4000));
  try {
    const res = await Promise.race([network, timeout]);
    if (res) return res;
  } catch {
    // offline: fall through to the saved copy
  }
  const saved = await cache.match(key);
  if (saved) return saved;
  // Never saved: wait for the network. With no signal, a translated page opens its English copy if that one is saved.
  return network.catch(async (error) => {
    const english = request.mode === 'navigate' && englishOf(key);
    const copy = english && (await cache.match(english));
    if (copy) return copy;
    throw error;
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.href.startsWith(SCOPE.href)) return; // other websites: hands off

  // A page: opened (navigate) or fetched by the home page for a tab. Every page's address ends in "/". The Time Keeper's
  // files keep the same names from pull to pull, so they're treated like pages: network first, saved for offline.
  if (request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.startsWith(new URL('time-keeper/', SCOPE).pathname)) {
    const key = pageKey(url);
    event.respondWith(networkFirst(request, key));
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const saved = await cache.match(request, { ignoreSearch: true });
      if (saved && !url.href.startsWith(HASHED)) return networkFirst(request, pageKey(url));
      if (saved) return saved;
      const res = await fetch(request);
      if (res.ok && ['style', 'script', 'font', 'manifest'].includes(request.destination)) cache.put(request, res.clone());
      return res;
    })(),
  );
});
