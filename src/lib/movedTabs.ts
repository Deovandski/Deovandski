// Tabs that became part of another one. Their old pages (/gym/, /cycling/) forward to the new one (src/pages/[moved].astro).
// Their old links on the home page (#gym, #cycling-peeta) are in the `renamed` map in src/components/HomeFacets.astro.
//
// from   the old tab's id: its page's address.
// to     the tab it's in now.
// hash   where in that tab it lands. Leave it out for the top.
export const MOVED_TABS: { from: string; to: string; hash?: string }[] = [
  { from: 'cycling', to: 'movement', hash: '#movement-cycling' },
  { from: 'gym', to: 'movement' },
];
