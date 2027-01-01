// Takes the picture a shared link shows (#619): opens scripts/link-preview.html in Chrome and saves it as
// public/link-preview.jpg, 1200 x 630.
//
//   npm run link-preview
//   CHROME=/path/to/chrome npm run link-preview      when it doesn't find Chrome or Chromium by itself
//
// Shared links keep the old picture for a while: LinkedIn's Post Inspector (linkedin.com/post-inspector) fetches the new one.
// From Deovandski-repo-template (tools/link-preview.ts).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { pierPixels, still } from '../src/components/reusable/fishing-deo/still.ts';

const ROOT = path.join(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public', 'link-preview.jpg');
const MAX_KB = 300; // WhatsApp skips bigger ones

const chrome = [
  process.env.CHROME,
  'google-chrome',
  'chromium',
  'chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((c) => c && (/[\\/]/.test(c) ? fs.existsSync(c) : spawnSync(c, ['--version']).status === 0));
if (!chrome) throw new Error('No Chrome found. Say where it is: CHROME=/path/to/chrome npm run link-preview');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'link-preview-'));
const shot = path.join(temp, 'shot.png');
try {
  // The home page's fishing Deo, one second in, put into a copy of the page (<base> keeps its links to the fonts working).
  const pier = fs.readFileSync(path.join(ROOT, 'src', 'components', 'reusable', 'fishing-deo', 'pier.png'));
  const scene = await still(await pierPixels(pier), { at: 1, w: 148, h: 126, mid: 130 });
  const html = fs.readFileSync(path.join(ROOT, 'scripts', 'link-preview.html'), 'utf8');
  const page = path.join(temp, 'page.html');
  fs.writeFileSync(page, html.replace('<html lang="en">', `<html lang="en"><base href="${pathToFileURL(path.join(ROOT, 'scripts')).href}/" />`).replace('src="SCENE"', `src="${scene}"`));
  // Taken at twice the size, then made smaller, so the edges are smooth.
  const args = [
    '--headless',
    '--hide-scrollbars',
    '--allow-file-access-from-files',
    '--force-device-scale-factor=2',
    '--window-size=1200,630',
    '--virtual-time-budget=5000',
    `--user-data-dir=${path.join(temp, 'profile')}`,
    `--screenshot=${shot}`,
  ];
  if (process.getuid?.() === 0) args.push('--no-sandbox'); // Chrome refuses to start as root without it
  const run = spawnSync(chrome, [...args, pathToFileURL(page).href], { timeout: 60_000 });
  if (run.status !== 0 || !fs.existsSync(shot)) throw new Error(`Chrome took no picture (exit code ${run.status}).`);
  await sharp(shot).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile(OUT);
} finally {
  fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
}
const kb = Math.round(fs.statSync(OUT).size / 1024);
console.log(`public/link-preview.jpg: ${kb} KB`);
if (kb > MAX_KB) {
  console.error(`Over ${MAX_KB} KB: WhatsApp would skip it.`);
  process.exitCode = 1;
}
