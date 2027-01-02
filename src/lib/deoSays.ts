/**
 * What fishing Deo says on the home page (FishingDeo, #735). One line a thought: add, change or remove one here, and
 * nothing else needs to know. Short ones fit his bubble best (up to about 50 letters while he waits, 40 for a catch).
 * They're translated like the rest of the page; `keep` leaves one as it is in every language.
 */
import type { CatchLine } from '../components/reusable/fishing-deo/scene';

/** Always the first thing he says on someone's first visit. */
export const HELLO = 'Howdy there partner!';

/** What he says, until his next catch, to someone who has opened more than NOSY_TABS different tabs. */
export const NOSY = 'u stalking me?';
export const NOSY_TABS = 15;

/** While he waits for a bite, one at random. From what Deovandski wrote on the site. */
export const SAYINGS = [
  // Fishing
  'So many countries to fish, so little time huehue',
  'Lazy fishing is still fishing',
  "I'm here for the deep-fried walleye",
  'Beats fishing in a blizzard. Been there',
  'Pro tip: yellow snow is not bait',
  'None of this made my dating profile',
  'Grab a beer and sit down, partner',
  // The website
  "You had to come find me. I'm impressed",
  'My virtual kingdom, my rules',
  'No tracking here. I have no idea who you are',
  'The algorithm will never find me here',
  'Log off and touch grass. Or a pier',
  'Curious? Just ask me straight',
  'Just a guy with too many ideas',
  // How he runs things
  'Fail fast, fail often. Same with fishing',
  "This nap is a hard commitment. It's on the calendar",
  'Work gets a ticket. Naps get a hammock',
  'Point at the float, say it out loud. Shisa Kanko!',
  'Recharging my energy bandwidth...',
  "Action or inaction, it's all seed",
  'Do better! Right after this nap',
  'Lifemaxxing, one cast at a time',
  'Drag your dreams into reality. I dragged a hammock',
  'Going with the flow. Very ADHD of me',
  'Autistic me says wait. ADHD me says cast again',
  // The rest of him
  'Sensitive nose, smelly hobby. Send help',
  'Himalayan salt on a steak? Heathen!',
  'Will trade churrasco for Spotted Cow',
  'If I stepped on your feet in Osaka: free churrasco',
  'Sorry about the giant light stick at the show',
  'Two Miku concerts in one year? Damn right!',
  'Tone deaf, but I can keep a beat',
  "I don't fly the plane, but I sure ride a lot of them",
  'Peeta gets his cut in cat treats',
  "It's not really camping when it's work, is it?",
  'I invented a whole writing system. As one does',
  'Fishing and naps: peanut butter and raspberry jelly',
  'Thousands of hours of games, and here I am fishing',
  'I value still having my teeth, so I fish',
];

/** While he holds up his catch, one at random of those that fit it: any catch, a fish, junk, or that very thing. */
export const CATCH_LINES: CatchLine[] = [
  { text: 'huehuehue', keep: true },
  { text: 'HUEHUEHUEHUE', keep: true },
  { text: 'BRBRBR huehuehue', keep: true },
  { text: 'Tiny fish, big pride', when: 'fish' },
  { text: 'Deep fry it? Nah, go home bud', when: 'fish' },
  { text: 'Hold still, capturing the moment', when: 'fish' },
  { text: 'Dating profile material huehue', when: 'fish' },
  { text: 'Bountiful harvest! All one of it', when: 'fish' },
  { text: 'A Sanbi! Somebody do the prayer dance', when: 'sanbi' },
  { text: 'Sabala: the "my first fish" fish', when: 'sabala' },
  { text: 'Magatum! Sushi grade huehue', when: 'magatum' },
  { text: 'Galokamp. Wanna fight, bro?', when: 'galokamp' },
  { text: "Tainhamu, what's in those cheeks?", when: 'tainhamu' },
  { text: 'Catching jack shit, as usual', when: 'junk' },
  { text: 'Fail fast, fail often', when: 'junk' },
  { text: 'That goes in the trash pile', when: 'junk' },
  { text: "A boot. Where's the other one?", when: 'boot' },
  { text: 'Solid boot. Zero stars on flavor', when: 'boot' },
  { text: 'Yesterday’s news, extra soggy', when: 'journal' },
  { text: 'Somebody’s balls! Finders keepers', when: 'purse' },
  { text: 'Bottled water. From the water. Bro', when: 'water' },
  { text: 'Teeth! Not mine, I checked', when: 'teeth' },
];
