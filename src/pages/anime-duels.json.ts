import type { APIRoute } from 'astro';
import { duels } from '../lib/anime';

// The shows for the Anime tab's ▶ Play, Deo vs. the Crowd (#396): every show I scored that MAL has an average for.
// A file of its own, fetched when the game first starts, so the 500-odd shows don't weigh on the home page.
// From content/anime/mal.json through src/lib/anime.ts.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify(
      duels.map(({ id, name, sub, ref, value, top }) =>
        top ? { id, name, sub, ref, value, rank: top } : { id, name, sub, ref, value },
      ),
    ),
    {
      headers: { 'Content-Type': 'application/json' },
    },
  );
