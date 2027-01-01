// Gifts from "Influencer Deo" (#579): the old social videos Deo resurfaced as unlisted YouTube videos, one list for
// every place that shows them. Each tab that holds one reads it from here (the "A gift from “Influencer Deo”" sections
// on Author, Fishing, 初音ミク, Painting/Drawing, Pets and Theater & Opera › Participated, the Ridin' with Peeta Short on Movement, the Singapore flight on
// Aviation), and the Influencer tab's "Gifts from Influencer Deo" lists them all with the tab each lives on.
//
//   id      the YouTube id (youtube.com/shorts/<id> or youtu.be/<id>).
//   title   the video's name, as the player shows it.
//   facet   the tab it lives on (an id in src/lib/facets.ts); the Influencer list shows that tab's icon and name.
//   hash    where the Influencer list's link lands: the gift's own section, heading or sub-tab on that tab.
//   short   a YouTube Short (9:16), and ratio when it isn't 9:16 (Ridin' with Peeta is square).
//   pets    only on the Pets tab (#653): whose photos it sits under, by id in PETS (src/lib/pets.ts). A video with two
//           pets names both and shows under each. Its hash is one of theirs, like #pets-peeta. The pet's section appears
//           with its first video:
//           { id: '…', title: '…', facet: 'pets', hash: '#pets-peeta', short: true, pets: ['peeta', 'fluffy'] }
import { PETS } from './pets';

export interface InfluencerVideo {
  id: string;
  title: string;
  facet: string;
  hash: string;
  short?: boolean;
  ratio?: '16:9' | '9:16' | '1:1';
  pets?: string[];
}

export const INFLUENCER_VIDEOS: InfluencerVideo[] = [
  { id: 'M02y93MtIwY', title: 'Anime Fargo 2024 Opening Ceremony', facet: 'author', hash: '#author-gift', short: true },
  { id: 'uC_iUYgBuWE', title: 'Anime Fargo 2024 After Dark Panel', facet: 'author', hash: '#author-gift', short: true },
  {
    id: 'QprnoS8PatE',
    title: 'Capt. Deovandski – Flight Experience Singapore',
    facet: 'aviation',
    hash: '#aviation-video',
  },
  {
    id: 'Ez7ppSYdJmI',
    title: "Ridin' with Peeta",
    facet: 'movement',
    hash: '#movement-peeta',
    short: true,
    ratio: '1:1',
  },
  { id: 'JVSZyPdvjwI', title: 'Fishing, influencer style', facet: 'fishing', hash: '#fishing-gift', short: true },
  { id: 'qKd4PzPhbW0', title: 'Miku Expo 2024', facet: 'miku', hash: '#miku-gift', short: true },
  { id: 'LCINp0T8LzY', title: 'Miku Expo 2026', facet: 'miku', hash: '#miku-gift', short: true },
  { id: '_CXDfs6LjcQ', title: 'Post-Modern Explosive Deo', facet: 'painting', hash: '#painting-gift' },
  {
    id: '5hToUg-dI9s',
    title: 'Monster under the bed',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: 'mkRsPJHW-FU',
    title: 'Waking Peeta for a walk',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  { id: '7jgA15qDRMw', title: 'Clingy Cat', facet: 'pets', hash: '#pets-peeta', short: true, pets: ['peeta'] },
  {
    id: 'JQSksI1388E',
    title: 'Playing Oblivion with Peeta',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: '7zYdtonpdms',
    title: 'Car ride with Peeta!',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: 'fz1zUHD10o0',
    title: 'Back from traveling!',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: 'tOrQlzu4fr4',
    title: 'Peeta wants to go to the gym too!',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: 'KMlSgNd7e9I',
    title: 'Usual Peeta Shenanigans',
    facet: 'pets',
    hash: '#pets-peeta',
    short: true,
    pets: ['peeta'],
  },
  {
    id: 'Qr3Fjz5ma8Y',
    title: 'The Book That Goes Wrong',
    facet: 'theater',
    hash: '#theater-participated',
    short: true,
  },
];

// A Pets video with no pet, or a misspelled one, would show nowhere on its tab, so the build stops instead.
const petIds = PETS.filter((p) => !p.banners).map((p) => p.id);
for (const v of INFLUENCER_VIDEOS.filter((x) => x.facet === 'pets')) {
  const named = v.pets ?? [];
  if (!named.length || named.some((p) => !petIds.includes(p)) || !named.some((p) => v.hash === `#pets-${p}`))
    throw new Error(
      `influencerGifts: "${v.title}" needs pets (${petIds.join(', ')}) and a hash of #pets-<one of them>.`,
    );
}

/** The videos on one tab, in list order; with a pet, only that pet's (#653). */
export const giftsOn = (facet: string, pet?: string) =>
  INFLUENCER_VIDEOS.filter((v) => v.facet === facet && (!pet || v.pets?.includes(pet)));

/** One video's YouTube props, by id; the build stops if the id isn't in the list. */
export function influencerVideo(id: string) {
  const v = INFLUENCER_VIDEOS.find((x) => x.id === id);
  if (!v) throw new Error(`influencerGifts: ${id} isn't in INFLUENCER_VIDEOS.`);
  return { id: v.id, title: v.title, short: v.short, ratio: v.ratio };
}
