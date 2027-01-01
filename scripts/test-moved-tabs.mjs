// The old tab pages (src/lib/movedTabs.ts) forward to tabs that exist, and never take the address of one.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { facets } from '../src/lib/facets.ts';
import { MOVED_TABS } from '../src/lib/movedTabs.ts';

const ids = new Set(facets.map((facet) => facet.id));

test('every moved tab forwards to a tab that exists', () => {
  for (const moved of MOVED_TABS) assert.ok(ids.has(moved.to), `${moved.from} forwards to ${moved.to}, which is no tab`);
});

test('no moved tab has the address of a tab that exists', () => {
  for (const moved of MOVED_TABS) assert.ok(!ids.has(moved.from), `${moved.from} is still a tab`);
});
