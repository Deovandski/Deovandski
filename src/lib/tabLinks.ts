/**
 * The links between tabs (#475, #499): one list, read by every see-also line (TabSeeAlso), by the Facet Charts page
 * (/facet-charts/) and by the build check (scripts/check-tab-links.mjs). A tab can point to as many tabs as it likes,
 * one line per target.
 *
 *   from   the tab the line sits in.
 *   to     the tab it points to (its icon and name come from src/lib/facets.ts).
 *   hash   optional: a spot inside that tab instead of its top (#pets-peeta, #biomarkers-exercise, #hacks-calendar-bound).
 *   lead   what More opens first: short, in Deo's voice, from his own words on the tab. A closing ":" shows as ".".
 *   after  optional: a sentence or three more.
 *
 * A pair (two tabs pointing at each other) is worked out from the list and shows ⇄ on both lines. Where each line sits
 * in its tab is up to the tab (`<TabSeeAlso from="cycling" to="gym" />`); the rules are in CLAUDE.md, "Links between
 * tabs". Keep the list grouped by `from`, A to Z.
 */
export type TabLink = { from: string; to: string; hash?: string; lead: string; after?: string };

export const TAB_LINKS: TabLink[] = [
  { from: 'author', to: 'gamedev', lead: 'But there’s more! Check out the Sinoi the Fisherman game!' },
  { from: 'botw', to: 'churrasco', lead: 'I can even make Churrasco in exchange for Spotted Cow!' },
  { from: 'cooking', to: 'churrasco', lead: 'Churrasco warrants a facet of its own!' },
  { from: 'cooking', to: 'foodie', lead: 'Eating out instead?' },
  { from: 'cycling', to: 'biomarkers', hash: '#biomarkers-exercise', lead: 'How my nights after exercise, rides included, compare with rest days.' },
  {
    from: 'cycling',
    to: 'gym',
    lead: 'Cycling is here for the same reason as the Gym:',
    after: 'AuDHD people tend to get stuck inside their own homes and fall behind socially.',
  },
  { from: 'cycling', to: 'mentor', lead: 'Cycling is my Mentor tab, applied to myself: comfort may visit me, but it will never become my god.' },
  { from: 'cycling', to: 'painting', lead: 'I was not born with high dexterity, as you can clearly see in my paintings.' },
  { from: 'cycling', to: 'pets', hash: '#pets-peeta', lead: 'Most of my watch’s other “rides” were me pushing Peeta in his stroller.' },
  { from: 'death', to: 'mentor', lead: 'I reverse-engineered my way of life from one core fact: that I will perish.' },
  {
    from: 'foodie',
    to: 'cooking',
    lead: 'Making it at home instead?',
  },
  {
    from: 'gamedev',
    to: 'gamer',
    lead: 'Where the hours actually went:',
    after: 'Truth be told, I spent way more time playing games than making my own.',
  },
  { from: 'gamer', to: 'gamedev', lead: 'I make games too, now and then:', after: 'See what I’ve cooked so far.' },
  { from: 'gym', to: 'death', lead: '2016 nearly drove me to end it all, as I talk about on the Death tab.' },
  { from: 'hacks', to: 'mentor', lead: 'The mindset behind these tools:' },
  { from: 'hacks', to: 'pm', lead: 'Life hack #1 is how I run everything, from client work to this website.' },
  {
    from: 'influencer',
    to: 'foodie',
    lead: 'The one leftover from my influencer days:',
    after:
      'It stayed because it’s useful, not me monkeying around for the algorithm. Same as this whole website: a firewall between the internet and the real human going about his day. No triangulating, no snooping, no bothering me.',
  },
  { from: 'mentor', to: 'death', lead: 'Everything on this page runs on one fact: I’m going to die, and so are you.' },
  { from: 'mentor', to: 'hacks', lead: 'The tools that put it into practice:' },
  { from: 'pm', to: 'hacks', hash: '#hacks-calendar-bound', lead: 'How I keep 5+ calendars in one place: Life hack #2, Calendar bound.' },
];

/** The line from one tab to another, or undefined. */
export const tabLink = (from: string, to: string) => TAB_LINKS.find((l) => l.from === from && l.to === to);
/** True when the two tabs point at each other. */
export const isPair = (from: string, to: string) => !!tabLink(to, from);
