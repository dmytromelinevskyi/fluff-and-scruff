// The pets: every mood is a strip of 24 frames (Fluff's own, from the app), played at eight frames a second.
const FRAMES = 24;
const pets = new Set();
let frame = 0;
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isScruff = () => document.documentElement.classList.contains('scruff');
const file = (who, mood) => `assets/pets/${who}-${mood}.webp`;
const loaded = new Map();
export function preload(who, mood) {
  const url = file(who, mood);
  if (!loaded.has(url)) loaded.set(url, new Promise((done) => { const image = new Image(); image.onload = image.onerror = () => done(image); image.src = url; }));
  return loaded.get(url);
}

export function setMood(element, mood) {
  if (!element) return;
  element.dataset.mood = mood;
  dress(element);
}
function dress(element) {
  const who = element.dataset.who || (isScruff() ? 'scruff' : 'fluff'), mood = element.dataset.mood;
  // Scruff's own burp; Fluff has no such picture.
  const name = mood === 'burping' && who !== 'scruff' ? 'laughing' : mood;
  preload(who, name).then(() => {
    if (element.dataset.mood === mood) element.style.backgroundImage = `url(${file(who, name)})`;
  });
}
export const dressAll = () => pets.forEach(dress);

export function startPets() {
  document.querySelectorAll('.pet').forEach((element) => { pets.add(element); dress(element); });
  if (still) return;
  const seen = new Set();
  const watch = new IntersectionObserver((entries) => entries.forEach((entry) => seen[entry.isIntersecting ? 'add' : 'delete'](entry.target)));
  pets.forEach((element) => watch.observe(element));
  setInterval(() => {
    if (document.hidden) return;
    frame = (frame + 1) % FRAMES;
    seen.forEach((element) => element.style.setProperty('--f', frame));
  }, 125);
}

// Little pixel things flying up from a point.
const shapes = {
  heart: ['#ff6f91', 'M1 1h2v1h1V1h2v2H5v1H4v1H3V4H2V3H1z'],
  crumb: ['#d9964f', 'M2 2h3v3H2z'],
  beer: ['#f3b13f', 'M2 1h3v4H2z'],
};
export function burst(kind, x, y, count = 6, host = document.body) {
  if (still) return;
  const [colour, path] = shapes[kind];
  for (let i = 0; i < count; i++) {
    const bit = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    bit.setAttribute('viewBox', '0 0 7 7');
    bit.setAttribute('class', 'bit');
    bit.innerHTML = `<path fill="${colour}" shape-rendering="crispEdges" d="${path}"/>`;
    const size = 12 + Math.random() * 10;
    Object.assign(bit.style, { position: host === document.body ? 'fixed' : 'absolute', left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px`, zIndex: 60, animationDelay: `${i * 40}ms` });
    bit.style.setProperty('--dx', `${(Math.random() - 0.5) * 110}px`);
    bit.style.setProperty('--dy', `${-40 - Math.random() * 70}px`);
    bit.style.setProperty('--r', `${(Math.random() - 0.5) * 70}deg`);
    host.append(bit);
    setTimeout(() => bit.remove(), 1500);
  }
}
