# Reusable components

Components in this folder are built to be copied into other projects as they are. Each one is a
single `.astro` file (plus a folder for any font or image it needs). It takes everything as props,
imports nothing from this site, and themes itself with CSS custom properties. It also works when
used several times on one page. See the componentization rule in [components.md](../../../.claude/rules/components.md).

Words a component's script writes while it runs (game messages, scores, labels it swaps) live in the page, in a
hidden `<div class="<name>__strings" hidden data-llms-skip>` of `<span data-k="key">English with {slots}</span>`.
The script reads them with a small `msg(key, vars)` helper, so a translated copy of the page translates them too,
and a project without translations just shows the English.

| Component | What it is | Used on |
|---|---|---|
| [MemoryMatch.astro](MemoryMatch.astro) | Concentration (Memory, Pairs) with photos: flip two cards at a time and find every pair. Pick the number of cards (12 to 36), a time limit or none, and how many tries before you lose or unlimited. One place per pair, at random each game, fetched from a JSON list when the first game starts; matched cards show the place's name, and the end screen lists the places as links to the big photos. Arrow keys move around the grid. Saves the best tries and time per setting. | Board Games tab (#423) |
| [SplitFlap.astro](SplitFlap.astro) | Split-flap (Solari board) display for a number or short word. It flips into place the first time it scrolls into view. | Churrasco tab (pounds and kilograms grilled) |
| [LedClock.astro](LedClock.astro) + [fonts/](fonts/) | Countdown in red LED digits: years, days, hours, minutes, seconds. Without a `target` it waits with blinking dashes until a script sends `led-clock:set` (#374). It blinks and shows a message at zero. | Death tab |
| [DeathClockQuiz.astro](DeathClockQuiz.astro) | Work out your own death clock from a short questionnaire (one question at a time, a progress bar) and see it under someone else's: two LedClocks, yours blinking until you finish, then the verdict, the answers costing the most years and the one buying the most. Life table × hazard ratios, with the lifestyle answers calibrated; all in the browser, nothing sent, opt-in save of the date only. | Death tab ▶ Play, Playground (#374) |
| [EasterEggBanner.astro](EasterEggBanner.astro) | A hidden banner (picture, title, message, Close) that your script shows when a visitor does something. In the page, or floating at the bottom of the screen. | Lust tab (Ara ara~ / didn't take the bait), the 10- and 20-facets easter eggs, Ursu Sintasus in Around the World in 80 Gears |
| [IconMeter.astro](IconMeter.astro) | A quantity shown as a row of icons, with the last one partly filled (650 lb ÷ 500 lb per cow = 1.3 cows). | Churrasco tab (cow-meter) |
| [OrgChart.astro](OrgChart.astro) | A top-down organization chart. Each row of people or roles is joined to the row above, with optional portraits. | Churrasco tab (The Holy Order) |
| [RibbonBanner.astro](RibbonBanner.astro) | The site's section banner: a teal ribbon across the page with its ends cut in like a pennant, a bold title, an optional monospace detail (a date) and a count at the far end. Pulled out of BannerGallery, which now uses it for every group. | Developer › Games (Actual Games, Experiments, #431); every BannerGallery and DayGallery (Board Games, Card Games, Cooking, Camping…) |
| [RouteMap.astro](RouteMap.astro) | A map that joins places with a curved great-circle line, kept inside the area you choose, with pinch and button zoom. Leaflet plus your own outline file: no API key, no tile server, no tracking. | Family tab (Itaituba → Fargo) |
| [PhotoGrid.astro](PhotoGrid.astro) | A grid of square photo cards, each captioned with a short description or the date the photo was taken (`--/--/----` when unknown). Photos carry data attributes for one shared lightbox. | Pets, Fishing, Photographer, Family (descriptions), Painting/Drawing (dates), Cooking (inside DayGallery) |
| [StageKaraoke.astro](StageKaraoke.astro) + [stage-karaoke/songs.ts](stage-karaoke/songs.ts) | Stage Fright Karaoke: pixel Deo sings on a theater stage while bars scroll in on a pitch lane, like the Yakuza karaoke. Steer by dragging (or ↑ ↓), or sing into the microphone (pitch found on the device, nothing recorded or sent). Casual or Passionate. A hype meter runs the show: spotlights, phone lights, confetti and roses when it's high; dim lights, yawns and people leaving when it's low; boos, rude gestures and tomatoes that stick to Deo at the bottom. Five ~30 s 8-bit songs (three public domain with their real words and a subtitle, two originals with stand-in words), synthesized with Web Audio. Saves the best score per song. | Theater & Opera tab (#421) |
| [TempleKeeper.astro](TempleKeeper.astro) + [temple-keeper/game.ts](temple-keeper/game.ts) | Temple Keeper: plan seven days of Deo's life (exercise and bedtime), each with a "life happens" card that takes an option away, and every next morning is a real one from his watch data that followed a day like it (resting heart rate, HRV, sleep score, time asleep, and its date). A Temple score per morning against his own normal, a heartbeat line at that morning's real resting heart rate, pixel Deo waking up happy or wrecked, and a week report with a chart and his best and worst kind of day in the data. Saves the best week. | Biomarker Lab tab (#424) |
| [ThemeGallery.astro](ThemeGallery.astro) | A photo gallery split into themes: a flat ReelPicker row of theme cards (cover photo, name, photo count) to flip left and right, and the grid below swaps to that theme's photos. Built from ReelPicker and PhotoGrid. | Photographer tab (#316) |
| [DayGallery.astro](DayGallery.astro) | Photos grouped by the day they were taken: each day gets a pennant-shaped banner (weekday, MM/DD/YYYY date, photo count) over a PhotoGrid of that day's photos, captioned. Each day is its own gallery in the photo viewer. Built on BannerGallery. | Cooking tab (#320) |
| [Helpline.astro](Helpline.astro) | A quiet card that tells someone who is struggling where to call, text or chat: 988 in the US, findahelpline.com anywhere else. The words are in the component, so a number is corrected in one place. | Death and AuDHD tabs (#758) |
| [NoteDialog.astro](NoteDialog.astro) | A footnote as a popup: a word in the text becomes a small button, and pressing it opens the note. No script. | AuDHD, Fishing, Lust, Movement and Theater & Opera tabs (Deo's drink of choice), through `DrinkNote` (#761) |
| [AlertLink.astro](AlertLink.astro) | A loud, warning-style banner that is one big link: hazard tape top and bottom, an icon, a short message and an arrow. | Home page, under the King of Hues: "Go play Sinoi the Fisherman!" (#507) |
| [BannerGallery.astro](BannerGallery.astro) | Photos in groups, each under a pennant-shaped banner (a title, an optional detail like a date, and the photo count) with its photos in a PhotoGrid. Each group is its own gallery in the photo viewer. Pulled out of DayGallery (which is now built on it). | Board Games and Card Games tabs (one banner per game, #117); Cooking (through DayGallery) |
| [WinLossMeter.astro](WinLossMeter.astro) | A win/loss record on a glass tube: a colour spectrum from Win to Loss, and an LED inside the glass where the record falls (a white-hot centre with a soft, diffuse glow in that spot's colour). Off: dim glass, no light. `role="meter"` with a spoken reading ("mostly losses"). | Board Games and Card Games tabs: inside each game's banner on a wide screen, under it on a phone (#364, #487) |
| [QrCode.astro](QrCode.astro) | A QR code drawn as SVG when the site builds (no JavaScript in the browser), with an optional title above it and the encoded link below it. | QR Code page (`/qr/`) |
| [VhsPile.astro](VhsPile.astro) | A pile of VHS tapes holding a number of hours of video. Visitors pick the recording speed (SP, LP, EP) and the tapes fall from the top and pile up; they shrink to fit, so it can show a couple of thousand. Canvas, no libraries. | BOTW tab (watch time) |
| [PaperbackPile.astro](PaperbackPile.astro) | A number of AI tokens as a pile of paperbacks, one per 100,000. Visitors pick what the pile holds and the books fall and pile up; too many to draw come in boxes of 100, then pallets of 10,000. VhsPile's sibling. | Tracker page, Claude AI (#658) |
| [PictureFolder.astro](PictureFolder.astro) | A folder of pictures like an old PC showed them: thumbnails with their file names; pressing one opens it bigger with its caption, a small line under it, Previous, Folder and Next. A page of its own, made for OldPc's window; works without JavaScript. | `/old-pc/pictures/`, the Pictures folder on the old PC (#718) |
| [DeadDeo.astro](DeadDeo.astro) + [pixel-deo/dead.ts](pixel-deo/dead.ts) | Pixel Deo flat on his back with crosses for eyes, his soul rising out of him with a halo. The same sprite as every other pixel Deo (`pixel-deo/sprite.ts`), drawn at build time into two tiny inline PNGs. The soul hovers still with reduced motion. | `/old-pc/dead-link/`, where the old blog's links go (#719) |
| [OldPc.astro](OldPc.astro) + [old-pc/](old-pc/) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | An old school PC with a CRT monitor that opens a website: press its power button, watch the BIOS, Miku OS and the login (about 15 seconds, or Skip), with a blinking disk light and noises, then drag the mouse on the desk to move the pointer on the screen. Click, right-click, scroll, type, minimize, close and turn it off. Links that ask for a new tab open one in its own browser, and its desktop can hold more than one icon. | Playground (My old blog) |
| [PaperPlane.astro](PaperPlane.astro) | Fold a paper plane, then throw it: precision decides the distance | Aviation tab |
| [PortalCard.astro](PortalCard.astro) | A card that sends the visitor to another website: a title, a line of text and one big button that opens it in a new tab. | Author and Game Developer tabs ▶ Play, and the Playground (#376, #459) |
| [WizardDeoCard.astro](WizardDeoCard.astro) + [wizard-deo-card/](wizard-deo-card/) | A card that sends people to the Wizard Deo Solutions website: the wizard cat, what the company does and one button, inside a gradient border. **A copy: don't edit it here.** The original is in [Wizard-Deo-Solutions](https://github.com/Deovandski/Wizard-Deo-Solutions/blob/main/src/components/reusable/WizardDeoCard.astro); change it there, then run the commands at the top of the file again. | Contact page (#664) |
| [MacroGuess.astro](MacroGuess.astro) | "Guess the macros": a food on a scanner screen, and three linked sliders (carbs, protein, fat) that always add up to 100% to guess where its calories come from. OK reveals the real split (bars, a mark and a ±10 band on each slider), the grams, the sugar and added sugar, and a gotcha badge for the foods that fool people. Rounds of 10 with a saved best. Built like the Field kit: a case, a screen, sliders under it and OK to the right. | Movement tab ▶ Play and the Playground (#379) |
| [SeeAlso.astro](SeeAlso.astro) | A compact pointer to somewhere else on the site, in a dashed box: the target's icon and name as the link, ⇄ when the target links back, and a More button right of it that opens the context. Several inside a `.see-also-group` share one box, a row each. The standard for links between tabs (#475, #491, #497, #499). | Not used on this site since #548 (links between tabs moved to each tab's ⇄ Facets box, `TabFacets` over `LinksMenu`); kept for other repos |
| [ShisaKanko.astro](ShisaKanko.astro) | Point and call (shisa kanko, 指差喚呼), the Japanese railway safety habit, as a game: a signal, a speed sign, a set of points or the doors comes up in a train cab's window. Point at it (tap, or Space), then call it out (one of three buttons, or 1, 2, 3) before the timer runs out; the timer shortens as the shift goes on. Calling before pointing, the wrong call or running out of time goes in a near-miss log read back at the end. Saved best shift. Everything drawn in code. | Life Architect tab ▶ Play and the Playground (#462) |
| [ShrugDeo.astro](ShrugDeo.astro) | Pixel Deo in his yellow robes, shrugging: shoulders and open palms up, brows raised. The same sprite as every other pixel Deo (`pixel-deo/sprite.ts`; the two poses are in `pixel-deo/shrug.ts`), drawn at build time into one inline SVG with no image file and no script. Shrugs again every few seconds; holds still with reduced motion. | 404 page (#618) |
| [StickyNotes.astro](StickyNotes.astro) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | Sticky Note Madness: a desk covered in sticky notes to sort into a whiteboard, a board, a calendar and a trash can before the day runs out, while more keep landing. A note in the wrong place comes back as two. Three days, each worse than the last. Drag and drop, press then press, or the keyboard. Pixel Deo reacts at the desk, and a cat walks through and takes a note. Saves the most time left on each day cleared. | Project Management tab ▶ Play and the Playground (#660) |
| [BombDeck.astro](BombDeck.astro) | Defuse the deck: a push-your-luck card game in the spirit of the draw-until-it-blows-up party games, every card made up and drawn in code. Draw a card a turn; safe cards score, Peek, Shuffle and Skip go to your hand, a Defuse saves you from one bomb and lets you hide it back in the deck. A meter shows the odds that the next card is a bomb. Saved best run and wins. | Card Games tab ▶ Play and the Playground (#463) |
| [BrainQuiz.astro](BrainQuiz.astro) | Brain Chemistry: a true or false game about different kinds of brain. The brain each claim is about is on the screen, drawn in code, its molecules drifting, dashing, keeping to a grid, or both. After each answer, why, and the study it's from. Right answers fill that brain's vial; the end shows how well you know each kind, and the claims that fooled you. Saved best. | AuDHD tab ▶ Play and the Playground (#751) |
| [WouldEat.astro](WouldEat.astro) | "Would Deo eat it?": famous dishes come out on a plate one at a time; guess whether the person would eat each one, say meh or pass (#469), then see the answer and, for a meh or a no, the reason. Rounds of 10 with at least 3 that aren't a yes, a saved best. Pictures are fetched only when their dish comes out. | Foodie tab ▶ Play and the Playground (#464) |
| [HigherLower.astro](HigherLower.astro) | A higher-or-lower game against a crowd: an item shows the crowd's number, you guess if the hidden one is higher or lower, and a streak runs until you miss (a dead heat counts). Items with a rank get a badge and, once revealed, a note. Fetches a long list from a URL when it first comes on screen, or takes it inline. Saved best streak. | Anime tab ▶ Play "Deo vs. the Crowd" and the Playground (#396) |
| [BarList.astro](BarList.astro) | A small horizontal bar chart drawn at build time: label, bar and number per row, or two numbers per row as a dumbbell (two dots joined by a line, with a legend) for "mine against the crowd's". A row can be a drawer that opens to its list (a genre to its titles). No script. | Anime tab, Taste DNA (#396); Potato tab, both sub-tabs (#414) |
| [SpudCreator.astro](SpudCreator.astro) + [spud/draw.ts](spud/draw.ts) | Create-a-Spud: a big-budget RPG character creator for a potato. Ten tabs and about 80 sliders and pickers (eye height to two decimals, ancestral dirt, a lump pattern), presets (generic ones, Deo, and #HusbandOutWorld characters), Surprise me, a camera (front, side, back, or drag to turn), a name with a fake "can never change it" pop-up, loading-screen tips between tabs, and a 1080 x 1350 PNG to download with the name on it. All SVG drawn in code. Saves the last spud in local storage. | Potato tab (#416) |
| [SplitBar.astro](SplitBar.astro) | One bar split into its parts in a fixed, colour-blind-checked colour order, with a legend giving each part's number and share. No script. | Anime tab, Taste DNA (#396) |
| [DotMap.astro](DotMap.astro) | A still world map drawn as a halftone of small dots, with your own points glowing on top (bigger where several fall close together). Worked out when the site builds: no script, no tiles, nothing to press, about 7 KB gzipped. | Foodie tab, "Where I've eaten" (#456) |
| [Receipt.astro](Receipt.astro) | Numbers laid out as a thermal-paper till receipt: a shop name, itemized sections with dot leaders, a TOTAL, footer lines and a decorative barcode, on torn zigzag edges. Plain HTML and CSS. | Foodie tab, "The tab, itemized" (#456) |
| [PlateRings.astro](PlateRings.astro) | Up to four scores as rings on a dinner plate, each filled to its share of the maximum, with a fork and knife and one number in the middle, plus a legend with every value. The rings fill with CSS when shown (none with reduced motion). | Foodie tab, "How it went" (#456) |
| [FlowChart.astro](FlowChart.astro) | A flowchart in plain HTML and CSS: steps in order (boxes, pills, six-sided choices, drum-shaped stores, dashed warnings) joined by arrows, with branches side by side. Runs down, or across on a wide box. No chart library, so its text is translated, read aloud and flipped for right-to-left like any other page text. | Tech Specs page (#401) |
| [NavMenu.astro](NavMenu.astro) | A site's main menu: a row of pill links while they all fit; when they don't, one button with the current page's name and a ▾ that drops down every link. It measures itself (no fixed breakpoint, #434). Built on `<details>` (works without JavaScript); Esc, a press outside or following a link closes it. | The header on every page (`src/layouts/Base.astro`, #401) |
| [StatusBadge.astro](StatusBadge.astro) | A small notification badge, a green ✓ when a count in a JSON file is zero and a red ✗ when it isn't, with the words for screen readers and a tooltip; hidden until the file answers. NavMenu items take one through their `badge` slot. | The header's Tracker link: failing main-branch builds (Deo, 2026-12-19) |
| [StageDancer.astro](StageDancer.astro) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | A chibi pixel character (drawn in code by `pixel-deo/sprite.ts`, shared with PhotoShoot; colours as props) dancing four disco routines (#1 the point, #2 the Night Fever line dance, #3 the hustle, #4 toe stand & point), each with its own tempo, music and difficulty, picked on a View-Master plate (ReelPicker), under spotlights, a mirror ball and a light-up floor, with a beat guide and a fever meter you fill by tapping on the beat and an optional original 8-bit disco loop. | Concert tab, Playground |
| [SurvivalScene.astro](SurvivalScene.astro) + [pixel-deo/survival.ts](pixel-deo/survival.ts) | A pixel scene of pixel Deo in survival mode (bare, a leaf, the same crown hat and beard; `pixel-deo/sprite.ts`) doing a survival chapter's thing: fire, shelter, water, fishing, knots, signaling and 13 more. Drawn at build time into tiny inline PNGs (sharp); flames, waves and snow flicker unless reduced motion is on. | Survival guide, Camping/Hiking tab (#344) |
| [RepoPulse.astro](RepoPulse.astro) | GitHub mission control: a retro space console of an account's GitHub repos from a data pull (`scripts/github-stats.mjs`), every repo added together. Amber readouts (commits, issues, pull requests, median time to close and merge, longest streak, mission elapsed time), a needle gauge for the share co-authored with Claude, a green phosphor screen with eight programs picked by a Display knob, a Time base knob, a graph/table Readout switch, and a lamp per repo. "As of …" says when it was pulled. Colours checked with the dataviz validator. | Tracker page, GitHub card (#334, #337, #654) |
| [PixelLoader.astro](PixelLoader.astro) | A full-screen "one moment" cover while a page loads: a pixel-art sprite (PixelPet's shapes, drawn at build time) under a speech bubble. Lifts once the page's scripts and fonts are ready. | Every page: Peeta, "Please wait a sec" (#337) |
| [ReelPicker.astro](ReelPicker.astro) | A View-Master-style picker: cards around the rim of a round plate, seen through a window that shows one card and slivers of its neighbours; drag or swipe to turn the plate, it snaps to a card. `orientation="horizontal"` lays the cards out in a flat row instead, the neighbours coming straight in from the left and right. Each card has a name, a detail line and an art box for a picture or an emoji. A long list gets a bigger plate, so cards never overlap. | Concert tab (Saturday Night Fever routines, inside StageDancer); Photographer tab (the photo themes, as a flat horizontal row, inside ThemeGallery); Musician tab (the playlists, inside PlaylistShelf, #599) |
| [PlanetLap.astro](PlanetLap.astro) | How far around a planet a distance goes, Reus-style (the planet cut in half, seen side on), animated like an in-flight map: a little cyclist rides from the start flag, then the map keeps zooming in and out between the nearest places and the far ones, with a next-stop panel and distances to go, fossils under the surface, and an optional chaser that runs after the rider. | Movement tab's cycling section and the Playground (from Fargo, ND), with Ursu Sintasus giving chase |
| [PhotoQuiz.astro](PhotoQuiz.astro) | Guess where a photo was taken: rounds of photos (10 by default) with multiple-choice answers, a score card, and a helper slot under it who gives one freebie per game (narrows the answers to two), chats now and then, and shares fun facts after some answers. Every word is in the page, so it gets translated. | Traveler tab (Where in the World Was Deo?, #290) |
| [PixelHammock.astro](PixelHammock.astro) | The chibi pixel character from StageDancer, chilling in a hammock between two palm trees, swaying; opens its eyes while it talks (`data-awake`). Drawn in code, outfit colours as props. | Traveler tab (the game's helper) |
| [MasterReset.astro](MasterReset.astro) + [master-reset.ts](master-reset.ts) | A button that removes everything a site keeps in this browser (its own local and session storage, offline copies and service worker), so it opens as on a first visit. Asks first, can offer to save a copy of work that only the browser has, and restarts the site's other open tabs too. Usage and options are at its top. From vraki-atlas, by way of Deovandski-repo-template. | Settings (#724) |
| [WelcomeDialog.astro](WelcomeDialog.astro) | A short welcome that opens by itself on someone's first visit and never again in that browser: a title, a few lines, links and one button. Waits for the loading screen to lift. Usage and options are at its top. From vraki-atlas, by way of the template. | Nothing yet |
| [pan-zoom.ts](pan-zoom.ts) | Moves and zooms a big SVG drawing (a map, a plan): drag, wheel, pinch, buttons and keys, with hooks so the page can take a press for itself. Usage and options are at its top. From vraki-atlas, by way of the template. | Nothing yet |
| [SharePage.astro](SharePage.astro) | A "Share this page" button: the device's share sheet with the page's title and address, or, where there is none, it copies the address and says so. `when="installed"` shows it only inside the installed app (no address bar there). Saves and sends nothing. | Settings menu, in the installed app (#452) |
| [InstallApp.astro](InstallApp.astro) | An "Install app" button for an installable site (PWA): shown only when the browser can install it right now, otherwise a short line on how (open in Chrome on Android, Share → Add to Home Screen on iPhone), and "You're using the installed app" inside the app. | Settings menu (#292) |
| [TimeKeeper.astro](TimeKeeper.astro) | The #HusbandOutWorld Time Keeper, a pocket watch that tells the time in half timehunks, on another site: writes the tag and loads the lore site's own script and stylesheet (HusbandOutWorld#216), in the page's language, once it's on screen. A wrapper, never a second copy. | Author ▶ Play, under the Playground link, and the Playground (#550) |
| [TerminalScreen.astro](TerminalScreen.astro) | An old-school computer terminal (green on black, amber headings, scan lines, blinking cursor) that types its text out one character at a time, fast. Click or any key shows it all; reduced motion shows it all at once. Copied unchanged from Deovandski-repo-template (template#19). | Stats for nerds (`/debug/`, #306) |
| [TerminalTyper.astro](TerminalTyper.astro) | A terminal-themed typing game: pick 10, 20 or 30 words, type each one as it shows up (the next only appears once it's right), then get words per minute, accuracy, time, your fastest word and a hacker rank. Phone-friendly: letters and spaces only, case and accents don't count, autocorrect off. Saves the best run per length. Grew out of Deo Keyboard Tester, dressed like TerminalScreen. | Developer tab (#330) |
| [ProjectCards.astro](ProjectCards.astro) | A grid of cards, each with a screenshot (or a plain panel), a title with an optional date line, a short explainer and link buttons; the screenshot opens in the photo viewer. | Developer tab (Wizard Deo Solutions, the games, #294) |
| [ArcadeButton.astro](ArcadeButton.astro) | A big, chunky, old-school push button with one emoji on its cap and a click sound; it sinks when pressed, and as a toggle it stays down and lit while on. | Concert tab (Saturday Night Fever: music, pause, lights) |
| [YouTube.astro](YouTube.astro) | A privacy-friendly YouTube embed: nothing loads from YouTube until play is pressed, then it plays from youtube-nocookie.com; pauses itself when hidden. 16:9 videos and 9:16 Shorts. | Aviation tab, Movement tab ("Ridin' with Peeta"), Fishing, 初音ミク |
| [PlaylistShelf.astro](PlaylistShelf.astro) | YouTube playlists on a View-Master plate (ReelPicker) with one player on top: turn the plate to a playlist, press ▶ and it plays. Group buttons jump the plate to a group. Text and emoji cards, no thumbnails, so nothing loads from YouTube until ▶ is pressed (then youtube-nocookie.com); pauses itself when hidden. Language playlists keep their titles in their own script. Built from ReelPicker. | Musician tab (Deo's YouTube playlists, #597, #599) |
| [MetricLab.astro](MetricLab.astro) | Years of daily numbers to slice and dice: group boxes of checkboxes (years, seasons, weekdays and weekends, the nights after an event, which kinds of event count) over five views: small-multiple timelines with a shared hover, the day after an event against the rest, a calendar heatmap, month-by-month lines per year, and a scatter of any two metrics with r. Loads its data file only when first shown. | Biomarker Lab tab (Hearth) |
| IsoDarts (moved) | An on-rails darts scene in an isometric room: scripted speech bubbles, then a timed round on a board of coloured territories (claim, cancel, smaller is worth more) with a swaying aim. | Moved to [HusbandOutWorld](https://github.com/Deovandski/HusbandOutWorld) as `site/js/iso-darts.js` and `site/css/iso-darts.css` (its Playground, Territory Snipping, #245) |
| [IsoFarm.astro](IsoFarm.astro) | A Colheita Feliz-style farming loop: isometric plots, seeds with timers and random harvests, fertilizer, energy and a market. The whole economy is one config object; saves in the browser. | Mentor tab (the Balls farm) |
| [HoursByCategory.astro](HoursByCategory.astro) | Things grouped into categories with their hours: a totals card, one bar per category, then a card per category (most first, "Show all"). A switch takes "excludable" categories (idle games) out of the total. Worked out at build time, so translated pages translate every word. | Gamer tab (Steam, Xbox and estimated hours) |
| [HoursPie.astro](HoursPie.astro) | A pie of hours by category; pressing a slice or its row opens that category's items. Worked out at build time, with and without the excludable categories. | Gamer tab (a view of Hours by category) |
| [ExplodedSphere.astro](ExplodedSphere.astro) | A sphere split into chunks (one per category, sized by hours), pulled apart and slowly turning; drag to turn it, press a chunk to split it into layers (one per item, by volume). Its own tiny SVG 3D renderer, no library. | Gamer tab (a view of Hours by category) |
| [HoursOrbits.astro](HoursOrbits.astro) | Hours as a solar system: the total is the sun, each category a planet sized by its hours with its top items as moons; press a planet to fly in and see every item as a moon. | Gamer tab (a view of Hours by category) |
| [DaysGrid.astro](DaysGrid.astro) | Hours turned into days: one square per day (24 h) of nonstop play, coloured by category and handed out to items in order, with a mark at each full year. | Gamer tab (a view of Hours by category) |
| [CartridgeShelf.astro](CartridgeShelf.astro) | One shelf per category, one cartridge per item, each as wide as its hours (one scale for all); hover pulls a cartridge out, estimated ones are dashed. | Gamer tab (a view of Hours by category) |
| [GitHubTracker.astro](GitHubTracker.astro) | One GitHub account's repos, live and on demand, in one of four views (`view`): **builds** (a card that says whether any repo's main branch has a failing build, then every repo's latest workflow runs), **issues** (each open issue with the open pull requests that close it under it, then the pull requests that close none, flagged), **bots** (the open pull requests a bot opened, GitHub Actions unless `bot` says otherwise) or **branches** (every branch besides main with how far it's ahead and behind, and its pull request). A Fetch Latest Info button, a debug terminal that logs each API call live (address, status, time, rate limit), and trees per repo. Public API, no key, nothing saved; the views share the repo list and stay within the hourly limit. Built new here. | Tracker page, the GitHub card's four live FastTabs (#526, #554, #680) |
| [TranslationTracker.astro](TranslationTracker.astro) | How much of every website of one GitHub account is translated: the average across all of them on top, then each site A to Z with its own bar, opening to its languages. Finds the sites by itself (every repo with a website whose `stats.json` has translation numbers) and opens on a nightly copy; Fetch Latest Info asks the sites live. Nothing saved. Built new here. | Tracker page, the Translation Trackers card (#650) |
| [SlideChecklist.astro](SlideChecklist.astro) | A daily checklist of slide-to-confirm switches: hold a knob and drag it to the far end to record the time (a tap or short drag springs back), Undo for today, and a table of the last few days. Can number the switches like a pilot's checklist. Saves only in the browser and prunes older days. Built new here. | Tracker page, Inspection check (#554) |
| [FishingDeo.astro](FishingDeo.astro) | Pixel Deo fishing from his hammock on a pier at sunset, as in Sinoi the Fisherman's Dev Mode: he says hello, dozes, gets a bite, fights the fish, holds it up, lets it go and casts again. The pier and the fish are the game's own pictures, the hammock is PixelHammock's drawing. | Home page, in the King of Hues hero |
| [HeroCarousel.astro](HeroCarousel.astro) | A hero picture that stays put while two strips of smaller photos slide past it, in columns on its left and right (one row below it on phones), wired into it like a motherboard: a trace from each photo to a bus line, fixed traces into a border beside the main picture, light pulses running along them. With a mouse the photos sit in a shadow; pointing at one stops its strip, lights it up and lets you press it. Once in a while (1 roll in 39) comments drift across under the main picture, niconico style. Can show a random pick per visit from a pool (`perGroup`). Pauses off screen, in a background tab, while a game is open; still with reduced motion. Layout in CSS (container queries), so no shift and no script needed to show it. Built new here; the traces follow the circuit trees in the Deovandski-repo-template and Deo-Scripts banners. | Home page, King of Hues (#536) |
| [HubMap.astro](HubMap.astro) | One thing in the middle and what connects to it on each side, a curve from every item to the middle. An item on both sides shows on both, in the same row and both colours. Drawn when the site builds. | AuDHD tab, The wiring: the facets of each side |
| [LinkMap.astro](LinkMap.astro) | Who links to whom, many to many: every item in a column on the left and again on the right, a curve for each link. Pick an item to light up where it leads (left) or what leads to it (right); a plain-text list of every link underneath. | Facet Charts page (#499) |
| [LinksMenu.astro](LinksMenu.astro) | A drop-down box of link buttons, built from groups of buttons and separators (a line, optionally with a centred heading), opened by its own Links button or by one on the page. Works as an open box without JavaScript. | Every tab's links, from the Links button right of ▶ Play: Developer, Author, Gamer, Influencer, Musician, Anime, BOTW, Death, Mentor, Lust, D&D, Aviation, Life Architect (text lists between dividers, #481); and every tab's ⇄ Facets box (entries, through `TabFacets`, #548) |
| [Breadcrumb.astro](Breadcrumb.astro) | A one-line breadcrumb trail that fits its width: the text shrinks to fit, and below a smallest size (11px) the items are cut with "…" instead (full text on hover). Drawn from `items`, or filled by a script. | The home page tab header (#266) |
| [DinoAmbush.astro](DinoAmbush.astro) | The endless-runner dino, reversed: the dino dodges on its own, you spend mana throwing cactus, birds, rocks and dinos at it. Win or get flipped off. | Gamer tab |
| [IceFlasher.astro](IceFlasher.astro) | Ice fishing with a working three-colour flasher (based on the Vexilar FL-18): the spinning-LED dial (red, orange, green), working Range, Mode and Gain knobs (press Gain for the 10 IR steps), the motor's whir and ping ticks (Web Audio), and a first-person view of the hole with your rod and a beer on the ice. Scroll or swipe to jig, flick hard when the rod tip flashes (phones buzz), then reel, keeping the Line gauge (SegmentMeter) in the green. | Fishing tab (#310) |
| [PerfectEgg.astro](PerfectEgg.astro) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | Cook the perfect egg, a tapping mini-game inspired by Rayman Raving Rabbids: pick Sunny side up, Scrambled, Soft-boiled or Omelette and cook it in 4 steps, each one of six tap mechanics (the beat, mash and hold the heat, hold and release, wait for the big sizzle, stop the swing, tap an exact count). Misses fill one Chaos meter for the whole run: full on a heat step means black smoke and a smoke alarm, otherwise a kaboom. A finished egg gets 0 to 3 stars; pixel Deo reacts beside the pan. Saves the best rating per egg in local storage. | Cooking tab (#142) |
| [ChurrascoRite.astro](ChurrascoRite.astro) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | The Holy Rite, the Church of Churrasco's grilling game (the Paper plane's flow): pick a path (Bishop of the Thermometer, Cardinal of the Touch with no numbers and a Poke that dents and buzzes, or Picanha on the espeto), then the salt, the cut and thickness, preheat to 350°F, rub the salt on by hand, and endure the fire one minute per press: flip, pull (resting is a trap), cut, dip in the blood, eat, dip in the farinha, eat. Well done or 25 minutes ends in Vegetation Hell. Pixel Pope Deo guides the whole game. Sideways only on phones. Saves the best score and rank per path. | Churrasco tab, Playground (#392) |
| [GoldPan.astro](GoldPan.astro) | Bateia, realistic gold panning: pick a place (props, each with a history card) and a pan (wooden bateia or riffled), dig a spot, break up the clay and toss the rocks, then shake to settle the layers by density and tilt-and-wash the top off (too steep slumps the bed, gold and all; floating fine gold needs a drop of soap), finish on the black sand with a gentle swirl and a magnet, and snuff each color into a lifetime vial (milligrams, saved; downloadable as a picture). A side view shows the layers. Optional phone motion, asked first. | Family tab, Playground (#399) |
| [MoodPhrasebook.astro](MoodPhrasebook.astro) + [fonts/](fonts/) | Learn a language from two moods of one critic: pick a language and two buttons crash into each other, breaking the layout down the middle (a jagged crack, the halves knocked out of line, a VS badge on the seam that slides toward the side you lean on). Good Mood (CriticAppraisal's heavenly letter) gives phrases for travelers and learners; Bad Mood (its hazard-tape shouting) gives curses. 10 at a time from banks of 30, each with an explainer that's page text (so translated), optional romaji and region tags, and a 🔊 read-aloud from the browser's voices. Saves nothing. | Multilingual tab ▶ Play and the Playground (#412) |
| [PhotoShoot.astro](PhotoShoot.astro) + [pixel-deo/sprite.ts](pixel-deo/sprite.ts) | A photo shoot through a camera: chibi pixel Deo holds one of 9 meme poses in front of one of 9 backgrounds. The camera body sets ISO, shutter speed and aperture (an exposure meter; background blur; hand shake), the lens (fisheye to 200mm, aimed with arrows), white balance and a filter. Shots go onto a 24-photo roll: ↓ saves a PNG; sliding the film door latch (a knurled knob, like an old film camera's) all the way downloads them all as a .zip and loads a fresh roll. | Photographer tab (#318) |
| [SegmentMeter.astro](SegmentMeter.astro) | A column of lit segments like a graphic-equalizer bar: a level lit from the bottom up (fill), or a scale with one lit segment (marker), one colour or one per segment, updated live through `data-value`. Taken from the Multilingual tab's language levels. | Multilingual tab (language levels), ice fishing (the Line gauge, #314) |
| [PixelPet.astro](PixelPet.astro) | A little virtual pet in an egg-shaped handheld: feed, pet, play and clean up poop. Drawn from shapes on a 32×32 pixel grid; saves in the browser. | Pets tab (Bidu, Fluffy, Peeta) |
| [KitKot.astro](KitKot.astro) | A parody social app idle game on a phone: post for views, likes and followers on a slot-machine schedule (near misses, a hidden hot post type, fatigue, streaks, energy). "Under the hood" names each trick, with sources. | Influencer tab |
| [KitKotHood.astro](KitKotHood.astro) + [kitkot/tricks.ts](kitkot/tricks.ts) | KitKot's "Under the hood" list (each trick a social app plays on you, with its source) placed elsewhere on the page, laid out like SourceList; the tricks light up there while KitKot is played. | Influencer tab's Links box (#328) |
| [FieldKit.astro](FieldKit.astro) | A rugged handheld for the outdoors: a compass (heading, a locked bearing and its back bearing), GPS (latitude/longitude, MGRS, altitude), up to three marks with the distance and bearing back, SOS on the flashlight (Chrome on Android) or the screen, Morse for any text, a three-blast whistle, sunrise/sunset/daylight left and the moon's phase (worked out on the phone), and timers for treating water or the edibility test that keep the screen on. A 🔋 Power save button opens it alone in a new tab, black and still, slower to refresh (#382). Works offline; nothing is sent anywhere. | Camping/Hiking tab, Playground, the survival guide's Field kit FastTab, `/field-kit/` (#344, #360, #382) |
| [SurvivalBanner.astro](SurvivalBanner.astro) | A big card linking to a survival guide: one of SurvivalScene's pixel scenes beside a bold title, a line of text and a call to action. Stacks on narrow containers, side by side from 560px (a container query). | Camping/Hiking tab, under its story and under the Field kit behind ▶ Play (#360) |
| [FireMeter.astro](FireMeter.astro) | A fireplace with bellows and a meter: each pump grows the fire, climbs the meter and shows a phrase for that level; maxing out "bonks" and resets. | Lust tab (ecchi-meter) |
| [WhackAMole.astro](WhackAMole.astro) | Whack-a-mole in the corners of the screen: a character pops up, you whack it (click, tap or keys 1–4) before it hides, faster and faster for 30 s. | Miku tab (Whack-a-Miku) |
| [DrawingPad.astro](DrawingPad.astro) | A surface to draw on with a pen: ink colours, needle sizes, eraser, clear and download. Ships as a tattoo practice skin; the surface, colours and sizes are props. | Tattoo tab |
| [DrumKit.astro](DrumKit.astro) | A drum kit seen from above: tap or click (multi-touch) or use the keyboard. Sounds made with the Web Audio API, no samples. | Musician tab |
| [LedMatrix.astro](LedMatrix.astro) | A grid of round LEDs to draw on (click, drag, right-click erases, keyboard too), sized to fit the width. Starts with a stick figure and "Huehuehue" (or "Hue"). The word is cyan. A banner on top holds every option: LED colours (nine swatches and any colour), Eraser, Reset (every LED off) and Download (a PNG of the painting, glow included; #516). Also a display: `readonly` (no banner), a fixed grid of coloured LEDs that can light up one by one when it comes on screen. From the LED Matrix Manager site. | Painting tab; Aviation tab's Mentour Pilot card (a display, #514) |
| [DiceTray.astro](DiceTray.astro) | A row of dice (d4 to d20), each tumbling in its own sunken pit when clicked, with a Roll all button and total. Miku colours by default. | D&D tab |
| [FastTab.astro](FastTab.astro) | A collapsible section in the style of D365 F&O FastTabs: bold title, summary fields on the right while collapsed, a chevron, and optional Expand all / Collapse all buttons. Built on `<details>`, so it works without JavaScript. | Playground page (one per gimmick, titled "Name (Tab facet)" through the `title` slot) |
| [CriticAppraisal.astro](CriticAppraisal.astro) + [fonts/](fonts/) | An art critic's take on a gallery in a FastTab, in one of two moods: `good` gushes in a heavenly letter (cream stationery with a gold double rule, corner flourishes, a drop cap, a script signature and a wax seal, floating on a dawn sky with clouds and light rays; #342), `bad` shitposts in heavy all-caps Anton on black between strips of hazard tape (and shakes once when opened). Put the two in a row for good cop / bad cop. Built on FastTab. | Photographer, Painting/Drawing, Fishing and Miku tabs (#338, #350, #362) |
| [PhotoViewer.astro](PhotoViewer.astro) | The one photo viewer (lightbox) for a page: every content picture, gallery button and link to an image file opens in it, with its caption and date; ‹ › between pictures. Put it once in the layout. | Every page (in `Base.astro`) |
| [SourceList.astro](SourceList.astro) | A reading list of the people and works a page builds on ("Shoulders I stand on"): name in bold, work in italics, the idea, a link. Takes a Markdown list in its slot. | Death and Mentor tabs, inside their Links boxes |
| [ReelSwitch.astro](ReelSwitch.astro) | Pick one of a few views on a View-Master plate turned on its side: a flat carousel of picture cards (ReelPicker, horizontal); flip it left or right and the panel of the card in the window shows. ThemeGallery's plate, for panels of your own. | Theater & Opera › Participated (#579) |
| [PillSwitch.astro](PillSwitch.astro) | A centred pill switch between two or more views ("📺 TV shows \| 🎬 Movies"): pressing an option shows its panel and hides the others; arrow keys, Home and End move between options. | Biomarker Lab tab (inside `MetricLab`); tabs with two lists use sub-tabs in the facet tree instead (#296) |
| [CardSwitch.astro](CardSwitch.astro) | Big cards (icon, title, a live line of text) that pick which panel shows under them, PillSwitch's bigger sibling for whole sections. A link to a panel, or to a FastTab inside one, picks its card and opens the FastTab. | Tracker page: Inspection Check, GitHub and Translation Trackers (#554, #650) |

## SplitFlap

```astro
---
import SplitFlap from './reusable/SplitFlap.astro';
---
<SplitFlap value={1} digits={2} label="Wins" size="lg" />
<SplitFlap value={650} label="lb of beef grilled" separator="," />
<SplitFlap value="GATE 9" size="sm" />
```

| Prop | Default | |
|---|---|---|
| `value` | (required) | A number or short text. Text is shown in capitals. |
| `digits` | `0` | Minimum number of tiles; shorter values are padded on the left. |
| `pad` | `"0"` for numbers, `" "` for text | The padding character. |
| `label` | none | Caption under the tiles, also read out by screen readers. |
| `size` | `"md"` | `"sm"`, `"md"` or `"lg"`. |
| `separator` | none | Thousands separator for numbers, e.g. `","`. |
| `animate` | `true` | `false` skips the flip. Reduced-motion visitors never see it. |
| `class` | none | Extra class, e.g. to theme it. |

Theme it from outside: `.my-board :global(.split-flap) { --split-flap-ink: gold; }`. The available
properties are `--split-flap-size`, `--split-flap-ink`, `--split-flap-tile`, `--split-flap-tile-2`,
`--split-flap-hinge` and `--split-flap-label`.

## DeathClockQuiz

```astro
---
import DeathClockQuiz from './reusable/DeathClockQuiz.astro';
---
<DeathClockQuiz table={{ male, female }} questions={questions} calibration={calibration}
  refTarget="2076-03-09T03:39:39-05:00" refName="Deo" words={words} saveKey="death-clock">
  <Fragment slot="help">If you're struggling, call or text 988.</Fragment>
</DeathClockQuiz>
```

| Prop | Default | |
|---|---|---|
| `table` | (required) | `{ male, female }`: qx (chance of dying within a year) by exact age 0, 1, 2, …. "Skip" on sex averages the two. |
| `questions` | (required) | `{ id, kind, prompt, name?, lifestyle?, noGift?, options? }`. `kind`: `date` (birthday), `sex` (male / female / skip), `choice` (options `{ id, label, hr }`), `body` (height and weight, imperial or metric; picks the option whose `max` BMI it falls under). |
| `calibration` | no scaling | `{ male: { k, s0 }, female: { k, s0 } }`: lifestyle answers combine as log HR = k × (Σ log hr − s0). |
| `refTarget` | (required) | The reference clock's date. |
| `refName` | `"Me"` | Whose clock that is. |
| `words` | English | Every line on screen (see `w` in the file): intro, verdicts (`outlive`, `outlived`, `even` with `{years}`, `{name}`), counter, units… |
| `disclaimer` | none | A warning strip above the questions. |
| `saveKey` | `''` | Local storage key for an opt-in "remember my clock": the date only, never the answers. |
| slot `help` | none | Small print under the result (a crisis line). |

Theme with `--dcq-accent`, `--dcq-warn`, `--dcq-panel`, `--dcq-ink` and `--dcq-muted`; the clocks size to their column.
Copy `LedClock.astro` and its `fonts/` along with it.

## LedClock

```astro
---
import LedClock from './reusable/LedClock.astro';
---
<LedClock
  target="2076-03-09T03:39:39-05:00"
  label="Time left until March 9, 2076, 3:39:39 AM Central"
  caption="Counting down to March 9, 2076, at 3:39:39 AM."
  expired="Time's up!"
  preview="deathclock"
/>
```

| Prop | Default | |
|---|---|---|
| `target` | none | ISO date with its UTC offset. Leave it out to wait (blinking dashes, steady with reduced motion) until `el.dispatchEvent(new CustomEvent('led-clock:set', { detail: { target } }))`; `led-clock:clear` waits again. |
| `label` | (required) | What screen readers announce. |
| `caption` | none | Line under the clock. |
| `expired` | none | Shown instead of the caption at zero. |
| `preview` | none | URL parameter name; `?<name>=0` shows the zero state. |
| `class` | none | Extra class. |

Theme it from outside with `--led-clock-ink`, `--led-clock-glow` and `--led-clock-size`. Copy the
`fonts/` folder too: the clock needs DSEG7 Classic (SIL Open Font License, see
[fonts/README.md](fonts/README.md)).

## EasterEggBanner

```astro
<EasterEggBanner name="ara-ara" image={url('/ara-ara.webp')} imageWidth={159} imageHeight={229}
  title="Ara ara~ That's the first thing you click?">
  <p>Don't worry. You're human and curious.</p>
</EasterEggBanner>
```

It starts hidden. Show it from your own script by name, and its picture downloads only then:
`document.querySelector('[data-egg="ara-ara"]').hidden = false;`

| Prop | Default | |
|---|---|---|
| `name` | (required) | The name your script uses: `data-egg="<name>"`. |
| `image`, `imageWidth`, `imageHeight` | (required) | The picture (often a GIF) and its size. |
| `imageAlt` | `""` | Leave empty when the picture is decoration. |
| `title` | (required) | The headline. The message goes inside the tag. |
| `floating` | `false` | Pin it to the bottom of the screen. It then takes keyboard focus and closes with Escape (through CloseWatcher where the browser has it, so Escape closes the banner and not a Play box behind it). |
| `closeLabel` | `"Close"` | Text on the button. |
| `class` | none | Extra class. |

Theme it with `--egg-accent`, `--egg-accent-2`, `--egg-bg` and `--egg-ink`.

## HoursByCategory

```astro
<HoursByCategory
  id="gamer"
  total={30073}
  totalLabel="hours on Steam"
  stats={[{ value: 236, label: 'games played' }]}
  categories={[
    { id: 'rpg', name: 'RPGs & open worlds', items: [{ name: 'Skyrim', value: 187 }] },
    { id: 'idle', name: 'Idle & clickers', excludable: true, note: 'Mostly left running.', items: [{ name: 'Cookie Clicker', value: 4854 }] },
  ]}
/>
```

| Prop | Default | |
|---|---|---|
| `categories` | (required) | `[{ id, name, note?, excludable?, items: [{ name, value, chips?, estimated? }] }]`. Sorted by total, items by value. `chips` are small labels on a line under the name, like `['Steam', 'Xbox']`; `estimated: true` marks the value for a footnote. |
| `id` | `"hbc"` | Prefix for element ids (the rollup links jump to `#<id>-<category id>`). Unique per page. |
| `total` | sum of every item | The big number, e.g. hours including things no category lists. |
| `totalLabel` | `"hours"` | Words under the total. |
| `stats` | `[]` | More numbers beside the total: `[{ value, label }]`. |
| `unit` | `"h"` | Unit after each number. |
| `shown` | `5` | Items per card before "Show all". |
| `rollupTitle` | `"Hours by category"` | Heading over the bars. |
| `excludeLabel` | `"Count idle categories ({value} {unit})"` | The switch, shown only when a category is `excludable`. |
| `shareLabel` / `excludedShareLabel` | `"{share} of the total"` / `"not counted in the total"` | Under each category title. |
| `notCounted` | `"not counted"` | A switched-off bar's number. |
| `countLabel` / `countLabelOne` | `"{n} items"` / countLabel | Under each category title; `countLabelOne` is used for a single item. |
| `showAll` / `showFewer` | `"Show all {n}"` / `"Show fewer"` | The card button. |
| `chipColors` | `{}` | A colour per chip label, like `{ Steam: '#66c0f4' }`. Other chips use `--hbc-chip` (default: the accent). |
| `estimatedMark` / `estimatedLabel` | `"*"` / `"estimated"` | After an estimated item's value, and what screen readers say instead. |
| `excludedByDefault` | `false` | Start with the switch off: excludable categories out of the totals. |
| `views` / `viewsLabel` / `barsLabel` | `[]` / `"See it as"` / `"Bars"` | Other views of the rollup, `[{ id, label }]`, each filled from the named slot `id`; a "See it as" switch picks one, Bars first. |
| `defaultView` | `"bars"` | The view shown first (a `views` id). Without JavaScript the bars show. |
| `locale` | `"en-US"` | How numbers are written. |

Views can follow the switch: the root carries `data-hours-scope`, plus `data-excluded` while the
switch is off, and fires `hours:excluded` (`detail.excluded`) when it flips. HoursPie,
ExplodedSphere, HoursOrbits, DaysGrid and CartridgeShelf all do; outside it, their `excluded` prop
sets the state.

```astro
<HoursByCategory categories={cats} excludedByDefault views={[{ id: 'pie', label: 'Pie' }]}>
  <HoursPie slot="pie" categories={pieCats} excluded />
</HoursByCategory>
```

Every number and label is worked out at build time, with and without the excludable categories;
the script only flips which is shown, so translated pages need nothing extra. Without JavaScript
every item shows and the switch stays hidden. Theme with `--hbc-accent`, `--hbc-chip`, `--hbc-excluded`,
`--hbc-surface`, `--hbc-border`, `--hbc-track`, `--hbc-text`, `--hbc-muted`, `--hbc-note` and
`--hbc-heading-font`.

## The views of Hours by category

HoursPie, ExplodedSphere, HoursOrbits, DaysGrid and CartridgeShelf share one data shape, so one
list feeds them all (`viewCategories()` in `src/lib/gamerCategories.ts` makes it on this site):

```ts
{ id, name, color, value, excludable?, items: [{ name, value, estimated?, chips? }], parts?: [{ name, value, count }] }
```

`parts` is for a category that folds smaller ones together ("Other"): the sphere's layers and the
orbits' moons show its parts instead of its items. Keep to eight colours or fewer, and let colour
never be the only cue: each view has a list or caption with every name and number.

| Component | Props besides `categories`, `id`, `excluded`, `unit`, `locale` | Notes |
|---|---|---|
| HoursPie | `label` ({list}), `hint`, `backLabel`, `shareLabel` ({share}), `countLabel`/`countLabelOne`, `moreLabel` ({n}), `shown` (12), `estimatedMark`/`estimatedLabel`, `chipColors` | Static SVG; the script only shows a category's list and pops its slice out. |
| ExplodedSphere | `layers` (7), `hint`, `openHint`, `backLabel`, `moreLabel`, `chunkCaption` ({name} {hours} {share}), `layerCaption`, `shareLabel`, `countLabel`/`countLabelOne`, `estimatedLabel`, `label` | Drawn each frame as SVG paths, back to front; turns only while on screen and not for reduced motion. `touch-action: pan-y` keeps the page scrolling on phones. |
| HoursOrbits | `sunLabel`, `hint`, `openHint`, `backLabel`, `planetCaption`, `moonCaption`, `countLabel`/`countLabelOne`, `moons` (24), `estimatedLabel`, `label` | Pauses under the pointer; still for reduced motion. |
| DaysGrid | `headline` ({span}), `subline` ({days}), `year`/`years`/`day`/`days` ({n}), `and` ({a} {b}), `hint`, `caption` ({n} {item} {category}), `yearMark`, `label` | Squares drawn to fit the width; a category button lights up only its days. |
| CartridgeShelf | `hint`, `countLabel`/`countLabelOne`, `estimatedLabel`, `label`, `chipColors` | Shelves drawn to fit the width, left to right in every language. |

The runtime ones read every word from the page (their lists and a hidden strings block), so
translated pages need nothing extra. Theming: `--pie-*`, `--sphere-*`, `--orbits-*`, `--days-*`,
`--shelf-*` (see the comment at the top of each file).

## GitHubTracker

```astro
---
import GitHubTracker from './reusable/GitHubTracker.astro';
---
<GitHubTracker user="Deovandski" view="builds" />
<GitHubTracker user="Deovandski" view="issues" />
<GitHubTracker user="Deovandski" view="bots" />
<GitHubTracker user="Deovandski" view="branches" />
```

| Prop | Default | |
|---|---|---|
| `user` | `"Deovandski"` | The GitHub account whose own repos are tracked. |
| `view` | `"builds"` | `"builds"`, `"issues"`, `"bots"` or `"branches"` (below). |
| `bot` | `"github-actions"` | `view="bots"` only: the GitHub App whose pull requests show, by its slug. |
| `forks` | `false` | Count forks too. |
| `ignoreBranches` | `[]` | `view="branches"` only: branch names to leave out in every repo (this site: `badges`, generated pictures). A `snapshot` has to leave them out by itself. |
| `snapshot` | `''` | The address of a copy of the same data made with a token (this site: `/github-tracker.json`, written each night by `scripts/github-tracker.mjs`). Shown the first time the tracker comes into view, "From the nightly copy, taken …"; Fetch Latest Info still asks GitHub live. |
| `class` | none | Extra class. |

Apart from a `snapshot`, nothing is fetched until the visitor presses **Fetch Latest Info**. Then the browser calls GitHub's public API, with no key
(GitHub allows 60 calls an hour per connection, and 10 searches a minute). Every view first lists the account's repos
(`/users/{user}/repos`, to leave forks out), kept for 10 minutes and shared by every tracker on the page. Then:

- **builds:** each repo's latest Actions runs on its default branch (`/repos/{repo}/actions/runs`, four at a time, archived
  repos skipped; about 20 calls for 21 repos). The **card** on top is green when every main branch with builds passes, red
  with each failing workflow linking to its run, and counts passing, failing, running and repos without builds. Under it,
  every repo A to Z with a state mark (✓ ✗ ● –), each workflow's latest finished run a leaf (one running now is another, above it); failing and running repos start open.
- **issues:** `/search/issues` for open issues and for open pull requests (searches have their own limit, so this costs one
  call of the 60). A pull request belongs to an issue when its description closes it the way GitHub reads it ("Closes #12",
  "fixes owner/repo#12", an issue's URL; close, fix or resolve in any tense). Each open issue is a leaf with those pull
  requests under it (issues with one first), a pull request that closes an issue that isn't open gets a placeholder for
  that number, and the pull requests that close no issue are flagged in a list at the end.
- **bots:** one search for open pull requests by the `bot` (`author:app/github-actions`), so it also costs one call of the 60.
  Each repo with one is a branch, each pull request a leaf.
- **branches:** `/repos/{repo}/branches` per repo, `/repos/{repo}/pulls?state=all` per repo with branches besides main (the
  newest pull request whose head is the branch, forks left out: open, draft, merged or closed; an older branch not among its
  100 latest asks `?head={owner}:{branch}`), and
  `/repos/{repo}/compare/{main}...{branch}` per branch for how far it's ahead and behind (about 40 calls for 21 repos and
  15 branches).

Each view makes only the calls the hourly limit leaves room for (keeping one spare) and says what it skipped. A black
terminal logs each call live (TerminalScreen's colours, machine output in English, left to right). The trees have a branch
per repo (A to Z, with its count) and a leaf per item (number, title linking to GitHub, labels in their colours, Draft,
"updated …" in the page's language). A used-up limit says when to try again. Its words live in the hidden `.ght__strings`
(only the view's own). Nothing is saved. Theme with `--ght-accent`, `--ght-ink`, `--ght-muted`, `--ght-line`, `--ght-ok`,
`--ght-bad`, `--ght-warn` and the `--ght-term-*` colours.

## TranslationTracker

```astro
---
import TranslationTracker from './reusable/TranslationTracker.astro';
---
<TranslationTracker user="Deovandski" snapshot="/translation-tracker.json" />
```

| Prop | Default | |
|---|---|---|
| `user` | `"Deovandski"` | The GitHub account whose own repos are looked through (forks and archived ones left out). |
| `snapshot` | `''` | The address of a nightly copy of the same data (this site: `/translation-tracker.json`, written by `scripts/translation-tracker.mjs`). Shown the first time the tracker comes into view. |
| `class` | none | Extra class. |

A repo counts when it has a website (GitHub Pages) and the `stats.json` at the site's root has `i18n.languages`
(`[{ code, name, percent }]`), which Deovandski-repo-template's build writes. A site's average is the mean of its languages;
the big one is the mean of the sites, each counting the same. Numbers are rounded down, so 100% means everything. A site that
doesn't answer is named and left out of the average.

**Fetch Latest Info** makes one call to GitHub's public API (the repo list) and one request per website, at the address the
nightly copy found, else the one on the repo's page, else `{user}.github.io/{repo}/`. With GitHub's hourly limit used up it asks
the sites the nightly copy knows. When numbers show it fires `translationtracker:change` (bubbling, `{ average, sites, text }`).
Its words live in the hidden `.trt__strings`. Theme with `--trt-accent`, `--trt-ink`, `--trt-muted`, `--trt-track` and
`--trt-line`.

## SlideChecklist

```astro
---
import SlideChecklist from './reusable/SlideChecklist.astro';
---
<SlideChecklist
  saveKey="inspection-check"
  groups={[{ title: 'Garage', items: [{ id: 'garage-door', label: 'Garage door', from: 'Open', to: 'Closed' }] }]}
/>
```

| Prop | Default | |
|---|---|---|
| `groups` | required | `[{ title, items: [{ id, label, from, to }] }]`: the switches, in groups under a heading. `id` keys the save, so keep it; `from` and `to` are the words at each end. |
| `saveKey` | `""` | Local storage key for the record (`''` saves nothing). It holds the time of each flip, per day, for the last `days` days only. |
| `days` | `3` | Days kept and shown, today included. |
| `numbered` | `false` | Number the switches 1, 2, 3… across the groups, run in order like a pilot's checklist. A group's `title` is optional. |
| `note` | `true` | The line under the table saying where the record is kept; `false` when the page says it already. |
| `class` | none | Extra class. |

Drag left to right (right to left on right-to-left pages); letting go past 85% of the way records the time, anything less
springs back, so a tap never ticks a switch. With the keyboard, Enter or Space flips the focused switch. Done switches show
"Closed at 8:42 AM" and an Undo button; a screen reader hears each flip. Below, a table of the kept days (Today, Yesterday,
then dates in the page's language). A new day starts the switches over when the page comes back into view. It sends
`slidechecklist:change` (bubbling) with `{ done, total, text }` after every change, for a summary like a FastTab's. Its
words live in the hidden `.slide-checklist__strings`. Theme with `--slide-accent`, `--slide-track`, `--slide-knob`,
`--slide-line` and `--slide-muted`.

## HubMap

```astro
---
import HubMap from './reusable/HubMap.astro';
---
<HubMap
  hub={{ label: 'AuDHD', icon: '🧠' }}
  left={{ title: 'My autistic side', items: [{ id: 'aviation', label: 'Aviation', icon: '✈️', href: '#aviation' }, …] }}
  right={{ title: 'My ADHD side', items: [{ id: 'cooking', label: 'Cooking', icon: '🍳', href: '#cooking' }, …] }}
/>
```

| Prop | Default | |
|---|---|---|
| `hub` | required | `{ label, icon? }`, the middle. |
| `left`, `right` | required | `{ title, items }`; an item is `{ id, label, icon?, href }`. The same `id` on both sides makes it a shared one: those come first. |
| `class` | | Extra class. |

Every item is a link. The curves are in the page from the start and stretch with the rows, so it shows without JavaScript; a
small script lights up an item's curves under the mouse or the keyboard, both of them for a shared one. Right-to-left
pages swap the two sides. Theming: `--hub-map-left`, `--hub-map-right`, `--hub-map-bg`, `--hub-map-ink`, `--hub-map-gap`.

## LinkMap

```astro
---
import LinkMap from './reusable/LinkMap.astro';
---
<LinkMap
  groups={[{ id: 'play', label: '🕹️ Play' }]}
  items={[{ id: 'gamer', label: 'Gamer', icon: '🎮', group: 'play', href: '/#gamer' }, …]}
  links={[{ from: 'gamer', to: 'gamedev' }, …]}
/>
```

| Prop | Default | |
|---|---|---|
| `items` | required | `{ id, label, icon?, group?, href? }`, in the order shown. `href` links the item in the text list. |
| `groups` | `[]` | `{ id, label }` headings, in order. |
| `links` | required | `{ from, to }` item ids. Two items pointing at each other are a pair (⇄ in the text list). |
| `words` | English | `{ left, right, pick, from, to, none, pair, all }`; `from`/`to` hold `{name}`, `all` holds `{links}`, `{pairs}`, `{items}`. |
| `class` | | Extra class. |

Items are buttons (Enter or Space picks, Esc clears), the summary is a live region and the curves are decoration. It
redraws only when its size changes (a ResizeObserver), respects reduced motion, and works right to left. Theming:
`--link-map-line`, `--link-map-hot`, `--link-map-ink`, `--link-map-muted`, `--link-map-gap`.

## LinksMenu

A drop-down box of link buttons, opened by one "Links" button, built from groups of buttons and
separators. On this site it's the standard for every tab's links ("Tab links" in .claude/rules/tabs.md) and, with entries, for its
⇄ Facets box ("Links between tabs", #548).

```astro
<LinksMenu
  id="gamer-links"
  toggle="external"
  items={[
    { links: [{ href: STEAM, label: 'My profile on Steam' }, { href: XBOX, label: 'My profile on Xbox' }] },
    { separator: 'Third party trackers' },
    { style: 'secondary', links: [{ href: 'https://truesteamachievements.com/gamer/me', label: 'TrueSteamAchievements' }] },
  ]}
/>
```

| Prop | Default | |
|---|---|---|
| `id` | `"links"` | The box's id is `<id>-panel`. |
| `label` | `"Links"` | Its own button's text (`toggle="own"`), and the box's name for screen readers. |
| `items` | `[]` | In order: `{ links: [{ href, label }], style?: 'primary' \| 'secondary' }` for a row of buttons (primary filled, secondary outlined), `{ separator: 'Heading' }` or `{ separator: true }` for a line between rows, with or without a centred heading, `{ slot: 'name' }` for whatever the page puts in `<… slot="name">`, in that place (#481), and an entry: `{ separator: 'Foodie', icon?, href?, pair?, pairLabel?, text?, attrs? }`, a divider whose heading is a link (`href`, with `icon` before it and ⇄ after it when `pair`, read out as `pairLabel`, default "(links both ways)"), with `text` (HTML) as a paragraph under it and `attrs` on its wrapper (#548). |
| `kind` | none | Marks the box (`data-links-kind`), so a page can tell two boxes on one tab apart (this site's ⇄ Facets box is `kind="facets"`, #548). |
| `toggle` | `"own"` | `"own"`: it draws its own Links button, sitting in the parent's flex row with the box on a line of its own under it (the root is `display: contents`). `"external"`: no button; any button with `data-links-toggle="<id>-panel"` opens it. |

With `toggle="external"` the box announces `links:state` (`{ id, open, returnFocus }`) on `document`, so
the page's button can follow it, and `links:close` (`{}` for all, `{ id }` for one) closes it. Esc
closes it from inside. Anything in its slot goes in the box after the items, for links that need a
layout of their own (the Death and Mentor tabs put a `SourceList` there). To put such a layout between
the items instead, under its own divider, name a slot in `items` (Life Architect: one reading list per
life hack, `{ separator: '#3 - Shisa Kanko' }, { slot: 'shisa' }`). Without JavaScript the box shows, open. Theme with `--links-accent`,
`--links-surface`, `--links-text`, `--links-muted` and `--links-line`.

## Breadcrumb

A one-line breadcrumb trail ("Deo › 🎟️ Front Row › 🎭 Theater & Opera") that fits its width. A long trail
shrinks its text to fit; if it would have to go below `minSize` pixels, it stops shrinking and cuts the items
with "…" instead: the middle items first, the root never, and a cut item shows its full text on hover. It fits
itself again whenever its width or its items change.

```astro
<Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Notes', href: '/notes/' }, { label: 'This note' }]} />
```

| Prop | Default | |
|---|---|---|
| `items` | `[]` | `{ label, href? }` in order, drawn at build time; the last is the current page. Leave it out to fill the list from a script instead. |
| `label` | `"Breadcrumb"` | The trail's name for screen readers. |
| `minSize` | `11` | The smallest text size, in pixels, before items are cut with "…". |

To fill it from a script, put `<li>` elements in its `[data-breadcrumb-list]`, each holding one `<a>`, `<button>`
or `<span aria-current="location">` (the home page does this as visitors move through the tree). Theme with
`--breadcrumb-size`, `--breadcrumb-color`, `--breadcrumb-current`, `--breadcrumb-current-font`,
`--breadcrumb-accent` and `--breadcrumb-separator`. Without JavaScript the trail still shows, cut with "…" at
full size.

## IconMeter

```astro
<IconMeter value={650} per={500} icon="🐄" unit="cow" units="cows" label="Cow-meter" />
```

| Prop | Default | |
|---|---|---|
| `value` | (required) | The amount, e.g. pounds of beef. |
| `per` | (required) | How much one icon stands for. |
| `icon` | (required) | An emoji or single character. |
| `unit` / `units` | (required) / `unit + "s"` | Names for the readout ("≈ 1.3 cows"). |
| `label` | none | Small heading above the icons. |
| `note` | none | Extra line under the readout. |
| `decimals` | `1` | Decimal places in the readout. |
| `maxIcons` | `40` | Most icons drawn; the readout still shows the full number. |
| `class` | none | Extra class. |

The icons fill in the first time the meter scrolls into view. Theme it with `--icon-meter-size`,
`--icon-meter-ghost`, `--icon-meter-accent` and `--icon-meter-muted`.

## OrgChart

```astro
<OrgChart
  title="The team"
  levels={[
    [{ title: 'Ada', subtitle: 'Lead', text: 'Runs the show.', image: adaPhoto, imageAlt: 'Ada smiling' }],
    [{ title: 'Grace', subtitle: 'Backend' }, { title: 'Linus', subtitle: 'Kernel' }],
  ]}
/>
```

| Prop | Default | |
|---|---|---|
| `levels` | (required) | Rows from the top down. Each row is a list of `{ title, subtitle?, text?, image?, imageAlt? }`. `image` is an imported image. |
| `title` | none | Name of the chart, for screen readers (shown when `showTitle`). |
| `showTitle` | `false` | Show the title above the chart. |
| `inlineMarkdown` | `false` | Allow `**bold**` and `*italic*` in `text`. |
| `class` | none | Extra class. |

Theme it with `--org-chart-line`, `--org-chart-card`, `--org-chart-border`, `--org-chart-ink`,
`--org-chart-accent`, `--org-chart-muted`, `--org-chart-font-title` and `--org-chart-gap`.

## RouteMap

```astro
<RouteMap
  outlines={url('/world.json')}
  points={[
    { name: 'Itaituba, Pará', lat: -4.2761, lng: -55.9836 },
    { name: 'Fargo, North Dakota', lat: 46.8772, lng: -96.7898 },
  ]}
  bounds={[[-56, -128], [62, -32]]}
  label="Map: from Itaituba, Pará, Brazil, to Fargo, North Dakota, USA"
/>
```

| Prop | Default | |
|---|---|---|
| `outlines` | (required) | URL of a GeoJSON file of country or land outlines. This site serves Natural Earth at `/world.json` (`src/pages/world.json.ts`). |
| `points` | (required) | The places in order, `{ name, lat, lng }`. Each pair is joined by a curved line. |
| `bounds` | (required) | The area to show and stay inside: `[[south, west], [north, east]]`. You can't zoom out past it. |
| `label` | (required) | What screen readers hear. The place names are listed for them too. |
| `caption` | none | Line under the map. |
| `height` | tall box | CSS height of the map. Set the width with the element around it. |
| `attribution` | `"Outlines: Natural Earth"` | Credit in the corner. |
| `class` | none | Extra class. |

Needs `leaflet` from npm. The map builds itself the first time it's visible, so it works inside
hidden tabs. Scroll-wheel zoom turns on only after a click, so it never takes over page scrolling;
pinch and the +/− buttons always work. Theme it with `--route-map-sea`, `--route-map-land`,
`--route-map-border`, `--route-map-line`, `--route-map-pin`, `--route-map-label-bg` and
`--route-map-label-ink`.

## TempleKeeper

```astro
---
import TempleKeeper from './reusable/TempleKeeper.astro';
---
<TempleKeeper src="/biomarkers.json" />
<TempleKeeper src={url('/biomarkers.json')} saveKey="temple-keeper" />
```

| Prop | Default | |
|---|---|---|
| `src` | (required) | URL of the Biomarker Lab's columns (`/biomarkers.json`): `dates` and, one entry per day, `rhr`, `hrv`, `sleepScore`, `sleepMin`, `bedH` and the exercise minutes `exWalk`, `exBike`, `exCardio`, `exRun`, `exStrength`, `exOther`. |
| `saveKey` | `'temple-keeper'` | Local storage key for the best week score and weeks played. `''` saves nothing. |
| `label` | a short description | What it is, for screen readers. |

How a morning is picked (`temple-keeper/game.ts`): each day's kind is its biggest exercise column (10 minutes or more;
strength counts with "something else"), otherwise a rest day; its bedtime is the next day's `bedH` (before 11 pm, 11 pm to
midnight, after midnight), since a night belongs to the day you wake up. The morning shown is drawn at random from the real
next mornings that match, never twice in a week; with fewer than 3 of them, the bedtime is let go and the game says so.
The Temple score is how that morning ranks among all of his mornings (lower resting heart rate, higher HRV, sleep score
and time asleep), averaged, 0 to 100. The week report adds his best and worst kind of day over the whole data (kinds
with 8 mornings or more).

The game's code loads with `import()` the first time it's on screen, and the data when the first week starts. Theme with
`--tk-accent` and `--tk-bg`. Reduced motion: no night pause, and the heartbeat line stands still; the line only moves while
the morning is on screen.

## RibbonBanner

```astro
---
import RibbonBanner from './reusable/RibbonBanner.astro';
---
<RibbonBanner title="Experiments" count="3 games" />
<RibbonBanner title="Lake Superior" detail="08/16/2025" datetime="2025-08-16" count="12 photos" level={3} id="day-1" />
```

| Prop | Default | |
|---|---|---|
| `title` | (required) | The banner's text, bold, in the accent colour. |
| `detail` | none | Small monospace text after the title (a date, a place). `translate="no"`. |
| `datetime` | none | Makes `detail` a `<time datetime>`. |
| `count` | none | Text at the far end ("3 games", "12 photos"). |
| `level` | `3` | Heading level, 2 to 4. |
| `id` | none | The heading's id, for a section's `aria-labelledby`. |
| `translateTitle` | `true` | `false` marks the title `translate="no"` (game and product names). |

Theme with `--ribbon-accent` (the teal), `--ribbon-bg` (the fading band) and `--ribbon-ink`. BannerGallery maps its old
`--banner-gallery-accent`, `--banner-gallery-banner-bg` and `--banner-gallery-ink` onto these, so galleries themed the old
way still look the same. The cut ends are symmetric, so it reads the same in right-to-left pages.

## MemoryMatch

```astro
---
import MemoryMatch from './reusable/MemoryMatch.astro';
---
<MemoryMatch src="/places.json" />
<MemoryMatch src={url('/places.json')} saveKey="memory-match" />
```

| Prop | Default | |
|---|---|---|
| `src` | (required) | URL of a JSON array of places, `[{ name, photos: [{ thumb, full?, date? }] }]` (the shape of the Traveler map's `/places.json`). Each pair is one place, showing one of its photos (`thumb` on the card, `full` behind the end screen's link). |
| `saveKey` | `'memory-match'` | Local storage key for the best tries and time per setting, the number of wins and the last settings. `''` saves nothing. |
| `label` | a short description | What it is, for screen readers. |

Options: 12, 16, 20, 24, 30 or 36 cards; no time limit, 30 seconds or 1, 2, 3 or 5 minutes; tries (two flips each) of
10 to 75, or unlimited. Tries fewer than the pairs are turned off. The photos are fetched once per page, when the first
game is dealt, and preloaded before the cards appear. The clock pauses while the page is hidden.

Theme with `--mm-accent`, `--mm-back` (the card back) and `--mm-bg`. The cards are buttons with a roving tab stop, so Tab
reaches the grid once and the arrow keys move inside it; each flip, match and miss is announced. Reduced motion turns
off the flip animation. On a lost game every card turns up, so you see where the pairs were.

## PhotoGrid

```astro
---
import PhotoGrid from './reusable/PhotoGrid.astro';
---
<PhotoGrid photos={[{ src: catJpg, alt: 'Peeta in a box' }]} name="cat" caption="text" empty="Photos are on their way." />
<PhotoGrid photos={[{ src: paintingJpg, alt: 'Painting', date: '2013-01-15' }]} name="painting" caption="date" />
```

| Prop | Default | |
|---|---|---|
| `photos` | (required) | `{ src, alt, date?, dateLabel? }[]`: `src` an imported image, `alt` what's in it, `date` the ISO day it was taken (`null` = unknown), `dateLabel` text shown instead when the date is only approximate (e.g. `"Circa Q1 2013"`). |
| `name` | (required) | Groups the photos for the page's lightbox (`data-gallery`). |
| `caption` | `"none"` | `"text"` shows `alt` above each photo; `"date"` shows the date as MM/DD/YYYY. |
| `intro` | `[]` | Paragraphs shown above the grid. |
| `empty` | none | Shown when there are no photos. |
| `unknownDate` | `"--/--/----"` | What a `"date"` caption shows when the date isn't known. Screen readers hear "date unknown". |
| `class` | none | Extra class, e.g. to theme it. |

Each photo is a `<button>` with `data-gallery`, `data-index`, `data-full` (a large webp), `data-alt`
and `data-caption`: the page brings its own lightbox (this site's is `PhotoViewer`, in
`src/layouts/Base.astro`). Theme it from outside with `--photo-grid-card-border`,
`--photo-grid-card-bg`, `--photo-grid-tile-bg`, `--photo-grid-caption`, `--photo-grid-empty` and
`--photo-grid-min`. Extracted from this site's old `Gallery.astro`; it doesn't read dates itself,
so pass them in (this site uses `src/lib/photoDate.ts`: EXIF, then the filename).


## Copying a component into another repo

1. Copy the `.astro` file (and its asset folder) into that repo's reusable components folder.
2. Add a row to that repo's list of reusable components saying where it was copied from (for
   example, "from Deovandski/Deovandski `src/components/reusable/`").
3. Improvements go back to the source too, so the copies don't drift apart.

## QrCode

```astro
---
import QrCode from './reusable/QrCode.astro';
---
<QrCode value="https://deovandski.com/" title="Website" />
<QrCode value="mailto:someone@example.com" title="Email" showValue={false} />
```

Needs the `qrcode` npm package (`npm install qrcode`). Phones scan dark-on-light codes best, so keep
`--qr-dark` dark and `--qr-light` light.

| Prop | Default | |
|---|---|---|
| `value` | (required) | Text to encode: a URL, `mailto:`, `tel:` or plain text. |
| `title` | none | Heading above the code. |
| `label` | `"QR code for <value>"` | What screen readers hear for the code. |
| `showValue` | `true` | Show the encoded text under the code (a link when it's a URL, `mailto:` or `tel:`). |
| `level` | `"M"` | Error correction: `"L"`, `"M"`, `"Q"` or `"H"`. |
| `headingLevel` | `2` | Heading tag for the title, 2 to 6. |

Theme with `--qr-dark` (modules, default `#000`), `--qr-light` (tile, default `#fff`), `--qr-size`
(default `min(78vw, 320px)`), `--qr-title-color` and `--qr-value-color`.

## PaperbackPile

```astro
---
import PaperbackPile from './reusable/PaperbackPile.astro';
---
<PaperbackPile
  modes={[
    { key: 'wrote', name: 'What it wrote', tokens: 10_000_000 },
    { key: 'all', name: 'Everything it read, too', tokens: 4_000_000_000 },
  ]}
>
  <p>One paperback is 100,000 tokens.</p>
</PaperbackPile>
```

| Prop | Default | |
|---|---|---|
| `modes` | (required) | What the pile can hold: `{ key, name, tokens }`. |
| `mode` | the first one | Key of the one picked at first. |
| `perBook` | `100000` | Tokens in one paperback. |
| `label` | `"What's in the pile"` | Legend of the picker. |
| `books`, `boxes`, `pallets` | see the file | The line under the pile, by what is drawn. `{tokens}`, `{books}` and `{n}` are filled in. |
| `locale` | `"en-US"` | Number formatting; a translated page uses its own language. |
| `class` | none | Extra class, e.g. to theme it. |
| slot | none | Text below that line. |

Theme with the `--paperback-pile-*` properties at the top of the file. Reduced motion shows the finished pile.

## VhsPile

```astro
---
import VhsPile from './reusable/VhsPile.astro';
---
<VhsPile hours={2331.6}>
  <p>About 2,332 hours of Best of the Worst.</p>
</VhsPile>
<VhsPile hours={40} mode="LP" summary="{tapes} tapes in {name}" />
```

| Prop | Default | |
|---|---|---|
| `hours` | (required) | Total hours of video. |
| `modes` | T-120: SP 2 h, LP 4 h, EP 6 h | Recording speeds: `{ key, name, hours }`, with hours per tape. |
| `mode` | the first one | Key of the speed picked at first. |
| `label` | `"Recording speed"` | Legend of the speed picker. |
| `summary` | `"That's {tapes} VHS tapes recorded in {mode} ({perTape} hours per tape)."` | Line under the pile. `{tapes}`, `{mode}`, `{name}` and `{perTape}` are filled in; it's announced when the speed changes. |
| `locale` | `"en-US"` | Number formatting. |
| `class` | none | Extra class, e.g. to theme it. |
| slot | none | Text under the pile, above the summary. |

The tapes fall every time the pile comes into view (opening its tab counts). People who prefer reduced
motion see the finished pile. Theme with `--vhs-pile-height` (default `clamp(220px, 38vw, 360px)`),
`--vhs-pile-accent`, `--vhs-pile-text`, `--vhs-pile-muted`, `--vhs-pile-border` and `--vhs-pile-bg`.

## PaperPlane

Fold a paper plane in five real 2D folds, then throw it with a slingshot drag. Each fold is scored by
how close the corner lands to its target; crisp folds glide further, sloppy ones wobble, and uneven
left/right folds pull it up or down. The personal best is kept in this browser (`localStorage`).
Made for the Aviation tab (#187).

```astro
<PaperPlane />
```

| Prop | Default | What it does |
|---|---|---|
| `title` | `"Fold it, throw it"` | Heading above the canvas |
| `saveKey` | `"paper-plane-best"` | `localStorage` key for the personal best |

Theming: `--plane-accent`, `--plane-text`. Keyboard: arrows move the corner and Enter creases; when
throwing, up/down set the angle, left/right the power, Space throws.

## FieldKit

```astro
---
import FieldKit from './reusable/FieldKit.astro';
---
<FieldKit saveKey="field-kit" guideUrl="/survival/" powerUrl="/field-kit/" />
<!-- on the power-save page: -->
<FieldKit saveKey="field-kit" guideUrl="/survival/" power />
```

| Prop | Default | |
|---|---|---|
| `saveKey` | `''` | Local storage key for the marks (up to three, with their position) and a running timer. `''` saves nothing. Two tabs with the same key stay in step (the `storage` event). |
| `guideUrl` | `''` | A survival guide to link the "how to" lines to (`#direction`, `#signaling`, `#water`, `#plants`; `#field-kit` for "Back to the full kit" in power save). |
| `powerUrl` | `''` | A page with the kit in power save. The 🔋 Power save button under the six tools opens it in a new tab; `''` hides the button. |
| `power` | `false` | Run in power save (see below). |
| `label` | a short description | What it is, for screen readers. |

Six tools on one olive-drab handheld with an LCD, picked with chunky buttons (a tablist, arrow keys move between them):

- **Compass:** the phone's magnetometer (`deviceorientationabsolute`, or `webkitCompassHeading` on iOS after a tap to allow motion). The dial turns under a red lubber line. Lock a bearing to see its back bearing and how far to turn.
- **GPS:** read only when you press Get position. It shows latitude/longitude, **MGRS** (checked against the `mgrs` library on seven points, including southern, Norway and Svalbard zones), accuracy and altitude. Copy puts both on the clipboard.
- **Marks:** Camp, Car, Water, Trailhead or Spot, up to three. Each shows its distance and bearing from where you are, with an arrow once the compass runs.
- **Signal:**
  - SOS on the flashlight through the camera's torch (Chrome on Android); elsewhere a full-screen strobe that flashes under 2 times a second, with a warning, and stops on a tap.
  - Morse for any text, on light, sound and vibration.
  - A three-blast whistle at 3.15 kHz.
- **Sun:** sunrise, sunset and daylight left from your position (the sunrise equation, on the phone), plus the moon's phase and how much of it is lit.
- **Timer:** 30 or 60 minutes for treating water, 15 minutes or 8 hours for the edibility test, or any number of minutes. It keeps the screen on (Wake Lock) where the browser allows, beeps and buzzes at the end, and survives a reload, since the end time is saved.

**Battery** (#382, from the research in that issue: the screen and its brightness cost the most, then the GPS while it
searches; the motion sensors themselves are cheap, redrawing on every reading isn't):

- Always: the compass listens only while Start is on, Compass or Marks is showing and the page is visible. The GPS asks
  once and never tracks. Where the browser shares the battery level (`navigator.getBattery`: Chrome, Edge, Samsung
  Internet), it shows in the case, and at 20% or less the Power save button lights up and says so. It's never saved.
- `power`: black and dim gray with a grayscale filter (an OLED's black pixels are off), no shadows, glow or
  movement. The compass redraws once a second. The GPS reuses a fix from the last 5 minutes. The timer shows whole
  minutes, redraws every 15 seconds and doesn't keep the screen on (the end time is saved). SOS rests 10 seconds
  between rounds, with the flashlight's camera off while it rests. The SOS strobe stays full white.

Theming: `--fk-body`, `--fk-lcd`, `--fk-ink`, `--fk-accent`. Words the script writes are in a hidden `.fk__strings` block. On pages in Arabic, Hindi, Thai, Chinese, Japanese or Korean, the LCD and buttons drop the monospace font and the letter spacing (no good glyphs, and spacing breaks Arabic joining); big numbers and the Morse code stay monospace.

## SurvivalScene

```astro
---
import SurvivalScene from './reusable/SurvivalScene.astro';
---
<SurvivalScene scene="fire" label="Pixel Deo, in a leaf and his crown hat, warming his hands at a campfire" />
```

| Prop | Default | |
|---|---|---|
| `scene` | (required) | A scene id from `pixel-deo/survival.ts` (`SCENES`): `mindset`, `kit`, `first-aid`, `shelter`, `water`, `fire`, `food`, `plants`, `poison`, `critters`, `tools`, `knots`, `desert`, `tropical`, `cold`, `sea`, `crossing`, `direction`, `signaling`. |
| `label` | (required) | What it shows, for screen readers. |
| `class` | none | Extra class. |

Pixel Deo in survival mode: `render(pose, colors, { survival: true })` in `pixel-deo/sprite.ts` draws him bare with a
leaf, keeping the crown hat and beard. Each scene (96 × 62 pixels) is drawn at build time and turned into tiny PNGs with
`sharp`, inlined as `data:` URLs (a few KB each), so the page needs no image files and saves offline whole. The moving
bits (flames, steam, a jumping fish, snow, waves, current, the mirror flash) are a second layer with two frames that
CSS swaps; with prefers-reduced-motion they hold still. Scales to any width with square pixels; `--scene-radius` rounds
the corners. The pictures skip the photo viewer (`data-no-zoom`).

## StageDancer

```astro
---
import StageDancer from './reusable/StageDancer.astro';
---
<StageDancer label="Chibi Deo dancing" />
<StageDancer outfit={{ robe: '#d33', pattern: '#fff' }} />
```

| Prop | Default | |
|---|---|---|
| `outfit` | yellow king's robes, blue pattern, black-and-gold crown hat | Colours: `{ hat, hatTrim, skin, beard, robe, pattern, hem, boots }`. |
| `label` | (describes the scene) | What's on screen, for screen readers. |
| `saveKey` | `'stage-dancer'` | Local storage key (`''` saves nothing): the best on-beat streak per routine (shown under the stage with the current streak) and the music button. |
| `class` | none | Extra class. |

A chibi pixel character drawn in code, dancing a 12-beat disco routine (the Saturday Night Fever point up
and down, hip rolls, a turn and a finish) under sweeping spotlights, a mirror ball and a light-up floor.
Buttons pause the dance and change the light colours. Lights change on the beat (under 3 a second).
Reduced motion: a still point pose with steady lights. Theme with `--dancer-accent`.

Needs [ReelPicker.astro](ReelPicker.astro) and [ArcadeButton.astro](ArcadeButton.astro) from this folder. Its controls are three arcade buttons on top of the plate (to its left on phones): 🎵 music (on by default, starting when the stage first shows), ⏸️ pause, and 💡 change the lights (not a toggle: press it as often as you like). the routines sit on its View-Master plate (drag or
swipe to turn it; each card shows the routine's signature move). Each routine has its own tempo, 8-bit loop and
difficulty: **#1 Easy, 100 BPM; #2 Medium, 112 BPM; #3 Hard, 122 BPM; #4 Expert, 132 BPM**. Harder routines need taps
closer to the beat, and a **beat guide** on the left scrolls each beat down to a hit line, with the tap window drawn
around it.

Routines: **#1 The point** (the Saturday Night Fever point, hip rolls, a turn); **#2 The line
dance** (the "Night Fever" line dance as the 1978-79 disco books describe it: back three and clap, forward three
and clap, a turn each way, snap kick, the skate, the point with merengue hips, hand roll, funky chicken, pivot);
**#3 The hustle** (side-to-side hip bumps and rope arms); **#4 Toe stand & point** (up on the toes, finger
straight up, a lean, a kick). A **fever meter** on the right fills a little every beat and more when you tap the
stage (or press Space/Enter on it) on the beat; at 100 it hits **FEVER!** and the whole floor lights up for
8 beats. **🎵** plays the routine's own original 8-bit disco loop (Web Audio, no files; not any existing song) in
time with the dance; it stops when the dance pauses or the stage is hidden.

## RepoPulse

```astro
---
import RepoPulse from './reusable/RepoPulse.astro';
import stats from '../../content/pm/github-stats.json';
---
<RepoPulse data={stats} src="/github-stats.json" />
```

| Prop | Default | |
|---|---|---|
| `data` | (required) | The file `scripts/github-stats.mjs` writes (`npm run github`): `{ fetched, tz, days, streak, medianCloseHours, medianMergeHours, repos }`. `null` shows "Stats are on their way." |
| `src` | none | Where the browser can fetch that same file. The page then doesn't carry the data (about 55 KB); it's fetched the first time the console is on screen. The address goes in `data-offline-src`, for an offline worker to save. |
| `label` | a short description | What it is, for screen readers. |
| `class` | none | Extra class. |

GitHub mission control (#334, #337): the stats as a retro space console, drawn in the page (SVG, at the width it has,
redrawn when that changes). Every repo counts the same; there's no repo picker.

- **Readouts:** amber number windows (commits, issues closed and open, pull requests merged, median time to close and to
  merge, longest streak), a needle gauge for the share co-authored with Claude, and "Mission elapsed time" counting up
  from the first commit in any repo.
- **The screen:** a green phosphor CRT with eight programs, picked with the **Display** knob (its placard lists them; a
  number or a placard line turns the knob there): commits per week, lines added (up) and deleted (down), a weekday × hour
  heatmap, languages, commits day by day, commits per year, when each repo ran, and every repo side by side (commits, with
  the Claude part first). The **Time base** knob sets how many weeks programs 1, 2 and 5 show (13, 26 or 52). The
  **Readout** switch flips the screen between the graph and a table of its numbers.
- **Fleet status:** a lamp per repo, a link to it, lit when it was pushed in the past year.

The knobs are sliders adapted from `IceFlasher` (drag, click to step, arrow keys, Home, End). Tooltips show on hover and
on keyboard focus of the screen (arrow keys step through the marks); the table side shows every number. A repo the pull
corrected by hand (`overrides` in `content/pm/github-repos.json`, #336) says "(set by hand)" in the table. Dates, weekdays
and numbers are in the page's language; repo and language names aren't translated. Colours, checked with the dataviz
palette validator against the screen (#03110a): bars `--rp-mark` (#12a854); lines deleted and commits with Claude
`--rp-mark-2` (#de6c08), always with a legend and a gap; heatmaps a five-step one-hue green ramp `--rp-1` … `--rp-5` over
`--rp-empty`. Screen text `--rp-text`, `--rp-muted`; the console `--rp-panel`, `--rp-ink`; number windows `--rp-amber`.
With prefers-reduced-motion the needle, knobs and the screen's warm-up don't move.

## PixelLoader

```astro
---
import PixelLoader from './reusable/PixelLoader.astro';
import { PIXEL_PETS } from '../lib/pixelPets';
---
<PixelLoader shapes={PIXEL_PETS.peeta.shapes} text="Please wait a sec" label="Loading" />
```

| Prop | Default | |
|---|---|---|
| `shapes` | (required) | The sprite on a 32 × 32 grid, the same shapes `PixelPet` takes. |
| `text` | (required) | What the speech bubble says. |
| `label` | `Loading` | What screen readers hear while it shows. |
| `outline` | `#111` | The sprite's outline colour, or `none`. |

A full-screen cover shown while the page loads, so nobody sees it half laid out (#337). It lifts once the page's scripts
have run and its fonts are in (at most 1.5 s for fonts, 8 s in all), and never shows without JavaScript. The sprite is
turned into pixels at build time (no image file). Put it once, first in `<body>` (Base.astro does). Theming:
`--loader-bg`, `--loader-bubble`, `--loader-ink`, `--loader-px`. The sprite bobs and the dots blink only without
prefers-reduced-motion.

## ReelPicker

A View-Master-style picker. The choices are cards around the rim of a round plate; a window shows one card
fully, plus a sliver of the card before it (above) and after it (below). Drag or swipe up and down to turn the plate
anticlockwise or clockwise; it snaps to the nearest card when you let go. A tap on a peeking card turns to it, and the
▲ ▼ buttons beside the window step one card. Short lists repeat around the plate so it always has at least 8 cards;
long ones get a bigger plate (0.18 of a card per slot), so the cards never overlap (#599).

```astro
<ReelPicker
  label="Pick a routine"
  items={[
    { label: 'The point', detail: 'Easy · 100 BPM' },
    { label: 'The hustle', detail: 'Hard · 122 BPM' },
  ]}
/>
```

| Prop | Default | |
|---|---|---|
| `items` | (required) | `{ label, detail?, icon?, lang?, keep? }` in order: the card's name and a smaller second line. `icon` is text (an emoji) shown big in the art box. `lang` is the name's language (its script and direction); `keep` keeps the name from being translated (`translate="no"`, a title). |
| `label` | (required) | The picker's name for screen readers. |
| `selected` | `0` | The card shown first. |
| `prev`, `next` | `"Previous"`, `"Next"` | The step buttons' names for screen readers. |
| `class` | none | Extra classes. |

Each card has an empty art box, `[data-reel-art][data-index="<n>"]`: put an `<img>` in it, or draw a `<canvas>`
there from your script (StageDancer draws each routine's pose). It fires `reel:change` (bubbling, `{ index, source }`)
when the plate settles on a different card, and turns when you dispatch `reel:select` with `{ index }` on it. ↑ ↓ (and
← →) on the window turn one card, Home goes back to the first; only the first copy of each card is announced. Theme
with `--reel-card` (size, 112px), `--reel-accent`, `--reel-plate`, `--reel-card-bg`, `--reel-text` and `--reel-muted`.
Reduced motion: the plate jumps instead of turning.

## PlanetLap

How far around a planet a distance goes, drawn like the game Reus (the planet cut in half, seen side on in 2D) and
animated like an airliner's in-flight map. A little cyclist rides from the start flag to the distance, then the map keeps
breathing: it zooms in close (the nearest places, the next stop), out to the region, out to the whole half planet (the
far places), and back. A panel names the next stop and how far it is; it changes with the zoom (the nearest place ahead
close in, a farther one zoomed out), and places ahead show their distance to go.

```astro
<PlanetLap distance={551} circumference={24901} unit="mi" summary="{distance} mi: {percent} of the way around the world."
  start="Fargo, ND" markers={[{ label: 'Minneapolis', distance: 214 }, { label: 'Chicago', distance: 569 }]} />
```

| Prop | Default | |
|---|---|---|
| `distance` | (required) | How far, in the same unit as `circumference`. |
| `circumference` | `40075` | The distance round (the Earth at the equator, in km). |
| `summary` | (required) | The caption and screen-reader text. Slots `{distance}`, `{percent}` (of one lap) and `{laps}` are filled in at build time, so it's translated with the page. |
| `unit` | `"km"` | The unit shown on the map. |
| `next` | `"Next stop: {place} · {distance} to go"` | The next-stop panel (kept in the page, so it's translated). |
| `start` | none | A name on the start flag ("Fargo, ND"). |
| `markers` | none | Places along the way, `{ label, distance }`: a labelled pin on the rim at that distance from the start. Labels that would overlap step up a row; on narrow screens only the last place passed and the next one keep their names. |
| `locale` | `"en-US"` | Number format. |
| `surface` | a made-up world, mostly ocean | One biome per slice, clockwise from the start: `ocean`, `plains`, `forest`, `desert`, `mountains`, `ice`. |
| `controls` | `true` | The green ▶️ Play button (an ArcadeButton, on to start with) over the zoom bar, on the right. Moving the bar stops the auto zoom and pops Play up. |
| `zoomLabel` | `"Zoom"` | The zoom bar's name for screen readers. |
| `playLabel` | `"Play"` | The Play button's name. |
| `chaserLabel` | `"Who's that?"` | The name of the button on top of the chaser (see below). |

**Slot `chaser`:** SVG for something that runs after the rider, 70 px behind on the rim: feet at (0, 0), facing right,
with two frames (`<g data-frame="1">` and `<g data-frame="2">`) that take turns while it plays. A see-through button
sits on top of it; pressing it fires `planet:chaser` (it bubbles) for your own script. The Cycling gimmick puts
Ursu Sintasus there (`src/components/UrsuSprite.astro`) and opens an EasterEggBanner (#284).

```astro
<PlanetLap … chaserLabel="Ursu Sintasus"><UrsuSprite slot="chaser" /></PlanetLap>
```

Under the surface lie fossils (dinosaurs, a mammoth, a fish, an ammonite, and a dragon, a sea serpent and a unicorn),
fixed to the world; more turn up as it zooms in, and the crust thickens close in to make room for them.

The script draws the map (without JavaScript only the caption shows) and only moves it while it's on screen. Reduced
motion: the end of the ride, still, zoomed close, with Play off. Theme with `--planet-accent`, `--planet-rider`, `--planet-sky` and
`--planet-text`.

## ArcadeButton

A big, chunky, old-school push button with one emoji on its cap and a satisfying click. It sinks the moment it's
pressed and springs back; as a toggle it stays down, ringed and lit, while it's on.

```astro
<ArcadeButton emoji="🎵" label="Music" toggle pressed />
<ArcadeButton emoji="💡" label="Change the lights" />
```

| Prop | Default | |
|---|---|---|
| `emoji` | (required) | What's on the cap (decorative). |
| `label` | (required) | The name screen readers hear, and the tooltip, since the cap has no words. |
| `toggle` | `false` | Stays down while on (`aria-pressed`). Without it, a plain button you can keep pressing. |
| `pressed` | `false` | A toggle that starts on. |
| `color` | `#39c5bb` | The cap's colour (or `--arcade-color`). |
| `sound` | `true` | Play the click (a tiny Web Audio sound, no files). |
| `class` | none | Extra classes, handy to find it from a script. |

Every press fires `arcade:press` (bubbling, `{ pressed }`). Size it with `--arcade-size` (64px); the bezel colour is
`--arcade-base`. Reduced motion: it brightens instead of sinking.

## YouTube

A privacy-friendly YouTube embed. Nothing loads from YouTube until the visitor presses play; then it plays from
youtube-nocookie.com. When it's hidden (its tab closed), it pauses on its own. It's centred in its column, with no link under it unless you pass `link` (#518).

```astro
<YouTube id="QprnoS8PatE" title="Capt. Deovandski – Flight Experience Singapore" />
<YouTube id="Ez7ppSYdJmI" title="Ridin' with Peeta" short ratio="1:1" />
<YouTube id="FBWeIY_6ShI" list="PLMhF9cfMYkTg" title="Sinoi The Fisherman OST" />
```

| Prop | Default | |
|---|---|---|
| `id` | (required) | The video id (`QprnoS8PatE` in `youtu.be/QprnoS8PatE`, `Ez7ppSYdJmI` in `youtube.com/shorts/Ez7ppSYdJmI`). |
| `title` | (required) | Shown on the play button, and the player's title. |
| `short` | `false` | A YouTube Short: 9:16, at most `--yt-short-width` wide, centred; its link goes to `/shorts/`. |
| `ratio` | `'9:16'` for a Short, else `'16:9'` | The frame's shape: `'16:9'`, `'9:16'` or `'1:1'` (square, at most `--yt-square-width`, 24rem, centred). |
| `play` | `"Play video: {title}"` | The play button's name for screen readers. |
| `note` | `"Plays from YouTube when you click"` | The small line under the title. |
| `list` | none | A playlist id: the player starts on `id` and plays the playlist from there, with its list button (#535). |
| `link` | none | A link's text under the video, to it on YouTube (#518: Deo dropped the "Watch on YouTube" link). |

Theme with `--yt-accent`, `--yt-on-accent`, `--yt-text`, `--yt-muted`, `--yt-font`, `--yt-width` (48rem) and
`--yt-short-width` (20rem).

## PlaylistShelf

YouTube playlists on a View-Master plate, with one player on top (#597, #599). Turn the plate (`ReelPicker`, the same picker
as the Concert tab's routines) to a playlist and press ▶ (under the plate, or the big one in the player) to play it. The group
buttons jump the plate to a group's first playlist and light up the group of the one in the window; the picked playlist's
"On YouTube" link sits under ▶. Privacy first, like `YouTube` (its player code is copied from there): the cards are text and
an emoji, never YouTube thumbnails, so nothing loads from YouTube until ▶ is pressed, and then it plays from
youtube-nocookie.com (`embed/videoseries`). It pauses itself when hidden. Copy `ReelPicker.astro` along with it.

```astro
<PlaylistShelf
  label="My YouTube playlists"
  groups={[{ id: 'genre', label: '🎸 By genre' }, { id: 'games', label: '🎮 Games & soundtracks' }]}
  playlists={[
    { id: 'PLqBsvsbzH-ly-t6VR1oAHKZIYGSEqwQXL', title: 'Vocaloid', group: 'genre', emoji: '🩵' },
    { id: 'PLMhF9cfMYkTg', title: 'Sinoi The Fisherman OST', group: 'games', emoji: '🎣' },
  ]}
  selected="PLMhF9cfMYkTg"
/>
```

| Prop | Default | |
|---|---|---|
| `label` | (required) | The plate's name for screen readers (the group buttons too). |
| `groups` | (required) | `[{ id, label }]` in order, one button each. With one group there are none. |
| `playlists` | (required) | `[{ id, title, group, emoji?, lang?, language? }]`, shown grouped in the groups' order. `id` is the `list=` in the playlist's link. `title` is the playlist's name as on YouTube, never translated. With `lang`, it's read in its own script and direction, with `language` (translated with the page) under it. |
| `selected` | the first playlist | The playlist in the window first, by id. |
| `play` | `"Play"` | The ▶ button's text. |
| `playing` | `"Now playing: {title}"` | The line above the player once one plays (in the hidden strings, so it's translated). |
| `hint` | `"Turn the plate, then press ▶. It plays from YouTube when you do."` | The player's line before anything plays, under the picked title. |
| `onYouTube` | `"On YouTube"` | The picked playlist's link text. |
| `prev`, `next` | `"Previous playlist"`, `"Next playlist"` | The plate's step buttons, for screen readers. |

Theme with `--shelf-accent`, `--shelf-on-accent`, `--shelf-text`, `--shelf-muted`, `--shelf-card`, `--shelf-width` (the
player's widest, 48rem) and ReelPicker's `--reel-*` (150px cards here). Keyboard: the plate is ReelPicker's listbox (↑ ↓);
the rest are real buttons and links. Reduced motion: the plate jumps instead of turning.

## MetricLab

Years of daily numbers to slice and dice. Group boxes of checkboxes on top: years, seasons, weekdays and weekends,
the nights after an "event" (such as exercise) or not, and which kinds of event count. A box always keeps one box
ticked. Under them, five views, picked with `PillSwitch`:

- **Timeline:** one small chart per metric, by day, week or month, picked in boxes by metric group. Tap or hover one and every
  chart shows the same date.
- **Event** (named by `event.view`): the day after each event against every other day, as a median dot, the middle
  half of the days as a bar, and the difference.
- **Calendar:** one square per day, one row per year, in five steps from dark to bright; event days outlined.
- **Seasons:** month by month, one line per year (older years darker).
- **Compare:** any metric against any other, one dot per day, a trend line and r.

On a touch screen, a tap shows a chart's value and sliding a finger sideways moves it, without selecting the text around it;
the value stays after the finger lifts, until the next touch or a scroll. Up and down still scrolls the page (#299).

It downloads its data only the first time it's shown, so a page can carry it in a closed tab for free.

```astro
<MetricLab
  id="bio"
  src={url('/biomarkers.json')}
  hash="#biomarkers"
  metrics={[{ key: 'rhr', label: 'Resting heart rate', unit: 'bpm', decimals: 1, group: 'Heart' }, { key: 'sleepMin', label: 'Time asleep', format: 'duration', group: 'Overnight' }]}
  event={{ view: 'After exercise', day: 'exercise day', after: 'After exercise', other: 'After a rest day', value: '{n} min of exercise', slug: 'exercise',
           kindsLabel: 'Counts as exercise', kinds: [{ key: 'exWalk', label: 'Walking' }, { key: 'exBike', label: 'Cycling' }] }}
  defaults={{ timeline: ['rhr', 'sleepMin'], calendar: 'rhr', seasons: 'rhr', x: 'rhr', y: 'sleepMin' }}
/>
```

| Prop | Default | |
|---|---|---|
| `id` | (required) | Prefix for its element ids. |
| `src` | (required) | The data's URL: `{ "dates": ["2024-01-31", …], "<key>": [number or null, …], "event": [number, …] }`, one entry per date in every array, with one array per metric and per event kind. |
| `metrics` | (required) | `[{ key, label, unit?, decimals?, format?, group? }]`. `format`: `'number'`, `'duration'` (minutes → 7h 22m) or `'clock'` (hour of the day; 25.5 is 1:30 am). `group` puts it in a box (and a section of the lists). |
| `event` | none | Words for the event: `view`, `day`, `after`, `other`, `value` (`{n}` is the day's event number), `slug` for its view's link, and `kinds` (`[{ key, label }]`, the data arrays added up for the ticked ones) with `kindsLabel` for their box. Without kinds, `event` in the data is the event. Without `event`, the event boxes, view and colours are left out. |
| `defaults` | the first metrics | What's picked first: `timeline` (a list), `calendar`, `seasons`, `x`, `y`. |
| `hash` | none | Link prefix for the views: `hash`, `hash-<slug>`, `hash-calendar`, `hash-seasons`, `hash-compare`. |

Theme with `--lab-accent` (also the checkboxes), `--lab-event`, `--lab-other`, `--lab-surface`, `--lab-line`,
`--lab-text`, `--lab-muted`, `--lab-font`, `--lab-display-font` and `--lab-ramp-1` to `--lab-ramp-5`. Charts draw at
their real size and redraw when the width changes. Words its script writes are in its hidden `.metric-lab__strings`.

## IsoFarm

```astro
---
import IsoFarm from './reusable/IsoFarm.astro';
import farm from '../../content/mentor-farm.json';
---
<IsoFarm config={farm} saveKey="balls-farm" title="The Balls farm" />
```

| Prop | Default | |
|---|---|---|
| `config` | (required) | The whole economy (below). |
| `saveKey` | `"iso-farm"` | `localStorage` key; one per farm. |
| `title` | `"Farm"` | Heading. |
| `waste` | `"shit"` | Id of the bad harvest that doubles as fertilizer. |
| `class` | none | Extra class. |

`config`: `plots` (number of plots), `energy` `{ max, perSecond }`, `fertilizer` `{ shift, max }` (each
waste put on a growing crop moves `shift` of the odds from bad outcomes to good ones, up to `max` per
crop), `trades` `[{ give, count, get }]` (the market, and how the score values each currency), and
`seeds` `[{ id, ball, crop, colors: { main, accent, leaf }, cost, energy, seconds, outcomes: [{ weight,
give, bad? }] }]`. The crop drawings are built in for the ids `pearl`, `amethyst`, `aquamarine` and
`sapphire` (a radish, grapes, a melon and a rose); other ids get the rose. Crops keep growing while the
page is closed; the outcome is rolled the moment a crop is ripe, and a bad one shows as a wilted plant.
Theme with `--farm-accent`, `--farm-soil`, `--farm-grass` and `--farm-text`.

## ThemeGallery

```astro
---
import ThemeGallery from './reusable/ThemeGallery.astro';
---
<ThemeGallery themes={[{ id: 'all', label: 'All', photos: all }, { id: 'fog', label: 'Fog and smoke', photos: fog, cover: fog[2] }]} name="photographer" />
```

| Prop | Default | |
|---|---|---|
| `themes` | (required) | `[{ id, label, photos, cover? }]` in order; the first shows first. `photos` are PhotoGrid photos; `cover` is one of them (default the first). |
| `name` | (required) | The photo viewer's gallery name; each theme's grid is `<name>-<id>`, so ‹ › stay inside the theme. |
| `label` | `"Pick a theme"` | The picker's name for screen readers. |
| `caption` | `"text"` | PhotoGrid's caption: `"text"`, `"date"` or `"none"`. |
| `count` | `"{n} photos"` | The line under each card's name. |
| `empty` | none | Shown in a theme with no photos. |
| `param` | none | Remember the picked theme in the address (#452): `param="theme"` makes Fog and smoke `?theme=fog-and-smoke` (its id), so reloading, Back or a shared link opens that theme. The first theme drops the query. `history.replaceState`, so no extra Back steps. |
| `class` | none | Extra class. |

A souvenir-viewer take on a gallery (#316): a flat `ReelPicker` row (`orientation="horizontal"`) of theme cards, each with its
cover photo, name and photo count. Flip it left or right (drag, swipe, the arrows, the arrow keys) and the grid below swaps to
that theme's photos, with a short fade (none with reduced motion). The switch is announced ("Fog and smoke: 6 photos").
Copy `ReelPicker.astro` and `PhotoGrid.astro` along with it. On the site, `loadThemes()` in `src/lib/gallery.ts` turns a folder
of theme folders into its `themes`.

## PerfectEgg

```astro
---
import PerfectEgg from './reusable/PerfectEgg.astro';
---
<PerfectEgg />
<PerfectEgg saveKey="" />
```

| Prop | Default | |
|---|---|---|
| `saveKey` | `'perfect-egg'` | Local storage key for the best rating per egg and the sound setting. `''` saves nothing. |
| `label` | a short description | What it is, for screen readers. |
| `class` | none | Extra class. |

A tapping mini-game in the spirit of Rayman Raving Rabbids (loud, silly, one tap to try again), with cooking ideas from
Metal Gear Solid 4 (Sunny's eggs, the pan seen from above) and Like a Dragon: Ishin (heat, pouring and grilling). Pick an
egg: Sunny side up (Easy), Scrambled or Soft-boiled (Medium), Omelette (Hard). Each has 4 steps, and each step is one of
six mechanics:

| Mechanic | What you do | Used for |
|---|---|---|
| Beat | Tap as cues cross the line (left and right for whisking, one button for timer ticks) | Whisk, six and a half minutes, catching the flip |
| Heat | Mash to push the flame into the green band, then keep it there; taps on the beat push harder | Stir on the heat, boil the water |
| Hold | Hold to fill the gauge, let go in the zone | Butter the pan, lower the egg |
| Cue | Small sizzles are a trap; tap when the big one shows | Fry, swirl and set |
| Swing | Stop a swinging needle in the sweet spot | Crack, plate, the flip |
| Count | Tap exactly N times before the clock runs out | Ice bath and peel |

Between steps the tap buttons go away and a big green **Go!** shows on the pan, with the next step's instructions
under Deo. It wakes after a moment, so taps still landing from the last step can't press it, and the next step starts
when you press it (Space or Enter work too; it takes the focus).

Every tap is Perfect, Good or Miss. Misses (and running the heat too high) fill one Chaos meter for the whole run, and
Perfects take a little off. If it fills on a heat step, black smoke and a smoke alarm end the run; on any other step, a
kaboom with yolk on the screen. A finished egg gets 0 to 3 stars, the average of its steps; 3 stars says "You cooked
them right." Pixel Deo (from `pixel-deo/sprite.ts`) stands beside the pan: hands on hips, a thumbs up on a Perfect, a
shrug on a miss, soot all over after a blow-up.

Controls: the big button (Space or Enter, or a tap; hold it for Hold), and for whisking a left and a right button (F
and J, or the arrow keys). It plays upright on phones, with the buttons at the bottom. Sound is Web Audio (no files) and
has an on/off button. Saved in local storage under `saveKey`: `{ best: { <egg>: rating }, sound }`, nothing else, never
sent. Accessible: real buttons; each step's instructions, its stars and the ending are announced. Reduced motion: no
screen shake. Words the script writes are in a hidden `.perfect-egg__strings` block, so they're translated with the
page. Theming: `--perfect-egg-accent`, `--perfect-egg-bg`.

## PhotoShoot

```astro
---
import PhotoShoot from './reusable/PhotoShoot.astro';
---
<PhotoShoot />
<PhotoShoot stamp="deovandski.com" />
```

| Prop | Default | |
|---|---|---|
| `stamp` | `''` | Text written in the corner of saved photos, before the settings (none when empty). |
| `label` | a short description | What it is, for screen readers. |
| `roll` | `24` | Shots on a roll. |
| `class` | none | Extra class. |

A photo shoot seen through a camera. The viewfinder (left, or on top when narrow) shows chibi pixel Deo standing still
in the pose you pick: Dab, T-pose, Roll Safe, Shrug, Gigachad, Success Kid, Distracted Boyfriend, Hide the Pain Harold or
Jojo pose. The backgrounds: Studio, Beach, Neon city, Concert fog (the crowd in front), Snowy woods, Chicago lakefront,
FITM 2025 stage, Hue throne room (from the King of Hues photo) and The squad (the same hall, six friends in blue áo dài
and feathered hats behind him). Over the frame: a rule-of-thirds grid, focus brackets, the settings, shots left, the pose
and an exposure meter (−2 to +2, red when far off).

The camera body: ISO (100 to 6400; brighter and grainier), Shutter (1/1000 to 1/2; slower is brighter, and below 1/60 your
hands shake into a double image) and Aperture (f/1.4 to f/16; wider is brighter and blurs the background, the friends a
little less and the crowd in front a little more). Tabs for Lens (Fisheye, 16, 35, 50, 85 and 200mm), White balance
(Auto, Daylight, Cloudy, Shade, Tungsten, Fluorescent), Filter (None, B&W, Retro, Vivid, Neon, Fog), Background and Pose.
Arrows aim the camera (the middle button aims back at Deo; a new lens starts aimed at him), and the shutter flashes and
clicks (Web Audio). On a short screen (a phone turned sideways) the arrows and shutter move into a column of their own.

Photos are 240 × 160 pixels, saved at 1200 × 800 with the stamp line (`stamp · ISO · shutter · f-stop · lens`) in the
corner. They go onto the roll under the viewfinder: press one to save it as a PNG. Under the camera body sits the film
door latch, like the one on an old film camera's back: drag its knurled knob all the way along the groove (or use the
arrow keys and End on it; it's a slider) and the door "opens": a clunk and the rewind motor (Web Audio), the whole roll
downloads as `deo-photo-roll-<date>.zip` (a plain .zip written in the page, no library), a fresh roll loads and the knob
springs back. Let go early and it springs back without opening; a tap just shows how. At 24 the shutter waits for a
fresh roll. On a short screen the latch sits beside the roll, under the viewfinder. Nothing is saved in the browser or
sent anywhere.

The character comes from `pixel-deo/sprite.ts` (one source, also used by StageDancer); the friends and backgrounds are
drawn in the component. Keyboard: the viewfinder takes focus, the arrow keys aim and Space or Enter shoots; the tabs move
with the arrow keys. Reduced motion skips the white flash. Words the script writes are in a hidden
`.photo-shoot__strings` block, so they're translated with the page. Theming: `--photo-shoot-accent`,
`--photo-shoot-view-max` (the viewfinder's tallest height; the ▶ Play box sets it to fit a phone held sideways).

## DayGallery

```astro
---
import DayGallery from './reusable/DayGallery.astro';
---
<DayGallery photos={photos} name="cooking" empty="Photos are on their way." />
```

| Prop | Default | |
|---|---|---|
| `photos` | (required) | `{ src, alt, date }`, `date` as `YYYY-MM-DD`; photos without one are left out. Inside a day they keep the order given. |
| `name` | (required) | Prefix for the photo viewer's galleries: each day is `<name>-<date>`, so ‹ › step through that day. |
| `order` | `"oldest"` | `"newest"` puts the latest day first. |
| `empty` | none | Shown when there are no photos. |
| `one` / `many` | `"1 photo"` / `"{n} photos"` | The count on each banner. |
| `class` | none | Extra class. |

Each day is a `<section>` named by its banner, an `<h3>` with the weekday, the date (`translate="no"`) and the count as
separate elements, so translated pages translate the seven weekdays and the counts once, not every date. The photos below
are a `PhotoGrid` (imported from this folder) with text captions. Theme it with `--day-gallery-accent`,
`--day-gallery-banner-bg`, `--day-gallery-ink` and PhotoGrid's own properties.

## SegmentMeter

```astro
---
import SegmentMeter from './reusable/SegmentMeter.astro';
---
<SegmentMeter value={7} label="Japanese: 7 of 10" />
<SegmentMeter mode="marker" segments={13} value={6} label="Line strain"
  colors={['#f43f5e', '#f43f5e', '#facc15', '#facc15', '#4ade80', '#4ade80', '#4ade80', '#4ade80', '#4ade80', '#facc15', '#facc15', '#f43f5e', '#f43f5e']} />
```

| Prop | Default | |
|---|---|---|
| `label` | (required) | What screen readers hear. |
| `segments` | `10` | How many segments. |
| `value` | `0` | How many are lit (fill), or which one is lit, from 0 at the bottom (marker). |
| `mode` | `"fill"` | `"fill"` lights from the bottom up; `"marker"` shows the whole scale dim and lights one segment (its neighbours a little). |
| `colors` | none | One colour per segment, bottom to top. Without it every segment uses `--meter-color`, else `--c`, else teal. |
| `animate` | `true` | Fill mode: the lit segments light up one by one when it first shows. Stagger several meters with `--i`. |
| `class` | none | Extra class. |

The Multilingual tab's language levels, made reusable (#314). Set `data-value` on the meter to move it live
(`meter.dataset.value = '9'`); it relights and updates `aria-valuenow`. `role="meter"`. Theme with `--meter-color`,
`--meter-off`, `--meter-width`, `--meter-seg` (segment height) and `--meter-gap`. Reduced motion: no light-up animation.

## IceFlasher

```astro
---
import IceFlasher from './reusable/IceFlasher.astro';
---
<IceFlasher />
<IceFlasher depth={32} />
```

| Prop | Default | |
|---|---|---|
| `depth` | `28` | How deep the hole is, in feet (where the bottom shows). |
| `saveKey` | `'ice-flasher'` | Local storage key (`''` saves nothing): fish caught in all, the biggest (shown in the bar), and the Sound and Reverse scroll buttons. |
| `class` | none | Extra class. |

Ice fishing with a flasher, based on the Vexilar FL-18. The dial is the flasher's LED wheel: 0 at 12 o'clock, depth
clockwise, red for strong returns, orange for medium, green for weak. The jig is the thin mark, the bottom the wide red
band; fish come in green from the edge of the cone and turn red under the hole. Beside it, a first-person view: the hole
in the ice, your mittens on the rod (it dips as you jig, glows on a bite, bends while you fight) and an original
farmhouse-ale can on the ice. The knobs work like the FL-18's: Range
(Off, x1 to x10 of 20 ft; it also switches it on), Mode (Normal in the middle; Low Power to the left, then Auto Zoom and Bottom Lock in Low
Power; Auto Zoom and Bottom Lock to the right; the zoom modes split the dial with the bottom 6 ft zoomed on the left) and Gain (0 to 10; pressing it steps through the 10 interference-rejection
settings, for when a "buddy's flasher" switches on now and then and draws dashes on the dial; like other weak returns,
they fade as the Gain goes down). Drag, scroll over or click a knob, or use the
arrow keys and Enter.

While a fish is on, a Line gauge (a `SegmentMeter`, imported from this folder) sits on the top left of the view: keep it in
the green. Low is slack line, and the fish can shake the hook; high snaps the line.

Play: the mouse wheel (or a swipe or drag on the flasher or the rod; Up and Down keys) moves the jig. Jig to call a fish
in, twitch or lift slowly while it's on the jig, and when the rod tip flashes (`navigator.vibrate` buzzes phones), flick
up hard: a big, fast scroll or swipe up (or Space). Then reel up, and ease off when it runs, or the line snaps. Six lake
fish of the north with their own depths, sizes and fight; catches are listed for the visit (nothing is saved). Sound is
made with the Web Audio API (motor whir, ping ticks, the drag's buzz, a splash) and starts with the flasher; one mute
button. Pauses and goes quiet off screen. Reduced motion: no flicker or rod shake, and the rod tip glows instead of
blinking. Theme with `--if-case`, `--if-accent` and `--if-text`. Words the script writes live
in `.ice-flasher__strings`.

## DinoAmbush

```astro
---
import DinoAmbush from './reusable/DinoAmbush.astro';
---
<DinoAmbush />
<DinoAmbush pool={40} win="Got it!" lose="Out of mana!" />
```

| Prop | Default | |
|---|---|---|
| `pool` | `30` | Total mana a round can earn (one per second). |
| `maxMana` | `10` | Mana that can be held at once. |
| `win` | `"Winner Winner Chicken Dinner"` | Title when the dino goes down. |
| `lose` | `"You fucking loser!"` | Title when the mana runs out. |
| `saveKey` | `'dino-ambush'` | Local storage key for rounds won and lost (`''` saves nothing), shown under the result. |
| `class` | none | Extra class. |

The endless-runner dino, reversed: the dino runs and dodges on its own (jumps ground obstacles, ducks
high birds, can't jump again mid-air, fumbles now and then); you throw a cactus (2 mana), bird (3), rock
(2, fast) or another dino charging from behind (5). It often clears two close obstacles with one big
jump, so combos need timing. Once the round's mana is all earned, what's left leaks away. Keys 1 to 4. Win: a sad pixel dino. Lose: the dino
flips you off. Pauses off screen. Theme with `--dino-color` (the dino, green by default), `--dino-accent`,
`--dino-ink` and `--dino-bg`.

## PixelPet

```astro
---
import PixelPet from './reusable/PixelPet.astro';
---
<PixelPet name="Bidu" saveKey="bidu" color="#2f6fd6" shapes={[
  { t: 'ellipse', cx: 16, cy: 22, rx: 9, ry: 7, c: '#c8925a' },
  { t: 'rect', x: 15, y: 15, w: 2, h: 1, c: '#222' },
  { t: 'poly', pts: [[9, 10], [11, 5], [14, 9]], c: '#333' },
  { t: 'px', pts: [[13, 12], [19, 12]], c: '#111' },
]} />
```

| Prop | Default | |
|---|---|---|
| `name` | (required) | The pet's name, used in the text. |
| `shapes` | (required) | The drawing on a 32×32 grid: `ellipse` `{ cx, cy, rx, ry }`, `rect` `{ x, y, w, h }`, `poly` `{ pts }`, `px` `{ pts }`, each with a colour `c`. Later shapes paint over earlier ones; a black outline is added. |
| `color` | `"#2f6fd6"` | The device's shell colour. |
| `saveKey` | the name | Key to save progress under (one per pet). |
| `outline` | `"#111"` | Outline colour, or `"none"`. |
| `class` | none | Extra class. |

An egg-shaped handheld with an LCD-style screen and four buttons: Feed, Pet, Play, Clean. Hunger and
happiness (4 hearts each) drop over real time, even while the page is closed (a heart every 4 and 5
minutes), and poop appears every 3 minutes (up to 3; it makes the pet sad faster). A neglected pet looks
sad but never dies. Saved in `localStorage` under `pixel-pet:<saveKey>`. Theme the screen with `--pet-lcd`.

## KitKot

```astro
---
import KitKot from './reusable/KitKot.astro';
---
<KitKot name="Deovandski Skibinski Junior" handle="deovandski" />
```

| Prop | Default | |
|---|---|---|
| `name`, `handle` | (required) | The profile on the phone. |
| `bio` | `"Posting into the void"` | Line under the name. |
| `start` | `{ following: 39, followers: 39, likes: 39, views: 3900 }` | Numbers at the start. |
| `energyMax` | `10` | Energy bars (1 per post, 1 back per second). |
| `hood` | none | The id of a `KitKotHood` elsewhere on the page. When it's there, the game lights up the tricks in it and drops its own "Under the hood" list; when it isn't (the Playground), its own list stays. |
| `class` | none | Extra class. |

A parody social app ("KitKot") on a phone: four post buttons roll for views, likes and followers on a
variable schedule, with near misses (about 30% of the losses), a secretly "hot" post type that changes,
audience fatigue that turns into losing followers, streaks that warn before they die, likes that drip in,
a fake "Trending" badge and a moving follower goal. "Under the hood" explains each trick as it fires,
with sources. "Log off and touch grass" shows how long you spent and resets. Nothing is saved. Theme with
`--kk-accent`, `--kk-accent-2` and `--kk-bg`.


## KitKotHood

```astro
---
import KitKotHood from './reusable/KitKotHood.astro';
---
<KitKotHood id="kitkot-hood" />
<KitKot name="…" handle="…" hood="kitkot-hood" />
```

| Prop | Default | |
|---|---|---|
| `id` | (required) | The id KitKot's `hood` prop points at. |
| `title` | `"Under the hood: how it hooks you"` | The heading above the list. |
| `level` | `4` | That heading's level for screen readers (2 to 6). |

KitKot's trick list, one source with KitKot (`kitkot/tricks.ts`), for a place away from the game, like a tab's Links box
(the Influencer tab's, #328). Each line: the trick in bold, what it does, and its source. While KitKot is played, the trick
that fires lights up here (`--kk-accent`). Laid out and themed like SourceList (`--sources-title`, `--sources-text`,
`--sources-name`, `--sources-line`), so it sits well under a reading list. Reduced motion: no fade on the highlight.
## FireMeter

```astro
---
import FireMeter from './reusable/FireMeter.astro';
---
<FireMeter label="Ecchi-meter" stages={[
  { name: 'Warm', phrases: ['Kyaa~! (⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)'] },
  { name: 'Hot', phrases: ['Ara ara~ (◕‿◕✿)'], bonk: 'BONK! Go to horny jail.' },
]} />
```

| Prop | Default | |
|---|---|---|
| `stages` | (required) | Levels from coldest to hottest: `{ name, phrases[], bonk? }`. The last stage's `bonk` shows when the meter maxes out, then the fire resets. |
| `label` | `"Heat"` | Name of the meter. |
| `button` | `"Pump the bellows"` | Text on the bellows button. |
| `pump` | `7` | Heat added per pump (0–100). |
| `cooling` | `5` | Heat lost per second. |
| `class` | none | Extra class. |

A fireplace, a pair of bellows and a thermometer-style meter. Each pump grows the fire and shows a random
phrase from the current level; the fire cools when left alone. Theme with `--fire-accent`, `--fire-hot`,
`--fire-text` and `--fire-bg`.

## WhackAMole

```astro
---
import WhackAMole from './reusable/WhackAMole.astro';
import sprite from '../../assets/whack-a-miku/whack-a-miku.png';
---
<WhackAMole sprite={sprite} name="Miku" title="Whack-a-Miku" bonusDays={['03-09', '08-31']} />
```

| Prop | Default | |
|---|---|---|
| `sprite` | (required) | The character, as an imported image. Pixel art is drawn crisp. |
| `name` | `"mole"` | What to call it in the text ("You whacked 12 Mikus"). |
| `title` | `"Whack-a-mole"` | Heading of the card. |
| `seconds` | `30` | Length of a round. |
| `bonusDays` | `[]` | Dates (`"MM-DD"`) when every whack counts double. |
| `spriteAlt` | `"<name> popped up"` | Text for screen readers when it pops up. |
| `saveKey` | `'whack-a-mole'` | Local storage key for the best score (`''` saves nothing). The score line shows the best, and a round that beats it says "New best!". |
| `class` | none | Extra class. |

Press Start: the character pops up in the corners of the screen, staying about 1.4 s at first and 0.6 s by
the end, more and more often. Click, tap, or keys 1 to 4 (top left, top right, bottom left, bottom right).
Leaving the tab ends the round. Theme with `--wam-accent`, `--wam-pop`, `--wam-size`, `--wam-bg` and
`--wam-text`. Reduced motion: no sliding or squashing, and pop-ups stay longer.

## DrawingPad

```astro
---
import DrawingPad from './reusable/DrawingPad.astro';
---
<DrawingPad />
<DrawingPad surface="paper" tones={[]} inks={['#222', '#c00']} label="Sketch pad" />
```

| Prop | Default | |
|---|---|---|
| `surface` | `"skin"` | `"skin"` (a forearm-shaped practice skin) or `"paper"` (a rounded sheet). |
| `tones` | five skin tones | Surface colours to pick from; the first is used at the start. `[]` hides the picker. |
| `inks` | black, red, blue, green, purple | Ink colours. |
| `needles` | fine line, bold line, shading | `{ name, size, alpha }`: line width in px and how see-through the ink is. |
| `label` | (describes the pad) | What the pad is, for screen readers. |
| `fileName` | `"tattoo-practice.png"` | Name of the downloaded PNG. |
| `class` | none | Extra class. |

Ink stays inside the surface, strokes are smoothed, and pen pressure widens the line. Tools: laser removal
(eraser), fresh skin (clear) and download. Nothing is saved or sent anywhere. Theme with `--pad-accent`,
`--pad-bg` and `--pad-text`.

## DrumKit

```astro
---
import DrumKit from './reusable/DrumKit.astro';
---
<DrumKit />
<DrumKit label="Practice kit" keys={false} />
```

| Prop | Default | |
|---|---|---|
| `label` | `"Drum kit"` | Name of the kit, for screen readers. |
| `keys` | `true` | Show each piece's keyboard key on it. |
| `class` | none | Extra class. |

A kit seen from above: crash, ride, hi-hat (closed and open), two toms, snare, floor tom and kick. Hits
fire on pointer down, so several fingers play at once. Sounds are synthesized with the Web Audio API
(no sample files). Keys: A hi-hat, Q open hi-hat, S snare, D/F toms, G floor tom, X kick, W crash, E ride;
they only play while the kit is visible. Theme with `--drum-shell`, `--drum-head`, `--drum-metal`,
`--drum-bg` and `--drum-text`.

## LedMatrix

```astro
---
import LedMatrix from './reusable/LedMatrix.astro';
---
<LedMatrix />
<LedMatrix rows={12} text="Hi" shortText="Hi" figure={false} />
<LedMatrix pattern={['.#.', '###', '.#.']} />
```

Ported from the [Framework 16 LED Matrix Manager](https://github.com/Deovandski/Deo-s-Framework16-LED-Matrix-Manager)
website's drawing demo (`site/index.html`, MIT).

| Prop | Default | |
|---|---|---|
| `rows` | `20` | Number of rows. |
| `pitch` | `14` | Target LED spacing in px (10 on phones); the columns fit the width. |
| `text` | `"Huehuehue"` | Word drawn next to the figure. |
| `shortText` | `"Hue"` | Word used when `text` doesn't fit. |
| `figure` | `true` | Draw the stick figure. |
| `textColor` | `"#00e5ff"` (cyan) | The word's colour; the figure uses `--led-on`. |
| `pattern` | none | Rows of `#` (on) and `.` (off) to start with instead. |
| `label` | (describes the controls) | What the matrix is, for screen readers. |
| `cols` | fit the width | A fixed number of columns; the LEDs shrink to fit (never past `pitch`). |
| `palette` | none | Colours for letters in `pattern`: `{ G: '#3ddc84', R: '#ff3b3b' }` (`#` is `--led-on`). |
| `readonly` | `false` | A display: no banner, no drawing, `role="img"` named by `label`. |
| `animate` | `false` | With `readonly`: the LEDs light up one by one, left to right and top down, the first time it's on screen (all at once with reduced motion). |
| `stagger` | `18` | Milliseconds between LEDs when animating. |
| `colors` | white, red, orange, yellow, green, teal, blue, purple, pink | The swatches, `{ name, value }`; `value: ''` is `--led-on`. |
| `class` | none | Extra class. |

**The banner** (#516) sits flush on top of the grid and holds every option, with nothing under the panel: the colour
swatches and an "any colour" picker (the browser's own), the **Eraser** (a toggle), then **Reset** (every LED off; the
figure and word are only the template on a fresh load, #516) and **Download**. Picking a colour turns the Eraser off. On phones the colours take a row
of their own. Click or tap lights an LED in the picked colour (one already that colour turns off), press-and-drag paints,
and the Eraser, right-click or Ctrl-click clear; arrow keys move a cursor and Space toggles. Theme with `--led-on`,
`--led-off`, `--led-glow`, `--led-bg`, `--led-bar` and `--led-accent`. Its styles are inline (`<style is:inline>`), so
they don't count against the site's shared CSS budget.


**Download** (#332) saves the painting as `led-painting-YYYY-MM-DD.png`: drawn in the page on a canvas at 3× from the LEDs
themselves, each in its own colour (and `--led-off`, `--led-bg`) and a soft glow on the lit ones. Nothing is uploaded or
saved in the browser, and the result is announced ("Saved led-painting-….png").
## DiceTray

```astro
---
import DiceTray from './reusable/DiceTray.astro';
---
<DiceTray />
<DiceTray dice={[6, 6, 20]} label="Attack" rollAll={false} />
```

| Prop | Default | |
|---|---|---|
| `dice` | `[4, 6, 8, 10, 12, 20]` | Sides of each die, in order. |
| `label` | `"Dice"` | Name of the group, for screen readers. |
| `rollAll` | `true` | Show a "Roll all" button and the total. |
| `class` | none | Extra class, e.g. to theme it. |

Each die tumbles in its own sunken pit and lands on a result; a natural max or 1 on a d20 gets a pop.
Theme with `--dice-face` (default Miku teal `#39c5bb`), `--dice-edge`, `--dice-ink`, `--dice-crit`
(Miku pink `#e12885`), `--dice-pit` and `--dice-text`. Reduced motion skips the tumble.

## CriticAppraisal

```astro
---
import CriticAppraisal from './reusable/CriticAppraisal.astro';
import { Content as Good } from '../content/critique.md';
import { Content as Bad } from '../content/critique-bad.md';
---
<CriticAppraisal mood="good" id="gallery-critique" summary="Overly fancy"><Good /></CriticAppraisal>
<CriticAppraisal mood="bad" id="gallery-critique-bad" summary="Zero chill"><Bad /></CriticAppraisal>
```

| Prop | Default | |
|---|---|---|
| `mood` | (required) | `'good'` or `'bad'`: the look and the default title. |
| `critic` | `"Claude"` | Who wrote it, for the default title: "The critic's appraisal (By Good Mood Claude)" / "(By Bad Mood Claude)". |
| `title` | none | Replaces the whole default title. |
| `signature` | `"Good Mood <critic>"` | Good mood only: the name signed under the letter. `''` leaves it unsigned. |
| `summary` | `""` | Text on the right of the header while collapsed. |
| `id` | none | Anchor: `#id` opens it and scrolls to it. |
| `open` | `false` | Start expanded. |

The slot is the appraisal (paragraphs, with `<em>` for the titles of works: plain in the good mood, yellow highlighter in
the bad one). Theme the good letter with `--critic-good-font` (body, default Georgia italic), `--critic-good-gold`
(header, rules, flourishes, drop cap), `--critic-good-paper`, `--critic-good-ink`, `--critic-good-mint` (leaves),
`--critic-good-seal` (wax seal) and `--critic-good-sky-top` / `--critic-good-sky-bottom`; the bad one with
`--critic-bad-ink`, `--critic-bad-shout` (red), `--critic-bad-paper` (black) and `--critic-bad-tape` (yellow); both with
`--critic-muted` and `--critic-measure` (default `70ch`). Reduced motion turns off the drifting clouds and the sheen on
the good letter and the bad critic's shake. Copy `FastTab.astro` and these files from `fonts/` (licences beside them)
along with it: `Anton-Regular-*.woff2`, `GreatVibes-Regular-*.woff2` and `CormorantGaramond-SemiBold-*.woff2`.

## Helpline

```astro
---
import Helpline from './reusable/Helpline.astro';
---
<Helpline />
```

| Prop | Default | |
|---|---|---|
| `class` | | Extra class. |

The default slot replaces the words; without it every card says the same. Theming: `--helpline-accent`,
`--helpline-line`, `--helpline-bg`. No script.

## NoteDialog

```astro
---
import NoteDialog from './reusable/NoteDialog.astro';
---
<p>Stories to tell over a <button type="button" class="note-open" popovertarget="drink">drink</button>.</p>
<NoteDialog id="drink" label="My drink of choice"><p>These days it's coffee, chimarrão or tea.</p></NoteDialog>
```

| Prop | Default | |
|---|---|---|
| `id` | (required) | The id the button names in `popovertarget`. Several buttons can open the same note. |
| `label` | (required) | What screen readers call the dialog. It isn't shown. |
| `close` | `Close` | The words of the × button, for screen readers. |

The default slot is the note. The button is plain HTML with the class `note-open`, so it also goes in the middle of a
Markdown sentence. The browser's popover opens it, and closes it with the ×, Esc or a press outside. Theming:
`--note-accent`, `--note-bg`, `--note-ink`, `--note-shade`. No script.

## AlertLink

```astro
---
import AlertLink from './reusable/AlertLink.astro';
---
<AlertLink href="https://example.com/play/">Go play my game! It's in active development!</AlertLink>
```

| Prop | Default | |
|---|---|---|
| `href` | required | Where it goes. |
| `icon` | `"⚠️"` | Shown first, hidden from screen readers. |
| `class` | | Extra class. |

The default slot is the message. An ordinary link (keyboard and no-JavaScript friendly, focus ring around the whole
strip). Theming: `--alert-link-tape`, `--alert-link-ink`, `--alert-link-bg`, `--alert-link-text`. Only a hover lift,
and none with reduced motion.

## BannerGallery

```astro
---
import BannerGallery from './reusable/BannerGallery.astro';
const groups = [{ id: 'catan', title: 'Catan', photos: [{ src: catanJpg, alt: 'Catan', date: '2024-03-02' }] }];
---
<BannerGallery groups={groups} name="games" caption="date" empty="Photos are on their way." />
```

| Prop | Default | |
|---|---|---|
| `groups` | (required) | `{ id, title, detail?, datetime?, text?, photos }`, in the order given; empty groups are left out. `text` is plain paragraphs shown under the banner, above the photos. `detail` is a monospace extra after the title (translate="no"); with `datetime` it's a `<time>`. |
| `name` | (required) | Prefix for the photo viewer's galleries: each group is `<name>-<id>`. |
| `caption` | `"text"` | PhotoGrid's caption: `"text"`, `"date"` or `"none"`. |
| `empty` | none | Shown when no group has photos. |
| `one` / `many` | `"1 photo"` / `"{n} photos"` | The count on each banner. |
| `translateTitles` | `true` | `false` marks titles translate="no" (game and product names). |
| `asideInBanner` | `false` | Puts each group's children inside its banner, at the far end, once the group is 44rem wide (a container query); narrower, they sit under the banner. Board Games and Card Games use it for the WinLossMeters (#487). The room it keeps is `--banner-gallery-aside-width` (17rem). |
| `class` | none | Extra class. |
| children | none | A function of each group; what it returns shows under that group's banner, above its photos: `{(g) => <WinLossMeter value={g.record} />}`. |

Theme with `--banner-gallery-accent` (default `#39c5bb`), `--banner-gallery-banner-bg`, `--banner-gallery-ink` and `--banner-gallery-measure` (the text's width, default `70ch`), plus
PhotoGrid's own. Copy `PhotoGrid.astro` along with it.

## SurvivalBanner

```astro
---
import SurvivalBanner from './reusable/SurvivalBanner.astro';
---
<SurvivalBanner href="/survival/" title="📴 Survival guide" text="Shelter, water, fire, food, getting found." />
```

| Prop | Default | |
|---|---|---|
| `href` | (required) | Where the card goes. |
| `title` | (required) | The bold first line. |
| `text` | none | A line or two under it. |
| `cta` | `"Open the guide →"` | The call to action at the end. |
| `scene` | `"fire"` | A SurvivalScene id; `''` shows no picture. |
| `sceneLabel` | a campfire description | What the scene shows, for screen readers. |
| `class` | none | Extra class. |

Theme with `--survival-banner-accent` (default `#2ec4b6`). Copy `SurvivalScene.astro` and `pixel-deo/` along with it.

## WinLossMeter

```astro
---
import WinLossMeter from './reusable/WinLossMeter.astro';
---
<WinLossMeter value={0.75} />   <!-- ¾ of the way from the middle into Loss -->
<WinLossMeter value="off" />
```

| Prop | Default | |
|---|---|---|
| `value` | (required) | -1 (all wins) through 0 (even, the middle) to 1 (all losses), or `"off"`. Clamped. |
| `win` / `loss` | `"Win"` / `"Loss"` | The end words. |
| `label` | `"Win–loss record"` | What it is, for screen readers. |
| `words` | English | The spoken readings: `allWins`, `mostlyWins`, `moreWins`, `even`, `moreLosses`, `mostlyLosses`, `allLosses`, `off`. |
| `class` | none | Extra class. |

Theme with `--wlm-win` (default `#39c5bb`), `--wlm-mid` (`#e9e7f2`), `--wlm-loss` (`#e12885`), `--wlm-height` (the
tube, `18px`), `--wlm-width` (`26rem`) and `--wlm-ink` (the end words). The glow breathes slowly; reduced motion stops it.

## FastTab

```astro
---
import FastTab from './reusable/FastTab.astro';
---
<button type="button" data-fasttabs="open">Expand all</button>
<button type="button" data-fasttabs="close">Collapse all</button>
<FastTab title="Paper plane" summary="Aviation tab" id="paper-plane">
  <PaperPlane />
</FastTab>
```

| Prop | Default | |
|---|---|---|
| `title` | (required) | Header text, in bold. For a header with a link in it, also pass the same words in the `title` slot with the link (`<Fragment slot="title">Paper plane (<a href="…">Aviation</a>)</Fragment>`); clicking the link follows it, anywhere else opens or closes the FastTab. |
| `summary` | `""` | Text on the right of the header while collapsed (F&O "summary fields"). Scripts can update it through `[data-fasttab-summary]`. |
| `open` | `false` | Start expanded. |
| `id` | none | Anchor: `/page/#id` opens this FastTab and scrolls to it. |
| `keepSummary` | `false` | Keep the summary showing while open too (F&O hides it). |
| other attributes | | `data-*`, `aria-*` and the like go on the `<details>` element. |
| `class` | none | Extra class. |

A button with `data-fasttabs="open"` or `"close"` opens or closes every FastTab in its container. Closed
content is `display: none`, so games and canvases inside pause while their FastTab is closed. Theme with
`--fasttab-accent`, `--fasttab-line`, `--fasttab-muted` and `--fasttab-hover`. Reduced motion: the chevron
flips without animating.

## PhotoViewer

```astro
---
import PhotoViewer from './reusable/PhotoViewer.astro';
---
<!-- once, at the end of the layout's <body> -->
<PhotoViewer />
```

| Prop | Default | |
|---|---|---|
| `label` | `"Photo"` | The dialog's name for screen readers. |

What opens in it, with no extra markup:
- **gallery buttons** (`data-gallery`, `data-full`, `data-alt`, `data-date`: what PhotoGrid makes); ‹ › step through the same gallery;
- **any `<img>` with alt text**; ‹ › step through the other visible pictures on the page, or in the nearest `[data-zoom-group]`;
- **links straight to an image file**.

It skips decorative pictures (`alt=""`), pictures inside links or buttons, the header and nav, maps,
games, pictures under 64px, and anything in `[data-no-zoom]`. `data-zoom` forces a picture on.

The caption is the alt text, then the date: `data-date="YYYY-MM-DD"` or `data-date-label`, else a
`YYYY-MM-DD` at the start of the file name. The picture shown is `data-full`, else the largest srcset
size. Theme with `--photo-viewer-accent`, `--photo-viewer-bg`, `--photo-viewer-text`,
`--photo-viewer-muted` and `--photo-viewer-backdrop`. Keyboard: Tab to a picture, then Enter or Space;
← → move between pictures; Esc closes and returns focus.

Pictures added after the page has loaded (a tab, a gallery, search results) open on a click by themselves. To give them the
keyboard too, send `panel:loaded` from the element that holds them (the home page's tabs already do, #621):
`el.dispatchEvent(new CustomEvent('panel:loaded', { bubbles: true }))`.


Links to an image file work inside SVG too (an SVG `<a href>` around an `<image>`, like the Movement tab's timeline pins): before #328
the viewer only read HTML links, so those opened nothing. The caption comes from the link's `aria-label`.
## SourceList

A reading list of the people and works a page builds on, with an optional title. Each item is one line: the
name in bold, the work in italics, the idea in a few words, then a link. Put a list in its slot; a Markdown
file's list works as it is.

```astro
---
import { Content as Sources } from '../content/death-sources.md';
---
<SourceList title="Shoulders I stand on"><Sources /></SourceList>
```

| Prop | Default | |
|---|---|---|
| `title` | none | The heading above the list. |
| `level` | `4` | That heading's level for screen readers (2 to 6). |

Theme with `--sources-title`, `--sources-title-font`, `--sources-text`, `--sources-name`, `--sources-accent` and
`--sources-line`. No script. On this site it sits in the Death and Mentor tabs' Links boxes (#268).

## PillSwitch

A pill-shaped switch between two (or more) views of the same place. Pressing an option shows its panel and
hides the others. It sits centred in its container. The panels are yours: give each the id in its option's
`controls`, `role="tabpanel"`, and `hidden` on all but the selected one.

```astro
<PillSwitch
  label="TV shows or movies"
  options={[
    { id: 'potato-tab-tv', controls: 'potato-tv', label: '📺 TV shows', hash: '#potato' },
    { id: 'potato-tab-movies', controls: 'potato-movies', label: '🎬 Movies', hash: '#potato-movies' },
  ]}
/>
<div id="potato-tv" role="tabpanel" aria-labelledby="potato-tab-tv">…</div>
<div id="potato-movies" role="tabpanel" aria-labelledby="potato-tab-movies" hidden>…</div>
```

| Prop | Default | |
|---|---|---|
| `label` | (required) | The switch's name for screen readers. |
| `options` | (required) | `{ id, controls, label, hash? }` in order: the button's id, its panel's id, its text, and an optional link that opens it. |
| `selected` | `0` | The option shown first. |

It fires `switch:change` (bubbling, `{ id, hash, source }`, where source is `'user'` or `'script'`) when an
option is picked, and picks one when you dispatch `switch:select` on `document` with `{ hash }` or `{ id }`. The home
page uses those two to keep the address bar and links like `#biomarkers-exercise` in step. ← → move between options
(mirrored right to left), Home and End jump to the ends. Theme with `--switch-accent`, `--switch-surface`,
`--switch-text`, `--switch-text-hover`, `--switch-on-text`, `--switch-font` and `--switch-size`.

## CardSwitch

Big cards that pick which panel shows under them (#554): each has an icon, a title and a line of text a script can keep
live. Pressing a card shows its panel and hides the others; the picked card stays lit. PillSwitch's bigger sibling, for
when each choice opens a whole section. The panels are yours: give each the id in its option's `controls`,
`role="tabpanel"`, and `hidden` on all but the selected one.

```astro
<CardSwitch
  label="Which tracker"
  options={[
    { id: 'card-inspection', controls: 'inspection-check', icon: '🔒', title: 'Inspection Check', text: 'Before I go out' },
    { id: 'card-github', controls: 'github-tracker', icon: '🐙', title: 'GitHub', text: 'Builds, issues, branches' },
  ]}
/>
<section id="inspection-check" role="tabpanel" aria-labelledby="card-inspection">…</section>
<section id="github-tracker" role="tabpanel" aria-labelledby="card-github" hidden>…</section>
```

| Prop | Default | |
|---|---|---|
| `label` | (required) | The switch's name for screen readers. |
| `options` | (required) | `{ id, controls, title, icon?, text? }` in order: the card's id, its panel's id, its heading, an icon and the line under it (a script can change it through the card's `[data-card-summary]`). |
| `selected` | `0` | The card picked first. |
| `class` | none | Extra class. |

A link whose hash is a panel's id, or the id of anything inside a panel (a FastTab, a heading), picks that panel on load
and on every hash change, opens a `<details>` it points at, and scrolls there (to the cards, for a panel itself). It fires
`cardswitch:change` (bubbling, `{ id, controls, source }`, where source is `'user'` or `'hash'`). ← → move between cards
(mirrored right to left), Home and End jump to the ends. Theme with `--cards-accent`, `--cards-surface`, `--cards-text` and
`--cards-muted`.

## ReelSwitch

Pick one of a few views on a View-Master plate turned on its side (#579): a flat carousel of picture cards (ReelPicker,
`orientation="horizontal"`). Flip it left or right (drag, swipe, the arrow buttons or the arrow keys) and the panel of the
card in the window shows while the others hide. It's ThemeGallery's plate for panels of your own instead of photo grids,
built from ReelPicker, so copy that file along with this one. The panels are yours: give each the id in its item's
`controls`, and `hidden` on all but the selected one.

```astro
<ReelSwitch
  label="Pick a show"
  items={[
    { controls: 'show-btgw', label: 'The Book That Goes Wrong', detail: 'Premiere, July 2026', image: stage },
    { controls: 'show-hs', label: 'High School Theater', icon: '🎭' },
  ]}
/>
<div id="show-btgw" role="region" aria-label="The Book That Goes Wrong">…</div>
<div id="show-hs" role="region" aria-label="High School Theater" hidden>…</div>
```

| Prop | Default | |
|---|---|---|
| `items` | (required) | `{ controls, label, detail?, image?, icon? }` in order: its panel's id, the card's name, a smaller second line, an imported picture (cropped to the card's art box, shipped as a 360px webp and loaded once the plate is on screen), and an emoji for a card without a picture. |
| `label` | `"Pick one"` | The plate's name for screen readers. |
| `selected` | `0` | The card shown first. |
| `class` | none | Extra classes. |

It fires ReelPicker's `reel:change` (bubbling, `{ index, source }`) once the panels have switched, and turns when you
dispatch `reel:select` with `{ index }` on its `[data-reel]`. Switching is announced (the card's name). Theme with
ReelPicker's custom properties (`--reel-card` is 140 to 190px here, by screen width, and names wrap onto two lines). Reduced motion: the panel swaps without fading.

## PhotoQuiz

Guess where a photo was taken. Each game draws `rounds` photos from the pool (a different answer group each where it
can), with `choices` answers each: the right one and wrong ones from other groups, so two places in one country never
compete. A score card sits on the side, and under it whatever you put in the `helper` slot: pressing it once per game
narrows the answers down to two. The helper also says a random `chatter` line now and then, and after some answers a fun
fact about that photo's place. Every word (answers, facts, chatter, feedback) is written into a hidden strings block,
so the site's translations reach it.

```astro
<PhotoQuiz questions={[{ src: '/p/tokyo.webp', answer: 'jp-13' }]}
  answers={[{ key: 'jp-13', name: 'Tokyo', within: 'Japan', group: 'jp' }, { key: 'cn', name: 'China', group: 'cn' }]}
  facts={[{ key: 'jp-13', text: 'Shinjuku Station is the busiest in the world.' }]} chatter={['Take your time.']}>
  <PixelHammock slot="helper" />
</PhotoQuiz>
```

| Prop | Default | |
|---|---|---|
| `questions` | none | The photo pool: `{ src, answer }` (an image URL and the right answer's key). |
| `src` | none | Instead of `questions`, for a big pool: the URL of a JSON array of places, `[{ key, photos: [{ full }] }]`, fetched the first time the game is on screen. |
| `answers` | (required) | Every answer: `{ key, name, within?, group? }`, shown as "name" or "name, within". |
| `rounds` | `10` | Photos per game. |
| `choices` | `4` | Answers per photo. |
| `facts` | none | `{ key, text }`: `key` is an answer key or a group. Shared after some answers. |
| `chatter` | none | Lines the helper says now and then. |
| `helperLabel` | `"Ask for a hint (one per game)"` | The helper button's name for screen readers. |
| `text` | | Replace any of the game's words (`question`, `right`, `wrong`, `freebie`, `endTop`…; see the `T` list in the file). |
| `saveKey` | `'photo-quiz'` | Local storage key for the best score (`''` saves nothing), shown as a Best row on the score card. |

While the helper talks, the slot's first element gets `data-awake="true"`. Theme with `--quiz-accent`, `--quiz-good`,
`--quiz-bad`, `--quiz-text`, `--quiz-muted` and `--quiz-card`.

## PixelHammock

StageDancer's chibi pixel character, chilling in a hammock between two palm trees, swaying gently, one arm behind the
head. Drawn in code like StageDancer, with the same outfit colours. Its root is a `<span>`, so it can sit inside a
button (PhotoQuiz's helper).

```astro
<PixelHammock label="Chibi Deo chilling in a hammock" />
```

| Prop | Default | |
|---|---|---|
| `outfit` | the yellow king's robes | `{ hat, hatTrim, skin, beard, robe, pattern, hem, boots }` colours. |
| `label` | a description | What's on screen, for screen readers. |
| `awake` | `false` | Start with the eyes open. Scripts set `data-awake="true"` to open them (while it talks). |

Theme with `--hammock-sky`, `--hammock-cloth` and `--hammock-stripe`. Reduced motion: no swaying.

## ShrugDeo

```astro
---
import ShrugDeo from './reusable/ShrugDeo.astro';
---
<ShrugDeo label="Pixel Deo in his yellow robes and crown hat, shrugging" />
```

| Prop | Default | What it does |
|---|---|---|
| `label` | none | What it shows, for screen readers. Without one it's decorative and hidden from them. |
| `colors` | the yellow robes | Any of the sprite's colours: `hat`, `hatTrim`, `skin`, `beard`, `robe`, `pattern`, `hem`, `boots`. |
| `class` | none | Extra class. |

Theming: `--shrug-width` (default `15rem`). To use it in another repo, copy it with `pixel-deo/sprite.ts` and `pixel-deo/shrug.ts`.

## SharePage

```astro
---
import SharePage from './reusable/SharePage.astro';
---
<SharePage />                    <!-- always shown -->
<SharePage when="installed" />   <!-- only inside the installed app -->
```

| Prop | Default | |
|---|---|---|
| `when` | `"always"` | `"installed"` shows it only in the installed app (`display-mode: standalone`, or iOS's home-screen app). |
| `text` | `{}` | Replace any of its words: `share` ("Share this page"), `copied`, `failed` (with a `{url}` slot). |
| `class` | none | Extra class. |

Pressing it opens the device's share sheet (`navigator.share`) with the page's title and its address as it is now, query
and hash included, so a tab or a photo theme goes with it. Where there is no share sheet (most desktop browsers) it copies
the address and says "Link copied"; if even that is refused, it shows the address. Closing the share sheet says nothing.
Its words are in the page, so they're translated. Theme with `--share-accent` and `--share-muted`. Built for the Settings
menu (#452), next to InstallApp.

## InstallApp

An "Install app" button for a site that's installable (a web app manifest and a service worker). The browser fires
`beforeinstallprompt` when the site can be installed; a tiny inline script keeps that event, and the button calls its
`prompt()`. When the browser can't install it right now, a short line says how: on Android, open the page in Chrome (links
opened from WhatsApp, Instagram or Gmail land in a viewer with no install option); on iPhone and iPad, Share → Add to
Home Screen; elsewhere, which browsers can. Inside the installed app it says so. Nothing is saved.

```astro
<InstallApp />
```

| Prop | Default | |
|---|---|---|
| `text` | | Replace any of its words: `install`, `installed`, `done`, `android`, `ios`, `other`. |

Theme with `--install-accent`, `--install-ink` and `--install-muted`.

## TerminalScreen

Copied unchanged from Deovandski-repo-template (template#19); change it there first and copy it back.

```astro
<TerminalScreen title="sysinfo" label="Build details">
  <div class="term-h">== CODE ==</div>
  <div class="term-row"><span class="term-k">Commit</span><span class="term-v">abc1234</span></div>
  <div class="term-gap"></div>
  <div class="term-hi">READY.</div>
</TerminalScreen>
```

Each direct child is one line, shown in order as its text is typed. To fill in values first, pass `wait` and fire
`terminal:start` on the element when ready (it fires `terminal:done` at the end). `terminal:start` again types it again.

| Prop | Default | |
|---|---|---|
| `label` | `"Terminal"` | What screen readers call it. |
| `title` | none | Text in a title bar with three dots; no bar without it. |
| `duration` | `1800` | About how long the whole text takes, in ms. Long texts type more characters per frame. |
| `wait` | `false` | Wait for `terminal:start` instead of starting by itself. |
| `class` | none | Extra class. |

Line classes: `.term-h` (amber heading), `.term-row` with `.term-k` and `.term-v` (key and value columns), `.term-dim`,
`.term-hi`, `.term-amber`, `.term-warn`, `.term-gap` (empty line), `.term-bar` and `.term-pre` (keep spaces). It is
always left to right and `translate="no"` (on an Arabic page, also give it `text-align: left`, as `/debug/` does). Theme
with `--term-bg`, `--term-ink`, `--term-dim`, `--term-amber`, `--term-warn`, `--term-font`, `--term-size`,
`--term-size-phone`, `--term-key` and `--term-key-phone`.


## TerminalTyper

```astro
---
import TerminalTyper from './reusable/TerminalTyper.astro';
---
<TerminalTyper words={['Nari Gel', 'Crazed Muckman', 'Churrasco']} />
<TerminalTyper words={pool} lengths={[5, 10]} saveKey="" host="me@example" />
```

| Prop | Default | |
|---|---|---|
| `words` | (required) | The word pool. Letters and spaces only; anything else is dropped. Each run draws from it at random, never the same word twice in a row. |
| `lengths` | `[10, 20, 30]` | The run lengths to pick from. |
| `saveKey` | `'terminal-typer'` | Local storage key for the best run per length, `{ best: { <length>: { wpm, acc } } }` (`''` saves nothing). |
| `host` | `'deo@deovandski'` | The user@host in the title bar and prompt. |
| `label` | a short description | What it is, for screen readers. |
| `class` | none | Extra class. |

A typing game in a terminal, made from Deo's first Claude Code project (Deo Keyboard Tester) and dressed like
TerminalScreen (green on black, amber for the prompt and headings, faint scan lines). Pick a length, press Start, and
type: each letter turns green when it's right and red when it isn't, with an amber cursor under the next one. The next
word only appears once the current one is right (a space after it is fine). Finished words scroll up with how long each
took. At the end: ACCESS GRANTED, words per minute (characters ÷ 5, from the first keystroke), accuracy (keystrokes that
matched), time, the fastest word, typos, a rank (grandma mode, hunt and peck, script kiddie no more, elite hacker) and the
best for that length.

Phones: the words use letters and spaces only, so nothing needs the symbols page or a long press; case and accents don't
count (`chimarrao` types *Chimarrão*); the hidden input turns off autocorrect, autocapitalize and spellcheck, and is 16px
so iOS doesn't zoom. Tapping the screen brings the keyboard up. Keyboard: Enter starts, Esc stops a run, Enter plays again.
Accessible: real buttons; each word and the result are announced. Reduced motion: the cursor doesn't blink. The words to
type are `translate="no"`; the game's own words are in a hidden `.tt__strings` block, so they're translated with the page.
Theming: `--tt-bg`, `--tt-ink`, `--tt-dim`, `--tt-amber`, `--tt-bad`, `--tt-font`.
## ProjectCards

A grid of cards: a screenshot on top (it opens bigger in the photo viewer), a title with an optional date line, a short
explainer, and link buttons (the first one filled, the rest outlined). Without an image, the card shows a plain panel with
its title.

```astro
<ProjectCards items={[{ title: 'Superb Hawk', date: 'Spring 2014 · back in 2026', image: shot, alt: 'The Superb Hawk website',
  text: 'My 2014 college game, brought back in Godot.', links: [{ href: 'https://…', label: 'Play in your browser' }] }]} />
```

| Prop | Default | |
|---|---|---|
| `items` | (required) | `{ title, date?, image?, alt?, text, links }`: `image` is an imported picture; `links` are `{ href, label }`. |
| `label` | none | What the list is called, for screen readers. |

Theme with `--cards-accent`, `--cards-border`, `--cards-bg`, `--cards-text`, `--cards-muted` and `--cards-ink`.

## MacroGuess

```astro
---
import MacroGuess from './reusable/MacroGuess.astro';
---
<MacroGuess foods={foods} saveKey="macro-guess" />
```

`foods` is a list of `{ id, name, serving, img, carbs, protein, fat, sugar?, added?, fiber?, gotcha?, note?, source? }`, with grams
per serving. The game turns them into a share of calories (4 kcal per gram of carbs or protein, 9 per gram of fat). On this
site they come from `content/gym/macros.json`, with each food's picture at `content/gym/macros/<id>.png` (Gimmick.astro).

| Prop | Default | |
|---|---|---|
| `foods` | required | The foods (above). `img` is a square picture URL (about 256px). `gotcha: true` adds the badge and shows the added sugar in pink. |
| `perRound` | `10` | Foods per round. Each round takes a few gotchas for sure, the rest at random. |
| `tolerance` | `10` | How close a guess has to be, in percentage points, to count. |
| `saveKey` | `''` | Local storage key for the best round and the rounds played (`''` saves nothing). |
| `brand` | `MACRO SCANNER` | The word on the case. |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--mg-body`, `--mg-screen`, `--mg-ink`, `--mg-carbs`, `--mg-protein`, `--mg-fat`, `--mg-accent`.

## SeeAlso

```astro
---
import SeeAlso from './reusable/SeeAlso.astro';
---
<SeeAlso icon="🍽️" href="#foodie" label="Foodie" pair>The one leftover from my influencer days:<Fragment slot="after">It stayed because it's useful.</Fragment></SeeAlso>
```

→ 🍽️ **Foodie** ⇄ **More ▾**. More opens "The one leftover from my influencer days. It stayed because it's useful."

| Prop | Default | |
|---|---|---|
| `icon` | required | The target's icon (an emoji), first in the line. |
| `href` | required | Where the link goes. |
| `label` | required | The target's name: the link's text. |
| `pair` | `false` | Shows ⇄ after the name: the target has a line back to here. |
| `pairLabel` | `"(links both ways)"` | What screen readers hear for ⇄. |
| `more` | `"More"` | The button's text. |

Slots: the default slot is the lead-in (end it with ":" or "?"; a closing ":" shows as "." once it stands on its own
inside More); `after` is anything more, shown after the lead-in. One small script (a single click listener for the page,
so boxes added later work too); without JavaScript the context shows under the line and the button is gone. On this
site used `TabSeeAlso.astro` until #548, which filled `icon`, `href` and `label` from `src/lib/facets.ts`; the links between
tabs are now each tab's ⇄ Facets box (a `LinksMenu` with entries). Theming: `--see-also-border`, `--see-also-measure`, `--see-also-accent`.

## ShisaKanko

```astro
---
import ShisaKanko from './reusable/ShisaKanko.astro';
---
<ShisaKanko saveKey="shisa-kanko" />
```

Nothing runs until Start is pressed, and the timer only counts while the game is on screen.

| Prop | Default | |
|---|---|---|
| `perShift` | `15` | Checks per shift. |
| `slowest` | `4.5` | Seconds for the first check. |
| `fastest` | `2.2` | Seconds for the last check. |
| `saveKey` | `''` | Local storage key for the best shift and the shifts played (`''` saves nothing). |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--sk-cab`, `--sk-glass`, `--sk-ink`, `--sk-accent`, `--sk-good`, `--sk-bad`.

## StickyNotes

```astro
---
import StickyNotes from './reusable/StickyNotes.astro';
import { notes } from '../../content/pm/sticky-notes.json';
---
<StickyNotes notes={notes} cat={{ name: 'Peeta', shapes }} saveKey="sticky-notes" />
```

The first pile is dealt when the game is first on screen; the clock runs only after Start, and only while it's on screen.
Its styles are inline (`sn__` classes), so only pages that show it pay for them.

| Prop | Default | |
|---|---|---|
| `notes` | (required) | What's on the notes, by where they belong: `{ calendar, whiteboard, board, trash }`, each a list of short texts. |
| `days` | Monday, Release day, March 2023 | `{ id, name, start, seconds, every }`: the notes on the desk, the clock, and the seconds between new notes. An `id` keys that day's save, so keep it. |
| `cat` | none | `{ name, shapes }`: a cat that takes a note now and then, drawn like `PixelPet`'s shapes on a 32 x 32 grid. |
| `colors` | pixel Deo's | The character's outfit. |
| `saveKey` | `''` | Local storage key for the best time per day and the games played (`''` saves nothing). |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--sn-wall`, `--sn-desk`, `--sn-note`, `--sn-ink`, `--sn-text`, `--sn-accent`.

## BombDeck

```astro
---
import BombDeck from './reusable/BombDeck.astro';
---
<BombDeck saveKey="bomb-deck" />
```

The deck: the bombs, one Defuse, two each of Peek, Shuffle and Skip, and the safe cards; the hand starts with a Defuse and
two of the actions. Nothing runs until "Deal me in". Its styles are inline (`bd__` classes), so only pages that show it pay
for them.

| Prop | Default | |
|---|---|---|
| `bombs` | `3` | Bombs in the deck. |
| `safe` | `20` | Safe cards in the deck. |
| `saveKey` | `''` | Local storage key for the best run, wins and games played (`''` saves nothing). |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--bd-felt`, `--bd-card`, `--bd-ink`, `--bd-accent`, `--bd-bomb`, `--bd-good`.

## BrainQuiz

```astro
---
import BrainQuiz from './reusable/BrainQuiz.astro';
import { questions } from '../../content/audhd/brain-quiz.json';
---
<BrainQuiz questions={questions} saveKey="brain-chemistry" />
```

All the questions are asked, in a new order each game. The molecules move only while the brain is on screen, and hold still
with reduced motion. Its styles are inline (`bq__` classes), so only pages that show it pay for them.

| Prop | Default | |
|---|---|---|
| `questions` | (required) | `[{ brain, claim, answer, why, source, href }]`: the id of a brain, the claim, `true` or `false`, and the why with the study it comes from. |
| `brains` | neurotypical, ADHD, autistic, AuDHD | `[{ id, name, motion, colors }]`: `motion` is `'steady'`, `'burst'`, `'pattern'` or `'both'`; `colors` is one colour, or two for `'both'`. |
| `saveKey` | `''` | Local storage key for the best game and games played (`''` saves nothing). |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--bq-panel`, `--bq-ink`, `--bq-muted`, `--bq-accent`, `--bq-yes`, `--bq-no`. T and F answer too.

## WouldEat

```astro
---
import WouldEat from './reusable/WouldEat.astro';
---
<WouldEat dishes={dishes} who="Deo" saveKey="would-eat" />
```

On this site the dishes come from `content/foodie/would-eat.json`, each drawn in code as `public/foodie-dishes/<id>.svg`
(Gimmick.astro). Its styles are inline (`we__` classes), so only pages that show it pay for them.

| Prop | Default | |
|---|---|---|
| `dishes` | required | `[{ name, from, img, answer, why? }]`: where it's from, a square picture URL, the answer (`'yes'`, `'meh'` or `'no'`), and for a meh or a no a key of `reasons`. |
| `reasons` | Deo's | The reason shown for each kind of meh or no. |
| `rule` | Deo's rule | The whole rule in one sentence, shown at the end of a round. |
| `who` | `Deo` | The name in the question and the verdicts. |
| `perRound` | `10` | Dishes per round. |
| `minNo` | `3` | Meh's and no's per round, at least. |
| `saveKey` | `''` | Local storage key for the best round and rounds played (`''` saves nothing). |
| `label` | (a description) | What it is, for screen readers. |

Theming: `--we-cloth`, `--we-ink`, `--we-yes`, `--we-no`, `--we-accent`. Y, M and N answer too.

## PortalCard

```astro
---
import PortalCard from './reusable/PortalCard.astro';
---
<PortalCard href="https://www.husbandoutworld.com/playground/" title="Visit the #HusbandOutWorld Playground!" cta="Open the Playground" />
```

| Prop | Default | |
|---|---|---|
| `href` | required | Where the button goes. Opens in a new tab (`rel="noopener"`); screen readers hear "(opens in a new tab)". |
| `title` | none | The card's heading. Leave it out when the box around it already says it (the Author ▶ Play FastTab does). |
| `text` | none | A line under the title. |
| `cta` | `Open it` | The button's words. |
| `class` | none | Extra class. |

Theming: `--portal-accent`, `--portal-surface`, `--portal-text`, `--portal-on-accent`. No script; no hover lift with reduced motion.

## WizardDeoCard

A copy of the card in Wizard-Deo-Solutions, which has the original. The commands that pull a newer one are at the top of the file.

```astro
---
import WizardDeoCard from './reusable/WizardDeoCard.astro';
---
<WizardDeoCard />
```

| Prop | Default | |
|---|---|---|
| `title` | `Vibeslop fixer!` | Deo's words, from the Wizard Deo Solutions home page. |
| `text` | `From F&O to PHP and React.js, Deo is here to make it happen!` | The line under the title, from the same place. |
| `action` | `Visit the website` | The button's words. |
| `href` | `https://www.wizarddeosolutions.com/` | Where the button goes. |
| `class` | none | Extra class. |

Theming, from around the card: `--wds-from`, `--wds-to`, `--wds-surface`, `--wds-on`, `--wds-text`, `--wds-muted`, `--wds-font` and `--wds-scale`. The Contact page sets only `--wds-font`. No script; no hover lift with reduced motion.

## ChurrascoRite

```astro
---
import ChurrascoRite from './reusable/ChurrascoRite.astro';
---
<ChurrascoRite saveKey="holy-rite" decreeTitle="A Papal Decree" decree="Hear ye… **well done**…" decreeSignature="His Holiness, Pope Deo" />
```

| Prop | Default | |
|---|---|---|
| `saveKey` | `'holy-rite'` | Local storage key for the best score and rank per path and the sound setting. `''` saves nothing. |
| `decreeTitle` | `'A Papal Decree'` | The heading on the Vegetation Hell screen. |
| `decree` | a short decree | The decree read out there; `**bold**` and `*italic*` work. |
| `decreeSignature` | `'His Holiness, Pope Deo'` | Who signed it. |
| `label` | a short description | What it is, for screen readers. |

The heat model: each minute the inside moves toward `212 + (grill − 350) × 0.25` °F by a rate of `0.0508 × 1.25 / thickness × √(grill/350)` (times 0.97 for ribeye, 1.05 for sirloin), so 7 + 7 minutes at 350°F takes a 1¼-inch steak from 45°F to about 128°F. The side that's down sears by `0.16 × (grill/350)²` a minute (a deep crust is 0.8 to 1.5). The picanha has four layers, the outside one heating at 0.11 a minute and each one deeper at half the rate before it; carving one exposes the next. Scored out of 100: salt 10, cut 10, preheat 10, coverage 10, waste 5, straight onto the fire 5, each side's sear 10 (on the picanha: slices alike 20), doneness 30 (125–135°F is holy), and −15 for resting it. Ranks follow the Holy Order: a Cardinal needs 80 or more without peeking; 95 or more gets His Holiness's nod.

Pope Deo is `pixel-deo/sprite.ts` with `POPE_COLORS` and `{ mitre: true }`; the heathens of Vegetation Hell are drawn in the component. Words the script writes are in a hidden `.rite__strings` block. The styles are global on purpose (every class starts with `rite__`), since the script builds the buttons and the result list.

## HigherLower

```astro
---
import HigherLower from './reusable/HigherLower.astro';
---
<HigherLower src="/anime-duels.json" saveKey="deo-vs-crowd" notes={[{ key: 3, text: 'Yep. That anime tickled…' }]} />
<HigherLower items={[{ id: 1, name: 'Akira', sub: 'Movie · 1988', ref: 8.16, value: 9 }]} />
```

| Prop | Default | |
|---|---|---|
| `items` | none | `[{ id, name, sub?, ref, value, rank? }]`: `ref` is shown (the crowd), `value` is what you guess about. |
| `src` | `''` | Or a URL to fetch the same list from, the first time the game comes on screen (keeps a long list off the page). |
| `notes` | `[]` | `[{ key, text }]`: shown after a guess on the item whose `rank` is that key. Written into the page, so translations reach them. |
| `words` | English | Replace any word (`crowd`, `you`, `question`, `right`, `wrong`, `even`, `rank`, `summary`…; see `W` in the file). |
| `decimals` | `2` | Decimals for the crowd's number. |
| `saveKey` | `''` | Local storage key for `{ best, runs }` (`''` saves nothing). |
| `label` | a description | What it is, for screen readers. |

One miss ends the run; Next (or Enter) deals another item, Play again starts over. ↑ and ↓ guess. Theme with `--hl-crowd`,
`--hl-you`, `--hl-card`, `--hl-ink`, `--hl-muted`, `--hl-good` and `--hl-bad`. Reduced motion: no flip or count-up. On this
site the list is `src/pages/anime-duels.json.ts` (every show Deo scored that MyAnimeList has an average for, from
`src/lib/anime.ts`), and the notes are his top 39 write-ups.

## BarList

```astro
---
import BarList from './reusable/BarList.astro';
---
<BarList title="Genres" rows={[{ label: 'Comedy', value: 269 }, { label: 'Fantasy', value: 217 }]} unit="shows" />
<BarList mode="dumbbell" decimals={2} names={['Me', 'MyAnimeList average']} rows={[{ label: 'Drama', note: '75 shows', value: 8.61, compare: 7.94 }]} />
<BarList group="tv-genres" unit="shows" rows={[{ label: 'Horror', value: 2, items: [{ label: 'IT: Welcome to Derry', note: '2025' }, { label: 'Stranger Things', note: '2016' }] }]} />
```

| Prop | Default | |
|---|---|---|
| `rows` | (required) | `[{ label, value, compare?, note?, items? }]`. `note` is a small line under the label. `items` (`[{ label, note?, lang? }]`, bars only) makes the row a drawer: pressing it opens the list under it, in the order given. `lang` marks an item in another language. |
| `mode` | `"bars"` | `"bars"` or `"dumbbell"` (value and compare as two dots on a line). |
| `title` | none | An h3 over the chart, also its name for screen readers. |
| `names` | `['Value', 'Compare']` | The two sides, for the legend and the hover text (dumbbell). |
| `min`, `max` | 0 and the biggest value (bars); the rows' range rounded out (dumbbell) | The scale. |
| `decimals` | `0` | Decimals in the numbers. |
| `unit` | `''` | A word after each number in the hover and screen reader text. |
| `unitOne` | `unit` | The word after 1 (`"show"` when `unit` is `"shows"`). |
| `locale` | `"en-US"` | How numbers are written. |
| `group` | none | A name the chart's drawers share (`<details name>`), so opening one closes the other. Give each chart its own. |
| `class` | none | Extra class. |

Drawers are `<details>`, so they open with the keyboard and without JavaScript. Theme with `--bl-a` (bars and the value dot), `--bl-b` (the compare dot), `--bl-track`, `--bl-ink`, `--bl-muted`, and `--surface`
(the ring around the dots). Numbers are written at the end of each bar; text stays in the ink colours.

## SpudCreator

```astro
---
import SpudCreator from './reusable/SpudCreator.astro';
---
<SpudCreator />
<SpudCreator saveKey="spud-creator" site="deovandski.com" credit="Character spuds drawn from the #HusbandOutWorld character sheets." />
```

| Prop | Default | |
|---|---|---|
| `saveKey` | `'spud-creator'` | Local storage key for the last spud and its name. `''` saves nothing. |
| `site` | `''` | Small text in a corner of the downloaded picture. `''` for none. |
| `credit` | `''` | A line under the character presets, saying where they come from. |
| `label` | a short description | What it is, for screen readers. |

The drawing is `spud/draw.ts` (no DOM, no imports): `drawSpud(settings, id, view)` returns the SVG, `CONTROLS` lists every
tab and control with its English label, and `PRESETS` lists the presets. The component builds its controls from `CONTROLS`,
so a new slider is one line there plus the drawing code that uses it. The first picture is drawn at build time.

Theme with `--spud-accent` (gold), `--spud-bg` and `--spud-ink`. Sliders are range inputs, pickers are selects with ‹ ›,
colors are radio groups, and the tabs are real tabs. A live line describes the spud in words. Reduced motion turns off the
googly-eye wobble and the fake loading. The download is drawn on a canvas in the browser; nothing is uploaded.

## StageKaraoke

```astro
---
import StageKaraoke from './reusable/StageKaraoke.astro';
---
<StageKaraoke />
<StageKaraoke saveKey="stage-karaoke" />
```

| Prop | Default | |
|---|---|---|
| `saveKey` | `'stage-karaoke'` | Local storage key for the best score per song, difficulty and control, and the sound setting. `''` saves nothing. |
| `label` | a short description | What it is, for screen readers. |

The songs are `stage-karaoke/songs.ts` (no DOM): each has a tempo, a language (`'it'` for real Italian words, `''` for none),
lines of notes (`[MIDI pitch, beats, syllable?, vibrato?]`, pitch 0 is a rest) and the chords the 8-bit band plays. Subtitles
and titles are hidden `data-k` strings in the component, so they are translated with the page; the sung words are
`translate="no"`. A new song is one entry in `SONGS` plus its strings (`title-<id>`, `sub-<id>-<line>`) and a line in `INFO`.

Pixel Deo is drawn from `pixel-deo/sprite.ts` with a mic in his hand. Theme with `--sk-accent` (gold) and `--sk-bg`.
Songs, difficulty and controls are radio groups; ↑ ↓ (or W S) steer and Esc stops; each bar's result and the crowd's mood
are announced in a live line. Reduced motion turns off confetti, swaying and flying tomatoes (they land as still splats).
The microphone is asked for only when you pick it and press start, is never connected to the speakers, and is let go when
the song ends. The song stops when it scrolls out of view or the page is hidden.

## DotMap

```astro
---
import DotMap from './reusable/DotMap.astro';
---
<DotMap points={[{ lat: 46.88, lon: -96.79 }, { lat: 35.68, lon: 139.77 }]} label="Places I've reviewed" />
```

| Prop | Default | |
|---|---|---|
| `points` | (required) | `[{ lat, lon }]` to mark. Points within `cluster` degrees of each other become one bigger dot. |
| `label` | (required) | What the map shows, for screen readers (the SVG is `role="img"`). |
| `step` | `2` | The land grid in degrees. Smaller is finer and heavier. |
| `cluster` | `1` | Degrees that merge nearby points into one dot. |
| `class` | none | Extra class. |

The land is one SVG path of zero-length strokes with round caps (the dots), from `world-atlas`'s 1:110m land shapes, tested
cell by cell when the site builds. Equirectangular, 84°N to 58°S (no Antarctica). Nothing moves and nothing can be pressed.
Theme with `--dot-map-land`, `--dot-map-point` and `--dot-map-glow`.

## Receipt

```astro
---
import Receipt from './reusable/Receipt.astro';
---
<Receipt
  shop="Deo's food tab"
  lines={['Google Maps reviews', '2021–2026']}
  sections={[{ heading: 'Stars', items: [{ label: '★★★★★', value: '×99' }] }]}
  total={{ label: 'Food reviews', value: '116' }}
  footer={['Thank you, come again!']}
  barcode="DEO-LG7"
/>
```

| Prop | Default | |
|---|---|---|
| `shop` | (required) | The name across the top. |
| `lines` | `[]` | Smaller lines under the name. |
| `sections` | `[]` | `[{ heading?, items: [{ label, value, note? }] }]`: each item is "label ........ value". |
| `total` | none | `{ label, value }`, the big line after a rule. |
| `extra` | `[]` | More `{ label, value }` lines after the total. |
| `footer` | `[]` | Centred lines at the bottom. |
| `barcode` | none | Draws a decorative barcode from any text (`aria-hidden`), with the text under it. |
| `label` | `shop` | What screen readers call it. |
| `class` | none | Extra class. |

Plain HTML and CSS; the torn edges are a CSS mask. Theme with `--receipt-paper`, `--receipt-ink`, `--receipt-faint`,
`--receipt-width` and `--receipt-font`. On Arabic, Hindi, Thai, Chinese, Japanese and Korean pages it drops the monospace
font, like FieldKit. Its words are in the page, so they're translated.

## PlateRings

```astro
---
import PlateRings from './reusable/PlateRings.astro';
---
<PlateRings
  rings={[{ label: 'Food', value: 4.71 }, { label: 'Service', value: 4.89 }, { label: 'Atmosphere', value: 4.92 }]}
  center="4.73★" centerLabel="average stars"
/>
```

| Prop | Default | |
|---|---|---|
| `rings` | (required) | `[{ label, value }]`, outermost first, 1 to 4. |
| `max` | `5` | A full ring. |
| `center`, `centerLabel` | none | The big text in the middle and the small line under it. |
| `digits` | `2` | Decimals in the legend. |
| `label` | none | An extra line for screen readers. The plate is hidden from them; the legend reads every value, and the middle number and its label are HTML, so the site's translations reach them (SVG text is never translated). |
| `cutlery` | `true` | Draw the fork and knife. |
| `class` | none | Extra class. |

The legend under the plate gives every value as text. The rings fill with a CSS animation when the plate first shows, and
not at all with `prefers-reduced-motion`. Theme with `--plate-rim`, `--plate-well`, `--plate-track`, `--plate-ink`,
`--plate-cutlery` and `--plate-1` … `--plate-4`.

## SplitBar

```astro
---
import SplitBar from './reusable/SplitBar.astro';
---
<SplitBar title="Format" parts={[{ label: 'TV', value: 316 }, { label: 'Movie', value: 54 }, { label: 'Other', value: 1, muted: true }]} />
```

| Prop | Default | |
|---|---|---|
| `parts` | (required) | `[{ label, value, muted? }]` in drawing order. `muted` draws grey, outside the colour order (for "Other" or "Not listed"). |
| `title` | none | An h3 over the bar, also the legend's name for screen readers. |
| `colors` | eight dark-mode steps (blue, orange, aqua, yellow, magenta, green, violet, red) | The colour order. Past eight parts, fold the small ones into a muted "Other". |
| `unit` | `''` | A word after each number. |
| `locale` | `"en-US"` | How numbers are written. |
| `class` | none | Extra class. |

The legend gives every part's number and share, so colour is never the only clue. Theme with `--sb-height`, `--sb-gap` (the
surface colour between parts), `--sb-ink`, `--sb-muted`, `--sb-grey`.

## GoldPan

```astro
---
import GoldPan from './reusable/GoldPan.astro';
import data from '../../content/family/bateia.json';
---
<GoldPan saveKey="bateia" places={data.places} />
```

| Prop | Default | |
|---|---|---|
| `places` | (required) | `{ id, name, blurb, scene: 'tropical' \| 'pine', pan: 'bateia' \| 'riffle', richness, flakeMin, flakeMax, card?: { title, text[], sources?[{ label, href }] } }`. The words are rendered into the page, so they're translated with it. |
| `saveKey` | `'bateia'` | Local storage key for the vial (mg, pans, colors), best recovery and the motion choice. `''` saves nothing. |
| `label` | `'Bateia: pan for gold'` | What it is, for screen readers. |

How it works (sources in #399): each grain has a specific gravity (light sand and gravel 2.65, garnet 4.0, ilmenite 4.7, magnetite 5.18, gold 15–19.3) and a size; gold flakes weigh `1.93 × d³` mg (a flake a tenth as thick as it is wide, `d` in mm), pickers `5.8 × d³`. **Shake** pulls every free grain toward its settled depth (heaviest lowest; flat flakes and flour gold move slower; rocks left in the pan slow it). **Wash** takes grains from the top layer, whose thickness grows with the tilt; heavies resist by `(sg/2.65)^1.6`, more so behind the riffles or in the bateia's cone while the tilt is under 30°. Over 30° the bed slumps now and then, from every layer. Clay balls hold some of everything until broken, and roll out with their gold on a tilt. Half the flour gold floats until soap. The magnet takes the magnetite, 15% of the flour gold and a little of the smallest flakes. The result knows every grain, so it tells where the gold went. Nothing animates at rest; phone motion listens only while panning.

## MoodPhrasebook

```astro
---
import MoodPhrasebook from './reusable/MoodPhrasebook.astro';
import data from '../../content/multilingual/phrasebook.json';
---
<MoodPhrasebook languages={data.languages} regions={data.regions} />
```

| Prop | Default | |
|---|---|---|
| `languages` | (required) | `[{ id, name, lang, note?, good: Phrase[], bad: Phrase[] }]`. `name` fills the dropdown (page text, so translated); `lang` tags the phrases (`en-US`, `pt-BR`, `ja`…) for screen readers, fonts and the read-aloud voice; `note` is a line about the variety, shown once picked. Phrase: `{ p, m, r?, w? }`: the phrase (`translate="no"`), its explainer, romaji, and region codes. |
| `regions` | `{}` | Code -> name for the `w` tags (`{ MX: 'Mexico' }`), shown as small chips. |
| `count` | `10` | How many phrases one press shows. The deck is shuffled once and dealt in order, so a bank of 30 shows three different sets before it repeats. |
| `critic` | `'Claude'` | Whose moods: "Good Mood Claude" / "Bad Mood Claude". |
| `label` | `'Learn a language from two Claudes'` | What it is, for screen readers. |

The whole bank is in the page (hidden, `data-llms-skip`), so every explainer is a translation segment and a translated page explains each phrase in its own language; picking the page's own language works too. The clash's geometry stays left to right on Arabic pages, its words follow the page. Theme with `--mpb-good-gold`, `--mpb-good-paper`, `--mpb-good-ink`, `--mpb-good-sky-top`, `--mpb-good-sky-bottom`, `--mpb-bad-shout`, `--mpb-bad-paper`, `--mpb-bad-ink`, `--mpb-bad-tape` and `--mpb-accent`. Reduced motion keeps the broken layout but drops the slam-in, shake, sliding crack and flicker.

## FlowChart

```astro
---
import FlowChart from './reusable/FlowChart.astro';
---
<FlowChart
  title="What happens on git push"
  across
  steps={[
    { kind: 'start', icon: '⬆️', title: 'git push', text: 'to main' },
    { title: 'npm run build', code: 'astro build' },
    { kind: 'decision', title: 'Did it build?', branches: [
      { label: 'Yes', steps: [{ kind: 'end', title: 'Live' }] },
      { label: 'No', steps: [{ kind: 'warn', title: 'Nothing changes' }] },
    ] },
  ]}
/>
```

| Prop | Default | |
|---|---|---|
| `steps` | (required) | `[{ title, text?, icon?, code?, kind?, branches? }]` in order. `kind`: `'step'` (a box), `'start'` / `'end'` (a pill), `'decision'` (six-sided), `'store'` (a file or database, drum-shaped), `'warn'` (dashed, warm colour). `branches`: `[{ label, steps }]`, drawn side by side under the step, joined by a bar. |
| `title` | none | The chart's `<figcaption>`, which also names it for screen readers. |
| `caption` | none | A small line under the chart. |
| `across` | `false` | On a box 46rem or wider, the top-level steps run in a row. Keep those to about six. Branches always run down. |
| `words` | `{ decision: 'Choice:', store: 'Saved to:' }` | Read out before those kinds by screen readers (written into the page, so they get translated). |
| `class` | none | Extra class. |

It's an ordered list (branches are nested lists), so a screen reader reads the steps in order; the arrows are hidden from
it. `code` is marked `translate="no"`. Branches never wrap to a new row, so the bar always lines up: keep a step to two or
three branches, and nest at most twice (each level halves the width on a phone). After a step with branches the chain may
carry on (both branches lead there), so put a step that only one branch reaches inside that branch. Theme with
`--fc-line`, `--fc-node`, `--fc-ink`, `--fc-muted`, `--fc-accent`, `--fc-decision`, `--fc-warn`. The arrows' dashes flow
while the pointer is over the chart or focus is inside it, and never with reduced motion. Built new for this repo (no
flowchart existed here or in the other repos).

## NavMenu

```astro
---
import NavMenu from './reusable/NavMenu.astro';
---
<NavMenu items={[{ href: '/', label: 'Home', current: true }, { href: '/contact/', label: 'Contact' }]} />
```

| Prop | Default | |
|---|---|---|
| `items` | (required) | `[{ href, label, current?, badge? }]`. `current` gets `aria-current="page"`, and in the drop-down its label is the button's text. `badge` names a slot (a `StatusBadge` with `corner`, say) pinned to the top corner of that item's label, like a phone's unread badge, in the row and in the opened drop-down; the closed drop-down's button shows only the current page (Deo): `<NavMenu items={[{ href: '/tracker/', label: 'Tracker', badge: 'tracker' }]}><StatusBadge slot="tracker" corner src="/github-builds.json" /></NavMenu>`. A badged label sits in its own `<span>`, so its translation still matches. |
| `label` | `"Main"` | The menu's name for screen readers. |
| `menu` | `"Menu"` | The button's text when no item is current (a hidden page like /debug/). |
| `class` | none | Extra class (style it from the parent with `:global(.that-class)`). |

It switches by measuring, not at a fixed width (#434, measuring from HusbandOutWorld#166): the script compares the links'
own width with the menu's and sets `.navmenu--compact` when they don't fit, re-checking with a `ResizeObserver` (window,
fonts, Vraki mode, a long language). The row never wraps. Give the menu the room it may use (in a flex row,
`flex: 1 1 0; min-width: 0`) so it never flickers. Without JavaScript, 640px and narrower get the drop-down. Theme with `--nav-accent`, `--nav-on-accent`, `--nav-text`, `--nav-muted`, `--nav-hover`,
`--nav-surface` (the drop-down, keep it solid), `--nav-line` and `--nav-font`. Links in the drop-down are 44px tall for
thumbs; the drop-down slides in unless reduced motion is on, and lines up with the start of the button (the right edge in
Arabic). Built new here: no other repo had a header drop-down yet.

## StatusBadge

A small notification badge: a green ✓ when a count is zero, a red ✗ when it isn't, read from a JSON file when the page
opens. The header's Tracker link shows one for failing main-branch builds (Deo, 2026-12-19), from `/github-builds.json`,
which the nightly deploy writes beside the GitHub trackers' copy (`scripts/github-tracker.mjs`).

```astro
---
import StatusBadge from './reusable/StatusBadge.astro';
---
<a href="/tracker/">Tracker <StatusBadge src="/github-builds.json" field="failing" ok="GitHub builds: all passing" bad="GitHub builds: {n} failing" /></a>
```

| Prop | Default | |
|---|---|---|
| `src` | (required) | The JSON file's address. Fetched once per page, however many badges read it. |
| `field` | `"failing"` | Where the count is, a dot path. A number counts as itself, a list as its length, `true`/`false` as 1/0. |
| `ok` | `"All good"` | The words for zero: tooltip and screen-reader text. |
| `bad` | `"{n} failing"` | The words for more than zero, `{n}` for the count. |
| `corner` | `false` | Pin it to the top end corner of its nearest positioned parent, half outside it with a ring (`--badge-ring`), like a phone's unread-notification badge. Without it, it sits inline after the text. |
| `class` | none | Extra class. |

It stays hidden until the file answers with a count, so a local build or an offline visit shows nothing rather than a
guess. Inside a link its words join the link's name. Its words live in a hidden strings block, so translations reach
them. Theme with `--badge-ok`, `--badge-bad`, `--badge-on-ok`, `--badge-on-bad`, `--badge-size` and `--badge-ring`. In a
`NavMenu`, pass it with `corner` through an item's `badge` slot.

## FishingDeo

Pixel Deo in his king's robes and crown hat, fishing from a hammock on a pier at sunset: the opening picture of Sinoi the
Fisherman's Dev Mode (Deovandski/Sinoi-the-fisherman#622), moving. One lap takes about 20 seconds: a few words, a doze,
nibbles, a bite, the fight, the catch held up, back into the sea, a new cast. Five fish take turns, and every fourth catch is
junk. Now and then something turns up behind him, as on the game's home screen: the True Sanbi King, a Winga, a leaping
Sanbi and five more. `fishing-deo/scene.ts` says what happens when; `pier.png`, `catch.png` and `scenery.png` are cut from the
game's own pictures (`scenery.ts` loads only when something turns up), and the hammock is `pixel-deo/hammock.ts`, the drawing
PixelHammock uses too.

```astro
<FishingDeo label="Pixel Deo fishing from a hammock on a pier" hello="Howdy there partner!"
  sayings={['Lazy fishing is still fishing', 'Shh, the fish']}
  catches={[{ text: 'huehuehue', keep: true }, { text: 'A boot!', when: 'boot' }]}
  watched="u stalking me?" saveKey="fishing-hello" />
```

| Prop | Default | |
|---|---|---|
| `label` | (required) | What's on screen, for screen readers. |
| `hello` | `''` | The words in his bubble while he waits for a bite, the first time. |
| `sayings` | `[]` | What he says after that, one at random each round. |
| `catches` | `[]` | `{ text, when?, keep? }`: what he says holding up a catch, one at random of those that fit it. `when` is `fish`, `junk` or one thing (`boot`, see `CAUGHT` in `scene.ts`); `keep` is for `translate="no"`. |
| `watched` | `''` | What he says for one round, until the catch, after a `fishing:watched` event on `document`. |
| `saveKey` | `''` | Local storage key that remembers he said hello, so a later visit starts with one of the sayings. |
| `sceneryOdds` | `39` | Every second, 1 chance in this many that something turns up behind him. 0 for never. |
| `previewParam` | `''` | An address parameter that shows one at once (`?fishing=king`, the names in `scenery.json`), or the `watched` words (`?fishing=watched`). |
| `frameMs` | `66` | The time between two frames. It paints only when a pixel moved. |
| `paceFrom` | `''` | An attribute on an element around it that holds its speed (1, slower, 0 for still), such as HeroCarousel's `data-hc-pace`. |

It fills its parent's width at 144 × 125 (`--fishing-ratio`). Every game pixel is a whole number of screen pixels, so it's
crisp at any size. Theme the bubble with `--fishing-paper` and `--fishing-ink`. Off screen or in a background tab it stands
still; with reduced motion or without JavaScript it's one still picture, drawn by the build.

## HeroCarousel

The home page's King of Hues (#536). The main picture goes in the slot and stays in the middle; `photos` slide past it in two
strips, each photo with a trace to its strip's bus line, and fixed traces run from the bus into a border beside the main
picture with light pulses travelling along them. On a wide page the strips are columns: the left one goes up, the right one
down. Under 640px wide the main picture takes the full width, with one row of every photo below it (going right). With a mouse,
every photo sits in a shadow: pointing at a strip stops it, and the photo under the pointer comes out of the shadow and opens its
`href` when pressed. A touch screen gets no shadow, and a tap opens it.
One roll in `eggOdds` (every `eggEveryMs`, only while it's on screen and moving) sends a few `comments` across under the main
picture. The layout is CSS (container queries): it shows and doesn't shift without JavaScript. The script draws the traces
(again only when the size changes) and runs the rules: off screen or in a background tab nothing moves; while an element
matching `pauseWhen` is visible everything stops; while `slowWhen` is on `<html>` everything slows to `slowPace`. Reduced
motion: the strips stand still, with no pulses and no comments. Its state is on the root as `data-hc-state`, and its speed as
`data-hc-pace` (1, `slowPace` or 0), which something moving in the slot can follow (FishingDeo does).

```astro
<HeroCarousel photos={[{ src: stripA.src, caption: 'Miku Expo' }, …]} comments={[{ text: 'huehuehue', keep: true }]}
  saveKey="hype-comments" previewParam="hue-egg">
  <Image src={king} alt="…" loading="eager" fetchpriority="high" />
</HeroCarousel>
```

| Prop | Default | |
|---|---|---|
| `photos` | (required) | `[{ src, caption?, group?, href? }]`, already sized (about 300 × 380), half in each strip. Shown twice for the loop; decoration (hidden from screen readers, the Tab key and the photo viewer), so what `href` opens must be reachable another way too. |
| `perGroup` | `0` | `0`: every photo, in order. A number: that many photos from each `group`, picked at random on every visit, groups in a random order (#542). The pool rides in the page as hidden text, so its captions are translated; a small inline script swaps the picks in before any photo loads. Without JavaScript, the first of each group shows. |
| `ratio` | `0.75` | The main picture's height ÷ width. |
| `speed` | `39` | The strips' speed, CSS pixels a second. `0` stands them still. |
| `pulsesPerSecond` | `3` | Light pulses sent along the traces a second. `0` for none. |
| `pulseSeconds` | `2.8` | How long one pulse takes to travel. |
| `tracesPerSide` | `5` | Traces on each side of the main picture. |
| `comments` | `[]` | `[{ text, tone?: 'teal' \| 'pink' \| 'gold', keep? }]`: the easter egg's words, kept in the page so they're translated (`keep` marks one `translate="no"`). Empty: no easter egg. |
| `eggOdds` | `39` | One roll in this many shows the comments. |
| `eggEveryMs` | `3900` | How often it rolls. |
| `commentSeconds` | `7` | How long a comment takes to cross. |
| `saveKey` | `''` | Local storage key counting how many times this browser saw the comments (`''` saves nothing). |
| `previewParam` | `''` | An address parameter that shows the comments at once (`?hue-egg`). |
| `pauseWhen` | `''` | A selector: while a visible element matches it, everything stops. |
| `slowWhen` | `''` | An attribute on `<html>`: while it's there, everything slows to `slowPace`. |
| `slowPace` | `0.12` | |
| `recheckOn` | `[]` | Events after which `pauseWhen` and `slowWhen` are checked again. |

Theme with `--hc-trace`, `--hc-trace-2`, `--hc-bg`, `--hc-card`, `--hc-text`, `--hc-pink`, `--hc-edge` (the border's
thickness) and `--hc-max` (the main picture's widest, 576px). On this site every number comes from `src/lib/motion.ts`, the settings the starfield shares.

## TimeKeeper

The #HusbandOutWorld Time Keeper (#550) on this site: a wrapper around the lore site's own component (HusbandOutWorld#216).
It writes one tag, and once that's on screen loads `time-keeper.css`, `time-keeper.js` and the page's language's
`time-keeper.<code>.html` (English otherwise) from `base`. Never edit those files: a new need is a new option in the lore repo.

```astro
<TimeKeeper base="/time-keeper/" style="--time-keeper-accent: #39c5bb;" />
```

| Prop | Default | |
|---|---|---|
| `base` | (required) | The folder with the lore site's files, ending in `/`. Here: `public/time-keeper/`, filled by `npm run time-keeper`. |
| `langs` | the 14 | The languages the folder has a `time-keeper.<code>.html` for; a page in one of them (its `<html lang>`) loads its own. |
| `place` | `"inline"` | `"inline"`: the watch sits where the tag is. `"corner"`: the bottom right corner, as on the lore site. |
| `align` | `"start"` | `"center"` centres an inline watch on its line (#552). The panel opens in the screen's corner either way, so no ancestor may carry a transform, filter, backdrop-filter or contain (they'd become its frame). |
| `lazy` | `true` | Nothing is fetched until the tag is on screen. |
| `style` | none | Theming: `--time-keeper-bg`, `-ink`, `-line`, `-accent`, `-muted`, `-link`, `-size`, `-gap`. |

One per page (the lore site's rule). It reads the device's clock and nothing else; it saves and sends nothing.

## PictureFolder

```astro
---
import PictureFolder from './reusable/PictureFolder.astro';
---
<PictureFolder title="My Pictures" status="11 pictures" pictures={[
  { id: 'mirror', file: 'just_woke_up.jpg', src: '/me.png', alt: 'Pixel Deo in a mirror', caption: 'Woke up like this.', note: 'Take 39.' },
]} />
```

One per page: it's the whole page. `pixels` keeps small drawings crisp. In OldPc's window it keeps its own Back and Forward, so
the visitor's Back button isn't filled up. Theme with `--folder-accent`. The old PC's pictures are drawn by
`pixel-deo/selfies.ts` with SurvivalScene's brushes; their words are in `content/old-pc/pictures.json`.

## DeadDeo

```astro
---
import DeadDeo from './reusable/DeadDeo.astro';
---
<DeadDeo label="Pixel Deo flat on his back, his soul floating away" />
```

| Prop | Default | What it does |
|---|---|---|
| `label` | none | What it shows, for screen readers. Without one it's decorative and hidden from them. |
| `class` | none | Extra class. |

Theming: `--dead-width` (default `15rem`). Put it on a dark background: the soul is pale. To use it in another repo, copy it with
`pixel-deo/dead.ts`, `pixel-deo/sprite.ts` and `pixel-deo/png.ts` (which needs `sharp`).

## OldPc

An old school PC that opens a website on a CRT monitor (#711). The mouse on its desk is the only way to point: where it sits
on its pad is where the pointer sits on the screen.

```astro
<OldPc src="/old-blog/" name="My old blog" address="http://deovandski.herokuapp.com" saveKey="old-pc" />
```

| Prop | Default | |
|---|---|---|
| `src` | (required) | The page to show. It must be on the same website: the drawn mouse can't reach into another one. |
| `name` | (required) | What its icon and its Start menu line say. |
| `address` | `''` | What the address bar shows before the page's own path. |
| `icon` | `"🌐"` | Its icon on the desktop and in the Start menu. |
| `hreflang` | none | The page's language when it's never translated (`"en"`), so translated pages still open it. |
| `more` | `[]` | More things to open: `{ src, name, icon, address, direct, hreflang }`, each an icon and a Start menu line. One window: opening one puts it in place of the other. |
| `os` | `"Miku OS"` | The operating system. |
| `user` | `"Deo"` | Who logs in. |
| `brand` | `"DEOTRON"` | The name on the monitor. |
| `bios` | made up | The lines of the BIOS screen; `{n}` counts up the memory. Never translated. |
| `label` | from `name` | What it is, for screen readers. |
| `direct` | `"Open this website without the PC"` | A link to the page itself, seen only with the keyboard or a screen reader. |
| `saveKey` | `''` | Local storage key for sound on or off (`''` saves nothing). |

- **The page can say where it is:** set `window.pcPage = { address, canBack, canForward, back(), forward(), home() }` and send
  a `pc:page` event on its window when it changes. The PC sends `pc:sleep` when it puts the page away (pause a video).
- **Tabs:** a link with `target="_blank"` to a page of the same website opens in a new tab of the PC's browser (up to four with
  the first; the oldest goes). A link to another website would still open a real tab, so send those to a page of your own,
  as My old blog does with `/old-pc/dead-link/`.
- **What the drawn mouse can press:** links, buttons, menus, checkboxes, lists and text fields. The page's `:hover` styles
  follow it. A frame inside the page (a video) can't be pressed again once it's playing.
- **Cost:** nothing runs and the page isn't fetched until the PC is on. The noises are made by the browser (Web Audio), so there
  are no sound files. They stop off screen and in a background tab.
- **Keyboard:** arrow keys move the mouse (Shift goes further), Enter or Space clicks, Page Up and Page Down scroll.
- **The times** of the startup are in `boot()` in `old-pc/pc.ts`.

Theme with `--pc-case`, `--pc-desk`, `--pc-pad`, `--pc-mouse`, `--pc-text` and `--pc-accent`.
