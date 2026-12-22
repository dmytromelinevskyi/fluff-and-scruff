# Пухлик і Бухлик · Fluff & Scruff

The website of Fluff & Scruff, the island at the Mac notch where Fluff lives.
App releases: https://github.com/dmytromelinevskyi/fluff-and-scruff-releases

`node build.mjs` makes `index.html` (Ukrainian) and `en.html` (English) from `src/strings.mjs` (Fluff's words) and `src/scruff.mjs` (what they turn into while Scruff is here).

The fonts, Geologica and Manrope (SIL Open Font License), lie in `assets/fonts` and are named in `css/fonts.css`: the page asks nobody else for anything.

`node check.mjs` finds what is left of Fluff in Scruff's mode: texts without a twin, missing pictures, dead anchors. The exceptions stand there and in `js/leftovers.js` by name. On an open page: `(await import('/js/leftovers.js')).default()`.

`node tools/shots.mjs [name…]` draws the pictures of the tabs anew with the app's debug build (`swift build` in the app's folder next to this one) and measures where their buttons stand (`js/places.js`).

`node tools/films.mjs [money|strike] [uk|en] [fluff|scruff]` films the moving scenes in the app, frame by frame (`assets/films`, needs ffmpeg).
