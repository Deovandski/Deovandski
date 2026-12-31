// Just enough of Ember 2.3 to run my old blog's own code as it was written (#711). The controllers and the helper in
// content/old-blog/app/ say `import Ember from 'ember'`; astro.config.mjs points that at this file, so they run unchanged.
// src/scripts/oldBlog.ts draws the pages.
type Fn = (this: Controller, ...args: unknown[]) => unknown;
type Computed = { computed: string[]; fn: Fn };
type Injected = { controller: string };

const has = <T extends object>(v: unknown, key: string): v is T => !!v && typeof v === 'object' && key in v;

export default {
  Controller: { extend: (def: Record<string, unknown>) => def },
  Helper: { helper: <T>(fn: T) => fn },
  computed: (...args: unknown[]) => ({ computed: args.slice(0, -1), fn: args.at(-1) }),
  inject: { controller: (name: string) => ({ controller: name }) },
};

/** A running controller: get, set, and computed properties that run again only when what they depend on changed. */
export class Controller {
  [key: string]: unknown;
  #seen = new Map<string, { deps: string; value: unknown }>();
  #lookup: (name: string) => Controller;

  constructor(def: Record<string, unknown>, lookup: (name: string) => Controller) {
    Object.assign(this, def);
    this.#lookup = lookup;
  }

  get(path: string): unknown {
    const [key, ...rest] = path.split('.');
    let value = this[key];
    if (has<Computed>(value, 'computed')) {
      const deps = JSON.stringify(value.computed.map((d) => this.get(d)));
      let last = this.#seen.get(key);
      if (last?.deps !== deps) {
        last = { deps, value: undefined };
        this.#seen.set(key, last);
        last.value = value.fn.call(this);
      }
      value = last.value;
    } else if (has<Injected>(value, 'controller')) value = this.#lookup(value.controller);
    return rest.length ? (value as Controller | undefined)?.get(rest.join('.')) : value;
  }

  set(path: string, value: unknown) {
    const at = path.lastIndexOf('.');
    if (at < 0) this[path] = value;
    else (this.get(path.slice(0, at)) as Controller).set(path.slice(at + 1), value);
  }

  incrementProperty(key: string, by = 1) {
    this.set(key, (parseFloat(String(this.get(key))) || 0) + by);
  }
  decrementProperty(key: string) {
    this.incrementProperty(key, -1);
  }
}
