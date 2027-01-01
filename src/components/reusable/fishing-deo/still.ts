/**
 * fishing-deo/still.ts: one moment of FishingDeo as a tiny PNG (a few KB), drawn while the site is built: what shows before
 * the script runs, and without JavaScript. scripts/link-preview.mjs draws the picture of a shared link with it too.
 *
 *   const src = await still(await pierPixels(pierPng), { at: 1, w: 144, h: 125 });   // a data: URL
 */
import sharp from 'sharp';
import { renderHammock } from '../pixel-deo/hammock.ts';
import { png } from '../pixel-deo/png.ts';
import { DEO, PIER, VIEW, sceneAt } from './scene.ts';

/** pier.png's colours: a function that gives the one at a spot of the game's picture, in a frame. */
export async function pierPixels(file: Buffer): Promise<(x: number, y: number, frame: number) => string | null> {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return (x, y, frame) => {
    const [px, py] = [x - PIER.x, y - PIER.y];
    if (px < 0 || py < 0 || px >= PIER.w || py >= PIER.h) return null;
    return `#${data.subarray(((frame * PIER.h + py) * info.width + px) * 3).toString('hex', 0, 3)}`;
  };
}

/** The picture `at` seconds in, `w` x `h` game pixels, around `mid` and up from `bottom`. */
export async function still(
  pier: Awaited<ReturnType<typeof pierPixels>>,
  { at = 1, w = VIEW.w, h = VIEW.h, mid = VIEW.mid, bottom = VIEW.bottom } = {},
): Promise<string> {
  const scene = sceneAt(at);
  const [left, top] = [mid - Math.floor(w / 2), bottom - h];
  const grid = Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => pier(left + x, top + y, scene.water)),
  );
  const put = (x: number, y: number, color: string | null) => {
    if (color && x >= left && y >= top && x < left + w && y < bottom) grid[y - top][x - left] = color;
  };
  for (const dot of scene.behind) put(...dot);
  renderHammock({ sway: scene.sway, awake: scene.awake, posts: 'poles', rod: true }).forEach((row, y) =>
    row.forEach((color, x) => put(DEO.x + x, DEO.y + y, color)),
  );
  for (const dot of scene.front) put(...dot);
  return png(grid);
}
