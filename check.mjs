// Is the site all Scruff in Scruff's mode, and all Fluff in Fluff's? `node check.mjs`, after `node build.mjs`.
// Every text needs Scruff's words or a line in `same`; every picture needs both of them; and nobody may stand in the other's place
// but where `named` says why. js/leftovers.js asks the same of an open page: what a script put there is seen only then.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import * as sober from './src/strings.mjs';
import * as drunk from './src/scruff.mjs';
import { shots, films } from './tools/list.mjs';
import { named, FLUFF, SCRUFF, allowed } from './js/leftovers.js';

// Texts that are the same in both moods, by their place in src/strings.mjs, and why.
const same = [
  [/^(lang|file|other|app|name|and|otherLabel|otherTitle|navLabel|switch|skip)\b/, 'the page itself: languages, the app’s name, the menu’s label for screen readers'],
  [/^description$/, 'for search engines and links, which only ever see Fluff'],
  [/^nav\.\d\.0$|^nav\.1\.1$/, 'anchors, and «18+»'],
  [/^phone\.short$/, 'one word on the phone’s button'],
  [/^hero\.brew$|^hero\.tags\.[12]$/, 'a command and the system it needs'],
  [/^hero\.jobs\.\d\.0$/, 'anchors of the steps'],
  [/^steps\.\d+\.(id|time)$|^scruff\.time$/, 'hours'],
  [/^steps\.\d+\.tags\.\d$/, 'names of apps and plain facts'],
  [/^look\.groups\.\d\.1\.\d\.0$/, 'names of pictures'],
  [/^look\.groups\.\d\.0$/, 'Day, Mac, Ukraine'],
  [/^made\.title$/, 'where it is made'],
  [/title\.0\.0$/, 'the first half of a title: the joke is in the second one'],
  [/^all\.groups\.\d\.(0|1\.\d+)$/, 'the wall of everything he does: a plain list'],
  [/^js\.hot$/, 'what the island itself says when the Mac is hot'],
  [/^js\.(job\.[02]|phone\.\d)$/, 'a window that exports a video, and the app’s own commands and answers, the same for both'],
  [/^privacy\.(list|home)\.\d+\.0$/, 'what each line of Privacy is about'],
  [/^faq\.list\.\d\.0$/, 'plain questions'],
  [/^price\.(free|list\.\d+)$/, 'what the price list lists'],
  [/^money\.list\.\d\.0$/, 'names of pictures'],
  [/^game\.label$/, 'how to play, for screen readers'],
  [/^game\.best$|^price\.terminal$|^footer\.(releases|nav)$/, 'plain labels'],
  [/^js\.(noteTitle|guest|home|page|today|unlock)$|^js\.menu\.\d$/, 'the made-up Mac: its menu, a note, a friend’s cat, what macOS says on its locked screen'],
];

const troubles = [];
const wrong = (text) => troubles.push(text);
const used = new Set();

function walk(lang, fluff, scruff, path) {
  if (typeof fluff === 'string') {
    if (path.endsWith('.1') && /title\.\d\.1$/.test(path)) return;
    const own = scruff !== undefined && scruff !== fluff, rule = same.findIndex(([place]) => place.test(path));
    if (!own && rule < 0) wrong(`${lang} ${path}: Scruff has no words of his own: «${fluff}»`);
    if (!own) used.add(rule);
    if (/^(description|nav\.\d\.0)$/.test(path)) return;
    // A text both share may name the pet only where that is allowed; the app's name and the like.
    for (const [who, text, other] of [['Fluff', fluff, SCRUFF], ['Scruff', own ? scruff : fluff, FLUFF]]) {
      if (other.test(text) && !allowed(text, who)) wrong(`${lang} ${path}: names the other one in ${who}’s mode: «${text}»`);
    }
    return;
  }
  if (scruff !== undefined) for (const key of Object.keys(scruff)) if (!(key in fluff)) wrong(`${lang} ${path}.${key}: only Scruff has it`);
  for (const key of Object.keys(fluff)) walk(lang, fluff[key], scruff?.[key], path ? `${path}.${key}` : key);
}
for (const lang of ['uk', 'en']) walk(lang, sober[lang], drunk[lang], '');
same.forEach(([place], i) => { if (!used.has(i)) wrong(`a rule of «same» nothing needs: ${place}`); });

// Pictures: a pair of every tab in each language, a strip of every mood the scripts ask for.
const scripts = ['js/site.js', 'js/mac.js', 'js/game.js', 'build.mjs'].map((file) => readFileSync(file, 'utf8')).join('\n');
for (const name of Object.keys(shots)) for (const lang of ['uk', 'en']) for (const mode of ['', '-scruff']) {
  const file = `assets/tabs/${name}-${lang}${mode}.webp`;
  if (!existsSync(file)) wrong(`no picture ${file}`);
}
for (const name of Object.keys(films)) for (const lang of ['uk', 'en']) for (const mode of ['', '-scruff']) if (!existsSync(`assets/films/${name}-${lang}${mode}.mp4`)) wrong(`no film ${name}-${lang}${mode}`);
const twins = Object.keys(shots).flatMap((name) => ['uk', 'en'].map((lang) => [name, lang])).filter(([name, lang]) => existsSync(`assets/tabs/${name}-${lang}-scruff.webp`) && readFileSync(`assets/tabs/${name}-${lang}.webp`).equals(readFileSync(`assets/tabs/${name}-${lang}-scruff.webp`)));
twins.forEach(([name, lang]) => wrong(`${name}-${lang}: Scruff’s picture is Fluff’s one`));
for (const shot of ['uk', 'en'].flatMap((lang) => [...sober[lang].look.groups.flatMap(([, items]) => items), ...sober[lang].money.list].map(([name]) => name))) if (!shots[shot]) wrong(`the gallery asks for a picture nobody makes: ${shot}`);
for (const file of readdirSync('assets/pets').filter((file) => file.startsWith('fluff-'))) if (!existsSync(`assets/pets/${file.replace('fluff', 'scruff')}`)) wrong(`no ${file} for Scruff`);
for (const [, mood] of scripts.matchAll(/(?:pet|big|setMood|act|show)\((?:[\w$('\[\]\-") .]+, )?'(\w+)'/g)) if (!shots[mood] && !existsSync(`assets/pets/scruff-${mood}.webp`)) wrong(`no strip for the mood ${mood}`);

// Links of the page lead somewhere: anchors, files, pictures.
for (const file of ['index.html', 'en.html']) {
  const html = readFileSync(file, 'utf8'), ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
  for (const [, to] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (to.startsWith('#')) { if (!ids.has(to.slice(1))) wrong(`${file}: ${to} leads nowhere`); }
    else if (!/^(https?:|mailto:)/.test(to) && !existsSync(to.split('?')[0])) wrong(`${file}: no ${to}`);
  }
  if (/undefined|\[object|NaN/.test(html)) wrong(`${file}: something broken in the text`);
  for (const source of ['build.mjs', 'src/strings.mjs', 'src/scruff.mjs']) if (statSync(source).mtimeMs > statSync(file).mtimeMs) wrong(`${file} is older than ${source}: run node build.mjs`);
  if (/[ыэъё]/i.test(html)) wrong(`${file}: Russian letters`);
}

console.log(troubles.length ? troubles.join('\n') : 'site-ok');
console.log(`\nThe other one is named on purpose:\n${named.map(([where, , why]) => `- ${where}: ${why}`).join('\n')}`);
process.exitCode = troubles.length ? 1 : 0;
