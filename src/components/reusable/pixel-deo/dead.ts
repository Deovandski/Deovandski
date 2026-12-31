/**
 * pixel-deo/dead.ts: pixel Deo flat on his back with crosses for eyes, and his soul (#719), for DeadDeo. The same sprite as
 * everywhere else (sprite.ts): the body is laid on its side, the soul is drawn in ghost colours, its legs swapped for a tail.
 *
 *   import { BODY, SOUL } from './pixel-deo/dead'; // grids of colours (or null)
 */
import { render, DEFAULT_COLORS, GW, GH, type Colors } from './sprite';

type Grid = (string | null)[][];

const upright = render({ r: { hand: [4, 10] }, l: { hand: [-4, 10] }, hip: 0, lean: 0, legs: 3, eyes: 'x' }, DEFAULT_COLORS);
/** Turned a quarter: his head to the left, his boots to the right. */
export const BODY: Grid = Array.from({ length: GW }, (_, y) => Array.from({ length: GH }, (_, x) => upright[x][GW - 1 - y])).filter((row) => row.some(Boolean));

const GHOST: Colors = { hat: '#8fb4d9', hatTrim: '#f3e6a8', skin: '#eef8ff', beard: '#a9c6e4', robe: '#d3eafa', pattern: '#b4d6f0', hem: '#ffffff', boots: '#d3eafa' };
const TAIL = 40; // where the robe ends and the tail begins
export const SOUL: Grid = (() => {
  const top = render({ r: { hand: [9, 0], elbow: [5, 7], palm: true }, l: { hand: [-9, 0], elbow: [-5, 7], palm: true }, hip: 0, lean: 0, legs: 0, eyes: 'shut' }, GHOST);
  const g: Grid = [...Array.from({ length: 5 }, () => Array<string | null>(GW).fill(null)), ...top.slice(0, TAIL)];
  // A tail that thins out and curls.
  for (let k = 0; k < 14; k++) {
    const half = 9 * (1 - k / 14) ** 0.8;
    const mid = 20 + Math.sin(k / 3) * k * 0.35;
    g.push(Array.from({ length: GW }, (_, x) => (Math.abs(x - mid) <= half ? (Math.abs(x - mid) > half - 1 ? '#8fb4d9' : (x * 7 + k * 3) % 11 ? '#d3eafa' : '#b4d6f0') : null)));
  }
  // The outline in blue, not black, and a halo.
  const soft = g.map((row) => row.map((c) => (c === '#0d0b10' ? '#5f8fc0' : c === '#1b1b1b' ? '#3f6797' : c === '#b24a3a' ? '#5f8fc0' : c)));
  for (let x = 13; x <= 27; x++) for (const y of x < 15 || x > 25 ? [1] : [0, 2]) soft[y][x] = '#ffe37a';
  return soft;
})();
