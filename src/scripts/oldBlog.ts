// My old blog (#711): draws deo-embercli-website, my 2016 Ember CLI site, from its own templates and controllers in
// content/old-blog/app/ (copied as they are; never edit them). Used by src/pages/old-blog.astro, which the old PC on
// the Playground shows. It reads the few Handlebars tags the templates use, and stands in for the parts of Ember, its router
// and Bootstrap's scripts that the site needed.
//
// What it changes, because it's 2026:
//   - Pictures (Imgur) and videos (YouTube, Google Slides) load only when pressed; a picture with a copy in
//     content/old-blog/images/ shows right away, from this site.
//   - Links to other sites open in a new tab.
//   - The calculator's loop that adds engines one by one is a single division (see below).
// Nothing is saved.
import { Controller } from './ember2016';

const ROOT = '/content/old-blog/app/';
const glob = <T>(files: Record<string, T>, dir: string, ext: string) =>
  new Map(Object.entries(files).map(([path, value]) => [path.slice(ROOT.length + dir.length + 1, -ext.length), value]));
const templates = glob(
  import.meta.glob<string>('/content/old-blog/app/templates/**/*.hbs', {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
  'templates',
  '.hbs',
);
const routes = glob(
  import.meta.glob<string>('/content/old-blog/app/routes/**/*.js', { eager: true, query: '?raw', import: 'default' }),
  'routes',
  '.js',
);
const definitions = glob(
  import.meta.glob<Record<string, unknown>>('/content/old-blog/app/controllers/**/*.js', {
    eager: true,
    import: 'default',
  }),
  'controllers',
  '.js',
);
const helpers = glob(
  import.meta.glob<(args: unknown[]) => unknown>('/content/old-blog/app/helpers/*.js', {
    eager: true,
    import: 'default',
  }),
  'helpers',
  '.js',
);
const assets = new Map(
  Object.entries(
    import.meta.glob<string>('/content/old-blog/{assets,images}/*.{png,jpg,webp}', {
      eager: true,
      query: '?url',
      import: 'default',
    }),
  ).map(([path, url]) => [
    path
      .split('/')
      .at(-1)!
      .replace(/\.\w+$/, ''),
    url,
  ]),
);

const root = document.getElementById('old-blog')!;
const inFrame = window.parent !== window;
if (inFrame) document.documentElement.classList.add('in-pc');

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
/** 'emberTutorial.installation' or 'emberTutorial/installation' -> 'ember-tutorial/installation' */
const fileOf = (route: string) =>
  route
    .split(/[./]/)
    .filter((s) => s && s !== 'index')
    .map(kebab)
    .join('/');
/** 'emberTutorial.index' -> 'emberTutorial' (its address) */
const pathOf = (route: string) =>
  route
    .split('.')
    .filter((s) => s !== 'index')
    .join('/');

// ---------------------------------------------------------------- controllers

const running = new Map<string, Controller>();
const controller = (file: string): Controller => {
  let c = running.get(file);
  if (!c) {
    c = new Controller(definitions.get(file) ?? {}, (name) => controller(fileOf(name)));
    // The original adds engines one at a time until the ship lifts off. A billion tons on the tiniest engine is billions of
    // rounds, which freezes the tab, so this works out the same number in one go.
    if ('calculateEnginesReqs' in c) {
      c.calculateEnginesReqs = (
        mass: number,
        flow: number,
        vac: number,
        atm: number,
        burn: number,
        twr: number,
        ship: number,
        gravity: number,
        type: number,
      ) => {
        const added = ((mass / 1000 + flow * burn) * 9.80665) / 1000;
        const thrust = [atm, vac, (atm + vac) / 2][type] ?? 0;
        return thrust * 0.95 > added ? Math.max(0, Math.ceil((ship * gravity * twr) / (thrust - added))) : -1;
      };
    }
    running.set(file, c);
  }
  return c;
};

// ---------------------------------------------------------------- templates

const loaded = new Set<string>(); // pictures and videos the visitor pressed
const copies = new Set(assets.values());
const attr = (tag: string, name: string) =>
  new RegExp(`\\s${name}=(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`)
    .exec(tag)
    ?.slice(1)
    .find((v) => v !== undefined);
const size = (v?: string) => (v ? (/^\d+$/.test(v) ? `${v}px` : v) : 'auto');
const siteOf = (src: string) =>
  /youtube/.test(src)
    ? 'YouTube'
    : /imgur/.test(src)
      ? 'Imgur'
      : /google/.test(src)
        ? 'Google Slides'
        : new URL(src).hostname;

/** A picture from another site: its copy here, the real one once it's pressed, or a box that says what it is. */
const picture = (tag: string) => {
  const src = attr(tag, 'src') ?? '';
  if (copies.has(src)) return tag; // drawn already, by a page inside this one
  const name = src
    .split('/')
    .at(-1)!
    .replace(/\.\w+$/, '');
  const copy = assets.get(name);
  const alt = attr(tag, 'alt');
  if (copy) return tag.replace(src, copy).replace(/^<img/, `<img loading="lazy"${alt === undefined ? ' alt=""' : ''}`);
  const real = src.replace(/^http:/, 'https:');
  if (loaded.has(real)) return tag.replace(src, real);
  const style = `width:${size(attr(tag, 'width'))};height:${attr(tag, 'width') ? 'auto' : size(attr(tag, 'height'))}`;
  return `<button type="button" class="later later--picture" data-load="${esc(real)}" style="${esc(style)}"><span>🖼️ ${esc(alt || 'Picture')}</span><small>Press to load it from ${esc(siteOf(real))}</small></button>`;
};
const video = (tag: string) => {
  if (attr(tag, 'title')) return tag; // a player drawn already, by a page inside this one
  const src = attr(tag, 'src') ?? '';
  const style = `width:${size(attr(tag, 'width') ?? '300')};height:${size(attr(tag, 'height') ?? '150')}`;
  const site = siteOf(src);
  if (!loaded.has(src))
    return `<button type="button" class="later later--video" data-load="${esc(src)}" style="${style}"><span>▶</span><small>Press to load it from ${site}</small></button>`;
  const player =
    site === 'YouTube'
      ? `${src.replace('www.youtube.com', 'www.youtube-nocookie.com')}?autoplay=1&rel=0&enablejsapi=1`
      : src;
  // On the CRT a click can't reach inside another site's player, so a clear button over it plays and pauses.
  const cover =
    inFrame && site === 'YouTube'
      ? '<button type="button" class="player__cover" data-player="playing" aria-label="Pause or play"></button>'
      : '';
  return `<span class="player" style="${style}"><iframe src="${esc(player)}" title="${site}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>${cover}</span>`;
};

const linkTo = (args: string, inner: string) => {
  const route = /'([^']+)'/.exec(args)![1];
  const path = pathOf(route);
  const off = /disabled=true/.test(args);
  const classes = [
    attr(` ${args}`, 'class'),
    here.path === path || here.path.startsWith(`${path}/`) ? 'active' : '',
    off ? 'disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const id = attr(` ${args}`, 'id');
  return `<a href="#/${path}" data-route="${path}"${off ? ' data-off' : ''}${id ? ` id="${id}"` : ''} class="${classes}">${inner}</a>`;
};
const input = (args: string, c: Controller) => {
  const type = attr(` ${args}`, 'type');
  const bind = /(?:value|checked)=([\w.]+)/.exec(args)![1];
  const value = c.get(bind);
  return `<input type="${type}" data-bind="${bind}" ${type === 'checkbox' ? (value ? 'checked' : '') : `value="${esc(value)}" placeholder="${attr(` ${args}`, 'placeholder') ?? ''}" inputmode="decimal"`}>`;
};

/** Draws one template: `outlet` is what goes in its {{outlet}}. */
const draw = (file: string, outlet = ''): string => {
  const c = controller(file);
  const tokens = (templates.get(file) ?? '').split(/(\{\{[^}]*\}\})/);
  let i = 0;
  const until = (...ends: string[]): [string, string] => {
    let out = '';
    while (i < tokens.length) {
      const token = tokens[i++];
      const tag = /^\{\{\s*([^}]*?)\s*\}\}$/.exec(token)?.[1];
      if (tag === undefined) {
        out += token;
        continue;
      }
      const [name, ...rest] = tag.split(/\s+/);
      const args = rest.join(' ');
      if (ends.includes(name)) return [out, name];
      if (name.startsWith('!')) continue;
      else if (name === '#if') {
        const yes = !!c.get(args);
        const [a, end] = until('else', '/if');
        const b = end === 'else' ? until('/if')[0] : '';
        out += yes ? a : b;
      } else if (name === '#link-to') out += linkTo(args, until('/link-to')[0]);
      else if (name === 'outlet') out += outlet;
      else if (name === 'partial') out += draw(args.replace(/'/g, ''));
      else if (name === 'input') out += input(args, c);
      else if (name === 'custom-select') {
        const bind = /mut (\w+)/.exec(args)![1];
        const options = c.get(/content=(\w+)/.exec(args)![1]) as string[];
        out += `<select data-bind="${bind}" aria-label="Body">${options.map((o) => `<option${o === c.get(bind) ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
      } else if (helpers.has(name)) out += esc(helpers.get(name)!([c.get(args)]));
      else out += esc(c.get(name));
    }
    return [out, ''];
  };
  return until()[0]
    .replace(/<img\b[^>]*>/g, picture)
    .replace(/<iframe\b[^>]*><\/iframe>/g, video);
};

/** The whole page at an address: every route on the way that has a template, one inside the other. */
const drawPage = () => {
  const parts = here.path ? here.path.split('/').map(kebab) : [];
  const files = parts.map((_, n) => parts.slice(0, n + 1).join('/'));
  files.push([...parts, 'index'].join('/'));
  const inside = files.filter((f) => templates.has(f)).reduceRight((outlet, f) => draw(f, outlet), '');
  return /<body>([^]*)<\/body>/.exec(draw('application', inside))![1];
};
/** Drawing runs the computed properties, which may set others: draw until nothing changes, as Ember did. */
const settle = () => {
  let html = drawPage();
  for (let n = 0; n < 5; n++) {
    const next = drawPage();
    if (next === html) break;
    html = next;
  }
  return html;
};

/** Changes only what's different, so the field being typed in and a playing video stay as they are. */
const patch = (now: Node, next: Node) => {
  if (now.nodeType !== next.nodeType || now.nodeName !== next.nodeName)
    return void now.parentNode!.replaceChild(next.cloneNode(true), now);
  if (now.nodeType === 3 && now.nodeValue !== next.nodeValue) now.nodeValue = next.nodeValue;
  if (now instanceof Element && next instanceof Element) {
    if (now.matches('[data-toggle], .player__cover')) return;
    for (const { name } of [...now.attributes]) if (!next.hasAttribute(name)) now.removeAttribute(name);
    for (const { name, value } of [...next.attributes])
      if (now.getAttribute(name) !== value) now.setAttribute(name, value);
  }
  const a = [...now.childNodes];
  const b = [...next.childNodes];
  b.forEach((n, i) => (a[i] ? patch(a[i], n) : now.appendChild(n.cloneNode(true))));
  a.slice(b.length).forEach((n) => n.remove());
};
const refresh = () => {
  const next = document.createElement('div');
  next.innerHTML = settle();
  dressLinks(next);
  // The menus' open state is the page's own, not the template's.
  root.querySelectorAll('.dropdown.open, .navbar-collapse.in').forEach((el) => el.classList.remove('open', 'in'));
  [...next.childNodes].forEach((n, i) =>
    root.childNodes[i] ? patch(root.childNodes[i], n) : root.appendChild(n.cloneNode(true)),
  );
};
// Every link that left the site goes to a page that says it's dead (src/pages/old-pc/dead-link.astro, #719): many are gone or
// belong to a scam by now. On the PC that's a new tab of its browser, in the language of the page the PC is on.
const { pathname } = window.parent.location;
const language = inFrame && window.parent.document.documentElement.lang !== 'en' ? `/${pathname.split('/')[1]}` : '';
const dressLinks = (el: Element) =>
  el.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
    a.href = `${language}/old-pc/dead-link/#${a.getAttribute('href')}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

// ---------------------------------------------------------------- getting around

type Place = { path: string; spot: string; y: number };
const read = (address: string): Place => {
  const [path, spot = ''] = decodeURI(address.replace(/^#?\/?/, '')).split('#');
  const file = fileOf(path);
  return { path: templates.has(file) || templates.has(`${file}/index`) ? path : '', spot, y: 0 };
};
let here = read(location.hash);
// On the CRT the site keeps its own Back and Forward, so the visitor's own Back button still leaves the page.
let trail = [here];
let at = 0;

const show = () => {
  root.innerHTML = settle();
  dressLinks(root);
  const file = fileOf(here.path);
  const titleIn = (f: string) => /title: "(.*)"/.exec(routes.get(f) ?? '')?.[1];
  document.title =
    titleIn(file || 'index') ?? titleIn(`${file}/index`) ?? titleIn(file.replace(/\/[^/]*$/, '')) ?? "Deo's Website";
  const spot = here.spot && document.getElementById(here.spot);
  if (spot) spot.scrollIntoView();
  else window.scrollTo(0, here.y);
  window.dispatchEvent(new Event('pc:page'));
};
const go = (address: string) => {
  const next = read(address);
  if (inFrame) {
    here.y = window.scrollY;
    trail = [...trail.slice(0, at + 1), next];
    at = trail.length - 1;
    here = next;
    show();
  } else location.hash = `/${next.path}${next.spot ? `#${next.spot}` : ''}`;
};
const step = (by: number) => {
  if (!trail[at + by]) return;
  here.y = window.scrollY;
  at += by;
  here = trail[at];
  show();
};
window.addEventListener('hashchange', () => {
  here = read(location.hash);
  show();
});

root.addEventListener('click', (e) => {
  const el = e.target as Element;
  const toggle = el.closest('[data-toggle]');
  const menu = toggle?.closest('.dropdown');
  root.querySelectorAll('.dropdown.open').forEach((d) => d !== menu && d.classList.remove('open'));
  if (toggle) {
    e.preventDefault();
    const open = menu
      ? menu.classList.toggle('open')
      : root.querySelector(toggle.getAttribute('data-target')!)!.classList.toggle('in');
    toggle.setAttribute('aria-expanded', String(open));
    return;
  }
  const later = el.closest<HTMLElement>('[data-load]');
  if (later) {
    e.preventDefault(); // some of these pictures sit in a link: the first press shows the picture
    loaded.add(later.dataset.load!);
    return refresh();
  }
  const cover = el.closest<HTMLElement>('[data-player]');
  if (cover) return play(cover, cover.dataset.player !== 'playing');
  const a = el.closest('a');
  if (!a || a.target === '_blank') return;
  e.preventDefault();
  if (!('off' in a.dataset)) go(a.dataset.route ?? a.getAttribute('href')!);
});
root.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement | HTMLSelectElement;
  const { bind } = el.dataset;
  if (!bind) return;
  const parts = here.path.split('/').map(kebab).join('/');
  controller(parts).set(bind, el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el.value);
  refresh();
});

// ---------------------------------------------------------------- videos

const play = (cover: HTMLElement, on: boolean) => {
  const frame = cover.parentElement!.querySelector('iframe')!;
  frame.contentWindow?.postMessage(
    JSON.stringify({ event: 'command', func: on ? 'playVideo' : 'pauseVideo', args: [] }),
    'https://www.youtube-nocookie.com',
  );
  cover.dataset.player = on ? 'playing' : 'paused';
};
// The monitor was switched off or its box closed.
window.addEventListener('pc:sleep', () =>
  root.querySelectorAll<HTMLElement>('[data-player="playing"]').forEach((c) => play(c, false)),
);

// ---------------------------------------------------------------- the backgrounds of Deo's Space Program, when their pictures are here

for (const name of ['wcfk337', 'LPz1i0a', 'LmJXVJj', '6pSy1Kz']) {
  const copy = assets.get(name);
  if (copy) document.documentElement.style.setProperty(`--bg-${name}`, `url("${copy}")`);
}

/** What the old PC (src/components/reusable/OldPc.astro) reads for its browser bar. */
(window as unknown as { pcPage: object }).pcPage = {
  get address() {
    return `/${here.path}`;
  },
  get canBack() {
    return at > 0;
  },
  get canForward() {
    return at < trail.length - 1;
  },
  back: () => step(-1),
  forward: () => step(1),
  home: () => go(''),
};
show();
