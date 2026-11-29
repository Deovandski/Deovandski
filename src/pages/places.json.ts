import type { APIRoute } from 'astro';
import { travelPlacesData } from '../lib/travelData';

// The travel map's pins and photos, fetched by TravelerFacet.astro when the Traveler tab first opens.
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await travelPlacesData()), { headers: { 'Content-Type': 'application/json' } });
