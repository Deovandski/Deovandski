---
paths:
  - "public/link-preview.jpg"
  - "scripts/check-text-sizes.mjs"
  - "scripts/link-preview*"
  - "src/components/**"
  - "src/layouts/**"
  - "src/pages/404.astro"
  - "src/scripts/settings.ts"
  - "src/styles/**"
---
# The parts every page has

## Text sizes

Deo, 2026-12-21: the D&D tab's new intro came out bigger than the text that opens other tabs, so "put up a rule to prevent
that from happening again". Text sizes come from the scale in `src/styles/global.css` (`--step--1` to `--step-4`), and the
same kind of text is the same size on every tab and page.

- **A tab's intro and story text is body size** (`--step-0`, the body's own size): the paragraphs that open a tab, a
  `Sections` file's `>` intro, a `.story`. Don't give it a font-size of its own; colour, weight or a callout class
  (like the Developer tab's headline) is how a line stands out.
- **A page's lede, the line under its h1, is `--step-1`** with `line-height: 1.45`: Contact, Facet Charts, Playground,
  Survival, Tech Specs and Tracker all match.
- **Name them so the check sees them:** a class for intro or story text ends in `intro` or `story`, and one for a page's
  lede ends in `lede`.
- **Checked on every build:** `scripts/check-text-sizes.mjs` (npm's prebuild, or `npm run check:text`) reads every
  `<style>` block under `src/` and stops the build when one of those classes gets another size. A deliberate exception
  carries `/* text-size: ok */` in its rule, with the reason beside it, and needs Deo's OK.

## Website settings

The gear (top right of the header, `src/components/SettingsMenu.astro`) opens Settings: **Language**, "Want a language
added?" (the form in `.github/ISSUE_TEMPLATE/language-request.yml`), **Vraki mode** (the English page in the Vraki script, like husbandoutworld.com; it's off on translated pages,
because the Vraki script spells English letters), **App** (the Install app button, `src/components/reusable/InstallApp.astro`, #292, and, inside the installed app, **Share this page**, `src/components/reusable/SharePage.astro`, #452), **Text size** (#724:
13 to 23, 17 is normal; bigger ones made phones scroll sideways; it scales the page's `rem`, so write text sizes in `rem` or `--step-*`, not in px), **Stats for nerds**: a black
DEBUG button (green text) that opens `/debug/` (see [debug-page.md](debug-page.md)). The × at the top right closes the menu (there is no Done button),
and so does Esc. Last comes **Master reset** (see [saves.md](saves.md)). `src/scripts/settings.ts` saves the choices in `localStorage` under
`deovandski-site` (`lang`, `size`, `vraki`); the inline script in `Base.astro` applies them before the page paints. The Multilingual
tab's columns pick a language (or Vraki mode) too, with a cyan box on the current one. Add more settings to the same menu
and the same storage key.

## Link previews (#619)

A shared link shows the page's title and description over one picture, `public/link-preview.jpg` (1200 × 630, under 300 KB), from
the `og:` tags in `Base.astro`.

- **Change the picture** in `scripts/link-preview.html`, then `npm run link-preview`, never in the JPEG.
- **A page with a picture of its own** passes `image={{ src: '/my-preview.jpg', alt: '…' }}` to `Base`: same size, in `public/`.
- **Translated pages** keep the picture; the title, description, address and the picture's alt text are theirs.

## Page not found (/404.html, #618)

GitHub Pages answers every address that doesn't exist with one file, `/404.html` (`src/pages/404.astro`): pixel Deo shrugging
(the reusable `ShrugDeo`), a way home and one to the Playground.

- **Links start at the root** (`url()`), since the page shows at any address, however deep.
- **Languages:** `scripts/i18n.mjs` writes `/<lang>/404.html` too, but GitHub never serves those by itself. For an address inside a
  language, the page's script fetches that language's copy and swaps the words in, once it's 90% translated.
- **Never indexed,** and left out of `sitemap.xml` and `llms.txt`.
