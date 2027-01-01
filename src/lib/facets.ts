// The home page's facets (its tabs) and the tree they sit in: Deo, then branch, then facet, then sub-tab (#296).
// One source for the home page (src/components/HomeFacets.astro) and each tab's own page (src/pages/[facet].astro, #406).
// Every facet (a tab of content), A to Z. Where each one sits in the tree is decided by `branches` below.
// A facet can have sub-tabs (`subs`, the tree's third level, #296): 2 to 6, shown A to Z under it. Each has a `hash`, the
// link that opens it; the one whose hash is the facet's own (`#dev`) opens when the facet does. Its panel is the element
// with id `<facet>-<sub>` (dev-games) inside the facet's panel.
export type Sub = { id: string; icon: string; label: string; hash: string };
export const facets: { id: string; icon: string; label: string; sortAs?: string; subs?: Sub[] }[] = [
  { id: 'anime', icon: '🍥', label: 'Anime' },
  { id: 'audhd', icon: '🧠', label: 'AuDHD' },
  { id: 'author', icon: '✍️', label: 'Author' },
  { id: 'aviation', icon: '✈️', label: 'Aviation' },
  { id: 'biomarkers', icon: '🫀', label: 'Biomarker Lab' },
  { id: 'boardgames', icon: '♟️', label: 'Board Games' },
  { id: 'botw', icon: '📼', label: 'BOTW' },
  { id: 'camping', icon: '⛺', label: 'Camping/Hiking' },
  { id: 'cardgames', icon: '🃏', label: 'Card Games' },
  { id: 'churrasco', icon: '🥩', label: 'Churrasco' },
  {
    id: 'concert',
    icon: '🤘',
    label: 'Concert',
    subs: [
      { id: 'seen', icon: '🤘', label: 'Seen live', hash: '#concert' },
      { id: 'wishlist', icon: '📝', label: 'Wishlist', hash: '#concert-wishlist' },
    ],
  },
  { id: 'cooking', icon: '🍳', label: 'Cooking' },
  { id: 'dnd', icon: '🎲', label: 'D&D' },
  { id: 'death', icon: '💀', label: 'Death' },
  { id: 'dev', icon: '💻', label: 'Software Developer' },
  { id: 'family', icon: '👨‍👩‍👦', label: 'Family' },
  { id: 'fishing', icon: '🎣', label: 'Fishing' },
  { id: 'foodie', icon: '🍽️', label: 'Foodie' },
  { id: 'gamedev', icon: '👾', label: 'Game Developer' },
  { id: 'gamer', icon: '🎮', label: 'Gamer' },
  { id: 'hacks', icon: '📐', label: 'Life Architect' },
  { id: 'miku', icon: '🎤', label: '初音ミク', sortAs: 'Hatsune Miku' },
  { id: 'influencer', icon: '📣', label: 'Influencer' },
  { id: 'lust', icon: '❤️‍🔥', label: 'Lust' },
  { id: 'pm', icon: '📋', label: 'Project Management' },
  { id: 'mentor', icon: '🔥', label: 'Mentor' },
  { id: 'movement', icon: '🏃', label: 'Movement' },
  { id: 'multilingual', icon: '🗣️', label: 'Multilingual' },
  { id: 'musician', icon: '🎶', label: 'Musician' },
  { id: 'painting', icon: '🖌️', label: 'Painting/Drawing' },
  { id: 'pets', icon: '🐾', label: 'Pets' },
  { id: 'photographer', icon: '📷', label: 'Photographer' },
  {
    id: 'potato',
    icon: '🥔',
    label: 'Potato',
    subs: [
      { id: 'movies', icon: '🎬', label: 'Movies', hash: '#potato-movies' },
      { id: 'tv', icon: '📺', label: 'TV shows', hash: '#potato' },
    ],
  },
  { id: 'tattoo', icon: '🖋️', label: 'Tattoo' },
  {
    id: 'theater',
    icon: '🎭',
    label: 'Theater & Opera',
    subs: [
      { id: 'participated', icon: '🌟', label: 'Participated', hash: '#theater-participated' },
      { id: 'seen', icon: '🎭', label: 'Seen live', hash: '#theater' },
      { id: 'wishlist', icon: '📝', label: 'Wishlist', hash: '#theater-wishlist' },
    ],
  },
  { id: 'traveler', icon: '🗺️', label: 'Traveler' },
];

// The facet tree: Deo → branch → facet → sub-tab (the third level only where a facet lists `subs`).
// Visitors see both levels A to Z (#280): the branches by label, and the facets inside each branch by label. The code
// below sorts them, so the order of these lists doesn't matter; they're kept A to Z anyway so they read the same.
// No facet opens by default: visitors grow a branch, then pick a facet.
export const branches = [
  {
    id: 'craft',
    icon: '💼',
    label: 'Craft',
    blurb: 'What Deo builds, writes, shares and manages, games and life included.',
    facets: ['author', 'dev', 'gamedev', 'hacks', 'influencer', 'pm'],
  },
  {
    id: 'explorer',
    icon: '🌏',
    label: 'Explorer',
    blurb: 'Where Deo goes, what he eats there, and the languages he speaks.',
    facets: ['camping', 'fishing', 'foodie', 'multilingual', 'photographer', 'traveler'],
  },
  {
    id: 'frontrow',
    icon: '🎟️',
    label: 'Front Row',
    blurb:
      'What Deo watches: live shows, the diva herself, anime, and the movies and TV worth (or not worth) the time.',
    facets: ['anime', 'botw', 'concert', 'miku', 'potato', 'theater'],
  },
  {
    id: 'hearth',
    icon: '🏡',
    label: 'Hearth',
    blurb: 'Family, pets, flying, the grill, the kitchen, and the body that carries it all.',
    facets: ['aviation', 'biomarkers', 'churrasco', 'cooking', 'family', 'pets'],
  },
  {
    id: 'philosophy',
    icon: '🧭',
    label: 'Philosophy',
    blurb: 'How Deo thinks: mortality, mentoring, discipline, desire and ink.',
    facets: ['audhd', 'death', 'lust', 'mentor', 'movement', 'tattoo'],
  },
  {
    id: 'play',
    icon: '🕹️',
    label: 'Play',
    blurb: 'Games at the table and on the screen, cards included, plus the music and art Deo makes for fun.',
    facets: ['boardgames', 'cardgames', 'dnd', 'gamer', 'musician', 'painting'],
  },
];

// Every facet must sit in exactly one branch, and a branch holds at most 6 (one row of the tree).
{
  const placed = branches.flatMap((b) => b.facets);
  const missing = facets.filter((f) => !placed.includes(f.id)).map((f) => f.id);
  const unknown = placed.filter((id) => !facets.some((f) => f.id === id));
  const twice = placed.filter((id, i) => placed.indexOf(id) !== i);
  const tooBig = branches.filter((b) => b.facets.length > 6).map((b) => b.id);
  if (missing.length || unknown.length || twice.length || tooBig.length) {
    throw new Error(
      `Facet tree: missing ${missing}, unknown ${unknown}, listed twice ${twice}, over 6 facets ${tooBig}`,
    );
  }
  // Sub-tabs: 2 to 6 per facet, one of them opened by the facet's own link, and every link used once.
  const hashes = facets.flatMap((f) => [
    `#${f.id}`,
    ...(f.subs ?? []).filter((s) => s.hash !== `#${f.id}`).map((s) => s.hash),
  ]);
  const badSubs = facets
    .filter(
      (f) =>
        f.subs &&
        (f.subs.length < 2 ||
          f.subs.length > 6 ||
          f.subs.filter((s) => s.hash === `#${f.id}`).length !== 1 ||
          new Set(f.subs.map((s) => s.id)).size !== f.subs.length),
    )
    .map((f) => f.id);
  const twiceHash = hashes.filter((h, i) => hashes.indexOf(h) !== i);
  if (badSubs.length || twiceHash.length) {
    throw new Error(
      `Facet tree: sub-tabs need 2 to 6, one opened by #<facet>, unique ids (${badSubs}); links used twice: ${twiceHash}`,
    );
  }
}
export const facetById = new Map(facets.map((f) => [f.id, f]));
// A to Z by the English label (what the tab shows), ignoring case, accents, emoji and punctuation, so "D&D" sorts as
// "dd" and "Painting/Drawing" as "paintingdrawing". A label in another script sorts by its `sortAs` (初音ミク as Hatsune Miku).
export const alphaKey = (x: { label: string; sortAs?: string }) =>
  (x.sortAs ?? x.label)
    .normalize('NFD')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .toLowerCase();
export const byAlpha = <T extends { label: string; sortAs?: string }>(a: T, b: T) =>
  alphaKey(a).localeCompare(alphaKey(b), 'en');
export const tree = [...branches].sort(byAlpha).map((b) => ({
  ...b,
  items: b.facets
    .map((id) => facetById.get(id)!)
    .sort(byAlpha)
    .map((f) => ({ ...f, subs: f.subs ? [...f.subs].sort(byAlpha) : undefined })),
}));

/** The branch a facet sits in. */
export const branchOf = (facetId: string) => branches.find((b) => b.facets.includes(facetId))!;
