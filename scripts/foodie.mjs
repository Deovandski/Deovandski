#!/usr/bin/env node
// Foodie tab data pull (#456): reads Deo's Google Takeout (Maps + Maps (your places)) and writes the trimmed
// content/foodie/reviews.json the Foodie tab draws from. Run it now and then, on the PC that has the export:
//
//   npm run foodie -- "C:\Users\Deova\Downloads\Takeout"
//   node scripts/foodie.mjs <Takeout folder> [--out content/foodie/reviews.json]
//
// What it keeps (and nothing else):
//   - the number of reviews, and of food reviews (a review counts as food when Google's restaurant questions came with
//     it: a Food rating, a Meal type or an Order type; hotels answer "Rooms" instead);
//   - for each food review: the month, the stars, the Food / Service / Atmosphere ratings, the price per person band,
//     dine in or take out, the meal, the country, and the place's position rounded to 2 decimals (about 1 km) for the
//     tab's map;
//   - the number of Maps photos and videos, and the sum of their views.
// What it never keeps: place names, review text, addresses, Google Maps links, the photos or their positions, the
// "Saved" lists, "My labeled places" (home), or anything about other people. Only Deo's top 10 places are named on the
// site, and those come from content/foodie/top10.json, written by hand.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const root = args.find((a) => !a.startsWith('--'));
const outArg = args.indexOf('--out');
const out = outArg >= 0 ? args[outArg + 1] : 'content/foodie/reviews.json';
if (!root) {
  console.error('Usage: node scripts/foodie.mjs <Takeout folder> [--out content/foodie/reviews.json]');
  process.exit(1);
}

const reviewsFile = path.join(root, 'Maps (your places)', 'Reviews.json');
if (!fs.existsSync(reviewsFile)) {
  console.error(`No reviews at ${reviewsFile}. Export "Maps (your places)" from takeout.google.com.`);
  process.exit(1);
}
const features = JSON.parse(fs.readFileSync(reviewsFile, 'utf8')).features ?? [];

const round2 = (n) => Math.round(n * 100) / 100;
const food = [];
for (const f of features) {
  const p = f.properties ?? {};
  const q = Object.fromEntries((p.questions ?? []).map((x) => [x.question, x.selected_option ?? x.rating ?? null]));
  if (!('Food' in q || 'Meal type' in q || 'Order type' in q)) continue;
  const [lon, lat] = f.geometry?.coordinates ?? [0, 0];
  food.push({
    month: String(p.date ?? '').slice(0, 7),
    stars: p.five_star_rating_published ?? null,
    food: typeof q.Food === 'number' ? q.Food : null,
    service: typeof q.Service === 'number' ? q.Service : null,
    atmosphere: typeof q.Atmosphere === 'number' ? q.Atmosphere : null,
    price: q['Price per person'] ?? null,
    order: q['Order type'] ?? null,
    meal: q['Meal type'] ?? null,
    country: p.location?.country_code ?? null,
    at: lat || lon ? [round2(lat), round2(lon)] : null,
  });
}
food.sort((a, b) => a.month.localeCompare(b.month));

// Photo views: every photo's own .json beside it in Maps/Photos and videos/ has imageViews.
let photos = 0;
let views = 0;
const photoDir = path.join(root, 'Maps', 'Photos and videos');
if (fs.existsSync(photoDir)) {
  for (const name of fs.readdirSync(photoDir)) {
    if (!name.endsWith('.json')) continue;
    try {
      const d = JSON.parse(fs.readFileSync(path.join(photoDir, name), 'utf8'));
      photos += 1;
      views += Number(d.imageViews) || 0;
    } catch {
      /* a broken sidecar file is skipped */
    }
  }
}

const result = {
  pulled: new Date().toISOString().slice(0, 10),
  source: 'Google Takeout: Maps (your places) › Reviews.json, Maps › Photos and videos',
  reviews: { all: features.length, food: food.length },
  photos: { count: photos, views },
  food,
};
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(result, null, 1) + '\n');
console.log(`foodie: ${features.length} reviews, ${food.length} food reviews, ${photos} photos with ${views.toLocaleString('en-US')} views → ${out}`);
