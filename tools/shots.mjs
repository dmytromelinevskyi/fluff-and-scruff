// The island's pictures for the site, drawn by the app itself: `node tools/shots.mjs [name…]`
// (`--places`: only measures the pictures that are there).
// Every tab in both languages and with both of them, Fluff and Scruff (his island is lit in the colour of his beer),
// then where the icons and tabs stand in them (`js/places.js`), so the clicks on the site always hit.
// Needs the app's repository next to this one with a debug build (`swift build`), ffmpeg and cwebp.
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { shots, stage, WIDTH } from './list.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const app = process.env.FLUFF_APP || join(root, '../Fluff-and-Scruff/.build/debug/FluffAndScruff');
if (!existsSync(app)) throw new Error(`No debug build of the app at ${app}`);
const only = process.argv.slice(2).filter((name) => name !== '--places'), measure = process.argv.includes('--places'), folder = mkdtempSync(join(tmpdir(), 'fluff-shots-'));
// On every picture it is about ten in the morning, whenever they are made: a power schedule at night has nothing left to tell.
const ahead = ((10 - new Date().getUTCHours() + 36) % 24) - 12, TZ = `Etc/GMT${ahead > 0 ? '-' : '+'}${Math.abs(ahead)}`;
const run = (file, args, env) => new Promise((done, fail) => execFile(file, args, { env: { ...process.env, TZ, ...env }, maxBuffer: 1e8 }, (error, out) => (error ? fail(error) : done(out))));

const jobs = [];
for (const [name, shot] of Object.entries(shots)) {
  if (shot.still || only.length && !only.includes(name)) continue;
  for (const lang of shot.langs || ['uk', 'en']) for (const who of ['fluff', 'scruff']) jobs.push({ name, shot, lang, who });
}
async function draw({ name, shot, lang, who }) {
  const file = `${name}-${lang}${who === 'scruff' ? '-scruff' : ''}`, png = join(folder, `${file}.png`);
  await run(app, shot.flag ? [shot.flag, png, ...(shot.after?.(lang, who) || [])] : ['--render-island', png, shot.tab], { ...stage(lang, who), ...shot.env });
  const crop = shot.crop ? ['-crop', ...shot.crop.map(String)] : [];
  await run('cwebp', ['-quiet', '-q', '88', '-m', '6', '-sharp_yuv', ...crop, png, '-o', join(root, 'assets/tabs', `${file}.webp`)]);
}
// The same for both of them: the Dock and the letter box.
for (const [name, args] of [['dock', (png) => ['--render-demo-dock', png]], ['box', (png) => ['--render-scene', png, 'box']]]) {
  if (measure || only.length && !only.includes(name)) continue;
  const png = join(folder, `${name}.png`);
  await run(app, args(png), stage('uk', 'fluff'));
  await run('cwebp', ['-quiet', '-q', '90', '-m', '6', png, '-o', join(root, `assets/${name}.webp`)]);
}
const queue = measure ? [] : [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { for (let job; (job = queue.shift());) await draw(job); }));

// ---- Where things stand, read from the pictures: the open section's pill and the chosen tab, in points ----
const placesFile = join(root, 'js/places.js');
const places = existsSync(placesFile) ? JSON.parse(readFileSync(placesFile, 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, '')) : {};
function row(pixels, y, fits) {
  // The first run; the letters in it leave small gaps, the next thing in the row stands further away.
  let from = -1, to = -1;
  for (let x = 0; x < WIDTH * 2; x++) {
    const at = (y * 2 * WIDTH * 2 + x) * 3;
    if (!fits(pixels[at], pixels[at + 1], pixels[at + 2])) { if (from >= 0 && x - to > 40) { if (to - from > 40) break; from = -1; } continue; }
    if (from < 0) from = x;
    to = x + 1;
  }
  return from < 0 || to - from < 40 ? null : [Math.floor(from / 2), Math.ceil(to / 2)];
}
for (const { name, shot, lang, who } of jobs) {
  if (shot.crop || shot.flag) continue;
  const png = join(root, 'assets/tabs', `${name}-${lang}${who === 'scruff' ? '-scruff' : ''}.webp`);
  const pixels = execFileSync('ffmpeg', ['-v', 'error', '-i', png, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1e9 });
  const pill = row(pixels, 5, (r, g, b) => Math.max(r, g, b) > 140 && Math.max(r, g, b) - Math.min(r, g, b) > 25);
  // The chosen tab is a little lighter than its row; what stands on the right belongs to the tab itself.
  const tab = row(pixels, 45, (r, g, b) => r > 48 && r < 90 && Math.max(r, g, b) - Math.min(r, g, b) < 12);
  ((places[lang] ??= {})[who] ??= {})[name] = { pill, ...(tab && tab[0] < 560 && name !== 'home' ? { tab } : {}) };
}
writeFileSync(placesFile, `// Made by tools/shots.mjs: where the open section and the chosen tab stand in every picture, in points.\nexport const places = ${JSON.stringify(places)};\n`);
console.log(`${jobs.length} pictures`);
