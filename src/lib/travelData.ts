import { getImage } from 'astro:assets';
import { loadPlaces } from './travel';
import { photoDate } from './photoDate';

// The travel map's pins and their photos (full 1800px and 360px thumbs, plus the day each was taken), served as
// /places.json (src/pages/places.json.ts) and fetched when the Traveler tab first opens, so the ~100 KB of it isn't
// written into every copy of the home page.
export async function travelPlacesData() {
  const places = loadPlaces();
  return Promise.all(
    places.map(async (c) => ({
      key: c.key,
      country: c.country,
      name: c.sub ? `${c.sub}, ${c.countryName}` : c.name, // the Memory Match game shows it (the map uses the page's own, translated names)
      years: c.years ?? null,
      lat: c.lat,
      lng: c.lng,
      photos: await Promise.all(
        c.photos.map(async (p) => {
          const [full, thumb, date] = await Promise.all([
            getImage({ src: p.src, width: Math.min(1800, p.src.width), format: 'webp', quality: 72 }),
            getImage({ src: p.src, width: Math.min(360, p.src.width), format: 'webp', quality: 70 }),
            photoDate(p.path, p.file), // read from the original, before resizing drops the metadata
          ]);
          return {
            full: full.src,
            thumb: thumb.src,
            w: full.attributes.width ?? p.src.width,
            h: full.attributes.height ?? p.src.height,
            date,
          };
        }),
      ),
    })),
  );
}
