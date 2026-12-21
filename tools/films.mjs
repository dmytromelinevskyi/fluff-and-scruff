// The site's films, drawn by the app frame by frame: `node tools/films.mjs [name…] [uk|en] [fluff|scruff]`.
// About a minute for one language. Needs the same as tools/shots.mjs, with ffmpeg's libx264.
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { films, stage } from './list.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'assets/films');
const app = process.env.FLUFF_APP || join(root, '../Fluff-and-Scruff/.build/debug/FluffAndScruff');
if (!existsSync(app)) throw new Error(`No debug build of the app at ${app}`);
const asked = process.argv.slice(2), pick = (all) => { const some = all.filter((item) => asked.includes(item)); return some.length ? some : all; };
const run = (file, args, env) => new Promise((done, fail) => execFile(file, args, { env: { ...process.env, ...env }, maxBuffer: 1e8 }, (error) => (error ? fail(error) : done())));
const folder = mkdtempSync(join(tmpdir(), 'fluff-films-'));
mkdirSync(out, { recursive: true });

const jobs = pick(Object.keys(films)).flatMap((name) => pick(['uk', 'en']).flatMap((lang) => pick(['fluff', 'scruff']).map((who) => ({ file: `${name}-${lang}${who === 'scruff' ? '-scruff' : ''}`, takes: films[name], lang, who }))));
// At most five of the app at once.
let free = 5;
const line = [], slot = () => (free ? (free--, null) : new Promise((go) => line.push(go))), leave = () => (line.length ? line.shift()() : free++);
await Promise.all(jobs.map(async ({ file, takes, lang, who }) => {
  const rate = takes[0].rate || 15;
  await Promise.all(takes.map(async (take, i) => {
    await slot();
    mkdirSync(join(folder, `${file}-${i}`));
    await run(app, ['--render-island', join(folder, `${file}-${i}`, 'f.png'), take.tab], { ...stage(lang, who), ...take.env, FLUFF_RENDER_FILM: `${rate},${take.seconds}` });
    leave();
  }));
  const inputs = takes.flatMap((take, i) => ['-framerate', `${rate}`, '-start_number', `${(take.skip || 0) * rate}`, '-i', join(folder, `${file}-${i}`, 'f.%03d.png')]);
  const cuts = takes.map(({ crop }, i) => `[${i}]${crop ? `crop=${crop[2]}:${crop[3]}:${crop[0]}:${crop[1]},scale=1488:916:flags=lanczos,` : ''}format=yuv420p,setsar=1[v${i}]`).join(';');
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${cuts};${takes.map((_, i) => `[v${i}]`).join('')}concat=n=${takes.length}[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '23', '-preset', 'slow', '-movflags', '+faststart', '-an', join(out, `${file}.mp4`)]);
}));
rmSync(folder, { recursive: true });
console.log(`${jobs.length} films`);
