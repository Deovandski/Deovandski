/**
 * The links between tabs (#475, #499, #548): one list, read by every tab's ⇄ Facets box (TabFacets), by the Facet Charts page
 * (/facet-charts/) and by the build check (scripts/check-tab-links.mjs). A tab can point to as many tabs as it likes,
 * one line per target, and every line has its line back (Deo, #560): add Y → X with X → Y, or the build stops.
 *
 *   from   the tab the line sits in.
 *   to     the tab it points to (its icon and name come from src/lib/facets.ts).
 *   hash   optional: a spot inside that tab instead of its top (#pets-peeta, #biomarkers-exercise, #hacks-calendar-bound).
 *   lead   the words under the target's divider in the ⇄ Facets box: short, in Deo's voice, from his own words on the
 *          tab. A closing ":" shows as ".".
 *   after  optional: a sentence or three more.
 *
 * A pair (two tabs pointing at each other) is worked out from the list and shows ⇄ on both entries. Each tab shows its
 * entries in its ⇄ Facets box (`<TabFacets from="movement" />`, A to Z by target); the rules are in .claude/rules/tabs.md, "Links
 * between tabs". Keep the list grouped by `from`, A to Z.
 */
export type TabLink = {
  from: string;
  to: string;
  hash?: string;
  lead: string;
  after?: string;
};

export const TAB_LINKS: TabLink[] = [
  {
    from: 'anime',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'Depressed, heavily masked, and unable to break the loop: how I got there, and out.',
  },
  { from: 'anime', to: 'miku', lead: 'From anime to the diva herself.' },
  {
    from: 'anime',
    to: 'lust',
    lead: 'Anime was the match dropped on the gasoline that fueled my self-discovery.',
    after: 'How far can I push Ecchi? 😏',
  },
  {
    from: 'audhd',
    to: 'anime',
    lead: 'One anime hit me like a freight train in 2019 and triggered hyperfocus.',
  },
  {
    from: 'audhd',
    to: 'author',
    lead: 'All that pent-up energy, before my unmasking and the rebound, fueled the novel series.',
  },
  {
    from: 'audhd',
    to: 'aviation',
    lead: 'With my autistic brain, it’s no surprise I love aviation.',
  },
  {
    from: 'audhd',
    to: 'biomarkers',
    lead: 'Where I check whether a patch works: sleep, heart rate and stress, day by day.',
  },
  {
    from: 'audhd',
    to: 'botw',
    lead: 'A strange thing for my autism to get hooked on, but it clearly works.',
  },
  {
    from: 'audhd',
    to: 'camping',
    lead: 'If only I’d known I was masking my AuDHD by sheer willpower.',
  },
  {
    from: 'audhd',
    to: 'cooking',
    lead: 'Going with the flow is very ADHD of me: no recipes, and I don’t write stuff down.',
  },
  {
    from: 'audhd',
    to: 'death',
    lead: 'The masking itself was corroding my soul and draining its energy every single day.',
  },
  {
    from: 'audhd',
    to: 'dev',
    lead: 'Being a developer for a living was a special interest: endless fuel to keep me going, at a price.',
  },
  {
    from: 'audhd',
    to: 'gamedev',
    lead: 'A guy with too many ideas alongside a brain powered by AuDHD.',
  },
  {
    from: 'audhd',
    to: 'hacks',
    hash: '#hacks-systematize-your-brain',
    lead: 'An inner council, where the opposing forces meet in the middle and help steer the boat together.',
  },
  {
    from: 'audhd',
    to: 'influencer',
    lead: 'The influencer “Artist Deo” persona acted as a really good mask.',
    after: 'Cracking the social media algorithm was a special interest too.',
  },
  {
    from: 'audhd',
    to: 'lust',
    lead: 'With all the masking, something has to give. Lust was one way I coped.',
  },
  {
    from: 'audhd',
    to: 'mentor',
    lead: 'I refuse to amputate parts of myself to become easier to classify.',
    after: 'My core mantras are fueled by AuDHD in one way or another.',
  },
  {
    from: 'audhd',
    to: 'miku',
    lead: 'My ADHD side completely took over with excitement, and those three days still feel dreamy in my head.',
  },
  {
    from: 'audhd',
    to: 'movement',
    lead: 'It had fucking finally clicked! I’m full-blown AuDHD.',
  },
  {
    from: 'audhd',
    to: 'pets',
    hash: '#pets-peeta',
    lead: 'Peeta is the true alarm clock in the house.',
  },
  {
    from: 'audhd',
    to: 'tattoo',
    lead: 'Be Awesome! is my autistic side. Do Better! is my ADHD side to the core.',
  },
  {
    from: 'audhd',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'The real me was already learning to mask, and to flip masks depending on the social situation.',
  },
  {
    from: 'author',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'My Vol. 1 afterword said GAD. It turned out to be AuDHD.',
  },
  {
    from: 'author',
    to: 'dnd',
    lead: 'With all the world lore I’ve created, I put the peanut butter and raspberry jelly together: a West Marches D&amp;D campaign, so people can party in my world.',
  },
  {
    from: 'author',
    to: 'gamedev',
    lead: 'But there’s more! Check out the Sinoi the Fisherman game!',
  },
  {
    from: 'author',
    to: 'multilingual',
    lead: 'It all started with the Vraki Writing System, such a cornerstone of who I am.',
  },
  {
    from: 'author',
    to: 'lust',
    lead: 'All that pent-up energy, before my unmasking and the rebound, fueled the novel series.',
    after: 'My Vol 4 afterword holds all I’ll say about it publicly.',
  },
  {
    from: 'author',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'A light novel series is a project too, and its website has a Playground where ideas get prototyped.',
  },
  {
    from: 'author',
    to: 'family',
    lead: 'My parents always backed my creative side, and that’s a big part of how a writer got started.',
  },
  {
    from: 'author',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'Being an author got me invited to The Book That Goes Wrong’s premiere.',
  },
  {
    from: 'author',
    to: 'influencer',
    hash: '#influencer-gifts',
    lead: 'Anime Fargo 2024 was the author side; posting it was the influencer side.',
  },
  {
    from: 'aviation',
    to: 'audhd',
    lead: 'Why my autistic brain loves a flying pile of systems with firm rules, research included.',
  },
  {
    from: 'aviation',
    to: 'hacks',
    hash: '#hacks-externalize-your-conscience',
    lead: 'A plane is a flying pile of systems with firm rules.',
    after:
      'Crosschecks, workflows and steps keep it in the air, and they’re how I externalize my conscience on the ground: life hack #4.',
  },
  {
    from: 'aviation',
    to: 'family',
    lead: 'My parents worked in the industry. I even helped my mom on the SABRE system.',
  },
  {
    from: 'aviation',
    to: 'traveler',
    lead: 'I may not fly the plane yet, but I sure ride a lot of them.',
  },
  {
    from: 'biomarkers',
    to: 'audhd',
    hash: '#audhd-patches',
    lead: 'The patches these numbers put to the test.',
  },
  {
    from: 'biomarkers',
    to: 'movement',
    lead: 'Where the training happens.',
    after: 'The bike rides I logged count toward my exercise minutes here.',
  },
  { from: 'boardgames', to: 'cardgames', lead: 'Same table, fewer pieces.' },
  {
    from: 'boardgames',
    to: 'dnd',
    lead: 'The longest board game of them all.',
  },
  {
    from: 'botw',
    to: 'audhd',
    lead: 'The autism that got hooked on these guys.',
  },
  {
    from: 'botw',
    to: 'churrasco',
    lead: 'I can even make Churrasco in exchange for Spotted Cow!',
  },
  {
    from: 'camping',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'Masking my AuDHD by sheer willpower: what came before, and after.',
  },
  {
    from: 'camping',
    to: 'family',
    lead: 'Working with my father in the middle of the Amazon. It’s not really camping when it’s work.',
  },
  {
    from: 'camping',
    to: 'fishing',
    lead: 'Ice fishing: a dear friend got me hooked.',
  },
  { from: 'cardgames', to: 'boardgames', lead: 'Same table, more pieces.' },
  {
    from: 'churrasco',
    to: 'cooking',
    lead: 'The Pope cooks off the altar too.',
  },
  {
    from: 'churrasco',
    to: 'botw',
    lead: 'These RedLetterMedia hacks always bring me joy with the BOTWs!',
    after: 'If one of them ever stumbles here, I can make Churrasco in exchange for Spotted Cow.',
  },
  {
    from: 'concert',
    to: 'miku',
    lead: 'The diva gets a tab of her own: every Miku concert since Mikunopolis 2011.',
  },
  {
    from: 'concert',
    to: 'musician',
    lead: 'Tone deaf, but I can keep a beat: drums are on my backlog.',
  },
  {
    from: 'cooking',
    to: 'audhd',
    hash: '#audhd-research',
    lead: 'My sensitive nose is the AuDHD in me. The research on the senses is there.',
  },
  {
    from: 'cooking',
    to: 'churrasco',
    lead: 'Churrasco warrants a facet of its own!',
  },
  {
    from: 'cooking',
    to: 'family',
    lead: 'Like my mom, I don’t follow recipes and I don’t write stuff down.',
  },
  { from: 'cooking', to: 'foodie', lead: 'Eating out instead?' },
  {
    from: 'death',
    to: 'audhd',
    lead: 'Much of what I’d been fighting was the negative side of AuDHD.',
  },
  {
    from: 'death',
    to: 'movement',
    lead: '2016 nearly took everything I had worked so hard for. The gym is how I rebuilt.',
  },
  {
    from: 'death',
    to: 'mentor',
    lead: 'I reverse-engineered my way of life from one core fact: that I will perish.',
  },
  {
    from: 'death',
    to: 'miku',
    lead: 'Song #1 at my funeral is sung by Hatsune Miku.',
    after:
      'Shi no Aria comes from THE END, the first Vocaloid opera: a whole show about what death and endings mean. Fitting, for the diva who’s been with me since long before I first saw her live at Mikunopolis 2011.',
  },
  {
    from: 'death',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'The core of project management: don’t waste time.',
    after: 'Prototyping is how I fail fast, so I stop pouring energy into shit that won’t pan out.',
  },
  {
    from: 'death',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'Where masking started: high school, and on stage.',
  },
  {
    from: 'death',
    to: 'influencer',
    lead: 'Cutting off social media was me choosing how to spend the time I have left.',
  },
  {
    from: 'death',
    to: 'traveler',
    lead: 'Making the most of every second includes going out and seeing the world.',
  },
  {
    from: 'dev',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'What that endless fuel cost me, year by year.',
  },
  {
    from: 'dev',
    to: 'miku',
    lead: 'One of my first apps out in the wild, Vocaloid Radio, was born from my love for the diva.',
    after: 'Spreading the joy of Vocaloid is the very reason I went for computer science.',
  },
  {
    from: 'dev',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'Before I manage it, I prototype it: fail fast, fail often.',
  },
  {
    from: 'dev',
    to: 'influencer',
    lead: 'The one social profile I kept active is my LinkedIn.',
  },
  {
    from: 'dnd',
    to: 'author',
    lead: 'Want to play a D&amp;D West Marches set on #HusbandOutWorld? I got you!',
  },
  {
    from: 'dnd',
    to: 'boardgames',
    lead: 'When the party isn’t rolling for initiative.',
  },
  {
    from: 'family',
    to: 'cooking',
    lead: 'No recipes means more potential out of things, and failures too. Also discovering new things, and using up more stuff from the fridge: we keep a lean fridge to prevent clutter and spoilage.',
  },
  {
    from: 'family',
    to: 'aviation',
    lead: 'I grew up around aviation: my parents worked in the industry.',
    after: 'They did the right thing by pushing me to make my own decision… and I ended up in software development.',
  },
  {
    from: 'family',
    to: 'camping',
    lead: 'I was technically “camping” when I was working with my father in the middle of the Amazon.',
    after: 'But it’s not really camping when it’s work, is it?',
  },
  {
    from: 'family',
    to: 'author',
    lead: 'Their support for my creative side is a big part of why I’m an author.',
  },
  {
    from: 'family',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'Mom taught me how to mask without knowing it.',
  },
  {
    from: 'family',
    to: 'influencer',
    lead: 'Mom’s live TV days taught me the masks I later wore as Influencer Deo.',
  },
  { from: 'fishing', to: 'camping', lead: 'Camping and hiking, since 2025.' },
  {
    from: 'fishing',
    to: 'influencer',
    lead: 'This was made by my social influencer facet, but it’s something all my sides treasure: having fun!',
  },
  {
    from: 'fishing',
    to: 'traveler',
    lead: 'I’ve fished in 3 countries so far: Brazil, the United States and Malaysia.',
  },
  {
    from: 'foodie',
    to: 'cooking',
    lead: 'Making it at home instead?',
  },
  {
    from: 'foodie',
    to: 'influencer',
    lead: 'Technically being an influencer, but minus the toxic side of social media, I’d say.',
  },
  {
    from: 'foodie',
    to: 'traveler',
    lead: 'Where I’ve been, and how I plan a trip.',
  },
  {
    from: 'gamedev',
    to: 'audhd',
    lead: 'The brain behind a guy with too many ideas.',
  },
  {
    from: 'gamedev',
    to: 'author',
    lead: 'Sinoi the Fisherman is set in the world of #HusbandOutWorld.',
  },
  {
    from: 'gamedev',
    to: 'gamer',
    lead: 'Where the hours actually went:',
    after: 'Truth be told, I spent way more time playing games than making my own.',
  },
  {
    from: 'gamedev',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'Fail fast, fail often: why so many of my games are Experiments.',
  },
  {
    from: 'gamedev',
    to: 'influencer',
    hash: '#influencer-play',
    lead: 'The algorithm’s tricks became one of my games, on Influencer’s ▶ Play.',
  },
  {
    from: 'gamedev',
    to: 'musician',
    lead: 'My games’ music lives on my playlist shelf, starting with the Sinoi the Fisherman OST.',
  },
  {
    from: 'gamer',
    to: 'gamedev',
    lead: 'I make games too, now and then:',
    after: 'See what I’ve cooked so far.',
  },
  {
    from: 'gamer',
    to: 'miku',
    lead: 'Project DIVA keeps pulling me back for my Miku fix.',
    after: 'The rest of the obsession lives there: every Miku concert since Mikunopolis 2011.',
  },
  {
    from: 'gamer',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'Rock Band guitars inspired my high school mock play.',
  },
  {
    from: 'hacks',
    to: 'audhd',
    hash: '#audhd-wiring',
    lead: 'The opposing forces these tools bring together.',
  },
  {
    from: 'hacks',
    to: 'aviation',
    lead: 'Life hack #4 is, in a way, related to aviation.',
    after: 'Crosschecks, workflows and steps, so nothing rides on memory alone.',
  },
  { from: 'hacks', to: 'mentor', lead: 'The mindset behind these tools:' },
  {
    from: 'hacks',
    to: 'miku',
    lead: 'Something new, or “work” under a different paradigm, is what adds bandwidth back to the soul.',
    after:
      'Nothing refills my tank like a Miku concert. Two in one year felt like a bellows pushing fresh air into the fire within my soul.',
  },
  {
    from: 'hacks',
    to: 'pm',
    lead: 'Life hack #1 is how I run everything, from client work to this website.',
  },
  {
    from: 'hacks',
    to: 'traveler',
    hash: '#traveler-planning',
    lead: 'How I plan a trip: hard commitments on the calendar first, then fill the chunks.',
  },
  {
    from: 'influencer',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'What was behind the “Artist Deo” mask.',
  },
  {
    from: 'influencer',
    to: 'foodie',
    lead: 'The one leftover from my influencer days: Google Maps is its own thing, with 10 million+ views too.',
    after:
      'It stayed because it’s useful, not me monkeying around for the algorithm. Same as this whole website: a firewall between the internet and the real human going about his day. No triangulating, no snooping, no bothering me.',
  },
  {
    from: 'influencer',
    to: 'fishing',
    lead: 'Fishing, influencer style: a gift from this facet.',
    after: 'It’s something all my sides treasure: having fun!',
  },
  {
    from: 'influencer',
    to: 'miku',
    lead: 'This facet was born at my first Miku show, with an unnecessarily large light stick.',
    after:
      'Back then I didn’t know I had an attention whore side. To the people who were behind me at the show: I am sorry.',
  },
  {
    from: 'influencer',
    to: 'pets',
    hash: '#pets-peeta',
    lead: 'Was Peeta used for clicks and views?',
    after: 'But of course, but also because I wanted to share his shenanigans!',
  },
  {
    from: 'influencer',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'One of my gifts lives on Theater’s Participated tab.',
  },
  {
    from: 'influencer',
    to: 'author',
    hash: '#author-gift',
    lead: 'I stepped back from the author/influencer persona, and my Vol 4 afterword says why. Its gifts live on.',
  },
  {
    from: 'influencer',
    to: 'death',
    lead: 'Life’s too short for an algorithm’s treadmill: my clock is ticking.',
  },
  {
    from: 'influencer',
    to: 'dev',
    lead: 'My old bio said it all: author and X++ dev. LinkedIn is the one profile I kept active.',
  },
  {
    from: 'influencer',
    to: 'family',
    lead: 'Mom had me on live TV early, and little did she know she was raising an influencer.',
  },
  {
    from: 'influencer',
    to: 'gamedev',
    lead: 'I turned the social media treadmill into a game: post away on ▶ Play. More of my games live here.',
  },
  {
    from: 'influencer',
    to: 'movement',
    lead: 'The hypervigilance that came with chasing validation helped push my system into a kernel panic.',
  },
  {
    from: 'influencer',
    to: 'traveler',
    lead: 'A lot of what I posted came from the road: Miku Expos, conventions and that flight in Singapore.',
  },
  {
    from: 'lust',
    to: 'audhd',
    hash: '#audhd-research',
    lead: 'Novelty, masking and coping: the research behind them.',
  },
  {
    from: 'lust',
    to: 'anime',
    lead: 'Anime sparked the curiosity: a match dropped on the gasoline that fueled my self-discovery.',
    after: 'And I love pushing boundaries. How far can I push Ecchi? 😏',
  },
  {
    from: 'lust',
    to: 'author',
    lead: 'All that pent-up energy, before my unmasking and the rebound, fueled the novel series.',
    after:
      'I’m proud of how complex and human the characters turned out. I chopped up facets of myself, and of the people I studied, and dropped them into the Vraki world sandbox.',
  },
  {
    from: 'lust',
    to: 'movement',
    lead: 'Steady gym going is more fuel on a fire that already burns high, and my AuDHD brain’s monotropic focus does the rest.',
    after:
      'Every session gives testosterone a short spike, and losing body fat lifts the baseline: the research is in this tab’s Links box. As I say in my Vol 4 afterword, I’m not proud of it, but I’m not ashamed either. It was resourceful experimentation, and I learned how to manage this fire better.',
  },
  {
    from: 'mentor',
    to: 'audhd',
    lead: 'Look at yourself first. That’s where I do it, down to the wire.',
  },
  {
    from: 'mentor',
    to: 'death',
    lead: 'Everything on this page runs on one fact: I’m going to die, and so are you.',
  },
  { from: 'mentor', to: 'hacks', lead: 'The tools that put it into practice:' },
  {
    from: 'mentor',
    to: 'miku',
    lead: 'I refuse to amputate parts of myself to become easier to classify.',
    after: 'Exhibit A: a grown man who flew to Japan for a virtual diva, twice, and would do it again.',
  },
  {
    from: 'mentor',
    to: 'movement',
    lead: 'Comfort may visit me. It will never become my god.',
    after: 'Cycling is where I apply it to myself.',
  },
  {
    from: 'mentor',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'Mistakes and lessons feed the next harvest, so I make them early: fail fast, fail often.',
  },
  {
    from: 'mentor',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'Where my masks started, and why I’d still do it all again.',
  },
  {
    from: 'mentor',
    to: 'traveler',
    lead: 'I’ve seen people’s faiths across the world. Here’s where I’ve been.',
  },
  {
    from: 'miku',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'I still didn’t know about the AuDHD stuff at most of these concerts. Now I do.',
  },
  { from: 'miku', to: 'anime', lead: 'Where the rest of the weeb lives.' },
  {
    from: 'miku',
    to: 'concert',
    lead: 'Every other show I’ve seen live, and the ones I want to see.',
  },
  {
    from: 'miku',
    to: 'death',
    lead: 'The first song at my funeral is the diva’s own:',
    after:
      'Shi no Aria (Aria of Death) comes from THE END, the first Vocaloid opera, where Hatsune Miku asks what death and endings even are.',
  },
  {
    from: 'miku',
    to: 'dev',
    lead: 'One of my first apps out in the wild was for Vocaloid Radio.',
    after:
      'It taught me to work with others, build a community and design for real people, putting what I learned in college to work. And it spread the joy of Vocaloid, the very reason I went for computer science. Make an impact!',
  },
  {
    from: 'miku',
    to: 'gamer',
    hash: '#gamer-rhythm-and-music',
    lead: 'Project DIVA is the rhythm game I keep circling back to for my Miku fix.',
  },
  {
    from: 'miku',
    to: 'movement',
    lead: 'Miku is all over my gym playlist:',
    after: 'PinocchioP, DECO*27, GigaP, jon-YAKITORY, wowaka, TAK and many more.',
  },
  {
    from: 'miku',
    to: 'hacks',
    hash: '#hacks-energy-bandwidth',
    lead: 'Survival mode, mixed with starting to pay the cost of masking:',
    after:
      'That was my 2021. Now I audit what drains my energy and what fills it back up, and a Miku concert is pure inflow.',
  },
  {
    from: 'miku',
    to: 'influencer',
    lead: 'That very facet later became the Influencer and Author sides of me.',
  },
  {
    from: 'miku',
    to: 'mentor',
    lead: 'Like a bellows pushing fresh air into the fire within my soul:',
    after:
      'The concerts keep the fire lit; the mantras point it somewhere. Engineer and artist, founder and teammate, weeb included.',
  },
  {
    from: 'miku',
    to: 'painting',
    lead: 'I played with MMD and brought Miku into real spaces, mixing oil paintings with printed cutouts.',
    after: 'That experimental streak went on to fuel a lot of my other creative ventures.',
  },
  { from: 'miku', to: 'tattoo', lead: 'I have a Hatsune Miku tattoo!' },
  {
    from: 'miku',
    to: 'musician',
    lead: 'I can keep a beat, which is why I want to get into drumming one day!',
    after: 'World’s End Dancehall, Two-Faced Lovers and Sweet Devil are first in line.',
  },
  {
    from: 'movement',
    to: 'audhd',
    hash: '#audhd-loop',
    lead: 'A special interest fuels my energy until it fizzles out, and the cycle starts over.',
  },
  {
    from: 'movement',
    to: 'mentor',
    lead: 'Cycling is my Mentor tab, applied to myself: comfort may visit me, but it will never become my god.',
  },
  {
    from: 'movement',
    to: 'painting',
    lead: 'I was not born with high dexterity, as you can clearly see in my paintings.',
  },
  {
    from: 'movement',
    to: 'pets',
    hash: '#pets-peeta',
    lead: 'Most of my watch’s other “rides” were me pushing Peeta in his stroller.',
  },
  {
    from: 'movement',
    to: 'biomarkers',
    hash: '#biomarkers-exercise',
    lead: 'What the training does to my sleep and heart, in numbers.',
  },
  {
    from: 'movement',
    to: 'death',
    lead: '2016 nearly drove me to end it all, as I talk about on the Death tab.',
  },
  {
    from: 'movement',
    to: 'miku',
    lead: 'What’s in my headphones while I lift? Miku.',
    after: 'PinocchioP, DECO*27, GigaP, jon-YAKITORY, wowaka, TAK and many more.',
  },
  {
    from: 'movement',
    to: 'lust',
    lead: 'Steady gym going is more fuel on a fire that already burns high.',
    after: 'As I say in my Vol 4 afterword, I’m not proud of it, but I’m not ashamed either.',
  },
  {
    from: 'movement',
    to: 'influencer',
    lead: 'Hypervigilance from chasing external validation as an influencer was part of the overload.',
  },
  {
    from: 'multilingual',
    to: 'author',
    lead: 'Vraki: I created it. Its story is on the Author tab.',
  },
  {
    from: 'musician',
    to: 'concert',
    lead: 'I can’t make music, but I sure go see it.',
  },
  {
    from: 'musician',
    to: 'miku',
    lead: 'I want to play World’s End Dancehall, Two-Faced Lovers and Sweet Devil on drums!',
  },
  {
    from: 'musician',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'My first “stage band” was a fake one in high school.',
  },
  {
    from: 'musician',
    to: 'gamedev',
    lead: 'The Sinoi the Fisherman OST on my shelf belongs to one of my games, and Gassy Donkey runs on my dad’s BIDU songs.',
  },
  {
    from: 'painting',
    to: 'miku',
    lead: 'Those Miku paintings mixed oil on canvas with printed MMD cutouts.',
    after: 'The diva has a whole tab of her own.',
  },
  {
    from: 'painting',
    to: 'movement',
    lead: 'I was not born with high dexterity, as you can clearly see in my paintings.',
    after: 'That’s also why my mountain biking stays off the hard and extreme routes: I value still having my teeth.',
  },
  {
    from: 'painting',
    to: 'photographer',
    lead: 'Where my eye does what my hands can’t: freezing the exact moment, from the exact angle I saw it.',
  },
  {
    from: 'pets',
    to: 'audhd',
    lead: 'What the research says about autistic people and their pets.',
  },
  {
    from: 'pets',
    to: 'influencer',
    hash: '#influencer-gifts',
    lead: 'Because of course Peeta would be plastered all over my social media!',
    after: 'I even made a few hundred from him on Jukin Media, which was used exclusively to buy cat treats.',
  },
  {
    from: 'pets',
    to: 'movement',
    lead: 'Ridin’ with Peeta: most of my watch’s other “bike rides” were me pushing him in his stroller.',
  },
  {
    from: 'photographer',
    to: 'traveler',
    lead: 'Where most of these were taken.',
  },
  {
    from: 'photographer',
    to: 'painting',
    lead: 'Where my hands can’t keep up with my eye, but I still push myself to try!',
  },
  {
    from: 'pm',
    to: 'hacks',
    hash: '#hacks-calendar-bound',
    lead: 'How I keep 5+ calendars in one place: Life hack #2, Calendar bound.',
  },
  {
    from: 'pm',
    to: 'author',
    lead: 'A light novel series is one of the projects I run outside of work.',
    after: 'Its website has a Playground, where ideas get prototyped before they grow up.',
  },
  {
    from: 'pm',
    to: 'death',
    lead: 'Don’t waste time: my clock is already ticking.',
  },
  {
    from: 'pm',
    to: 'dev',
    lead: 'Where a lot of those prototypes matured, intertwined and grew over the years.',
  },
  {
    from: 'pm',
    to: 'gamedev',
    lead: 'Fail fast, fail often, in game form: my Experiments.',
  },
  {
    from: 'pm',
    to: 'mentor',
    lead: 'Action or inaction, it’s all seed. Mistakes and lessons feed the next harvest.',
  },
  {
    from: 'pm',
    to: 'tattoo',
    hash: '#tattoo-right-forearm',
    lead: 'Do Better!, in Vraki on my right wrist: striving to learn and always growing.',
  },
  {
    from: 'tattoo',
    to: 'audhd',
    hash: '#audhd-wiring',
    lead: 'One wrist per side, and a compass that listens to both.',
  },
  {
    from: 'tattoo',
    to: 'miku',
    lead: 'Miku-chan is a cornerstone of my life.',
    after: 'She stands for my passion, my drive, and the anxiety side of my personality.',
  },
  {
    from: 'tattoo',
    to: 'pm',
    hash: '#pm-prototyping',
    lead: 'Do Better! in practice: fail fast, fail often, learn, and grow.',
  },
  {
    from: 'theater',
    to: 'audhd',
    hash: '#audhd-timeline',
    lead: 'Where flipping masks led, year by year.',
  },
  {
    from: 'theater',
    to: 'author',
    lead: 'My author side got me on stage, writing a story live while the crowd threw ideas.',
  },
  {
    from: 'theater',
    to: 'death',
    lead: 'I masked through it all, at the cost of my health and sanity.',
  },
  {
    from: 'theater',
    to: 'family',
    lead: 'I’m privileged to have a supportive family that let me explore my bottomless well of creativity.',
  },
  {
    from: 'theater',
    to: 'gamer',
    lead: 'Our Styrofoam guitars were traced from Rock Band’s.',
  },
  {
    from: 'theater',
    to: 'influencer',
    lead: 'Of course my shenanigans were posted around.',
  },
  {
    from: 'theater',
    to: 'mentor',
    lead: 'The reserved kid who learned to flip masks.',
  },
  {
    from: 'theater',
    to: 'musician',
    lead: 'Styrofoam guitars, a fake Slipknot gig and destroyed instruments.',
  },
  {
    from: 'theater',
    to: 'traveler',
    lead: 'That reserved kid wouldn’t believe I’d travel the world.',
  },
  {
    from: 'traveler',
    to: 'foodie',
    lead: 'Every trip gets eaten. Here’s where.',
  },
  {
    from: 'traveler',
    to: 'photographer',
    lead: 'I shoot to freeze the exact moment, from the exact angle I saw it.',
  },
  {
    from: 'traveler',
    to: 'aviation',
    lead: 'I always loved planes and was going to be a pilot.',
    after: 'I may not fly the plane yet, but I sure ride a lot of them.',
  },
  {
    from: 'traveler',
    to: 'fishing',
    lead: 'So many more countries to fish, so little time huehue.',
    after: 'I’ve been to Thailand multiple times, but I haven’t hit up Monster Fishing Park in Phuket yet!',
  },
  {
    from: 'traveler',
    to: 'theater',
    hash: '#theater-participated',
    lead: 'The kid in high school theater never pictured this.',
  },
  {
    from: 'traveler',
    to: 'influencer',
    lead: 'Plenty of these trips once ended up on social media.',
  },
  {
    from: 'traveler',
    to: 'death',
    lead: 'Every trip is part of making the most of the time I have left: Lifemaxxing!',
  },
  {
    from: 'traveler',
    to: 'hacks',
    hash: '#hacks-calendar-bound',
    lead: 'Hard commitments go on the calendar first: life hack #2, Calendar bound.',
  },
  {
    from: 'traveler',
    to: 'mentor',
    lead: 'Seeing people’s faiths across the world shaped what I believe.',
  },
];

/** The line from one tab to another, or undefined. */
export const tabLink = (from: string, to: string) => TAB_LINKS.find((l) => l.from === from && l.to === to);
/** True when the two tabs point at each other. */
export const isPair = (from: string, to: string) => !!tabLink(to, from);
