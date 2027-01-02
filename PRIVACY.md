# Privacy

This website has no accounts, no ads, no analytics and no cookies. It doesn't send anything about you anywhere. What it
keeps, it keeps in your own browser. Settings › Master reset removes all of it, and so does clearing the site's data.

**Settings.** The Settings menu (the gear, top right) saves your Language, Text size and Vraki mode choices in your browser's local
storage, under `deovandski-site`, so they stick between visits.

**Games.** Games behind ▶ Play keep what's worth keeping (high scores, progress, their own settings) in local storage,
in this browser only: never in a cookie, never sent anywhere. Today that's:
- the paper plane's best distance (`paper-plane-best`);
- the Balls farm (`balls-farm`);
- the pixel pets (`pixel-pet:<name>`);
- Bateia's gold vial (the milligrams, pans and colors you've panned), your best recovery and whether you let it use your phone's motion (`bateia`; the motion sensors are read only while you pan, and nothing is sent);
- Cook the perfect egg's best rating per egg and its sound setting (`perfect-egg`);
- Temple Keeper's best week score and how many weeks you've played (`temple-keeper`; it reads the Biomarker Lab's own numbers and saves nothing about your body);
- Defuse the deck's best run, how many decks you've cleared and how many games you've played (`bomb-deck`);
- Concentration's best tries and time for each setting, how many games you've won, and the last settings you picked (`memory-match`);
- Stage Fright Karaoke's best score per song, difficulty and control, and its sound setting (`stage-karaoke`; when you sing into the microphone, your voice is only listened to by your browser to find its pitch: it is never recorded, saved or sent);
- Create-a-Spud's last spud (every slider and pick) and its name (`spud-creator`; the picture you download is made in your browser and never uploaded);
- the Holy Rite's best score and rank per path, and its sound setting (`holy-rite`);
- Whack-a-Miku's best score (`whack-a-miku`);
- Point and call's best shift and how many shifts you've played (`shisa-kanko`);
- Brain Chemistry's best score and how many games you've played (`brain-chemistry`);
- Sticky Note Madness's days you've cleared, the most seconds you had left on each, and how many games you've played (`sticky-notes`);
- Guess the macros' best round and how many rounds you've played (`macro-guess`);
- Deo vs. the Crowd's best streak and how many runs you've played (`deo-vs-crowd`);
- Would Deo eat it?'s best round and how many rounds you've played (`would-eat`);
- Where in the World Was Deo?'s best score (`where-was-deo`);
- Ice fishing's count of fish caught, the biggest one, and its Sound and Reverse scroll buttons (`ice-fishing`);
- Saturday Night Fever's best on-beat streak per routine and its music button (`saturday-night-fever`);
- Dino Ambush's rounds won and lost (`dino-ambush`);
- Type like a hacker's best words per minute and accuracy for 10, 20 and 30 words (`terminal-typer`);
- the old PC's sound setting, on or off (`old-pc`; My old blog on the Playground);
- the Field kit's marked spots (up to three, with their position, which never leaves your device) and a running timer (`field-kit`; the same save wherever the kit opens: Camping/Hiking's ▶ Play, the Playground, the survival guide and its power-save page);
- the death clock's date, only if you tick "Remember my clock on this device" on the Death tab's ▶ Play. Your answers (birthday, smoking, weight and the rest) are never saved or sent: the clock is worked out in your browser and forgotten when you leave (`death-clock`);
- how many times you've seen Deo ride a shooting star across the home page's sky, a number and nothing else (`shooting-deo`);
- how many times you've seen the hype comments ("huehuehue", "39!") drift under the King of Hues at the top of the home page, a number and nothing else (`hype-comments`);
- that fishing Deo already said "Howdy there partner!" to you at the top of the home page, so he says something else next time (`fishing-hello`);
- which of the banners for opening 10 and 20 different tabs you've already seen, so each shows only once; never which tabs you opened (`facet-milestones`);
- that the Lust tab already showed you one of its two banners, so neither shows again; it doesn't say which one (`lust-banner-seen`);
- the Tracker page's Inspection Check: the time you flipped each switch (doors, Peeta the cat, the oven, a light, the garage, water), for today and the 2 days before, one save per checklist; older days are deleted (`inspection-check:going-out`, `inspection-check:am-gym`, `inspection-check:sleep`);
- that the installed app already showed you the "survival guide works offline" note, so it shows only once (`survival-notice`).

Stats for nerds (Settings › DEBUG, `/debug/`) lists every one of
them, with what this browser holds for each.

**Where you came from.** A link with `?src=…` (like `?src=LinkedIn`) is remembered for the visit in session storage
(`src`), so the page can show or hide a few things for that audience. It's forgotten when you close the tab.

**Offline copies.** So the site (and the app, if you install it) opens without a connection, a service worker saves
copies of the home page and the Tracker, QR Code, Playground, Survival guide and Field kit power-save pages (in English, and in
your language when you read a translated page), with their styles, scripts and fonts, in your browser's Cache Storage, and the Time Keeper's files (its picture included) once you've opened it. Gallery photos and anything from other websites are never saved. The copies stay on your device.

**Videos.** Embedded YouTube videos load nothing from YouTube until you press play; then they play from
youtube-nocookie.com.

**My old blog.** The old PC on the Playground shows my 2016 website, which kept its videos on YouTube, some pictures on Imgur
and a slideshow on Google Slides. Each one is a plain box until you press it, and only then does your browser ask that
website for it. What you type into the old liftoff calculator stays on the page and is gone when you leave.

**Field kit.** The Field kit reads your position only when you press Get position (or Mark here), and the compass only
after you press Start. Where your browser shares it, the kit shows your battery level, to suggest Power save when it's
low. None of it is sent anywhere, and only the marked spots and a running timer are saved (above).

**Time Keeper.** The #HusbandOutWorld pocket watch (the Author tab's ▶ Play and the Playground) reads your device's clock
to light the half timehunk it is right now, and nothing else. Nothing is saved and nothing is sent. Its files are a copy
kept on this website, so opening it asks nothing of any other site; only its two links (How to read a Time Keeper,
#HusbandOutWorld) lead to www.husbandoutworld.com.

**Photo shoot.** The camera on the Photographer tab keeps the photos you take only in the open page, until you leave it.
Saving a photo or the roll (.zip) downloads it to your device. Nothing is stored in the browser or sent anywhere.

**GitHub trackers.** The four live GitHub trackers on the Tracker page (`/tracker/`, the GitHub card) ask GitHub's public API
(`api.github.com`) for my repositories, their latest builds on the main branch, their open issues and pull
requests (the GitHub Actions bot's have a tracker of their own), and their branches with the pull requests and commit counts that go with them, straight from your browser, but only when you press a
tracker's Fetch Latest Info. Before that, each tracker shows a copy of the same public data that GitHub made overnight
for this site, read from this website (`github-tracker.json`), so opening it asks nothing of GitHub. The Tracker link in the
header shows whether any of my repos has a failing build from a small file on this website (`github-builds.json`), read
when a page opens; that asks nothing of GitHub either. GitHub sees those requests like any visit to github.com (your connection's address and your browser); nothing else
is sent, and nothing is saved.

**Translation Trackers.** The Tracker page's third card shows how much of each of my sites is translated. It opens on a copy
made overnight, read from this website (`translation-tracker.json`). Only when you press its Fetch Latest Info does your
browser ask GitHub's public API (`api.github.com`) for my list of repositories, then each of my websites (on
`deovandski.github.io`, husbandoutworld.com and its subdomains, and this one) for its public build file (`stats.json`). They see those requests
like any visit; nothing else is sent, and nothing is saved.

**Stats for nerds.** The debug page (Settings › DEBUG, `/debug/`) shows what your browser tells the page about itself:
browser and device, screen, storage use, connection, page timings. It reads this only to show it to you on that page.
Nothing is saved and nothing is sent anywhere; the page only asks this website for its build file (`stats.json`) and
times three small requests to it.

The website is also offered in other languages. Those versions were translated ahead of time by AI (Claude) from the
English original and say so in a banner at the top.
