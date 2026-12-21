// The drop that pours out of the island, the same one as in the app (its Drop.swift): one clock moves the outline, the light and the words.
// Everything is in points of the 930-point desktop; the island's edge is 32 points down.
const EDGE = 32, GAP = 10, BULGE = 24, NECK = 13, FLARE = 15, RADIUS = 18, SHOULDER = RADIUS + NECK + FLARE;
const LENGTH = 0.8, RETREAT = 0.3;
const ease = (x, from, to) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
function spring(t, response, damping) {
  if (t <= 0) return 0;
  const s = 2 * Math.PI / response, w = s * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * s * t) * (Math.cos(w * t) + damping * s / w * Math.sin(w * t));
}
function motion(clock, back) {
  const fall = spring(clock, 0.42, 0.84) * (1 - ease(back, 0.15, 1)), swell = spring(clock - 0.06, 0.46, 0.8) * (1 - ease(back, 0, 0.8));
  return { fall, swell, pinch: ease(fall, 0.42, 1), words: ease(swell, 0.68, 0.99) };
}

// The outline: a low hill at first, then, point by point, a drop on a neck.
function outline({ fall, swell, pinch }, left, right, height, room) {
  const depth = (GAP + height) * fall;
  if (depth <= 0.2) return null;
  const slope = Math.min(depth * 0.5, GAP * 1.4), top = slope + (GAP - slope) * pinch, waist = BULGE + (NECK - BULGE) * pinch;
  const hill = 1 - ease(depth, 8, 34);
  const side = (full, room) => {
    const half = Math.min(waist, room - 4), tall = depth - top, wide = Math.max(waist, BULGE + (Math.max(SHOULDER, full) - BULGE) * swell);
    const bend = Math.max(half + 2, Math.min(room, half + FLARE)), middle = top / 2, corner = Math.min(RADIUS, wide - half, tall * 0.5), base = Math.min(half + FLARE, wide - corner);
    const foot = [Math.min(wide, RADIUS), Math.min(RADIUS, tall - corner)], rest = 0.4;
    const points = [[bend, 0]], curve = (...list) => points.push(...list);
    const line = (x, y) => { const [a, b] = points.at(-1); curve([a + (x - a) / 3, b + (y - b) / 3], [a + (x - a) * 2 / 3, b + (y - b) * 2 / 3], [x, y]); };
    curve([half + (bend - half) * 0.4, 0], [half, middle * 0.35], [half, middle]);
    curve([half, top - (top - middle) * 0.35], [half + (base - half) * 0.4, top], [base, top]);
    line(wide - corner, top);
    curve([wide - corner * rest, top], [wide, top + corner * rest], [wide, top + corner]);
    line(wide, depth - foot[1]);
    curve([wide, depth - foot[1] * rest], [wide - foot[0] * rest, depth], [wide - foot[0], depth]);
    if (hill <= 0) return points;
    const low = Math.min(52, room), turn = [low * 0.5, depth * 0.5];
    const slopes = [[low, 0], [low * 0.78, 0], [low * 0.64, depth * 0.2], turn, ...Array(12).fill(turn), [low * 0.36, depth * 0.8], [low * 0.22, depth], [0, depth]];
    return points.map(([x, y], i) => [x + (slopes[i][0] - x) * hill, y + (slopes[i][1] - y) * hill]);
  };
  const r = side(right, 200), l = side(left, room).map(([x, y]) => [-x, y]);
  const at = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  let path = `M${at([l[0][0], -1])}L${at([r[0][0], -1])}L${at(r[0])}`;
  for (let i = 1; i < r.length; i += 3) path += `C${at(r[i])} ${at(r[i + 1])} ${at(r[i + 2])}`;
  path += `L${at(l.at(-1))}`;
  for (let i = l.length - 2; i > 0; i -= 3) path += `C${at(l[i])} ${at(l[i - 1])} ${at(l[i - 2])}`;
  return { path: `${path}Z`, top, depth };
}

const TRIANGLE = '<svg class="warn" viewBox="0 0 24 22" aria-hidden="true"><path fill="var(--tint)" d="M12 1.200c.9 0 1.700.5 2.200 1.300l8.500 14.800c1 1.700-.2 3.700-2.200 3.700h-17c-2 0-3.200-2-2.200-3.700L9.800 2.500c.5-.8 1.300-1.300 2.200-1.300Z"/><path stroke="#1a0505" stroke-width="2.400" stroke-linecap="round" d="M12 7.500v5.700M12 17v.1"/></svg>';
const BUBBLE = '<svg class="bubble" viewBox="0 0 20 18" aria-hidden="true"><path fill="var(--tint)" d="M10 1c5 0 9 3.200 9 7.300s-4 7.300-9 7.300c-.9 0-1.800-.1-2.600-.3C6.200 16.400 4.500 17 2.700 17c.9-.9 1.400-1.900 1.500-3C2.200 12.700 1 10.600 1 8.300 1 4.200 5 1 10 1Z"/></svg>';

export function createDrop(root, unit) {
  const words = root.querySelector('.words'), svg = root.querySelector('svg'), part = (name) => root.querySelector(`.${name}`);
  const [halo, body, lit, warm, ground, fade] = ['halo', 'body', 'lit', 'warm', 'ground', 'fade'].map(part), light = root.querySelector('radialGradient');
  let neck = 0, left = 0, right = 0, height = 0, room = 200, began = 0, ending = 0, turn = 0, alarm = false;

  function draw(clock, back) {
    const now = motion(clock, back), shape = outline(now, left, right, height, room);
    svg.style.visibility = shape ? '' : 'hidden';
    words.style.opacity = now.words;
    if (!shape) return;
    for (const path of root.querySelectorAll('.outline')) path.setAttribute('d', shape.path);
    const { top, depth } = shape;
    ground.setAttribute('y1', top); ground.setAttribute('y2', depth);
    fade.setAttribute('y1', top); fade.setAttribute('y2', top + (depth - top) * 0.6);
    light.setAttribute('cx', (right - left) / 2); light.setAttribute('cy', depth + 26); light.setAttribute('r', Math.max(90, (left + right) * (alarm ? 0.7 : 0.55)));
    lit.style.opacity = warm.style.opacity = now.words; halo.style.opacity = alarm ? now.words : 0;
    body.style.filter = `drop-shadow(0 5px 9px rgb(0 0 0 / ${0.4 * Math.min(1, now.fall)}))`;
    words.style.transform = `translate(calc(${neck - left} * var(--u)), calc(${EDGE + depth - height} * var(--u))) scale(${0.9 + 0.1 * Math.min(1, now.swell)})`;
    words.style.transformOrigin = `calc(${left} * var(--u)) 0`;
  }
  function run() {
    const mine = ++turn;
    (function frame() {
      if (mine !== turn) return;
      const now = performance.now() / 1000, clock = Math.min(LENGTH * 2, now - began), back = ending ? Math.min(1, (now - ending) / RETREAT) : 0;
      draw(clock, back);
      if (back >= 1) { root.classList.remove('on'); return; }
      if (clock < LENGTH * 2 || ending) requestAnimationFrame(frame);
    })();
  }
  // What pours out, from where (the island's width now), and whose voice it is: his lines hang under him, news under the camera.
  function pour(html, { iw, speech = true, tint, tone = '' }) {
    root.className = `drop ${tone}`; alarm = tone === 'alarm';
    root.style.setProperty('--tint', tint);
    words.innerHTML = html;
    const width = words.offsetWidth / unit();
    height = words.offsetHeight / unit();
    neck = speech ? 465 - iw / 2 + 42 : 465; room = speech ? 30 : iw / 2 - 12;
    left = Math.max(SHOULDER, speech ? Math.min(120, width / 3) : width / 2); right = Math.max(SHOULDER, width - left);
    svg.firstElementChild.nextElementSibling.setAttribute('transform', `translate(${neck} ${EDGE})`);
    began = performance.now() / 1000; ending = 0;
    root.classList.add('on');
    run();
  }
  return {
    pour,
    say(text, name, { mark = '', ...how }) { pour(`${mark === 'warn' ? TRIANGLE : mark === 'bubble' ? BUBBLE : ''}<div><small></small><p></p></div>`.replace('<small></small>', `<small>${name}</small>`).replace('<p></p>', `<p>${text}</p>`), how); },
    hush() { if (root.classList.contains('on') && !ending) { ending = performance.now() / 1000; run(); } },
    clear() { turn++; root.classList.remove('on'); },
  };
}
