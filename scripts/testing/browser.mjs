// For the tests only: as much of a browser as the site's scripts use, around linkedom's page. Time only passes when a test
// says so (`await pass(1000)`), so a 30-second game takes no time at all.
//
//   const page = openPage('<div>…</div>', { address: 'https://example.com/ja/', saved: { 'old-pc': '{}' } });
//   press(page.$('button'));  await page.pass(500);  page.saved('old-pc');
//
// One page per test: opening one replaces the last.
import { parseHTML } from 'linkedom';

const realTurn = setImmediate;
/** Lets every promise that is ready go on. */
export const settle = async (turns = 3) => {
  for (let i = 0; i < turns; i++) await new Promise((done) => realTurn(done));
};

/** Local storage, with the names as its own properties, as in a browser. */
class FakeStorage {
  get length() {
    return Object.keys(this).length;
  }
  key(n) {
    return Object.keys(this)[n] ?? null;
  }
  getItem(name) {
    return Object.hasOwn(this, name) ? this[name] : null;
  }
  setItem(name, value) {
    this[name] = String(value);
  }
  removeItem(name) {
    delete this[name];
  }
}

/** A canvas that remembers what was written on it and how many boxes of each colour were drawn. */
function fakeCanvas(canvas) {
  const drawn = { words: [], boxes: new Map(), clear: () => ((drawn.words = []), drawn.boxes.clear()) };
  const state = { canvas, drawn };
  return new Proxy(state, {
    get(_, name) {
      if (name in state) return state[name];
      if (name === 'fillRect')
        return () => drawn.boxes.set(state.fillStyle, (drawn.boxes.get(state.fillStyle) ?? 0) + 1);
      if (name === 'fillText') return (words) => drawn.words.push(words);
      return () => {};
    },
    set: (_, name, value) => ((state[name] = value), true),
  });
}

/** Web Audio that plays nothing, and remembers every sound that was started. */
function fakeAudio(now, played) {
  const param = () => {
    const p = { value: 0 };
    for (const name of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime'])
      p[name] = (value) => ((p.value = value), p);
    p.cancelScheduledValues = () => p;
    return p;
  };
  return class AudioContext {
    sampleRate = 8000;
    destination = {};
    state = 'running';
    get currentTime() {
      return now() / 1000;
    }
    resume = async () => void (this.state = 'running');
    suspend = async () => void (this.state = 'suspended');
    #node = (kind, more = {}) => {
      const node = { kind, connect: (to) => to, disconnect() {}, ...more };
      return Object.assign(node, { start: () => played.push(node), stop: () => void (node.stopped = true) });
    };
    createGain = () => this.#node('gain', { gain: param() });
    createOscillator = () => this.#node('tone', { frequency: param() });
    createBiquadFilter = () => this.#node('filter', { frequency: param(), Q: param() });
    createBufferSource = () => this.#node('noise');
    createMediaStreamSource = (stream) => this.#node('mic', { stream });
    createAnalyser = () => this.#node('analyser', { getFloatTimeDomainData: (into) => this.hear?.(into) });
    createBuffer = (_, length) => ({ getChannelData: () => new Float32Array(length) });
  };
}

/** What linkedom's elements lack, added once to each kind of element. */
function finish(window, page) {
  const { HTMLElement, HTMLSelectElement, HTMLInputElement, HTMLCanvasElement, Element } = window;
  const add = (kind, props) => {
    for (const [name, how] of Object.entries(props))
      Object.defineProperty(kind.prototype, name, {
        configurable: true,
        ...(typeof how === 'function' ? { value: how, writable: true } : how),
      });
  };
  const boxOf = (el) => page.boxes.get(el) ?? { left: 0, top: 0, width: 0, height: 0 };
  add(Element, {
    getBoundingClientRect() {
      const { left, top, width, height } = boxOf(this);
      return { left, top, width, height, x: left, y: top, right: left + width, bottom: top + height };
    },
    setPointerCapture() {},
    scrollIntoView() {
      page.scrolledTo = this;
    },
  });
  const size = (side) => ({
    get() {
      return boxOf(this)[side];
    },
  });
  add(HTMLElement, {
    tabIndex: {
      get() {
        return Number(this.getAttribute('tabindex') ?? -1);
      },
      set(n) {
        this.setAttribute('tabindex', n);
      },
    },
    focus() {
      page.focused = this;
    },
    offsetParent: {
      get() {
        return page.hidden || this.closest('[hidden]') ? null : document.body;
      },
    },
    offsetWidth: size('width'),
    clientWidth: size('width'),
    offsetHeight: size('height'),
    clientHeight: size('height'),
    showModal() {
      this.setAttribute('open', '');
    },
    close() {
      this.removeAttribute('open');
    },
    translate: {
      set(on) {
        this.setAttribute('translate', on ? 'yes' : 'no');
      },
    },
  });
  const options = (select) => [...select.querySelectorAll('option')];
  add(HTMLSelectElement, {
    options: {
      get() {
        return options(this);
      },
    },
    selectedIndex: {
      get() {
        return Math.max(
          0,
          options(this).findIndex((o) => o.hasAttribute('selected')),
        );
      },
      set(n) {
        options(this).forEach((o, i) => o.toggleAttribute('selected', i === n));
      },
    },
    selectedOptions: {
      get() {
        return options(this).slice(this.selectedIndex, this.selectedIndex + 1);
      },
    },
    value: {
      get() {
        const o = this.selectedOptions[0];
        return o ? (o.getAttribute('value') ?? o.textContent) : '';
      },
      set(v) {
        this.selectedIndex = options(this).findIndex((o) => (o.getAttribute('value') ?? o.textContent) === String(v));
      },
    },
  });
  const ticked = new WeakMap();
  add(HTMLInputElement, {
    checked: {
      get() {
        return ticked.get(this) ?? this.hasAttribute('checked');
      },
      set(on) {
        // Ticking one of a group of radio buttons lets go of the others.
        if (on && this.type === 'radio')
          for (const other of document.querySelectorAll(`input[type="radio"][name="${this.name}"]`))
            ticked.set(other, false);
        ticked.set(this, !!on);
      },
    },
  });
  const canvases = new WeakMap();
  add(HTMLCanvasElement, {
    getContext(kind) {
      if (kind !== '2d') return null;
      if (!canvases.has(this)) canvases.set(this, fakeCanvas(this));
      return canvases.get(this);
    },
  });
}

let extras = [];
/** Opens a page with this in its body. What the options change is listed right below. */
export function openPage(body = '', options = {}) {
  const {
    address = 'https://example.com/',
    html = 'lang="en"', // the attributes of <html>
    saved = {}, // what local storage has
    stillness = false, // "reduce motion" is on
    media = {}, // other media queries that are true
    fetched = {}, // what an address answers: an object, or a function that gives a Response
    navigator: nav = {},
    more = {}, // other globals
  } = options;
  const { window, document } = parseHTML(`<!doctype html><html ${html}><head></head><body>${body}</body></html>`);

  // ---------------------------------------------------------------- time
  let now = 1000;
  let last = 0;
  const waiting = new Map();
  const later = (fn, ms, every, frame) => {
    waiting.set(++last, { fn, at: now + Math.max(0, Number(ms) || 0), every, frame, order: last });
    return last;
  };
  const pass = async (ms, step) => {
    const end = now + ms;
    await settle();
    for (;;) {
      const [id, next] = [...waiting].sort((a, b) => a[1].at - b[1].at || a[1].order - b[1].order)[0] ?? [];
      if (!next || next.at > end) break;
      now = Math.max(now, next.at);
      if (next.every) next.at = now + next.every;
      else waiting.delete(id);
      next.fn(next.frame ? now : undefined);
      await settle(1);
      if (step?.() === false) return;
    }
    now = end;
  };

  const local = Object.assign(new FakeStorage(), saved);
  const bus = new window.EventTarget();
  const place = new URL(address);
  const went = [];
  const location = {
    assign: (to) => went.push(to),
    replace: (to) => went.push(to),
    toString: () => place.href,
    set href(to) {
      went.push(to);
    },
    get href() {
      return place.href;
    },
    get hash() {
      return place.hash;
    },
    set hash(to) {
      place.hash = to;
      bus.dispatchEvent(new window.Event('hashchange'));
    },
  };
  for (const part of ['pathname', 'search', 'origin', 'host'])
    Object.defineProperty(location, part, { get: () => place[part] });

  const played = [];
  const page = {
    window,
    document,
    pass,
    went, // the addresses it was sent to
    played, // every sound it started
    watchers: [], // the ResizeObservers and IntersectionObservers: call one to say that something changed
    boxes: new Map(), // where an element is: { left, top, width, height }
    hidden: false, // scrolled away or in a closed panel
    asked: [], // every address that was fetched
    $: (s) => document.querySelector(s),
    $$: (s) => [...document.querySelectorAll(s)],
    saved: (key) => (local.getItem(key) === null ? null : JSON.parse(local.getItem(key))),
    tell: (type, detail) => bus.dispatchEvent(Object.assign(new window.Event(type), detail)), // an event on the window
  };
  const watcher = () =>
    class {
      constructor(fn) {
        page.watchers.push(fn);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  finish(window, page);

  const globals = {
    window: globalThis,
    document,
    location,
    localStorage: local,
    sessionStorage: new FakeStorage(),
    Storage: FakeStorage,
    navigator: { onLine: true, userAgent: 'Test/1.0', language: 'en', languages: ['en'], ...nav },
    parent: globalThis,
    matchMedia: (q) => ({
      matches: media[q] ?? (stillness && /reduced-motion: reduce/.test(q)),
      addEventListener() {},
    }),
    getComputedStyle: (el) => ({ direction: el.closest('[dir]')?.getAttribute('dir') ?? 'ltr' }),
    performance: { now: () => now, getEntriesByType: () => [], getEntriesByName: () => [] },
    setTimeout: (fn, ms) => later(fn, ms),
    setInterval: (fn, ms) => later(fn, ms, ms),
    requestAnimationFrame: (fn) => later(fn, 1000 / 60, 0, true),
    clearTimeout: (id) => waiting.delete(id),
    clearInterval: (id) => waiting.delete(id),
    cancelAnimationFrame: (id) => waiting.delete(id),
    fetch: async (to, how) => {
      page.asked.push(String(to));
      const answer = fetched[String(to).split('?')[0]];
      if (answer === undefined) throw new TypeError(`nothing at ${to}`);
      return typeof answer === 'function' ? answer(to, how) : Response.json(answer);
    },
    AudioContext: fakeAudio(() => now, played),
    ResizeObserver: watcher(),
    IntersectionObserver: watcher(),
    // A picture "loads" at once.
    Image: class {
      set src(_) {
        queueMicrotask(() => this.onload?.());
      }
    },
    addEventListener: bus.addEventListener.bind(bus),
    removeEventListener: bus.removeEventListener.bind(bus),
    dispatchEvent: bus.dispatchEvent.bind(bus),
    scrollTo: (_, y) => void (globalThis.scrollY = y),
    scrollY: 0,
    ...Object.fromEntries(['Event', 'CustomEvent', 'Node', 'Element', 'HTMLElement'].map((n) => [n, window[n]])),
    HTMLInputElement: window.HTMLInputElement,
    HTMLSelectElement: window.HTMLSelectElement,
    ...more,
  };
  // What only the page before this one had.
  for (const name of extras) if (!(name in globals)) delete globalThis[name];
  extras = Object.keys(more);
  for (const [name, value] of Object.entries(globals))
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  return page;
}

/** An event on an element, with whatever else it should say: fire(box, 'keydown', { key: 'Enter' }). Gives the event back. */
export function fire(el, type, more = {}) {
  const event = new window.Event(type, { bubbles: true, cancelable: true });
  for (const [name, value] of Object.entries(more)) Object.defineProperty(event, name, { value });
  el.dispatchEvent(event);
  return event;
}
/** A click. A disabled button ignores it, as in a browser. */
export const press = (el) => (el.disabled ? null : fire(el, 'click'));
