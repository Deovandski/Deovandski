import type { APIRoute } from 'astro';
import { SITE_DESCRIPTION } from '../lib/site';

// The web app manifest: what Android (and desktop Chrome) need to install the site as an app.
// Every address starts with the base path (/Deovandski/ on GitHub Pages), so it's built here, not in public/.
// Long-pressing the installed app's icon shows the shortcuts: Tracker → /tracker/ first (#554, Deo's daily Inspection
// check), then QR Code → /qr/, Playground → /playground/ and Survival guide → /survival/ (#344).
export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const manifest = {
    id: base,
    name: "Deovandski's Blog",
    short_name: 'Deovandski',
    description: SITE_DESCRIPTION,
    start_url: base,
    scope: base,
    display: 'standalone',
    background_color: '#070b1f',
    theme_color: '#070b1f',
    icons: [
      { src: `${base}icons/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: `${base}icons/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: `${base}icons/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      {
        name: 'Tracker',
        short_name: 'Tracker',
        description:
          'The Going out, AM Gym and Sleep checklists, the GitHub Tracker and the Translation Trackers (works offline)',
        url: `${base}tracker/`,
        icons: [{ src: `${base}icons/shortcut-tracker-96.png`, sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'QR Code',
        short_name: 'QR Code',
        description: 'QR codes for sharing contact info (works offline)',
        url: `${base}qr/`,
        icons: [{ src: `${base}icons/shortcut-qr-96.png`, sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Playground',
        short_name: 'Playground',
        description: 'Every game and toy from the tabs (works offline)',
        url: `${base}playground/`,
        icons: [{ src: `${base}icons/shortcut-playground-96.png`, sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Survival guide',
        short_name: 'Survival',
        description: 'The survival guide (works offline)',
        url: `${base}survival/`,
      },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), { headers: { 'Content-Type': 'application/manifest+json' } });
};
