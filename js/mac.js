// The Mac on the page. A small director plays a scene for every step: the pointer, the island, the drops, the pet.
// All places are in points of the 860-point desktop; the open island is 782 × 342 and starts at x = 39.
import { setMood, burst, preload, still, isScruff } from './pets.js';

const DESK = 860, LEFT = 39;
const lang = document.documentElement.lang;
const uk = lang === 'uk';

// How the sections stand in the camera's row, and how wide the open one's pill is: the demo's icons really work.
const rows = { left: [['home'], ['pet', 'games', 'friends'], ['sound', 'time']], right: [['files', 'vault'], ['mac', 'agents'], ['ukraine']] };
const pill = uk
  ? { home: 101, pet: 96.5, games: 75, friends: 79.5, sound: 79, time: 73, files: 91.5, vault: 84, mac: 75.5, agents: 65.5, ukraine: 99 }
  : { home: 85.5, pet: 77.5, games: 92, friends: 89.5, sound: 88.5, time: 79, files: 77.5, vault: 80.5, mac: 75, agents: 61.5, ukraine: 96.5 };
const firstTab = { home: 'home', pet: 'pet', games: 'games', friends: 'friends', sound: 'music', time: 'timer', files: 'clipboard', vault: 'cards', mac: 'mac', agents: 'claude', ukraine: 'light' };
const sectionOf = { home: 'home', pet: 'pet', wardrobe: 'pet', levels: 'pet', games: 'games', strike: 'games', friends: 'friends', music: 'sound', timer: 'time', pomodoro: 'time', events: 'time', clipboard: 'files', shelf: 'files', notes: 'files', cards: 'vault', mac: 'mac', power: 'mac', actions: 'mac', devices: 'mac', notifications: 'mac', claude: 'agents', light: 'ukraine', rates: 'ukraine' };
// The second row: [from, to, tab]. Only the views the site has pictures of.
const second = uk
  ? { pet: [[14, 76, 'pet'], [76, 146, 'wardrobe'], [146, 190, 'levels']], files: [[14, 72, 'clipboard'], [72, 130, 'shelf'], [130, 198, 'notes']], mac: [[14, 82, 'mac'], [82, 156, 'power'], [156, 194, 'actions'], [194, 262, 'devices'], [262, 350, 'notifications']], ukraine: [[14, 70, 'light'], [124, 206, 'rates']] }
  : { pet: [[14, 58, 'pet'], [58, 130, 'wardrobe'], [130, 180, 'levels']], files: [[14, 84, 'clipboard'], [84, 130, 'shelf'], [130, 180, 'notes']], mac: [[14, 78, 'mac'], [78, 128, 'power'], [128, 182, 'actions'], [182, 240, 'devices'], [240, 330, 'notifications']], ukraine: [[14, 62, 'light'], [110, 198, 'rates']] };

function iconAt(x, tab) {
  const open = sectionOf[tab];
  const walk = (groups, start) => {
    let at = start;
    for (const [index, group] of groups.entries()) {
      if (index) at += 8;
      for (const name of group) {
        const width = name === open ? pill[name] : 32;
        if (x >= at && x < at + width) return name;
        at += width;
      }
    }
    return null;
  };
  const wide = (groups) => groups.flat().reduce((sum, name) => sum + (name === open ? pill[name] : 32), 0) + (groups.length - 1) * 8;
  return walk(rows.left, 10) || walk(rows.right, (tab === 'home' ? 708 : 740) - wide(rows.right));
}

export function createMac(root, words) {
  const $ = (selector) => root.querySelector(selector);
  const cam = $('.cam'), screen = $('.screen'), island = $('.island'), drop = $('.drop'), cursor = $('.cursor'), ring = $('.ring'), glow = $('.glow'), keys = $('.keys'), note = $('.window'), mark = $('mark'), flash = $('.flash'), right = $('.right'), guest = $('.guest'), pet = $('[data-mac-pet]'), big = $('[data-open-pet]'), star = $('[data-star]'), clock = $('[data-clock]');
  const shots = [...root.querySelectorAll('.shot')];
  const small = () => matchMedia('(max-width: 1080px)').matches;
  let tab = null, run = 0, visiting = false, scene = null, shown = '';
  const tick = () => { clock.textContent = shown || new Date().toLocaleTimeString('uk', { hour: '2-digit', minute: '2-digit' }); };

  const url = (name) => `assets/tabs/${name === 'pet' && !still ? 'petbare' : name}-${lang}.webp`;
  const cache = new Map();
  const picture = (name) => {
    if (!cache.has(name)) cache.set(name, new Promise((done) => { const image = new Image(); image.onload = image.onerror = done; image.src = url(name); }));
    return cache.get(name);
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
    near() { stage.look(small() ? 2 : 1.32, 430, 0); cam.classList.add('near'); },
    far() { stage.look(small() ? 1.1 : 1, 430, 0); cam.classList.remove('near'); },
    part(x, y, z = 2.1) { if (small()) stage.look(z, LEFT + x, y); },
    pet(mood) { setMood(pet, mood); setMood(star, mood); },
    // On the first screen he stands in front of the Mac, big; to open the island he hops into the notch.
    hop(into) { root.style.setProperty('--hop', into ? 1 : 0); },
    // What time it is on this Mac: the clock and the sky.
    time(sky, text) { cam.dataset.sky = sky; shown = text; tick(); },
    big(mood) { setMood(big, mood); },
    async show(name) {
      await picture(name);
      const now = shots.find((shot) => shot.classList.contains('on')), next = shots.find((shot) => shot !== now);
      next.src = url(name);
      await next.decode?.().catch(() => {});
      now?.classList.remove('on');
      next.classList.add('on');
      tab = name;
      big.classList.toggle('on', name === 'pet' && !still);
      ring.classList.remove('on');
    },
    async open(name) {
      stage.hush();
      await stage.show(name);
      stage.far();
      island.classList.add('is-open');
    },
    close() { island.classList.remove('is-open'); ring.classList.remove('on'); stage.near(); },
    say(text, who = isScruff() ? words.scruff : words.you, tone = '') {
      drop.className = `drop ${tone}`;
      drop.querySelector('small').textContent = who;
      drop.querySelector('p').textContent = text;
      void drop.offsetWidth;
      drop.classList.add('on');
    },
    hush() { drop.classList.remove('on'); },
    wing(html = '', width = 281) { right.innerHTML = html; island.style.setProperty('--iw', width); drop.style.setProperty('--iw', width); glow.style.width = `calc(${width} * var(--u))`; },
    glow(colour) { glow.classList.toggle('on', !!colour); if (colour) glow.style.setProperty('--c', colour); },
    key(...names) { keys.innerHTML = names.map((name) => `<kbd>${name}</kbd>`).join(''); keys.classList.add('on'); setTimeout(() => keys.classList.remove('on'), 1100); },
    pointer(x, y, ms = 700) { if (small()) return; cursor.style.setProperty('--ms', `${ms}ms`); cursor.style.setProperty('--x', x); cursor.style.setProperty('--y', y); cursor.classList.add('on'); },
    tap() { cursor.classList.add('down'); setTimeout(() => cursor.classList.remove('down'), 160); },
    ring(x, y, w, h) { for (const [key, value] of Object.entries({ x, y, w, h })) ring.style.setProperty(`--${key}`, value); ring.classList.add('on'); },
    bits(kind, x, y) {
      const box = island.getBoundingClientRect(), unit = box.width / 782;
      burst(kind, box.left + x * unit, box.top + y * unit, 8);
    },
    reset() {
      island.classList.remove('is-open');
      [drop, note, mark, keys, glow, cursor, guest, ring, flash].forEach((part) => part.classList.remove('on'));
      stage.pet('idle'); stage.wing(); stage.hop(false); stage.near();
    },
  };
  const spark = '<svg class="spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3 5.3 18.7M8.300 3.300l7.400 17.400M3.300 15.700l17.400-7.400"/></svg>';
  const song = '<i class="cover"></i><span class="eq"><i></i><i></i><i></i><i></i></span>';

  const scenes = {
    // All of him in half a minute: he catches a copy, hops in and shows the island, calls you to Claude, dances.
    async hero(wait) {
      stage.pet('happy'); note.classList.add('on'); await wait(1500);
      stage.pointer(520, 268, 10); await wait(150);
      mark.classList.add('on'); stage.pointer(610, 275, 600); await wait(850);
      stage.key('⌘', 'C'); await wait(350);
      stage.pet('clapping'); stage.say(words.caught); await wait(3400);
      stage.hush(); note.classList.remove('on'); mark.classList.remove('on'); cursor.classList.remove('on'); await wait(700);
      stage.hop(true); await wait(650);
      await stage.open('home'); await wait(4600);
      stage.close(); await wait(650);
      stage.hop(false); stage.pet('idle'); await wait(900);
      stage.wing(`${spark}<time>1·4:12</time>`, 340); stage.pet('caffeinated'); await wait(2600);
      stage.wing(); stage.pet('surprised'); stage.say(words.done); await wait(3600);
      stage.hush(); await wait(700);
      stage.wing(song, 318); stage.pet('dancing'); await wait(5200);
      stage.wing(); stage.pet('yawning'); await wait(2400);
      stage.pet('sleeping'); await wait(3600);
    },
    async who(wait) {
      await wait(500);
      const feed = uk ? [299, 167] : [276, 169];
      stage.pointer(470, 250, 10); await wait(120);
      stage.pointer(430, 18); await wait(750);
      stage.big('idle');
      await stage.open('pet'); await wait(1100);
      stage.pointer(LEFT + feed[0], feed[1]); stage.part(150, 200, 1.9); await wait(900);
      stage.tap(); stage.big('eating'); await wait(500);
      stage.bits('crumb', 120, 215); await wait(900); stage.bits('crumb', 120, 215); await wait(900);
      stage.pointer(LEFT + 130, 215); await wait(800);
      stage.big('love'); stage.tap(); stage.bits('heart', 120, 190); await wait(900); stage.bits('heart', 120, 190); await wait(1300);
      stage.big('dancing'); await wait(2400);
      stage.pointer(640, 430); await wait(500);
      stage.close(); stage.pet('happy'); await wait(700);
      stage.say(words.fed); await wait(3200);
    },
    async copy(wait) {
      stage.pointer(600, 420, 10);
      note.classList.add('on'); await wait(800);
      stage.look(small() ? 1.75 : 1.3, 430, 120);
      stage.pointer(520, 268); await wait(700);
      mark.classList.add('on'); stage.pointer(610, 275, 600); await wait(850);
      stage.key('⌘', 'C'); await wait(350);
      stage.pet('happy'); stage.say(words.caught); await wait(3400);
      stage.hush(); note.classList.remove('on'); mark.classList.remove('on'); stage.near(); await wait(500);
      stage.pointer(430, 18); await wait(750);
      await stage.open('clipboard'); await wait(1200);
      stage.part(200, 190, 1.9);
      stage.pointer(LEFT + 250, 135); await wait(800);
      stage.pointer(LEFT + 230, 172, 500); await wait(650);
      stage.ring(16, 152, 750, 36); stage.tap(); await wait(1500);
      stage.pointer(640, 430); await wait(500);
      stage.close(); stage.pet('happy'); await wait(650);
      stage.say(words.clip); await wait(3600);
    },
    async music(wait) {
      stage.wing(song, 318); stage.pet('listening'); await wait(3400);
      stage.pointer(560, 230, 10); await wait(100);
      stage.pointer(430, 18); await wait(800);
      await stage.open('music'); await wait(1200);
      stage.part(470, 180, 1.7); stage.pointer(LEFT + 462, 247); await wait(1000);
      stage.tap(); await wait(3000);
      stage.pointer(640, 430); await wait(600);
      stage.close(); await wait(2600);
    },
    async agents(wait) {
      let seconds = 246;
      stage.pet('caffeinated');
      const clock = () => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      stage.wing(`${spark}<time>2·${clock()}</time>`, 340);
      for (let i = 0; i < 5; i++) { await wait(1000); seconds++; right.querySelector('time').textContent = `2·${clock()}`; }
      stage.wing(`${spark}<span class="wait">${words.waiting}</span>`, 340);
      stage.pet('surprised'); stage.glow('#e8a93a'); stage.say(words.waits); await wait(3800);
      stage.glow(); stage.pointer(560, 250, 10); await wait(100); stage.pointer(430, 18); await wait(800);
      await stage.open('claude'); await wait(1300);
      stage.part(390, 230, 1.6);
      stage.ring(17, 266, 748, 40); stage.pointer(LEFT + 320, 290); await wait(3600);
    },
    async ukraine(wait) {
      await wait(500);
      stage.pet('surprised'); stage.say(words.power); await wait(4000);
      stage.hush(); stage.pet('idle'); await wait(900);
      stage.pet('hiding'); stage.glow('#ff2424'); stage.say(words.alert, undefined, 'alarm'); await wait(4200);
      stage.glow('#2fd06a'); stage.pet('clapping'); stage.say(words.over, undefined, 'calm'); await wait(3400);
      stage.glow(); stage.hush(); stage.pointer(560, 250, 10); await wait(200); stage.pointer(430, 18); await wait(800);
      await stage.open('light'); await wait(1300);
      stage.part(500, 130, 1.8); stage.pointer(LEFT + 560, 140); await wait(2600);
      stage.far(); stage.pointer(LEFT + (uk ? 165 : 154), 59); await wait(900);
      stage.tap(); await stage.show('rates'); await wait(900); stage.part(560, 190, 1.8); stage.pointer(LEFT + 690, 150); await wait(3600);
    },
    async friends(wait) {
      await wait(700);
      stage.pet('surprised'); guest.classList.add('on'); setMood(guest, 'walking'); stage.wing('', 330); await wait(1500);
      setMood(guest, 'love'); stage.pet('love');
      stage.say(words.guestLine, words.guest); await wait(3800);
      stage.hush(); setMood(guest, 'happy'); stage.pet('dancing'); await wait(1600);
      stage.pointer(560, 250, 10); await wait(100); stage.pointer(430, 18); await wait(800);
      await stage.open('friends'); await wait(1300);
      stage.part(250, 190, 1.8); stage.pointer(LEFT + 92, 304); await wait(900);
      stage.tap(); stage.bits('heart', 100, 190); await wait(3000);
    },
    async evening(wait) {
      await scenes.music(wait);
      stage.reset(); await wait(600);
      await scenes.friends(wait);
    },
  };
  // The day goes by on the Mac as well: what each scene finds in the sky and on the clock.
  const hours = { who: ['morning', '08:30'], copy: uk ? ['day', '11:20'] : ['dusk', '16:40'], agents: uk ? ['day', '14:00'] : ['day', '10:15'], music: ['day', '13:00'], ukraine: ['dusk', '17:30'], evening: ['night', '20:30'], friends: ['night', '20:30'] };
  // With «reduce motion» a step is one picture: what its scene comes to.
  const poses = { hero: 'home', who: 'pet', copy: 'clipboard', music: 'music', evening: 'music', agents: 'claude', ukraine: 'light', friends: 'friends' };

  async function play(name) {
    const mine = ++run;
    scene = name;
    stage.time(...(hours[name] || ['night', '']));
    stage.reset();
    if (still) { await stage.show(poses[name]); if (mine === run) { stage.far(); island.classList.add('is-open'); } return; }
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
    [note, mark, keys, cursor, glow].forEach((part) => part.classList.remove('on'));
    stage.big('happy');
    if (scene === 'hero') stage.hop(true);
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
    const box = island.getBoundingClientRect(), unit = box.width / 782, x = (event.clientX - box.left) / unit, y = (event.clientY - box.top) / unit;
    if (y < 38) { const name = iconAt(x, tab); if (name) stage.show(firstTab[name]); return; }
    const hit = y < 74 && second[sectionOf[tab]]?.find(([from, to]) => x >= from && x < to);
    if (hit) { stage.show(hit[2]); return; }
    if (tab === 'pet' && x < 230) { stage.big('love'); stage.bits('heart', 120, 190); setTimeout(() => tab === 'pet' && stage.big('happy'), 1600); return; }
    if (tab === 'pet' && y > 150 && y < 184 && x < 345) { stage.big('eating'); stage.bits('crumb', 120, 215); setTimeout(() => tab === 'pet' && stage.big('happy'), 1900); return; }
    if (++teased % 4 === 1) dispatchEvent(new CustomEvent('fluff:say', { detail: words.only }));
  });
  // On a phone a tap elsewhere gives the scene back.
  addEventListener('click', (event) => { if (!mouse && visiting && !island.contains(event.target)) leave(); });
  addEventListener('resize', () => stage.view && stage.look(...stage.view));

  tick(); setInterval(tick, 20000);
  ['happy', 'listening', 'eating', 'love', 'hiding'].forEach((mood) => preload('fluff', mood));
  return { play(name) { visiting = false; if (name !== scene) play(name); }, warm: () => Object.values(poses).forEach(picture) };
}
