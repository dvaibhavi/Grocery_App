# Kitchen Ledger

A weekly menu and grocery dashboard that runs entirely in the browser.

**Weekly Meals** — breakfast, lunch, snacks and dinner for all seven days, with
week-by-week navigation and a month of history.
**Grocery List** — split into Basics (the weekly regulars) and Extras (one-offs,
where ticking an item removes it).
**In My Kitchen** — what's on the shelf right now; feeds the next tab.
**Cook It Tonight** — dishes ranked by how much of each one you can already make.
**Recipe Book** — 46 recipes you can edit, delete, restore or add to.
**Healthy Eating** — a reading of the week you planned, plus a habit grid.

Plus a **kitchen radio** (generated ambient moods, or your own audio files) and
food illustrations drawn in SVG.

No build step, no server, no accounts, no network calls. Everything saves to
`localStorage` in the browser you use it in.

## Run it

```bash
open index.html
```

That's it. To serve it instead (only needed if you later add `fetch` or ES modules):

```bash
python3 -m http.server 8000
```

## Where things live

| File | What's in it | When you'd edit it |
| --- | --- | --- |
| `index.html` | Markup only — six panels and their empty containers | Adding a section or control |
| `assets/data.js` | **All content**: recipes, meals, shop sections, synonyms, quick-add chips, habit rows | Adding a recipe, fixing a mismatch |
| `assets/art.js` | Every illustration — dish drawings and the tab banners | Adding or changing a picture |
| `assets/music.js` | The kitchen radio: generated moods and local-file playback | Adding a mood |
| `assets/app.js` | All logic, in nine numbered sections | Changing behaviour |
| `assets/styles.css` | All styling, tokens first | Changing the look |
| `build.sh` | Flattens everything into one portable HTML file | Before emailing or hosting a single file |

Four house rules keep this easy to work on:

- Content goes in `data.js`, drawings in `art.js`, music in `music.js`, logic in `app.js`.
- Nothing writes to the DOM except a `render*` function.
- Nothing changes state except a mutation or an entry in `CLICK_ACTIONS`.
- Colour comes only from the tokens at the top of `styles.css`.

## Common edits

### Add a recipe

Copy any entry in `RECIPES` in `assets/data.js`. The `id` must be unique;
`s: 1` marks a pantry staple that counts as always in stock.

```js
{
  id:'d13', name:'Lemon Rice', meal:'dinner', veg:true,
  time:'20 min', serves:2, pic:'bowlRice', tags:['light','quick'],
  ing:[
    { n:'rice',  q:'2 cups' },
    { n:'lemon', q:'1' },
    { n:'mustard seeds', q:'1 tsp', s:1 }
  ],
  steps:['Cook and cool the rice.', 'Temper the seeds, fold everything together.']
}
```

Write ingredient names plainly — `tomato`, not `3 ripe tomatoes, diced`. Leave
`pic` out and `art.js` picks a drawing from the ingredients.

Only these tags affect the Healthy Eating readings: `veg-forward`,
`high-protein`, `whole-grain`, `high-fibre`, `rich`, `comfort`.

You can also add recipes from inside the app — bottom of the Recipe Book tab —
and edit or delete any recipe there, built-in ones included. Deleting a built-in
hides it rather than destroying it, so **Restore them** always brings it back.

### A dish says I'm missing something I have

The matcher normalises both names (lowercase, singular, filler words removed)
then accepts an exact match, a containment of five characters or more, or a
shared whole word. When that isn't enough — regional names, brand names — add a
line to `SYNONYMS` in `data.js`:

```js
rajma: 'kidney beans',
dahi:  'yogurt',
```

That's the intended fix; you shouldn't need to touch the matching code.

### Add a meal slot

Add it to `MEALS` in `data.js` and give it a colour in `MEAL_HUE`. The plan grid,
the suggestion groups, the recipe filters and the Healthy Eating totals all
follow. Weeks saved before the change are repaired on load.

### Add a button

Give it `data-act="myAction"` plus any `data-*` it needs, then add `myAction(el)`
to `CLICK_ACTIONS` in `app.js` §7. One delegated listener already handles the
click — there's no wiring to write.

### Add a picture

Add a function to `SHAPES` (dish drawings, 120 × 90) or `SCENES` (tab banners,
320 × 90) in `art.js`, then reference it from a recipe's `pic` or a tab's `scene`.
Everything uses the shared food palette at the top of that file, so the set stays
consistent.

### Change the look

Edit the tokens at the top of `styles.css`. Six identity colours drive the tabs;
each tab sets `--hue`/`--hue-soft` and every component reads those. State colours
(`--ok`, `--warn`, `--bad`) are kept separate on purpose, so "ready to cook" never
reads as branding. Everything is defined for light, dark and both forced themes.

## About the pictures and the music

Both are generated, not downloaded — the app makes no network requests at all.

- **Pictures** are inline SVG drawn in `art.js`. The ocean and plants banners are
  illustrations, not photographs; real photos would mean image files and an
  internet connection.
- **Music** has two sources. The built-in moods are synthesised live with the Web
  Audio API — soft chord pads with a slow arpeggio, so they never end and need no
  files. You can also point the radio at your own audio files; those play from
  your machine and nothing is uploaded. Browsers can't retain file handles across
  reloads, so re-pick them after a refresh.

## Build a single-file version

```bash
./build.sh
```

Inlines the CSS and all four scripts into `dist/kitchen-ledger.html` — one file
to email, host, or carry on a USB stick. Nothing is minified, so it stays
readable. Run it again after any edit.

## Data and privacy

Everything stays in `localStorage` under `kitchenLedger.v3`. Nothing is sent
anywhere. A v2 save (single unfiled week) is migrated to the new week-by-week
format on first load. Clearing site data, or the **Reset** button, wipes it.
There is no sync between browsers or devices.

## Notes

- No dependencies, no framework, no polyfills. Current Chrome, Safari and Firefox.
- Typefaces are system-resident, so nothing is downloaded and nothing breaks offline.
- The Healthy Eating readings describe the balance of a typed plan, not anybody's
  health. The tab says so too.
# Grocery_App
