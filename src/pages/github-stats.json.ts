import stats from '../../content/pm/github-stats.json';

// The data behind GitHub mission control (RepoPulse on the Project Management tab and the Playground), fetched when it's
// first on screen, so the ~40 KB of it isn't written into those pages in every language (#628).
export const GET = () => new Response(JSON.stringify(stats), { headers: { 'Content-Type': 'application/json' } });
