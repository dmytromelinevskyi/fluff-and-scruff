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
  strike: { tab: 'games', env: { FLUFF_RENDER_GAME: 'strike', FLUFF_RENDER_FULL: '1' }, crop: [684, 330, 2032, 1270] },
  friends: { tab: 'friends', env: { FLUFF_RENDER_FRIENDS: '1' } },
  music: { tab: 'music', env: { FLUFF_RENDER_TRACK: '1' } },
  sound: { tab: 'sound' },
  timer: { tab: 'timer' },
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
  claude: { tab: 'claude' },
  light: { tab: 'light', env: { FLUFF_RENDER_LIGHT: 'day' }, langs: ['uk', 'en'] },
  rates: { tab: 'rates', env: { ...open } },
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
  command: { flag: '--render-command', after: (lang) => [lang === 'uk' ? 'кава 85' : 'coffee 85'], env: { ...open } },
  address: { flag: '--render-window', after: () => ['light'], env: { FLUFF_RENDER_ADDRESS: 'found' } },
};
// Pictures that live: `node tools/films.mjs`. Several takes are one after another; a crop is x, y, width, height of the frame.
const strike = { FLUFF_RENDER_GAME: 'strike', FLUFF_RENDER_FULL: '1' };
export const films = {
  money: [{ tab: 'money', env: { ...open, FLUFF_RENDER_ROOM: 'steal,0' }, seconds: 7.6 }],
  strike: [
    { tab: 'games', env: strike, seconds: 5, crop: [0, 425, 2060, 1268] },
    { tab: 'games', env: { ...strike, FLUFF_RENDER_STRIKE: 'boss', FLUFF_RENDER_STRIKE_STAGE: '1' }, seconds: 6, skip: 1, crop: [776, 300, 2248, 1384] },
  ],
};
