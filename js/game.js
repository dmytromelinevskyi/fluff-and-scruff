// «Jumps»: Fluff, a desert and cacti, as on the island's Games tab.
import { preload, isScruff, still } from './pets.js';

export function createGame(root, onEnd) {
  const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), banner = root.querySelector('.banner');
  const scoreText = root.querySelector('[data-score]'), bestText = root.querySelector('[data-best]');
  const load = (src) => { const image = new Image(); image.src = src; return image; };
  const cacti = [[22, 28], [30, 32], [40, 42]].map(([height]) => load(`assets/pets/cactus-${height}.webp`));
  const invite = () => (matchMedia('(hover: none)').matches ? canvas.dataset.touch : canvas.dataset.start);
  const PET = 64, GROUND = 16;
  let width = 400, height = 130, scale = 2, state = 'wait', pet = { y: 0, v: 0 }, things = [], speed = 0, way = 0, next = 0, last = 0, frame = 0, seen = false;
  let best = +(localStorage.getItem('fluffJumps') || 0);
  const strips = {};
  const speak = () => { banner.textContent = state === 'run' ? '' : state === 'over' ? canvas.dataset.over : invite(); };
  const dress = () => {
    const who = isScruff() ? 'scruff' : 'fluff';
    ['walking', 'happy', 'dizzy', 'idle'].forEach((mood) => preload(who, mood).then((image) => { if ((who === 'scruff') === isScruff()) strips[mood] = image; }));
    speak();
  };
  dress();
  bestText.textContent = best;

  function size() {
    scale = root.clientWidth < 600 ? 1.5 : 2;
    width = Math.round(root.clientWidth / scale); height = Math.round(root.clientHeight / scale);
    canvas.width = width; canvas.height = height;
    draw(0);
  }
  function start() { state = 'run'; things = []; speed = 128; way = 0; next = 120; pet = { y: 0, v: 0 }; banner.textContent = ''; jump(); }
  function jump() { if (pet.y <= 0.5) pet.v = 268; }
  function press() {
    if (state === 'run') jump();
    else if (state === 'wait' || performance.now() - last > 500) start();
  }
  function step(dt) {
    way += speed * dt; speed += 3.6 * dt;
    pet.v -= 720 * dt; pet.y = Math.max(0, pet.y + pet.v * dt); if (!pet.y) pet.v = Math.max(0, pet.v);
    next -= speed * dt;
    if (next <= 0) {
      const image = cacti[Math.floor(Math.random() * Math.min(3, 1 + way / 900))];
      things.push({ x: width + 10, image });
      next = speed * (0.95 + Math.random() * 0.9);
    }
    for (const thing of things) thing.x -= speed * dt;
    things = things.filter((thing) => thing.x > -50);
    const points = Math.floor(way / 20);
    scoreText.textContent = points;
    const px = width * 0.16 + 32;
    if (things.some(({ x, image }) => { const w = image.width * 0.3, middle = x + image.width / 2; return Math.abs(middle - px) < w / 2 + 14 && pet.y < image.height * 0.82 - 4; })) {
      state = 'over'; last = performance.now();
      speak();
      if (points > best) { best = points; localStorage.setItem('fluffJumps', best); bestText.textContent = best; }
      onEnd?.(points);
    }
  }
  const hills = (colour, rise, gap, shift, base) => {
    ctx.fillStyle = colour;
    for (let x = -((way * shift) % gap) - gap; x < width + gap; x += gap) {
      for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(x + i * gap * 0.07), Math.round(height - base - rise * (1 - (4 - i) / 5)), Math.round(gap * (0.74 - i * 0.14)), rise);
    }
  };
  function draw() {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    // The sun sits in steps, like everything here.
    const sx = Math.round(width * 0.8), sy = Math.round(height * 0.5);
    ctx.fillStyle = 'rgba(255,170,110,.14)'; ctx.beginPath(); ctx.arc(sx, sy, 40, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb066'; for (let y = -24; y < 24; y += 2) { if (y > 4 && y % 8 === 0) continue; const w = Math.round(Math.sqrt(576 - y * y)); ctx.fillRect(sx - w, sy + y, w * 2, 2); }
    hills('#6b3a5d', 46, 190, 0.12, GROUND); hills('#4e2c4e', 24, 130, 0.3, GROUND);
    ctx.fillStyle = '#d88a55'; ctx.fillRect(0, height - GROUND, width, GROUND);
    ctx.fillStyle = '#f0b06f'; ctx.fillRect(0, height - GROUND, width, 2);
    ctx.fillStyle = '#b76c45'; for (let x = -(way % 46); x < width; x += 46) { ctx.fillRect(Math.round(x), height - 9, 9, 2); ctx.fillRect(Math.round(x + 23), height - 5, 5, 2); }
    for (const { x, image } of things) if (image.complete) ctx.drawImage(image, Math.round(x), height - GROUND - image.height + 3);
    const strip = strips[state === 'over' ? 'dizzy' : state === 'wait' ? 'idle' : pet.y > 1 ? 'happy' : 'walking'];
    if (strip?.width) ctx.drawImage(strip, frame * PET, 0, PET, PET, Math.round(width * 0.16), Math.round(height - GROUND - PET + 4 - pet.y), PET, PET);
  }
  let before = 0, ticks = 0;
  function loop(now) {
    if (!seen) return;
    const dt = Math.min(0.034, (now - before) / 1000); before = now;
    if (state === 'run') step(dt);
    if (now - ticks > 110) { ticks = now; frame = (frame + 1) % 24; }
    draw();
    requestAnimationFrame(loop);
  }
  new IntersectionObserver(([entry]) => {
    const on = entry.isIntersecting;
    if (on && !seen) { seen = true; before = performance.now(); requestAnimationFrame(loop); }
    seen = on;
    if (!on && state === 'run') { state = 'wait'; things = []; pet.y = 0; speak(); }
  }, { threshold: 0.2 }).observe(root);
  root.addEventListener('pointerdown', (event) => { event.preventDefault(); canvas.focus({ preventScroll: true }); press(); });
  canvas.addEventListener('keydown', (event) => { if ([' ', 'ArrowUp', 'Enter'].includes(event.key)) { event.preventDefault(); if (!event.repeat) press(); } });
  addEventListener('keydown', (event) => { if (event.key === ' ' && seen && state === 'run' && document.activeElement !== canvas) { event.preventDefault(); press(); } });
  new ResizeObserver(size).observe(root);
  return { dress };
}
