/**
 * spud/draw.ts: Create-a-Spud's potato, drawn as SVG from a plain object of settings (#416). One source for the
 * component's first picture (drawn at build time) and every redraw in the browser, and for the downloaded picture.
 *
 *   import { drawSpud, DEFAULT_SPUD, PRESETS, CONTROLS } from './spud/draw';
 *   const svgInner = drawSpud({ ...DEFAULT_SPUD, hat: 'wizard' }, 'a1');   // 'a1' keeps ids unique on the page
 *
 * CONTROLS lists every tab and control (with its English label, range or options), so the component builds its
 * sliders from it and the labels end up in the page, where they're translated. PRESETS are whole spuds.
 *
 * No imports and no DOM, so it works in a <script> or at build time. Everything is drawn in a 400 x 500 box.
 */

export type Spud = Record<string, number | string>;
type Option = { v: string; label: string; color?: string };
export type Control =
  | { key: string; label: string; type: 'range'; min: number; max: number; step: number }
  | { key: string; label: string; type: 'pick'; options: Option[] }
  | { key: string; label: string; type: 'color'; options: Option[] };
export type Tab = { id: string; label: string; controls: Control[] };

// ------------------------------------------------------------------------------------------------ palettes

const HAIR: Option[] = [
  { v: '#1d1a1f', label: 'Black' }, { v: '#3b2a20', label: 'Dark brown' }, { v: '#6b4a2f', label: 'Brown' },
  { v: '#e8c95a', label: 'Blonde' }, { v: '#b9b9b9', label: 'Grey' }, { v: '#f2f2f2', label: 'White' },
  { v: '#26306b', label: 'Navy' }, { v: '#f29ac0', label: 'Pink' }, { v: '#c2372d', label: 'Red' },
  { v: '#2f8f46', label: 'Green' }, { v: '#2bb3b1', label: 'Teal' }, { v: '#6b3fa0', label: 'Purple' },
];
const CLOTH: Option[] = [
  { v: '#c8322d', label: 'Red' }, { v: '#2f5fbf', label: 'Blue' }, { v: '#1f2a5c', label: 'Navy' },
  { v: '#f5c518', label: 'Yellow' }, { v: '#e86fb5', label: 'Pink' }, { v: '#f4f1ea', label: 'White' },
  { v: '#1f1f24', label: 'Black' }, { v: '#8a5a33', label: 'Brown' }, { v: '#2f7d3a', label: 'Green' },
  { v: '#e2b33c', label: 'Gold' }, { v: '#7a4fb5', label: 'Purple' }, { v: '#1fa3a0', label: 'Teal' },
  { v: '#8b8f99', label: 'Grey' },
];
const IRIS: Option[] = [
  { v: '#5a3a22', label: 'Brown' }, { v: '#2f6fd0', label: 'Blue' }, { v: '#2f9a4a', label: 'Green' },
  { v: '#c0312b', label: 'Red' }, { v: '#d9a520', label: 'Gold' }, { v: '#7a4fb5', label: 'Purple' },
  { v: '#1a1a1a', label: 'Black' }, { v: '#26b5c8', label: 'Teal' },
];
const MAKEUP: Option[] = [
  { v: '#c0312b', label: 'Red' }, { v: '#e86fb5', label: 'Pink' }, { v: '#7a4fb5', label: 'Purple' },
  { v: '#2f5fbf', label: 'Blue' }, { v: '#e2b33c', label: 'Gold' }, { v: '#1f1f24', label: 'Black' },
];

// Potato varieties: skin, darker spots, the inside of a sprout, and shape (width, height).
const VARIETY: Record<string, { skin: string; spot: string; w: number; h: number }> = {
  russet: { skin: '#b9875a', spot: '#7d5634', w: 1, h: 1.08 },
  gold: { skin: '#e2c068', spot: '#a8843a', w: 1.02, h: 0.98 },
  red: { skin: '#b5463e', spot: '#7a2a25', w: 1.06, h: 0.95 },
  purple: { skin: '#6b3a78', spot: '#3f1f4a', w: 1, h: 1.04 },
  sweet: { skin: '#c8693a', spot: '#8a4220', w: 0.86, h: 1.18 },
  fingerling: { skin: '#d6a96a', spot: '#9c7440', w: 0.72, h: 1.25 },
};

// ------------------------------------------------------------------------------------------------ the controls

const r = (key: string, label: string, min = 0, max = 1, step = 0.01): Control => ({ key, label, type: 'range', min, max, step });
const p = (key: string, label: string, options: [string, string][]): Control => ({
  key,
  label,
  type: 'pick',
  options: options.map(([v, l]) => ({ v, label: l })),
});
const c = (key: string, label: string, options: Option[]): Control => ({ key, label, type: 'color', options });

export const CONTROLS: Tab[] = [
  {
    id: 'race',
    label: 'Race',
    controls: [
      p('variety', 'Variety', [['russet', 'Russet'], ['gold', 'Yukon Gold'], ['red', 'Red'], ['purple', 'Purple'], ['sweet', 'Sweet potato'], ['fingerling', 'Fingerling']]),
      r('tone', 'Skin tone', -1, 1),
      r('starch', 'Starch level'),
      r('ancestry', 'Ancestral dirt'),
    ],
  },
  {
    id: 'body',
    label: 'Body',
    controls: [
      r('size', 'Size', 0.7, 1.25),
      r('width', 'Width', 0.75, 1.3),
      r('height', 'Height', 0.75, 1.3),
      r('lump', 'Lumpiness'),
      r('seed', 'Lump pattern', 1, 40, 1),
      r('tilt', 'Tilt', -12, 12, 0.1),
      r('buds', 'Potato eyes (buds)', 0, 9, 1),
      r('sprouts', 'Sprouts', 0, 5, 1),
      r('dirt', 'Dirt'),
      r('shine', 'Shine'),
    ],
  },
  {
    id: 'eyes',
    label: 'Eyes',
    controls: [
      p('eyes', 'Style', [['drawn', 'Drawn on'], ['googly', 'Googly'], ['anime', 'Big and sparkly'], ['sleepy', 'Sleepy'], ['button', 'Buttons'], ['angry', 'Narrowed']]),
      r('eyeY', 'Eye height', -1, 1),
      r('eyeGap', 'Eye spacing', 0, 1),
      r('eyeSize', 'Eye size', 0.5, 1.6),
      r('eyeTilt', 'Eye tilt', -1, 1),
      r('pupil', 'Pupil size', 0.3, 1),
      r('look', 'Looking', -1, 1),
      r('lids', 'Eyelids'),
      r('lashes', 'Lashes', 0, 4, 1),
      c('iris', 'Eye color', IRIS),
      r('sym', 'Eye symmetry', 0, 1),
    ],
  },
  {
    id: 'brows',
    label: 'Brows',
    controls: [
      p('brows', 'Style', [['none', 'None'], ['line', 'Thin line'], ['thick', 'Bushy'], ['arched', 'Arched'], ['uni', 'Unibrow']]),
      r('browY', 'Brow height', -1, 1),
      r('browAngle', 'Brow angle', -1, 1),
      r('browThick', 'Brow thickness', 0.5, 2),
    ],
  },
  {
    id: 'nose',
    label: 'Nose',
    controls: [
      p('nose', 'Shape', [['button', 'Button'], ['carrot', 'Carrot'], ['cork', 'Cork'], ['drawn', 'Drawn on'], ['big', 'Big and round'], ['none', 'None']]),
      r('noseSize', 'Nose size', 0.5, 1.8),
      r('noseY', 'Nose height', -1, 1),
    ],
  },
  {
    id: 'mouth',
    label: 'Mouth',
    controls: [
      r('mouthW', 'Mouth width', 0.4, 1.6),
      r('smile', 'Smile ↔ frown', -1, 1),
      r('open', 'Open'),
      r('mouthY', 'Mouth height', -1, 1),
      p('teeth', 'Teeth', [['none', 'None'], ['buck', 'Buck teeth'], ['full', 'Full grin'], ['tusks', 'Tusks'], ['gap', 'Gap']]),
      p('tongue', 'Tongue', [['no', 'In'], ['yes', 'Out']]),
      p('stache', 'Mustache', [['none', 'None'], ['handlebar', 'Handlebar'], ['chevron', 'Chevron'], ['pencil', 'Pencil'], ['walrus', 'Walrus']]),
      p('beard', 'Beard', [['none', 'None'], ['full', 'Full'], ['goatee', 'Goatee'], ['stubble', 'Stubble']]),
      c('beardColor', 'Facial hair color', HAIR),
    ],
  },
  {
    id: 'face',
    label: 'Extras',
    controls: [
      p('ears', 'Ears', [['none', 'None'], ['round', 'Round'], ['pointy', 'Pointy'], ['big', 'Big']]),
      p('glasses', 'Glasses', [['none', 'None'], ['round', 'Round'], ['square', 'Square'], ['aviator', 'Aviators'], ['monocle', 'Monocle']]),
      r('blush', 'Blush'),
      r('freckles', 'Freckles', 0, 12, 1),
      p('scar', 'Scar', [['none', 'None'], ['eye', 'Over the eye'], ['cheek', 'Cheek'], ['cross', 'Cross']]),
      p('patch', 'Eye patch', [['none', 'None'], ['left', 'Left'], ['right', 'Right']]),
      r('kohl', 'Eyeliner'),
      r('shadow', 'Eyeshadow'),
      c('shadowColor', 'Eyeshadow color', MAKEUP),
      r('lipstick', 'Lipstick'),
      c('lipColor', 'Lipstick color', MAKEUP),
      p('paint', 'Face paint', [['none', 'None'], ['stripes', 'War stripes'], ['dots', 'Dots'], ['tears', 'Tears']]),
    ],
  },
  {
    id: 'hair',
    label: 'Hair',
    controls: [
      p('hair', 'Hairstyle', [['none', 'None (it’s a potato)'], ['short', 'Short'], ['spiky', 'Spiky'], ['ponytail', 'Ponytail'], ['long', 'Long'], ['wavy', 'Long and wavy'], ['bob', 'Bob'], ['mohawk', 'Mohawk'], ['fringe', 'Bald with a fringe']]),
      c('hairColor', 'Hair color', HAIR),
      c('hairTip', 'Hair tips', HAIR),
      r('hairVol', 'Volume', 0.6, 1.5),
      p('ribbon', 'Ribbon', [['none', 'None'], ['red', 'Red'], ['blue', 'Blue'], ['pink', 'Pink'], ['gold', 'Gold']]),
    ],
  },
  {
    id: 'limbs',
    label: 'Limbs',
    controls: [
      p('arms', 'Arms', [['toothpick', 'Toothpicks'], ['twig', 'Twigs'], ['pipe', 'Pipe cleaners'], ['fork', 'Forks'], ['none', 'None']]),
      p('pose', 'Pose', [['wave', 'Waving'], ['down', 'Relaxed'], ['flex', 'Flexing'], ['up', 'Hands up'], ['hips', 'Hands on hips']]),
      r('armLen', 'Arm length', 0.6, 1.5),
      p('legs', 'Legs', [['toothpick', 'Toothpicks'], ['twig', 'Twigs'], ['none', 'None']]),
      r('legLen', 'Leg length', 0.4, 1.6),
      p('shoes', 'Shoes', [['none', 'Barefoot'], ['sneakers', 'Sneakers'], ['boots', 'Boots'], ['sandals', 'Sandals']]),
      c('shoeColor', 'Shoe color', CLOTH),
    ],
  },
  {
    id: 'outfit',
    label: 'Outfit',
    controls: [
      p('hat', 'Hat', [['none', 'None'], ['top', 'Top hat'], ['wizard', 'Wizard hat'], ['viking', 'Viking helmet'], ['crown', 'Crown'], ['kinghat', 'Deo’s crown hat'], ['chef', 'Chef’s hat'], ['cowboy', 'Cowboy hat'], ['beanie', 'Beanie'], ['bonnet', 'Bonnet'], ['nemes', 'Pharaoh headdress'], ['tall', 'Tall hat'], ['cap', 'General’s cap']]),
      c('hatColor', 'Hat color', CLOTH),
      p('outfit', 'Clothes', [['none', 'None'], ['robe', 'King’s robe'], ['dress', 'Dress'], ['gown', 'Gown'], ['maid', 'Maid dress'], ['vest', 'Vest'], ['overalls', 'Overalls'], ['armor', 'Armor'], ['kilt', 'Kilt'], ['boxers', 'Star boxers'], ['tank', 'Tank top and shorts'], ['apron', 'Apron'], ['cape', 'Cape']]),
      c('cloth1', 'Main color', CLOTH),
      c('cloth2', 'Trim color', CLOTH),
      p('neck', 'Neck', [['none', 'None'], ['bowtie', 'Bow tie'], ['tie', 'Tie'], ['scarf', 'Scarf'], ['gold', 'Gold collar'], ['fur', 'Fur collar'], ['bow', 'Big bow']]),
      p('hold', 'In hand', [['none', 'Nothing'], ['sign', 'Sign'], ['sword', 'Sword'], ['spear', 'Spear'], ['hammer', 'Hammer'], ['rod', 'Fishing rod'], ['spatula', 'Spatula'], ['fork', 'Fork'], ['book', 'Book'], ['mug', 'Mug'], ['wand', 'Wand']]),
      p('back', 'On the back', [['none', 'Nothing'], ['sword', 'Sword'], ['bow', 'Bow and quiver'], ['shield', 'Shield'], ['spear', 'Spear'], ['pack', 'Backpack'], ['wings', 'Wings']]),
    ],
  },
  {
    id: 'scene',
    label: 'Scene',
    controls: [
      p('bg', 'Background', [['kitchen', 'Kitchen counter'], ['farm', 'Farm'], ['stage', 'Stage'], ['night', 'Night sky'], ['sea', 'By the sea'], ['plain', 'Plain']]),
      p('stand', 'Stand', [['plate', 'Plate'], ['pedestal', 'Pedestal'], ['board', 'Cutting board'], ['none', 'None']]),
      r('light', 'Lighting'),
    ],
  },
];

export const DEFAULT_SPUD: Spud = {
  variety: 'russet', tone: 0, starch: 0.4, ancestry: 0.3,
  size: 1, width: 1, height: 1, lump: 0.35, seed: 7, tilt: 0, buds: 4, sprouts: 1, dirt: 0.2, shine: 0.4,
  eyes: 'drawn', eyeY: 0, eyeGap: 0.5, eyeSize: 1, eyeTilt: 0, pupil: 0.6, look: 0, lids: 0, lashes: 0, iris: '#5a3a22', sym: 1,
  brows: 'line', browY: 0, browAngle: 0, browThick: 1,
  nose: 'button', noseSize: 1, noseY: 0,
  mouthW: 1, smile: 0.6, open: 0.1, mouthY: 0, teeth: 'none', tongue: 'no', stache: 'none', beard: 'none', beardColor: '#3b2a20',
  ears: 'none', glasses: 'none', blush: 0.3, freckles: 0, scar: 'none', patch: 'none', kohl: 0, shadow: 0, shadowColor: '#7a4fb5', lipstick: 0, lipColor: '#c0312b', paint: 'none',
  hair: 'none', hairColor: '#3b2a20', hairTip: '#3b2a20', hairVol: 1, ribbon: 'none',
  arms: 'toothpick', pose: 'wave', armLen: 1, legs: 'toothpick', legLen: 1, shoes: 'sneakers', shoeColor: '#c8322d',
  hat: 'none', hatColor: '#1f1f24', outfit: 'none', cloth1: '#2f5fbf', cloth2: '#f4f1ea', neck: 'none', hold: 'none', back: 'none',
  bg: 'kitchen', stand: 'plate', light: 0.6,
};

const P = (name: string, set: Spud): { id: string; name: string; set: Spud } => ({ id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, set });

/** Whole spuds. The first five are generic; then Deo; then characters from #HusbandOutWorld (husbandoutworld.com),
 *  drawn from the series' character sheets. Each one starts from DEFAULT_SPUD. */
export const PRESETS = [
  P('Classic', {}),
  P('Grumpy', { smile: -0.8, brows: 'thick', browAngle: 0.8, eyes: 'angry', stache: 'walrus', beardColor: '#b9b9b9', pose: 'hips', hat: 'beanie', hatColor: '#8b8f99' }),
  P('Wizard', { hat: 'wizard', hatColor: '#7a4fb5', outfit: 'robe', cloth1: '#1f2a5c', cloth2: '#e2b33c', beard: 'full', beardColor: '#f2f2f2', stache: 'walrus', hold: 'wand', bg: 'night', eyes: 'sleepy', lids: 0.4 }),
  P('Chef', { hat: 'chef', hatColor: '#f4f1ea', outfit: 'apron', cloth1: '#f4f1ea', cloth2: '#c8322d', stache: 'handlebar', beardColor: '#1d1a1f', hold: 'spatula', neck: 'scarf' }),
  P('Fancy', { hat: 'top', hatColor: '#1f1f24', glasses: 'monocle', neck: 'bowtie', cloth1: '#1f1f24', stache: 'pencil', beardColor: '#1d1a1f', shoes: 'boots', shoeColor: '#1f1f24', bg: 'stage', pose: 'down' }),
  P('Deo', { variety: 'gold', hat: 'kinghat', hatColor: '#1c1a1d', outfit: 'robe', cloth1: '#f5c518', cloth2: '#2f5fbf', beard: 'full', beardColor: '#3b2a20', stache: 'chevron', smile: 0.9, open: 0.35, teeth: 'full', shoes: 'boots', shoeColor: '#f2b705', hold: 'fork', bg: 'stage' }),
  P('Harry', { width: 1.25, height: 0.9, outfit: 'boxers', cloth1: '#f4f1ea', cloth2: '#c8322d', hair: 'short', hairColor: '#1d1a1f', hairTip: '#1d1a1f', smile: 0.1, buds: 6, shoes: 'none', pose: 'down', bg: 'plain' }),
  P('Maiara', { variety: 'gold', hair: 'ponytail', hairColor: '#26306b', hairTip: '#6b3fa0', ribbon: 'red', outfit: 'vest', cloth1: '#8a5a33', cloth2: '#1f2a5c', eyes: 'angry', brows: 'line', browAngle: 0.7, smile: 0.25, iris: '#c0312b', pose: 'hips', shoes: 'boots', shoeColor: '#8a5a33', bg: 'sea' }),
  P('Eiri', { variety: 'gold', hair: 'bob', hairColor: '#e8c95a', hairTip: '#e8c95a', hat: 'bonnet', hatColor: '#2f5fbf', outfit: 'dress', cloth1: '#2f5fbf', cloth2: '#f5c518', neck: 'bow', eyes: 'anime', iris: '#2f9a4a', smile: 0.7, tongue: 'yes', open: 0.3, lashes: 2, blush: 0.6, shoes: 'sandals', shoeColor: '#8a5a33' }),
  P('Arukia', { variety: 'gold', hair: 'long', hairColor: '#6b4a2f', hairTip: '#6b4a2f', ribbon: 'blue', outfit: 'maid', cloth1: '#1f1f24', cloth2: '#2f5fbf', eyes: 'anime', iris: '#26b5c8', lashes: 2, smile: 0.5, hold: 'book', shoes: 'boots', shoeColor: '#1f1f24' }),
  P('Nina', { variety: 'gold', size: 0.75, hair: 'bob', hairColor: '#f29ac0', hairTip: '#7a4fb5', outfit: 'robe', cloth1: '#e86fb5', cloth2: '#2f5fbf', eyes: 'anime', iris: '#c0312b', smile: 1, open: 0.6, blush: 0.8, pose: 'up', lashes: 1, shoes: 'none' }),
  P('Neferteri', { variety: 'red', tone: -0.3, hair: 'long', hairColor: '#26306b', hairTip: '#2f5fbf', hairVol: 1.3, hat: 'crown', hatColor: '#e2b33c', outfit: 'gown', cloth1: '#1f2a5c', cloth2: '#e2b33c', neck: 'gold', kohl: 0.8, lipstick: 0.5, lipColor: '#c0312b', lashes: 3, eyes: 'drawn', smile: 0.3, pose: 'down', shoes: 'none', bg: 'stage' }),
  P('Gamal', { variety: 'red', tone: -0.4, hat: 'nemes', hatColor: '#e2b33c', outfit: 'kilt', cloth1: '#f4f1ea', cloth2: '#e2b33c', neck: 'gold', kohl: 1, eyes: 'angry', smile: -0.1, open: 0, brows: 'thick', pose: 'hips', shoes: 'sandals', shoeColor: '#e2b33c', bg: 'plain' }),
  P('Sinoi', { variety: 'russet', hair: 'fringe', hairColor: '#b9b9b9', hairTip: '#b9b9b9', eyes: 'sleepy', lids: 0.6, outfit: 'overalls', cloth1: '#2f5fbf', cloth2: '#1f2a5c', smile: 0, brows: 'thick', hold: 'rod', shoes: 'boots', shoeColor: '#1f1f24', bg: 'sea', pose: 'down' }),
  P('Kianna', { variety: 'gold', size: 1.2, width: 1.3, hair: 'wavy', hairColor: '#6b4a2f', hairTip: '#6b4a2f', hat: 'tall', hatColor: '#f4f1ea', outfit: 'gown', cloth1: '#e86fb5', cloth2: '#1f1f24', lipstick: 0.7, lipColor: '#e86fb5', blush: 0.7, smile: 0.8, lashes: 2, pose: 'hips', shoes: 'none', bg: 'stage' }),
  P('Hiromi', { variety: 'russet', hair: 'spiky', hairColor: '#1d1a1f', hairTip: '#2f8f46', outfit: 'tank', cloth1: '#1f1f24', cloth2: '#2f7d3a', scar: 'cheek', stache: 'pencil', beard: 'stubble', beardColor: '#1d1a1f', smile: 0.9, open: 0.5, teeth: 'gap', hold: 'mug', shoes: 'sandals', shoeColor: '#8a5a33', bg: 'sea' }),
  P('Clodoveu', { variety: 'red', size: 1.15, hair: 'mohawk', hairColor: '#c2372d', hairTip: '#2f8f46', outfit: 'armor', cloth1: '#2f7d3a', cloth2: '#c8322d', neck: 'fur', teeth: 'tusks', smile: 0.4, brows: 'thick', hold: 'spear', back: 'shield', shoes: 'boots', shoeColor: '#c8322d', bg: 'farm', pose: 'up' }),
  P('Lofinghy', { variety: 'russet', hair: 'short', hairColor: '#1d1a1f', hat: 'cap', hatColor: '#c8322d', outfit: 'armor', cloth1: '#c8322d', cloth2: '#8b8f99', back: 'bow', eyes: 'angry', smile: 0.2, pose: 'hips', shoes: 'boots', shoeColor: '#8b8f99' }),
];

// ------------------------------------------------------------------------------------------------ drawing

const n = (s: Spud, k: string) => Number(s[k] ?? DEFAULT_SPUD[k]);
const t = (s: Spud, k: string) => String(s[k] ?? DEFAULT_SPUD[k]);
const f = (x: number) => Math.round(x * 10) / 10;

function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let q = Math.imul(a ^ (a >>> 15), 1 | a);
    q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
    return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lighter (amt > 0) or darker (amt < 0) version of a #rrggbb colour. */
function shade(hex: string, amt: number) {
  const v = parseInt(hex.slice(1), 16);
  const ch = (x: number) => Math.max(0, Math.min(255, Math.round(amt > 0 ? x + (255 - x) * amt : x * (1 + amt))));
  const rr = ch((v >> 16) & 255), gg = ch((v >> 8) & 255), bb = ch(v & 255);
  return `#${((1 << 24) | (rr << 16) | (gg << 8) | bb).toString(16).slice(1)}`;
}

const RIBBON: Record<string, string> = { red: '#d6303a', blue: '#2f6fd0', pink: '#f07ab8', gold: '#e2b33c' };
const INK = '#2a1a12';

/** The body outline: a smooth closed blob around (cx, cy). */
function blob(cx: number, cy: number, rx: number, ry: number, lump: number, seed: number) {
  const rand = rng(seed);
  const N = 14;
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    // Potatoes are fuller at the bottom.
    const k = 1 + (rand() - 0.5) * 0.22 * lump + (Math.sin(a) > 0 ? 0.04 : 0);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = '';
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
    if (i === 0) d += `M${f(p1[0])},${f(p1[1])}`;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

function background(bg: string, id: string, light: number) {
  const dim = (1 - light) * 0.5;
  const veil = dim > 0 ? `<rect width="400" height="500" fill="#000" opacity="${f(dim * 10) / 10}"/>` : '';
  let g = '';
  if (bg === 'kitchen') {
    g = `<rect width="400" height="500" fill="#f3e3c3"/>` +
      Array.from({ length: 8 }, (_, i) => `<line x1="${i * 50 + 25}" y1="0" x2="${i * 50 + 25}" y2="380" stroke="#e2cfa8" stroke-width="2"/>`).join('') +
      Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 50 + 20}" x2="400" y2="${i * 50 + 20}" stroke="#e2cfa8" stroke-width="2"/>`).join('') +
      `<rect y="380" width="400" height="120" fill="#9a6b43"/><rect y="380" width="400" height="10" fill="#7d5434"/>`;
  } else if (bg === 'farm') {
    g = `<rect width="400" height="500" fill="#9fd4f2"/><circle cx="330" cy="80" r="34" fill="#ffd84a"/>` +
      `<path d="M0,330 Q100,290 200,320 T400,310 V500 H0Z" fill="#7cb85a"/>` +
      Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 90},500 L${120 + i * 40},330" stroke="#5f9a43" stroke-width="6"/>`).join('') +
      `<rect y="400" width="400" height="100" fill="#8a5a33"/>`;
  } else if (bg === 'stage') {
    g = `<rect width="400" height="500" fill="#2a0f18"/><path d="M0,0 H70 Q50,250 80,420 H0Z" fill="#8f1d2c"/><path d="M400,0 H330 Q350,250 320,420 H400Z" fill="#8f1d2c"/>` +
      `<path d="M150,0 H250 L340,420 H60Z" fill="#fff6c8" opacity=".18"/><rect y="400" width="400" height="100" fill="#5a3420"/>`;
  } else if (bg === 'night') {
    const rand = rng(99);
    g = `<rect width="400" height="500" fill="#121a3f"/>` +
      Array.from({ length: 40 }, () => `<circle cx="${f(rand() * 400)}" cy="${f(rand() * 330)}" r="${f(0.6 + rand() * 1.6)}" fill="#fff" opacity="${f(0.4 + rand() * 0.6)}"/>`).join('') +
      `<circle cx="80" cy="80" r="28" fill="#f4eccb"/><circle cx="92" cy="72" r="24" fill="#121a3f"/><rect y="400" width="400" height="100" fill="#2b2f45"/>`;
  } else if (bg === 'sea') {
    g = `<rect width="400" height="500" fill="#bfe6f7"/><rect y="230" width="400" height="170" fill="#2f86c9"/>` +
      Array.from({ length: 5 }, (_, i) => `<path d="M0,${260 + i * 30} q25,-8 50,0 t50,0 t50,0 t50,0 t50,0 t50,0 t50,0 t50,0" fill="none" stroke="#9fd2f0" stroke-width="3" opacity=".7"/>`).join('') +
      `<rect y="400" width="400" height="100" fill="#a77a4c"/>` + Array.from({ length: 9 }, (_, i) => `<line x1="${i * 50}" y1="400" x2="${i * 50}" y2="500" stroke="#7d5434" stroke-width="3"/>`).join('');
  } else {
    g = `<rect width="400" height="500" fill="url(#${id}-plain)"/>`;
  }
  return g + veil;
}

function stand(kind: string, cx: number, y: number) {
  if (kind === 'plate') return `<ellipse cx="${cx}" cy="${y + 6}" rx="150" ry="26" fill="#d9dde3"/><ellipse cx="${cx}" cy="${y + 2}" rx="118" ry="17" fill="#f4f6f8"/>`;
  if (kind === 'pedestal') return `<rect x="${cx - 95}" y="${y - 6}" width="190" height="22" rx="4" fill="#d8d1c2"/><rect x="${cx - 75}" y="${y + 14}" width="150" height="90" fill="#c9c0ad"/><rect x="${cx - 95}" y="${y + 98}" width="190" height="14" fill="#b6ac97"/>`;
  if (kind === 'board') return `<rect x="${cx - 150}" y="${y - 10}" width="300" height="34" rx="14" fill="#c08a52"/><rect x="${cx - 150}" y="${y + 14}" width="300" height="10" rx="5" fill="#9c6c3a"/><circle cx="${cx + 128}" cy="${y + 6}" r="6" fill="#9c6c3a"/>`;
  return '';
}

// A stick limb from (x1,y1) to (x2,y2): toothpick, twig, pipe cleaner or fork.
function limb(kind: string, x1: number, y1: number, x2: number, y2: number, hand: boolean) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  if (kind === 'twig') {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const bx = mx + Math.cos(ang - 0.7) * 16, by = my + Math.sin(ang - 0.7) * 16;
    return `<path d="M${f(x1)},${f(y1)} L${f(mx + 3)},${f(my - 2)} L${f(x2)},${f(y2)} M${f(mx)},${f(my)} L${f(bx)},${f(by)}" stroke="#6b4a2f" stroke-width="5" stroke-linecap="round" fill="none"/>` +
      (hand ? `<path d="M${f(x2)},${f(y2)} l${f(Math.cos(ang - 0.5) * 9)},${f(Math.sin(ang - 0.5) * 9)} M${f(x2)},${f(y2)} l${f(Math.cos(ang + 0.5) * 9)},${f(Math.sin(ang + 0.5) * 9)}" stroke="#6b4a2f" stroke-width="3" stroke-linecap="round"/>` : '');
  }
  if (kind === 'pipe') {
    const pts = Array.from({ length: 9 }, (_, i) => {
      const q = i / 8;
      const w = Math.sin(q * Math.PI * 4) * 5;
      return `${f(x1 + (x2 - x1) * q - Math.sin(ang) * w)},${f(y1 + (y2 - y1) * q + Math.cos(ang) * w)}`;
    });
    return `<polyline points="${pts.join(' ')}" stroke="#ff7ab0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
      (hand ? `<circle cx="${f(x2)}" cy="${f(y2)}" r="7" fill="#ff7ab0"/>` : '');
  }
  if (kind === 'fork') {
    const px = -Math.sin(ang), py = Math.cos(ang);
    const tines = hand ? [-1, -0.33, 0.33, 1].map((k) => `<line x1="${f(x2 + px * k * 7)}" y1="${f(y2 + py * k * 7)}" x2="${f(x2 + px * k * 7 + Math.cos(ang) * 16)}" y2="${f(y2 + py * k * 7 + Math.sin(ang) * 16)}" stroke="#c9ccd2" stroke-width="3" stroke-linecap="round"/>`).join('') : '';
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#c9ccd2" stroke-width="6" stroke-linecap="round"/><line x1="${f(x2 - px * 8)}" y1="${f(y2 - py * 8)}" x2="${f(x2 + px * 8)}" y2="${f(y2 + py * 8)}" stroke="#c9ccd2" stroke-width="5" stroke-linecap="round"/>${tines}`;
  }
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#e6c48c" stroke-width="5" stroke-linecap="round"/>` +
    (hand ? `<circle cx="${f(x2)}" cy="${f(y2)}" r="6" fill="#f2f2f2" stroke="#bdbdbd" stroke-width="2"/>` : '');
}

function held(kind: string, x: number, y: number, c1: string) {
  switch (kind) {
    case 'sign': return `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y - 60}" stroke="#8a5a33" stroke-width="5"/><rect x="${x - 42}" y="${y - 110}" width="84" height="54" rx="4" fill="#fff8e6" stroke="#8a5a33" stroke-width="3"/><text x="${x}" y="${y - 76}" font-size="22" text-anchor="middle" font-family="sans-serif" font-weight="700" fill="#c8322d">♥</text>`;
    case 'sword': return `<rect x="${x - 3}" y="${y - 120}" width="8" height="110" rx="3" fill="#dfe3ea" stroke="#9aa1ad" stroke-width="1.5"/><rect x="${x - 16}" y="${y - 12}" width="34" height="7" rx="3" fill="#e2b33c"/><rect x="${x - 3}" y="${y - 5}" width="8" height="22" fill="#6b4a2f"/>`;
    case 'spear': return `<line x1="${x}" y1="${y + 60}" x2="${x}" y2="${y - 150}" stroke="#8a5a33" stroke-width="6"/><path d="M${x},${y - 185} l10,32 h-20z" fill="#cfd4dc"/><line x1="${x - 8}" y1="${y - 150}" x2="${x + 8}" y2="${y - 150}" stroke="${c1}" stroke-width="6"/>`;
    case 'hammer': return `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y - 70}" stroke="#8a5a33" stroke-width="7"/><rect x="${x - 26}" y="${y - 100}" width="52" height="32" rx="4" fill="#8b8f99" stroke="#5c606a" stroke-width="2"/>`;
    case 'rod': return `<line x1="${x}" y1="${y + 20}" x2="${x + 70}" y2="${y - 140}" stroke="#6b4a2f" stroke-width="4"/><path d="M${x + 70},${y - 140} Q${x + 110},${y - 110} ${x + 96},${y + 30}" fill="none" stroke="#ddd" stroke-width="1.2"/><path d="M${x + 96},${y + 30} q4,8 -2,12" stroke="#888" stroke-width="2" fill="none"/><circle cx="${x + 8}" cy="${y + 2}" r="6" fill="#444"/>`;
    case 'spatula': return `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y - 60}" stroke="#1f1f24" stroke-width="6"/><rect x="${x - 16}" y="${y - 100}" width="32" height="42" rx="4" fill="#bfc4cc"/>` + [0, 1, 2].map((i) => `<line x1="${x - 8 + i * 8}" y1="${y - 94}" x2="${x - 8 + i * 8}" y2="${y - 66}" stroke="#8b8f99" stroke-width="2"/>`).join('');
    case 'fork': return `<line x1="${x}" y1="${y + 30}" x2="${x}" y2="${y - 60}" stroke="#c9ccd2" stroke-width="6"/><path d="M${x - 14},${y - 60} h28 M${x - 14},${y - 60} v-34 M${x - 5},${y - 60} v-34 M${x + 5},${y - 60} v-34 M${x + 14},${y - 60} v-34" stroke="#c9ccd2" stroke-width="4" stroke-linecap="round"/>`;
    case 'book': return `<rect x="${x - 26}" y="${y - 40}" width="52" height="64" rx="3" fill="${c1}" stroke="${INK}" stroke-width="2"/><rect x="${x - 20}" y="${y - 34}" width="40" height="8" fill="#fff" opacity=".7"/>`;
    case 'mug': return `<rect x="${x - 18}" y="${y - 30}" width="36" height="44" rx="4" fill="#d9a520" stroke="#8a5a33" stroke-width="3"/><path d="M${x + 18},${y - 20} q16,0 16,14 t-16,14" fill="none" stroke="#8a5a33" stroke-width="4"/><ellipse cx="${x}" cy="${y - 32}" rx="20" ry="8" fill="#fffbe8"/>`;
    case 'wand': return `<line x1="${x}" y1="${y + 14}" x2="${x + 26}" y2="${y - 70}" stroke="#3b2a20" stroke-width="5" stroke-linecap="round"/><path d="M${x + 30},${y - 92} l5,10 11,2 -8,8 2,11 -10,-5 -10,5 2,-11 -8,-8 11,-2z" fill="#ffd84a"/>`;
  }
  return '';
}

function onBack(kind: string, cx: number, top: number, rx: number, c1: string) {
  switch (kind) {
    case 'sword': return `<g transform="rotate(-35 ${cx} ${top + 80})"><rect x="${cx - 4}" y="${top - 70}" width="10" height="190" rx="3" fill="#dfe3ea" stroke="#9aa1ad" stroke-width="1.5"/><rect x="${cx - 20}" y="${top - 82}" width="42" height="9" rx="4" fill="#e2b33c"/><rect x="${cx - 4}" y="${top - 110}" width="10" height="30" fill="#6b4a2f"/></g>`;
    case 'bow': return `<path d="M${cx + rx * 0.2},${top - 50} Q${cx + rx * 1.3},${top + 90} ${cx + rx * 0.2},${top + 230}" fill="none" stroke="#5c2a1e" stroke-width="7"/><line x1="${cx + rx * 0.2}" y1="${top - 50}" x2="${cx + rx * 0.2}" y2="${top + 230}" stroke="#e8e0cc" stroke-width="1.5"/>` +
      `<rect x="${cx - rx * 0.75}" y="${top - 30}" width="30" height="110" rx="6" fill="#8a5a33" transform="rotate(-20 ${cx - rx * 0.6} ${top + 20})"/>` + [0, 1, 2].map((i) => `<line x1="${cx - rx * 0.8 + i * 8}" y1="${top - 30}" x2="${cx - rx * 0.86 + i * 8}" y2="${top - 60}" stroke="${c1}" stroke-width="4"/>`).join('');
    case 'shield': return `<circle cx="${cx - rx * 0.75}" cy="${top + 110}" r="${rx * 0.75}" fill="#8a5a33" stroke="#5c3a1e" stroke-width="6"/><circle cx="${cx - rx * 0.75}" cy="${top + 110}" r="${rx * 0.2}" fill="#c9ccd2"/><path d="M${cx - rx * 1.5},${top + 110} h${rx * 1.5}" stroke="${c1}" stroke-width="8" opacity=".8"/>`;
    case 'spear': return `<line x1="${cx - rx * 0.9}" y1="${top + 260}" x2="${cx + rx * 0.6}" y2="${top - 90}" stroke="#8a5a33" stroke-width="7"/><path d="M${cx + rx * 0.6 + 8},${top - 120} l4,34 -18,-8z" fill="#cfd4dc"/>`;
    case 'pack': return `<rect x="${cx + rx * 0.35}" y="${top + 40}" width="${rx * 0.9}" height="${rx * 1.2}" rx="16" fill="${c1}" stroke="${shade(c1, -0.4)}" stroke-width="4"/><rect x="${cx + rx * 0.5}" y="${top + 90}" width="${rx * 0.6}" height="${rx * 0.4}" rx="8" fill="${shade(c1, -0.2)}"/>`;
    case 'wings': return [-1, 1].map((d) => `<path d="M${cx + d * rx * 0.4},${top + 90} q${d * rx * 1.4},-${rx * 1.4} ${d * rx * 1.6},${rx * 0.2} q-${d * rx * 0.3},${rx * 0.25} -${d * rx * 0.6},${rx * 0.1} q-${d * rx * 0.1},${rx * 0.3} -${d * rx * 0.5},${rx * 0.1}z" fill="#ffffff" stroke="#c9d6e8" stroke-width="3"/>`).join('');
  }
  return '';
}

function hat(kind: string, cx: number, top: number, rx: number, col: string) {
  const d = shade(col, -0.35);
  switch (kind) {
    case 'top': return `<rect x="${cx - rx * 0.62}" y="${top - 14}" width="${rx * 1.24}" height="16" rx="6" fill="${col}"/><rect x="${cx - rx * 0.4}" y="${top - 110}" width="${rx * 0.8}" height="100" rx="5" fill="${col}"/><rect x="${cx - rx * 0.4}" y="${top - 34}" width="${rx * 0.8}" height="14" fill="#c8322d"/>`;
    case 'wizard': return `<path d="M${cx - rx * 0.75},${top + 6} Q${cx},${top - 30} ${cx + rx * 0.75},${top + 6} Z" fill="${d}"/><path d="M${cx - rx * 0.5},${top} L${cx + 30},${top - 170} L${cx + rx * 0.5},${top}Z" fill="${col}"/><path d="M${cx + 30},${top - 170} q30,10 26,40" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round"/>` +
      [[-8, -60], [14, -100], [-18, -30]].map(([x, y]) => `<path d="M${cx + x},${top + y} l3,7 7,1 -5,5 1,7 -6,-3 -6,3 1,-7 -5,-5 7,-1z" fill="#ffd84a"/>`).join('');
    case 'viking': return `<path d="M${cx - rx * 0.6},${top + 10} A${rx * 0.6},${rx * 0.55} 0 0 1 ${cx + rx * 0.6},${top + 10}Z" fill="#9aa1ad"/><rect x="${cx - rx * 0.62}" y="${top + 2}" width="${rx * 1.24}" height="12" fill="#6b4a2f"/>` +
      [-1, 1].map((s) => `<path d="M${cx + s * rx * 0.5},${top - 10} q${s * 40},-10 ${s * 46},-60 q${s * -6},34 ${s * -30},70z" fill="#f4eccb" stroke="#c9bf96" stroke-width="2"/>`).join('');
    case 'crown': return `<path d="M${cx - rx * 0.45},${top + 8} l-6,-56 ${rx * 0.22},30 ${rx * 0.23},-44 ${rx * 0.23},44 ${rx * 0.22},-30 -6,56z" fill="${col}" stroke="${d}" stroke-width="3"/>` + [-0.25, 0, 0.25].map((k) => `<circle cx="${cx + k * rx * 1.2}" cy="${top - 4}" r="5" fill="#c8322d"/>`).join('');
    case 'kinghat': return `<path d="M${cx - rx * 0.6},${top + 8} Q${cx - rx * 0.62},${top - 70} ${cx},${top - 74} Q${cx + rx * 0.62},${top - 70} ${cx + rx * 0.6},${top + 8}Z" fill="${col}"/><rect x="${cx - rx * 0.62}" y="${top - 8}" width="${rx * 1.24}" height="16" fill="#e2b33c"/>` +
      [-0.4, -0.13, 0.13, 0.4].map((k) => `<path d="M${cx + k * rx * 1.3 - 9},${top - 8} l9,-22 9,22z" fill="#e2b33c"/>`).join('');
    case 'chef': return `<rect x="${cx - rx * 0.45}" y="${top - 30}" width="${rx * 0.9}" height="36" fill="${col}" stroke="#d6d2c8" stroke-width="2"/>` + [-0.35, 0, 0.35].map((k) => `<circle cx="${cx + k * rx}" cy="${top - 56}" r="${rx * 0.32}" fill="${col}" stroke="#d6d2c8" stroke-width="2"/>`).join('');
    case 'cowboy': return `<ellipse cx="${cx}" cy="${top + 2}" rx="${rx * 1.05}" ry="16" fill="${d}"/><path d="M${cx - rx * 0.45},${top} Q${cx - rx * 0.5},${top - 70} ${cx},${top - 50} Q${cx + rx * 0.5},${top - 70} ${cx + rx * 0.45},${top}Z" fill="${col}"/><rect x="${cx - rx * 0.45}" y="${top - 16}" width="${rx * 0.9}" height="10" fill="${d}"/>`;
    case 'beanie': return `<path d="M${cx - rx * 0.66},${top + 26} Q${cx - rx * 0.6},${top - 56} ${cx},${top - 60} Q${cx + rx * 0.6},${top - 56} ${cx + rx * 0.66},${top + 26}Z" fill="${col}"/><rect x="${cx - rx * 0.68}" y="${top + 6}" width="${rx * 1.36}" height="24" rx="8" fill="${d}"/><circle cx="${cx}" cy="${top - 64}" r="14" fill="${shade(col, 0.4)}"/>`;
    case 'bonnet': return `<path d="M${cx - rx * 0.78},${top + 40} Q${cx - rx * 0.8},${top - 50} ${cx},${top - 52} Q${cx + rx * 0.8},${top - 50} ${cx + rx * 0.78},${top + 40} Q${cx},${top} ${cx - rx * 0.78},${top + 40}Z" fill="${col}"/><path d="M${cx - rx * 0.7},${top + 34} Q${cx},${top - 4} ${cx + rx * 0.7},${top + 34}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 5"/>`;
    case 'nemes': return `<path d="M${cx - rx * 0.62},${top + 26} Q${cx - rx * 0.6},${top - 46} ${cx},${top - 50} Q${cx + rx * 0.6},${top - 46} ${cx + rx * 0.62},${top + 26} L${cx + rx * 0.9},${top + 130} L${cx + rx * 0.55},${top + 130} L${cx + rx * 0.45},${top + 36} L${cx - rx * 0.45},${top + 36} L${cx - rx * 0.55},${top + 130} L${cx - rx * 0.9},${top + 130}Z" fill="${col}"/>` +
      Array.from({ length: 3 }, (_, i) => `<path d="M${cx - rx * 0.6},${top - 30 + i * 26} Q${cx},${top - 46 + i * 26} ${cx + rx * 0.6},${top - 30 + i * 26}" fill="none" stroke="#1f2a5c" stroke-width="6" opacity=".85"/>`).join('') +
      `<path d="M${cx - 8},${top - 48} q8,-18 16,0 q-8,10 -16,0z" fill="#e2b33c" stroke="#8a6a1c" stroke-width="2"/>`;
    case 'tall': return `<path d="M${cx - rx * 0.38},${top + 4} L${cx - rx * 0.3},${top - 150} L${cx + rx * 0.3},${top - 150} L${cx + rx * 0.38},${top + 4}Z" fill="${col}" stroke="#cfc8b8" stroke-width="2"/><path d="M${cx},${top - 30} v-80 M${cx},${top - 70} l-18,-20 M${cx},${top - 60} l18,-24 M${cx},${top - 95} l12,-14" stroke="#e86fb5" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    case 'cap': return `<path d="M${cx - rx * 0.55},${top + 6} Q${cx - rx * 0.6},${top - 50} ${cx},${top - 54} Q${cx + rx * 0.7},${top - 52} ${cx + rx * 0.62},${top + 6}Z" fill="${col}"/><path d="M${cx - rx * 0.6},${top + 6} h${rx * 1.25} q-${rx * 0.2},16 -${rx * 1.25},10z" fill="#1f1f24"/><circle cx="${cx}" cy="${top - 18}" r="9" fill="#e2b33c"/>`;
  }
  return '';
}

/** The whole picture's inner SVG (no <svg> tag), for a 0 0 400 500 viewBox. `id` keeps gradient and clip ids unique. */
export function drawSpud(s: Spud, id = 's', view: { turn?: number; back?: boolean } = {}) {
  const v = VARIETY[t(s, 'variety')] ?? VARIETY.russet;
  const turn = Math.max(-1, Math.min(1, view.turn ?? 0));
  const size = n(s, 'size');
  const rx = 92 * size * n(s, 'width') * v.w * (1 - Math.abs(turn) * 0.12);
  const ry = 112 * size * n(s, 'height') * v.h;
  const ground = 410;
  const legLen = t(s, 'legs') === 'none' ? 0 : 34 * n(s, 'legLen');
  const cy = ground - legLen - ry * 0.98;
  const cx = 200;
  const top = cy - ry;
  const skin = shade(v.skin, n(s, 'tone') * 0.35);
  const spot = shade(v.spot, n(s, 'tone') * 0.3);
  const c1 = t(s, 'cloth1'), c2 = t(s, 'cloth2');
  const fx = cx + turn * rx * 0.42; // the face's centre moves when the potato turns
  const fy = cy - ry * 0.3;
  const cyW = cy + ry * 0.27; // clothes start a bit below the middle, under the face
  const fw = rx * (1 - Math.abs(turn) * 0.35); // how wide the face can spread
  const back = !!view.back;
  const rand = rng(Number(s.seed) * 7 + 3);
  const body = blob(cx, cy, rx, ry, n(s, 'lump'), Number(s.seed));
  const out: string[] = [];

  out.push(`<defs><radialGradient id="${id}-skin" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${shade(skin, 0.18 + n(s, 'starch') * 0.15)}"/><stop offset=".7" stop-color="${skin}"/><stop offset="1" stop-color="${shade(skin, -0.28)}"/></radialGradient>` +
    `<linearGradient id="${id}-plain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a7a"/><stop offset="1" stop-color="#10173a"/></linearGradient>` +
    `<clipPath id="${id}-body"><path d="${body}"/></clipPath></defs>`);
  out.push(background(t(s, 'bg'), id, n(s, 'light')));
  out.push(stand(t(s, 'stand'), cx, ground));

  const tilt = n(s, 'tilt');
  out.push(`<g transform="rotate(${f(tilt)} ${cx} ${ground})">`);

  // Behind the body: things on the back, the cape, long hair, wings.
  if (!back) out.push(onBack(t(s, 'back'), cx, top, rx, c1));
  const hairStyle = t(s, 'hair');
  const hc = t(s, 'hairColor'), ht = t(s, 'hairTip');
  const vol = n(s, 'hairVol');
  out.push(`<linearGradient id="${id}-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hc}"/><stop offset=".65" stop-color="${hc}"/><stop offset="1" stop-color="${ht}"/></linearGradient>`);
  const hf = `url(#${id}-hair)`;
  if (t(s, 'outfit') === 'cape') out.push(`<path d="M${cx - rx * 0.7},${top + ry * 0.5} Q${cx - rx * 1.3},${cy + ry} ${cx - rx * 1.05},${cy + ry * 1.02} H${cx + rx * 1.05} Q${cx + rx * 1.3},${cy + ry} ${cx + rx * 0.7},${top + ry * 0.5}Z" fill="${c1}"/>`);
  if (hairStyle === 'long' || hairStyle === 'wavy') {
    const wv = hairStyle === 'wavy' ? 14 : 0;
    out.push(`<path d="M${cx - rx * 0.78 * vol},${top + ry * 0.25} Q${cx - rx * 1.05 * vol - wv},${cy} ${cx - rx * 0.92 * vol},${cy + ry * 0.55} Q${cx - rx * 0.7},${cy + ry * 0.7} ${cx - rx * 0.6},${cy + ry * 0.5} L${cx + rx * 0.6},${cy + ry * 0.5} Q${cx + rx * 0.7},${cy + ry * 0.7} ${cx + rx * 0.92 * vol},${cy + ry * 0.55} Q${cx + rx * 1.05 * vol + wv},${cy} ${cx + rx * 0.78 * vol},${top + ry * 0.25}Z" fill="${hf}"/>`);
  }
  if (hairStyle === 'ponytail') {
    out.push(`<path d="M${cx + rx * 0.5},${top + 20} q${rx * 0.9 * vol},10 ${rx * 0.7 * vol},${ry * 1.1} q-${rx * 0.1},-${ry * 0.6} -${rx * 0.55 * vol},-${ry * 0.95}z" fill="${hf}"/>`);
  }

  // Arms (behind the body, sticking out of it) and legs.
  const arms = t(s, 'arms');
  const len = 70 * n(s, 'armLen') * Math.sqrt(size);
  const shoulderY = cy - ry * 0.02;
  const poses: Record<string, [number, number][]> = {
    wave: [[-0.6, 0.55], [-1.25, -0.55]],
    down: [[-0.55, 0.85], [0.55, 0.85]],
    flex: [[-0.8, -0.2], [0.8, -0.2]],
    up: [[-0.7, -0.75], [0.7, -0.75]],
    hips: [[-0.5, 0.4], [0.5, 0.4]],
  };
  const pose = poses[t(s, 'pose')] ?? poses.wave;
  const handR: [number, number] = [0, 0];
  if (arms !== 'none') {
    [-1, 1].forEach((side, i) => {
      const [ax, ay] = pose[i];
      const sx = cx + side * rx * 0.86, sy = shoulderY;
      let dx = Math.abs(ax) * side, dy = ay;
      if (t(s, 'pose') === 'wave' && side === 1) { dx = 0.55; dy = -0.9; }
      const m = Math.hypot(dx, dy) || 1;
      let ex = sx + (dx / m) * len, ey = sy + (dy / m) * len;
      if (t(s, 'pose') === 'flex' || t(s, 'pose') === 'hips') {
        // A bent arm: out to the elbow, then back up (flex) or in to the hip.
        const elx = sx + side * len * 0.75, ely = sy + (t(s, 'pose') === 'flex' ? 10 : -6);
        out.push(limb(arms, sx, sy, elx, ely, false));
        ex = elx - side * len * 0.25;
        ey = t(s, 'pose') === 'flex' ? ely - len * 0.6 : ely + len * 0.5;
        out.push(limb(arms, elx, ely, ex, ey, true));
      } else {
        out.push(limb(arms, sx, sy, ex, ey, true));
      }
      if (side === 1) { handR[0] = ex; handR[1] = ey; }
    });
  } else {
    handR[0] = cx + rx * 0.95;
    handR[1] = cy;
  }
  if (legLen) {
    const shoes = t(s, 'shoes'), sc = t(s, 'shoeColor');
    [-1, 1].forEach((side) => {
      const lx = cx + side * rx * 0.35, ly = cy + ry * 0.9;
      out.push(limb(t(s, 'legs'), lx, ly, lx + side * 4, ground - 4, false));
      const fx2 = lx + side * 4;
      if (shoes === 'sneakers') out.push(`<path d="M${fx2 - 16},${ground + 2} q0,-16 16,-16 q10,0 24,10 q4,6 -2,8z" fill="${sc}" stroke="#fff" stroke-width="2"/>`);
      else if (shoes === 'boots') out.push(`<path d="M${fx2 - 12},${ground - 26} h22 v18 q14,2 16,10 h-38z" fill="${sc}" stroke="${shade(sc, -0.4)}" stroke-width="2"/>`);
      else if (shoes === 'sandals') out.push(`<path d="M${fx2 - 14},${ground + 2} h32" stroke="${sc}" stroke-width="5" stroke-linecap="round"/><path d="M${fx2 - 4},${ground} l6,-12 6,12" stroke="${sc}" stroke-width="3" fill="none"/>`);
      else out.push(`<ellipse cx="${fx2 + 4}" cy="${ground}" rx="12" ry="5" fill="#e6c48c"/>`);
    });
  }

  // Skirts that flare past the body go behind it.
  const outfit = t(s, 'outfit');
  if (outfit === 'dress' || outfit === 'gown' || outfit === 'maid') {
    const cy = cyW;
    const flare = outfit === 'gown' ? 1.35 : 1.18;
    const hem = outfit === 'gown' ? ground - 2 : cy + ry * 1.05;
    out.push(`<path d="M${cx - rx * 0.9},${cy + ry * 0.15} Q${cx - rx * flare},${hem - 20} ${cx - rx * flare},${hem} Q${cx},${hem + 18} ${cx + rx * flare},${hem} Q${cx + rx * flare},${hem - 20} ${cx + rx * 0.9},${cy + ry * 0.15}Z" fill="${c1}"/>` +
      `<path d="M${cx - rx * flare},${hem} Q${cx},${hem + 18} ${cx + rx * flare},${hem}" fill="none" stroke="${c2}" stroke-width="8"/>`);
  }

  // The potato.
  out.push(`<path d="${body}" fill="url(#${id}-skin)" stroke="${shade(skin, -0.45)}" stroke-width="2.5"/>`);
  out.push(`<g clip-path="url(#${id}-body)">`);
  // Dirt and ancestral dirt (darker, lower).
  const dirt = n(s, 'dirt'), anc = n(s, 'ancestry');
  for (let i = 0; i < Math.round(dirt * 30); i++) out.push(`<circle cx="${f(cx + (rand() - 0.5) * rx * 2)}" cy="${f(cy + (rand() - 0.5) * ry * 2)}" r="${f(1.5 + rand() * 4)}" fill="#5c3d22" opacity="${f(0.15 + rand() * 0.35)}"/>`);
  if (anc > 0) out.push(`<ellipse cx="${cx}" cy="${cy + ry}" rx="${rx * 1.1}" ry="${ry * 0.35 * anc}" fill="#4a3220" opacity="${f(0.15 + anc * 0.3)}"/>`);
  // Buds: the potato's own "eyes".
  for (let i = 0; i < n(s, 'buds'); i++) {
    const a = rand() * Math.PI * 2, rr = 0.35 + rand() * 0.55;
    const bx = cx + Math.cos(a) * rx * rr, by = cy + Math.sin(a) * ry * rr;
    out.push(`<path d="M${f(bx - 5)},${f(by)} q5,-4 10,0" fill="none" stroke="${spot}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${f(bx)}" cy="${f(by + 1)}" r="1.4" fill="${spot}"/>`);
  }
  if (!back) {
    // Clothes clipped to the body, laid out from the waist line.
    const cy = cyW;
    if (outfit === 'robe') out.push(`<rect x="${cx - rx * 1.2}" y="${cy - ry * 0.05}" width="${rx * 2.4}" height="${ry * 1.2}" fill="${c1}"/>` + Array.from({ length: 14 }, () => `<circle cx="${f(cx + (rand() - 0.5) * rx * 1.9)}" cy="${f(cy + rand() * ry)}" r="4" fill="${c2}"/>`).join('') + `<rect x="${cx - rx * 1.2}" y="${cy + ry * 0.8}" width="${rx * 2.4}" height="16" fill="#fff"/><path d="M${cx},${cy - ry * 0.05} v${ry}" stroke="${shade(c1, -0.3)}" stroke-width="3"/>`);
    if (outfit === 'dress' || outfit === 'gown' || outfit === 'maid') out.push(`<path d="M${cx - rx * 1.2},${cy - ry * 0.05} Q${cx},${cy - ry * 0.25} ${cx + rx * 1.2},${cy - ry * 0.05} V${cy + ry * 1.2} H${cx - rx * 1.2}Z" fill="${outfit === 'maid' ? c1 : c1}"/>` + (outfit === 'dress' ? `<path d="M${cx - rx * 0.4},${cy - ry * 0.1} h${rx * 0.8} v${ry * 0.45} h-${rx * 0.8}z" fill="${c2}"/>` : '') + (outfit === 'maid' ? `<path d="M${cx - rx * 0.45},${cy + ry * 0.05} h${rx * 0.9} l${rx * 0.1},${ry} h-${rx * 1.1}z" fill="#fff"/><path d="M${cx - rx * 0.45},${cy + ry * 0.05} h${rx * 0.9}" stroke="${c2}" stroke-width="6"/>` : ''));
    if (outfit === 'vest') out.push(`<rect x="${cx - rx * 1.2}" y="${cy - ry * 0.05}" width="${rx * 2.4}" height="${ry * 1.2}" fill="${c2}"/><path d="M${cx - rx * 1.2},${cy - ry * 0.1} H${cx - rx * 0.12} L${cx - rx * 0.3},${cy + ry * 0.7} H${cx - rx * 1.2}Z M${cx + rx * 1.2},${cy - ry * 0.1} H${cx + rx * 0.12} L${cx + rx * 0.3},${cy + ry * 0.7} H${cx + rx * 1.2}Z" fill="${c1}"/><rect x="${cx - rx * 1.2}" y="${cy + ry * 0.5}" width="${rx * 2.4}" height="12" fill="${shade(c1, -0.35)}"/>`);
    if (outfit === 'overalls') out.push(`<rect x="${cx - rx * 1.2}" y="${cy + ry * 0.2}" width="${rx * 2.4}" height="${ry}" fill="${c1}"/><rect x="${cx - rx * 0.45}" y="${cy - ry * 0.1}" width="${rx * 0.9}" height="${ry * 0.4}" fill="${c1}"/><path d="M${cx - rx * 0.4},${cy - ry * 0.1} L${cx - rx * 0.7},${top} M${cx + rx * 0.4},${cy - ry * 0.1} L${cx + rx * 0.7},${top}" stroke="${c1}" stroke-width="10"/><circle cx="${cx - rx * 0.35}" cy="${cy - ry * 0.04}" r="5" fill="${c2}"/><circle cx="${cx + rx * 0.35}" cy="${cy - ry * 0.04}" r="5" fill="${c2}"/><rect x="${cx - rx * 0.18}" y="${cy + ry * 0.02}" width="${rx * 0.36}" height="${ry * 0.18}" fill="${shade(c1, -0.25)}"/>`);
    if (outfit === 'armor') out.push(`<path d="M${cx - rx * 1.2},${cy - ry * 0.1} Q${cx},${cy - ry * 0.3} ${cx + rx * 1.2},${cy - ry * 0.1} V${cy + ry * 0.55} H${cx - rx * 1.2}Z" fill="${c1}"/>` + [-0.45, 0, 0.45].map((k) => `<path d="M${cx + k * rx - rx * 0.18},${cy + ry * 0.12} h${rx * 0.36}" stroke="${shade(c1, -0.35)}" stroke-width="4"/>`).join('') + `<rect x="${cx - rx * 1.2}" y="${cy + ry * 0.55}" width="${rx * 2.4}" height="16" fill="${c2}"/><rect x="${cx - rx * 1.2}" y="${cy + ry * 0.68}" width="${rx * 2.4}" height="${ry * 0.6}" fill="#7a5a3a"/>`);
    if (outfit === 'kilt') out.push(`<rect x="${cx - rx * 1.2}" y="${cy + ry * 0.35}" width="${rx * 2.4}" height="${ry}" fill="${c1}"/><rect x="${cx - rx * 1.2}" y="${cy + ry * 0.3}" width="${rx * 2.4}" height="14" fill="${c2}"/><path d="M${cx - 12},${cy + ry * 0.4} h24 l-6,${ry * 0.6} h-12z" fill="${c2}"/>`);
    if (outfit === 'boxers') out.push(`<rect x="${cx - rx * 1.2}" y="${cy + ry * 0.38}" width="${rx * 2.4}" height="${ry}" fill="${c1}"/><rect x="${cx - rx * 1.2}" y="${cy + ry * 0.36}" width="${rx * 2.4}" height="8" fill="${shade(c1, -0.12)}"/>` + Array.from({ length: 6 }, (_, i) => { const sx = cx - rx * 0.75 + (i % 3) * rx * 0.75, sy = cy + ry * (0.55 + Math.floor(i / 3) * 0.25); return `<path d="M${f(sx)},${f(sy - 10)} l3,7 8,1 -6,5 2,8 -7,-4 -7,4 2,-8 -6,-5 8,-1z" fill="${c2}"/>`; }).join(''));
    if (outfit === 'tank') out.push(`<path d="M${cx - rx * 1.2},${cy - ry * 0.05} H${cx - rx * 0.55} Q${cx},${cy + ry * 0.12} ${cx + rx * 0.55},${cy - ry * 0.05} H${cx + rx * 1.2} V${cy + ry * 0.45} H${cx - rx * 1.2}Z" fill="${c1}"/><rect x="${cx - rx * 1.2}" y="${cy + ry * 0.45}" width="${rx * 2.4}" height="${ry}" fill="${c2}"/>` + Array.from({ length: 10 }, (_, i) => `<line x1="${cx - rx * 1.2 + i * rx * 0.26}" y1="${cy + ry * 0.45}" x2="${cx - rx * 1.2 + i * rx * 0.26}" y2="${cy + ry * 1.2}" stroke="${shade(c2, 0.35)}" stroke-width="4"/>`).join(''));
    if (outfit === 'apron') out.push(`<path d="M${cx - rx * 0.55},${cy - ry * 0.15} h${rx * 1.1} v${ry * 1.3} h-${rx * 1.1}z" fill="${c1}" stroke="${shade(c1, -0.15)}" stroke-width="2"/><path d="M${cx - rx * 1.2},${cy + ry * 0.2} H${cx + rx * 1.2}" stroke="${c2}" stroke-width="7"/><rect x="${cx - rx * 0.25}" y="${cy + ry * 0.4}" width="${rx * 0.5}" height="${ry * 0.25}" rx="4" fill="${shade(c1, -0.1)}" stroke="${c2}" stroke-width="2"/>`);
  }
  // Shine.
  out.push(`<ellipse cx="${f(cx - rx * 0.38)}" cy="${f(cy - ry * 0.5)}" rx="${f(rx * 0.22)}" ry="${f(ry * 0.13)}" fill="#fff" opacity="${f(n(s, 'shine') * 0.45)}" transform="rotate(-30 ${f(cx - rx * 0.38)} ${f(cy - ry * 0.5)})"/>`);
  out.push(`</g>`);

  // Sprouts on top.
  for (let i = 0; i < n(s, 'sprouts'); i++) {
    const sx = cx + (i - (n(s, 'sprouts') - 1) / 2) * 22 + (rand() - 0.5) * 8;
    const sy = top + 6 + Math.abs(sx - cx) * 0.12;
    out.push(`<path d="M${f(sx)},${f(sy)} q${f((rand() - 0.5) * 10)},-16 ${f((rand() - 0.5) * 14)},-28" stroke="#d7c6e8" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="${f(sx)}" cy="${f(sy - 1)}" r="3" fill="#b996d8"/>`);
  }

  if (back) {
    // The back: a produce sticker instead of a face.
    out.push(`<ellipse cx="${cx}" cy="${cy}" rx="34" ry="24" fill="#fbe9a8" stroke="#c99a2e" stroke-width="2"/><text x="${cx}" y="${cy - 2}" font-family="sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#6b4a14">PLU</text><text x="${cx}" y="${cy + 13}" font-family="sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#6b4a14">4072</text>`);
  } else {
    // Ears.
    const ears = t(s, 'ears');
    if (ears !== 'none') {
      [-1, 1].forEach((side) => {
        const ex = cx + side * rx * 0.95, ey = fy;
        const big = ears === 'big' ? 1.6 : 1;
        out.push(ears === 'pointy'
          ? `<path d="M${ex},${ey - 12} l${side * 34},-26 l${-side * 18},40z" fill="${skin}" stroke="${shade(skin, -0.45)}" stroke-width="2"/>`
          : `<ellipse cx="${ex + side * 10 * big}" cy="${ey}" rx="${12 * big}" ry="${18 * big}" fill="${skin}" stroke="${shade(skin, -0.45)}" stroke-width="2"/><ellipse cx="${ex + side * 10 * big}" cy="${ey}" rx="${5 * big}" ry="${10 * big}" fill="${shade(skin, -0.25)}"/>`);
      });
    }
    // Face paint.
    const paint = t(s, 'paint');
    const gap = 18 + n(s, 'eyeGap') * 34;
    const ey = fy + n(s, 'eyeY') * ry * 0.22;
    const er = 13 * n(s, 'eyeSize');
    const eyeX = (side: number) => fx + side * gap * (fw / rx) ;
    if (paint === 'stripes') [-1, 1].forEach((side) => out.push(`<path d="M${eyeX(side) - 12},${ey + er + 10} h24 M${eyeX(side) - 12},${ey + er + 20} h24" stroke="${c1}" stroke-width="5" stroke-linecap="round"/>`));
    if (paint === 'dots') [-1, 1].forEach((side) => [0, 1, 2].forEach((k) => out.push(`<circle cx="${eyeX(side) - 10 + k * 10}" cy="${ey + er + 14}" r="3.5" fill="${c2}"/>`)));
    if (paint === 'tears') [-1, 1].forEach((side) => out.push(`<path d="M${eyeX(side)},${ey + er + 6} q-6,10 0,16 q6,-6 0,-16z" fill="#3a8fd8"/>`));
    // Freckles and blush.
    for (let i = 0; i < n(s, 'freckles'); i++) {
      const side = i % 2 ? 1 : -1;
      out.push(`<circle cx="${f(eyeX(side) + (rand() - 0.5) * 26)}" cy="${f(ey + er + 12 + rand() * 14)}" r="1.7" fill="${shade(skin, -0.45)}"/>`);
    }
    if (n(s, 'blush') > 0) [-1, 1].forEach((side) => out.push(`<ellipse cx="${f(eyeX(side) + side * 8)}" cy="${f(ey + er + 18)}" rx="15" ry="8" fill="#ff6f8a" opacity="${f(n(s, 'blush') * 0.45)}"/>`));

    // Eyes.
    const style = t(s, 'eyes');
    const tiltE = n(s, 'eyeTilt') * 12;
    const look = n(s, 'look') + turn * 0.6;
    const pr = er * n(s, 'pupil');
    const sym = n(s, 'sym');
    const iris = t(s, 'iris');
    [-1, 1].forEach((side, i) => {
      if (t(s, 'patch') === (side === -1 ? 'left' : 'right')) return;
      const x = eyeX(side), y = ey + (i ? (1 - sym) * 8 : 0);
      const k = i ? 1 + (1 - sym) * 0.35 : 1;
      const R = er * k;
      const g: string[] = [];
      if (n(s, 'shadow') > 0) g.push(`<ellipse cx="${f(x)}" cy="${f(y - R * 0.45)}" rx="${f(R * 1.25)}" ry="${f(R * 0.75)}" fill="${t(s, 'shadowColor')}" opacity="${f(n(s, 'shadow') * 0.6)}"/>`);
      if (style === 'googly') {
        g.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.15)}" fill="#fff" stroke="#999" stroke-width="2"/><circle class="spud-googly" cx="${f(x + look * R * 0.4)}" cy="${f(y + R * 0.35)}" r="${f(pr * 0.9)}" fill="#111"/>`);
      } else if (style === 'button') {
        g.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="#222"/>` + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => `<circle cx="${f(x + a * R * 0.3)}" cy="${f(y + b * R * 0.3)}" r="${f(R * 0.14)}" fill="${skin}"/>`).join(''));
      } else if (style === 'sleepy') {
        g.push(`<path d="M${f(x - R)},${f(y)} q${f(R)},${f(R * 0.8)} ${f(R * 2)},0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`);
      } else {
        const anime = style === 'anime';
        const rY = anime ? R * 1.25 : R;
        g.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(rY)}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`);
        g.push(`<ellipse cx="${f(x + look * R * 0.35)}" cy="${f(y + (anime ? R * 0.1 : 0))}" rx="${f(pr)}" ry="${f(anime ? pr * 1.3 : pr)}" fill="${iris}"/><circle cx="${f(x + look * R * 0.35)}" cy="${f(y + (anime ? R * 0.15 : 0))}" r="${f(pr * 0.5)}" fill="#111"/>`);
        g.push(`<circle cx="${f(x + look * R * 0.35 - pr * 0.4)}" cy="${f(y - pr * 0.45)}" r="${f(Math.max(1.5, pr * 0.32))}" fill="#fff"/>`);
        if (anime) g.push(`<circle cx="${f(x + look * R * 0.35 + pr * 0.35)}" cy="${f(y + pr * 0.4)}" r="${f(Math.max(1, pr * 0.18))}" fill="#fff"/>`);
        const lids = Math.max(n(s, 'lids'), style === 'angry' ? 0.45 : 0);
        if (lids > 0) {
          const ly = y - rY + rY * 2 * lids;
          g.push(`<path d="M${f(x - R - 2)},${f(y - rY - 2)} H${f(x + R + 2)} V${f(ly + (style === 'angry' ? -side * R * 0.4 : 0))} L${f(x - R - 2)},${f(ly + (style === 'angry' ? side * R * 0.4 : 0))}Z" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`);
        }
      }
      if (n(s, 'kohl') > 0 && style !== 'button') g.push(`<path d="M${f(x - R * 1.05)},${f(y)} Q${f(x)},${f(y - R * 1.5)} ${f(x + R * 1.05)},${f(y)} l${f(side * R * 0.7)},${f(-R * 0.25)}" fill="none" stroke="#111" stroke-width="${f(1 + n(s, 'kohl') * 3)}" stroke-linecap="round"/>`);
      for (let l = 0; l < n(s, 'lashes'); l++) {
        const a = -Math.PI / 2 + side * (0.4 + l * 0.32);
        g.push(`<line x1="${f(x + Math.cos(a) * R)}" y1="${f(y + Math.sin(a) * R)}" x2="${f(x + Math.cos(a) * (R + 8))}" y2="${f(y + Math.sin(a) * (R + 8))}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
      }
      out.push(`<g transform="rotate(${f(side * tiltE)} ${f(x)} ${f(y)})">${g.join('')}</g>`);
    });
    // Eye patch.
    const patch = t(s, 'patch');
    if (patch !== 'none') {
      const side = patch === 'left' ? -1 : 1, x = eyeX(side);
      out.push(`<line x1="${f(cx - rx)}" y1="${f(ey - er * 1.8)}" x2="${f(cx + rx)}" y2="${f(ey + er * 0.4)}" stroke="#111" stroke-width="3"/><ellipse cx="${f(x)}" cy="${f(ey)}" rx="${f(er * 1.15)}" ry="${f(er)}" fill="#111"/>`);
    }
    // Scar.
    const scar = t(s, 'scar');
    if (scar === 'eye') out.push(`<path d="M${f(eyeX(1) - 6)},${f(ey - er * 1.8)} L${f(eyeX(1) + 8)},${f(ey + er * 1.8)}" stroke="#a03a3a" stroke-width="3"/>` + [0.25, 0.5, 0.75].map((q) => `<line x1="${f(eyeX(1) - 6 + 14 * q - 5)}" y1="${f(ey - er * 1.8 + er * 3.6 * q)}" x2="${f(eyeX(1) - 6 + 14 * q + 5)}" y2="${f(ey - er * 1.8 + er * 3.6 * q - 2)}" stroke="#a03a3a" stroke-width="2"/>`).join(''));
    if (scar === 'cheek') out.push(`<path d="M${f(eyeX(-1) - 14)},${f(ey + er + 8)} l22,14" stroke="#a03a3a" stroke-width="3"/>`);
    if (scar === 'cross') out.push(`<path d="M${f(fx - 14)},${f(ey + er + 2)} l28,22 M${f(fx + 14)},${f(ey + er + 2)} l-28,22" stroke="#a03a3a" stroke-width="3"/>`);

    // Brows.
    const brows = t(s, 'brows');
    const by = ey - er * 1.55 + n(s, 'browY') * 12;
    const bang = n(s, 'browAngle');
    const bw = 3 * n(s, 'browThick') * (brows === 'thick' ? 2.2 : 1);
    const bc = t(s, 'beardColor');
    if (brows === 'uni') out.push(`<path d="M${f(eyeX(-1) - er)},${f(by + bang * 4)} Q${f(fx)},${f(by - 6 + bang * 8)} ${f(eyeX(1) + er)},${f(by + bang * 4)}" stroke="${bc}" stroke-width="${f(bw * 2)}" stroke-linecap="round" fill="none"/>`);
    else if (brows !== 'none') [-1, 1].forEach((side) => {
      const x = eyeX(side);
      const inner = by + bang * 8, outer = by - bang * 6;
      const d = brows === 'arched'
        ? `M${f(x - side * er)},${f(inner)} Q${f(x)},${f(by - 12)} ${f(x + side * er)},${f(outer + 4)}`
        : `M${f(x - side * er)},${f(inner)} L${f(x + side * er)},${f(outer)}`;
      out.push(`<path d="${d}" stroke="${bc}" stroke-width="${f(bw)}" stroke-linecap="round" fill="none"/>`);
    });

    // Glasses.
    const gl = t(s, 'glasses');
    if (gl === 'monocle') out.push(`<circle cx="${f(eyeX(1))}" cy="${f(ey)}" r="${f(er * 1.4)}" fill="#fff" fill-opacity=".15" stroke="#e2b33c" stroke-width="3"/><path d="M${f(eyeX(1) + er * 1.2)},${f(ey + er)} q14,30 -4,60" stroke="#e2b33c" stroke-width="1.5" fill="none"/>`);
    else if (gl !== 'none') {
      const lens = (side: number) => {
        const x = eyeX(side), R = er * 1.45;
        if (gl === 'round') return `<circle cx="${f(x)}" cy="${f(ey)}" r="${f(R)}" fill="#fff" fill-opacity=".12" stroke="#222" stroke-width="3.5"/>`;
        if (gl === 'square') return `<rect x="${f(x - R)}" y="${f(ey - R * 0.8)}" width="${f(R * 2)}" height="${f(R * 1.6)}" rx="4" fill="#fff" fill-opacity=".12" stroke="#222" stroke-width="4"/>`;
        return `<path d="M${f(x - R)},${f(ey - R * 0.6)} h${f(R * 2)} q0,${f(R * 1.7)} -${f(R)},${f(R * 1.6)} q-${f(R)},0 -${f(R)},-${f(R * 1.6)}z" fill="#3a3f4a" fill-opacity=".8" stroke="#c9a54a" stroke-width="2.5"/>`;
      };
      out.push(lens(-1) + lens(1) + `<path d="M${f(eyeX(-1) + er * 1.4)},${f(ey - 3)} Q${f(fx)},${f(ey - 10)} ${f(eyeX(1) - er * 1.4)},${f(ey - 3)}" stroke="#222" stroke-width="3" fill="none"/>`);
    }

    // Nose.
    const ns = n(s, 'noseSize');
    const nx = fx + turn * 8, ny = ey + er + 10 + n(s, 'noseY') * 10;
    const nose = t(s, 'nose');
    if (nose === 'button') out.push(`<ellipse cx="${f(nx)}" cy="${f(ny)}" rx="${f(9 * ns)}" ry="${f(7 * ns)}" fill="${shade(skin, -0.12)}" stroke="${shade(skin, -0.45)}" stroke-width="2"/>`);
    if (nose === 'big') out.push(`<circle cx="${f(nx)}" cy="${f(ny + 2)}" r="${f(15 * ns)}" fill="#e8806c" stroke="#a4483a" stroke-width="2"/><circle cx="${f(nx - 4 * ns)}" cy="${f(ny - 4 * ns)}" r="${f(4 * ns)}" fill="#fff" opacity=".5"/>`);
    if (nose === 'carrot') out.push(`<path d="M${f(nx - 7 * ns)},${f(ny - 6 * ns)} L${f(nx + (24 + turn * 20) * ns)},${f(ny + 4)} L${f(nx - 7 * ns)},${f(ny + 6 * ns)}Z" fill="#ef7d22" stroke="#b55410" stroke-width="2"/>`);
    if (nose === 'cork') out.push(`<rect x="${f(nx - 8 * ns)}" y="${f(ny - 9 * ns)}" width="${f(16 * ns)}" height="${f(18 * ns)}" rx="3" fill="#c8a06a" stroke="#8a6a3a" stroke-width="2"/>` + [0, 1, 2].map((i) => `<circle cx="${f(nx - 3 * ns + i * 3 * ns)}" cy="${f(ny - 3 * ns + (i % 2) * 6 * ns)}" r="1.4" fill="#8a6a3a"/>`).join(''));
    if (nose === 'drawn') out.push(`<path d="M${f(nx - 2)},${f(ny - 10 * ns)} q${f(-6 * ns)},${f(12 * ns)} ${f(4 * ns)},${f(12 * ns)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`);

    // Beard (behind the mouth).
    const beard = t(s, 'beard');
    const my = ny + 26 + n(s, 'mouthY') * 12;
    const mw = 26 * n(s, 'mouthW');
    if (beard === 'full') out.push(`<path d="M${f(fx - fw * 0.8)},${f(ny - 4)} Q${f(fx - fw * 0.8)},${f(my + 62)} ${f(fx)},${f(my + 70)} Q${f(fx + fw * 0.8)},${f(my + 62)} ${f(fx + fw * 0.8)},${f(ny - 4)} Q${f(fx + fw * 0.4)},${f(my + 8)} ${f(fx)},${f(my + 10)} Q${f(fx - fw * 0.4)},${f(my + 8)} ${f(fx - fw * 0.8)},${f(ny - 4)}Z" fill="${bc}"/>`);
    if (beard === 'goatee') out.push(`<path d="M${f(fx - 16)},${f(my + 10)} Q${f(fx)},${f(my + 52)} ${f(fx + 16)},${f(my + 10)} Q${f(fx)},${f(my + 18)} ${f(fx - 16)},${f(my + 10)}Z" fill="${bc}"/>`);
    if (beard === 'stubble') for (let i = 0; i < 40; i++) out.push(`<circle cx="${f(fx + (rand() - 0.5) * fw * 1.3)}" cy="${f(my + rand() * 34 - 6)}" r="1.1" fill="${bc}" opacity=".7"/>`);

    // Mouth.
    const sm = n(s, 'smile');
    const op = n(s, 'open');
    const mx = fx + turn * 10;
    const lip = n(s, 'lipstick') > 0 ? t(s, 'lipColor') : INK;
    const lipW = n(s, 'lipstick') > 0 ? 3 + n(s, 'lipstick') * 3 : 3;
    const teeth = t(s, 'teeth');
    if (op > 0.05) {
      const h = 4 + op * 26;
      out.push(`<path d="M${f(mx - mw)},${f(my)} Q${f(mx)},${f(my + sm * 18 + h)} ${f(mx + mw)},${f(my)} Q${f(mx)},${f(my + sm * 10 - h * 0.15)} ${f(mx - mw)},${f(my)}Z" fill="#5a1f22" stroke="${lip}" stroke-width="${f(lipW)}" stroke-linejoin="round"/>`);
      if (teeth === 'full') out.push(`<path d="M${f(mx - mw * 0.85)},${f(my + 2)} Q${f(mx)},${f(my + sm * 8 + 6)} ${f(mx + mw * 0.85)},${f(my + 2)} Q${f(mx)},${f(my + sm * 9 - 2)} ${f(mx - mw * 0.85)},${f(my + 2)}Z" fill="#fff"/>`);
      if (t(s, 'tongue') === 'yes') out.push(`<ellipse cx="${f(mx + 4)}" cy="${f(my + sm * 10 + h * 0.6)}" rx="${f(mw * 0.4)}" ry="${f(6 + op * 6)}" fill="#e2687a"/>`);
    } else {
      out.push(`<path d="M${f(mx - mw)},${f(my)} Q${f(mx)},${f(my + sm * 18)} ${f(mx + mw)},${f(my)}" fill="none" stroke="${lip}" stroke-width="${f(lipW)}" stroke-linecap="round"/>`);
      if (t(s, 'tongue') === 'yes') out.push(`<path d="M${f(mx + 2)},${f(my + sm * 9)} q8,0 8,10 q0,8 -8,6z" fill="#e2687a" stroke="${INK}" stroke-width="1.5"/>`);
    }
    if (teeth === 'buck') out.push(`<rect x="${f(mx - 8)}" y="${f(my + sm * 8 - 1)}" width="7" height="10" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><rect x="${f(mx + 1)}" y="${f(my + sm * 8 - 1)}" width="7" height="10" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`);
    if (teeth === 'gap') out.push(`<rect x="${f(mx - 11)}" y="${f(my + sm * 7)}" width="8" height="8" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><rect x="${f(mx + 3)}" y="${f(my + sm * 7)}" width="8" height="8" rx="1.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`);
    if (teeth === 'tusks') [-1, 1].forEach((side) => out.push(`<path d="M${f(mx + side * mw * 0.7 - 4)},${f(my + sm * 6)} l4,-18 l4,18z" fill="#fff8e6" stroke="${INK}" stroke-width="1.5"/>`));

    // Mustache.
    const st = t(s, 'stache');
    const sy2 = (ny + my) / 2 + 2;
    if (st === 'handlebar') out.push(`<path d="M${f(mx)},${f(sy2 - 4)} q-14,-6 -26,4 q-10,8 -18,-6 q4,16 20,12 q12,-2 24,-6 q12,4 24,6 q16,4 20,-12 q-8,14 -18,6 q-12,-10 -26,-4z" fill="${bc}"/>`);
    if (st === 'chevron') out.push(`<path d="M${f(mx - 28)},${f(sy2 + 6)} Q${f(mx)},${f(sy2 - 16)} ${f(mx + 28)},${f(sy2 + 6)} Q${f(mx)},${f(sy2 - 2)} ${f(mx - 28)},${f(sy2 + 6)}Z" fill="${bc}"/>`);
    if (st === 'pencil') out.push(`<path d="M${f(mx - 20)},${f(sy2)} Q${f(mx)},${f(sy2 - 6)} ${f(mx + 20)},${f(sy2)}" stroke="${bc}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    if (st === 'walrus') out.push(`<path d="M${f(mx - 32)},${f(sy2 + 14)} Q${f(mx - 30)},${f(sy2 - 14)} ${f(mx)},${f(sy2 - 10)} Q${f(mx + 30)},${f(sy2 - 14)} ${f(mx + 32)},${f(sy2 + 14)} Q${f(mx)},${f(sy2 + 2)} ${f(mx - 32)},${f(sy2 + 14)}Z" fill="${bc}"/>`);
  }

  // Front hair and the ribbon.
  if (hairStyle !== 'none') {
    const hy = top + 4;
    const hr = rx * 0.82 * vol;
    if (hairStyle === 'short' || hairStyle === 'long' || hairStyle === 'wavy' || hairStyle === 'ponytail') out.push(`<path d="M${f(cx - hr)},${f(hy + ry * 0.32)} Q${f(cx - hr)},${f(hy - 22 * vol)} ${f(cx)},${f(hy - 26 * vol)} Q${f(cx + hr)},${f(hy - 22 * vol)} ${f(cx + hr)},${f(hy + ry * 0.32)} Q${f(cx + hr * 0.6)},${f(hy + 6)} ${f(cx + turn * 20)},${f(hy + 20)} Q${f(cx - hr * 0.6)},${f(hy + 6)} ${f(cx - hr)},${f(hy + ry * 0.32)}Z" fill="${hf}"/>`);
    if (hairStyle === 'bob') out.push(`<path d="M${f(cx - hr * 1.05)},${f(fy + 6)} Q${f(cx - hr * 1.15)},${f(hy - 28 * vol)} ${f(cx)},${f(hy - 28 * vol)} Q${f(cx + hr * 1.15)},${f(hy - 28 * vol)} ${f(cx + hr * 1.05)},${f(fy + 6)} L${f(cx + hr * 0.7)},${f(fy + 2)} L${f(cx + hr * 0.6)},${f(hy + 22)} Q${f(cx)},${f(hy + 34)} ${f(cx - hr * 0.6)},${f(hy + 22)} L${f(cx - hr * 0.7)},${f(fy + 2)}Z" fill="${hf}"/>`);
    if (hairStyle === 'spiky') out.push(`<path d="M${f(cx - hr)},${f(hy + 24)} ` + Array.from({ length: 7 }, (_, i) => { const q = (i + 0.5) / 7; const x = cx - hr + q * hr * 2; return `L${f(x - hr / 7)},${f(hy + 6)} L${f(x + (i - 3) * 3)},${f(hy - 30 * vol - (i % 2) * 10)}`; }).join(' ') + ` L${f(cx + hr)},${f(hy + 6)} L${f(cx + hr)},${f(hy + 24)} Q${f(cx)},${f(hy + 10)} ${f(cx - hr)},${f(hy + 24)}Z" fill="${hf}"/>`);
    if (hairStyle === 'mohawk') out.push(`<path d="M${f(cx - 16)},${f(hy + 8)} ` + Array.from({ length: 6 }, (_, i) => `L${f(cx - 22 + i * 9)},${f(hy - 40 * vol - (i % 2 ? 0 : 14))} L${f(cx - 16 + i * 8)},${f(hy - 4)}`).join(' ') + ` L${f(cx + 20)},${f(hy + 8)}Z" fill="${hf}"/>`);
    if (hairStyle === 'fringe') [-1, 1].forEach((side) => out.push(`<path d="M${f(cx + side * rx * 0.55)},${f(top + ry * 0.12)} q${f(side * rx * 0.4)},${f(ry * 0.08)} ${f(side * rx * 0.42)},${f(ry * 0.45)} q${f(-side * 12)},-6 ${f(-side * 18)},${f(-ry * 0.2)} q${f(-side * 6)},-10 ${f(-side * rx * 0.25)},${f(-ry * 0.22)}z" fill="${hf}"/>`));
    const rb = t(s, 'ribbon');
    if (rb !== 'none') {
      const rcx = hairStyle === 'ponytail' ? cx + rx * 0.62 : cx + hr * 0.55, rcy = hairStyle === 'ponytail' ? top + 22 : hy + 2;
      out.push(`<path d="M${f(rcx)},${f(rcy)} l-18,-12 v24z M${f(rcx)},${f(rcy)} l18,-12 v24z" fill="${RIBBON[rb]}"/><circle cx="${f(rcx)}" cy="${f(rcy)}" r="5" fill="${shade(RIBBON[rb], -0.3)}"/>`);
    }
  }

  // Neckwear sits where the head would meet the body, about the middle.
  if (!back) {
    const neck = t(s, 'neck');
    const nyk = cyW - ry * 0.04;
    if (neck === 'bowtie') out.push(`<path d="M${cx},${nyk} l-22,-12 v24z M${cx},${nyk} l22,-12 v24z" fill="${c1}"/><circle cx="${cx}" cy="${nyk}" r="5" fill="${shade(c1, -0.3)}"/>`);
    if (neck === 'bow') out.push(`<path d="M${cx},${nyk} q-34,-26 -36,0 q2,24 36,0z M${cx},${nyk} q34,-26 36,0 q-2,24 -36,0z" fill="${c2}"/><path d="M${cx},${nyk} l-10,30 M${cx},${nyk} l10,30" stroke="${c2}" stroke-width="7"/><circle cx="${cx}" cy="${nyk}" r="6" fill="${shade(c2, -0.25)}"/>`);
    if (neck === 'tie') out.push(`<path d="M${cx - 8},${nyk - 6} h16 l-3,8 l9,52 l-14,14 l-14,-14 l9,-52z" fill="${c1}"/>`);
    if (neck === 'scarf') out.push(`<path d="M${cx - rx * 0.85},${nyk - 6} Q${cx},${nyk + 14} ${cx + rx * 0.85},${nyk - 6} v16 Q${cx},${nyk + 30} ${cx - rx * 0.85},${nyk + 10}z" fill="${c2}"/><path d="M${cx + rx * 0.3},${nyk + 12} l6,50 h18 l-6,-52z" fill="${c2}"/>`);
    if (neck === 'gold') out.push(`<path d="M${cx - rx * 0.75},${nyk - 8} Q${cx},${nyk + 40} ${cx + rx * 0.75},${nyk - 8} Q${cx},${nyk + 12} ${cx - rx * 0.75},${nyk - 8}Z" fill="#e2b33c" stroke="#9c7a20" stroke-width="2"/>` + [-0.4, -0.2, 0, 0.2, 0.4].map((k) => `<circle cx="${f(cx + k * rx)}" cy="${f(nyk + 14 - Math.abs(k) * 22)}" r="3.5" fill="#2f5fbf"/>`).join(''));
    if (neck === 'fur') out.push(`<path d="M${cx - rx},${nyk - 4} ` + Array.from({ length: 10 }, (_, i) => `q${rx * 0.1},${i % 2 ? 18 : 26} ${rx * 0.2},0`).join(' ') + ` q-${rx},-24 -${rx * 2},0z" fill="#f2efe6" stroke="#d2ccbd" stroke-width="2"/>`);
    if (outfit === 'armor') [-1, 1].forEach((side) => out.push(`<path d="M${f(cx + side * rx * 0.62)},${f(nyk)} q${f(side * rx * 0.45)},-26 ${f(side * rx * 0.55)},18 q${f(-side * rx * 0.3)},6 ${f(-side * rx * 0.5)},-4z" fill="${c1}" stroke="${shade(c1, -0.4)}" stroke-width="2"/>`));
  }

  // Hat on top, then whatever the right hand holds.
  out.push(hat(t(s, 'hat'), cx + turn * rx * 0.18, top + 6, rx, t(s, 'hatColor')));
  if (!back) out.push(held(t(s, 'hold'), f(handR[0]), f(handR[1]), c1));
  out.push(`</g>`);
  return out.join('');
}
