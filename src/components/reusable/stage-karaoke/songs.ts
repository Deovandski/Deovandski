/**
 * stage-karaoke/songs.ts: Stage Fright Karaoke's five songs (#421), as plain data. No imports and no DOM.
 *
 * A song is lines of notes. A note is [pitch, beats, syllable?, vibrato?]: pitch is a MIDI number (60 is middle C, 0 is a
 * rest), beats at the song's bpm, the syllable shown under the bars (with its own trailing space or none, so syllables
 * join into words), and 1 for a vibrato bar on Passionate. `rest` is the silence after a line. Chords are
 * [root MIDI, kind, beats] for the 8-bit backing, from the first sung beat (the count-in uses the first chord).
 *
 * Public domain melodies keep their real words (Madama Butterfly's libretto, Illica and Giacosa, 1904). The two originals
 * have stand-in words written for this game; they only nod to the shows they're named for, and use none of their music.
 * Subtitles live in the page (translated), keyed `sub-<song id>-<line number>`.
 */
export type Note = [number, number, string?, 1?];
export type Line = { notes: Note[]; rest?: number };
export type Chord = [number, 'M' | 'm' | '7', number];
export type Song = {
  id: string;
  bpm: number;
  beatsPerBar: number;
  lang: string; // the lyrics' language ('' for none)
  lines: Line[];
  chords: Chord[];
  level: 1 | 2 | 3;
};

// Giselle, Act I peasant pas de deux (Adolphe Adam, 1841): the melody of Mutopia's public-domain piano edition
// (Mutopia-2006/12/22-897, arr. Laurence Sardain), its first 24 bars. A ballet, so no words.
const giselle: Note[] = (
  [
    [71, 0.5], [72, 0.5], [69, 0.5], [64, 0.5], [66, 0.5], [67, 0.5], [71, 0.5], [62, 0.5], [64, 0.5], [62, 0.5], [64, 0.5],
    [62, 0.5], [69, 0.5], [71, 1], [67, 0.5], [71, 0.5], [72, 0.5], [69, 0.5], [64, 0.5], [66, 0.5], [67, 0.5], [71, 0.5],
    [62, 0.5], [64, 0.5], [62, 0.5], [64, 0.5], [62, 0.5], [69, 0.5], [67, 1], [0, 0.5], [71, 0.5], [72, 0.5], [69, 0.5],
    [64, 0.5], [66, 0.5], [67, 0.5], [71, 0.5], [62, 0.5], [64, 0.5], [62, 0.5], [64, 0.5], [62, 0.5], [69, 0.5], [71, 1],
    [67, 0.5], [71, 0.5], [72, 0.5], [69, 0.5], [64, 0.5], [66, 0.5], [67, 0.5], [71, 0.5], [62, 0.5], [64, 0.5], [62, 0.5],
    [64, 0.5], [62, 0.5], [69, 0.5], [67, 1], [0, 0.5], [67, 0.5], [67, 0.5], [72, 0.5], [67, 0.5], [72, 0.5], [67, 1.5],
    [72, 0.5], [67, 0.5], [72, 0.5], [71, 0.5], [72, 0.5], [73, 1], [74, 0.5], [67, 0.5], [67, 0.5], [74, 0.5], [67, 0.5],
    [74, 0.5], [67, 1.5], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [71, 1], [72, 0.5], [67, 0.5],
  ] as [number, number][]
).map(([p, b]) => [p, b]);

const split = (notes: Note[], at: number[]): Line[] => {
  const out: Line[] = [];
  let from = 0;
  for (const to of [...at, notes.length]) {
    out.push({ notes: notes.slice(from, to) });
    from = to;
  }
  return out;
};

export const SONGS: Song[] = [
  {
    // Madama Butterfly, Act II, "Coro a bocca chiusa" (Puccini, 1904): hummed with closed lips. Written from memory.
    id: 'humming',
    bpm: 72,
    beatsPerBar: 4,
    lang: '',
    level: 1,
    lines: [
      { notes: [[65, 1, 'mmm '], [70, 1, 'mmm '], [72, 1, 'mmm '], [74, 2, 'mmm '], [75, 0.5, 'm-'], [74, 0.5, 'm '], [72, 1, 'mmm '], [70, 1, 'mmm '], [72, 3, 'mmm…']] },
      { notes: [[74, 1, 'mmm '], [75, 1, 'mmm '], [77, 2, 'mmm '], [79, 1, 'mmm '], [77, 1, 'mmm '], [75, 1, 'mmm '], [74, 1, 'mmm '], [75, 2, 'mmm '], [74, 1, 'mmm '], [72, 1, 'mmm…']] },
      { notes: [[70, 1, 'mmm '], [72, 1, 'mmm '], [74, 1, 'mmm '], [72, 1, 'mmm '], [70, 1, 'mmm '], [69, 1, 'mmm '], [70, 6, 'mmm…', 1]] },
    ],
    chords: [[58, 'M', 4], [55, 'm', 4], [51, 'M', 2], [53, '7', 2], [58, 'M', 4], [51, 'M', 4], [48, 'm', 2], [53, '7', 2], [58, 'M', 2], [51, 'M', 2], [53, '7', 2], [58, 'M', 6]],
  },
  {
    // Madama Butterfly, Act II, "Un bel dì, vedremo" (Puccini, 1904; libretto by Illica and Giacosa). The opening lines
    // and the last word, "l'aspetto", with its high note. Written from memory.
    id: 'unbeldi',
    bpm: 66,
    beatsPerBar: 4,
    lang: 'it',
    level: 3,
    lines: [
      { notes: [[73, 0.5, 'Un '], [75, 0.5, 'bel '], [73, 1.5, 'dì, '], [70, 0.5, 've'], [68, 0.5, 'dre'], [70, 1.5, 'mo']], rest: 1 },
      { notes: [[68, 0.5, 'le'], [70, 0.5, 'var'], [73, 0.5, 'si un '], [75, 1, 'fil '], [77, 0.5, 'di '], [75, 0.5, 'fu'], [73, 1.5, 'mo']], rest: 1 },
      { notes: [[70, 0.5, 'sul'], [73, 0.5, 'l’e'], [75, 0.5, 'stre'], [77, 1, 'mo '], [78, 0.5, 'con'], [77, 0.5, 'fin '], [75, 0.5, 'del '], [77, 0.5, 'ma'], [73, 2, 're.']], rest: 1 },
      { notes: [[73, 0.5, 'E '], [77, 0.5, 'poi '], [78, 0.5, 'la '], [80, 1, 'na'], [78, 0.5, 've ap'], [77, 0.5, 'pa'], [75, 2, 're.']], rest: 1.5 },
      { notes: [[78, 1, 'l’a'], [80, 1, 'spet'], [82, 4, 'to!', 1]] },
    ],
    chords: [[54, 'M', 3], [51, 'm', 3], [59, 'M', 3], [61, '7', 3], [54, 'M', 2], [58, 'm', 2], [59, 'M', 2], [61, '7', 1.5], [54, 'M', 3.5], [51, 'm', 3.5], [61, '7', 2], [54, 'M', 6]],
  },
  {
    // Giselle, Act I peasant pas de deux (Adam, 1841). See giselle above.
    id: 'giselle',
    bpm: 96,
    beatsPerBar: 2,
    lang: '',
    level: 2,
    lines: split(giselle, [14, 30, 44, 60, 73]),
    chords: [
      [0, 'M', 0.5],
      ...Array.from({ length: 8 }, (_, i): Chord => (i % 2 ? [55, 'M', 2] : [50, '7', 2])),
      ...Array.from({ length: 8 }, (_, i): Chord => (i % 2 ? [55, 'M', 2] : [50, '7', 2])),
      [48, 'M', 2], [48, 'M', 2], [48, 'M', 2], [55, '7', 2], [55, '7', 2], [55, '7', 2], [55, '7', 2], [48, 'M', 2],
    ],
  },
  {
    // An original showtune strut for the musicals Deo has seen (Hamilton, The Book of Mormon, Two Strangers, Singin' in
    // the Rain): a hip-hop beat and a tap break, stand-in words. None of their music or words.
    id: 'broadway',
    bpm: 120,
    beatsPerBar: 4,
    lang: 'en',
    level: 3,
    lines: [
      { notes: [[67, 0.5, 'Lights '], [67, 0.5, 'up, '], [70, 1, 'here '], [67, 0.5, 'we '], [65, 1.5, 'go!']], rest: 0 },
      { notes: [[72, 0.5, 'Step '], [70, 0.5, 'to '], [67, 0.5, 'the '], [70, 1, 'beat '], [72, 0.5, 'and '], [75, 1, 'own '], [72, 0.5, 'the '], [70, 2, 'floor']], rest: 0 },
      { notes: [[67, 0.5, 'Lights '], [67, 0.5, 'up, '], [70, 1, 'here '], [67, 0.5, 'we '], [65, 1.5, 'go!']], rest: 0 },
      { notes: [[72, 0.5, 'Step '], [70, 0.5, 'to '], [67, 0.5, 'the '], [70, 1, 'beat '], [72, 0.5, 'and '], [75, 1, 'own '], [77, 0.5, 'the '], [75, 2, 'floor']], rest: 0 },
      { notes: [[67, 0.5, 'One '], [70, 0.5, 'more '], [72, 1, 'song, '], [67, 0.5, 'one '], [70, 0.5, 'more '], [72, 2, 'bow']], rest: 1 },
      { notes: [[72, 0.5, 'Ev'], [75, 0.5, 'ery '], [77, 1, 'seat '], [75, 0.5, 'is '], [72, 1, 'full '], [70, 0.5, 'to'], [72, 2, 'night']], rest: 1 },
      { notes: [[72, 0.5, 'Tap '], [72, 0.5, 'tap '], [72, 1, 'tap, '], [70, 0.5, 'the '], [67, 1, 'rain '], [65, 0.5, 'comes '], [63, 2, 'down']], rest: 1 },
      { notes: [[75, 1, 'Hands '], [72, 1, 'up, '], [70, 0.5, 'take '], [67, 0.5, 'it '], [72, 4, 'home!', 1]] },
    ],
    chords: Array.from({ length: 15 }, (_, i): Chord => [[48, 'm', 4], [56, 'M', 4], [58, 'M', 4], [55, '7', 4]][i % 4] as Chord),
  },
  {
    // An original watery circus waltz for Cirque du Soleil's O, stand-in words. None of its music or words.
    id: 'splash',
    bpm: 132,
    beatsPerBar: 3,
    lang: 'en',
    level: 2,
    lines: [
      { notes: [[76, 2, 'Round '], [74, 1, 'and '], [72, 2, 'round '], [71, 1, 'the '], [69, 1, 'wa'], [72, 1, 'ter '], [76, 4, 'ring']], rest: 2 },
      { notes: [[77, 2, 'Spin'], [76, 1, 'ning '], [74, 2, 'sil'], [72, 1, 'ver '], [71, 1, 'in '], [74, 1, 'the '], [67, 4, 'light']], rest: 2 },
      { notes: [[76, 2, 'Dive '], [74, 1, 'in'], [72, 2, 'to '], [71, 1, 'the '], [69, 1, 'deep '], [71, 1, 'blue '], [72, 4, 'night']], rest: 2 },
      { notes: [[81, 3, 'Splash! '], [79, 1, 'And '], [77, 2, 'rise '], [76, 1, 'to '], [74, 1, 'take '], [76, 1, 'a '], [69, 6, 'bow!', 1]] },
    ],
    chords: Array.from({ length: 21 }, (_, i): Chord => [[57, 'm', 3], [53, 'M', 3], [48, 'M', 3], [52, '7', 3]][i % 4] as Chord),
  },
];
