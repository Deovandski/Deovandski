// The Foodie tab's numbers (#456), worked out once at build time from three files:
//   content/foodie/reviews.json  the data pull (`npm run foodie -- <Takeout folder>`): food reviews, no names or text
//   content/foodie/profile.json  his Google Maps profile numbers, typed in by hand
//   content/foodie/top10.json    his top 10 places, by hand (the only places named on the site; hidden while empty)
import reviews from '../../content/foodie/reviews.json';
import profile from '../../content/foodie/profile.json';
import top10 from '../../content/foodie/top10.json';

type Review = (typeof reviews.food)[number];
const food: Review[] = reviews.food;

const avg = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => typeof x === 'number');
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
};
const count = <T>(xs: T[]) => {
  const m = new Map<T, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
};

/** Price bands in US dollars, cheapest first; every other currency is counted as "abroad". */
const usd = [...count(food.map((r) => r.price).filter((p): p is string => !!p && p.startsWith('$'))).entries()].sort(
  (a, b) =>
    parseInt(a[0].slice(1)) - parseInt(b[0].slice(1)) || parseInt(a[0].split('–')[1]) - parseInt(b[0].split('–')[1]),
);
const abroadPrices = food.filter((r) => r.price && !r.price.startsWith('$')).length;

const stars = count(food.map((r) => r.stars));
const meals = count(food.map((r) => r.meal));
const orders = count(food.map((r) => r.order));
const years = [...count(food.map((r) => r.month.slice(0, 4))).entries()].sort((a, b) => a[0].localeCompare(b[0]));
const countries = new Set(food.map((r) => r.country).filter(Boolean));

export const foodie = {
  pulled: reviews.pulled,
  profile,
  top10: top10.places as { name: string; city?: string; why?: string }[],
  reviews: reviews.reviews, // { all, food }
  photos: reviews.photos, // { count, views } from the export
  countries: countries.size,
  first: food[0]?.month.slice(0, 4) ?? '',
  last: food[food.length - 1]?.month.slice(0, 4) ?? '',
  /** Where he ate, for the dot map: positions are already rounded to ~1 km by the pull. */
  points: food.filter((r) => r.at).map((r) => ({ lat: r.at![0], lon: r.at![1] })),
  averages: {
    stars: avg(food.map((r) => r.stars)),
    food: avg(food.map((r) => r.food)),
    service: avg(food.map((r) => r.service)),
    atmosphere: avg(food.map((r) => r.atmosphere)),
  },
  stars: [5, 4, 3, 2, 1].map((s) => ({ stars: s, n: stars.get(s) ?? 0 })),
  meals: ['Breakfast', 'Brunch', 'Lunch', 'Dinner'].map((m) => ({ meal: m, n: meals.get(m) ?? 0 })).filter((m) => m.n),
  orders: ['Dine in', 'Take out'].map((o) => ({ order: o, n: orders.get(o) ?? 0 })).filter((o) => o.n),
  prices: usd.map(([band, n]) => ({ band, n })),
  abroadPrices,
  years: years.map(([year, n]) => ({ year, n })),
};
