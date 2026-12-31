// The Translation Trackers' nightly copy (Tracker page, #650): how much of each of Deo's sites is translated. The deploy runs
// this before the build, every night and on every push to main, and writes public/translation-tracker.json, which the
// reusable TranslationTracker reads the first time it shows. Its Fetch Latest Info button asks the sites live.
//
//   GITHUB_TOKEN=… node scripts/translation-tracker.mjs [out]    default out: public/translation-tracker.json
//
// Which sites: nobody lists them. It goes through every repo Deo owns (forks and archived ones left out), keeps the ones
// with a website (GitHub Pages) and reads each one's stats.json, the build facts behind its /debug/ page. A site that
// follows this one's translation pattern has `i18n.languages` in there, with a percent per language; one that doesn't is
// left out. So a new repo made from the template shows up by itself the night after its first deploy.
//
// One GitHub call (the repo list) and one request per website. This site's own numbers come from its live copy too, so
// they're the ones from the deploy before. With no token, or when GitHub fails, it writes nothing: the build goes on and
// the tracker starts empty. The reusable TranslationTracker finds and reads the sites the same way: change them together.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const USER = 'Deovandski';
const OUT = resolve(process.argv[2] || 'public/translation-tracker.json');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
const az = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });

if (!token) {
  console.log('translation-tracker: no GITHUB_TOKEN, no nightly copy (the tracker fetches live instead).');
  process.exit(0);
}

async function repos() {
  const out = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://api.github.com/users/${USER}/repos?type=owner&sort=full_name&per_page=100&page=${page}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText} for the repo list`);
    const data = await r.json();
    out.push(...data);
    if (data.length < 100) break;
  }
  return out.filter((r) => !r.fork && !r.archived && r.has_pages).sort((a, b) => az(a.name, b.name));
}

/** GitHub writes a new custom domain as http://, which a page on https can't fetch. */
const secure = (url) => url.replace(/^http:/, 'https:');

/** Where a repo's website may be: the address on the repo's page (a custom domain), then GitHub's own. */
function addresses(repo) {
  const list = [`https://${repo.full_name.split('/')[0].toLowerCase()}.github.io/${repo.name}/`];
  if (/^https?:\/\//.test(repo.homepage ?? '')) list.unshift(secure(repo.homepage).replace(/\/*$/, '/'));
  return [...new Set(list)];
}

/** The site's numbers, null when it isn't a translated site, or an error when no address answered. */
async function read(repo) {
  let error = null;
  for (const url of addresses(repo)) {
    try {
      const r = await fetch(`${url}stats.json`, { signal: AbortSignal.timeout(20_000) });
      if (r.status === 404) continue; // a website without stats.json
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      const stats = await r.json();
      const languages = (stats.i18n?.languages ?? []).filter((l) => typeof l.percent === 'number');
      if (!languages.length) continue;
      return {
        repo: repo.name,
        html_url: repo.html_url,
        url: secure(r.url).replace(/stats\.json$/, ''), // after any redirect to a custom domain
        built: stats.code?.builtAt ?? null,
        words: stats.i18n.english?.words ?? null,
        languages: languages.map(({ code, name, percent }) => ({ code, name: name ?? code, percent })),
      };
    } catch (e) {
      error = e;
    }
  }
  if (error) throw error;
  return null;
}

async function main() {
  const withSite = await repos();
  const results = await Promise.all(
    withSite.map(async (repo) => {
      try {
        return await read(repo).catch(() => new Promise((r) => setTimeout(r, 3000)).then(() => read(repo))); // one more try
      } catch (e) {
        console.log(`translation-tracker: ${repo.name} didn't answer (${e.message}).`);
        return { repo: repo.name, html_url: repo.html_url, failed: true };
      }
    }),
  );
  const found = results.filter(Boolean);
  const sites = found.filter((s) => !s.failed);
  const failed = found.filter((s) => s.failed).map(({ repo, html_url }) => ({ repo, html_url }));
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify({ version: 1, user: USER, fetched: new Date().toISOString(), sites, failed })}\n`);
  console.log(`translation-tracker: ${withSite.length} websites, ${sites.length} translated, ${failed.length} didn't answer → ${OUT}`);
}

main().catch((e) => {
  // A warning on the deploy's run, not a failure: the site still builds, and the tracker fetches live.
  console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}translation-tracker: no nightly copy (${e.message}).`);
  process.exit(0);
});
