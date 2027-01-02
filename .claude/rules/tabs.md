---
paths:
  - "scripts/check-tab-links.mjs"
  - "src/components/*Facet.astro"
  - "src/components/HomeFacets.astro"
  - "src/components/TabFacets.astro"
  - "src/lib/facets.ts"
  - "src/lib/tabLinks.ts"
  - "src/pages/[[]facet[]].astro"
  - "src/pages/facet-charts.astro"
  - "src/pages/index.astro"
---
# The facet tree and its tabs

## Tab order: A to Z

The facet tree is in alphabetical order at both levels (#280): the branches (Craft, Explorer, Front Row, Hearth,
Philosophy, Play) and the tabs inside each branch.

- **Sub-tabs are A to Z too,** under their tab, by the same rule.
- **It goes by the English label,** ignoring case, accents, emoji and punctuation ("D&D" sorts as "dd"). A label in
  another script sorts by its `sortAs` (`初音ミク` sorts as "Hatsune Miku").
- **The code sorts the tree** (`byAlpha` in `src/lib/facets.ts`), so a new tab or branch only needs its entry in
  `facets` and `branches`. Still write the entries there in A to Z order, so the lists read the same as the site.
- **Renaming a tab can move it.** That's expected; don't reorder by hand or pin a tab to a spot.
- Translated pages keep the English order.

## Tab links

A tab's link buttons (profiles, projects, trackers) live in one **Links** box, opened from the tab's header, never as
loose buttons in the tab (#260).

- **The header** is the breadcrumb (`src/components/reusable/Breadcrumb.astro`), with no title under it (#264): its last
  item names the tab. It stays on one line, shrinking its text down to 11px and then cutting it with "…" (#266).
  ▶ Play, Links and ⇄ Facets (links to other tabs, see "Links between tabs", #548) sit at the right end of the
  breadcrumb's row on desktop (the left end in Arabic).
- Put a `LinksMenu` (`src/components/reusable/LinksMenu.astro`) with `toggle="external"` at the top of the tab's panel,
  after its `GimmickPlay` if it has one. The **Links** button, right of ▶ Play, opens the box under the header, like
  Play's box. It starts closed on every visit.
- **Every tab shows ▶ Play, Links and ⇄ Facets** (#262, #548). A tab with no gimmick, no links box or no links to other
  tabs gets that button disabled (faded), so every tab's header looks the same. On phones (640px and narrower) the three
  buttons sit in a row under the breadcrumb, each centred in a third of the header's width.
- Build the box from `items`: groups of buttons (`style: 'primary'`, filled, for the main links; `'secondary'`,
  outlined, for the rest) and separators between them (`{ separator: 'Heading' }`, or `{ separator: true }` for a
  plain line). The link list itself lives once, at the top of `src/components/HomeFacets.astro` (like `devLinks`), or in the
  tab's own data.
- A box can also hold its own layout in `LinksMenu`'s slot instead of button groups: Death and Mentor put their
  "Shoulders I stand on" reading list there, as a `SourceList` (#268); Aviation and Tattoo put one after their buttons.
- **Links in the text go in the box too** (#328): a link written into a tab's text (Markdown or HTML) moves to its Links
  box, and the text keeps the words. Cards and buttons stay where they are; links to other tabs go in the ⇄ Facets box (#499,
  #548); crisis helplines (Death's 988 and findahelpline.com) stay in plain sight in the text.
- Today: AuDHD, Software Developer, Author, Gamer, Influencer, Musician, Anime, BOTW, Death, Mentor, Lust, D&D, Movement, Biomarker Lab, Aviation, Traveler, Tattoo, Fishing, Foodie, Photographer, Cooking, Family, Concert, Project Management, Camping/Hiking, Painting/Drawing, Multilingual, Potato, Board Games, Card Games, Theater & Opera, Churrasco, Pets, Life Architect, 初音ミク and Game Developer: every tab. Deo's Claude profile is in three of them (Software Developer, Game Developer, Project Management) and on Contact, from one address in `src/lib/claudeProfile.ts` (#655). Life Architect's holds the research behind its life hacks as text lists (`SourceList`), one under a divider per hack ("#3 - Shisa Kanko", "#6 - Energy Bandwidth"), from `content/hacks/<hack>-sources.md` (#462, #481), and the Tracker page under "#4 - Externalize your conscience" (#554). Elsewhere (another page or repo) `toggle="own"` gives the box its own Links button.

## Links between tabs (#475, #499, #548)

Every link from one tab to another lives in the tab's **⇄ Facets** box, with one look, from one list.

- **One list:** `src/lib/tabLinks.ts` (`TAB_LINKS`): `{ from, to, hash?, lead, after? }`, grouped by `from`, A to Z. Every
  ⇄ Facets box, the Facet Charts page and the build check read it. A tab can point to as many tabs as it likes, one entry
  per target.
- **Every link goes both ways** (Deo, #560: "Make sure the facet chart is always synched"). Adding X → Y means adding Y → X
  in the same PR, with its own lead from Y's side. Then every pair shows ⇄ and Facet Charts shows each tab on both sides.
  The build stops on a line with no line back.
- **The box:** the **⇄ Facets** button in the tab's header, right of Links, opens it under the header, like the Links box
  (Deo, #548). It's `<TabFacets from="cooking" />` (`src/components/TabFacets.astro`, a `LinksMenu` with `kind="facets"`),
  placed once in each panel, right after its `LinksMenu`. Each target is a divider whose heading is *icon · tab name* (the
  link, ⇄ for a pair), with the words under it: `lead`, then `after`. Targets go A to Z by name. No More button: everything
  shows once the box is open. A tab with no entries gets the button faded, like Links.
  - The **icon and the name come from the facet tree** (`src/lib/facets.ts`): the target's own icon, and its name exactly
    as the tree shows it, as the link. Never "Gamer tab", never a full URL; a renamed tab updates every entry by itself.
  - **`hash`** opens a spot inside the target instead of its top: a pet (`#pets-peeta`), a view (`#biomarkers-exercise`),
    a life hack (`#hacks-calendar-bound`).
  - The **lead** is short, in Deo's voice, taken from his own words on the tab, and ends with ":", "?", "!" or "." (a closing
    ":" shows as "."). `after` is a sentence or three more, never a second link.
  - **Pairs** (two tabs pointing at each other) are worked out from the list and show ⇄ on both entries (#491).
  - Until #548 these were see-also lines in each tab's text (`TabSeeAlso`, with placement rules); the box made those rules
    unnecessary. The reusable `SeeAlso` stays in `src/components/reusable/` for other repos, unused here.
- **No links inside the text** (#499): a sentence in a tab's story that names another tab keeps its words, unlinked, and the
  link becomes an entry in the ⇄ Facets box whose lead borrows those words. The only exceptions: the AuDHD tab, which
  gathers what the other tabs tell, so each line of its wiring, timeline and patches ends in a chip to the tab it comes
  from (`FacetLink`, #740, from the proposal Deo approved), and its map of both sides links every tab it pairs with (`HubMap`,
  from `content/audhd/sides.json`: a new pair with AuDHD needs a side there); links inside a game (the
  Ursu Sintasus easter egg's "More of my games on the Gamer tab", which also shows on the Playground), the Links box and
  the breadcrumb.
- **← Back to …:** a tab opened from a ⇄ Facets entry shows a "← Back to 📣 Influencer" chip under its header, until the
  visitor goes elsewhere. It goes back to that tab, opens its ⇄ Facets box again and puts the link they clicked in the
  middle of the screen. While it shows, the tab's own entry back to that tab is hidden (and the button fades if that was
  its only one, #495). Nothing is saved (HomeFacets' script, `back`; its words are `data-back-label`, #491).
- **Facet Charts** (`/facet-charts/`, `src/pages/facet-charts.astro`, #499; in the header after Tech Specs, #505): every tab on the left and on the right, a curve
  for each line in `TAB_LINKS`; pick a tab to light up where it leads or what leads to it. Drawn by the reusable `LinkMap`.
- **Checked on every build:** `scripts/check-tab-links.mjs` (npm's postbuild) stops the build if a line in `TAB_LINKS` isn't
  in its tab's ⇄ Facets box exactly once (or an entry isn't in the list), an entry breaks the shape (one link, in its
  divider, to a tab or a spot in it, named and iconned like the tree), ⇄ doesn't match the list, an old see-also line is
  back in a tab's text, or any link inside a tab goes to a tab, option or heading that doesn't exist. Old links in the
  `renamed` map in HomeFacets count as existing.
- Today: 180 entries, 90 pairs, every link both ways (#740: AuDHD pairs with 19 tabs, the most of any; #738: Gym and Cycling became Movement, so the Gym pairs below are Movement's now; #606: Traveler pairs with Mentor, Death and Life Architect, Photographer with Painting/Drawing, Musician with Game Developer; #604: Influencer pairs with Author, Death, Family, Game Developer, Gym, Software Developer and Traveler; #579: Theater & Opera's first, with Author, Death, Family, Gamer, Influencer, Mentor, Musician and Traveler, and Author with Family; #601: Project Management pairs with Author, Death, Software Developer, Game Developer, Mentor and Tattoo through its Prototyping section; #560: the 15 one-way links got their lines back; Life Architect and Aviation, #554; 初音ミク pairs with Mentor, Death and Life Architect, #531, and with Software Developer, Gamer, Gym and Painting/Drawing, #533; Lust pairs with Anime, Author and Gym, #537, #560); the full map is on `/facet-charts/`, linked from Tech Specs' "big picture" spec (#501).

## Sub-tabs (the tree's third level)

A tab that shows one of two or more lists gets **sub-tabs** in the facet tree, not a switch inside the tab (#296): Seen live | Wishlist on Concert,
Participated | Seen live | Wishlist on Theater & Opera (#579), Movies | TV shows on Potato. (Board/Card Games, Developer and Management were split into tabs instead in
#459 and #461, so every branch has 6.)

- **Data:** list them in the tab's entry in `facets` (`src/lib/facets.ts`) as `subs: [{ id, icon, label, hash }]`, 2 to
  6 of them. `hash` is the link that opens one (`#potato-movies`). Exactly one uses the tab's own link (`#potato`): it opens
  when the tab does, unless the visitor already picked another one on this visit. The build stops if these rules break.
- **Panels:** inside the tab's panel, one `<div id="<tab>-<sub>" role="region" aria-labelledby="sub-<tab>-<sub>" data-sub-panel>`
  per sub-tab, `hidden` on all but the default. The tab's ▶ Play and Links stay at the tab level, shared by its sub-tabs.
- **How it looks:** on desktop a row of smaller nodes hangs from the tab on its own wire; on phones the sub-tabs are a third
  indent on a pink rail. A tab with sub-tabs shows "N sub-facets" under its name, like a branch's "N facets". The breadcrumb gains a fourth item.
- **Phones fold the tree** to the open path (its branch, the tab and its sub-tabs) whenever a tab is open; pressing the
  branch shows the rest again, and pressing it once more folds everything up.
- `PillSwitch` (#272) is still the switch *inside* a component, like the Biomarker Lab's views in `MetricLab`.

## Tabs load when they open

Every tab is its own page, `/gamer/`, `/cooking/`… (`src/pages/[facet].astro`, #406): the facet tree with that one tab open
and its panel built in, indexed, shareable and working without JavaScript. The home page carries every panel empty, holding
only a link to its page (`PanelLink`), and fetches the panel from there the first time the tab opens (`loadPanel()` in
`src/components/HomeFacets.astro`). That took the home page from 278 KB of HTML and 147 KB of scripts (gzipped, as
`npm run perf` counts them) to 17 KB and 14 KB.

- **One source:** the tree and every panel live in `src/components/HomeFacets.astro`; `index.astro` adds the hero photo
  and renders it with every panel empty, a tab's page renders it with `only` set to that tab. Facets and branches are in
  `src/lib/facets.ts`.
- **Links:** `/#gamer`, `/#gamedev`, `/#aviation-play` and a link to something inside a tab (`#biomarkers-exercise`,
  `#gamer-roguelites`) still work on the home page: the tab loads first, then the option is picked or the heading
  scrolled to. On a tab's page, opening another tab moves the address to the home page's (`/#cooking`).
- **Scripts come with the panel** (Astro writes each component's `<script>` where the component is used) and run once it's
  in place; the tree's events (`tabchange`, `facetopen`, `gimmick:open`, `switch:select`) wait until then. A component
  used by more than one tab must be safe to start again: an **inline** script runs again for every tab that brings it,
  so it skips elements it already set up (a `data-…-ready` mark), and adds a page-wide listener only once (SeeAlso's More
  listener marked `<html data-see-also-ready>`, #520: two listeners open and shut a box in one click); a script **from a file** runs only once per page, so
  it also sets up what arrives later on `panel:loaded` (an event the panel sends, bubbling, once its scripts have run),
  as `GimmickPlay` and `LedMatrix` do. Never let a component's script depend on another tab being on the page.
- **No `<noscript>` comes along** (#518): the fetched page is parsed with scripting off, so its `<noscript>` blocks would
  turn into live markup and their no-JavaScript styles would apply to the whole home page (#518 found it through the old
  see-also lines' More text). `loadPanel()` drops them before the panel goes in.
- **Offline:** a tab opened once is saved like any page (`public/sw.js`), so it opens again with no signal; one never
  opened shows its link.
- **Budgets:** the tab pages share the `tab` budget in `perf-budget.json`.
