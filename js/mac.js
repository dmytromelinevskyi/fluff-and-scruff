// The Mac on the page. A small director plays a scene for every step: the pointer, the island, the drops, the pet.
// Some pictures live: the money room and Fluff Strike are films (tools/films.mjs).
// All places are in points of the 930-point desktop; the open island is 846 × 342 and starts at x = 42.
import { setMood, burst, preload, still, isScruff } from './pets.js';
import { places } from './places.js';
import { createDrop } from './drop.js';

const DESK = 930, MIDDLE = DESK / 2, WIDE = 846, LEFT = (DESK - WIDE) / 2;
const lang = document.documentElement.lang;
const uk = lang === 'uk';
const who = () => (isScruff() ? 'scruff' : 'fluff');
// Decoded, so that it doesn't flash; a page in the background decodes nothing, so it isn't waited for long.
export const ready = (image) => Promise.race([image.decode().catch(() => {}), new Promise((done) => setTimeout(done, 1500))]);
// Moving pictures the app drew frame by frame; with «reduce motion» their still ones stay.
export const films = ['money', 'strike', 'play'];
export const filmURL = (name) => `assets/films/${name}-${lang}${isScruff() ? '-scruff' : ''}.mp4?v=${document.documentElement.dataset.shots}`;
// Plays a film from its start, once it can; a slow line is not waited for long.
export async function roll(video, name) {
  const file = filmURL(name);
  if (video.dataset.file !== file) { video.dataset.file = file; video.src = file; } else video.currentTime = 0;
  await Promise.race([new Promise((done) => (video.readyState > 2 ? done() : video.addEventListener('canplay', done, { once: true }))), new Promise((done) => setTimeout(done, 2500))]);
  video.play().catch(() => {});
}
export const shotURL = (name) => `assets/tabs/${name}-${lang}${isScruff() ? '-scruff' : ''}.webp?v=${document.documentElement.dataset.shots}`;

// How the sections stand in the camera's row; what each opens, and where every picture of the site belongs. The demo's icons really work.
const rows = { left: [['home'], ['pet', 'games', 'friends'], ['sound', 'time']], right: [['files', 'vault'], ['mac', 'agents'], ['money', 'ukraine']] };
const tabs = { home: ['home'], pet: ['pet', 'wardrobe', 'levels'], games: ['games', 'play'], friends: ['friends'], sound: ['music', 'focus', 'sound'], time: ['tasks', 'timer', 'events', 'notes', 'hours'], files: ['clipboard', 'shelf'], vault: ['cards'], mac: ['mac', 'power', 'actions', 'devices', 'notifications', 'letters'], agents: ['claude'], money: ['money', 'analytics', 'invest', 'goals', 'split', 'clients', 'rates'], ukraine: ['light'] };
const sectionOf = (tab) => Object.keys(tabs).find((name) => tabs[name].includes(tab));

// A closed section is a 32-point icon; the open one is its pill with 7 points of air on both sides.
function iconAt(x, tab) {
  const open = sectionOf(tab), [from, to] = places[lang][who()][tab].pill;
  const wide = (name) => (name === open ? to - from + 14 : 32);
  const walk = (groups, start) => {
    let at = start;
    for (const [index, group] of groups.entries()) {
      if (index) at += 8;
      for (const name of group) {
        if (x >= at && x < at + wide(name)) return name;
        at += wide(name);
      }
    }
    return null;
  };
  const all = (groups) => groups.flat().reduce((sum, name) => sum + wide(name), 0) + (groups.length - 1) * 8;
  // On Home the pencil stands at the right edge.
  return walk(rows.left, 10) || walk(rows.right, (tab === 'home' ? 772 : 804) - all(rows.right));
}
const tabAt = (x, tab) => tabs[sectionOf(tab)].find((name) => { const [from, to] = places[lang][who()][name].tab || []; return x >= from - 4 && x < to + 4; });

export function createMac(root, words) {
  const $ = (selector) => root.querySelector(selector);
  const cam = $('.cam'), screen = $('.screen'), island = $('.island'), cursor = $('.cursor'), ring = $('.ring'), glow = $('.glow'), keys = $('.keys'), edges = $('.edges'), note = $('.window.pad'), chat = $('.window.chat'), job = $('.window.job'), mobile = $('.mobile'), mark = $('mark'), film = $('.film'), arcade = $('.arcade'), flash = $('.flash'), right = $('.right'), guest = $('.guest'), pet = $('[data-mac-pet]'), big = $('[data-open-pet]'), star = $('[data-star]'), bar = $('.dockbar'), panel = $('.panel'), opened = $('.opened-window'), sheet = $('.sheet'), song = $('.song'), clocks = root.querySelectorAll('[data-clock]');
  const drop = createDrop($('.drop'), { unit: () => screen.clientWidth / DESK, zoom: () => stage.view?.[0] || 1 });
  const shots = [...root.querySelectorAll('.shot')];
  const small = () => matchMedia('(max-width: 1080px)').matches;
  let tab = null, run = 0, visiting = false, scene = null, shown = '', iw = 281;
  const tick = () => clocks.forEach((clock) => { clock.textContent = shown || new Date().toLocaleTimeString('uk', { hour: '2-digit', minute: '2-digit' }); });

  const url = (name) => shotURL(name === 'pet' && !still ? 'petbare' : name);
  const cache = new Map();
  const picture = (name) => {
    const file = url(name);
    if (!cache.has(file)) cache.set(file, new Promise((done) => { const image = new Image(); image.onload = image.onerror = done; image.src = file; }));
    return cache.get(file);
  };

  // ---- What a scene can do ----
  const stage = {
    look(z, x, y) {
      const scale = screen.clientWidth / DESK, tall = screen.clientHeight / scale;
      const clamp = (value, low) => Math.min(0, Math.max(low, value));
      const tx = clamp(DESK / 2 - x * z, DESK - DESK * z), ty = clamp(tall / 2 - y * z, tall - tall * z);
      cam.style.transform = `translate(${tx * scale}px, ${ty * scale}px) scale(${z})`;
      stage.view = [z, x, y];
    },
    // Closed, the camera comes near; open, it steps back and on a phone goes on to the part that matters.
    near() { stage.look(small() ? 2 : 1.6, MIDDLE, 0); cam.classList.add('near'); },
    far() { stage.look(small() ? 1.1 : 1, MIDDLE, 0); cam.classList.remove('near'); },
    part(x, y, z = 2.1) { if (small()) stage.look(z, LEFT + x, y); },
    pet(mood) { setMood(pet, mood); setMood(star, mood); },
    // On the first screen he stands in front of the Mac, big; to open the island he hops into the notch.
    hop(into) { root.style.setProperty('--hop', into ? 1 : 0); },
    // Further down he lives in the notch; when he is the one to look at, he comes out again.
    out(on) { root.classList.toggle('out', on); root.style.setProperty('--out', on ? 1 : 0); },
    // What time it is on this Mac: the clock and the sky.
    time(sky, text) { cam.dataset.sky = sky; shown = text; tick(); },
    big(mood) { setMood(big, mood); },
    async show(name) {
      await picture(name);
      const now = shots.find((shot) => shot.classList.contains('on')), next = shots.find((shot) => shot !== now);
      next.src = url(name);
      await ready(next);
      now?.classList.remove('on');
      next.classList.add('on');
      tab = name;
      big.classList.toggle('on', name === 'pet' && !still);
      ring.classList.remove('on');
      const live = films.includes(name) && !still;
      if (live) await roll(film, name); else film.pause();
      film.classList.toggle('on', live);
    },
    async open(name) {
      stage.hush();
      await stage.show(name);
      stage.far();
      cam.classList.add('opened'); island.classList.add('is-open');
    },
    close() { island.classList.remove('is-open'); cam.classList.remove('opened'); ring.classList.remove('on'); film.pause(); stage.near(); },
    // His line, or a friend's one: that hangs under the camera, with a bubble.
    say(text, name = words.you, tone = '') {
      const own = name === words.you, tint = { alarm: '#ff4136', calm: '#4fcf7f' }[tone] || (own ? (isScruff() ? '#d08a40' : '#e8d3a0') : '#5ad3c3');
      drop.say(text, name, { neck: own ? 465 - iw / 2 + 42 : 465, room: own ? 30 : iw / 2 - 12, tint, alarm: !!tone, speech: own, mark: { alarm: 'warn', calm: 'calm' }[tone] || (own ? '' : 'bubble') });
    },
    hush() { drop.hush(); },
    // The Dock, a panel over the desktop (⌘Tab, the windows over the Dock) and a window that stands open.
    dock(on) { bar.classList.toggle('on', on); },
    async panel(name, x, y, w) {
      await picture(name);
      const [next, now] = [document.createElement('img'), panel.firstElementChild];
      next.alt = ''; next.src = url(name); await ready(next);
      if (now) now.replaceWith(next); else panel.append(next);
      for (const [key, value] of Object.entries({ x, y, w })) panel.style.setProperty(`--${key}`, value);
      panel.classList.add('on');
    },
    away() { panel.classList.remove('on'); },
    async window(name) {
      opened.classList.remove('on'); await picture(name);
      opened.src = url(name); await ready(opened); opened.classList.add('on');
    },
    // Work that goes on by itself: how much of it is done, and how long the bar takes to get there.
    job(percent, ms = 0) {
      const [title, file, ready] = words.job;
      job.querySelector('span').textContent = title; job.querySelector('b').textContent = file;
      job.querySelector('em').textContent = percent < 100 ? `${percent}%` : ready;
      job.style.setProperty('--done', percent / 100); job.style.setProperty('--ms', `${ms}ms`); job.classList.add('on');
    },
    // The lid goes down and up; what is on the screen stays there, only nobody sees it.
    lid(shut) { root.classList.toggle('shut', shut); },
    // The owner's phone by the Mac, and what is written on it.
    mobile(clock) { mobile.querySelector('time').textContent = clock; mobile.querySelector('b').textContent = words.phone[0]; mobile.lastElementChild.replaceChildren(); mobile.classList.add('on'); },
    message(text, mine) { const line = document.createElement('p'); line.className = mine ? 'mine' : ''; line.textContent = text; mobile.lastElementChild.append(line); },
    // The same window a moment later, and what a poke does to it.
    async turn(name) { await picture(name); opened.src = url(name); await ready(opened); },
    nudge() { opened.animate({ translate: ['0', '1.6% 0', '-1% 0', '0', '1.6% 0', '-1% 0', '0', '1.6% 0', '0'] }, { duration: 900, easing: 'ease-out' }); },
    // What was copied goes up into the notch: from where on the desktop, and what it looks like.
    fly(look, x, y) {
      const thing = document.createElement('div');
      thing.className = 'thing'; thing.innerHTML = look;
      for (const [key, value] of Object.entries({ x, y, to: 465 - iw / 2 + 26 })) thing.style.setProperty(`--${key}`, value);
      cam.append(thing);
      setTimeout(() => thing.remove(), 1500);
    },
    wing(html = '', width = 281) { iw = width; right.innerHTML = html; island.style.setProperty('--iw', width); glow.style.width = `calc(${width} * var(--u))`; },
    glow(colour) { glow.classList.toggle('on', !!colour); if (colour) glow.style.setProperty('--c', colour); },
    // An alert lights the edges of the screen as well, and so does the power when it is back, warmly.
    edges(on, colour = 'rgba(255, 36, 36, 0.75)') { edges.classList.toggle('on', on); if (on) edges.style.setProperty('--e', colour); },
    // The room goes dark with the power; a candle gives a little of it back.
    dark(level) { cam.style.setProperty('--dark', level); if (!level) cam.style.setProperty('--candle', 0); },
    // The app's own bulb or candle beside him (assets/light.webp), and the time that is left.
    light(thing, left = '') {
      const flame = thing.startsWith('candle'), column = flame ? 3 + (5 - thing.slice(6)) * 2 : ['on', 'dim', 'off'].indexOf(thing);
      if (iw !== 330) stage.wing('<i class="bulb"></i><time></time>', 330);
      const bulb = right.querySelector('.bulb');
      bulb.style.setProperty('--n', column); bulb.classList.toggle('flame', flame); cam.style.setProperty('--candle', flame ? 1 : 0);
      right.querySelector('time').textContent = left;
    },
    key(...names) { keys.innerHTML = names.map((name) => `<kbd>${name}</kbd>`).join(''); keys.classList.add('on'); setTimeout(() => keys.classList.remove('on'), 1100); },
    pointer(x, y, ms = 700) { if (small()) return; cursor.style.setProperty('--ms', `${ms}ms`); cursor.style.setProperty('--x', x); cursor.style.setProperty('--y', y); cursor.classList.add('on'); },
    tap() { cursor.classList.add('down'); setTimeout(() => cursor.classList.remove('down'), 160); },
    // A key that is held down for as long as the scene needs it.
    hold(name) { keys.classList.toggle('held', !!name); if (name) { keys.innerHTML = `<kbd>${name}</kbd>`; } keys.classList.toggle('on', !!name); },
    // What grows from under the notch: a notification's line beside the island, or the paper of the dictation over it. The next picture takes the place of the last one.
    async sheet(name, over = false) {
      if (!name) { sheet.classList.remove('on'); return; }
      await picture(name);
      const image = sheet.firstElementChild, next = image.cloneNode();
      next.src = url(name); await ready(next); image.replaceWith(next);
      sheet.classList.toggle('over', over); sheet.style.setProperty('--w', over ? 470 : 440); sheet.classList.add('on');
    },
    // The Mac is locked: only the sky, the clock and his card are left.
    lock(on) { cam.classList.toggle('is-locked', on); if (!on) song.classList.remove('on'); },
    async song(name) {
      await picture(name); await picture('record');
      const image = song.firstElementChild, next = image.cloneNode();
      next.src = url(name); await ready(next); image.replaceWith(next);
      song.lastElementChild.style.backgroundImage = `url("${url('record')}")`; song.classList.add('on');
    },
    shake(on) { cam.classList.toggle('loud', on); },
    ring(x, y, w, h) { for (const [key, value] of Object.entries({ x, y, w, h })) ring.style.setProperty(`--${key}`, value); ring.classList.add('on'); },
    bits(kind, x, y) {
      const box = island.getBoundingClientRect(), unit = box.width / WIDE;
      // Scruff has beer for crumbs and for love.
      burst(isScruff() ? 'beer' : kind, box.left + x * unit, box.top + y * unit, 8);
    },
    // What the note says, and what of it gets copied.
    write(text, hit) { note.querySelector('p').firstChild.data = words[text]; mark.textContent = words[hit]; chat.classList.remove('sent', 'typing'); chat.querySelector('.theirs').textContent = words.where; chat.querySelector('.mine').textContent = words.address; },
    reset() {
      island.classList.remove('is-open'); cam.classList.remove('opened');
      drop.clear();
      film.pause(); film.classList.remove('on'); arcade.pause(); cam.classList.remove('playing', 'loud');
      [bar, panel, opened, note, chat, job, mobile, arcade, mark, keys, glow, edges, cursor, guest, ring, flash, sheet, song].forEach((part) => part.classList.remove('on'));
      stage.dark(0); stage.hold(); stage.lock(false); chat.classList.remove('typing');
      opened.classList.remove('talk'); stage.lid(false); stage.pet('idle'); stage.wing(); stage.hop(false); stage.out(false); stage.near();
    },
  };
  const sign = (path, colour, text = '') => `<svg viewBox="0 0 8 8" fill="${colour}" shape-rendering="crispEdges"><path fill-rule="evenodd" d="${path}"/></svg>${text}`;
  const playing = '<i class="cover"></i><span class="eq"><i></i><i></i><i></i><i></i></span>';

  // What several scenes do.
  const copied = async (look, x, y) => { stage.key('⌘', 'C'); stage.fly(look, x, y); await new Promise((go) => setTimeout(go, 650)); stage.pet('clapping'); };
  // An old copy, the last one in the list, is back on the clipboard with one click.
  const recall = async (wait) => {
    await stage.open('clipnew'); await wait(1300);
    stage.part(200, 250, 1.9);
    stage.pointer(LEFT + 200, 279); await wait(850);
    stage.ring(16, 261, 814, 36); await wait(500); stage.tap(); await stage.show('clipboard');
  };
  // ⌘Tab, once more and once more: the window you were looking for.
  const switcher = async (wait, y = 185) => {
    for (const number of [1, 2, 3]) { stage.key('⌘', 'Tab'); await stage.panel(`switcher${number}`, 33, y, 864); await wait(number === 1 ? 1500 : 750); }
    stage.away(); stage.pet('clapping'); await stage.window('photo');
  };
  const mixer = async (wait) => {
    const [from, to] = places[lang][who()].sound.tab;
    stage.far(); stage.pointer(LEFT + (from + to) / 2, 52); await wait(850);
    stage.tap(); await stage.show('sound'); await wait(700);
    stage.part(420, 210, 1.5); stage.ring(16, 207, 814, 60); stage.pointer(LEFT + 535, 248);
  };

  const scenes = {
    // Why anybody needs him, in half a minute: what was copied over is still there, he warns by himself, the window that was lost, a volume for every app, a game.
    async hero(wait) {
      if (!small()) stage.look(1.32, MIDDLE, 0);
      stage.write('home', 'address');
      stage.pet('happy'); note.classList.add('on'); await wait(1300);
      stage.pointer(500, 268, 10); await wait(150);
      mark.classList.add('on'); stage.pointer(640, 275, 600); await wait(800);
      await copied(words.address, 500, 262); await wait(500);
      note.classList.remove('on'); mark.classList.remove('on'); await wait(300);
      stage.pointer(690, 394, 420); await wait(480); await copied('<s></s>#8CDBC7', 600, 380); await wait(500);
      stage.pointer(465, 18); await wait(750);
      await recall(wait); await wait(1300);
      stage.pointer(675, 430); await wait(400);
      stage.close(); stage.pet('surprised'); await wait(700);
      stage.say(uk ? words.power : words.meet); await wait(4000);
      stage.hush(); stage.far(); await wait(600);
      cursor.classList.remove('on'); await switcher(wait, 90); await wait(1700);
      opened.classList.remove('on'); stage.pointer(640, 330, 10); await wait(200);
      stage.pointer(465, 18); await wait(750);
      await stage.open('sound'); await wait(500); stage.part(420, 210, 1.5); stage.ring(16, 207, 814, 60); stage.pointer(LEFT + 535, 248); await wait(2300);
      stage.far(); stage.pointer(LEFT + 90, 17); await wait(850);
      cursor.classList.remove('on'); await stage.show('play'); await wait(6600);
      stage.close(); stage.pet('dancing'); await wait(2400);
    },
    // What happens to the Mac happens to him: the camera comes right up to the notch, and every moment brings another him.
    async life(wait) {
      const moments = [
        ['charging', 'day', '09:20', sign('M4 0h2v2H5v1h2v2H6v1H5v1H4v1H3V6h1V5H2V3h1V2h1z', '#ffd23f', '38%')],
        ['earsCovered', 'day', '11:05', sign('M0 3h2v2H0zM2 2h1v4H2zM3 1h1v6H3zM5 3h1v2H5zM7 1h1v6H7z', '#fff', '100%'), 'loud'],
        ['posing', 'day', '13:40', sign('M2 1h3v1h3v5H0V2h2zM3 3v2h2V3z', '#fff')],
        ['hot', 'day', '16:10', sign('M3 0h2v5h1v2H5v1H3V7H2V5h1z', '#ff5a4a', `<b class="hot">${words.hot}</b>`), '', '#ff6a2a'],
        ['dancing', 'dusk', '18:00', playing],
        [isScruff() ? 'laughing' : 'yawning', 'night', '03:00', sign('M3 0h3v1H5v1H4v3h1v1h2v1H6v1H3V7H2V6H1V2h1V1h1z', '#ffe9a8', '03:00')],
      ];
      moments.forEach(([mood]) => preload(who(), mood));
      stage.out(true); await wait(900);
      for (const [index, [mood, sky, hour, wing, stir, glow]] of moments.entries()) {
        stage.time(sky, hour); stage.wing(wing, 330); stage.glow(glow);
        if (mood === 'posing') { flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on'); }
        stage.pet(mood); stage.shake(stir === 'loud'); await wait(250);
        stage.say(words.life[index]); await wait(2450);
        // His last words are gone before he takes the next pose.
        stage.hush(); await wait(350);
      }
      stage.shake(false); stage.out(false); stage.glow(); stage.wing(); await wait(700);
      stage.pet('idle');
      const feed = uk ? [301, 157] : [290, 157];
      stage.pointer(505, 250, 10); await wait(120);
      stage.pointer(465, 18); await wait(750);
      stage.big('idle');
      await stage.open('pet'); await wait(1100);
      stage.pointer(LEFT + feed[0], feed[1]); stage.part(150, 200, 1.9); await wait(900);
      stage.tap(); stage.big('eating'); await wait(500);
      stage.bits('crumb', 120, 215); await wait(900); stage.bits('crumb', 120, 215); await wait(900);
      stage.pointer(LEFT + 130, 215); await wait(800);
      stage.big('love'); stage.tap(); stage.bits('heart', 120, 190); await wait(900); stage.bits('heart', 120, 190); await wait(1300);
      stage.big('dancing'); await wait(2400);
      stage.pointer(675, 430); await wait(500);
      stage.close(); stage.pet('happy'); await wait(700);
      stage.say(words.fed); await wait(3200);
    },
    // An address copied in the morning is still there after a color, a link and a screenshot, when a friend asks for it.
    async copy(wait) {
      stage.write('home', 'address');
      stage.pointer(635, 420, 10);
      note.classList.add('on'); await wait(700);
      stage.look(small() ? 1.55 : 1, MIDDLE, 120);
      stage.pointer(500, 268); await wait(650);
      mark.classList.add('on'); stage.pointer(640, 275, 600); await wait(800);
      await copied(words.address, 500, 262); await wait(700);
      note.classList.remove('on'); mark.classList.remove('on'); await wait(300);
      for (const [look, x, y] of [[`<u></u>${words.page}`, 250, 330], ['<s></s>#8CDBC7', 600, 380], ['<em></em>', 340, 240]]) { stage.pointer(x + 90, y + 14, 420); await wait(480); await copied(look, x, y); await wait(250); }
      stage.pet('happy'); chat.classList.add('on'); await wait(1900);
      stage.pointer(465, 18); await wait(750);
      await recall(wait); await wait(1300);
      stage.pointer(560, 330); await wait(500);
      stage.close(); stage.look(small() ? 1.55 : 1, MIDDLE, 120); await wait(700);
      stage.key('⌘', 'V'); await wait(300); chat.classList.add('sent'); stage.pet('happy'); await wait(900);
      stage.say(words.pasted); await wait(3600);
    },
    // Five minutes before a meeting: in with one click, the music down and the call up.
    // A friend writes from the notch, gets no answer and pokes; then the pet comes in person.
    async chat(wait) {
      const [who, name, line] = words.friend;
      for (const step of [1, 2, 3, 4, 5, 6]) picture(`talk${step}`);
      preload(who, 'walking'); preload(who, 'love');
      await wait(500);
      stage.pet('surprised'); stage.say(line, name); await wait(2600);
      stage.pointer(620, 330, 10); await wait(100); stage.pointer(480, 62); await wait(750);
      stage.tap(); stage.hush(); stage.pet('happy');
      // Near enough to read, and down the talk as it goes.
      const down = (y) => stage.look(small() ? 2.45 : 1.85, MIDDLE, y);
      down(218);
      opened.classList.add('talk'); await stage.window('talk1'); cursor.classList.remove('on'); await wait(1300);
      await stage.turn('talk2'); await wait(1700);
      stage.nudge(); await stage.turn('talk3'); await wait(1700);
      await stage.turn('talk4'); down(312); stage.pet('angry'); await wait(2600);
      await stage.turn('talk5'); await wait(1800);
      await stage.turn('talk6'); await wait(1100);
      opened.classList.remove('on'); stage.near();
      guest.dataset.who = who; setMood(guest, 'walking'); guest.classList.add('on'); stage.wing('', 330); await wait(1300);
      setMood(guest, 'love'); stage.pet('love'); stage.say(words.visit); await wait(3600);
      stage.hush(); guest.classList.remove('on'); await wait(600);
    },
    async call(wait) {
      stage.wing(playing, 318); stage.pet('dancing'); await wait(1800);
      stage.pet('surprised'); stage.say(words.meet); await wait(3400);
      stage.hush(); stage.pointer(595, 250, 10); await wait(200); stage.pointer(465, 18); await wait(750);
      await stage.open('events'); await wait(900);
      stage.part(640, 110, 1.7); stage.pointer(LEFT + 777, 92); await wait(900);
      stage.ring(16, 72, 814, 38); await wait(500); stage.tap(); await wait(1500);
      const [from, to] = places[lang][who()].sound.pill;
      ring.classList.remove('on'); stage.far(); stage.pointer(LEFT + (from + to) / 2 - 20, 17); await wait(850);
      stage.tap(); await stage.show('music'); await wait(500);
      await mixer(wait); await wait(3600);
      stage.pointer(675, 430); await wait(600);
      stage.close(); stage.pet('listening'); await wait(2200);
    },
    // A screenshot flies up to the notch and comes back with an arrow on what matters and the rest blurred.
    async shot(wait) {
      stage.look(small() ? 1.6 : 1.25, 465, 270); await stage.window('tickets'); await wait(1500);
      stage.pointer(250, 150, 10); await wait(150); stage.key('⌘', '⇧', '4'); await wait(500);
      stage.pointer(690, 415, 900); await wait(950);
      flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
      stage.fly('<em class="paper"></em>', 390, 220); await wait(750); stage.pet('posing'); await wait(700);
      cursor.classList.remove('on'); await stage.window('editor'); stage.look(small() ? 1.75 : 1.5, 465, 285); await wait(3600);
      stage.near(); stage.pet('clapping'); await wait(500);
      stage.say(words.hidden); await wait(3600);
    },
    // An answer said aloud: the key is held, the words land on the paper as they come, and the text goes where the cursor is.
    async voice(wait) {
      ['paper0', 'paper1', 'paper2', 'paper3', 'paper4'].forEach(picture);
      const field = chat.querySelector('.typed span');
      stage.write('home', 'address'); chat.querySelector('.theirs').textContent = words.ask; field.textContent = '';
      chat.classList.add('typing'); stage.look(small() ? 1.9 : 1.4, MIDDLE, 0); await wait(300);
      chat.classList.add('on'); await wait(1700);
      stage.hold('⌘'); await wait(250);
      for (const [step, ms] of [[0, 1100], [1, 900], [2, 900], [3, 1500]]) { await stage.sheet(`paper${step}`, true); await wait(ms); }
      stage.hold(); await stage.sheet('paper4', true); field.textContent = words.said; await wait(1700);
      stage.sheet(); stage.pet('clapping'); await wait(700);
      stage.say(words.spoken); await wait(3200);
    },
    // A friend's message and a bank's code come as a line under the notch; what came while nobody looked waits in the letter box.
    async letters(wait) {
      ['line', 'code', 'copied', 'letters'].forEach(picture);
      await wait(600);
      stage.pet('surprised'); await stage.sheet('line'); await wait(3000);
      stage.sheet(); stage.pet('idle'); await wait(900);
      stage.pointer(640, 250, 10); await stage.sheet('code'); await wait(900);
      stage.pointer(618, 56); await wait(1000);
      stage.tap(); await stage.sheet('copied'); stage.pet('clapping'); await wait(1700);
      stage.sheet(); cursor.classList.remove('on'); stage.pet('idle'); await wait(1000);
      // Nobody is at the Mac for a while.
      for (const [index, hour] of (uk ? ['15:10', '15:25', '15:40'] : ['14:25', '14:40', '14:55']).entries()) { stage.time('day', hour); stage.wing(`<i class="post"></i><span>${index + 1}</span>`, 330); await wait(800); }
      stage.pet('happy'); stage.pointer(595, 250, 10); await wait(300); stage.pointer(465, 18); await wait(750);
      await stage.open('letters'); stage.wing(); await wait(900); stage.part(520, 120, 1.5); await wait(3400);
      stage.pointer(675, 430); await wait(500);
      stage.close(); stage.pet('happy'); await wait(700);
      stage.say(words.letters); await wait(3800);
    },
    // The Mac is locked, its owner has gone for tea, and the song goes on with its words.
    async lock(wait) {
      ['song1', 'song2', 'song3', 'record'].forEach(picture);
      const tall = DESK * screen.clientHeight / screen.clientWidth;
      stage.wing(playing, 318); stage.pet('dancing'); await wait(1900);
      stage.far(); await wait(900); stage.key('⌃', '⌘', 'Q'); await wait(900);
      stage.wing('', 185); stage.lock(true); await wait(1100); await stage.song('song1'); await wait(1300);
      stage.look(small() ? 2.1 : 1.7, small() ? 214 : 240, tall - 120); await wait(2400);
      await stage.song('song2'); await wait(2800);
      await stage.song('song3'); await wait(2900);
      stage.far(); await wait(1300);
      stage.time('dusk', uk ? '17:35' : '17:15'); await wait(600);
      stage.lock(false); stage.wing(playing, 318); await wait(500); stage.near(); stage.pet('happy'); await wait(700);
      stage.say(words.back); await wait(3600);
    },
    // An app of 412 MB has left almost four gigabytes behind: all of it goes at once.
    async uninstall(wait) {
      const from = [225, 130], at = 480 / 1640;
      stage.look(small() ? 1.95 : 1.4, small() ? 540 : 465, 295); await stage.window('uninstall'); await wait(1800);
      stage.pointer(from[0] + 1100 * at, from[1] + 320 * at, 10); await wait(200);
      stage.pointer(from[0] + 1100 * at, from[1] + 700 * at, 1500); await wait(1900);
      stage.pointer(from[0] + 1435 * at, from[1] + 1070 * at); await wait(1000);
      stage.tap(); await wait(350); opened.classList.remove('on'); cursor.classList.remove('on'); await wait(400);
      stage.near(); stage.pet('dancing'); await wait(500);
      stage.say(words.cleaned); await wait(3800);
    },
    // Which window was it? ⌘Tab with pictures, then the Dock: an app's windows before the click.
    async windows(wait) {
      stage.look(1, MIDDLE, 300); stage.dock(true); await stage.window('list'); await wait(1500);
      await switcher(wait); await wait(2300);
      stage.pointer(640, 330, 10); await wait(150);
      stage.pointer(353, 535); await wait(850);
      // A phone's screen is taller: the panel stands over the Dock there too, and the camera comes to it.
      const tall = DESK * screen.clientHeight / screen.clientWidth;
      if (small()) stage.look(1.75, 353, tall);
      await stage.panel('dock', 141, tall - 285, 424); await wait(1300);
      stage.pointer(452, 400); await wait(900);
      stage.tap(); stage.away(); stage.pet('happy'); if (small()) stage.look(1.5, MIDDLE, 260); await stage.window('tickets'); await wait(2900);
    },
    async ukraine(wait) {
      stage.time('morning', '08:30'); await wait(500);
      stage.pet('surprised'); stage.say(words.power); await wait(3600);
      // As on the closed island: the last ten minutes are counted, then a candle burns down until the hour it comes back.
      stage.hush(); stage.pet('idle'); await wait(500);
      stage.time('morning', '08:50');
      for (const left of ['10:00', '9:59', '9:58']) { stage.light('on', left); await wait(750); }
      for (const left of [5, 4, 3, 2, 1]) { stage.light(left % 2 ? 'dim' : 'on', `0:0${left}`); await wait(420); }
      stage.time('morning', '09:00'); stage.light('off'); stage.dark(0.85); stage.pet('surprised'); await wait(1100);
      stage.dark(0.6); stage.pet('idle');
      for (let step = 0; step <= 24; step++) {
        const left = 240 - step * 10;
        if (step === 12) stage.time('day', '11:00');
        stage.light(`candle${Math.min(5, Math.floor(left / 40))}`, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`); await wait(190);
      }
      stage.time('day', '13:00'); stage.light('on'); stage.dark(0); stage.far(); stage.edges(true, 'rgba(255, 200, 90, 0.8)'); stage.pet('happy'); stage.say(words.lit); await wait(1500);
      stage.edges(false); await wait(2100);
      stage.hush(); stage.wing(); stage.near(); stage.pet('idle'); await wait(900);
      // A red one: a missile by the camera, and the edges of the screen are lit.
      stage.far(); stage.edges(true); stage.wing(sign('M4 0h1v1H4zM0 7h8v1H0zM1 5h7v2H1zM2 3h5v2H2zM3 1h3v2H3zM4 3v2h1V3zM4 6v1h1V6z', '#ff4136') + sign('M6 0h2v2H7v1H6v1H5v1H4v1H3v2H2V6H0V5h2V4h1V3h1V2h1V1h1z', '#fff'), 330);
      stage.pet('hiding'); stage.glow('#ff2424'); stage.say(words.alert, undefined, 'alarm'); await wait(4200);
      stage.edges(false); stage.wing(); stage.near(); stage.glow('#2fd06a'); stage.pet('clapping'); stage.say(words.over, undefined, 'calm'); await wait(3400);
      stage.glow(); stage.hush(); stage.pointer(595, 250, 10); await wait(200); stage.pointer(465, 18); await wait(800);
      await stage.open('light'); await wait(1300);
      stage.part(500, 170, 1.8); stage.pointer(LEFT + 480, 188); await wait(2600);
      stage.far(); stage.pointer(LEFT + 688, 17); await wait(900);
      stage.tap(); await stage.show('banks'); await wait(900); stage.part(620, 170, 1.8); stage.pointer(LEFT + 789, 146); await wait(3600);
    },
    // Time to go: one click, the lid goes down, and he sits by the shut Mac with his coffee while it works. The phone asks how it is.
    async lid(wait) {
      const mug = '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#fff" fill-rule="evenodd" d="M0 3h6v1h2v3H6v1H1V7H0zM6 5v1h1V5z"/><path fill="#9a6440" d="M1 4h4v1H1z"/><path fill="#fff" opacity=".6" d="M1 1h1v1H1zM3 0h1v2H3z"/></svg>';
      preload(who(), 'caffeinated');
      stage.look(small() ? 1.5 : 1.15, MIDDLE, 200);
      stage.job(34); await wait(300); stage.job(41, 1500); await wait(1500);
      stage.pointer(640, 330, 10); await wait(100); stage.pointer(465, 18); await wait(750);
      await stage.open('actions'); await wait(700);
      stage.part(120, 110, 1.9); stage.pointer(LEFT + 72, 112); await wait(850);
      stage.ring(16, 72, 109, 72); await wait(350); stage.tap(); await wait(700);
      cursor.classList.remove('on'); stage.close(); stage.pet('caffeinated'); stage.wing(mug, 330); await wait(1700);
      stage.out(true); await wait(800);
      stage.lid(true); await wait(1500);
      stage.mobile('18:50'); await wait(900);
      const [, ask, answer, more, until] = words.phone;
      stage.message(ask, true); await wait(700); stage.message(answer); await wait(2400);
      stage.message(more, true); await wait(700); stage.message(until); await wait(3400);
      mobile.classList.remove('on'); stage.time('dusk', '19:40'); stage.job(100); stage.look(small() ? 1.5 : 1.15, MIDDLE, 200); await wait(500);
      stage.lid(false); await wait(1300);
      stage.out(false); stage.pet('clapping'); await wait(800);
      stage.say(words.ready); await wait(3600);
    },
    // The evening: a friend's pet comes to play, three games follow one another right in the island, and Fluff Strike takes the whole screen.
    async games(wait) {
      roll(arcade, 'strike').then(() => { if (!cam.classList.contains('playing')) arcade.pause(); });
      await wait(500);
      guest.dataset.who = 'kitty'; stage.pet('surprised'); guest.classList.add('on'); setMood(guest, 'walking'); stage.wing('', 330); await wait(1300);
      setMood(guest, 'love'); stage.pet('love');
      stage.say(words.guestLine, words.guest); await wait(3000);
      stage.hush(); stage.pointer(595, 250, 10); await wait(100); stage.pointer(465, 18); await wait(750);
      await stage.open('games'); await wait(900);
      stage.part(320, 262, 1.8); stage.pointer(LEFT + 320, 262); await wait(800);
      stage.ring(222, 205, 197, 125); await wait(250); stage.tap(); await wait(300);
      // The film begins with the jumps of the first screen: here it goes from the flight on.
      cursor.classList.remove('on'); stage.far(); await stage.show('play'); film.currentTime = 3.45; await wait(9100);
      await stage.show('games'); await wait(350);
      stage.part(525, 262, 1.8); stage.pointer(LEFT + 525, 262); await wait(850);
      stage.ring(427, 205, 197, 125); stage.tap(); await wait(450);
      cursor.classList.remove('on'); guest.classList.remove('on');
      island.classList.remove('is-open'); cam.classList.remove('opened'); ring.classList.remove('on');
      stage.look(1, MIDDLE, 0); stage.wing('', 185); cam.classList.add('playing');
      await roll(arcade, 'strike'); arcade.classList.add('on'); await wait(11700);
      arcade.classList.remove('on'); cam.classList.remove('playing'); stage.wing(); stage.near(); stage.pet('dancing'); await wait(700);
      arcade.pause(); stage.say(words.won); await wait(3800);
    },
  };
  // The day goes by on the Mac as well: what each scene finds in the sky and on the clock.
  const hours = { hero: ['morning', '08:00'], ukraine: ['morning', '08:30'], windows: ['day', uk ? '09:40' : '09:20'], copy: ['day', uk ? '10:50' : '10:15'], shot: ['day', uk ? '12:00' : '11:30'], call: ['day', uk ? '14:00' : '13:00'], uninstall: ['day', uk ? '16:10' : '15:30'], voice: ['day', uk ? '13:00' : '12:15'], letters: ['day', uk ? '15:00' : '14:15'], lock: ['dusk', uk ? '17:20' : '17:00'], lid: ['dusk', '18:30'], life: ['dusk', '19:30'], chat: ['night', '20:15'], games: ['night', '21:00'] };
  // With «reduce motion» a step is one picture: what its scene comes to.
  const poses = { voice: 'notes', letters: 'letters', lock: 'music', hero: 'clipboard', life: 'pet', call: 'sound', shot: 'clipboard', uninstall: 'mac', lid: 'actions', copy: 'clipboard', chat: 'friends', windows: 'actions', games: 'games', ukraine: 'light' };

  async function play(name) {
    const mine = ++run;
    scene = name;
    stage.time(...(hours[name] || ['night', '']));
    stage.reset();
    if (still && name === 'windows') { stage.far(); stage.dock(true); await stage.panel('switcher2', 33, 185, 864); return; }
    if (still && name === 'voice') { stage.pet('happy'); await stage.sheet('paper3', true); return; }
    if (still && name === 'lock') { stage.far(); stage.wing('', 185); stage.lock(true); await stage.song('song2'); return; }
    if (still) { await stage.show(poses[name]); if (mine === run) { stage.far(); cam.classList.add('opened'); island.classList.add('is-open'); } return; }
    const wait = (ms) => new Promise((go, stop) => setTimeout(() => {
      const on = () => (mine !== run ? stop(new Error('cut')) : document.hidden ? setTimeout(on, 400) : go());
      on();
    }, ms));
    try {
      for (;;) { await scenes[name](wait); stage.reset(); await wait(900); }
    } catch (error) { if (error.message !== 'cut') throw error; }
  }

  // ---- The visitor's turn: the island opens under their own pointer, and its icons work ----
  async function visit() {
    if (visiting) return;
    visiting = true; run++;
    const name = poses[scene];
    [bar, panel, opened, note, chat, job, mobile, arcade, mark, keys, cursor, glow, edges, sheet, song].forEach((part) => part.classList.remove('on'));
    stage.dark(0); stage.hold(); stage.lock(false); arcade.pause(); cam.classList.remove('playing', 'loud'); stage.lid(false); stage.wing();
    stage.big('happy');
    stage.out(false); if (scene === 'hero') stage.hop(true);
    await stage.open(name);
  }
  function leave() { if (visiting) { visiting = false; play(scene); } }
  let leaving = 0, entering = 0;
  const mouse = matchMedia('(hover: hover)').matches;
  if (mouse && !still) {
    island.addEventListener('pointerenter', () => { clearTimeout(leaving); clearTimeout(entering); entering = setTimeout(visit, visiting ? 0 : 90); });
    island.addEventListener('pointerleave', () => { clearTimeout(entering); leaving = setTimeout(leave, 450); });
  }
  let teased = 0;
  island.addEventListener('click', async (event) => {
    if (!visiting && !still) { await visit(); return; }
    const box = island.getBoundingClientRect(), unit = box.width / WIDE, x = (event.clientX - box.left) / unit, y = (event.clientY - box.top) / unit;
    if (y < 36) { const name = iconAt(x, tab); if (name) stage.show(tabs[name][0]); return; }
    const next = y < 70 && tabAt(x, tab);
    if (next) { stage.show(next); return; }
    if (tab === 'pet' && x < 230) { stage.big('love'); stage.bits('heart', 120, 190); setTimeout(() => tab === 'pet' && stage.big('happy'), 1600); return; }
    if (tab === 'pet' && y > 143 && y < 173 && x > 240 && x < 370) { stage.big('eating'); stage.bits('crumb', 120, 215); setTimeout(() => tab === 'pet' && stage.big('happy'), 1900); return; }
    if (++teased % 4 === 1) dispatchEvent(new CustomEvent('fluff:say', { detail: words.only }));
  });
  // On a phone a tap elsewhere gives the scene back.
  addEventListener('pointerdown', (event) => { if (!mouse && visiting && !island.contains(event.target)) leave(); });
  // Another pet has moved in: the same scene from its start, or the same tab under the visitor's pointer.
  addEventListener('fluff:scruff', () => { if (!scene) return; if (visiting) stage.show(tab); else play(scene); });
  addEventListener('resize', () => stage.view && stage.look(...stage.view));

  tick(); setInterval(tick, 20000);
  ['happy', 'listening', 'eating', 'love', 'hiding'].forEach((mood) => preload(who(), mood));
  return { play(name) { visiting = false; if (name !== scene) play(name); }, warm: () => Object.values(poses).forEach(picture) };
}
