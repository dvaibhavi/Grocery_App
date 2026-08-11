/* =============================================================================
   Kitchen Ledger — APPLICATION

   Contents
     1.  Tabs table & helpers
     2.  State & storage
     3.  Ingredient matching        ← the one clever bit; read this first
     4.  Analysis
     5.  Mutations
     6.  Renderers                  (one per tab; state in, HTML out)
     7.  Actions                    (every click, one lookup table)
     8.  Kitchen radio wiring
     9.  Wiring & init

   House rules, so this stays easy to work on:
     • Content → data.js. Drawings → art.js. Music → music.js. Logic → here.
     • Nothing writes to the DOM except a render* function.
     • Nothing changes state except a mutation or an action.
     • New buttons need no new listener: give them data-act="someAction"
       and add `someAction` to CLICK_ACTIONS in section 7.
============================================================================= */

(function () {
  'use strict';

  const D = window.KL_DATA, ART = window.KL_ART, MUSIC = window.KL_MUSIC;
  const { RECIPES, CATEGORIES, CAT_HINTS, GROCERY_LISTS, SYNONYMS, FILLER_WORDS,
          QUICK_GROCERY, QUICK_PANTRY, HABITS, DAYS, MEALS, MEAL_HUE } = D;

  const STORAGE_KEY = 'kitchenLedger.v3';

  /* ===========================================================================
     1. TABS & HELPERS
     One row per tab: its colour, its banner illustration and its own heading.
     Add a tab here and in index.html; nothing else needs to know.
  ============================================================================*/
  const TABS = [
    { id:'plan',    label:'Weekly Meals',   hue:'blue',   scene:'ocean',  icon:'calendar',
      title:'Your week, one screen',
      blurb:'Four slots a day — breakfast, lunch, snacks and dinner. Start typing and dishes from the recipe book autocomplete; those are the ones the planner can read for ingredients and nutrition.' },

    { id:'grocery', label:'Grocery List',   hue:'yellow', scene:'market', icon:'basket',
      title:'One trip, nothing forgotten',
      blurb:'Two lists in one. <b>Basics</b> are the weekly regulars — tick them off as you shop and they stay put. <b>Extras</b> are for this week only, and ticking one takes it straight off the list.' },

    { id:'pantry',  label:'In My Kitchen',  hue:'green',  scene:'shelf',  icon:'jar',
      title:'What is on the shelf right now',
      blurb:'The fridge, the freezer and the store cupboard. Everything you add here feeds <b>Cook It Tonight</b> the moment you type it. Names and quantities stay editable — just click and change.' },

    { id:'cook',    label:'Cook It Tonight',hue:'pink',   scene:'stove',  icon:'pot',
      title:'Dinner, from what you already have',
      blurb:'Nothing to fill in — this page builds itself from your kitchen list. Dishes are ranked by how much of each one is within reach, and anything missing goes to the grocery list in one tap.' },

    { id:'recipes', label:'Recipe Book',    hue:'purple', scene:'book',   icon:'book',
      title:'Every dish, yours to change',
      blurb:'Star what you come back to. Open a card for the method, edit any recipe — including the built-in ones — delete what you never cook, or write your own from scratch at the bottom.' },

    { id:'health',  label:'Healthy Eating', hue:'teal',   scene:'plants', icon:'heart',
      title:'How balanced is the week you planned?',
      blurb:'A reading of the plan you actually typed, plus the habits underneath it. Every number here comes from the dishes in your week that match a recipe.' }
  ];

  const ICONS = {
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    basket:'<path d="M3 7h18l-2 12H5L3 7Z"/><path d="M8 7 10 3M16 7 14 3M9 12v3M15 12v3"/>',
    jar:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M9 6h2M9 12h2M9 18h2"/>',
    pot:'<path d="M5 10h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-6Z"/><path d="M19 11h2v3h-2M8 7c0-1.5-1-1.5-1-3M12 7c0-1.5-1-1.5-1-3M16 7c0-1.5-1-1.5-1-3"/>',
    book:'<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2V5Z"/><path d="M19 17H6a2 2 0 0 0-2 2M9 7h7M9 11h5"/>',
    heart:'<path d="M12 21C5 16 3 12 3 9a4.5 4.5 0 0 1 9-1.5A4.5 4.5 0 0 1 21 9c0 3-2 7-9 12Z"/>'
  };

  const $  = sel => document.querySelector(sel);
  const $$ = sel => Array.prototype.slice.call(document.querySelectorAll(sel));

  /** Escape anything user-typed before it goes into innerHTML. */
  const esc = s => String(s == null ? '' : s)
    .replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const titleCase = s => s.charAt(0).toUpperCase() + s.slice(1);
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const hueClass = hue => 'c-' + hue;
  const mealHue = meal => MEAL_HUE[meal] || 'blue';

  let toastTimer;
  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* --- weeks -----------------------------------------------------------------
     Plans are filed by the Monday they start on, so past weeks stay readable
     instead of being overwritten every Sunday night. `viewWeek` is an offset
     from this week: 0 = now, -1 = last week. */
  function mondayOf(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  }
  /** YYYY-MM-DD in local time — toISOString would shift the day in some zones. */
  function dateKey(d) {
    const pad = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function weekStart(offset) {
    const d = mondayOf(new Date());
    d.setDate(d.getDate() + offset * 7);
    return d;
  }
  const weekKey = offset => dateKey(weekStart(offset));
  function datesFor(offset) {
    const start = weekStart(offset);
    return DAYS.map((_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }

  const HISTORY_WEEKS = 5;                      // ~one month of look-back
  const TODAY_IDX = (new Date().getDay() + 6) % 7;
  let viewWeek = 0;                             // which week the grid is showing


  /* ===========================================================================
     2. STATE & STORAGE
  ============================================================================*/
  const blankPlan = () => DAYS.reduce((plan, day) => {
    plan[day] = MEALS.reduce((slots, meal) => (slots[meal] = '', slots), {});
    return plan;
  }, {});
  const blankHabits = () => HABITS.reduce((h, [key]) => (h[key] = DAYS.map(() => false), h), {});

  const blankState = () => ({
    weeks: {},              // { '2026-08-10': { Monday: { breakfast: '' … } } }
    grocery: [],            // [{ id, name, qty, cat, list:'basics'|'extras', done }]
    pantry: [],             // [{ id, name, qty, cat }]
    favourites: [],
    custom: [],             // recipes you wrote
    edits: {},              // { recipeId: {…overrides} } — edits to built-ins
    hidden: [],             // recipe ids removed from the book
    habits: blankHabits(),
    assumeStaples: true
  });

  let state = blankState();

  function load() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
    if (!saved) return;

    state = Object.assign(blankState(), saved);

    // A v2 save held a single unfiled week; file it under the current Monday.
    if (saved.plan && !saved.weeks) state.weeks[weekKey(0)] = saved.plan;
    delete state.plan;

    // Repair the shape, in case the saved data predates a change to DAYS/MEALS.
    Object.keys(state.weeks).forEach(key => {
      const week = state.weeks[key] || {};
      DAYS.forEach(day => {
        week[day] = Object.assign(MEALS.reduce((s, m) => (s[m] = '', s), {}), week[day] || {});
      });
      state.weeks[key] = week;
    });
    HABITS.forEach(([key]) => {
      if (!Array.isArray(state.habits[key]) || state.habits[key].length !== DAYS.length) {
        state.habits[key] = DAYS.map(() => false);
      }
    });
    state.grocery.forEach(g => { if (!g.list) g.list = 'extras'; });
  }

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  };

  /** The week currently on screen, created on first use. */
  function plan(offset) {
    const key = weekKey(offset === undefined ? viewWeek : offset);
    if (!state.weeks[key]) state.weeks[key] = blankPlan();
    return state.weeks[key];
  }

  /** Every filled slot in one week, newest-first callers do their own sorting. */
  function mealsIn(offset) {
    const week = state.weeks[weekKey(offset)];
    if (!week) return [];
    const out = [];
    DAYS.forEach(day => MEALS.forEach(meal => {
      const text = (week[day] && week[day][meal] || '').trim();
      if (text) out.push({ day, meal, text });
    }));
    return out;
  }

  /** Built-ins (with any edits applied) plus your own, minus anything deleted. */
  function allRecipes() {
    const built = RECIPES.map(r => (state.edits[r.id] ? Object.assign({}, r, state.edits[r.id]) : r));
    return built.concat(state.custom).filter(r => state.hidden.indexOf(r.id) === -1);
  }
  const findRecipe = id => allRecipes().find(r => r.id === id);


  /* ===========================================================================
     3. INGREDIENT MATCHING
     People write "3 ripe Tomatoes"; recipes say "tomato". This turns both into
     a comparable form and decides whether they mean the same thing.

     If a dish keeps claiming you're missing something you have, add a line to
     SYNONYMS in data.js — that's the intended fix, not a change here.
  ============================================================================*/
  function norm(value) {
    let text = String(value || '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (SYNONYMS[text]) text = SYNONYMS[text];
    text = text.split(' ').map(w => {
      if (w.length > 4 && /(sh|ch|s|x|z)es$/.test(w)) return w.slice(0, -2);              // dishes → dish
      if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);    // eggs → egg
      return w;
    }).join(' ');
    return SYNONYMS[text] || text;
  }

  const FILLER = new Set(FILLER_WORDS);

  /** Identical, one inside the other, or a shared whole word — loosest last.
      The length floors keep "ice" out of "rice" while letting "oil" match. */
  function ingredientMatch(a, b) {
    const na = norm(a), nb = norm(b);
    if (!na || !nb) return false;
    if (na === nb) return true;
    if (na.length >= 5 && nb.includes(na)) return true;
    if (nb.length >= 5 && na.includes(nb)) return true;
    const wa = na.split(' ').filter(w => w.length >= 3 && !FILLER.has(w));
    const wb = nb.split(' ').filter(w => w.length >= 3 && !FILLER.has(w));
    return wa.some(w => wb.includes(w));
  }

  const inKitchen = name => state.pantry.some(p => ingredientMatch(p.name, name));


  /* ===========================================================================
     4. ANALYSIS
  ============================================================================*/
  function analyse(recipe) {
    const have = [], missing = [];
    (recipe.ing || []).forEach(ing => {
      ((ing.s && state.assumeStaples) || inKitchen(ing.n) ? have : missing).push(ing);
    });
    const total = (recipe.ing || []).length;
    return { have, missing, pct: total ? have.length / total : 0 };
  }

  function findRecipeByName(text) {
    const t = norm(text);
    if (!t) return null;
    const list = allRecipes();
    return list.find(r => norm(r.name) === t)
        || list.find(r => { const n = norm(r.name); return n.length > 4 && (n.includes(t) || t.includes(n)); })
        || null;
  }

  /** Which aisle an item belongs to. Exact hints beat loose ones, so "beans"
      stays in Produce even though "kidney beans" would also loosely match. */
  function categorise(name) {
    const n = norm(name);
    const cats = Object.keys(CAT_HINTS);
    for (const c of cats) if (CAT_HINTS[c].some(h => norm(h) === n)) return c;
    for (const c of cats) if (CAT_HINTS[c].some(h => ingredientMatch(h, name))) return c;
    return 'Other';
  }

  function plannedMeals() {
    const out = [];
    DAYS.forEach(day => MEALS.forEach(meal => {
      const text = (plan()[day][meal] || '').trim();
      if (text) out.push({ day, meal, text, recipe: findRecipeByName(text) });
    }));
    return out;
  }


  /* ===========================================================================
     5. MUTATIONS
     Each returns true when something changed. None render or save — the caller
     does that, so a batch of adds costs one save, not fifty.
  ============================================================================*/
  function addGroceryItem(name, qty, cat, list) {
    const clean = String(name).trim();
    if (!clean || state.grocery.some(g => norm(g.name) === norm(clean))) return false;
    state.grocery.push({
      id: uid(), name: clean, qty: (qty || '').trim(),
      cat: cat || categorise(clean), list: list || 'extras', done: false
    });
    return true;
  }

  function addPantryItem(name, qty, cat) {
    const clean = String(name).trim();
    if (!clean || state.pantry.some(p => norm(p.name) === norm(clean))) return false;
    state.pantry.push({ id: uid(), name: clean, qty: (qty || '').trim(), cat: cat || categorise(clean) });
    return true;
  }

  function addMissingFor(recipe, list) {
    let added = 0;
    analyse(recipe).missing.forEach(i => { if (addGroceryItem(i.n, i.q, categorise(i.n), list)) added++; });
    return added;
  }

  /** Save an edit. Built-in recipes keep their original and store an override. */
  function saveRecipeEdit(id, patch) {
    const own = state.custom.find(r => r.id === id);
    if (own) Object.assign(own, patch);
    else state.edits[id] = Object.assign({}, state.edits[id], patch);
  }


  /* ===========================================================================
     6. RENDERERS
  ============================================================================*/
  const tabById = id => TABS.find(t => t.id === id);

  function renderChrome() {
    const now = datesFor(0);
    $('#weekStamp').textContent = fmtDay(now[0]) + ' – ' + fmtDay(now[6]);

    $('.tabbar').innerHTML = TABS.map((t, i) =>
      '<button class="tab ' + hueClass(t.hue) + '" role="tab" id="tab-' + t.id + '" data-panel="' + t.id + '" ' +
              'aria-controls="panel-' + t.id + '" aria-selected="' + (i === 0) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[t.icon] + '</svg>' +
        '<span class="tab-text">' + t.label + '</span>' +
        '<span class="count" id="cnt-' + t.id + '">0</span>' +
      '</button>').join('');

    // Each tab gets its own heading and its own banner illustration.
    TABS.forEach(t => {
      $('#head-' + t.id).innerHTML =
        '<div class="pic scene-tile">' + ART.scene(t.scene) + '</div>' +
        '<div style="flex:1;min-width:220px">' +
          '<span class="eyebrow">' + t.label + '</span>' +
          '<h2>' + t.title + '</h2>' +
          '<p>' + t.blurb + '</p>' +
        '</div>';
    });

    $('#cookFilters').innerHTML =
      '<button class="toggle-chip" data-cookfilter="all" aria-pressed="true">All meals</button>' +
      MEALS.map(m => '<button class="toggle-chip ' + hueClass(mealHue(m)) + '" data-cookfilter="' + m + '" aria-pressed="false">' + titleCase(m) + '</button>').join('') +
      '<span style="flex:1"></span>' +
      '<button class="toggle-chip c-green" id="readyOnly" aria-pressed="false">Only what I can make now</button>';

    $('#recipeFilters').innerHTML =
      '<button class="toggle-chip c-yellow" data-rfilter="fav" aria-pressed="false">★ Favourites</button>' +
      '<button class="toggle-chip" data-rfilter="all" aria-pressed="true">All</button>' +
      MEALS.map(m => '<button class="toggle-chip ' + hueClass(mealHue(m)) + '" data-rfilter="' + m + '" aria-pressed="false">' + titleCase(m) + '</button>').join('') +
      '<button class="toggle-chip c-green" data-rfilter="veg" aria-pressed="false">Vegetarian</button>';

    $('#cMeal').innerHTML = MEALS.map(m => '<option value="' + m + '"' + (m === 'lunch' ? ' selected' : '') + '>' + titleCase(m) + '</option>').join('');
    $('#gList').innerHTML = GROCERY_LISTS.map(l => '<option value="' + l.key + '"' + (l.key === 'extras' ? ' selected' : '') + '>' + l.label + '</option>').join('');

    const catOptions = '<option value="">Auto section</option>' + CATEGORIES.map(c => '<option>' + c + '</option>').join('');
    $('#gCat').innerHTML = catOptions;
    $('#pCat').innerHTML = catOptions;

    $('#gQuick').innerHTML = QUICK_GROCERY.map(i =>
      '<button class="chip" data-act="quickGrocery" data-name="' + esc(i) + '">+ ' + esc(i) + '</button>').join('');
    $('#pQuick').innerHTML = QUICK_PANTRY.map(i =>
      '<button class="chip" data-act="quickPantry" data-name="' + esc(i) + '">+ ' + esc(i) + '</button>').join('');
  }

  const renderDishNames = () =>
    $('#dishNames').innerHTML = allRecipes().map(r => '<option value="' + esc(r.name) + '"></option>').join('');

  const emptyState = (title, body) =>
    '<div class="empty"><strong>' + title + '</strong>' + body + '</div>';

  /* --- Tab 1 --------------------------------------------------------------*/
  const fmtDay = d => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  function weekLabel(offset) {
    const dates = datesFor(offset);
    if (offset === 0) return 'This week';
    if (offset === -1) return 'Last week';
    if (offset === 1) return 'Next week';
    return fmtDay(dates[0]) + ' – ' + fmtDay(dates[6]);
  }

  function renderPlan() {
    const dates = datesFor(viewWeek);
    const isNow = viewWeek === 0;

    $('#planNav').innerHTML =
      '<button class="btn btn-sm" data-act="weekStep" data-step="-1" aria-label="Previous week">◀</button>' +
      '<div style="text-align:center;min-width:190px">' +
        '<div style="font-weight:700">' + weekLabel(viewWeek) + '</div>' +
        '<div class="mono" style="font-size:11.5px;color:var(--ink-3)">' + fmtDay(dates[0]) + ' – ' + fmtDay(dates[6]) + ' ' + dates[6].getFullYear() + '</div>' +
      '</div>' +
      '<button class="btn btn-sm" data-act="weekStep" data-step="1" aria-label="Next week">▶</button>' +
      (isNow ? '' : '<button class="btn btn-sm btn-primary" data-act="weekToday">Back to this week</button>');

    const header = '<div class="plan-head" style="background:transparent"></div>' +
      MEALS.map(m => '<div class="plan-head ' + hueClass(mealHue(m)) + '"><span class="dot"></span>' + titleCase(m) + '</div>').join('');

    const rows = DAYS.map((day, i) => {
      const today = isNow && i === TODAY_IDX;
      const date = dates[i].toLocaleDateString(undefined, { day: '2-digit', month: '2-digit' });
      const dayCell = '<div class="plan-day' + (today ? ' is-today' : '') + '">' +
        '<span class="d-name">' + day.slice(0, 3) + '</span>' +
        '<span class="d-date">' + date + (today ? ' · today' : '') + '</span></div>';

      return dayCell + MEALS.map(meal => {
        const value = plan()[day][meal] || '';
        return '<div class="plan-cell ' + hueClass(mealHue(meal)) + (value ? ' filled' : '') + '">' +
          '<input list="dishNames" data-day="' + day + '" data-meal="' + meal + '" value="' + esc(value) + '" ' +
                 'placeholder="add a dish" aria-label="' + meal + ' on ' + day + '"></div>';
      }).join('');
    }).join('');

    $('#planGrid').innerHTML = header + rows;

    const filled = plannedMeals();
    const slots = DAYS.length * MEALS.length;
    const matched = filled.filter(p => p.recipe).length;
    const unique = new Set(filled.map(p => norm(p.text))).size;

    $('#planStats').innerHTML = [
      { hue:'blue',   n: filled.length + '<small>/' + slots + '</small>', l:'Slots planned' },
      { hue:'purple', n: unique,  l:'Distinct dishes' },
      { hue:'green',  n: matched, l:'Matched to recipes' },
      { hue:'pink',   n: filled.filter(p => p.meal === 'snacks').length, l:'Snacks planned' }
    ].map(s => '<div class="stat ' + hueClass(s.hue) + '"><div class="stat-n">' + s.n + '</div><div class="stat-l">' + s.l + '</div></div>').join('');

    $('#cnt-plan').textContent = filled.length;
    renderHistory();
  }

  /* --- one month of history ------------------------------------------------
     Reads back HISTORY_WEEKS weeks, counts what actually got planned, and
     lets you jump to any of them. */
  function renderHistory() {
    const weeks = [];
    for (let i = 0; i > -HISTORY_WEEKS; i--) {
      const meals = mealsIn(i);
      if (meals.length || i === 0) weeks.push({ offset: i, meals: meals, dates: datesFor(i) });
    }

    const all = weeks.reduce((acc, w) => acc.concat(w.meals), []);
    if (!all.length) {
      $('#historyOut').innerHTML = emptyState('No history yet',
        'Once you have planned a week or two, the last month of meals collects here — including what you cooked most often.');
      return;
    }

    // What came up most across the whole month.
    const tally = {};
    all.forEach(m => {
      const k = norm(m.text);
      if (!tally[k]) tally[k] = { name: m.text, n: 0 };
      tally[k].n++;
    });
    const top = Object.keys(tally).map(k => tally[k]).sort((a, b) => b.n - a.n).slice(0, 6);

    const summary =
      '<div class="card pad ' + hueClass('purple') + '" style="margin-bottom:12px">' +
        '<span class="eyebrow">Cooked most often · last ' + HISTORY_WEEKS + ' weeks</span>' +
        '<div class="chip-row" style="margin-top:8px">' +
          top.map(t => '<span class="chip" style="cursor:default;border-color:var(--hue);color:var(--hue)">' +
            esc(t.name) + ' <b class="mono">×' + t.n + '</b></span>').join('') +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--ink-2);margin-top:10px">' +
          plural(all.length, 'meal') + ' planned across ' + plural(weeks.filter(w => w.meals.length).length, 'week') +
          ' · ' + Object.keys(tally).length + ' different dishes.' +
        '</div>' +
      '</div>';

    const rows = weeks.map(w => {
      const label = weekLabel(w.offset);
      const byMeal = MEALS.map(meal => {
        const items = w.meals.filter(m => m.meal === meal);
        if (!items.length) return '';
        return '<div class="' + hueClass(mealHue(meal)) + '" style="margin-top:8px">' +
          '<span class="eyebrow" style="color:var(--hue)">' + titleCase(meal) + '</span>' +
          '<div class="chip-row" style="margin-top:4px">' +
            items.map(m => '<span class="chip" style="cursor:default">' + esc(m.text) + '</span>').join('') +
          '</div></div>';
      }).join('');

      return '<div class="card pad" style="margin-bottom:10px">' +
        '<div class="row" style="justify-content:space-between">' +
          '<div><b>' + label + '</b> ' +
            '<span class="mono" style="font-size:11.5px;color:var(--ink-3)">' + fmtDay(w.dates[0]) + ' – ' + fmtDay(w.dates[6]) + '</span></div>' +
          '<div class="row">' +
            '<span class="badge">' + plural(w.meals.length, 'meal') + '</span>' +
            (w.offset === viewWeek ? '' : '<button class="btn btn-sm" data-act="goWeek" data-offset="' + w.offset + '">Open</button>') +
          '</div>' +
        '</div>' +
        (w.meals.length ? byMeal : '<div style="font-size:12.5px;color:var(--ink-3);margin-top:6px">Nothing planned.</div>') +
      '</div>';
    }).join('');

    $('#historyOut').innerHTML = summary + rows;
  }

  /* --- Tab 2 --------------------------------------------------------------*/
  function renderGrocery() {
    const total = state.grocery.length;
    const done = state.grocery.filter(g => g.done).length;

    $('#gBar').style.width = (total ? (done / total) * 100 : 0) + '%';
    $('#gProgress').textContent = done + ' of ' + total + ' picked up';
    $('#cnt-grocery').textContent = total - done;

    $('#groceryList').innerHTML = GROCERY_LISTS.map(list => {
      const items = state.grocery.filter(g => g.list === list.key);
      const left = items.filter(i => !i.done).length;

      const body = items.length
        ? CATEGORIES.map(cat => {
            const inCat = items.filter(i => i.cat === cat);
            if (!inCat.length) return '';
            return '<div class="cat-group"><span class="eyebrow">' + esc(cat) + '</span>' +
              inCat.map(it =>
                '<div class="line-item' + (it.done ? ' done' : '') + '">' +
                  '<input type="checkbox" class="tick" data-act="tickGrocery" data-id="' + it.id + '"' +
                         (it.done ? ' checked' : '') + ' aria-label="Picked up ' + esc(it.name) + '">' +
                  '<input class="inline-name" data-act="editGrocery" data-field="name" data-id="' + it.id + '" ' +
                         'value="' + esc(it.name) + '" aria-label="Item name">' +
                  '<input class="inline-qty" data-act="editGrocery" data-field="qty" data-id="' + it.id + '" ' +
                         'value="' + esc(it.qty) + '" placeholder="qty" aria-label="Quantity">' +
                  '<button class="x-btn" data-act="removeGrocery" data-id="' + it.id + '" aria-label="Remove ' + esc(it.name) + '">×</button>' +
                '</div>').join('') + '</div>';
          }).join('')
        : '<div style="padding:14px 16px">' + emptyState('Nothing in ' + list.label.toLowerCase() + ' yet',
            list.key === 'basics'
              ? 'Tap a suggestion above, or switch the add box to Basics.'
              : 'Add one-offs here, or pull the missing ingredients out of your weekly plan.') + '</div>';

      return '<div class="list-block ' + hueClass(list.hue) + '"><div class="card">' +
        '<div class="list-head"><h3>' + list.label + '</h3>' +
          '<span class="count-pill">' + left + ' to get</span>' +
          '<span class="hint">' + list.note + '</span></div>' +
        body + '</div></div>';
    }).join('');
  }

  /* --- Tab 3 --------------------------------------------------------------*/
  function renderPantry() {
    $('#cnt-pantry').textContent = state.pantry.length;
    $('#assumeStaples').checked = state.assumeStaples;

    if (!state.pantry.length) {
      $('#pantryList').innerHTML = '<div style="margin-top:16px">' + emptyState('Your shelves are empty here',
        'Add a handful of things you actually have — rice, eggs, onions — and Cook It Tonight fills itself in.') + '</div>';
      return;
    }

    $('#pantryList').innerHTML = '<div class="list-block"><div class="card">' +
      '<div class="list-head"><h3>On the shelf</h3><span class="count-pill">' + state.pantry.length + '</span>' +
        '<span class="hint">Click any name or quantity to change it.</span></div>' +
      CATEGORIES.map(cat => {
        const items = state.pantry.filter(p => p.cat === cat);
        if (!items.length) return '';
        return '<div class="cat-group"><span class="eyebrow">' + esc(cat) + ' · ' + items.length + '</span>' +
          items.map(it =>
            '<div class="line-item">' +
              '<input class="inline-name" data-act="editPantry" data-field="name" data-id="' + it.id + '" ' +
                     'value="' + esc(it.name) + '" aria-label="Item name">' +
              '<input class="inline-qty" data-act="editPantry" data-field="qty" data-id="' + it.id + '" ' +
                     'value="' + esc(it.qty) + '" placeholder="qty" aria-label="Quantity">' +
              '<button class="x-btn" data-act="removePantry" data-id="' + it.id + '" aria-label="Remove ' + esc(it.name) + '">×</button>' +
            '</div>').join('') + '</div>';
      }).join('') + '</div></div>';
  }

  /* --- Tab 4 --------------------------------------------------------------*/
  let cookFilter = 'all', readyOnly = false;

  function renderCook() {
    if (!state.pantry.length) {
      $('#cookOut').innerHTML = emptyState('Tell the ledger what you have first',
        'Add a few items under <b>In My Kitchen</b> and this page fills in on its own, ranked by how much of each dish is already within reach.');
      $('#cnt-cook').textContent = 0;
      return;
    }

    const scored = allRecipes()
      .map(r => Object.assign({}, r, analyse(r)))
      .filter(r => r.have.length > 0)
      .sort((a, b) => b.pct - a.pct || a.missing.length - b.missing.length || a.name.localeCompare(b.name));

    $('#cnt-cook').textContent = scored.filter(r => !r.missing.length).length;

    const shown = scored.filter(r =>
      (cookFilter === 'all' || r.meal === cookFilter) && (!readyOnly || !r.missing.length));

    if (!shown.length) {
      $('#cookOut').innerHTML = emptyState('Nothing matches that filter yet',
        'Try widening it, or add another two or three staples to your kitchen list.');
      return;
    }

    const groups = cookFilter === 'all' ? MEALS : [cookFilter];
    $('#cookOut').innerHTML = groups.map(meal => {
      const items = shown.filter(r => r.meal === meal);
      if (!items.length) return '';
      const ready = items.filter(r => !r.missing.length).length;
      return '<div class="' + hueClass(mealHue(meal)) + '">' +
        '<div class="section-rule"><h3 style="color:var(--hue)">' + titleCase(meal) + '</h3>' +
          '<span class="eyebrow">' + ready + ' ready now · ' + items.length + ' within reach</span></div>' +
        '<div class="suggest-grid">' + items.slice(0, 12).map(dishCard).join('') + '</div></div>';
    }).join('');
  }

  function dishCard(r) {
    const pct = Math.round(r.pct * 100);
    const ready = !r.missing.length, close = !ready && r.missing.length <= 2;
    const badge = ready ? '<span class="badge b-ready">Ready now</span>'
                : close ? '<span class="badge b-close">' + r.missing.length + ' short</span>'
                        : '<span class="badge b-far">' + pct + '%</span>';
    const bar = ready ? 'var(--ok)' : close ? 'var(--warn)' : 'var(--hue)';

    return '<article class="dish">' +
      '<div class="pic pic-lg" style="height:78px">' + ART.picture(ART.guess(r)) + '</div>' +
      '<div class="dish-top"><h4>' + esc(r.name) + '</h4>' + badge + '</div>' +
      '<div class="meter"><span style="width:' + pct + '%;background:' + bar + '"></span></div>' +
      '<div class="have-line"><b>' + r.have.length + '/' + r.ing.length + '</b> ingredients on hand · ' + esc(r.time) + '</div>' +
      (r.missing.length
        ? '<div><div class="eyebrow" style="margin-bottom:5px">Still needed — tap to add</div><div class="miss-chips">' +
            r.missing.map(m => '<button class="miss" data-act="addOne" data-name="' + esc(m.n) + '">' + esc(m.n) + '</button>').join('') +
          '</div></div>'
        : '') +
      '<div class="dish-actions">' +
        '<button class="btn btn-sm" data-act="openInBook" data-id="' + r.id + '">See method</button>' +
        (r.missing.length ? '<button class="btn btn-sm" data-act="addAll" data-id="' + r.id + '">Add all missing</button>' : '') +
      '</div></article>';
  }

  /* --- Tab 5 --------------------------------------------------------------*/
  let recipeFilter = 'all', recipeQuery = '';
  const openCards = new Set();
  let editing = null;      // { id, draft } while a recipe is being edited

  function renderRecipes() {
    $('#cnt-recipes').textContent = state.favourites.length;

    $('#hiddenBar').innerHTML = state.hidden.length
      ? '<span class="eyebrow">' + plural(state.hidden.length, 'recipe') + ' deleted</span>' +
        '<button class="btn btn-sm" data-act="restoreAll">Restore them</button>'
      : '';

    const q = recipeQuery.trim().toLowerCase();
    const list = allRecipes().filter(r => {
      if (recipeFilter === 'fav' && !state.favourites.includes(r.id)) return false;
      if (recipeFilter === 'veg' && !r.veg) return false;
      if (MEALS.includes(recipeFilter) && r.meal !== recipeFilter) return false;
      if (!q) return true;
      return (r.name + ' ' + r.ing.map(i => i.n).join(' ') + ' ' + (r.tags || []).join(' ')).toLowerCase().includes(q);
    }).sort((a, b) => {
      const fa = state.favourites.includes(a.id), fb = state.favourites.includes(b.id);
      return fa === fb ? a.name.localeCompare(b.name) : (fa ? -1 : 1);
    });

    $('#recipeOut').innerHTML = list.length
      ? list.map(recipeCard).join('')
      : '<div style="grid-column:1/-1">' + emptyState('No dishes match',
          recipeFilter === 'fav' ? 'Star a few dishes and they collect here.' : 'Try a different search or filter.') + '</div>';
  }

  function recipeCard(r) {
    const fav = state.favourites.includes(r.id);
    const open = openCards.has(r.id);
    const isEditing = editing && editing.id === r.id;

    return '<article class="rcard ' + hueClass(mealHue(r.meal)) + (open ? ' open' : '') + '">' +
      '<div class="rcard-head" data-act="toggleCard" data-id="' + r.id + '" role="button" tabindex="0" aria-expanded="' + open + '">' +
        '<div class="pic pic-md">' + ART.picture(ART.guess(r)) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<h4>' + esc(r.name) + '</h4>' +
          '<div class="rcard-meta"><span class="tagdot">' + titleCase(r.meal) + '</span> · ' + esc(r.time) +
            ' · serves ' + esc(r.serves) + ' · ' + (r.veg ? 'veg' : 'non-veg') + (r.custom ? ' · yours' : '') + '</div>' +
        '</div>' +
        '<button class="star' + (fav ? ' on' : '') + '" data-act="toggleFav" data-id="' + r.id + '" ' +
                'aria-pressed="' + fav + '" aria-label="' + (fav ? 'Remove from' : 'Add to') + ' favourites">' +
          '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7L12 3Z"/></svg>' +
        '</button>' +
      '</div>' +
      (open ? (isEditing ? recipeEditor(editing.draft) : recipeBody(r)) : '') +
    '</article>';
  }

  function recipeBody(r) {
    const a = analyse(r);
    return '<div class="rcard-body">' +
      '<h5>Ingredients — ' + a.have.length + ' of ' + r.ing.length + ' in your kitchen</h5>' +
      '<ul class="ing-list">' + r.ing.map(i =>
        '<li' + (a.have.includes(i) ? ' class="in-stock"' : '') + '>' +
          '<span class="nm">' + (a.have.includes(i) ? '✓ ' : '') + esc(i.n) + '</span>' +
          '<span class="amt">' + esc(i.q) + '</span></li>').join('') + '</ul>' +
      '<h5>Method</h5>' +
      '<ol class="step-list">' + r.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' +
      '<div class="rcard-actions">' +
        '<button class="btn btn-sm span-2" data-act="addAll" data-id="' + r.id + '">Add missing to grocery list</button>' +
        '<select class="field" data-planday="' + r.id + '" aria-label="Day">' + DAYS.map(d => '<option>' + d + '</option>').join('') + '</select>' +
        '<select class="field" data-planmeal="' + r.id + '" aria-label="Meal">' +
          MEALS.map(m => '<option value="' + m + '"' + (m === r.meal ? ' selected' : '') + '>' + titleCase(m) + '</option>').join('') + '</select>' +
        '<button class="btn btn-sm btn-primary span-2" data-act="planInto" data-id="' + r.id + '">Put in the week</button>' +
        '<button class="btn btn-sm" data-act="startEdit" data-id="' + r.id + '">Edit recipe</button>' +
        '<button class="btn btn-sm btn-danger" data-act="deleteRecipe" data-id="' + r.id + '">Delete</button>' +
      '</div></div>';
  }

  /** The editor works on a draft; nothing changes until Save is pressed. */
  function recipeEditor(d) {
    return '<div class="rcard-body"><div class="edit-grid" style="margin-top:14px">' +
      '<h5 style="margin:0">Editing</h5>' +
      '<input class="field" data-edit="name" value="' + esc(d.name) + '" placeholder="Dish name" aria-label="Dish name">' +
      '<div class="edit-two">' +
        '<select class="field" data-edit="meal" aria-label="Meal">' +
          MEALS.map(m => '<option value="' + m + '"' + (m === d.meal ? ' selected' : '') + '>' + titleCase(m) + '</option>').join('') + '</select>' +
        '<input class="field" data-edit="time" value="' + esc(d.time) + '" placeholder="Time" aria-label="Time">' +
      '</div>' +
      '<div class="edit-two">' +
        '<input class="field" data-edit="serves" value="' + esc(d.serves) + '" placeholder="Serves" aria-label="Serves">' +
        '<label class="edit-flag"><input type="checkbox" class="tick" data-edit="veg"' + (d.veg ? ' checked' : '') + '> Vegetarian</label>' +
      '</div>' +

      '<h5 style="margin:8px 0 0">Ingredients</h5>' +
      d.ing.map((i, idx) =>
        '<div class="edit-row">' +
          '<input class="field" data-ing="n" data-idx="' + idx + '" value="' + esc(i.n) + '" placeholder="Ingredient" aria-label="Ingredient">' +
          '<input class="field" data-ing="q" data-idx="' + idx + '" value="' + esc(i.q) + '" placeholder="Qty" aria-label="Quantity">' +
          '<button class="x-btn" data-act="editRemoveIng" data-idx="' + idx + '" aria-label="Remove ingredient">×</button>' +
        '</div>').join('') +
      '<button class="btn btn-sm" data-act="editAddIng" style="justify-self:start">+ Add ingredient</button>' +

      '<h5 style="margin:8px 0 0">Method — one step per line</h5>' +
      '<textarea class="field" data-edit="steps" rows="5" aria-label="Method">' + esc(d.steps.join('\n')) + '</textarea>' +

      '<div class="rcard-actions" style="border:none;padding:0;margin-top:4px">' +
        '<button class="btn btn-sm btn-primary" data-act="editSave">Save changes</button>' +
        '<button class="btn btn-sm" data-act="editCancel">Cancel</button>' +
      '</div>' +
    '</div></div>';
  }

  /* --- Tab 6 --------------------------------------------------------------*/
  function renderHealth() {
    const planned = plannedMeals();
    const matched = planned.filter(p => p.recipe);
    const tag = t => matched.filter(p => (p.recipe.tags || []).includes(t)).length;

    const slots = DAYS.length * MEALS.length;
    const denom = matched.length || 1;
    const veg = tag('veg-forward'), protein = tag('high-protein');
    const fibre = tag('whole-grain') + tag('high-fibre');
    const rich = tag('rich') + tag('comfort');
    const meatless = matched.filter(p => p.recipe.veg).length;

    const seen = {};
    planned.forEach(p => { const k = norm(p.text); seen[k] = (seen[k] || 0) + 1; });
    const repeats = Object.keys(seen).filter(k => seen[k] > 2).length;
    const variety = Object.keys(seen).length;

    const ticks = HABITS.reduce((s, [k]) => s + state.habits[k].filter(Boolean).length, 0);
    const habitTotal = HABITS.length * DAYS.length;
    $('#cnt-health').textContent = ticks;

    const cards = [
      { hue:'blue',   label:'Plan read', value: planned.length + '<small>/' + slots + '</small>', pct: planned.length / slots * 100,
        note: matched.length + ' matched a recipe — that is what the readings below are based on.' },
      { hue:'green',  label:'Vegetable-forward', value: veg + '<small>/' + matched.length + '</small>', pct: veg / denom * 100,
        note: veg / denom >= .4 ? 'A good share of the week leads with vegetables.' : 'Under half lead with vegetables — swap one main a day.' },
      { hue:'purple', label:'Protein at the centre', value: protein + '<small>/' + matched.length + '</small>', pct: protein / denom * 100,
        note: protein / denom >= .5 ? 'Most meals carry a solid protein.' : 'Add dal, eggs, paneer or chickpeas to a few more slots.' },
      { hue:'yellow', label:'Whole grains & fibre', value: fibre + '<small>/' + matched.length + '</small>', pct: fibre / denom * 100,
        note: fibre / denom >= .3 ? 'Fibre is showing up regularly.' : 'Trade some white rice or refined flour for oats, millet or whole wheat.' },
      { hue:'pink',   label:'Rich or heavy meals', value: String(rich), pct: rich / 7 * 100,
        note: rich <= 4 ? 'Comfortably within a normal week.' : 'On the heavy side — thin out two with something lighter.' },
      { hue:'teal',   label:'Variety', value: String(variety), pct: variety / 14 * 100,
        note: repeats ? (repeats === 1 ? 'One dish repeats' : repeats + ' dishes repeat') + ' three times or more. Rotating protects against gaps in micronutrients.'
                      : 'Nothing repeats more than twice — a well-rotated week.' },
      { hue:'green',  label:'Meatless meals', value: String(meatless), pct: meatless / 12 * 100,
        note: 'Vegetarian mains in the plan. Two or three a week is an easy win for fibre and cost.' },
      { hue:'blue',   label:'Habits kept', value: ticks + '<small>/' + habitTotal + '</small>', pct: ticks / habitTotal * 100,
        note: 'Ticked across the grid below. Consistency here outweighs any single meal.' }
    ];

    $('#healthScores').innerHTML = cards.map(c =>
      '<div class="score-card ' + hueClass(c.hue) + '">' +
        '<span class="eyebrow">' + c.label + '</span>' +
        '<div class="val">' + c.value + '</div>' +
        '<div class="meter"><span style="width:' + Math.max(2, Math.min(100, c.pct)) + '%"></span></div>' +
        '<div class="note">' + c.note + '</div>' +
      '</div>').join('');

    $('#habitTable').innerHTML =
      '<thead><tr><th>Habit</th>' +
        DAYS.map((d, i) => '<th' + (i === TODAY_IDX ? ' class="is-today"' : '') + '>' + d.slice(0, 3) + '</th>').join('') +
        '<th>Kept</th></tr></thead>' +
      '<tbody>' + HABITS.map(([key, label, hue]) =>
        '<tr class="' + hueClass(hue || 'blue') + '">' +
          '<td><span class="h-label"><i></i>' + label + '</span></td>' +
          state.habits[key].map((on, i) =>
            '<td><button class="dot-btn" data-act="toggleHabit" data-key="' + key + '" data-idx="' + i + '" ' +
                'aria-pressed="' + on + '" aria-label="' + label + ' on ' + DAYS[i] + '"></button></td>').join('') +
          '<td class="mono" style="color:var(--hue);font-weight:700">' + state.habits[key].filter(Boolean).length + '</td>' +
        '</tr>').join('') + '</tbody>';
  }

  /* --- all ----------------------------------------------------------------*/
  function renderAll() {
    renderPlan(); renderGrocery(); renderPantry(); renderCook(); renderRecipes(); renderHealth(); save();
  }
  function renderKitchenDependents() {
    renderPantry(); renderCook(); renderRecipes(); renderHealth(); save();
  }


  /* ===========================================================================
     7. ACTIONS — every clickable thing carries data-act="<name>".
  ============================================================================*/
  const CLICK_ACTIONS = {

    quickGrocery(el) {
      const n = el.dataset.name;
      toast(addGroceryItem(n, '', null, 'basics') ? n + ' added to Basics' : n + ' is already on the list');
      renderGrocery(); save();
    },

    quickPantry(el) {
      const n = el.dataset.name;
      toast(addPantryItem(n, '', null) ? n + ' added to your kitchen' : n + ' is already in your kitchen');
      renderKitchenDependents();
    },

    removeGrocery(el) {
      state.grocery = state.grocery.filter(g => g.id !== el.dataset.id);
      renderGrocery(); save();
    },

    removePantry(el) {
      state.pantry = state.pantry.filter(p => p.id !== el.dataset.id);
      renderKitchenDependents();
    },

    addOne(el) {
      const n = el.dataset.name;
      toast(addGroceryItem(n, '', categorise(n), 'extras') ? n + ' added to Extras' : n + ' is already on the list');
      renderGrocery(); save();
    },

    addAll(el) {
      const r = findRecipe(el.dataset.id);
      if (!r) return;
      const n = addMissingFor(r, 'extras');
      renderGrocery(); save();
      toast(n ? plural(n, 'item') + ' from ' + r.name + ' added to Extras'
              : 'You already have everything for ' + r.name);
    },

    toggleFav(el) {
      const i = state.favourites.indexOf(el.dataset.id);
      if (i > -1) state.favourites.splice(i, 1); else state.favourites.push(el.dataset.id);
      renderRecipes(); save();
      toast(i > -1 ? 'Removed from favourites' : 'Saved to favourites');
    },

    toggleCard(el) {
      const id = el.dataset.id;
      if (openCards.has(id)) { openCards.delete(id); if (editing && editing.id === id) editing = null; }
      else openCards.add(id);
      renderRecipes();
    },

    openInBook(el) {
      openCards.add(el.dataset.id);
      renderRecipes();
      showPanel('recipes');
      const card = $('[data-act="toggleCard"][data-id="' + el.dataset.id + '"]');
      if (card) card.scrollIntoView({ block: 'center', behavior: 'smooth' });
    },

    planInto(el) {
      const id = el.dataset.id, r = findRecipe(id);
      const day = $('[data-planday="' + id + '"]').value;
      const meal = $('[data-planmeal="' + id + '"]').value;
      plan()[day][meal] = r.name;
      renderPlan(); renderHealth(); save();
      toast(r.name + ' → ' + day + ' ' + meal);
    },

    /* --- recipe editing -------------------------------------------------- */
    startEdit(el) {
      const r = findRecipe(el.dataset.id);
      if (!r) return;
      editing = {
        id: r.id,
        draft: {
          name: r.name, meal: r.meal, time: r.time, serves: r.serves, veg: !!r.veg,
          ing: r.ing.map(i => Object.assign({}, i)),
          steps: r.steps.slice()
        }
      };
      renderRecipes();
    },

    editAddIng() { syncDraft(); editing.draft.ing.push({ n:'', q:'' }); renderRecipes(); },

    editRemoveIng(el) { syncDraft(); editing.draft.ing.splice(Number(el.dataset.idx), 1); renderRecipes(); },

    editCancel() { editing = null; renderRecipes(); toast('Changes discarded'); },

    editSave() {
      syncDraft();
      const d = editing.draft;
      if (!d.name.trim()) { toast('Give the dish a name first'); return; }

      saveRecipeEdit(editing.id, {
        name: d.name.trim(),
        meal: d.meal,
        time: d.time.trim() || '—',
        serves: d.serves,
        veg: d.veg,
        ing: d.ing.filter(i => i.n.trim()).map(i => ({ n: i.n.trim(), q: i.q.trim(), s: i.s })),
        steps: d.steps.filter(s => s.trim())
      });

      const name = d.name.trim();
      editing = null;
      renderDishNames(); renderAll();
      toast(name + ' updated');
    },

    deleteRecipe(el) {
      const id = el.dataset.id, r = findRecipe(id);
      if (!r || !confirm('Remove "' + r.name + '" from the recipe book?')) return;

      if (r.custom) state.custom = state.custom.filter(x => x.id !== id);
      else state.hidden.push(id);                       // built-in: hide, don't destroy

      state.favourites = state.favourites.filter(f => f !== id);
      openCards.delete(id);
      if (editing && editing.id === id) editing = null;
      renderDishNames(); renderAll();
      toast(r.name + ' removed');
    },

    restoreAll() {
      const n = state.hidden.length;
      state.hidden = [];
      renderDishNames(); renderAll();
      toast(plural(n, 'recipe') + ' restored');
    },

    weekStep(el) {
      viewWeek += Number(el.dataset.step);
      renderPlan(); renderHealth();
    },

    weekToday() { viewWeek = 0; renderPlan(); renderHealth(); },

    goWeek(el) {
      viewWeek = Number(el.dataset.offset);
      renderPlan(); renderHealth();
      $('#planGrid').scrollIntoView({ block: 'center', behavior: 'smooth' });
    },

    toggleHabit(el) {
      const row = state.habits[el.dataset.key], i = Number(el.dataset.idx);
      row[i] = !row[i];
      renderHealth(); save();
    }
  };

  /** Read the editor's inputs back into the draft before any re-render. */
  function syncDraft() {
    if (!editing) return;
    const d = editing.draft;
    const get = sel => { const el = $(sel); return el ? el.value : ''; };

    d.name   = get('[data-edit="name"]');
    d.meal   = get('[data-edit="meal"]') || d.meal;
    d.time   = get('[data-edit="time"]');
    d.serves = get('[data-edit="serves"]');
    const veg = $('[data-edit="veg"]');
    if (veg) d.veg = veg.checked;

    $$('[data-ing="n"]').forEach(el => { const i = Number(el.dataset.idx); if (d.ing[i]) d.ing[i].n = el.value; });
    $$('[data-ing="q"]').forEach(el => { const i = Number(el.dataset.idx); if (d.ing[i]) d.ing[i].q = el.value; });

    const steps = $('[data-edit="steps"]');
    if (steps) d.steps = steps.value.split('\n').map(s => s.trim()).filter(Boolean);
  }

  /* Controls that fire `change` rather than `click`. */
  const CHANGE_ACTIONS = {
    tickGrocery(el) {
      const item = state.grocery.find(g => g.id === el.dataset.id);
      if (!item) return;

      // In Extras, ticking means "done with it" — the item comes off the list.
      if (item.list === 'extras' && el.checked) {
        state.grocery = state.grocery.filter(g => g.id !== item.id);
        toast(item.name + ' ticked off and removed');
      } else {
        item.done = el.checked;
      }
      renderGrocery(); save();
    },

    editGrocery(el) {
      const item = state.grocery.find(g => g.id === el.dataset.id);
      if (!item) return;
      const value = el.value.trim();
      if (el.dataset.field === 'name') {
        if (!value) { renderGrocery(); return; }        // refuse to blank a name
        item.name = value;
        item.cat = categorise(value);
      } else {
        item.qty = value;
      }
      renderGrocery(); save();
    },

    editPantry(el) {
      const item = state.pantry.find(p => p.id === el.dataset.id);
      if (!item) return;
      const value = el.value.trim();
      if (el.dataset.field === 'name') {
        if (!value) { renderPantry(); return; }
        item.name = value;
        item.cat = categorise(value);
      } else {
        item.qty = value;
      }
      renderKitchenDependents();
    }
  };


  /* ===========================================================================
     8. KITCHEN RADIO
  ============================================================================*/
  /** Bind only if the element is there. Keeps one missing control — a file
      input a sandboxed viewer stripped, say — from taking the app down. */
  function on(sel, event, handler) {
    const el = $(sel);
    if (el) el.addEventListener(event, handler);
    return el;
  }

  function wireRadio() {
    const panel = $('#radioPanel');
    if (!panel) return;

    $('#moodList').innerHTML = MUSIC.MOODS.map(m =>
      '<button class="mood ' + hueClass(m.hue) + '" data-mood="' + m.id + '" aria-pressed="false">' +
        '<span class="mood-dot"></span><span><b>' + m.name + '</b><span>' + m.note + '</span></span>' +
      '</button>').join('');

    on('#radioPlay', 'click', () => MUSIC.toggle());
    on('#radioMore', 'click', () => {
      const open = panel.classList.toggle('open');
      $('#radioMore').setAttribute('aria-expanded', String(open));
    });
    on('#radioClose', 'click', () => {
      panel.classList.remove('open');
      $('#radioMore').setAttribute('aria-expanded', 'false');
    });

    panel.addEventListener('click', e => {
      const mood = e.target.closest('[data-mood]');
      if (mood) { MUSIC.setMood(mood.dataset.mood); MUSIC.play(); return; }
      const track = e.target.closest('[data-track]');
      if (track) MUSIC.playTrack(Number(track.dataset.track));
    });

    on('#radioVol', 'input', e => MUSIC.setVolume(Number(e.target.value) / 100));

    on('#radioFiles', 'change', e => {
      const n = MUSIC.loadFiles(e.target.files);
      if (!n) { toast('No audio files in that selection'); return; }
      MUSIC.playTrack(0);
      toast(plural(n, 'track') + ' loaded');
    });

    MUSIC.onChange(s => {
      $('#radioIcon').innerHTML = s.playing
        ? '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>'
        : '<path d="M8 5v14l11-7Z"/>';
      $('#radioPlay').setAttribute('aria-label', s.playing ? 'Pause music' : 'Play music');
      $('#radioLabel').textContent = s.playing ? (s.trackName || 'Playing') : 'Kitchen radio';
      $('#radio').classList.toggle('is-playing', s.playing);
      const vol = $('#radioVol'); if (vol) vol.value = Math.round(s.volume * 100);

      $$('[data-mood]').forEach(b =>
        b.setAttribute('aria-pressed', String(s.source === 'built-in' && b.dataset.mood === s.mood)));

      const list = $('#trackList');
      if (list) list.innerHTML = s.playlist.length
        ? s.playlist.map((name, i) =>
            '<button class="track" data-track="' + i + '" aria-current="' + (s.source === 'files' && i === s.trackIndex) + '">' +
              '<span>♪</span><span>' + esc(name) + '</span></button>').join('')
        : '';
    });
  }


  /* ===========================================================================
     9. WIRING & INIT
  ============================================================================*/
  function showPanel(name) {
    $$('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.panel === name)));
    $$('.panel').forEach(p => { p.hidden = p.id !== 'panel-' + name; });
  }

  function wireDelegation() {
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      const fn = el && CLICK_ACTIONS[el.dataset.act];
      if (fn) { e.preventDefault(); fn(el, e); }
    });

    document.addEventListener('change', e => {
      const el = e.target.closest('[data-act]');
      const fn = el && CHANGE_ACTIONS[el.dataset.act];
      if (fn) fn(el, e);
    });

    // Inline list inputs: commit on Enter without waiting for a blur.
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.matches('.inline-name, .inline-qty')) { e.preventDefault(); e.target.blur(); return; }
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const head = e.target.closest('.rcard-head');
      if (!head) return;
      e.preventDefault();
      head.click();
    });
  }

  function wireTabs() {
    const tabs = $$('.tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => showPanel(tab.dataset.panel));
      tab.addEventListener('keydown', e => {
        const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown';
        const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
        if (!fwd && !back) return;
        e.preventDefault();
        const next = tabs[(tabs.indexOf(tab) + (fwd ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        showPanel(next.dataset.panel);
      });
    });
  }

  function wirePlanTab() {
    const grid = $('#planGrid');

    grid.addEventListener('input', e => {
      const el = e.target;
      if (!el.dataset.day) return;
      plan()[el.dataset.day][el.dataset.meal] = el.value;
      el.parentElement.classList.toggle('filled', !!el.value.trim());
      save();
    });
    grid.addEventListener('change', () => { renderPlan(); renderHealth(); save(); });

    $('#clearWeek').addEventListener('click', () => {
      if (!confirm('Clear every meal slot for this week?')) return;
      state.weeks[weekKey(viewWeek)] = blankPlan();
      renderAll();
      toast('The week is clear');
    });

    $('#planToGrocery').addEventListener('click', () => {
      let added = 0, unknown = 0;
      plannedMeals().forEach(p => { p.recipe ? added += addMissingFor(p.recipe, 'extras') : unknown++; });
      renderAll();
      showPanel('grocery');
      toast(added
        ? plural(added, 'item') + ' added to Extras' + (unknown ? ' · ' + unknown + ' dish' + (unknown > 1 ? 'es' : '') + ' not in the book' : '')
        : 'Nothing to add — your kitchen already covers the plan');
    });

    $('#fillSuggested').addEventListener('click', () => {
      if (!state.pantry.length) { showPanel('pantry'); toast('Add a few things to your kitchen first'); return; }

      const candidates = {};
      MEALS.forEach(meal => {
        candidates[meal] = allRecipes().filter(r => r.meal === meal)
          .map(r => Object.assign({}, r, analyse(r)))
          .sort((a, b) => b.pct - a.pct)
          .filter(r => r.pct >= .5);
      });

      const used = new Set(plannedMeals().map(p => norm(p.text)));
      let filled = 0;

      DAYS.forEach(day => MEALS.forEach(meal => {
        if ((plan()[day][meal] || '').trim()) return;
        const pick = candidates[meal].find(r => !used.has(norm(r.name)));
        if (!pick) return;
        plan()[day][meal] = pick.name;
        used.add(norm(pick.name));
        filled++;
      }));

      renderAll();
      toast(filled ? plural(filled, 'empty slot') + ' filled from your kitchen'
                   : 'No new dishes close enough to suggest yet');
    });
  }

  function wireListTabs() {
    $('#groceryForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#gName').value.trim();
      if (!name) return;
      const list = $('#gList').value;
      const label = GROCERY_LISTS.find(l => l.key === list).label;
      toast(addGroceryItem(name, $('#gQty').value, $('#gCat').value || null, list)
        ? name + ' added to ' + label : name + ' is already on the list');
      $('#gName').value = ''; $('#gQty').value = ''; $('#gName').focus();
      renderGrocery(); save();
    });

    $('#pantryForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#pName').value.trim();
      if (!name) return;
      toast(addPantryItem(name, $('#pQty').value, $('#pCat').value || null)
        ? name + ' added to your kitchen' : name + ' is already in your kitchen');
      $('#pName').value = ''; $('#pQty').value = ''; $('#pName').focus();
      renderKitchenDependents();
    });

    $('#untickAll').addEventListener('click', () => {
      const n = state.grocery.filter(g => g.done).length;
      if (!n) { toast('Nothing is ticked'); return; }
      state.grocery.forEach(g => { g.done = false; });
      renderGrocery(); save();
      toast('Basics reset for next week');
    });

    $('#assumeStaples').addEventListener('change', e => {
      state.assumeStaples = e.target.checked;
      renderCook(); renderRecipes(); save();
    });
  }

  function wireFilters() {
    $$('[data-cookfilter]').forEach(btn => btn.addEventListener('click', () => {
      cookFilter = btn.dataset.cookfilter;
      $$('[data-cookfilter]').forEach(o => o.setAttribute('aria-pressed', String(o === btn)));
      renderCook();
    }));

    $('#readyOnly').addEventListener('click', () => {
      readyOnly = !readyOnly;
      $('#readyOnly').setAttribute('aria-pressed', String(readyOnly));
      renderCook();
    });

    $$('[data-rfilter]').forEach(btn => btn.addEventListener('click', () => {
      recipeFilter = btn.dataset.rfilter;
      $$('[data-rfilter]').forEach(o => o.setAttribute('aria-pressed', String(o === btn)));
      renderRecipes();
    }));

    $('#rSearch').addEventListener('input', e => { recipeQuery = e.target.value; renderRecipes(); });
  }

  function wireCustomRecipes() {
    $('#customForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#cName').value.trim();
      const ing = $('#cIng').value.split(',').map(s => s.trim()).filter(Boolean);
      if (!name || !ing.length) return;

      const steps = $('#cSteps').value.split('\n').map(s => s.trim()).filter(Boolean);
      state.custom.push({
        id: uid(), name, meal: $('#cMeal').value, veg: $('#cVeg').checked,
        time: '—', serves: 2, custom: true, tags: [],
        ing: ing.map(n => ({ n, q: '' })),
        steps: steps.length ? steps : ['Cook to taste.']
      });

      e.target.reset();
      $('#cVeg').checked = true;
      renderDishNames(); renderAll();
      toast(name + ' saved to your recipe book');
    });
  }

  function wireMasthead() {
    $('#printBtn').addEventListener('click', () => window.print());
    $('#resetBtn').addEventListener('click', () => {
      if (!confirm('This clears the plan, both lists, your favourites, your own recipes, your edits and the habit grid. Continue?')) return;
      state = blankState();
      openCards.clear();
      editing = null;
      renderDishNames(); renderAll();
      toast('Everything reset');
    });
  }

  function init() {
    load();
    renderChrome();
    renderDishNames();
    wireDelegation();
    wireTabs();
    wirePlanTab();
    wireListTabs();
    wireFilters();
    wireCustomRecipes();
    wireMasthead();
    wireRadio();
    renderAll();
    showPanel('plan');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
