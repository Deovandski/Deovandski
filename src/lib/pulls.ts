// Every data pull (#401): numbers copied from one of Deo's accounts into a file in this repo, by a script run by hand (GitHub's runs itself on the deploy, #685).
// The list lives once, in content/data-pulls.json, read by the Tech Specs page (a card per pull), scripts/stats.mjs
// (the dates on /debug/) and DATA-PULLS.md (links). This file adds types and each pull's date, read at build time.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import list from '../../content/data-pulls.json';

export type Pull = {
  id: string;
  name: string;
  icon: string;
  tabs: { id?: string; name: string; href?: string }[]; // href: a page that isn't a tab (the Tracker)
  source: string;
  command: string;
  where: string;
  keeps: string;
  never: string;
  writes: string[];
  date: { file: string; field: string; slice?: number };
  docs: string;
};

/** The repo on GitHub, for links to a pull's files and steps. */
export const REPO = 'https://github.com/Deovandski/Deovandski';

/** The day the pull's file says it was refreshed, or null when the file or field is missing. */
function pulledOn(p: Pull): string | null {
  try {
    const raw = JSON.parse(readFileSync(resolve(p.date.file), 'utf8'))[p.date.field];
    if (typeof raw !== 'string') return null;
    return p.date.slice ? raw.slice(0, p.date.slice) : raw;
  } catch {
    return null;
  }
}

export const PULLS = (list.pulls as Pull[]).map((p) => ({ ...p, pulled: pulledOn(p) }));
