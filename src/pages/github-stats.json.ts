import stats from '../../content/pm/github-stats.json';

// The data behind GitHub mission control (RepoPulse on the Tracker page, #654), fetched when it's
// first on screen, so the ~55 KB of it isn't written into that page in every language (#628).
export const GET = () => new Response(JSON.stringify(stats), { headers: { 'Content-Type': 'application/json' } });
