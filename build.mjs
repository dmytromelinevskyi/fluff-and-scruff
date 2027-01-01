// Builds index.html (Ukrainian) and en.html (English) from src/. No dependencies: `node build.mjs`.
import { writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as sober from './src/strings.mjs';
import * as drunk from './src/scruff.mjs';
import { WIDTH, HEIGHT, shots } from './tools/list.mjs';

const site = 'https://fluffandscruff.app/';
const dmg = 'https://github.com/dmytromelinevskyi/fluff-and-scruff-releases/releases/latest/download/Fluff-and-Scruff.dmg';
const jar = 'https://send.monobank.ua/jar/3Ww1VTnsvM';
const releases = 'https://github.com/dmytromelinevskyi/fluff-and-scruff-releases/releases';
// Cloudflare Web Analytics: visits without cookies, told about in Privacy. The token isn't a secret, every page shows it.
const counter = 'da47a8f611fc420faacee7eecdfa5cd6';
const stamp = (file) => `${file}?v=${createHash('sha1').update(readFileSync(new URL(file, import.meta.url))).digest('hex').slice(0, 8)}`;
// Browsers keep files for a while: a new script next to yesterday's one would break the page, so every module and the tabs' pictures carry a version.
const modules = JSON.stringify({ imports: Object.fromEntries(['mac', 'drop', 'pets', 'game', 'places'].map((name) => [`./js/${name}.js`, `./${stamp(`js/${name}.js`)}`])) });
const pictures = ['tabs', 'films'].flatMap((folder) => readdirSync(new URL(`assets/${folder}/`, import.meta.url)).map((file) => `assets/${folder}/${file}`)).reduce((sum, file) => sum.update(readFileSync(new URL(file, import.meta.url))), createHash('sha1')).digest('hex').slice(0, 8);
const esc = (text) => `${text}`.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// A text both of them say in their own words: both are on the page, and html.scruff picks which one shows.
class Twin {
  constructor(fluff, scruff) { this.fluff = fluff; this.scruff = scruff; }
  toString() { return both(this.fluff, this.scruff); }
}
const both = (fluff, scruff) => `<span class="sober">${fluff}</span><span class="drunk" data-nosnippet>${scruff}</span>`;
const pair = (fluff, scruff) => {
  if (scruff === undefined || scruff === fluff) return fluff;
  if (typeof fluff === 'string') return new Twin(fluff, scruff);
  if (Array.isArray(fluff)) return fluff.map((item, i) => pair(item, scruff[i]));
  return Object.fromEntries(Object.entries(fluff).map(([key, value]) => [key, pair(value, scruff[key])]));
};
const only = (value, who) => (value instanceof Twin ? value[who] : Array.isArray(value) ? value.map((item) => only(item, who)) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, only(item, who)])) : value);
const uk = pair(sober.uk, drunk.uk), en = pair(sober.en, drunk.en);
// Attributes can't hold two texts: Fluff's stands there, site.js swaps in the other from data-twin.
const attrs = (list) => {
  const twins = Object.entries(list).filter(([, value]) => value instanceof Twin);
  return Object.entries(list).map(([name, value]) => ` ${name}="${esc(only(value, 'fluff'))}"`).join('')
    + (twins.length ? ` data-twin="${esc(JSON.stringify(Object.fromEntries(twins.map(([name, value]) => [name, [value.fluff, value.scruff]]))))}"` : '');
};

// A title: every word rises inside its own mask.
const words = (text) => text.split(' ').map((word) => `<span class="mask"><span class="word">${word}</span></span>`).join(' ');
const lines = (list) => list.map(([text, tone]) =>
  `<span class="line${tone ? ` ${tone}` : ''}">${text instanceof Twin ? both(words(text.fluff), words(text.scruff)) : words(text)}</span>`).join('\n');
const plain = (list) => list.map(([text, tone]) => `<span class="line${tone ? ` ${tone}` : ''}">${text}</span>`).join(' ');
// Time in the app's pixel digits.
const digits = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111' };
function clock(time) {
  let x = 0, path = '';
  for (const sign of time) {
    if (sign === ':') { path += `M${x} 1h1v1h-1zM${x} 3h1v1h-1z`; x += 2; continue; }
    [...digits[sign]].forEach((bit, i) => { if (+bit) path += `M${x + i % 3} ${Math.floor(i / 3)}h1v1h-1z`; });
    x += 4;
  }
  return `<svg class="clock" viewBox="0 0 ${x - 1} 5" role="img" aria-label="${time}" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`;
}
const moment = (step) => `<p class="kicker at">${clock(step.time)}<span>${step.name}</span></p>`;
const pet = (name, extra = '') => `<i class="pet" data-mood="${name}"${extra}></i>`;
// A download button. On a phone it says «send it to my Mac», and site.js does that.
const label = (mac, phone) => `<span class="for-mac">${mac}</span><span class="for-phone">${phone}</span>`;
const get = (t, text) => `<a class="button hot" href="${dmg}" data-download>${arrow}${label(text, t.phone.cta)}</a>`;
const arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M6.5 11 12 16.5 17.5 11M5 20.5h14"/></svg>';
const brew = (t) => `<button class="brew" type="button" data-copy="${esc(t.hero.brew)}"><code><span aria-hidden="true">$ </span>${t.hero.brew}</code><b${attrs({ title: t.hero.copy })}><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"${attrs({ 'aria-label': t.hero.copy })} role="img" shape-rendering="crispEdges"><path d="M5 1h10v10h-3V9h1V3H7v1H5zM1 5h10v10H1zm2 2v6h6V7z" fill-rule="evenodd"/></svg></b></button>`;

// The Mac in the middle of it all: a lid, a desktop and the island on it. site.js plays it.
const mac = (t) => `
<div class="mac" id="mac">
  <div class="lid"><div class="screen"><div class="cam"><i class="sun" aria-hidden="true"></i>
    <div class="menubar" aria-hidden="true"><b>${t.js.you}</b>${t.js.menu.map((item) => `<span>${item}</span>`).join('')}<time data-clock>14:15</time></div>
    <div class="window pad" aria-hidden="true"><div class="dots"><i></i><i></i><i></i><span>${t.js.noteTitle}</span></div><p>${t.js.home}<mark>${t.js.address}</mark></p></div>
    <div class="window chat" aria-hidden="true"><div class="dots"><i></i><i></i><i></i><span>${t.js.guest}</span></div><p class="theirs"></p><p class="mine"></p><p class="typed"><span></span><i></i></p></div>
    <div class="window job" aria-hidden="true"><div class="dots"><i></i><i></i><i></i><span></span></div><p><b></b><em></em></p><u><i></i></u></div>
    <img class="opened-window" alt="" aria-hidden="true">
    <div class="dockbar" aria-hidden="true"><img src="${stamp('assets/dock.webp')}" alt="" width="772" height="100"></div>
    <div class="panel" aria-hidden="true"></div>
    <div class="keys" aria-hidden="true"></div>
    <div class="dark" aria-hidden="true"></div>
    <div class="edges" aria-hidden="true"></div>
    <div class="glow" aria-hidden="true"></div>
    <div class="island" data-island>
      <div class="closed">
        <span class="left">${pet('idle', ' data-mac-pet')}<i class="pet guest" data-mood="walking" data-who="kitty"></i></span>
        <span class="right"></span>
      </div>
      <div class="open"><img class="shot a" alt="" width="${WIDTH * 2}" height="${HEIGHT * 2}"><img class="shot b" alt="" width="${WIDTH * 2}" height="${HEIGHT * 2}"><video class="film" muted loop playsinline preload="none" disableremoteplayback></video>${pet('happy', ' data-open-pet')}<i class="ring"></i></div>
    </div>
    <div class="drop" aria-hidden="true"><canvas></canvas><div class="words"></div></div>
    <div class="sheet" aria-hidden="true"><img alt=""></div>
    <div class="locked" aria-hidden="true"><p>${t.js.today}</p><time data-clock>17:20</time><i></i><small>${t.js.unlock}</small></div>
    <div class="song" aria-hidden="true"><img alt=""><i></i></div>
    <video class="arcade" muted loop playsinline preload="none" disableremoteplayback aria-hidden="true"></video>
    <div class="flash" aria-hidden="true"></div>
    <svg class="cursor" viewBox="0 0 24 34" aria-hidden="true"><path d="M2 2v25l6-6 4.4 10.2 4.8-2L12.8 19H21z"/></svg>
  </div></div></div>
  <div class="deck" aria-hidden="true"></div>
  <div class="mobile" aria-hidden="true"><time></time><b></b><div></div></div>
  <button class="star" type="button"${attrs({ 'aria-label': t.petLabel })}>${pet('happy', ' data-star')}</button>
</div>`;

// Pictures of the app to pick from, and the one picked.
// These are windows of their own, the rest are tabs of the island.
const own = (shot) => !!shots[shot].flag;
const items = (list, more = '', first = true) => `<ol class="items"${more}>${list.map(([shot, text], row) => `<li><button type="button" data-shot="${shot}"${own(shot) ? ' data-window' : ''}${first && !row ? ' aria-current="true"' : ''}><span>${String(row + 1).padStart(2, '0')}</span><em>${text}</em></button></li>`).join('')}</ol>`;
const figure = (t, [[shot, text]]) => `<figure class="closer"><div class="closer-screen${own(shot) ? ' window-shot' : ''}"><div class="closer-island"><img src="assets/tabs/${shot}-${t.lang}.webp?v=${pictures}"${attrs({ alt: text })} width="${WIDTH * 2}" height="${HEIGHT * 2}" loading="lazy"><video muted loop playsinline preload="none" disableremoteplayback></video></div></div><figcaption>${text}</figcaption></figure>`;

function page(t) {
  const alt = t.lang === 'uk' ? en : uk, url = site + (t.file === 'index.html' ? '' : t.file);
  const rail = [['top', '<i></i>', t.app], ...[...t.steps, { id: 'scruff', ...t.scruff }].map((step) => [step.id, step.time.slice(0, 2), pair(`${step.time} ${only(step.name, 'fluff')}`, `${step.time} ${only(step.name, 'scruff')}`)])];
  return `<!doctype html>
<html lang="${t.lang}" data-shots="${pictures}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(only(t.title, 'fluff'))}</title>
<meta name="description" content="${esc(t.description)}">
<meta name="theme-color" content="#0d1110">
<link rel="icon" href="assets/icon.png">
<link rel="apple-touch-icon" href="assets/icon.png">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="uk" href="${site}">
<link rel="alternate" hreflang="en" href="${site}en.html">
<link rel="alternate" hreflang="x-default" href="${site}en.html">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(only(t.title, 'fluff'))}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${site}assets/og-${t.lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<script>{const html=document.documentElement;html.classList.add('js');if(/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))html.classList.add('phone');try{if(localStorage.fluffMode==='scruff')html.classList.add('scruff')}catch{}}</script>
<script type="importmap">${modules}</script>
${readdirSync(new URL('assets/fonts/', import.meta.url)).filter((file) => file.endsWith(`${t.lang === 'uk' ? '-cyrillic' : '-latin'}.woff2`)).map((file) => `<link rel="preload" as="font" type="font/woff2" href="assets/fonts/${file}" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${stamp('css/fonts.css')}">
<link rel="stylesheet" href="${stamp('css/site.css')}">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<canvas class="dust" aria-hidden="true"></canvas>
<svg class="trail" aria-hidden="true"></svg>

<header class="nest">
  <button class="nest-pet" type="button"${attrs({ 'aria-label': t.petLabel })}>${pet('idle', ' data-site-pet')}</button>
  <div class="who" role="group" aria-label="${t.switch}">${t.name.map((name, i) => `<button type="button" data-turn="${i ? 'scruff' : 'fluff'}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
  <nav aria-label="${t.navLabel}">${t.nav.map(([href, text]) => `<a href="${href}">${text}</a>`).join('')}</nav>
  <a class="lang" href="${t.other}" hreflang="${alt.lang}" lang="${alt.lang}" title="${t.otherTitle}">${t.otherLabel}</a>
  <a class="get" href="${dmg}" data-download>${label(t.download, t.phone.short)}</a>
  <div class="drop say" role="status"><canvas aria-hidden="true"></canvas><div class="words"></div></div>
</header>

<nav class="rail"${attrs({ 'aria-label': t.railLabel })}><ol>${rail.map(([id, hour, label]) => `<li data-for="${id}"><a href="#${id}"${attrs({ 'aria-label': label })}>${hour}</a></li>`).join('')}</ol></nav>

<main id="main">
<div class="journey wrap" style="--n: ${t.steps.length + 1}">
  <div class="stage"><div class="stage-stuck">
    <div class="carry">${mac(t)}</div>
    <div class="captions" aria-hidden="true">${t.steps.map((step) => `<div class="caption" data-for="${step.id}">${moment(step)}<p class="caption-title">${plain(step.title)}</p><p class="caption-lead">${step.lead}</p></div>`).join('')}</div>
  </div></div>
  <section class="hero" id="top" data-scene="hero">
    <div class="hero-copy">
      <button class="face" type="button"${attrs({ 'aria-label': t.petLabel })}>${pet('happy', ' data-face')}</button>
      <p class="kicker"><i class="dot"></i>${t.hero.kicker}</p>
      <h1 class="title big">${lines(t.hero.title)}</h1>
      <p class="lead up">${t.hero.lead}</p>
      <div class="actions up">${get(t, t.hero.cta)}</div>
      <p class="by-phone up">${t.phone.note}</p>
      <ul class="jobs up" aria-label="${only(t.hero.jobsLabel, 'fluff')}">${t.hero.jobs.map(([id, text]) => `<li><a href="#${id}">${text}</a></li>`).join('')}</ul>
      <div class="up desk-only">${brew(t)}</div>
      <ul class="tags up">${t.hero.tags.map((tag) => `<li>${tag}</li>`).join('')}</ul>
    </div>
    <p class="hint up">${t.hero.hint}</p>
    <a class="scroll" href="#${t.steps[0].id}"><span>${t.hero.scroll}</span><i></i></a>
  </section>
${t.steps.map((step, index) => `  <section class="step" id="${step.id}" data-scene="${step.id}" data-side="${index % 2 ? 'right' : 'left'}" style="grid-row: ${index + 2}">
    <div class="step-copy">
      ${moment(step)}
      <h2 class="title">${lines(step.title)}</h2>
      <p class="lead up">${step.lead}</p>
      <ul class="tags up">${step.tags.map((tag) => `<li>${tag}</li>`).join('')}</ul>
    </div>
  </section>`).join('\n')}
</div>

<section class="block scruff-block" id="scruff">
  <div class="wrap split">
    <div>
      ${moment(t.scruff)}
      <h2 class="title">${lines(t.scruff.title)}</h2>
      <p class="lead up">${t.scruff.lead}</p>
      <p class="note up">${t.scruff.note}</p>
    </div>
    <div class="panel-stand up">
      ${pet('angry', ' data-scruff-pet')}
      <button class="red" type="button" data-turn="other">${t.scruff.button}</button>
    </div>
  </div>
</section>

<section class="look" id="look" data-say="look">
  <div class="wrap look-grid">
    <div class="look-head">
      <p class="kicker"><i class="dot"></i>${t.look.kicker}</p>
      <h2 class="title">${lines(t.look.title)}</h2>
      <p class="lead up">${t.look.lead}</p>
    </div>
    <div class="picker">
      <div class="chips" role="tablist">${t.look.groups.map(([name], index) => `<button type="button" role="tab" id="chip-${index}" aria-controls="group-${index}" aria-selected="${!index}">${name}</button>`).join('')}</div>
      ${t.look.groups.map(([, list], index) => items(list, ` role="tabpanel" id="group-${index}" aria-labelledby="chip-${index}"${index ? ' hidden' : ''}`, !index)).join('\n      ')}
    </div>
    ${figure(t, t.look.groups[0][1])}
  </div>
</section>

<section class="block center" id="price" data-say="price">
  <div class="wrap">
    <p class="kicker">${t.price.kicker}</p>
    <h2 class="title huge">${lines(t.price.title)}</h2>
    <ul class="receipt up">${[...t.price.list.map((name) => [name, t.price.free]), t.price.self].map(([name, cost]) => `<li><span>${name}</span><i></i><b>${cost}</b></li>`).join('')}</ul>
    <div class="plans">
      <div class="plan main up"><h3>${t.price.install}</h3><p>${t.price.installText}</p>${get(t, t.hero.cta)}</div>
      <div class="plan up desk-only"><h3>${t.price.terminal}</h3><p>${t.price.terminalText}</p>${brew(t)}</div>
      <div class="plan up"><h3>${t.price.thanks}</h3><p>${t.price.thanksText}</p><a class="button ghost" href="${jar}" target="_blank" rel="noopener">${t.price.jar}</a></div>
    </div>
  </div>
</section>

${t.made ? `<aside class="made"><div class="wrap"><i class="flag" aria-hidden="true"></i><p><b>${t.made.title}.</b> ${t.made.text}</p></div></aside>
` : ''}<section class="block" id="privacy">
  <div class="wrap">
    <p class="kicker">${t.privacy.kicker}</p>
    <h2 class="title">${lines(t.privacy.title)}</h2>
    <p class="lead up">${t.privacy.lead}</p>
    <p class="out up">${t.privacy.out}</p>
    <dl class="where">${t.privacy.list.map(([name, text]) => `<div class="up"><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>
    <p class="out up">${t.privacy.stay}</p>
    <dl class="where">${t.privacy.home.map(([name, text]) => `<div class="up"><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>
    <p class="note up">${t.privacy.note}</p>
    <p class="note up">${t.privacy.site}</p>
  </div>
</section>

<section class="block" id="all" data-say="all">
  <div class="wrap">
    <div class="all-head">
      <p class="count" data-count>${clock(String(t.all.groups.reduce((sum, [, list]) => sum + list.length, 0)))}</p>
      <div><p class="kicker">${t.all.kicker}</p><h2 class="title">${lines(t.all.title)}</h2><p class="lead up">${t.all.lead}</p></div>
    </div>
    <ul class="wall">${t.all.groups.map(([name, list]) => `<li class="up"><h3>${name}</h3><ul>${list.map((item) => `<li>${item}</li>`).join('')}</ul></li>`).join('')}</ul>
  </div>
</section>

<section class="block" id="game">
  <div class="wrap">
    <div class="side-by-side">
      <div><p class="kicker">${t.game.kicker}</p><h2 class="title">${lines(t.game.title)}</h2></div>
      <p class="lead up">${t.game.lead}</p>
    </div>
    <div class="field up"><canvas tabindex="0" role="img"${attrs({ 'aria-label': t.game.label, 'data-start': t.game.start, 'data-touch': t.game.touch, 'data-over': t.game.over })}></canvas>
      <p class="score"><span>${t.game.score} <b data-score>0</b></span><span>${t.game.best} <b data-best>0</b></span></p><p class="banner"></p></div>
  </div>
</section>

<section class="block" id="money">
  <div class="wrap look-grid">
    <div class="look-head">
      <p class="kicker">${t.money.kicker}</p>
      <h2 class="title">${lines(t.money.title)}</h2>
      <p class="lead up">${t.money.lead}</p>
    </div>
    <div class="picker">
      ${items(t.money.list)}
      <a class="button ghost up" href="https://dibslyapp.com" target="_blank" rel="noopener">${t.money.link}</a>
    </div>
    ${figure(t, t.money.list)}
  </div>
</section>

<section class="block" id="faq">
  <div class="wrap split top">
    <div><p class="kicker">${t.faq.kicker}</p><h2 class="title">${lines(t.faq.title)}</h2></div>
    <div class="faq">${t.faq.list.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>
  </div>
</section>

<section class="block center last">
  <div class="wrap"><h2 class="title">${lines(t.end.title)}</h2><div class="actions up">${get(t, t.end.cta)}</div></div>
</section>
</main>

<footer data-say="end">
  <div class="wrap">
    <p class="wordmark">${both(...t.name)}<button type="button" class="period"${attrs({ 'aria-label': t.petLabel, title: t.footer.sit })}>${pet('idle', ' data-end-pet')}</button></p>
    <nav class="foot-nav" aria-label="${t.footer.nav}">${t.nav.map(([href, text]) => `<a href="${href}">${text}</a>`).join('')}</nav>
    <div class="foot"><span><span>© 2026 ${esc(t.app)} · ${t.footer.made}</span></span><span><a href="${releases}">${t.footer.releases}</a><a href="mailto:dibslysupport@gmail.com">${t.footer.mail}</a><a href="${jar}" target="_blank" rel="noopener">${t.footer.jar}</a><a href="${t.other}" hreflang="${alt.lang}" lang="${alt.lang}">${t.otherTitle}</a></span></div>
  </div>
</footer>
<script id="words" type="application/json">${JSON.stringify(Object.fromEntries(['fluff', 'scruff'].map((who) => [who, { ...only(t.js, who), title: only(t.title, who), sent: only(t.phone.copied, who), got: only(t.hero.copied, who), link: url }]))).replace(/</g, '\\u003c')}</script>
<script type="module" src="${stamp('js/site.js')}"></script>
${counter && `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${counter}"}'></script>
`}</body>
</html>
`;
}

for (const text of [uk, en]) writeFileSync(new URL(text.file, import.meta.url), page(text));
console.log('index.html, en.html');
