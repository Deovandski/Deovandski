// The AuDHD tab's map: which facets hang off the autistic side and which off the ADHD side. The lists are in
// content/audhd/sides.json; a facet on both lists is drawn on both sides. The facets themselves are the ones the tab
// pairs with in src/lib/tabLinks.ts, so a new pair stops the build until it has a side too.
import sides from '../../content/audhd/sides.json';
import wiring from '../../content/audhd/wiring.json';
import { byAlpha, facetById } from './facets';
import { TAB_LINKS } from './tabLinks';

export interface SideFacet {
  id: string;
  icon: string;
  label: string;
  href: string;
}
export type Sides = { autistic: string[]; adhd: string[] };

const pairs = new Map(TAB_LINKS.filter((l) => l.from === 'audhd').map((l) => [l.to, l.hash ?? `#${l.to}`]));
const tabOf = (hash: string) => hash.slice(1).split('-')[0];
// The panels in "The wiring", in their order: the autistic side, the inner council, the ADHD side.
const [autisticPanel, , adhdPanel] = wiring.sides;
const inPanel = (panel: (typeof wiring.sides)[number]) => panel.lines.flatMap((l) => (l.to ? [tabOf(l.to)] : []));

/** Both sides' facets, A to Z by name, each with its link. Stops the build when the lists and the tab's links disagree. */
export function audhdSides({ autistic, adhd }: Sides = sides): { autistic: SideFacet[]; adhd: SideFacet[] } {
  const placed = new Set([...autistic, ...adhd]);
  const problems = [
    ...[...pairs.keys()].filter((id) => !placed.has(id)).map((id) => `"${id}" pairs with AuDHD but has no side`),
    ...[...placed].filter((id) => !pairs.has(id)).map((id) => `"${id}" isn't paired with AuDHD in src/lib/tabLinks.ts`),
    ...inPanel(autisticPanel)
      .filter((id) => !autistic.includes(id))
      .map((id) => `"${id}" is in the autistic panel but not on that side`),
    ...inPanel(adhdPanel)
      .filter((id) => !adhd.includes(id))
      .map((id) => `"${id}" is in the ADHD panel but not on that side`),
    ...[autistic, adhd].flatMap((list) =>
      list.filter((id, i) => list.indexOf(id) !== i).map((id) => `"${id}" is twice on one side`),
    ),
  ];
  if (problems.length) throw new Error(`content/audhd/sides.json: ${problems.join('; ')}.`);
  const side = (ids: string[]) =>
    ids
      .map((id) => facetById.get(id)!)
      .sort(byAlpha)
      .map(({ id, icon, label }) => ({ id, icon, label, href: pairs.get(id)! }));
  return { autistic: side(autistic), adhd: side(adhd) };
}

/** The two sides' names, the same words as the panels' titles. */
export const sideTitles = { autistic: autisticPanel.title, adhd: adhdPanel.title };
