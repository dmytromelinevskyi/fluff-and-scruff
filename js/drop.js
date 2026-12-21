// The drop that pours out of the island, the same one as in the app (its Drop.swift): one clock moves the outline, the light and the words.
// Everything is in points, measured from the neck's middle on the island's edge. The Mac on the page has one, the header another.
const GAP = 10, BULGE = 24, NECK = 13, FLARE = 15, RADIUS = 18, SHOULDER = RADIUS + NECK + FLARE;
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
  const reach = (full) => Math.max(waist, BULGE + (Math.max(SHOULDER, full) - BULGE) * swell);
  return { path: new Path2D(`${path}Z`), top, depth, left: reach(left), right: reach(right) };
}

const TRIANGLE = '<svg class="warn" viewBox="0 0 24 22" aria-hidden="true"><path fill="var(--tint)" d="M12 1.200c.9 0 1.700.5 2.200 1.300l8.500 14.800c1 1.700-.2 3.700-2.200 3.700h-17c-2 0-3.200-2-2.200-3.700L9.800 2.500c.5-.8 1.300-1.300 2.200-1.300Z"/><path stroke="#1a0505" stroke-width="2.400" stroke-linecap="round" d="M12 7.500v5.700M12 17v.1"/></svg>';
const BUBBLE = '<svg class="bubble" viewBox="0 0 20 18" aria-hidden="true"><path fill="var(--tint)" d="M10 1c5 0 9 3.200 9 7.300s-4 7.300-9 7.300c-.9 0-1.800-.1-2.600-.3C6.200 16.400 4.500 17 2.700 17c.9-.9 1.400-1.900 1.500-3C2.200 12.700 1 10.600 1 8.300 1 4.200 5 1 10 1Z"/></svg>';

const SHIELD = '<svg class="warn" viewBox="0 0 24 26" aria-hidden="true"><path fill="var(--tint)" d="M12 1c2.700 2 5.800 3 9.200 3.200.5 0 .8.4.8.9v7.400c0 5.900-3.900 10-9.500 12.300-.3.100-.7.100-1 0C5.900 22.500 2 18.400 2 12.500V5.100c0-.5.3-.9.8-.9C6.200 4 9.300 3 12 1Z"/><path fill="none" stroke="#04150a" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="m7.500 13 3.200 3.200 5.800-6.400"/></svg>';
const MARKS = { warn: TRIANGLE, calm: SHIELD, bubble: BUBBLE };

// How far around the body its shadow and the alert's glow reach.
const ROOM = 56;
const mix = (from, to, t) => from + (to - from) * t;
// A colour as [r, g, b], a little paler for the light, as in the app.
function rgb(hex, saturation = 1) {
  const list = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), grey = list[0] * 0.213 + list[1] * 0.715 + list[2] * 0.072;
  return list.map((value) => Math.round(mix(grey, value, saturation)));
}
// Words are words: what a visitor copied goes into them too.
const plain = (text) => text.replace(/[&<>]/g, (sign) => `&#${sign.charCodeAt(0)};`);
const paint = (colour, alpha) => `rgb(${colour.join(' ')} / ${alpha})`;

// `unit` is the page's pixels in a point, `zoom` how much nearer the camera stands, `rim` a hairline for a dark page.
export function createDrop(root, { unit, zoom = () => 1, rim = '', still = false }) {
  const words = root.querySelector('.words'), canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), layer = document.createElement('canvas'), lit = layer.getContext('2d');
  let now = null, was = null, changed = 0, began = 0, ending = 0, turn = 0, next = null, scale = 0, box = null;

  // The picture is as sharp as the screen, however near the camera is.
  function frame() {
    const sharp = unit() * zoom() * Math.min(3, devicePixelRatio || 1);
    const left = Math.max(now.left, was?.left || 0), right = Math.max(now.right, was?.right || 0), height = Math.max(now.height, was?.height || 0);
    const place = [now.neck - left - ROOM, left + right + ROOM * 2, height * 1.1 + GAP + ROOM].join();
    if (box?.place === place && Math.abs(scale / sharp - 1) < 0.02) return;
    const width = left + right + ROOM * 2, tall = height * 1.1 + GAP + ROOM;
    scale = sharp; box = { place, x: -left - ROOM, width, tall };
    for (const sheet of [canvas, layer]) { sheet.width = Math.ceil(width * scale); sheet.height = Math.ceil((tall + 1) * scale); }
    Object.assign(canvas.style, { left: `calc(${now.neck + box.x} * var(--u))`, top: 'calc(-1 * var(--u))', width: `calc(${canvas.width / scale} * var(--u))`, height: `calc(${canvas.height / scale} * var(--u))` });
  }

  function draw(clock, back, time) {
    frame();
    // Other words in the same drop: it grows or shrinks to them.
    const t = was ? spring(time - changed, 0.36, 0.85) : 1, size = (name) => (was ? mix(was[name], now[name], t) : now[name]);
    const left = size('left'), right = size('right'), height = size('height'), { alarm, tint, neck, room } = now;
    const move = motion(clock, back), shape = outline(move, left, right, height, room);
    for (const sheet of [ctx, lit]) { sheet.setTransform(1, 0, 0, 1, 0, 0); sheet.globalCompositeOperation = 'source-over'; sheet.globalAlpha = 1; sheet.shadowColor = 'transparent'; sheet.clearRect(0, 0, canvas.width, canvas.height); sheet.setTransform(scale, 0, 0, scale, -box.x * scale, scale); }
    words.style.opacity = move.words * (was ? ease(time - changed, 0.05, 0.22) : 1);
    if (!shape) return;
    const { path, top, depth } = shape, all = [box.x, -1, box.width, box.tall + 1];

    // The shadow lies under the body only: in the gap over it, it would look like dirt.
    ctx.shadowColor = `rgb(0 0 0 / ${0.4 * Math.min(1, move.fall)})`; ctx.shadowBlur = 18 * scale; ctx.shadowOffsetY = 5 * scale;
    ctx.fill(path);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = ctx.shadowOffsetY = 0;
    const under = ctx.createLinearGradient(0, top, 0, Math.max(top + 1, depth));
    under.addColorStop(0, 'transparent'); under.addColorStop(1, '#000');
    ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = under; ctx.fillRect(...all);
    // An alert glows around it, together with the island, and never over it.
    ctx.globalCompositeOperation = 'destination-over';
    ctx.save(); ctx.beginPath(); ctx.rect(box.x, 0, box.width, box.tall); ctx.clip();
    if (alarm) {
      const pulse = move.words * (still ? 1 : 0.75 - 0.25 * Math.cos((time - began) / 0.55 * Math.PI));
      for (const [line, blur, strength] of [[3, 1.5, 1], [8, 8, 0.8], [14, 16, 0.5]]) {
        ctx.globalAlpha = pulse * strength; ctx.lineWidth = line; ctx.strokeStyle = ctx.shadowColor = paint(rgb(tint), 1); ctx.shadowBlur = blur * 2 * scale;
        // Only the blurred copy of the line shows; the line itself is drawn far aside.
        ctx.shadowOffsetX = 4000 * scale; ctx.save(); ctx.translate(-4000, 0); ctx.stroke(path); ctx.restore();
      }
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = ctx.shadowOffsetX = 0; ctx.globalAlpha = 1;
    }
    if (rim) { ctx.lineWidth = 2; ctx.strokeStyle = rim; ctx.stroke(path); }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.fill(path);

    // The open island's own material, but only inside the body: the neck stays as black as the island it comes from.
    if (move.words > 0) {
      const colour = rgb(tint, alarm ? 1 : 0.75), far = Math.max(90, (left + right) * (alarm ? 0.7 : 0.55)), x = (right - left) / 2, y = depth + 26;
      const glow = lit.createRadialGradient(x, y, 0, x, y, far), rise = lit.createLinearGradient(0, top, 0, top + (depth - top) * 0.6), ground = ctx.createLinearGradient(0, top, 0, depth);
      glow.addColorStop(0, paint(colour, alarm ? 0.75 : 0.2)); glow.addColorStop(0.5, paint(colour, alarm ? 0.3 : 0.06)); glow.addColorStop(1, paint(colour, 0));
      lit.fillStyle = glow; lit.fillRect(...all);
      rise.addColorStop(0, 'transparent'); rise.addColorStop(1, '#000');
      lit.globalCompositeOperation = 'destination-in'; lit.fillStyle = rise; lit.fillRect(...all);
      ground.addColorStop(0, '#000'); ground.addColorStop(1, '#0c0c0c');
      ctx.save(); ctx.clip(path); ctx.globalAlpha = move.words;
      ctx.fillStyle = ground; ctx.fillRect(...all);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0);
      ctx.restore();
    }

    // The words hang from the body's bottom and never leave it.
    const near = 0.9 + 0.1 * Math.min(1, move.swell), lift = depth - height, cut = (value) => `calc(${Math.max(0, value).toFixed(2)} * var(--u))`;
    words.style.transform = `translate(calc(${neck - left} * var(--u)), calc(${lift} * var(--u))) scale(${near})`;
    words.style.transformOrigin = `calc(${left} * var(--u)) 0`;
    words.style.clipPath = move.words > 0.999 && t > 0.99 ? '' : `inset(${cut((top - lift) / near)} ${cut(now.width - left - shape.right / near)} 0 ${cut(left - shape.left / near)} round ${cut(RADIUS)})`;
  }

  function run() {
    const mine = ++turn;
    (function step() {
      if (mine !== turn) return;
      const time = performance.now() / 1000, clock = still ? LENGTH * 2 : Math.min(LENGTH * 2, time - began), back = ending ? (still ? 1 : Math.min(1, (time - ending) / RETREAT)) : 0;
      if (was && time - changed > 0.8) was = null;
      draw(clock, back, time);
      if (back >= 1) { root.classList.remove('on'); ending = 0; now = was = null; if (next) { const [html, how] = next; next = null; pour(html, how); } return; }
      if (clock < LENGTH * 2 || ending || was || (now.alarm && !still)) requestAnimationFrame(step);
    })();
  }
  // What pours out and from where: `neck` in points from the root's left end, `room` the straight edge to the left of it, `start` how far left it may go.
  function pour(html, how) {
    // On its way up it goes up first; the next one pours after it.
    if (ending) { next = [html, how]; return; }
    const { neck, room, speech = true, tint, alarm = false, from = -Infinity, to = Infinity } = how, hangs = now && root.classList.contains('on') && now.neck === neck;
    root.style.setProperty('--tint', tint); root.classList.toggle('alarm', alarm);
    words.innerHTML = html;
    const width = words.offsetWidth / unit(), height = words.offsetHeight / unit();
    // A line hangs under him, a third of it to the left of him; news spreads both ways alike. Neither goes past the page's end.
    let left = Math.max(SHOULDER, speech ? Math.min(120, width / 3) : width / 2);
    left = Math.max(SHOULDER, Math.min(Math.max(left, neck + width - to), neck - from));
    const right = Math.max(SHOULDER, width - left);
    was = hangs && !still ? now : null; changed = performance.now() / 1000;
    now = { neck, room, left, right, width, height, tint, alarm };
    if (!hangs) began = changed;
    root.classList.add('on');
    run();
  }
  return {
    pour,
    say(text, name, { mark = '', ...how }) { pour(`${MARKS[mark] || ''}<div><small>${plain(name)}</small><p>${plain(text)}</p></div>`, how); },
    hush() { next = null; if (root.classList.contains('on') && !ending) { ending = performance.now() / 1000; run(); } },
    clear() { turn++; ending = 0; now = was = next = null; root.classList.remove('on'); },
  };
}
