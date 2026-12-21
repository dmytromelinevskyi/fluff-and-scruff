// What is left of Fluff in Scruff's mode, and the other way round. check.mjs asks it of the texts; on an open page:
//   (await import('/js/leftovers.js')).default()
export const FLUFF = /Пухл|Fluff/i, SCRUFF = /Бухл|Scruff/i;

// Where the other one is named by meaning: [where, whose mode and what text, why].
export const named = [
  ['the app’s name', /Пухлик і Бухлик|Fluff (&amp;|&|and) Scruff|fluff-and-scruff/gi, 'it is one app for both, so it stands whole in the title and in the footer'],
  ['the switch in the header', /^(Пухлик|Бухлик|Fluff|Scruff)$/g, 'it has to say who the other one is'],
  ['games', /Пухлодесант\S*|Пухлоліт\S*|Fluff Strike|Fluff Flight/g, 'names of games'],
  ['fluffies', /пушинк\S*|fluffies/gi, 'the money of the app, the same for both'],
  ['the 18+ section and its question', /милий Пухлик стає Бухликом.*|turns sweet Fluff into Scruff.*|Пухлика повертають.*|bring Fluff back.*|Хто такий Бухлик\?|Who is Scruff\?/g, 'Fluff’s site warns about Scruff there'],
  ['«So who is Fluff?»', /А хто тоді Пухлик\?|So who is Fluff\?/g, 'Scruff answers about himself, only sober'],
  ['a friend’s pet', /Пухлик друга/g, 'the friend’s one is a Fluff, whoever yours is'],
  ['back to Fluff', /я знову Пухлик|I’m Fluff again/g, 'what he says when he is back'],
];
export const allowed = (text, who) => {
  const rest = named.reduce((left, [, words]) => left.replace(words, ''), text.trim());
  return !(who === 'Scruff' ? FLUFF : SCRUFF).test(rest);
};

const shown = (element) => { for (let at = element; at && at !== document.body; at = at.parentElement) if (getComputedStyle(at).display === 'none' && !at.hidden) return false; return true; };
export default function leftovers() {
  const who = document.documentElement.classList.contains('scruff') ? 'Scruff' : 'Fluff', other = who === 'Scruff' ? 'fluff' : 'scruff', found = [];
  const look = (text, where) => { if (text && !allowed(text, who)) found.push(`${where}: ${text.trim().slice(0, 90)}`); };
  look(document.title, 'title');
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    // A title's words stand one by one: it is read by the line.
    const { parentElement: at } = texts.currentNode, data = at.closest('.word') ? at.closest('.line').innerText : texts.currentNode.data;
    if (!data.trim() || at.closest('script, style')) continue;
    // Words of the other mood that show, and names in what shows.
    if (shown(at)) { if (at.closest(who === 'Scruff' ? '.sober' : '.drunk')) found.push(`wrong words: ${data}`); look(data, at.className || at.tagName); }
  }
  for (const element of document.body.querySelectorAll('*')) {
    for (const name of ['aria-label', 'title', 'alt', 'data-start', 'data-touch', 'data-over']) look(element.getAttribute(name), name);
    if (element.tagName === 'IMG' && element.src.includes('/tabs/') && element.src.includes('-scruff.') !== (who === 'Scruff')) found.push(`picture: ${element.src}`);
    if (element.classList.contains('pet') && element.style.backgroundImage.includes(`/${other}-`)) found.push(`pet: ${element.style.backgroundImage}`);
  }
  return { who, found };
}

// The same, but of everything the page comes to: every scene played fifteen times faster, every tab of the gallery, every remark.
//   await (await import('/js/leftovers.js')).walk()
export async function walk() {
  const real = window.setTimeout, rest = (ms) => new Promise((done) => real(done, ms)), found = new Set(), said = new Set(), pictures = new Set();
  const look = () => {
    leftovers().found.forEach((item) => found.add(item));
    document.querySelectorAll('.say.on p, .drop.on p, .banner').forEach((element) => said.add(element.textContent));
    document.querySelectorAll('.shot.on, .closer img').forEach((image) => pictures.add(image.src.split('/').pop().split('?')[0]));
  };
  const watch = setInterval(look, 60);
  window.setTimeout = (run, ms, ...more) => real(run, ms / 15, ...more);
  // A pane nobody looks at draws no frames, and the story goes by them.
  const frames = window.requestAnimationFrame;
  window.requestAnimationFrame = (run) => real(() => run(performance.now()), 16);
  document.documentElement.style.scrollBehavior = 'auto';
  try {
    for (const scene of document.querySelectorAll('[data-scene]')) { scrollTo(0, scene.getBoundingClientRect().top + scrollY); await rest(3600); }
    for (const chip of document.querySelectorAll('.chips button')) { chip.click(); await rest(250); for (const button of document.querySelectorAll('.items:not([hidden]) button')) { button.click(); await rest(200); look(); } }
    for (const button of document.querySelectorAll('#money .items button')) { button.click(); await rest(200); look(); }
    for (const section of document.querySelectorAll('main > section, footer')) { section.scrollIntoView(); await rest(300); }
    const pet = document.querySelector('.nest-pet');
    for (let i = 0; i < 11; i++) { pet.click(); look(); await rest(10); }
    document.querySelector('.field').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    await rest(5200);
  } finally { window.setTimeout = real; window.requestAnimationFrame = frames; clearInterval(watch); document.documentElement.style.scrollBehavior = ''; }
  return { who: leftovers().who, found: [...found], said: [...said], pictures: [...pictures] };
}
