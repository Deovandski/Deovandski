// Gifts from "Influencer Deo" (#579): the old social videos Deo resurfaced as unlisted YouTube videos, one list for
// every place that shows them. Each tab that holds one reads it from here (the "A gift from “Influencer Deo”" sections
// on Author, Fishing, 初音ミク, Painting/Drawing and Theater & Opera › Participated, the Ridin' with Peeta Short on Cycling, the Singapore flight on
// Aviation), and the Influencer tab's "Gifts from Influencer Deo" lists them all with the tab each lives on.
//
//   id      the YouTube id (youtube.com/shorts/<id> or youtu.be/<id>).
//   title   the video's name, as the player shows it.
//   facet   the tab it lives on (an id in src/lib/facets.ts); the Influencer list shows that tab's icon and name.
//   hash    where the Influencer list's link lands: the gift's own section, heading or sub-tab on that tab.
//   short   a YouTube Short (9:16), and ratio when it isn't 9:16 (Ridin' with Peeta is square).
export interface InfluencerVideo {
  id: string;
  title: string;
  facet: string;
  hash: string;
  short?: boolean;
  ratio?: '16:9' | '9:16' | '1:1';
}

export const INFLUENCER_VIDEOS: InfluencerVideo[] = [
  { id: 'M02y93MtIwY', title: 'Anime Fargo 2024 Opening Ceremony', facet: 'author', hash: '#author-gift', short: true },
  { id: 'uC_iUYgBuWE', title: 'Anime Fargo 2024 After Dark Panel', facet: 'author', hash: '#author-gift', short: true },
  { id: 'QprnoS8PatE', title: 'Capt. Deovandski – Flight Experience Singapore', facet: 'aviation', hash: '#aviation-video' },
  { id: 'Ez7ppSYdJmI', title: "Ridin' with Peeta", facet: 'cycling', hash: '#cycling-peeta', short: true, ratio: '1:1' },
  { id: 'JVSZyPdvjwI', title: 'Fishing, influencer style', facet: 'fishing', hash: '#fishing-gift', short: true },
  { id: 'qKd4PzPhbW0', title: 'Miku Expo 2024', facet: 'miku', hash: '#miku-gift', short: true },
  { id: 'LCINp0T8LzY', title: 'Miku Expo 2026', facet: 'miku', hash: '#miku-gift', short: true },
  { id: '_CXDfs6LjcQ', title: 'Post-Modern Explosive Deo', facet: 'painting', hash: '#painting-gift' },
  { id: 'Qr3Fjz5ma8Y', title: 'The Book That Goes Wrong', facet: 'theater', hash: '#theater-participated', short: true },
];

/** The videos on one tab, in list order. */
export const giftsOn = (facet: string) => INFLUENCER_VIDEOS.filter((v) => v.facet === facet);

/** One video's YouTube props, by id; the build stops if the id isn't in the list. */
export function influencerVideo(id: string) {
  const v = INFLUENCER_VIDEOS.find((x) => x.id === id);
  if (!v) throw new Error(`influencerGifts: ${id} isn't in INFLUENCER_VIDEOS.`);
  return { id: v.id, title: v.title, short: v.short, ratio: v.ratio };
}
