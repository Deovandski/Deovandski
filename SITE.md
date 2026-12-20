# Running and editing the site

The site is built with [Astro](https://astro.build) and published to GitHub
Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Where things live

| What | File or folder |
|---|---|
| Home page call to play Sinoi the Fisherman (#507: a warning banner between the King of Hues and the facet tree) | `src/pages/index.astro`, drawn by `src/components/reusable/AlertLink.astro`; the link is `SINOI_PLAY_URL` in `src/lib/sinoi.ts` (also the Game Developer card's) |
| Home page facets (Software Developer, Game Developer, Author, Influencer) | `src/components/HomeFacets.astro` |
| A tab's links (the **Links** button right of ▶ Play, and its box) | a `LinksMenu` with `toggle="external"` at the top of the tab's panel; the lists (`devLinks`, `authorLinks`) at the top of `src/components/HomeFacets.astro`. Standard: "Tab links" in CLAUDE.md |
| Influencer tab KitKot game (the phone idle game) | `src/components/reusable/KitKot.astro` (odds and tricks are at the top of its script), behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Facet tree (which branch each facet sits in, branch blurbs; both levels are A to Z on their own, see CLAUDE.md) | `facets` and `branches` in `src/lib/facets.ts`; the build stops if a facet is missing, listed twice, or a branch has more than 6 |
| Family tab (header photos, text, Itaituba → Fargo map, the Christmas Crosscheck, photos) | `content/family/_intro.md` (a `## ` line starts a section, #564; the Christmas Crosscheck's research is `content/family/crosscheck-sources.md`, in the Links box), header photos in `content/family/header/`, photos in `content/family/` (see its README); layout and map in `src/components/FamilyFacet.astro`; ▶ Play is Bateia, gold panning (`GoldPan`, gimmick `bateia`, #399), its two places and history cards in `content/family/bateia.json` |
| Aviation tab (text + YouTube video) | `content/aviation.md`; video id in `src/components/HomeFacets.astro` (`panel-aviation`), shown by the reusable `src/components/reusable/YouTube.astro` |
| Tracker page (`/tracker/`, #554: two cards, Inspection Check and GitHub, picked with the reusable `CardSwitch`; GitHub opens three FastTabs, the Build, Issue/PR and Branch Trackers; `/github-tracker/` forwards to `#github-tracker`) | `src/pages/tracker.astro` (its words) over the reusable `src/components/reusable/CardSwitch.astro` (the two cards), `src/components/reusable/SlideChecklist.astro` (the Inspection Check's Going out, AM Gym and Sleep checklists, picked with a `PillSwitch`) and `src/components/reusable/GitHubTracker.astro` (one per tracker, by `view`: the calls, the debug log, the card and the trees); in the header (`nav` in `src/layouts/Base.astro`), first in the app's long-press menu (`src/pages/manifest.webmanifest.ts`), and in Project Management's and Life Architect's Links boxes (`pmLinks`, `hacksTrackerLinks` in `src/components/HomeFacets.astro`) |
| Aviation Mentour Pilot card (#514) | steps to update it: `content/aviation/README.md`; words: `content/aviation-mentour.md`; numbers: `content/aviation/mentour-pilot.json` (a data pull: `node scripts/mentour-from-history.mjs watch-history.html`, counting only the videos in `content/aviation/mentour-playlist.json`); `src/components/MentourCard.astro`: one LED per video (the reusable `LedMatrix` as a display, lighting up green for watched and red for not yet) |
| Author tab ▶ Play (Visit the #HusbandOutWorld Playground!) | the `hoow-playground` entry in `src/components/Gimmick.astro` (a `PortalCard` linking to https://www.husbandoutworld.com/playground/, opens in a new tab), behind the tab's ▶ Play button and on the Playground (#376); under it, the lore site's Time Keeper pocket watch (`TimeKeeper`, its files in `public/time-keeper/` from `npm run time-keeper`, #550) |
| Game Developer tab ▶ Play (Play Sinoi the Fisherman!) | the `sinoi-play` entry in `src/components/Gimmick.astro` (a `PortalCard` linking to https://deovandski.github.io/Sinoi-the-fisherman/, opens in a new tab), behind the tab's ▶ Play button and on the Playground (#459) |
| Aviation paper plane | `src/components/reusable/PaperPlane.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Mentor tab | `content/mentor.md` (plain Markdown); its "Shoulders I stand on" list, in the Links box, in `content/mentor-sources.md` |
| Mentor tab Balls farm (seeds, odds, trades, mantra) | `content/mentor-farm.json`; `src/components/reusable/IsoFarm.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Death tab (countdown clock + text) | `content/death.md` (its "Shoulders I stand on" list, in the Links box after the death clock's research buttons, in `content/death-sources.md`); Deo's date is `DEO_DEATH` in `src/lib/deathClock.ts`, shared by the tab's clock (`src/components/DeathFacet.astro`) and the quiz; the clock itself is the reusable `src/components/reusable/LedClock.astro` |
| Death tab ▶ Play: "Your death clock vs mine" (#374: questions on the left with a progress bar, Deo's clock and the visitor's on the right, the verdict, biggest thieves and gift) | the research in `content/death-clock.json`: the SSA 2023 life table, every question in Deo's voice with each answer's hazard ratio and its study, the Li 2018 calibration anchors, Deo's verdict lines (`words`) and the sources (the tab's first Links group); `src/lib/deathClock.ts` fits the calibration at build time and stops the build if it or the life table drifts; `src/components/reusable/DeathClockQuiz.astro` asks and does the maths in the browser (nothing sent; only the date is saved, opt-in, under `death-clock`) |
| Project Management tab (Craft; was a sub-tab of Management until #459; the Kanban board cards became one card for the GitHub Tracker, #546; the Prototyping section and the Claude profile card, #601, its link in `CLAUDE_PROFILE_URL`) | `panel-pm` in `src/components/HomeFacets.astro` |
| Life Architect tab (Craft; Deo's life hacks, `#hacks`, old `#life-hacks` links still work; was a sub-tab of Management until #459) | `src/components/LifeHacksFacet.astro` |
| QR Code page (hidden: `/qr/`, or `#qr` on the home page) | `src/pages/qr.astro`: `contact` (name and phone above the codes) and `codes` (one QR code per row, stacked in order) |
| Playground page (`/playground/`, in the top nav next to Contact; `/gaming/`, `#gaming` and `#playground` land there): every gimmick in a FastTab titled "Name (Tab facet)" | intro text in `src/pages/playground.astro`; one FastTab per row of `src/lib/gimmicks.ts` (sorted A to Z by name; `tabName` is the facet in the title); nav link in `src/layouts/Base.astro`; saved offline by `public/sw.js`; app shortcut in `src/pages/manifest.webmanifest.ts` |
| Photo viewer (every picture opens bigger, with its date) | `src/components/reusable/PhotoViewer.astro`, placed once in `src/layouts/Base.astro`; rules in CLAUDE.md ("Pictures are clickable") |
| Google Search Console verification (**never remove**) | `public/google0c08003a2b869d98.html`, served at `/Deovandski/google0c08003a2b869d98.html`; Search Console re-checks it, and removing it un-verifies the site |
| Tab ▶ Play gimmicks (the Play button on the breadcrumb's row (under it on phones; disabled on tabs without one), the FastTab it opens, phones turning sideways) | the list in `src/lib/gimmicks.ts` (which tab, the title, `inline`); each gimmick's props in `src/components/Gimmick.astro`; the button and FastTab in `src/components/GimmickPlay.astro`, placed at the top of each tab's panel in `src/components/HomeFacets.astro` (intro text goes in its `intro` slot) |
| Installable app (PWA): name, colours, home-screen shortcuts | `src/pages/manifest.webmanifest.ts`, icons in `public/icons/` |
| What the app keeps on the phone for offline use (QR Code page, home page) | `public/sw.js` (change `VERSION` to start over) |
| King of Hues photo | `src/assets/king-of-hues.jpg` |
| King of Hues hero (#536: the strip of photos sliding behind him, the circuit traces, the 1-in-39 hype comments) | the photo pool: `src/lib/heroPhotos.ts` (a few hand-picked photos from every tab that has photos; one per tab shows, picked at random each visit, captioned with the tab's name, #542); the comments: `src/pages/index.astro`, drawn by `src/components/reusable/HeroCarousel.astro`; its speeds and odds are `MOTION.hero` in `src/lib/motion.ts`, shared with the starfield |
| Contact page (emails) | `src/pages/contact.astro` |
| Traveler tab (map pins and photos) | `content/travel/` (see its README, COUNTRY_CODES.md and SUBDIVISION_CODES.md) |
| Multilingual tab (language equalizer, ▶ Play "Good Mood vs Bad Mood Claude: street phrasebook") | the equalizer in `content/languages.md`; the phrasebook's banks (30 travel phrases and 30 curses per language, explainers in English) in `content/multilingual/phrasebook.json` (`MoodPhrasebook`, #412); its sources in `multilingualLinks`, `multilingualResearch` and `multilingualSlang` in `src/components/HomeFacets.astro` |
| Tattoo tab | `content/tattoos.md`, photos in `content/tattoos/<area>/` |
| Tattoo tab Links box (the Vraki site, plus the "AuDHD, ink and grounding" reading list) | the link in `panel-tattoo` in `src/components/HomeFacets.astro`; the list in `content/tattoo-sources.md` |
| Tattoo tab practice skin (draw a tattoo) | `src/components/reusable/DrawingPad.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Gym tab (chart + story) | `content/gym/weights.md`, `content/gym/story.md`, photos in `content/gym/photos/<year>.jpg`; body fat by year in `content/gym/body-fat.json` (from the Takeout: [TAKEOUT.md](TAKEOUT.md)), and estimates for the years before the smart scale in `content/gym/body-fat-estimates.json` (by hand, #379) |
| Gym tab ▶ Play (Guess the macros) | the `macro-guess` entry in `src/components/Gimmick.astro` (a `MacroGuess`), behind the tab's ▶ Play button and on the Playground. The 30 foods, their grams, notes and sources: `content/gym/macros.json`; their pictures: `content/gym/macros/<id>.png` (Fluent Emoji, MIT, and three drawn look-alikes; see `LICENSE.md` there) (#379) |
| Life Architect tab ▶ Play (Point and call) | the `shisa-kanko` entry in `src/components/Gimmick.astro` (a `ShisaKanko`), behind the tab's ▶ Play button and on the Playground; the tab's Links (`hacksResearch` in `src/components/HomeFacets.astro`) hold the research behind it (#462) |
| Card Games tab ▶ Play (Defuse the deck) | the `bomb-deck` entry in `src/components/Gimmick.astro` (a `BombDeck`), behind the tab's ▶ Play button and on the Playground; the tab's Links (`cardGameResearch` in `src/components/HomeFacets.astro`) hold the research behind it (#463) |
| Foodie tab ▶ Play (Would Deo eat it?) | the `would-eat` entry in `src/components/Gimmick.astro` (a `WouldEat`), behind the tab's ▶ Play button and on the Playground. The dishes and the answers (yes, meh or no, #469): `content/foodie/would-eat.json` (Deo's rule: everything but stinky tofu, raw animal flesh the steak tartare way (sushi, sashimi and carpaccio are fine), or anything with too strong a smell, like rotten); their pictures, drawn in code: `public/foodie-dishes/<id>.svg`. The tab's Links (`foodieDiets`, `foodieOmega`, `foodieGame` in `src/components/HomeFacets.astro`) hold the diet and omega-3/omega-6 research and the research behind the game (#464) |
| 初音ミク tab (Miku concerts, the "A gift from Influencer Deo" Shorts, Claude's good cop / bad cop reviews) | `content/miku.md` (one `##` per concert, its description under it), photos in `content/miku/<concert>/` (`1-Caption.jpg`, `2-Caption.jpg`); the gift's text in `content/influencer-gift.md` (`src/components/InfluencerGift.astro`, shared with Fishing, #522) and its two Shorts in `panel-miku` in `src/components/HomeFacets.astro`; the reviews in `content/miku/critique.md` and `critique-bad.md` (`CriticAppraisal`, #362), right under the story |
| Churrasco tab (the Church of Churrasco: pounds grilled (kilograms are worked out from the pounds), cow-meter, papal decree, Holy Order chart, and the Scripture with its PDF export) | `content/churrasco/church.json` (all text and numbers), Pope's portrait `content/churrasco/pope-deo.jpg`, step photos `content/churrasco/steps/step-<n>.jpg`; layout in `src/components/ChurrascoFacet.astro`; ▶ Play is the Holy Rite (`ChurrascoRite`, gimmick `holy-rite`, #392), which reads the decree from the same `church.json` |
| Musician tab (text and the Suno and YouTube links, #535) | `src/components/HomeFacets.astro` (`panel-musician`, `musicianLinks`) |
| Musician tab's playlists (Deo's public YouTube playlists on a View-Master plate, starting on the Sinoi The Fisherman OST, #597, #599) | `content/musician/playlists.json` (one playlist per line, in groups), shown by the reusable `PlaylistShelf` (with `ReelPicker`) in `panel-musician` |
| Musician tab drum kit | `src/components/reusable/DrumKit.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Fishing tab ice fishing game (the flasher, its knobs, the fish and the fight) | `src/components/reusable/IceFlasher.astro` (fish, depths and sizes at the top of its script; the hole's depth is the `depth` prop in `src/components/Gimmick.astro`), behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Photographer tab (Explorer): Deo's text, Claude's good cop / bad cop critiques (two `CriticAppraisal` FastTabs, #338), the themed gallery | text in `content/photography/story.md`, the critiques in `content/photography/critique.md` (By Good Mood Claude: a heavenly letter on a sky, body in IM Fell English italic, #342) and `content/photography/critique-bad.md` (By Bad Mood Claude, Anton caps on black); photos in theme folders, `content/photography/<NN-Theme-name>/` (the folder name is the theme's name, in order; files `YYYY-MM-DD-HHMMSS-Caption.jpg`, or `YYYY-Caption.jpg` for "Circa YYYY"; EXIF stripped), each theme's cover in `content/photography/themes.json`; shown by `ThemeGallery` (`loadThemes()` in `src/lib/gallery.ts`); links in the tab's `LinksMenu` in `src/components/HomeFacets.astro` |
| Project Management tab GitHub mission control (the GitHub stats dashboard behind ▶ Play) | the numbers in `content/pm/github-stats.json`, pulled with `npm run github` (`scripts/github-stats.mjs`; the repo order and fallback list in `content/pm/github-repos.json`); the dashboard is `src/components/reusable/RepoPulse.astro` |
| Software Developer tab Type like a hacker (the typing game) | `src/components/reusable/TerminalTyper.astro`; the words in `content/typing-words.json` (#HusbandOutWorld names spelled as in its glossaries, and names from this site; letters and spaces only); behind the tab's ▶ Play button (see "Tab ▶ Play gimmicks") |
| Cooking tab Cook the perfect egg (the eggs, their steps and timing) | `src/components/reusable/PerfectEgg.astro` (eggs and steps at the top of its frontmatter); the character in `src/components/reusable/pixel-deo/sprite.ts`; behind the tab's ▶ Play button (see "Tab ▶ Play gimmicks") |
| Photographer tab Photo shoot (the camera: pixel Deo's poses, backgrounds, ISO, shutter, aperture, lens, white balance, filters, the 24-photo roll and its .zip) | `src/components/reusable/PhotoShoot.astro` (poses, backgrounds and settings at the top of its script and frontmatter); the character in `src/components/reusable/pixel-deo/sprite.ts` (shared with Saturday Night Fever); the stamp on saved photos is its `stamp` prop in `src/components/Gimmick.astro`; behind the tab's ▶ Play button (see "Tab ▶ Play gimmicks") |
| Playground share links (`?open=<code>`: which FastTabs are open) | each gimmick's permanent `n` in `src/lib/gimmicks.ts` (never reuse one); the code is read and written by the script at the end of `src/pages/playground.astro` |
| Painting/Drawing tab (Play; intro text, Claude's good cop / bad cop critiques, picture grid captioned with the date taken) | pictures in `content/painting/` (see its README), approximate dates in `content/painting/_dates.md`; intro text in `src/components/HomeFacets.astro` (`panel-painting`); the critiques in `content/painting/critique.md` and `content/painting/critique-bad.md` (`CriticAppraisal`, #338); the artists they name, linked in the Links box, in `content/painting/sources.md` (`SourceList`) |
| Painting tab LED matrix (click to light LEDs) | `src/components/reusable/LedMatrix.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Board Games tab (a line of text, then one banner per game with its win/loss `WinLossMeter` and its pictures, like Cooking; #117, #364) | pictures in `content/boardgames/<Game-Name>/` (see its README); names and win/loss records in `content/boardgames/games.json`; shown by `BannerGallery`; the text in `src/components/HomeFacets.astro` (`panel-boardgames`) |
| Card Games tab (was the MTG tab, #338, then a sub-tab until #461: a line of text, then one banner per game with its pictures, like Cooking; each game with a record has a `WinLossMeter`, inside its banner on a wide screen and under it on a phone; MTG's comes from its wins and losses; #117, #364, #487) | names, records (or `wins` and `losses`) in `content/cardgames/games.json`; pictures in `content/cardgames/<Game-Name>/` (see its README); shown by `BannerGallery` |
| Foodie tab (Explorer, #456: his Local Guide status, a halftone world map of where he ate, the reviews itemized as a receipt, Food / Service / Atmosphere as plate rings, his top 10 (hidden while empty), a line to Cooking) | numbers from `content/foodie/reviews.json` (`npm run foodie`, see [DATA-PULLS.md](DATA-PULLS.md)), `content/foodie/profile.json` and `content/foodie/top10.json` (by hand), through `src/lib/foodie.ts`; `src/components/FoodieFacet.astro` with the reusable `DotMap`, `Receipt` and `PlateRings`; the profile link in `foodieLinks` in `src/components/HomeFacets.astro` |
| Cooking tab (Deo's text, then photos grouped by the day they were taken, each day under a banner) | text in `content/cooking/story.md`; photos straight in `content/cooking/`, named `YYYY-MM-DD-HHMMSS-Caption.jpg` (local time; the caption becomes the photo's caption, commas allowed, a double dash `--` for a hyphen; EXIF stripped); shown by `DayGallery` (`src/components/reusable/DayGallery.astro`) |
| Reusable components (split-flap board, LED clock, easter-egg banner, icon meter, org chart, route map), built to copy into other projects | `src/components/reusable/` (see its README and the rule in CLAUDE.md) |
| Concert tab (Seen live and Wishlist sub-tabs) | `content/concerts.md` and `content/concerts-wishlist.md`, band images in `content/concerts/bands/` |
| Concert tab chibi Deo dancing (4 routines on a View-Master plate, each with its own tempo, music and difficulty; beat guide, fever meter) | `src/components/reusable/StageDancer.astro` (routines, tempos and difficulty at the top of the file and its script) with `src/components/reusable/ReelPicker.astro` (the plate) and `src/components/reusable/ArcadeButton.astro` (the 🎵 ⏸️ 💡 buttons), behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| BOTW tab (intro and the ranked picks with watch counts) | `content/botw.md` (refresh from a Google Takeout watch history with `scripts/botw-from-history.mjs`) |
| BOTW tab VHS pile (hours watched, the dates the history covers) | `content/botw-stats.json` (written by the script's `--stats`), video lengths in `content/botw-durations.json`, pile component `src/components/reusable/VhsPile.astro` |
| D&D tab (one picture + story per campaign) | `content/dnd.md`, pictures in `content/dnd/<campaign>/` |
| D&D tab dice (the row of dice under the title) | `src/components/reusable/DiceTray.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Fishing tab (text, Claude's good cop / bad cop reviews, the photo gallery, then "A gift from Influencer Deo" with its YouTube Short) | `content/fishing/` (see its README): the text in `story.md` and `more.md`; the reviews in `critique.md` and `critique-bad.md` (`CriticAppraisal`, #350); the gift's words in `content/influencer-gift.md` (`InfluencerGift`, shared with Miku, #522); the Short's id and the Links box in `panel-fishing` in `src/components/HomeFacets.astro` |
| Camping/Hiking tab (Explorer, #360: Deo's story, a small gallery after each part (Amazon, GEOL 107, Itasca, Finland), then the survival guide banner; Links: Jim Woodman, Itasca State Park, Finland State Forest, Boundary Waters) | text in `src/components/HomeFacets.astro` (`campTrips`, one part of the story under each trip's banner; the closing lines in `panel-camping`); photos in `content/camping/amazon/`, `content/camping/geol-107/`, `content/camping/itasca/` and `content/camping/finland/`, each under one `BannerGallery` banner spanning the trip (`campTrip` in `HomeFacets.astro`: "Saturday – Sunday 09/13/2014 – 09/14/2014", or "Circa 2006"), named `YYYY-MM-DD-HHMMSS-Caption.jpg` or `YYYY-Caption.jpg` for "Circa YYYY" (local time, EXIF stripped); the banner is `SurvivalBanner` with its words in `banner` in `src/lib/survival.ts`; the links in `campingLinks` |
| Survival guide (`/survival/`, the Camping tab's card, #344) | one file per chapter in `content/survival/` (`NN-id.md`: title, tagline, pixel scene, source); the page is `src/pages/survival.astro` |
| Field kit in power save (`/field-kit/`, the kit's 🔋 Power save button, #382) | `src/pages/field-kit.astro` (the tips at the top); the kit is the `field-kit` gimmick (`src/components/SurvivalKit.astro`, which turns power save on for this path) |
| Facet Charts page (`/facet-charts/`, #499, in the header after Tech Specs, #505): how the tabs link to each other, every tab on both sides; a picked tab's links glow | the links in `src/lib/tabLinks.ts` (also read by every tab's ⇄ Facets box, `TabFacets`, #548); linked from Tech Specs (#501); the page is `src/pages/facet-charts.astro`, drawn by `src/components/reusable/LinkMap.astro` |
| Tech Specs page (`/tech-specs/`, in the header after Survival, #401): how the site works and why, in Deo's voice, eleven specs each opening with a flowchart | text and flowcharts in `src/pages/tech-specs.astro` (charts drawn by `src/components/reusable/FlowChart.astro`); the data pull cards from `content/data-pulls.json` (through `src/lib/pulls.ts`; also read by `/debug/` and pointed to by `DATA-PULLS.md`); the saves table from `src/lib/saves.ts`; the counts from `src/lib/gimmicks.ts`, `content/i18n/config.json` and the reusable folder; nav link in `src/layouts/Base.astro`; listed under "Other pages" in `llms.txt` (`scripts/llms.mjs`) |
| Theater & Opera tab (Seen live and Wishlist sub-tabs, like Concert) | `content/theater.md` and `content/theater-wishlist.md`, show images in `content/theater/shows/` |
| Theater & Opera › Participated (sub-tab, #579: shows Deo took part in, picked on a `ReelSwitch` carousel; The Book That Goes Wrong opens first) | one folder per show in `content/theater/participated/` (see its README): photos and `_intro.md` (the words); the cards in `panel-theater` in `src/components/HomeFacets.astro`; the show's links in `theaterLinks.btgw` |
| "A gift from Influencer Deo" sections and the Influencer tab's "Gifts from Influencer Deo" list (#579) | every resurfaced video once, in `src/lib/influencerGifts.ts` (title, YouTube id, the tab it lives on and where on it): `InfluencerGift.astro` (Author, Fishing, 初音ミク, Theater › Participated), Aviation's and Cycling's videos and `InfluencerGiftList.astro` (Influencer) all read it |
| Gamer tab (games by category, with hours and a Steam/Xbox/PlayStation/PC chip) | categories in `content/gaming/categories.md`, hours in `content/gaming/steam-games.json`, `content/gaming/xbox-games.json` and `content/gaming/estimated.md` (estimates, hand-written) (refresh once a year: `content/gaming/README.md`); `src/components/reusable/HoursByCategory.astro`, with its other views (pie, sphere, orbits, days, shelf; `viewCategories()` in `src/lib/gamerCategories.ts`) and the Links box (`LinksMenu.astro`) |
| Gamer tab Dino Ambush (the reverse dino game above the categories) | `src/components/reusable/DinoAmbush.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Anime tab: Taste DNA and my top 39 (folded into it, each entry opening to its description) | `src/components/AnimeFacet.astro`, data from `src/lib/anime.ts`; top 39 in `content/anime/top39.md` (numbered list), the series entries linked to their MyAnimeList shows in `content/anime/top39-series.json` |
| Anime tab ▶ Play, Deo vs. the Crowd | `src/components/reusable/HigherLower.astro`, its shows from `src/pages/anime-duels.json.ts` (`src/lib/anime.ts`); see "Tab ▶ Play gimmicks" |
| Anime tab, my MyAnimeList list (what its ▶ Play reads, #394) | `content/anime/mal.json`, written by `npm run mal` (`scripts/mal-anime.mjs`; steps in `content/anime/README.md`) |
| Biomarker Lab tab ▶ Play: Temple Keeper | `src/components/reusable/TempleKeeper.astro` and `temple-keeper/game.ts`; its data is the lab's own `/biomarkers.json` (from `content/biomarkers/daily.json`) |
| Board Games tab ▶ Play: Concentration | `src/components/reusable/MemoryMatch.astro`; the photos are the Traveler map's (`/places.json`, from `content/travel/`) |
| Theater & Opera tab ▶ Play: Stage Fright Karaoke | `src/components/reusable/StageKaraoke.astro`; the five songs (notes, words, chords) in `src/components/reusable/stage-karaoke/songs.ts` |
| Potato tab ▶ Play: Create-a-Spud | `src/components/reusable/SpudCreator.astro`; the drawing, the controls and the presets (generic, Deo, and #HusbandOutWorld characters) in `src/components/reusable/spud/draw.ts` |
| Potato tab, TV shows and Movies sub-tabs: Taste DNA (genres, decades, splits, film series; each row opens to its titles) | `content/potato/potato.json` (title, year it first aired or came out, IMDb-style genres, animated or not; film series broken into their films), counted by `src/lib/potato.ts`, drawn by `src/components/PotatoFacet.astro`. Anime isn't counted here (Ghibli included). The IMDb link in its Links box is `imdb` in the same file |
| Pets tab (Bidu, Fluffy, Peeta, Others: portrait picker + each pet's gallery; Others is one banner per pet Deo has met, then Random Encounters for the unnamed ones, #493, #510) | `content/pets/<pet>/`, and `content/pets/others/<Pet>/` with names in `content/pets/others/pets.json` (see `content/pets/README.md`); order in `src/lib/pets.ts` |
| Pets tab pixel pets (the handhelds next to each big picture) | drawings and device colours in `src/lib/pixelPets.ts`; `src/components/reusable/PixelPet.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Cycling tab (rides, around-the-world planet, "Ridin' with Peeta" and its Short, story) | text in `content/cycling/story.md`; rides in `content/cycling/rides.json` (from a Google Health Takeout export: `content/cycling/README.md`) and `content/cycling/estimated.md`; studies in `content/cycling/sources.md` (its Links box); `src/components/CyclingFacet.astro`; numbers shared in `src/lib/cycling.ts`; its ▶ Play map "Around the World in 80 Gears" is the reusable `PlanetLap.astro` (gimmick `around-the-world`) |
| Biomarker Lab tab (Hearth: "The body is the temple", then the lab) | text in `content/biomarkers/story.md`; daily numbers in `content/biomarkers/daily.json` (from the Takeout: [TAKEOUT.md](TAKEOUT.md), `content/biomarkers/README.md`), served as `/biomarkers.json` by `src/pages/biomarkers.json.ts`; the dashed "men my age" lines and their links (the first group of its Links box) in `content/biomarkers/norms.json`, the "Why HRV matters" links in `hrvLinks` at the top of `src/components/HomeFacets.astro`; `src/components/BiomarkersFacet.astro` with the reusable `MetricLab.astro` |
| Lust tab (and its banners: "Ara ara~" for a first click or a visitor arriving straight on it, "didn't take the bait" after another Philosophy tab; one of them once per browser) | `content/lust.md`, `src/components/LustFacet.astro`; the research in its Links box: drinking less, `content/lust-sources.md` (#531), and the gym and testosterone, `content/lust-gym-sources.md` (#537) |
| Lust tab ecchi-meter (bellows, fire, phrases) | phrases and levels in `content/lust-meter.json`; `src/components/reusable/FireMeter.astro`, behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Facet easter eggs (banners after a visitor opens 10 and 20 different facets, each once per browser) | `src/components/FacetMilestoneEggs.astro`, GIFs `public/tea-sip.gif` and `public/aiight.gif` |
| Shooting Deo (1 home-page shooting star in 39 is cyan, with pixel Deo riding it; `?deo-star` shows it first) | `src/components/Starfield.astro`, sprite `src/components/reusable/pixel-deo/sprite.ts` |
| Miku Day (3/9) and Miku's birthday (8/31): dates, messages and pictures | `src/components/MikuDay.astro` (`DATES` in the script, pictures in `images` at the top), birthday photo `src/assets/miku-birthday-2016-08-31.jpg` |
| Miku tab Whack-a-Miku (the game card at the top) | `src/components/reusable/WhackAMole.astro`, sprite `src/assets/whack-a-miku/whack-a-miku.png` (Deo's original in `whack-a-miku-source.png`), behind the tab's ▶ Play button (`src/components/GimmickPlay.astro`; see "Tab ▶ Play gimmicks") |
| Colors and fonts | `src/styles/global.css` |
| Logo | `src/assets/logo.png` |

## llms.txt (for AI tools)

`npm run build` also writes `llms.txt` (an index of the tabs, per [llmstxt.org](https://llmstxt.org/))
and `llms-full.txt` (every tab's text, as visitors see it) into the site root, the same idea as
the #HusbandOutWorld site. They're generated from the built home page by `scripts/llms.mjs`,
so they never go stale. The Lust tab is left out on purpose (`SKIP` at the top of that script).

The same script also writes:

- `facets/<id>.md`: one tab per file (`/facets/death.md`, `/facets/dev.md`, …). `llms.txt` links to
  these, because `/#death` and the home page are the same URL to a fetcher, and readers drop the
  home page's hidden tab panels.
- `sitemap.xml`: every page plus the files above.

Every page's head links to `llms.txt`, `llms-full.txt` and `sitemap.xml`. Mark anything that reads
as noise in plain text (like the LED clock's digits) with `data-llms-skip`, and the script leaves it out.

### Testing it (#147)

```sh
npm run build && ls dist/llms.txt dist/llms-full.txt dist/sitemap.xml dist/facets/
curl -i https://deovandski.com/llms.txt          # 200, text/plain
curl -i https://deovandski.com/facets/death.md   # 200
```

Then ask a couple of different AI assistants to read `/facets/death.md`. Some can't reach `*.github.io`
at all, and search-based ones only see the site once Bing and Google have indexed it. Submit
`sitemap.xml` in Bing Webmaster Tools and Google Search Console. Since the move to deovandski.com (#222),
the build also writes a `robots.txt` that points to it. It only does that when the site is at a domain root,
because `robots.txt` must live there.

## Translations and Settings (#87)

The site is also built in 14 languages at `/zh/`, `/ja/`, `/pt/`, `/es/`, `/ar/`, `/ko/`, `/ms/`, `/th/`, `/de/`, `/vi/`,
`/it/`, `/fr/`, `/hi/` and `/id/`. Translations live in `content/i18n/<lang>/` and are written ahead of time;
`scripts/i18n.mjs` adds them to the built pages. Text not translated yet shows in English. The rules for translating are in
CLAUDE.md ("Translations").

- **Settings** (the gear, top right): Language, "Want a language added?" (opens #87), Vraki mode, App (Install app) and
  Stats for nerds (the DEBUG button, which opens the hidden `/debug/` page, #306). The × at the top right closes it.
- **Multilingual tab:** each language column opens the site in that language (Vraki turns on Vraki mode). The current one
  has a cyan box.
- **See where each language stands:** `node scripts/i18n.mjs status` after a build (the deploy's summary shows it too).

## Local preview

```sh
npm install
npm run dev          # http://localhost:4321
```

No facet opens by default: visitors grow a branch of the facet tree, then pick a facet (and, on Concert, Theater & Opera and Potato, a sub-tab: the tree's third level, #296). Link straight to a facet (its branch grows too) with `#death`, `#dev` (old `#developer` links still work), `#gamedev` (old `#dev-games` links still work), `#family`, `#aviation`, `#author`, `#mentor`, `#pm`, `#hacks` (old `#life-hacks` links still work), `#influencer`, `#traveler`, `#fishing`, `#dnd`, `#camping`, `#botw`, `#multilingual`, `#tattoo`, `#gym`, `#cycling`, `#biomarkers` (or `#biomarkers-exercise`, `#biomarkers-calendar`, `#biomarkers-seasons`, `#biomarkers-compare`), `#miku`, `#churrasco`, `#cooking`, `#foodie`, `#musician` (old `#drummer` links still work), `#painting`, `#boardgames`, `#cardgames` (old `#mtg` links still work), `#concert` (or `#concert-wishlist`), `#theater` (or `#theater-participated`, `#theater-wishlist`), `#gamer`, `#anime`, `#potato` (or `#potato-movies`), `#pets` (opens Peeta; or `#pets-bidu`, `#pets-fluffy`, `#pets-peeta`, `#pets-others`) or `#lust` (old `#sex` links still work).
Add `?miku` to any URL to preview the Miku Day confetti (3/9), or `?miku=0831` for Miku's birthday (8/31).
Add `?deathclock=0` to preview the Death tab's clock at zero (blinking digits and the "update the clock" message).

## Visitor source (`?src=`)

Links with `?src=LinkedIn` (any case) mark the visit as coming from LinkedIn, and so does
arriving from linkedin.com or lnkd.in. The mark carries over while the visitor clicks around
the site (Home, Contact), but any URL opened directly without `?src` (typed, bookmarked, from
another site) starts clean. LinkedIn visitors don't see the Lust tab.
Per-source rules live at the bottom of `src/styles/global.css`; the value is on
`<html data-src="...">`, so any other `?src=` value can get its own rules.
Use `https://deovandski.com/?src=LinkedIn` on LinkedIn.

## One-time GitHub setup

Settings → Pages → Build and deployment → Source: **GitHub Actions**.
