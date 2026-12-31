// The Anime tab's data, in one place (#396): my MyAnimeList list (content/anime/mal.json, refreshed with `npm run mal`, #394)
// and my top 39 (content/anime/top39.md). Taste DNA (AnimeFacet.astro) and the ▶ Play game (Deo vs. the Crowd, Gimmick.astro)
// both read from here, so a refresh or an edit shows in both.
import malData from '../../content/anime/mal.json';
import seriesMap from '../../content/anime/top39-series.json';
import { loadRankedList } from './ranking';

export type Show = {
  id: number;
  title: string;
  en?: string;
  status: 'watching' | 'completed' | 'on_hold' | 'dropped' | 'plan';
  score?: number;
  eps: number;
  of?: number;
  type?: string;
  year?: number;
  genres?: string[];
  demo?: string;
  mal?: number;
  studios?: string[];
  finished?: string;
};

export const shows = malData.anime as Show[];
export const malUser = malData.user;
export const malExported = malData.exported;
export const counts = malData.counts;

const byId = new Map(shows.map((s) => [s.id, s]));
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

// ---------------------------------------------------------------- my top 39, matched to the list

export type TopEntry = {
  rank: number;
  name: string;
  description?: string;
  ids: number[];
  you: number | null;
  mal: number | null;
};

/** A top 39 title is "Romaji (English)" or one name. It matches a show whose MAL title is the Romaji, or whose English
 *  title is the English. Entries that are a whole series are linked by hand in content/anime/top39-series.json. */
function match(name: string): number[] {
  const series = (seriesMap as Record<string, unknown>)[name];
  if (Array.isArray(series)) return series.filter((id): id is number => typeof id === 'number' && byId.has(id));
  const m = name.match(/^(.*?)\s*\((.*)\)$/);
  const romaji = norm(m ? m[1] : name);
  const english = norm(m ? m[2] : name);
  return shows
    .filter((s) => norm(s.title) === romaji || norm(s.title) === norm(name) || (s.en && norm(s.en) === english))
    .map((s) => s.id);
}

export const top39: TopEntry[] = loadRankedList('content/anime/top39.md').map((item) => {
  const ids = match(item.name);
  if (!ids.length) {
    throw new Error(
      `content/anime/top39.md: "${item.name}" (#${item.rank}) matches no show in content/anime/mal.json. ` +
        'Write its title like MyAnimeList does ("Romaji (English)"), or link it in content/anime/top39-series.json.',
    );
  }
  const scored = ids.map((id) => byId.get(id)!);
  const you = avg(scored.map((s) => s.score).filter((x): x is number => !!x));
  const mal = avg(scored.map((s) => s.mal).filter((x): x is number => !!x));
  return { rank: item.rank, name: item.name, description: item.description, ids, you, mal };
});

/** For the game: which top 39 entry a show belongs to, if any. */
export const topById = new Map<number, TopEntry>();
for (const t of top39) for (const id of t.ids) if (!topById.has(id)) topById.set(id, t);

// ---------------------------------------------------------------- Taste DNA

const completed = shows.filter((s) => s.status === 'completed');
const scored = shows.filter((s) => s.score);
const tally = (xs: string[]) => {
  const m = new Map<string, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

export const taste = {
  completed: completed.length,
  episodes: counts.episodes,
  onHold: counts.on_hold,
  watching: counts.watching,
  plan: counts.plan,
  total: counts.total,
  scored: scored.length,
  movies: completed.filter((s) => s.type === 'Movie').length,
  /** My average score, and MAL's average on the same shows. */
  you: avg(scored.map((s) => s.score!))!,
  crowd: avg(scored.filter((s) => s.mal).map((s) => s.mal!))!,
  /** Completed shows per genre, most first. */
  genres: tally(completed.flatMap((s) => s.genres ?? [])),
  /** Genres with at least 15 scored shows: my average against MAL's, same shows. */
  genreScores: tally(scored.flatMap((s) => s.genres ?? []))
    .filter(([, n]) => n >= 15)
    .map(([g, n]) => {
      const inG = scored.filter((s) => s.genres?.includes(g) && s.mal);
      return { genre: g, n, you: avg(inG.map((s) => s.score!))!, crowd: avg(inG.map((s) => s.mal!))! };
    })
    .sort((a, b) => b.you - b.crowd - (a.you - a.crowd)),
  /** Completed shows by demographic; shows MAL lists none for go under "none". */
  demos: tally(completed.map((s) => s.demo ?? 'none')),
  /** Completed shows by format: TV, Movie, OVA, Special (with TV Special), ONA, and the rest as Other. */
  formats: tally(
    completed.map((s) => {
      const t = s.type ?? 'Other';
      if (t === 'TV Special') return 'Special';
      return ['TV', 'Movie', 'OVA', 'Special', 'ONA'].includes(t) ? t : 'Other';
    }),
  ),
  /** Completed shows by the decade they first aired, oldest first. */
  decades: tally(completed.filter((s) => s.year).map((s) => `${Math.floor(s.year! / 10) * 10}s`)).sort((a, b) =>
    a[0].localeCompare(b[0]),
  ),
  /** How many shows got each score, 10 down to 1. */
  scores: Array.from({ length: 10 }, (_, i) => 10 - i).map(
    (n) => [String(n), scored.filter((s) => s.score === n).length] as [string, number],
  ),
};

// ---------------------------------------------------------------- the game

export type Duel = { id: number; name: string; sub: string; ref: number; value: number; top?: number };

/** Every show I scored that MAL also has an average for. The game picks from these. */
export const duels: Duel[] = scored
  .filter((s) => s.mal)
  .map((s) => ({
    id: s.id,
    name: s.title,
    sub: [s.en && s.en !== s.title ? s.en : null, s.type, s.year].filter(Boolean).join(' · '),
    ref: s.mal!,
    value: s.score!,
    top: topById.get(s.id)?.rank,
  }));
