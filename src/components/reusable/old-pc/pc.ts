// The old PC, its CRT monitor and its mouse (../OldPc.astro, which says what they do). Loaded when one is first on screen.
//
// How it works: `data-stage` on the PC says what it's doing (off, bios, splash, login, on, bye). The mouse's place on its pad is the pointer's place on the screen, edge to edge. The page on the screen is
// an iframe of this same website, so the script asks it what's under the pointer and presses that. A clear sheet of glass
// over it keeps the real pointer out.
import { Noises } from './sound';

type PcPage = { address: string; canBack: boolean; canForward: boolean; back(): void; forward(): void; home(): void };
type FrameWindow = Window & typeof globalThis & { pcPage?: PcPage };

const TAP = 6; // px a press may wander and still count as a press
const WIDE = [800, 600];
const NARROW = [420, 315]; // a phone: fewer, bigger letters
const MOST_TABS = 4;
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));

export function start(root: HTMLElement) {
  const $ = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const [screen, view, glass, desk, pad, mouse, menu, scroll, thumb, hint] = [
    'screen',
    'view',
    'glass',
    'desk',
    'pad',
    'mouse',
    'menu',
    'scroll',
    'thumb',
    'hint',
  ].map((n) => $(n));
  const [desktop, browser, taskbar, startMenu, task, power, skip] = [
    'desktop',
    'browser',
    'taskbar',
    'startmenu',
    'task',
    'power',
    'skip',
  ].map((n) => $(n));
  const startButton = taskbar.querySelector<HTMLElement>('[data-act="start"]')!;
  const layers = [menu, startMenu, taskbar, browser, desktop]; // front to back
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const noises = new Noises();
  const main = $<HTMLIFrameElement>('frame');
  let frame = main; // the page in front: the program's own, or one of the tabs its links opened
  const pointer = $<SVGElement>('pointer');
  const cord = $<SVGPathElement>('cord');
  // What it can open: the page's address, in the visitor's language when it has one, and what the address bar puts in front.
  const programs = [...root.querySelectorAll<HTMLAnchorElement>('[data-program]')].map((link, n) => ({
    src: link.href,
    address: link.dataset.program!,
    name: desktop.querySelector(`[data-n="${n}"] span`)!.textContent!,
  }));
  let program = programs[0];
  let acts = [...view.querySelectorAll<HTMLElement>('[data-act]')];
  const part = (name: string) => mouse.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
  const say = (key: string) => (hint.textContent = root.querySelector(`[data-k="${key}"]`)?.textContent ?? '');

  let x = 0.5; // the pointer, 0 to 1 across the screen
  let y = 0.45;
  let [wide, high] = WIDE; // the screen's own pixels
  let travel = { left: 0, top: 0, width: 1, height: 1 }; // where the mouse can go on the desk
  const on = () => root.dataset.stage === 'on';

  const win = () => frame.contentWindow as FrameWindow | null;
  const doc = () => (win()?.document?.body ? win()!.document : null);

  // ---------------------------------------------------------------- the pointer and the mouse

  let hovered: Element[] = [];
  const inside = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const s = screen.getBoundingClientRect();
    const px = s.left + x * s.width;
    const py = s.top + y * s.height;
    return px >= r.left && px < r.right && py >= r.top && py < r.bottom;
  };
  /** What's under the pointer: something of the PC's own, or something on the page. */
  const under = () => {
    const layer = layers.find((l) => !l.hidden && inside(l));
    const act = layer && acts.find((a) => layer.contains(a) && !a.hidden && inside(a));
    if (act) return { act };
    const d = doc();
    if (layer !== browser || !d || !inside(frame)) return {};
    const f = frame.getBoundingClientRect();
    const s = screen.getBoundingClientRect();
    const scale = s.width / wide;
    return {
      el:
        d.elementFromPoint((s.left + x * s.width - f.left) / scale, (s.top + y * s.height - f.top) / scale) ??
        undefined,
    };
  };
  const hover = () => {
    if (!on()) return pointer.setAttribute('data-pointer', 'none');
    const { act, el } = under();
    for (const a of acts) a.classList.toggle('is-over', a === act);
    const now: Element[] = [];
    for (let e: Element | null = el ?? null; e; e = e.parentElement) now.push(e);
    for (const e of hovered) if (!now.includes(e)) e.classList.remove('pc-hover');
    for (const e of now) e.classList.add('pc-hover');
    hovered = now;
    const typed = el?.closest('input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea');
    pointer.setAttribute(
      'data-pointer',
      typed
        ? 'text'
        : (act && act.dataset.act !== 'track') ||
            el?.closest('a, button, label, select, input, [role=button], [data-pc-option]')
          ? 'hand'
          : 'arrow',
    );
  };
  const place = (nx = x, ny = y) => {
    x = clamp(nx);
    y = clamp(ny);
    // A pixel stays inside the edge, so the pointer never leaves the screen for good.
    pointer.style.transform = `translate(${x * (wide - 3)}px, ${y * (high - 3)}px)`;
    const mx = travel.left + x * travel.width;
    const my = travel.top + y * travel.height;
    mouse.style.transform = `translate(${mx}px, ${my}px)`;
    const tip = mx + mouse.offsetWidth / 2;
    const from = desk.clientWidth * 0.3;
    cord.setAttribute('d', `M${from} -8C${from} ${my * 0.5 + 10} ${tip} ${my * 0.5 - 30} ${tip} ${my + 5}`);
    hover();
  };
  const fit = () => {
    if (!screen.clientWidth) return; // its box is closed
    [wide, high] = screen.clientWidth < 480 ? NARROW : WIDE;
    view.toggleAttribute('data-narrow', wide === NARROW[0]);
    view.style.width = `${wide}px`;
    view.style.height = `${high}px`;
    view.style.transform = `scale(${screen.clientWidth / wide})`;
    // The mouse moves over a 4:3 patch like the screen's, as big as the desk allows; it may hang off the near edge a little.
    const [mw, mh] = [mouse.offsetWidth, mouse.offsetHeight];
    const room = { width: desk.clientWidth - mw - 24, height: desk.clientHeight - mh * 0.72 - 30 };
    const width = Math.min(room.width, (room.height * 4) / 3);
    const height = (width * 3) / 4;
    travel = {
      width,
      height,
      left: (desk.clientWidth - mw - width) / 2,
      top: 26 + Math.max(0, (room.height - height) / 2),
    };
    Object.assign(pad.style, {
      left: `${travel.left - 6}px`,
      top: `${travel.top - 10}px`,
      width: `${width + mw + 12}px`,
      height: `${height + mh * 0.8}px`,
    });
    place();
    bars();
  };

  // ---------------------------------------------------------------- the browser

  const page = () => win()?.pcPage;
  const bars = () => {
    const d = doc();
    if (!d || browser.hidden) return;
    const e = d.documentElement;
    const all = e.scrollHeight;
    const track = thumb.parentElement!.clientHeight;
    const size = Math.max(24, (e.clientHeight / all) * track);
    scroll.style.visibility = all > e.clientHeight + 1 ? '' : 'hidden';
    thumb.style.height = `${size}px`;
    thumb.style.top = `${clamp(e.scrollTop / Math.max(1, all - e.clientHeight)) * (track - size)}px`;
  };
  const read = () => {
    const d = doc();
    if (!d) return;
    const p = page();
    $('title').textContent = d.title;
    $('address-bar').textContent = (frame === main ? program.address : '') + (p?.address ?? win()!.location.pathname);
    for (const a of acts as HTMLButtonElement[]) {
      if (a.dataset.act === 'back') a.disabled = p ? !p.canBack : false;
      if (a.dataset.act === 'forward') a.disabled = p ? !p.canForward : false;
    }
    drawTabs();
    bars();
    hover();
  };
  const roll = (by: number) => {
    if (!on() || browser.hidden) return;
    if (list) list.box.scrollBy(0, by / 3);
    else win()?.scrollBy(0, by);
    part('wheel').style.setProperty('--roll', `${-((win()?.scrollY ?? 0) / 6) % 6}px`);
    bars();
    hover();
  };
  const act = (name?: string, n = 0) => {
    startMenu.hidden = name !== 'start' || !startMenu.hidden;
    startButton.setAttribute('aria-expanded', String(!startMenu.hidden));
    menu.hidden = true;
    if (name === 'open') open(programs[n]);
    if (name === 'minimize') put(true);
    if (name === 'close') put(false);
    if (name === 'task') browser.hidden ? show() : put(true);
    if (name === 'shutdown') void shutDown();
    const screenful = frame.clientHeight * 0.85;
    if (name === 'back') page() ? page()!.back() : win()?.history.back();
    if (name === 'forward') page() ? page()!.forward() : win()?.history.forward();
    if (name === 'tab') select(tabs[n].frame);
    if (name === 'closetab') closeTab(n);
    if (name === 'home') select(main); // the home page is in the first tab
    if (name === 'home') page() ? page()!.home() : win()?.location.assign(program.src);
    if (name === 'up') roll(-90);
    if (name === 'down') roll(90);
    if (name === 'track') {
      const t = thumb.getBoundingClientRect();
      const s = screen.getBoundingClientRect();
      const py = s.top + y * s.height;
      if (py < t.top) roll(-screenful);
      else if (py > t.bottom) roll(screenful);
    }
  };
  // Keyboard and screen reader presses land on the real buttons.
  view.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-act]');
    if (a) act(a.dataset.act, Number(a.dataset.n ?? 0));
  });

  // ---------------------------------------------------------------- its tabs

  const strip = $('tabs');
  type Tab = { frame: HTMLIFrameElement; label: HTMLElement };
  const label = () => {
    const el = document.createElement('span');
    el.className = 'pc__tab';
    for (const name of ['tab', 'closetab']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.act = name;
      el.append(button);
    }
    const x = el.lastElementChild!;
    x.textContent = '×';
    x.setAttribute('aria-label', root.querySelector('[data-k="closeTab"]')!.textContent!);
    return el;
  };
  const tabs: Tab[] = [{ frame: main, label: label() }];
  tabs[0].label.lastElementChild!.remove(); // the window's own × closes that one
  const drawTabs = () => {
    strip.hidden = tabs.length < 2;
    tabs.forEach((tab, n) => {
      if (tab.label.parentNode !== strip) strip.append(tab.label);
      tab.label.classList.toggle('is-current', tab.frame === frame);
      const [open, close] = tab.label.children as unknown as HTMLElement[];
      open.dataset.n = String(n);
      open.setAttribute('aria-pressed', String(tab.frame === frame));
      open.textContent = tab.frame.contentDocument?.title || '…';
      if (close) close.dataset.n = String(n);
    });
    acts = [...view.querySelectorAll<HTMLElement>('[data-act]')];
  };
  const select = (next: HTMLIFrameElement) => {
    if (next === frame) return;
    win()?.dispatchEvent(new Event('pc:sleep'));
    closeList();
    const typing = document.activeElement === frame;
    frame = next;
    for (const tab of tabs) tab.frame.hidden = tab.frame !== frame;
    disk(400);
    read();
    // Whoever walked into the page with the keyboard goes on from the tab they're on now.
    if (typing) strip.querySelector<HTMLElement>('.is-current button')!.focus({ preventScroll: true });
  };
  const closeTab = (n: number) => {
    const [tab] = tabs.splice(n, 1);
    const focused = tab.label.contains(document.activeElement);
    if (tab.frame === frame) select(tabs[n - 1].frame);
    tab.frame.remove();
    tab.label.remove();
    drawTabs();
    if (focused)
      (strip.hidden ? mouse : strip.querySelector<HTMLElement>('.is-current button')!).focus({ preventScroll: true });
    bars();
  };
  const closeTabs = () => {
    while (tabs.length > 1) closeTab(tabs.length - 1);
  };
  const openTab = (address: string) => {
    let tab = tabs.find((t) => t.frame !== main && t.frame.src === address);
    if (!tab) {
      if (tabs.length === MOST_TABS) closeTab(1);
      const page = document.createElement('iframe');
      page.title = main.title;
      page.hidden = true;
      page.src = address;
      tab = { frame: page, label: label() };
      tabs.push(tab);
      watch(page);
      main.after(page);
    }
    select(tab.frame);
    say('tab');
  };

  // ---------------------------------------------------------------- the browser's window

  const show = () => {
    browser.hidden = false;
    task.hidden = false;
    task.setAttribute('aria-pressed', 'true');
    browser.classList.remove('is-opening');
    void browser.offsetWidth; // start the opening again
    browser.classList.add('is-opening');
    read();
  };
  /** Minimized (its task stays) or closed. */
  const put = (keep: boolean) => {
    win()?.dispatchEvent(new Event('pc:sleep'));
    browser.hidden = true;
    task.hidden = !keep;
    task.setAttribute('aria-pressed', 'false');
    closeList();
    if (!keep) {
      closeTabs();
      unload();
    }
    say('desktop');
    hover();
  };
  const open = (next: typeof program) => {
    if (next === program && !browser.hidden) return select(main);
    disk(900);
    if (next !== program || task.hidden) {
      win()?.dispatchEvent(new Event('pc:sleep'));
      closeTabs();
      closeList();
      program = next;
      load();
    }
    show();
  };
  browser.addEventListener('animationend', hover); // it's at its real size now
  // Replacing the address leaves nothing in the visitor's own Back button.
  const load = () => {
    task.textContent = main.title = program.name;
    if (!main.src) main.src = program.src;
    else main.contentWindow?.location.replace(program.src);
  };
  const unload = () => main.src && main.contentWindow?.location.replace('about:blank');

  /** The page's own :hover rules, again for the drawn pointer. */
  const hoverRules = (d: Document) => {
    const copy = (list: CSSStyleSheet | CSSGroupingRule) => {
      for (let i = list.cssRules.length - 1; i >= 0; i--) {
        const rule = list.cssRules[i];
        if ('selectorText' in rule && (rule as CSSStyleRule).selectorText.includes(':hover'))
          list.insertRule(rule.cssText.replace(/:hover/g, '.pc-hover'), i + 1);
        else if ('cssRules' in rule) copy(rule as CSSGroupingRule);
      }
    };
    for (const sheet of d.styleSheets) {
      try {
        copy(sheet);
      } catch {
        // a stylesheet from another site can't be read: its links just don't light up
      }
    }
  };
  const watch = (box: HTMLIFrameElement) =>
    box.addEventListener('load', () => {
      const inside = box.contentWindow as FrameWindow;
      const d = inside.document;
      if (!d?.body || inside.location.href === 'about:blank') return;
      const style = d.createElement('style');
      style.textContent =
        'html{scrollbar-width:none}::-webkit-scrollbar{display:none}.pc-list{position:absolute;z-index:9999;box-sizing:border-box;overflow:auto;border:1px solid #333;background:#fff;color:#111;font:15px/1.2 Tahoma,Verdana,sans-serif}.pc-list div{padding:6px 10px}.pc-list .pc-hover{background:#0a246a;color:#fff}';
      d.head.append(style);
      hoverRules(d);
      inside.addEventListener('pc:page', () => {
        disk(350);
        closeList();
        read();
      });
      inside.addEventListener('click', (e) => {
        const a = (e.target as Element).closest<HTMLAnchorElement>('a[target="_blank"]');
        if (!a || e.defaultPrevented || a.origin !== location.origin) return;
        e.preventDefault();
        openTab(a.href);
      });
      inside.addEventListener('scroll', bars, { passive: true });
      new inside.ResizeObserver(bars).observe(d.body);
      read();
    });
  watch(main);

  /** A list opens as part of the page: the browser's own would open outside the monitor. */
  const openList = (select: HTMLSelectElement) => {
    const d = select.ownerDocument;
    const r = select.getBoundingClientRect();
    const box = d.createElement('div');
    box.className = 'pc-list';
    [...select.options].forEach((o, i) => {
      const row = d.createElement('div');
      row.dataset.pcOption = String(i);
      row.textContent = o.text;
      box.append(row);
    });
    d.body.append(box);
    // On the side with more room, and never past the edge of the screen: the wheel rolls what doesn't fit.
    const [over, beneath] = [r.top - 4, frame.clientHeight - r.bottom - 4];
    const below = beneath >= Math.min(box.offsetHeight, 220) || beneath >= over;
    box.style.maxHeight = `${Math.min(220, below ? beneath : over)}px`;
    Object.assign(box.style, {
      left: `${r.left + win()!.scrollX}px`,
      top: `${(below ? r.bottom : r.top - box.offsetHeight) + win()!.scrollY}px`,
      minWidth: `${r.width}px`,
    });
    list = { box, select };
  };
  let list: { box: HTMLElement; select: HTMLSelectElement } | null = null;
  const closeList = () => {
    list?.box.remove();
    list = null;
  };

  const flash = (el: HTMLElement) => {
    el.classList.add('is-pressed');
    setTimeout(() => el.classList.remove('is-pressed'), 130);
  };
  const click = () => {
    flash(part('left'));
    noises.click();
    if (!on()) return say(root.dataset.stage!);
    say('hint');
    const { act: button, el } = under();
    const listed = list;
    if (listed) {
      closeList();
      const option = el?.closest<HTMLElement>('[data-pc-option]');
      if (option) {
        listed.select.selectedIndex = Number(option.dataset.pcOption);
        for (const type of ['input', 'change'])
          listed.select.dispatchEvent(new (win()!.Event)(type, { bubbles: true }));
      }
      return hover();
    }
    if (button) {
      flash(button);
      if (!(button as HTMLButtonElement).disabled) act(button.dataset.act, Number(button.dataset.n ?? 0));
      return hover();
    }
    act();
    if (!el) return;
    const select = el.closest('select');
    const field = el.closest<HTMLElement>(
      'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea',
    );
    if (select) openList(select);
    else if (field) {
      field.focus({ preventScroll: true });
      say('type');
    } else {
      if (el.closest('a[target=_blank]') && !el.closest('a[target=_blank] button')) say('tab');
      (el as HTMLElement).click();
    }
    bars();
    hover();
  };
  const rightClick = () => {
    flash(part('right'));
    noises.click();
    if (!on()) return say(root.dataset.stage!);
    closeList();
    act();
    if (browser.hidden || !inside(browser)) return;
    menu.hidden = false;
    menu.style.left = `${Math.min(x * wide, wide - menu.offsetWidth)}px`;
    menu.style.top = `${Math.min(y * high, high - menu.offsetHeight)}px`;
    hover();
  };

  // ---------------------------------------------------------------- the hand on the mouse

  const holds = new Map<number, { x: number; y: number; part?: string; moved: boolean }>();
  mouse.addEventListener('pointerdown', (e) => {
    e.preventDefault(); // no text selection, and no scroll to the mouse when it takes the focus
    mouse.focus({ preventScroll: true });
    if (e.button === 2) return; // `contextmenu`, below
    mouse.setPointerCapture(e.pointerId);
    mouse.classList.add('is-held');
    holds.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      part: (e.target as Element).closest<HTMLElement>('[data-part]')?.dataset.part,
      moved: false,
    });
  });
  mouse.addEventListener('pointermove', (e) => {
    const h = holds.get(e.pointerId);
    if (!h) return;
    const dx = e.clientX - h.x;
    const dy = e.clientY - h.y;
    if (!h.moved && Math.hypot(dx, dy) < TAP) return;
    h.moved = true;
    h.x = e.clientX;
    h.y = e.clientY;
    if (h.part === 'wheel') roll(-dy * 5);
    else place(x + dx / travel.width, y + dy / travel.height);
  });
  const release = (e: PointerEvent) => {
    const h = holds.get(e.pointerId);
    holds.delete(e.pointerId);
    if (!holds.size) mouse.classList.remove('is-held');
    if (!h || h.moved || e.type !== 'pointerup') return;
    if (h.part === 'right') rightClick();
    else click();
  };
  mouse.addEventListener('pointerup', release);
  mouse.addEventListener('pointercancel', release);
  mouse.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (e.button === 2 && !holds.size) rightClick(); // the real mouse's right button (a long press on a phone isn't one)
  });
  desk.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      roll(e.deltaMode ? e.deltaY * 30 : e.deltaY);
    },
    { passive: false },
  );
  mouse.addEventListener('keydown', (e) => {
    const by = e.shiftKey ? 60 : 12;
    const move: Record<string, [number, number]> = {
      ArrowLeft: [-by, 0],
      ArrowRight: [by, 0],
      ArrowUp: [0, -by],
      ArrowDown: [0, by],
    };
    if (move[e.key]) place(x + move[e.key][0] / wide, y + move[e.key][1] / high);
    else if (e.key === 'Enter' || e.key === ' ') click();
    else if (e.key === 'PageDown') roll(frame.clientHeight * 0.85);
    else if (e.key === 'PageUp') roll(-frame.clientHeight * 0.85);
    else return;
    e.preventDefault();
  });
  glass.addEventListener('click', () => {
    say(on() ? 'glass' : root.dataset.stage!);
    mouse.classList.remove('is-shaking');
    void mouse.offsetWidth; // start the shake again
    mouse.classList.add('is-shaking');
    setTimeout(() => mouse.classList.remove('is-shaking'), 600);
  });

  // ---------------------------------------------------------------- turning on and off

  /** The disk works for a while: its light blinks, and its arm ticks along. */
  let busyUntil = 0;
  let blinking = 0;
  const disk = (ms: number) => {
    busyUntil = Math.max(busyUntil, performance.now() + ms);
    if (blinking) return;
    const blink = () => {
      const busy = performance.now() < busyUntil && root.dataset.stage !== 'off';
      const lit = busy && (still.matches || Math.random() < 0.62);
      root.classList.toggle('is-reading', lit);
      if (lit && Math.random() < 0.7) noises.tick();
      blinking = busy ? window.setTimeout(blink, 45 + Math.random() * 110) : 0;
    };
    blink();
  };

  let run = 0; // which startup this is, so one that was cut short stops
  let hurry = false; // Skip was pressed
  /** Waits, unless Skip was pressed. False when the PC was turned off meanwhile. */
  const wait = async (ms: number, mine: number) => {
    const until = performance.now() + ms;
    while (!hurry && mine === run && performance.now() < until)
      await new Promise((done) => setTimeout(done, Math.min(60, until - performance.now())));
    return mine === run;
  };
  const stage = (name: string) => {
    root.dataset.stage = name;
    say(name === 'on' ? 'hint' : name);
    skip.hidden = !['bios', 'splash', 'login'].includes(name);
    hover();
  };
  const boot = async () => {
    const mine = ++run;
    hurry = false;
    const bios = $('bios');
    const [pass, welcome] = [$('pass'), $('welcome')];
    bios.textContent = pass.textContent = '';
    pass.hidden = false;
    welcome.hidden = true;
    power.setAttribute('aria-pressed', 'true');
    noises.power();
    noises.thunk();
    stage('bios');
    disk(700);

    // About 5.5 seconds: the BIOS.
    if (!(await wait(1000, mine))) return;
    if (!hurry) noises.beep();
    let said = '';
    for (const line of JSON.parse(bios.dataset.lines!) as string[]) {
      if (line.includes('{n}')) {
        for (let n = 0; n < 39936 && !hurry; n += 1536) {
          bios.textContent = said + line.replace('{n}', String(n)).replace(' OK', '');
          if (!(await wait(38, mine))) return;
        }
      } else if (line.includes(' : ')) disk(260);
      said += `${line.replace('{n}', '39936')}\n`;
      bios.textContent = said;
      if (!(await wait(line ? 235 : 60, mine))) return;
    }
    disk(5200);
    if (!(await wait(900, mine))) return;

    // About 4 seconds: Miku OS loads, and the page behind it.
    stage('splash');
    program = programs[0];
    load();
    if (!(await wait(4100, mine))) return;

    // About 3 seconds: the login.
    stage('login');
    if (!(await wait(700, mine))) return;
    for (let n = 0; n < 8; n++) {
      pass.textContent += '●';
      if (!(await wait(95, mine))) return;
    }
    pass.hidden = true;
    welcome.hidden = false;
    disk(1900);
    if (!(await wait(1500, mine))) return;

    // About 2 seconds: the desktop, then the blog opens by itself.
    noises.hello();
    desktop.hidden = taskbar.hidden = false;
    stage('on');
    if (!(await wait(1500, mine))) return;
    if (task.hidden) show();
    hurry = false;
  };
  const cut = () => {
    run++;
    busyUntil = 0;
    root.classList.remove('is-reading');
    win()?.dispatchEvent(new Event('pc:sleep'));
    closeTabs();
    unload();
    for (const el of [desktop, browser, taskbar, startMenu, menu, task]) el.hidden = true;
    closeList();
    power.setAttribute('aria-pressed', 'false');
    noises.off();
    stage('off');
  };
  const shutDown = async () => {
    const mine = ++run;
    hurry = false;
    noises.bye();
    disk(1500);
    stage('bye');
    if (await wait(1900, mine)) cut();
  };
  power.addEventListener('click', () => (root.dataset.stage === 'off' ? void boot() : cut()));
  skip.addEventListener('click', () => {
    hurry = true;
    mouse.focus({ preventScroll: true }); // the button is about to go
  });

  // ---------------------------------------------------------------- sound, saved in this browser

  const sound = $('sound');
  const key = root.dataset.saveKey;
  const setSound = (yes: boolean) => {
    noises.mute(yes);
    sound.setAttribute('aria-pressed', String(yes));
    sound.textContent = root.querySelector(`[data-k="${yes ? 'soundOn' : 'soundOff'}"]`)!.textContent;
  };
  try {
    if (key && JSON.parse(localStorage.getItem(key) ?? '{}').sound === false) setSound(false);
  } catch {
    // private mode: sound stays on
  }
  sound.addEventListener('click', () => {
    setSound(!noises.on);
    try {
      if (key) localStorage.setItem(key, JSON.stringify({ sound: noises.on }));
    } catch {
      // private mode: it lasts until the page closes
    }
  });

  new ResizeObserver(fit).observe(root);
  new IntersectionObserver(([entry]) => {
    noises.rest(!entry.isIntersecting);
    // Its box closed: a playing video stops too. Scrolling past doesn't stop one.
    if (!entry.isIntersecting && !(root.checkVisibility?.() ?? root.offsetParent))
      win()?.dispatchEvent(new Event('pc:sleep'));
  }).observe(root);
  document.addEventListener('visibilitychange', () => noises.rest(document.hidden));
  fit();
}
