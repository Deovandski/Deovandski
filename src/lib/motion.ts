/**
 * The site's motion settings, in one place (#536): the background sky (Starfield.astro) and the home page's hero
 * (HeroCarousel, through src/pages/index.astro) both read them, and /debug/ shows them (src/pages/debug.astro).
 * Change a number here and every place that moves follows.
 *
 * The shared rules, the same for both:
 *   - off screen, or in a background browser tab: nothing moves and nothing is drawn;
 *   - a game being played (an open, visible ▶ Play FastTab, `PLAYING`): both stop;
 *   - a tab open on the home page (`TAB_OPEN` on <html>): both slow to `tabOpenPace`;
 *   - reduced motion (the visitor's system setting): both stand still, and neither easter egg shows.
 */
export const MOTION = {
  /** Both easter eggs, Shooting Deo in the sky and the hero's hype comments: 1 chance in this many. */
  eggOdds: 39,
  /** How fast things go while a tab is open on the home page: 0.12 is about 8 times slower. */
  tabOpenPace: 0.12,

  /** The background sky (Starfield.astro). */
  stars: {
    /** Milliseconds between frames: lively sky (home page and tabs), calm sky (other pages), slowed sky. */
    livelyFrameMs: 33,
    calmFrameMs: 50,
    slowFrameMs: 100,
    /** The gap between two shooting stars on the lively sky, in milliseconds: at least min, at most min + spread. */
    meteorGapMinMs: 2500,
    meteorGapSpreadMs: 3500,
  },

  /** The King of Hues hero on the home page (HeroCarousel, with FishingDeo in the middle). */
  hero: {
    /** How fast the two photo strips slide, in CSS pixels a second (Deo, #536: 39). */
    stripSpeed: 39,
    /** Light pulses sent along the traces to the King, per second (Deo, #536: 3). */
    pulsesPerSecond: 3,
    /** How long one pulse takes to travel its trace, in seconds. */
    pulseSeconds: 2.8,
    /** Traces on each side of the King. */
    tracesPerSide: 5,
    /** Milliseconds between two frames of the King fishing (he keeps the strips' pace: slow with a tab open, still in a game). */
    fishingFrameMs: 66,
    /** How often the hype comments roll their 1 in `eggOdds`, in milliseconds (3.9 s: about one show every 2½ minutes). */
    eggEveryMs: 3900,
    /** How long one comment takes to cross the hero, in seconds. */
    commentSeconds: 7,
  },
} as const;

/** The selector for a game being played: an open ▶ Play FastTab (checked for visibility too). */
export const PLAYING = 'details[data-gimmick-id][open]';
/** The attribute HomeFacets sets on <html> while a tab is open. */
export const TAB_OPEN = 'data-tab-open';
/** The events after which both check again whether a game is playing or a tab is open. */
export const MOTION_EVENTS = ['gimmick:state', 'facet:state', 'tabchange'] as const;
