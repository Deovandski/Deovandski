// Every interactive gimmick on the site, in one list. The home page reads it for each tab's ▶ Play button
// (src/components/GimmickPlay.astro), and the Playground page (/playground/) lists them all as FastTabs, in two sections:
// first the ones with no facet (no `tab`), then the ones linked to a facet.
// To add one: a row here, its component in src/components/Gimmick.astro, and <GimmickPlay tab="…" /> in its panel.
//
// id       the gimmick's anchor and save-free name (/playground/#paper-plane).
// title    the FastTab header.
// tab      the home page tab it plays on (`#<tab>-play` opens it straight away). Leave out tab and tabName for one with no
//          facet (My old blog, #711): it's on the Playground alone, in the first section, and no tab's ▶ Play opens it.
// tabName  how the tab is called in text ("From the Aviation tab").
// inText   true for a gimmick that shows in its tab's own text instead of behind ▶ Play (Movement's planet, next to the ride
//          numbers). The tab's Play button then opens the tab's other gimmick. It's still on the Playground.
// inline   true for gimmicks that open on phones exactly as on desktop, in the FastTab under the title
//          (no full screen, no turning sideways). Leave it out and phones turn the gimmick sideways on Play.
// sideways 'only' for gimmicks that phones play sideways with no "Play upright instead" (the Holy Rite, #392).
// n        its permanent number in the Playground's share code (?open=…, #316): which FastTabs are open. Never
//          change or reuse one, or old links open the wrong games; a new gimmick takes the next free number.
//          Retired: 20 (GitHub mission control, now a FastTab on the Tracker page, #654).
type Entry = { id: string; title: string; inline?: boolean; sideways?: 'only'; n: number };
export type FacetGimmick = Entry & { tab: string; tabName: string; inText?: boolean };
export type GimmickInfo = FacetGimmick | (Entry & { tab?: undefined; tabName?: undefined });

export const GIMMICKS: GimmickInfo[] = [
  {
    id: 'around-the-world',
    title: 'Around the World in 80 Gears',
    tab: 'movement',
    tabName: 'Movement',
    inText: true,
    inline: true,
    n: 1,
  },
  { id: 'balls-farm', title: 'Balls farm', tab: 'mentor', tabName: 'Mentor', n: 2 },
  { id: 'bateia', title: 'Bateia: pan for gold', tab: 'family', tabName: 'Family', inline: true, n: 27 },
  { id: 'bomb-deck', title: 'Defuse the deck', tab: 'cardgames', tabName: 'Card Games', inline: true, n: 35 },
  {
    id: 'brain-chemistry',
    title: 'Brain Chemistry: true or false',
    tab: 'audhd',
    tabName: 'AuDHD',
    inline: true,
    n: 39,
  },
  { id: 'concentration', title: 'Concentration', tab: 'boardgames', tabName: 'Board Games', n: 31 },
  { id: 'create-a-spud', title: 'Create-a-Spud', tab: 'potato', tabName: 'Potato', inline: true, n: 29 },
  { id: 'death-clock', title: 'Your death clock vs mine', tab: 'death', tabName: 'Death', n: 24 },
  { id: 'deo-vs-crowd', title: 'Deo vs. the Crowd', tab: 'anime', tabName: 'Anime', inline: true, n: 26 },
  { id: 'dice-tray', title: 'Dice tray', tab: 'dnd', tabName: 'D&D', inline: true, n: 3 },
  { id: 'dino-ambush', title: 'Dino Ambush', tab: 'gamer', tabName: 'Gamer', n: 4 },
  {
    id: 'mood-phrasebook',
    title: 'Good Mood vs Bad Mood Claude: street phrasebook',
    tab: 'multilingual',
    tabName: 'Multilingual',
    inline: true,
    n: 28,
  },
  { id: 'macro-guess', title: 'Guess the macros', tab: 'movement', tabName: 'Movement', inline: true, n: 23 },
  { id: 'holy-rite', title: 'The Holy Rite', tab: 'churrasco', tabName: 'Churrasco', sideways: 'only', n: 25 },
  {
    id: 'sinoi-play',
    title: 'Play Sinoi the Fisherman!',
    tab: 'gamedev',
    tabName: 'Game Developer',
    inline: true,
    n: 33,
  },
  {
    id: 'hoow-playground',
    title: 'Visit the #HusbandOutWorld Playground!',
    tab: 'author',
    tabName: 'Author',
    inline: true,
    n: 22,
  },
  { id: 'field-kit', title: 'Field kit', tab: 'camping', tabName: 'Camping/Hiking', inline: true, n: 21 },
  { id: 'drum-kit', title: 'Drum kit', tab: 'musician', tabName: 'Musician', n: 5 },
  { id: 'ecchi-meter', title: 'Ecchi-meter', tab: 'lust', tabName: 'Lust', n: 6 },
  { id: 'ice-fishing', title: 'Ice fishing', tab: 'fishing', tabName: 'Fishing', inline: true, n: 7 },
  { id: 'kitkot', title: 'KitKot', tab: 'influencer', tabName: 'Influencer', inline: true, n: 8 },
  { id: 'led-painting', title: 'LED painting', tab: 'painting', tabName: 'Painting', n: 9 },
  { id: 'old-blog', title: 'My old blog', inline: true, n: 38 },
  { id: 'paper-plane', title: 'Paper plane', tab: 'aviation', tabName: 'Aviation', n: 10 },
  {
    id: 'shisa-kanko',
    title: 'Point and call (Shisa Kanko)',
    tab: 'hacks',
    tabName: 'Life Architect',
    inline: true,
    n: 34,
  },
  { id: 'perfect-egg', title: 'Cook the perfect egg', tab: 'cooking', tabName: 'Cooking', inline: true, n: 18 },
  { id: 'photo-shoot', title: 'Photo shoot', tab: 'photographer', tabName: 'Photographer', n: 17 },
  { id: 'pixel-pets', title: 'Pixel pets', tab: 'pets', tabName: 'Pets', n: 11 },
  {
    id: 'saturday-night-fever',
    title: 'Saturday Night Fever',
    tab: 'concert',
    tabName: 'Concert',
    inline: true,
    n: 12,
  },
  { id: 'sticky-notes', title: 'Sticky Note Madness', tab: 'pm', tabName: 'Project Management', inline: true, n: 37 },
  { id: 'stage-fright-karaoke', title: 'Stage Fright Karaoke', tab: 'theater', tabName: 'Theater & Opera', n: 30 },
  { id: 'tattoo-skin', title: 'Tattoo practice skin', tab: 'tattoo', tabName: 'Tattoo', n: 13 },
  { id: 'temple-keeper', title: 'Temple Keeper', tab: 'biomarkers', tabName: 'Biomarker Lab', n: 32 },
  { id: 'terminal-typer', title: 'Type like a hacker', tab: 'dev', tabName: 'Software Developer', inline: true, n: 19 },
  { id: 'vhs-pile', title: 'VHS pile', tab: 'botw', tabName: 'BOTW', inline: true, n: 14 },
  { id: 'would-eat', title: 'Would Deo eat it?', tab: 'foodie', tabName: 'Foodie', inline: true, n: 36 },
  {
    id: 'where-was-deo',
    title: 'Where in the World Was Deo?',
    tab: 'traveler',
    tabName: 'Traveler',
    inline: true,
    n: 15,
  },
  { id: 'whack-a-miku', title: 'Whack-a-Miku', tab: 'miku', tabName: 'Miku', inline: true, n: 16 },
];

// The share code depends on every number being unique.
const seen = new Set<number>();
for (const g of GIMMICKS) {
  if (seen.has(g.n)) throw new Error(`gimmicks.ts: number ${g.n} is used twice (${g.id})`);
  seen.add(g.n);
}

/** Is it linked to a facet? */
export const hasFacet = (g: GimmickInfo): g is FacetGimmick => g.tab !== undefined;

/** The gimmick behind a tab's ▶ Play. */
export const gimmickForTab = (tab: string) => GIMMICKS.filter(hasFacet).find((g) => g.tab === tab && !g.inText);
