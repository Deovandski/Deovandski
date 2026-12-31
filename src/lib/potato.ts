// The Potato tab's data, in one place (#414): what I've watched, written from memory (content/potato/potato.json), counted
// into genres, decades and splits for PotatoFacet.astro. Anime isn't here, Studio Ghibli included: it has its own tab.
// The build stops on a genre that isn't in GENRES or a title missing its year, so a typo never shows up as a new genre.
import data from '../../content/potato/potato.json';

export type Title = { t: string; y: number; g: string[]; a?: boolean };
export type Series = { name: string; films: Title[] };

/** The genres a title can have (IMDb's names). Add one here before using it in potato.json. */
export const GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Biography',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'Game Show',
  'History',
  'Horror',
  'Music',
  'Mystery',
  'News',
  'Reality',
  'Sci-Fi',
  'Talk Show',
  'Thriller',
];

/** Titles whose name isn't English, so screen readers say them in the right language. */
const LANG: Record<string, string> = { 'El Chavo del Ocho': 'es', 'Mamonas Assassinas: O Filme': 'pt' };

export const imdb: string = data.imdb;
const tv = data.tv as Title[];
const series = data.series as Series[];
const standalone = data.movies as Title[];

function check(where: string, list: Title[]) {
  for (const x of list) {
    if (!x.t || !Number.isInteger(x.y))
      throw new Error(`content/potato/potato.json (${where}): "${x.t}" needs a title and a year.`);
    if (!x.g?.length) throw new Error(`content/potato/potato.json (${where}): "${x.t}" needs at least one genre.`);
    for (const g of x.g) {
      if (!GENRES.includes(g)) {
        throw new Error(
          `content/potato/potato.json (${where}): "${x.t}" has the genre "${g}", which isn't in GENRES (src/lib/potato.ts).`,
        );
      }
    }
  }
}
check('tv', tv);
check('movies', standalone);
for (const s of series) {
  if (!s.films.length) throw new Error(`content/potato/potato.json: the series "${s.name}" has no films.`);
  check(`series "${s.name}"`, s.films);
}

/** A to Z: ignore case, accents, punctuation and a leading "The", "A" or "An". */
export const sortKey = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^(the|a|an)\s+/, '')
    .replace(/[^a-z0-9 ]+/g, '')
    .trim();
const byTitle = (a: Title, b: Title) => sortKey(a.t).localeCompare(sortKey(b.t)) || a.y - b.y;

export type Item = { label: string; note: string; lang?: string };
const item = (x: Title): Item => ({ label: x.t, note: String(x.y), lang: LANG[x.t] });

/** One row per group, biggest first (then A to Z), each with its titles A to Z. */
function groups(list: Title[], keys: (x: Title) => string[], order?: (a: string, b: string) => number) {
  const m = new Map<string, Title[]>();
  for (const x of list) for (const k of keys(x)) m.set(k, [...(m.get(k) ?? []), x]);
  return [...m]
    .sort(order ? (a, b) => order(a[0], b[0]) : (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([label, xs]) => ({ label, value: xs.length, items: [...xs].sort(byTitle).map(item) }));
}
const decade = (x: Title) => [`${Math.floor(x.y / 10) * 10}s`];
const span = (list: Title[]) => {
  const years = list.map((x) => x.y);
  return { from: Math.min(...years), to: Math.max(...years) };
};

const films = [...series.flatMap((s) => s.films), ...standalone];

export const potato = {
  tv: {
    count: tv.length,
    animated: tv.filter((x) => x.a).length,
    live: tv.filter((x) => !x.a).length,
    years: span(tv),
    genres: groups(tv, (x) => x.g),
    decades: groups(tv, decade, (a, b) => a.localeCompare(b)),
  },
  movies: {
    count: films.length,
    series: series.length,
    inSeries: films.length - standalone.length,
    standalone: standalone.length,
    animated: films.filter((x) => x.a).length,
    live: films.filter((x) => !x.a).length,
    years: span(films),
    genres: groups(films, (x) => x.g),
    decades: groups(films, decade, (a, b) => a.localeCompare(b)),
    /** Each film series with its films in release order, biggest series first. */
    seriesList: [...series]
      .sort((a, b) => b.films.length - a.films.length || sortKey(a.name).localeCompare(sortKey(b.name)))
      .map((s) => ({
        label: s.name,
        value: s.films.length,
        note: `${span(s.films).from}–${span(s.films).to}`,
        items: [...s.films].sort((a, b) => a.y - b.y).map(item),
      })),
  },
};
