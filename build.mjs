// Builds index.html (Ukrainian) and en.html (English) from src/. No dependencies: `node build.mjs`.
import { writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { uk, en } from './src/strings.mjs';

const site = 'https://dmytromelinevskyi.github.io/fluff-and-scruff/';
const dmg = 'https://github.com/dmytromelinevskyi/fluff-and-scruff-releases/releases/latest/download/Fluff-and-Scruff.dmg';
const jar = 'https://send.monobank.ua/jar/3Ww1VTnsvM';
const releases = 'https://github.com/dmytromelinevskyi/fluff-and-scruff-releases/releases';
const stamp = (file) => `${file}?v=${createHash('sha1').update(readFileSync(new URL(file, import.meta.url))).digest('hex').slice(0, 8)}`;
const esc = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// A title: every word rises inside its own mask; a line may have other words for Scruff.
const words = (text) => text.split(' ').map((word) => `<span class="mask"><span class="word">${word}</span></span>`).join(' ');
const lines = (list) => list.map(([text, tone, scruff]) =>
  `<span class="line${tone ? ` ${tone}` : ''}">${scruff ? `<span class="sober">${words(text)}</span><span class="drunk" aria-hidden="true">${words(scruff)}</span>` : words(text)}</span>`).join('\n');
const plain = (list) => list.map(([text, tone, scruff]) =>
  `<span class="line${tone ? ` ${tone}` : ''}">${scruff ? `<span class="sober">${text}</span><span class="drunk">${scruff}</span>` : text}</span>`).join(' ');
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
// A download button. On a phone site.js turns it into «send it to my Mac».
const get = (t, text) => `<a class="button hot" href="${dmg}" data-download>${arrow}<span data-phone="${esc(t.phone.cta)}">${text}</span></a>`;
const arrow = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12M6.5 11 12 16.5 17.5 11M5 20.5h14"/></svg>';
const brew = (t) => `<button class="brew" type="button" data-copy="${esc(t.hero.brew)}" data-done="${t.hero.copied}"><code><span aria-hidden="true">$ </span>${t.hero.brew}</code><b title="${t.hero.copy}"><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-label="${t.hero.copy}" role="img" shape-rendering="crispEdges"><path d="M5 1h10v10h-3V9h1V3H7v1H5zM1 5h10v10H1zm2 2v6h6V7z" fill-rule="evenodd"/></svg></b></button>`;

// The Mac in the middle of it all: a lid, a desktop and the island on it. site.js plays it.
const mac = (t) => `
<div class="mac" id="mac">
  <div class="lid"><div class="screen"><div class="cam"><i class="sun" aria-hidden="true"></i>
    <div class="menubar" aria-hidden="true"><b>${t.name[0]}</b>${t.js.menu.map((item) => `<span>${item}</span>`).join('')}<time data-clock>14:15</time></div>
    <div class="window pad" aria-hidden="true"><div class="dots"><i></i><i></i><i></i><span>${t.js.noteTitle}</span></div><p>${t.js.note}<mark>${t.js.noteHit}</mark></p></div>
    <div class="keys" aria-hidden="true"></div>
    <div class="glow" aria-hidden="true"></div>
    <div class="island" data-island>
      <div class="closed">
        <span class="left">${pet('idle', ' data-mac-pet')}<i class="pet guest" data-mood="walking" data-who="kitty"></i></span>
        <span class="right"></span>
      </div>
      <div class="open"><img class="shot a" alt="" width="1564" height="684"><img class="shot b" alt="" width="1564" height="684">${pet('happy', ' data-open-pet')}<i class="camera"></i><i class="ring"></i></div>
    </div>
    <div class="drop" aria-hidden="true"><svg class="neck" viewBox="0 0 64 16"><path d="M0 0H64C54 0 46 3 46 8S54 16 64 16H0C10 16 18 13 18 8S10 0 0 0Z"/></svg><div class="words"><small></small><p></p></div></div>
    <div class="flash" aria-hidden="true"></div>
    <svg class="cursor" viewBox="0 0 24 34" aria-hidden="true"><path d="M2 2v25l6-6 4.4 10.2 4.8-2L12.8 19H21z"/></svg>
  </div></div></div>
  <div class="deck" aria-hidden="true"></div>
  <button class="star" type="button" aria-label="${t.petLabel}">${pet('happy', ' data-star')}</button>
</div>`;

function page(t) {
  const alt = t.lang === 'uk' ? en : uk, url = site + (t.file === 'index.html' ? '' : t.file);
  const rail = [['top', '<i></i>', esc(t.app)], ...[...t.steps, { id: 'scruff', ...t.scruff }].map((step) => [step.id, step.time.slice(0, 2), `${step.time} ${step.name}`])];
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(t.title)}</title>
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
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:image" content="${site}assets/og-${t.lang}.jpg">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.classList.add('js')</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@500;600;700;800&family=Manrope:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${stamp('css/site.css')}">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<canvas class="dust" aria-hidden="true"></canvas>
<svg class="trail" aria-hidden="true"></svg>

<header class="nest">
  <button class="nest-pet" type="button" aria-label="${t.petLabel}">${pet('idle', ' data-site-pet')}</button>
  <a class="brand" href="#top" aria-label="${esc(t.app)}"><b>${t.name[0]}</b> <i>${t.and}</i> <b>${t.name[1]}</b></a>
  <nav aria-label="${t.navLabel}">${t.nav.map(([href, text]) => `<a href="${href}">${text}</a>`).join('')}</nav>
  <a class="lang" href="${t.other}" hreflang="${alt.lang}" lang="${alt.lang}" title="${t.otherTitle}">${t.otherLabel}</a>
  <a class="get" href="${dmg}" data-download><span data-phone="${esc(t.phone.short)}">${t.download}</span></a>
  <div class="say" role="status"><small></small><p></p></div>
</header>

<nav class="rail" aria-label="${t.railLabel}"><ol>${rail.map(([id, hour, label]) => `<li data-for="${id}"><a href="#${id}" aria-label="${label}">${hour}</a></li>`).join('')}</ol></nav>

<main id="main">
<div class="journey wrap" style="--n: ${t.steps.length + 1}">
  <div class="stage"><div class="stage-stuck">
    <div class="carry">${mac(t)}</div>
    <div class="captions" aria-hidden="true">${t.steps.map((step) => `<div class="caption" data-for="${step.id}">${moment(step)}<p class="caption-title">${plain(step.title)}</p><p class="caption-lead">${step.lead}</p></div>`).join('')}</div>
  </div></div>
  <section class="hero" id="top" data-scene="hero">
    <div class="hero-copy">
      <button class="face" type="button" aria-label="${t.petLabel}">${pet('happy', ' data-face')}</button>
      <p class="kicker"><i class="dot"></i>${t.hero.kicker}</p>
      <h1 class="title big">${lines(t.hero.title)}</h1>
      <p class="lead up">${t.hero.lead}</p>
      <div class="actions up">${get(t, t.hero.cta)}</div>
      <p class="by-phone up">${t.phone.note}</p>
      <div class="up desk-only">${brew(t)}</div>
      <ul class="tags up">${t.hero.tags.map((tag) => `<li>${tag}</li>`).join('')}</ul>
    </div>
    <p class="hint up">${t.hero.hint}</p>
    <a class="scroll" href="#who"><span>${t.hero.scroll}</span><i></i></a>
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
      <button class="red" type="button" aria-pressed="false" data-back="${t.scruff.back}"><span>${t.scruff.button}</span></button>
      <p class="after" role="status" data-after="${t.scruff.after}"></p>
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
      ${t.look.groups.map(([, items], index) => `<ol class="items" role="tabpanel" id="group-${index}" aria-labelledby="chip-${index}"${index ? ' hidden' : ''}>${items.map(([shot, text], row) => `<li><button type="button" data-shot="${shot}"${!index && !row ? ' aria-current="true"' : ''}><span>${String(row + 1).padStart(2, '0')}</span>${text}</button></li>`).join('')}</ol>`).join('\n      ')}
    </div>
    <figure class="closer"><div class="closer-screen"><div class="closer-island"><img src="assets/tabs/home-${t.lang}.webp" alt="${esc(t.look.groups[0][1][0][1])}" width="1564" height="684" loading="lazy"><i class="camera"></i></div></div><figcaption>${t.look.groups[0][1][0][1]}</figcaption></figure>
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
    <p class="note up">${t.privacy.note}</p>
  </div>
</section>

<section class="block center" id="price" data-say="price">
  <div class="wrap">
    <p class="kicker">${t.price.kicker}</p>
    <h2 class="title huge">${lines(t.price.title)}</h2>
    <div class="plans">
      <div class="plan main up"><h3>${t.price.install}</h3><p>${t.price.installText}</p>${get(t, t.hero.cta)}</div>
      <div class="plan up desk-only"><h3>${t.price.terminal}</h3><p>${t.price.terminalText}</p>${brew(t)}</div>
      <div class="plan up"><h3>${t.price.thanks}</h3><p>${t.price.thanksText}</p><a class="button ghost" href="${jar}" target="_blank" rel="noopener">${t.price.jar}</a></div>
    </div>
  </div>
</section>

<section class="block" id="game">
  <div class="wrap">
    <div class="side-by-side">
      <div><p class="kicker">${t.game.kicker}</p><h2 class="title">${lines(t.game.title)}</h2></div>
      <p class="lead up">${t.game.lead}</p>
    </div>
    <div class="field up"><canvas tabindex="0" role="img" aria-label="${esc(t.game.label)}" data-start="${t.game.start}" data-touch="${t.game.touch}" data-over="${t.game.over}"></canvas>
      <p class="score"><span>${t.game.score} <b data-score>0</b></span><span>${t.game.best} <b data-best>0</b></span></p><p class="banner"></p></div>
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
    <p class="wordmark"><span class="sober">${t.name[0]}</span><span class="drunk" aria-hidden="true">${t.name[1]}</span><button type="button" class="period" aria-label="${t.petLabel}" title="${t.footer.sit}">${pet('idle', ' data-end-pet')}</button></p>
    <div class="foot"><span>© 2026 ${esc(t.app)} · ${t.footer.made}</span><span><a href="${releases}">${t.footer.releases}</a><a href="mailto:dibslysupport@gmail.com">${t.footer.mail}</a><a href="${jar}" target="_blank" rel="noopener">${t.footer.jar}</a><a href="${t.other}" hreflang="${alt.lang}" lang="${alt.lang}">${t.otherTitle}</a></span></div>
  </div>
</footer>
<script id="words" type="application/json">${JSON.stringify({ ...t.js, phone: t.phone, link: url }).replace(/</g, '\\u003c')}</script>
<script type="module" src="${stamp('js/site.js')}"></script>
</body>
</html>
`;
}

for (const text of [uk, en]) writeFileSync(new URL(text.file, import.meta.url), page(text));
console.log('index.html, en.html');
