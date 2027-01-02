// For the tests only: lets Node import the site's own files (.ts, .astro, .md, pictures) as they are, without a build.
// Import this file first, then `await import('../src/…')`.
//
// Astro reads those files through Vite, which knows a few things Node doesn't. This teaches Node the same few:
//   - `import './x'` finds x.ts, and a .json file gives its parts by name
//   - import.meta.glob and import.meta.env.BASE_URL
//   - a picture is { src, width, height, format }: always 1200 x 800 here, as nothing opens it. astro-assets.mjs hands it on
//   - a .astro file is compiled by Astro's own compiler, and a .md file by its own Markdown (both come with Astro). Styles
//     and scripts are left out
//
// Every change to a .ts file keeps its length, so the coverage report still points at the right lines.
import fs from 'node:fs';
import { createRequire, registerHooks, stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transform } from '@astrojs/compiler-rs';
import { markdownToHtml } from 'satteri';
import { parse as parseYaml } from 'yaml';

export const ROOT = path.join(import.meta.dirname, '..', '..');
const SITE = 'https://deovandski.com';
const PICTURE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const OURS = /\.(ts|astro|md)$/;
const require = createRequire(import.meta.url);
/** A file as the repo names it, with forward slashes. */
const nameOf = (file) => path.relative(ROOT, file).split(path.sep).join('/');

// ---------------------------------------------------------------- what a file is once it's imported

const text = (file) => fs.readFileSync(file, 'utf8');
function picture(file) {
  const format = path.extname(file).slice(1).toLowerCase().replace('jpeg', 'jpg');
  return { src: `/${nameOf(file)}`, width: 1200, height: 800, format };
}
function markdown(file) {
  const { html, frontmatter } = markdownToHtml(text(file), {});
  return { html, frontmatter: frontmatter ? parseYaml(frontmatter.value) : {} };
}
function code(file) {
  if (PICTURE.test(file)) return `export default ${JSON.stringify(picture(file))}`;
  if (file.endsWith('.json')) {
    const parts = Object.entries(JSON.parse(text(file))).filter(([k]) => /^[a-z]\w*$/i.test(k) && k !== 'default');
    const named = parts.map(([k, v], n) => `const _${n} = ${JSON.stringify(v)};\nexport { _${n} as ${k} };`);
    return `export default ${text(file)};\n${named.join('\n')}`;
  }
  if (file.endsWith('.md')) {
    const { html, frontmatter } = markdown(file);
    return `import { createComponent, render, unescapeHTML } from ${JSON.stringify(RUNTIME)};
export const frontmatter = ${JSON.stringify(frontmatter)};
export const Content = createComponent(() => render\`\${unescapeHTML(${JSON.stringify(html)})}\`);
export default Content;`;
  }
  if (file.endsWith('.astro')) return compiled(file);
  return sameLength(stripTypeScriptTypes(text(file)));
}
const RUNTIME = pathToFileURL(require.resolve('astro/compiler-runtime')).href;
const sameLength = (ts) =>
  ts.replaceAll('import.meta.glob', 'globalThis.__glb').replaceAll('import.meta.env', 'globalThis.__en');
function compiled(file) {
  const { code, diagnostics } = transform(text(file), {
    filename: file,
    internalURL: RUNTIME,
    astroGlobalArgs: JSON.stringify(SITE),
    compact: true,
    resolvePath: (s) => s,
  });
  const wrong = diagnostics.find((d) => d.severity === 'error');
  if (wrong) throw new Error(`${file}: ${wrong.text}`);
  const glob = `((p, o) => globalThis.__glb(p, o, ${JSON.stringify(nameOf(path.dirname(file)))}))`;
  return sameLength(stripTypeScriptTypes(code).replaceAll('import.meta.glob', glob));
}

// ---------------------------------------------------------------- what Vite gives a page

globalThis.__en = { BASE_URL: '/', PROD: true, DEV: false, SITE };
globalThis.__glb = (patterns, { eager, query, import: part } = {}, from = '.') => {
  const inRepo = (p) => (p.startsWith('/') ? p.slice(1) : path.posix.join(from, p));
  const found = [patterns].flat().flatMap((p) => fs.globSync(inRepo(p), { cwd: ROOT }));
  const read = (file) => {
    if (query === '?url') return `/${nameOf(file)}`;
    if (query === '?raw') return text(file);
    const whole = require(file);
    return part ? whole[part] : whole;
  };
  const files = [...new Set(found.map((f) => path.join(ROOT, f)))].sort();
  return Object.fromEntries(files.map((f) => [`/${nameOf(f)}`, eager ? read(f) : async () => read(f)]));
};

// ---------------------------------------------------------------- how Node finds and reads the files

const ours = (url) => url?.startsWith('file:') && !url.includes('/node_modules/');
registerHooks({
  resolve(specifier, context, next) {
    const found = (url) => ({ url, format: 'module', shortCircuit: true, importAttributes: {} });
    if (specifier === 'astro:assets') return found(import.meta.resolve('./astro-assets.mjs'));
    if (specifier === 'ember') specifier = pathToFileURL(path.join(ROOT, 'src/scripts/ember2016.ts')).href;
    if (/[?&]astro&type=|\.css$/.test(specifier)) return found('site:nothing');
    if (!ours(context.parentURL)) return next(specifier, context);
    if (/^\.\.?\//.test(specifier)) {
      const url = new URL(specifier, context.parentURL);
      for (const end of ['', '.ts']) {
        const file = fileURLToPath(url) + end;
        if (fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return found(pathToFileURL(file).href + url.search);
      }
    }
    if (/\.json$/.test(specifier))
      return found(pathToFileURL(createRequire(context.parentURL).resolve(specifier)).href);
    return next(specifier, context);
  },
  load(url, context, next) {
    const js = (source) => ({ format: 'module', source, shortCircuit: true });
    if (url === 'site:nothing') return js('');
    if (!url.startsWith('file:')) return next(url, context);
    const file = fileURLToPath(url);
    if (file.endsWith('.css')) return js('');
    if (url.endsWith('?inline')) return js(`export default 'data:;base64,${fs.readFileSync(file, 'base64')}'`);
    // A package reads its own .json files its own way; `format` is only set when the site asked for one.
    if (file.endsWith('.json') ? context.format === 'module' : ours(url) && (OURS.test(file) || PICTURE.test(file)))
      return js(code(file));
    return next(url, context);
  },
});

let runs = 0;
/** Runs a page's script from the top, each time anew, as opening the page does: `await run('src/scripts/settings.ts')`. */
export const run = (file) => import(`${pathToFileURL(path.join(ROOT, file)).href}?run=${++runs}`);

/** The HTML a component or a page makes, from the file itself, so a test and the site can't disagree about it. */
export async function html(component, props = {}, slots = {}) {
  const { experimental_AstroContainer: Container } = await import('astro/container');
  const { default: part } = await import(pathToFileURL(path.join(ROOT, component)).href);
  return (await Container.create({ astroConfig: { site: SITE } })).renderToString(part, {
    props,
    slots,
    partial: true,
  });
}
