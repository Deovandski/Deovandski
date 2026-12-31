---
paths:
  - "content/i18n/**"
  - "scripts/i18n.mjs"
  - "src/pages/**/*.astro"
  - "src/scripts/**"
---
# Translations

## Translations (Chinese, Japanese, Portuguese, Spanish, Arabic, Korean, Malay, Thai, German, Vietnamese, Italian, French, Hindi, Indonesian)

The site is also published at `/zh/`, `/ja/`, `/pt/`, `/es/`, `/ar/`, `/ko/`, `/ms/`, `/th/`, `/de/`, `/vi/`, `/it/`, `/fr/`,
`/hi/` and `/id/` (#87), the same way as HusbandOutWorld (HusbandOutWorld#50), vraki-windows and the template. Claude writes the
translations ahead of time and commits them in `content/i18n/<lang>/`; English is the source. `scripts/i18n.mjs` (npm's
postbuild) translates the **built** pages, so tabs, components and data files need nothing special. How it works is at the
top of [scripts/i18n.mjs](../../scripts/i18n.mjs).

- **Astro's own markup doesn't count.** The generated style ids (`data-astro-cid-…`) are left out of a segment's hash and put
  back at build time, so moving a component or updating Astro keeps every translation (#627). Spaces do count: Astro keeps a
  line break in a component as a space, so write text and the tags inside it on one line, and keep `compressHTML: true`.
- **Translate only what changed.** Every segment is stored under a hash of its English, so unchanged English is never
  translated again. Never re-translate a segment that already has a translation, and never "improve" one unless Deo asks.
- **The loop:** `npm run build`, then `node scripts/i18n.mjs status`, then for each language
  `node scripts/i18n.mjs todo --lang ja > work.json` (add `--page contact/`, `--shared` or `--max-words 6000` to take a batch).
  Fill in each item's `"t"`, then `node scripts/i18n.mjs apply work.json`. Build again and look at the pages.
  `node scripts/i18n.mjs prune` drops translations whose English is gone; `rehash` re-keys them after a find/replace that
  touched the English.
- **When to translate:** not on every commit. English changes never wait for translations (untranslated text shows in
  English, marked `lang="en"`; the deploy's summary reports the gap and never blocks). Translate in batches, when asked;
  one PR per language.
- **Keep the HTML exactly.** Translate the visible text (and alt/title/aria-label text, plus the photo viewer's data-alt/data-date-label) only. Every tag, link and attribute
  in `"en"` must appear unchanged in `"t"` (`apply` warns when they differ). Don't translate URLs, file names, code,
  product names or `#HusbandOutWorld`.
- **Names are written by sound, never translated** (Deo's rule): katakana in Japanese; the closest-sounding spelling in
  Chinese, Korean, Arabic, Thai and Hindi; unchanged in the Latin-script languages. Real people and pets (Deovandski, Deo,
  Peeta, family and friends) stay in Latin letters. Follow `content/i18n/<lang>/glossary.json`; series names come from
  HusbandOutWorld's glossaries, so correct a name there and here together. The currency *balls* uses each language's word
  for ball (in the glossary).
- **Titles** in the top-39 lists, concerts and theater use the official local title (Deo, #87): movies and TV use the
  local title or stay English if there is none; anime keeps "Romaji (local title)", and Japanese shows the official
  Japanese title. **Every tab is translated**, Lust, Tattoo and Mentor included.
- **Variants:** Simplified Chinese, Brazilian Portuguese, Spain Spanish, Malaysian Malay, German (Germany, informal *du*),
  French (France), standard Indonesian, standard Hindi. Arabic is right to left (`dir="rtl"`): fix anything placed with
  left/right in the right-to-left block of `src/styles/global.css`. On right-to-left pages the build wraps every
  `#HusbandOutWorld` in the text in invisible left-to-right isolates (`isolateHashtags()` in `scripts/i18n.mjs`, #391), so the
  `#` stays in front; write the hashtag plainly in translations and leave the rest to the build.
- **Anything that must not be translated** gets `translate="no"`: Vraki-typeface text, names in a logo, code.
- **Text a script writes at run time** (game messages, counters) must be in the built page to be translated. Each reusable
  game keeps its words in a hidden `<div class="<name>__strings" hidden data-llms-skip>` of `<span data-k="key">` elements
  (with `{name}` slots) and reads them with a small `msg(key, vars)` helper; do the same for new script text (#234).
  Words that sit on every page but almost never show (the Miku banner, #623) also get `data-i18n-uncounted`: they're
  translated like the rest, but don't push small pages under the 90% below.
- **The banner** on translated pages comes from `content/i18n/<lang>/meta.json`: "AI-Translated to <language> from
  Original work by Deovandski", with a one-click English link.
- A language is offered to search engines (`hreflang`, the sitemap) and to the browser-language auto-select only once a
  page is 90% translated (`index_coverage` in `content/i18n/config.json`); until then its pages are `noindex`.
- **Adding a language:** create `content/i18n/<code>/meta.json` and `glossary.json` (copy another language's), add the code
  to `content/i18n/config.json`, then run the loop. Requests come in through a form (`.github/ISSUE_TEMPLATE/language-request.yml`), linked from Settings › "Want a language added?".
- `npm run dev` shows English only. Translated pages exist only after `npm run build`.
