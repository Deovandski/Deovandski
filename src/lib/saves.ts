// Everything the site saves in this browser (#142). One list, read by:
//   - src/pages/debug.astro: a SAVES section on /debug/ shows each one, what it holds and how big it is here;
//   - Settings › Master reset, which removes every one of them (src/components/SettingsMenu.astro);
//   - the build: debug.astro stops the build if a key below isn't named in PRIVACY.md.
// The standard: anything worth keeping (high scores, progress, a game's own settings) is saved in the browser's local
// storage, never in a cookie and never sent anywhere (the site has no server to send it to). Add a game's key here,
// name it in PRIVACY.md, and pass it to the game as its saveKey.
export type SaveInfo = {
  key: string; // the local storage key; with `prefix`, every key that starts with it
  label: string; // what it belongs to, as shown on /debug/
  holds: string; // what's in it, in a few words
  prefix?: boolean;
};

export const SAVES: SaveInfo[] = [
  { key: 'deovandski-site', label: 'Settings', holds: 'language, text size and Vraki mode' },
  { key: 'paper-plane-best', label: 'Paper plane', holds: 'best distance' },
  { key: 'balls-farm', label: 'Balls farm', holds: 'the whole farm' },
  { key: 'pixel-pet:', label: 'Pixel pets', holds: 'each pet, one key per pet', prefix: true },
  { key: 'holy-rite', label: 'The Holy Rite', holds: 'best score and rank per path, sound on or off' },
  {
    key: 'bateia',
    label: 'Bateia (gold panning)',
    holds: 'the gold vial (milligrams, pans, colors), best recovery, phone motion on or off',
  },
  { key: 'temple-keeper', label: 'Temple Keeper', holds: 'best week score and weeks played' },
  { key: 'bomb-deck', label: 'Defuse the deck', holds: 'best run, wins and games played' },
  { key: 'brain-chemistry', label: 'Brain Chemistry', holds: 'best game and games played' },
  {
    key: 'memory-match',
    label: 'Concentration',
    holds: 'best tries and time per setting, wins, and the last settings used',
  },
  {
    key: 'stage-karaoke',
    label: 'Stage Fright Karaoke',
    holds: 'best score per song, difficulty and control, and the sound setting',
  },
  { key: 'spud-creator', label: 'Create-a-Spud', holds: 'your last spud (every slider and pick) and its name' },
  { key: 'perfect-egg', label: 'Perfect egg', holds: 'best rating per egg, sound on or off' },
  { key: 'whack-a-miku', label: 'Whack-a-Miku', holds: 'best score' },
  { key: 'shisa-kanko', label: 'Point and call', holds: 'best shift and shifts played' },
  {
    key: 'sticky-notes',
    label: 'Sticky Note Madness',
    holds: 'the most seconds left on each day you cleared, and games played',
  },
  { key: 'macro-guess', label: 'Guess the macros', holds: 'best round and rounds played' },
  { key: 'deo-vs-crowd', label: 'Deo vs. the Crowd', holds: 'best streak and runs played' },
  { key: 'would-eat', label: 'Would Deo eat it?', holds: 'best round and rounds played' },
  { key: 'where-was-deo', label: 'Where was Deo?', holds: 'best score' },
  { key: 'ice-fishing', label: 'Ice fishing', holds: 'fish caught, the biggest, sound and reverse scroll' },
  { key: 'saturday-night-fever', label: 'Night Fever', holds: 'best on-beat streak per routine, music on or off' },
  { key: 'dino-ambush', label: 'Dino Ambush', holds: 'rounds won and lost' },
  { key: 'terminal-typer', label: 'Type like a hacker', holds: 'best WPM and accuracy per length' },
  { key: 'old-pc', label: 'My old blog', holds: 'the old PC’s sound on or off' },
  {
    key: 'field-kit',
    label: 'Field kit',
    holds:
      'up to three marked spots (their position) and a running timer; shared with the power-save page (/field-kit/)',
  },
  {
    key: 'death-clock',
    label: 'Your death clock',
    holds: 'the date your clock runs out, only if you ticked "Remember my clock" (never your answers)',
  },
  { key: 'shooting-deo', label: 'Shooting Deo', holds: 'how many times you have seen Deo ride a shooting star' },
  {
    key: 'hype-comments',
    label: 'Hype comments',
    holds: 'how many times you have seen the comments drift under the King of Hues',
  },
  {
    key: 'fishing-hello',
    label: 'Fishing Deo',
    holds: 'that he already greeted you, so he says something else next time',
  },
  {
    key: 'facet-milestones',
    label: 'Tab milestones',
    holds: 'which of the 10- and 20-tab banners were already shown (never which tabs you opened)',
  },
  {
    key: 'lust-banner-seen',
    label: 'Lust tab',
    holds: 'that one of its two banners was already shown (not which one)',
  },
  {
    key: 'inspection-check:',
    label: 'Inspection check',
    holds:
      'the time you flipped each switch on the Tracker page, for today and the 2 days before; one key per checklist (going-out, am-gym, sleep)',
    prefix: true,
  },
  {
    key: 'survival-notice',
    label: 'Survival guide',
    holds: 'that the installed app already told you the guide works offline',
  },
];
