import { startPets, setMood, dressAll, burst, isScruff, still } from './pets.js';
import { createMac, shotURL, films, roll, ready } from './mac.js';
import { createDrop } from './drop.js';
import { createGame } from './game.js';

// What is said aloud, by whoever is here now: words.price is Fluff's or Scruff's.
const spoken = JSON.parse(document.getElementById('words').textContent);
const words = new Proxy({}, { get: (_, key) => spoken[isScruff() ? 'scruff' : 'fluff'][key] });
const html = document.documentElement;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const wide = matchMedia('(min-width: 1081px)');

startPets();

// Attributes hold one text at a time: the build keeps both in data-twin.
const twins = $$('[data-twin]').map((element) => [element, JSON.parse(element.dataset.twin)]);
function swap() {
  const on = isScruff();
  twins.forEach(([element, list]) => Object.entries(list).forEach(([name, texts]) => element.setAttribute(name, texts[+on])));
  $$('.who button').forEach((button) => button.setAttribute('aria-pressed', (button.dataset.turn === 'scruff') === on));
  document.title = words.title;
}
swap();

// ---- A phone can't open a Mac app: there the buttons send the link on ----
const handheld = html.classList.contains('phone');
async function pass(button) {
  if (navigator.share) { try { await navigator.share({ title: document.title, url: words.link }); return; } catch (error) { if (error.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(words.link); } catch { return; }
  const label = $('.for-phone', button), before = label.innerHTML;
  if (label.dataset.busy) return;
  label.textContent = words.sent; label.dataset.busy = 1;
  setTimeout(() => { label.innerHTML = before; delete label.dataset.busy; }, 2200);
}
if (handheld) $$('[data-download]').forEach((button) => { button.removeAttribute('data-download'); button.href = '#'; button.addEventListener('click', (event) => { event.preventDefault(); pass(button); }); });

// ---- Fluff in the header: the site's own ----
const nest = $('.nest-pet'), fluff = $('[data-site-pet]'), say = $('.say');
let mood = 0, quiet = 0, asleep = false;
const rest = () => (asleep ? 'sleeping' : 'idle');
function act(name, ms = 2200) { setMood(fluff, name); clearTimeout(mood); mood = setTimeout(() => setMood(fluff, rest()), ms); }
const bubble = createDrop(say, { unit: () => 1.15, rim: 'rgb(238 243 232 / 0.16)', still });
function tell(text, ms = 3600) {
  // It hangs under him; on a phone he stands so near the edge that its neck moves a little to the right.
  const start = nest.parentElement.getBoundingClientRect().left, from = (8 - start) / 1.15, to = (html.clientWidth - 8 - start) / 1.15;
  const neck = Math.max(48, from + 47);
  bubble.say(text, words.you, { neck, room: neck - 22, from, to, tint: isScruff() ? '#d08a40' : '#e8d3a0' });
  clearTimeout(quiet);
  quiet = setTimeout(bubble.hush, ms);
}
addEventListener('fluff:say', (event) => { act('laughing'); tell(event.detail); });

let pets = 0, petsFade = 0;
function stroke(x, y, element) {
  pets++; clearTimeout(petsFade); petsFade = setTimeout(() => { pets = 0; }, 4000);
  const show = (name) => (element ? (setMood(element, name), clearTimeout(element.t), (element.t = setTimeout(() => setMood(element, 'idle'), 1800))) : act(name));
  if (isScruff()) { show(pets % 3 ? 'angry' : 'burping'); burst('beer', x, y, 4); tell(pets > 9 ? words.angry : pets === 6 ? words.enough : words.pet[(pets - 1) % words.pet.length]); return; }
  if (pets > 9) { show('angry'); tell(words.angry); return; }
  show(pets > 5 ? 'laughing' : 'love'); burst('heart', x, y, 5);
  if (pets === 6) tell(words.enough);
  else if (pets <= 3) tell(words.pet[pets - 1]);
}
nest.addEventListener('click', () => { const box = nest.getBoundingClientRect(); stroke(box.left + 22, box.top + 22); });
const period = $('.period');
period.addEventListener('click', () => { const box = period.getBoundingClientRect(); stroke(box.left + box.width / 2, box.top + box.height / 3, $('.pet', period)); });

$$('.star, .face').forEach((button) => button.addEventListener('click', () => { const box = button.getBoundingClientRect(); stroke(box.left + box.width / 2, box.top + box.height * 0.35, $('.pet', button)); }));

// He sees what you copy, like in the app. It goes nowhere: only into his own words.
addEventListener('copy', () => {
  const text = getSelection().toString().trim().replace(/\s+/g, ' ');
  if (!text) return;
  act('happy');
  tell(words.copied.replace('%', text.length > 34 ? `${text.slice(0, 32)}…` : text));
});
$$('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
  const label = $('b', button), before = label.innerHTML;
  if (label.dataset.busy) return;
  try { await navigator.clipboard.writeText(button.dataset.copy); } catch { return; }
  label.textContent = words.got; label.dataset.busy = 1;
  act('happy'); tell(words.copied.replace('%', 'brew install…'));
  setTimeout(() => { label.innerHTML = before; delete label.dataset.busy; }, 1800);
}));
$$('[data-download]').forEach((link) => link.addEventListener('click', () => { act('dancing', 4000); tell(words.download); }));

// Left alone he dozes off; any move wakes him.
let idle = 0;
function awake() {
  clearTimeout(idle);
  if (asleep) { asleep = false; act('surprised'); tell(words.woke); }
  idle = setTimeout(() => { asleep = true; setMood(fluff, 'sleeping'); tell(words.idle, 2600); }, 45000);
}
['pointermove', 'scroll', 'keydown', 'pointerdown'].forEach((name) => addEventListener(name, awake, { passive: true }));
awake();
const hour = new Date().getHours();
setTimeout(() => { if (scrollY < 300) { act(hour < 5 ? 'yawning' : 'happy'); if (hour < 5) tell(words.night, 4200); } }, 1600);

// ---- Words come in, sections get a remark ----
const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('seen'); reveal.unobserve(entry.target); } }), { rootMargin: '0px 0px -4% 0px' });
$$('.hero-copy, .hint, .step-copy, .look-grid > div, .receipt, .split > div, .side-by-side, .block .wrap > .title, .block .wrap > .lead, .out, .wrap > .note, .made .wrap, .field, .where > div, .all-head > div, .wall > li, .plan, .last .wrap').forEach((element) => reveal.observe(element));
const remarks = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (!entry.isIntersecting) return;
  remarks.unobserve(entry.target);
  act('happy'); tell(words[entry.target.dataset.say]);
}), { threshold: 0.3 });
$$('[data-say]').forEach((element) => remarks.observe(element));

// ---- The journey ----
const mac = createMac($('#mac'), words);
const carry = $('.carry'), steps = $$('.step'), scenes = [$('.hero'), ...steps], rail = $('.rail'), journey = $('.journey');
let tops = [], end = 0, current = '';
const measure = () => { tops = scenes.map((scene) => scene.getBoundingClientRect().top + scrollY); end = journey.getBoundingClientRect().bottom + scrollY; };
const smoother = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * x * (x * (x * 6 - 15) + 10); };
// A jump by a link or by Tab isn't held back by the steps' snapping.
let free = 0;
const loose = () => { free = performance.now() + 1200; html.classList.remove('snap'); };
$$('a[href^="#"]').forEach((link) => link.addEventListener('click', loose));
addEventListener('keydown', (event) => { if (event.key === 'Tab') loose(); });
let lastY = scrollY, lastT = performance.now(), rush = 0;
function travel() {
  const y = scrollY, tall = innerHeight;
  // The step in the middle of the window is the one that plays.
  let index = 0;
  tops.forEach((top, i) => { if (y + tall * 0.5 >= top) index = i; });
  const name = scenes[index].dataset.scene;
  if (name !== current && (wide.matches || index || y < tall)) {
    current = name; mac.play(name);
    $$('.caption').forEach((caption) => caption.classList.toggle('on', caption.dataset.for === name));
    $$('li', rail).forEach((item) => item.classList.toggle('on', item.dataset.for === scenes[index].id));
  }
  if (!wide.matches && !index) $$('.caption').forEach((caption, i) => caption.classList.toggle('on', !i));
  rail.classList.toggle('away', y > end - tall * 0.9);
  html.classList.toggle('snap', performance.now() > free && !wide.matches && !still && y > tops[1] - tall * 0.6 && y < end - 10);
  if (wide.matches) {
    // Scrolled on, the big Fluff hops into the notch: the story goes on inside.
    $('#mac').style.setProperty('--scroll', smoother(y / (tall * 0.5)).toFixed(3));
    // Right, left, right: between two steps the Mac flies over, a little smaller and turned on the way.
    let next = 1; while (next < tops.length && y >= tops[next]) next++;
    const side = (i) => (i === 0 || steps[i - 1]?.dataset.side === 'right' ? 1 : -1);
    const from = side(next - 1), to = next < tops.length ? side(next) : from;
    const t = next < tops.length ? smoother((y - (tops[next] - tall)) / tall) : 0, arc = Math.sin(t * Math.PI), direction = to - from;
    // It leans out of the column a little, but never under the rail of numbers.
    const wideness = carry.offsetWidth, reach = Math.min(journey.clientWidth / 2 - 6, document.documentElement.clientWidth / 2 - 62 - wideness * 0.055) - wideness / 2;
    carry.style.transform = `translate3d(${(from + direction * t) * reach}px, ${-arc * tall * 0.05}px, 0) rotateY(${direction * arc * 9}deg) rotateZ(${-direction * Math.sin(t * Math.PI * 2) * 1.6}deg) scale(${1 - arc * 0.12})`;
  } else carry.style.transform = '';
  // Thrown down the page, he gets seasick.
  const now = performance.now();
  if (now - lastT > 60) {
    const pace = Math.abs(y - lastY) / (now - lastT);
    rush = pace > 7 && !document.hidden ? rush + 1 : Math.max(0, rush - 0.5);
    if (rush > 5) { rush = -60; act('dizzy', 3000); tell(words.fast); }
    lastY = y; lastT = now;
  }
}

// ---- Paw prints, from the first words down to where he sits ----
const trail = $('.trail');
let prints = [];
function pave() {
  trail.innerHTML = '';
  prints = [];
  if (!wide.matches) return;
  const seat = period.getBoundingClientRect(), goal = { x: seat.left + seat.width / 2, y: seat.top + scrollY };
  const width = document.documentElement.clientWidth, start = innerHeight * 0.86;
  // He walks around the words, not over them.
  const words = $$('main .title, main .count, main .wall ul, main .wall h3, main .lead, main .tags, main .kicker, main .actions, main .brew, main .hint, main .scroll, .panel-stand, .note, .out, .where > div, .plan, .faq, .field, .wordmark').map((element) => { const box = element.getBoundingClientRect(); return [box.left - 26, box.top + scrollY - 26, box.right + 26, box.bottom + scrollY + 26]; });
  trail.setAttribute('height', goal.y); trail.style.height = `${goal.y}px`;
  trail.innerHTML = '<defs><path id="paw" d="M6 0h6v2h2v4h-2v2H6V6H4V2h2zM1 7h3v4H1zM5 11h3v4H5zM10 11h3v4h-3zM14 7h3v4h-3z" shape-rendering="crispEdges"/></defs>';
  const at = (y) => {
    const t = (y - start) / (goal.y - start), settle = Math.max(0, (t - 0.94) / 0.06);
    const swing = width / 2 + Math.sin(y / innerHeight * 1.55 + 0.4) * width * 0.44;
    return swing + (goal.x - swing) * settle * settle * (3 - 2 * settle);
  };
  let y = start, side = 1;
  const html = [];
  while (y < goal.y - 30) {
    const x = at(y), slope = at(y + 8) - x, angle = -Math.atan2(slope, 8), step = 46;
    const left = x + Math.cos(angle) * 11 * side, top = y + Math.sin(angle) * 11 * side;
    if (!words.some(([x1, y1, x2, y2]) => left > x1 && left < x2 && top > y1 && top < y2)) {
      html.push(`<use href="#paw" transform="translate(${left.toFixed(0)} ${top.toFixed(0)}) translate(-9 -8)"/>`);
      prints.push({ y: top });
    }
    side = -side; y += Math.max(6, step * Math.cos(angle));
  }
  trail.insertAdjacentHTML('beforeend', html.join(''));
  $$('use', trail).forEach((element, i) => { prints[i].element = element; });
  walked = 0; walk();
}
let walked = 0;
function walk() {
  if (!prints.length) return;
  const room = document.documentElement.scrollHeight - innerHeight, head = scrollY + innerHeight * (0.62 + 0.4 * Math.min(1, scrollY / room) ** 8);
  while (walked < prints.length && prints[walked].y < head) prints[walked++].element.classList.add('on');
  while (walked > 0 && prints[walked - 1].y >= head) prints[--walked].element.classList.remove('on');
  prints.slice(Math.max(0, walked - 12), walked).forEach(({ element }, i, list) => element.classList.toggle('fresh', i >= list.length - 4));
}

let queued = false;
function scrolled() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; travel(); walk(); }); }
addEventListener('scroll', scrolled, { passive: true });
let settle = 0;
new ResizeObserver(() => { measure(); travel(); clearTimeout(settle); settle = setTimeout(pave, 250); }).observe(document.body);
addEventListener('resize', scrolled);
addEventListener('load', () => setTimeout(mac.warm, 1200));
measure(); travel();

// ---- Dust ----
(function dust() {
  if (still) return;
  const canvas = $('.dust'), ctx = canvas.getContext('2d');
  let width = 0, height = 0, grains = [], mouse = { x: -999, y: -999 }, shade = ['', ''];
  const tint = () => { const style = getComputedStyle(html); shade = [style.getPropertyValue('--ink'), style.getPropertyValue('--hot')]; };
  const size = () => {
    width = canvas.width = innerWidth; height = canvas.height = innerHeight;
    grains = Array.from({ length: Math.min(170, Math.round(width * height / 8500)) }, () => ({ x: Math.random() * width, y: Math.random() * height, z: 0.25 + Math.random() * 0.75, p: Math.random() * 7, hot: Math.random() < 0.2, dx: 0, dy: 0 }));
  };
  size(); tint();
  addEventListener('resize', size);
  addEventListener('fluff:scruff', tint);
  addEventListener('pointermove', (event) => { mouse = { x: event.clientX, y: event.clientY }; }, { passive: true });
  let before = scrollY;
  (function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const moved = scrollY - before; before = scrollY;
    ctx.clearRect(0, 0, width, height);
    for (const grain of grains) {
      grain.y = (grain.y - moved * grain.z * 0.16 - grain.z * 0.12 + height) % height;
      const ax = grain.x + grain.dx - mouse.x, ay = grain.y + grain.dy - mouse.y, far = Math.hypot(ax, ay) || 1, push = Math.max(0, 1 - far / 130) * 5;
      grain.dx = (grain.dx + ax / far * push) * 0.93; grain.dy = (grain.dy + ay / far * push) * 0.93;
      const side = grain.z > 0.75 ? 4 : grain.z > 0.45 ? 3 : 2;
      ctx.globalAlpha = grain.z * (grain.hot ? 0.75 : 0.32) * (0.65 + 0.35 * Math.sin(now / 900 + grain.p));
      ctx.fillStyle = shade[+grain.hot];
      ctx.fillRect(Math.round((grain.x + grain.dx) / 2) * 2, Math.round((grain.y + grain.dy) / 2) * 2, side, side);
    }
  })(performance.now());
})();

// ---- Look closer ----
// A list of pictures and the frame they are shown in: the gallery, and the money below.
function createCloser(root) {
  const closer = $('.closer-island img', root), reel = $('.closer-island video', root), frame = $('.closer-screen', root), caption = $('.closer figcaption', root);
  let picked = 0;
  function pick(button = $('.items [aria-current]', root), moved = true) {
    const turn = ++picked, words = $('em', button), next = new Image();
    $$('.items button', root).forEach((other) => (other === button ? other.setAttribute('aria-current', 'true') : other.removeAttribute('aria-current')));
    const name = button.dataset.shot;
    closer.classList.add('off'); reel.classList.remove('on'); reel.pause();
    next.src = shotURL(name);
    ready(next).then(() => {
      if (turn !== picked) return;
      closer.src = next.src; closer.alt = ($(isScruff() ? '.drunk' : '.sober', words) || words).textContent; caption.innerHTML = words.innerHTML;
      // The game takes the whole screen, not the island.
      frame.classList.toggle('full', name === 'strike');
      frame.classList.toggle('window-shot', 'window' in button.dataset);
      // A film rolls over its still picture, but only for who asked: not on the page's own start.
      if (moved && !still && films.includes(name)) roll(reel, name).then(() => { if (turn === picked) reel.classList.add('on'); else reel.pause(); });
      if (moved) frame.scrollLeft = 0;
      closer.classList.remove('off');
    });
  }
  $$('.items button', root).forEach((button) => button.addEventListener('click', () => pick(button)));
  return pick;
}
const chips = $$('.chips button'), lists = $$('#look .items'), pick = createCloser($('#look')), pickMoney = createCloser($('#money'));
// The hamster and the jar come alive once they are on the screen.
new IntersectionObserver(([entry], watch) => { if (entry.isIntersecting) { watch.disconnect(); pickMoney(); } }, { threshold: 0.5 }).observe($('#money .closer'));
chips.forEach((chip, index) => {
  chip.tabIndex = index ? -1 : 0;
  chip.addEventListener('click', () => {
    chips.forEach((other, i) => { other.setAttribute('aria-selected', i === index); other.tabIndex = i === index ? 0 : -1; lists[i].hidden = i !== index; });
    pick($('button', lists[index]));
  });
  chip.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) { const next = chips[(index + step + chips.length) % chips.length]; next.focus(); next.click(); }
  });
});

// ---- Fluff or Scruff: the whole site is one of them, and stays so on the next visit and in the other language ----
const stand = $('[data-scruff-pet]'), game = createGame($('.field'), () => {});
function turn(on) {
  html.classList.toggle('scruff', on);
  try { localStorage.fluffMode = on ? 'scruff' : 'fluff'; } catch { /* a private window forgets, that's fine */ }
  swap(); dressAll(); game.dress(); pick(undefined, false); pickMoney(undefined, false);
  dispatchEvent(new Event('fluff:scruff'));
  clearTimeout(settle); settle = setTimeout(() => { measure(); travel(); pave(); }, 250);
  setMood(stand, on ? 'burping' : 'love');
  setTimeout(() => setMood(stand, isScruff() ? 'idle' : 'angry'), on ? 2600 : 3200);
  act(on ? 'burping' : 'love'); tell(words.hello, 4200);
  if (!on || still) return;
  for (let i = 0; i < 26; i++) {
    const mug = new Image();
    mug.src = 'assets/pets/food-beer.webp'; mug.alt = ''; mug.className = 'beer';
    mug.style.left = `${Math.random() * 98}vw`;
    mug.style.setProperty('--t', `${1.6 + Math.random() * 1.8}s`); mug.style.setProperty('--d', `${Math.random() * 1.3}s`); mug.style.setProperty('--r', `${(Math.random() - 0.5) * 700}deg`);
    document.body.append(mug);
    setTimeout(() => mug.remove(), 5200);
  }
}
$$('[data-turn]').forEach((button) => button.addEventListener('click', () => {
  const on = button.dataset.turn === 'other' ? !isScruff() : button.dataset.turn === 'scruff';
  // Whoever is here already takes you back up.
  if (on === isScruff()) scrollTo({ top: 0 }); else turn(on);
}));
if (isScruff()) { pick(undefined, false); pickMoney(undefined, false); setMood(stand, 'idle'); }
