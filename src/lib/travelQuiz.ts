// The Traveler tab's game (Where in the World Was Deo?, #290): every place as an answer. The questions, every travel
// photo, come from the map's own /places.json (travelData.ts), fetched when the game is on screen (#628). Words
// (chatter, facts) live in content/travel-quiz.json.
import { loadPlaces } from './travel';
import quiz from '../../content/travel-quiz.json';

export function travelQuiz() {
  const places = loadPlaces();
  const answers = places.map((p) =>
    p.sub
      ? { key: p.key, name: p.sub, within: p.countryName, group: p.country }
      : { key: p.key, name: p.name, group: p.country },
  );
  const keys = new Set([...places.map((p) => p.key), ...places.map((p) => p.country)]);
  return { answers, chatter: quiz.chatter, facts: quiz.facts.filter((f) => keys.has(f.key)) };
}
