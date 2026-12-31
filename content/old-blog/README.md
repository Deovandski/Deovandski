# My old blog

Deo's website from 2016, from [deo-embercli-website](https://github.com/Deovandski/deo-embercli-website). It runs on the old
PC on the Playground (#711) and at `/old-blog/`.

**`app/` and `assets/` are the original files. Never edit them.** Typos and dead links included: it's how the site was.

| What | |
|---|---|
| `app/templates`, `app/controllers`, `app/router.js`, `app/routes`, `app/helpers` | The pages (Handlebars) and what they work out (Ember). `src/scripts/oldBlog.ts` draws them and `src/scripts/ember2016.ts` stands in for the few parts of Ember they use, so Ember itself isn't needed. |
| `app/styles` | The original Sass. |
| `blog.css` | Made from `app/styles` (below). |
| `assets/` | The two pictures the old repo had. |
| `images/` | Copies of the pictures Deo made for the old site and kept on Imgur, named like there (`AbCd123.webp`): his Kerbal Space Program shots, tutorial screenshots, diagram, banner and photo. A copy added here is used by itself. |
| `fonts/` | Orbitron and Poiret One, which the old site took from Google Fonts. Both SIL Open Font License 1.1. |

**Changed on the way to the screen, never in the files:**

- Videos, the slideshow and the 8 pictures other people made (four Miku wallpapers, a job chart, the Koala app, the CSS and Sass logos)
  load only when pressed, from where they were. Several of the videos are gone from YouTube.
- Links to other websites go to a page that says the link is dead (`/old-pc/dead-link/`, #719), in a tab of the old PC's own
  browser. Many of them are gone or belong to a scam by now, so none is opened. The address it had is shown there.
- The liftoff calculator added engines one by one until the ship lifted off, which froze the page for a very heavy ship. The
  same number now comes from one division.

**How `blog.css` was made:** `app/styles` and Bootstrap 3 (`bootstrap-sass` 3.3.6) compiled with `sass` 1.32.13, then PurgeCSS
took out what no template uses. The Google Fonts import, Bootstrap's icon font and its print styles were left out, and the four
Imgur backgrounds became variables (`--bg-…`) that `src/scripts/oldBlog.ts` fills from `images/`.
