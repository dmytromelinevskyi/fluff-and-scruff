// What the site shows of the app: the island's tab and the made-up state of it (`FLUFF_RENDER_…`, see the app's CLAUDE.md).
export const WIDTH = 846, HEIGHT = 342;
// Everything made up, the notch of a 14-inch MacBook, and which of the two lives here.
export const stage = (lang, who) => ({
  FLUFF_LANG: lang, FLUFF_RENDER_DEMO: '1', FLUFF_RENDER_NOTCH: '185', FLUFF_RENDER_CAMERA: '1', FLUFF_RENDER_ACCENT: who === 'scruff' ? 'lemon' : 'mint',
  ...(who === 'scruff' ? { FLUFF_SCRUFF: '1' } : { FLUFF_RENDER_PET: 'fluff' }),
});
// «Гроші» with Dibsly connected, the numbers made up.
const open = { FLUFF_RENDER_MONEY: 'open' };
export const shots = {
  home: { tab: 'home', env: { FLUFF_RENDER_TRACK: '1' } },
  pet: { tab: 'pet' },
  petbare: { tab: 'pet', env: { FLUFF_RENDER_BARE: '1' } },
  wardrobe: { tab: 'wardrobe' },
  levels: { tab: 'levels' },
  games: { tab: 'games' },
  play: { tab: 'games', env: { FLUFF_RENDER_GAME: 'jump' } },
  // A still of the film: tools/films.mjs makes it.
  strike: { still: true },
  friends: { tab: 'friends', env: { FLUFF_RENDER_FRIENDS: '1' } },
  music: { tab: 'music', env: { FLUFF_RENDER_TRACK: '1' } },
  sound: { tab: 'sound' },
  focus: { tab: 'focus', env: { FLUFF_RENDER_SOUNDS: 'rain:3,fire:4' } },
  tasks: { tab: 'tasks' },
  hours: { tab: 'hours' },
  timer: { tab: 'timer', env: { FLUFF_RENDER_TIMER: 'three' } },
  pomodoro: { tab: 'timer', env: { FLUFF_RENDER_TIMER: 'work' } },
  events: { tab: 'clock' },
  clipboard: { tab: 'clipboard' },
  clipnew: { tab: 'clipboard', env: { FLUFF_RENDER_CLIP: 'new' } },
  shelf: { tab: 'shelf' },
  notes: { tab: 'notes' },
  cards: { tab: 'vaultCards', env: { FLUFF_RENDER_VAULT: '1' } },
  mac: { tab: 'mac' },
  power: { tab: 'power', env: { FLUFF_RENDER_STATION: '1' } },
  actions: { tab: 'actions' },
  devices: { tab: 'devices' },
  notifications: { tab: 'notifications' },
  letters: { tab: 'notifications', env: { FLUFF_RENDER_LETTERS: '1' } },
  claude: { tab: 'claude' },
  light: { tab: 'light', env: { FLUFF_RENDER_LIGHT: 'day' }, langs: ['uk', 'en'] },
  rates: { tab: 'rates', env: { ...open } },
  // The same without Dibsly: as most people have it.
  banks: { tab: 'rates' },
  money: { tab: 'money', env: { ...open, FLUFF_RENDER_ROOM: 'steal,3.2' } },
  goals: { tab: 'moneyGoals', env: { ...open } },
  invest: { tab: 'moneyInvest', env: { ...open, FLUFF_RENDER_INVEST: 'bull' } },
  analytics: { tab: 'moneyAnalytics', env: { ...open, FLUFF_RENDER_ANALYTICS: 'months' } },
  split: { tab: 'moneyDebts', env: { ...open, FLUFF_RENDER_SPLIT: 'people' } },
  statement: { tab: 'money', env: { ...open, FLUFF_RENDER_STATEMENT: 'review' } },
  clients: { tab: 'moneyClients', env: { ...open, FLUFF_RENDER_CLIENTS: 'main' } },
  // Windows of their own: the flag that draws one and what comes after the file's name.
  film: { flag: '--render-money-film', after: () => ['window'], env: { ...open } },
  recap: { flag: '--render-recap', after: (_, who) => [who === 'scruff' ? 'scruff' : 'copies'], env: { FLUFF_RENDER_RECAP: 'big' } },
  command: { flag: '--render-command', after: (lang) => [lang === 'uk' ? '100 доларів' : '100 usd to eur'] },
  // The panels outside the island, over a clear background.
  switcher1: { flag: '--render-switcher', env: { FLUFF_RENDER_SELECTED: '1' } },
  switcher2: { flag: '--render-switcher', env: { FLUFF_RENDER_SELECTED: '2' } },
  switcher3: { flag: '--render-switcher', env: { FLUFF_RENDER_SELECTED: '3' } },
  dock: { flag: '--dock-preview-check' },
  browser: { flag: '--render-browser' },
  radial: { flag: '--render-radial' },
  uninstall: { flag: '--render-uninstaller', after: () => ['demo'] },
  watch: { tab: 'watch' },
  monitor: { tab: 'mac', env: { FLUFF_RENDER_DISPLAY: '1' } },
  editor: { flag: '--render-demo-editor' },
  snippets: { flag: '--render-settings', after: () => ['snippets'] },
  dmg: { flag: '--render-demo-dmg' },
  // What lies over the desktop, on a clear background: a notification as a line under the notch, the paper of the dictation, the song on the locked screen, the large sign.
  ...Object.fromEntries(['line', 'code', 'copied', 'paper0', 'paper1', 'paper2', 'paper3', 'paper4', 'song1', 'song2', 'song3', 'record', 'sign', 'answer'].map((name) => [name, { flag: '--render-scene', after: () => [name] }])),
  // The talk with a friend, a line further in every picture, and a group's one.
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((step) => [`talk${step}`, { flag: '--render-chat', env: { FLUFF_RENDER_FRIENDS: '1', FLUFF_RENDER_FRAME: '1', FLUFF_RENDER_HEIGHT: '590', FLUFF_RENDER_CHAT: `${step}` } }])),
  group: { flag: '--render-chat', env: { FLUFF_RENDER_FRIENDS: '1', FLUFF_RENDER_FRAME: '1', FLUFF_RENDER_HEIGHT: '462', FLUFF_RENDER_GROUP: '1' } },
  // The same made-up windows, open on the desktop.
  list: { flag: '--render-demo-window', after: () => ['list'] },
  photo: { flag: '--render-demo-window', after: () => ['photo'] },
  tickets: { flag: '--render-demo-window', after: () => ['tickets'] },
  address: { flag: '--render-window', after: () => ['light'], env: { FLUFF_RENDER_ADDRESS: 'found' } },
};
// Pictures that live: `node tools/films.mjs`. Several takes are one after another; a crop is x, y, width, height of the frame.
export const films = {
  // One game after another, played by a bot; Scruff has one of his own. A take may be only for one of them.
  play: [
    { tab: 'games', env: { FLUFF_RENDER_GAME: 'jump' }, seconds: 3.4, rate: 24 },
    { tab: 'games', env: { FLUFF_RENDER_GAME: 'fly' }, seconds: 3.4, rate: 24 },
    { tab: 'games', env: { FLUFF_RENDER_GAME: 'snake' }, seconds: 3, rate: 24 },
    { tab: 'games', env: { FLUFF_RENDER_GAME: 'four', FLUFF_RENDER_FRIENDS: '1' }, seconds: 3, rate: 24 },
  ],
  money: [{ tab: 'money', env: { ...open, FLUFF_RENDER_ROOM: 'steal,0' }, seconds: 7.6 }],
  // The new Fluff Strike, driven by the app's own checks: the race in carts, then the way down the mountain with its loop.
  strike: [{ rooms: ['race2,5'], rate: 30, crop: [20, 40, 1330, 818], still: 5.8, wide: 1200, crf: 30 }, { rooms: ['down2,7'], crop: [20, 40, 1330, 818] }],
};
