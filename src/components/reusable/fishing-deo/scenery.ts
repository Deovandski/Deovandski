/**
 * fishing-deo/scenery.ts: what sometimes turns up behind FishingDeo, from Sinoi the Fisherman's home screen
 * (game/data/menu_events.json there, #702): the True Sanbi King's shadow on the horizon, a Winga with a letter, a Sanbi
 * leaping, a Dugoshi coming up for air, a Fihi's spark, a Kumurso's green glow, a bottle drifting by and a small boat.
 *
 * Loaded only the first time one turns up. scenery.png is cut from the game's menu/menu_<event>.png sheets, and
 * scenery.json says where each cut is ([x, y, w, h]) and, frame by frame, which one shows and where ([sprite, x, y], or
 * null), in the same coordinates as scene.ts. Some were moved, since this picture shows less of the sea than a phone.
 */
import sheet from './scenery.png?inline';
import data from './scenery.json';

type Frame = [sprite: number, x: number, y: number] | null;
const events = data.events as unknown as Record<string, { ms: number; frames: Frame[] }>;

/** Starts one (`id`, or any of them): a function that gives what to draw `s` seconds in, and null once it's over. */
export async function turnUp(id = '') {
  const image = new Image();
  image.src = sheet;
  await image.decode();
  const ids = Object.keys(events);
  const { ms, frames } = events[id] ?? events[ids[Math.floor(Math.random() * ids.length)]];
  return (s: number) => {
    const i = Math.floor((s * 1000) / ms);
    if (i >= frames.length) return null;
    const frame = frames[i];
    if (!frame) return { image, key: '', from: null, x: 0, y: 0 };
    return { image, key: frame.join(), from: data.sprites[frame[0]], x: frame[1], y: frame[2] };
  };
}
