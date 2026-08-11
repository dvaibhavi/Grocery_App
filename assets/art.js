/* =============================================================================
   Kitchen Ledger — PICTURES
   =============================================================================
   Hand-drawn food illustrations, as inline SVG. No image files, no network —
   the app stays a folder you can open from disk or a USB stick.

   Every drawing is on a 120 × 90 canvas and uses the shared food palette
   below, so the whole set looks like one hand made it. The tile behind each
   drawing stays light in dark mode too, the way a photograph would.

   TO ADD A DRAWING
     1. Add a function to SHAPES, keyed by name, returning SVG markup.
     2. Reference it from a recipe's `pic` field in data.js.
     If a recipe has no `pic`, guess() picks one from its ingredients.

   Usage:  KL_ART.picture('dal')            → <svg>…</svg>
           KL_ART.picture(KL_ART.guess(r))  → same, chosen automatically
============================================================================= */

window.KL_ART = (function () {
  'use strict';

  /* The food palette. Fixed, not themed — tomatoes are red in the dark too. */
  const C = {
    ink:    '#2A2622',   // outlines
    cream:  '#FFF3DC',   // rice, dough, bread
    yolk:   '#F6B93B',   // dal, yolk, butter
    tomato: '#E4573D',   // tomato, chilli, curry
    leaf:   '#4CA85C',   // greens
    leafDk: '#3A8A4A',
    plate:  '#FFFFFF',
    bowl:   '#7FB3D9',   // crockery
    bowlDk: '#5C93BC',
    brown:  '#B87543',   // roti, toast, chicken
    brownDk:'#9A5C33',
    pink:   '#F19AB8',
    purple: '#A97BD8',
    milk:   '#FDF7EF',
    steam:  '#FFFFFF'
  };

  const steam = (x, y) =>
    `<path d="M${x} ${y}c-4-6 4-9 0-15" stroke="${C.steam}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`;

  /* A generic bowl, filled with whatever colour the dish calls for. */
  const bowl = fill => `
    <path d="M18 44h84c0 22-19 34-42 34S18 66 18 44Z" fill="${C.bowl}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 45h76c-2 8-6 13-11 16H33c-5-3-9-8-11-16Z" fill="${fill}"/>
    <ellipse cx="60" cy="44" rx="42" ry="8" fill="${fill}" stroke="${C.ink}" stroke-width="3"/>`;

  const SHAPES = {

    /* A bowl of rice, poha or pulao. */
    bowlRice: () => `
      ${steam(50, 28)}${steam(70, 24)}
      ${bowl(C.cream)}
      <circle cx="48" cy="42" r="3" fill="${C.leaf}"/>
      <circle cx="66" cy="45" r="3" fill="${C.tomato}"/>
      <circle cx="58" cy="38" r="2.5" fill="${C.yolk}"/>
      <path d="M18 68c10 8 26 10 42 10s32-2 42-10" stroke="${C.bowlDk}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    /* Dal or kadhi — yellow, with a tempering slick. */
    dal: () => `
      ${steam(52, 26)}${steam(72, 30)}
      ${bowl(C.yolk)}
      <circle cx="52" cy="42" r="2.5" fill="${C.tomato}"/>
      <circle cx="64" cy="46" r="2" fill="${C.ink}" opacity=".55"/>
      <circle cx="72" cy="41" r="2" fill="${C.tomato}"/>
      <path d="M42 40c6-3 14-3 20 0" stroke="${C.brownDk}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`,

    /* A curry, served in a karahi with handles. */
    curry: () => `
      ${steam(56, 24)}
      <path d="M14 46h92c0 20-18 32-46 32S14 66 14 46Z" fill="${C.tomato}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="60" cy="46" rx="46" ry="9" fill="#EF6B52" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="48" cy="44" r="4" fill="${C.cream}"/>
      <circle cx="70" cy="47" r="3.5" fill="${C.cream}"/>
      <circle cx="60" cy="41" r="3" fill="${C.leaf}"/>
      <path d="M8 50c-4 4-2 10 4 11M112 50c4 4 2 10-4 11" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    /* A fried egg on a plate. */
    egg: () => `
      <ellipse cx="60" cy="58" rx="46" ry="22" fill="${C.plate}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M36 54c-6-10 4-20 14-17 6-10 22-8 24 2 10 0 14 10 8 16-4 9-42 10-46-1Z" fill="${C.milk}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="60" cy="52" r="9" fill="${C.yolk}" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="57" cy="49" r="2.5" fill="#FFD98A"/>`,

    /* Toast with a topping. */
    toast: () => `
      <path d="M28 32c0-8 8-14 32-14s32 6 32 14v34c0 6-6 10-32 10s-32-4-32-10V32Z" fill="${C.brown}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M34 34c0-5 8-9 26-9s26 4 26 9v8c0 4-8 7-26 7s-26-3-26-7v-8Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="48" cy="38" r="3" fill="${C.leafDk}"/>
      <circle cx="62" cy="41" r="3" fill="${C.leafDk}"/>
      <circle cx="74" cy="37" r="3" fill="${C.tomato}"/>`,

    /* A pancake or chilla stack. */
    pancake: () => `
      <ellipse cx="60" cy="62" rx="42" ry="14" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="60" cy="52" rx="40" ry="13" fill="#D08D55" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="60" cy="42" rx="38" ry="12" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M40 38c8-4 24-4 34 1" stroke="${C.brownDk}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M60 30c0-6 8-6 8-12" stroke="${C.yolk}" stroke-width="4" fill="none" stroke-linecap="round"/>`,

    /* Rotis / idlis, stacked on a plate. */
    flatbread: () => `
      <ellipse cx="60" cy="66" rx="44" ry="14" fill="${C.plate}" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="60" cy="56" rx="34" ry="12" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="58" cy="44" rx="32" ry="11" fill="#FFE9C4" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="48" cy="42" r="2.5" fill="${C.brownDk}" opacity=".6"/>
      <circle cx="64" cy="46" r="2" fill="${C.brownDk}" opacity=".6"/>
      <circle cx="70" cy="40" r="2.5" fill="${C.brownDk}" opacity=".6"/>`,

    /* A leafy salad. */
    salad: () => `
      ${bowl(C.leaf)}
      <circle cx="44" cy="41" r="7" fill="${C.leafDk}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="62" cy="38" r="8" fill="#63C173" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="78" cy="42" r="6" fill="${C.leafDk}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="54" cy="45" r="5" fill="${C.tomato}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="70" cy="47" r="4" fill="${C.tomato}" stroke="${C.ink}" stroke-width="2"/>`,

    /* Cooked greens — spinach, bhindi, a stir fry. */
    greens: () => `
      ${bowl(C.leafDk)}
      <path d="M40 44c0-8 8-12 14-8 2-8 14-8 16 0 8-2 12 6 8 12" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 42c4-3 10-3 14 0M62 46c4-3 8-3 12-1" stroke="${C.leafDk}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="76" cy="44" r="3" fill="${C.tomato}"/>`,

    /* Noodles or pasta, with chopsticks. */
    noodles: () => `
      ${bowl(C.yolk)}
      <path d="M36 44c6-6 12 4 18-2s12 4 18-2 10 3 14-1" stroke="${C.cream}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M38 50c6-6 12 4 18-2s12 4 18-2" stroke="${C.cream}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="42" r="3" fill="${C.leaf}"/>
      <circle cx="72" cy="45" r="3" fill="${C.tomato}"/>
      <path d="M74 20 96 40M82 16 102 36" stroke="${C.brown}" stroke-width="3.5" stroke-linecap="round"/>`,

    /* A stacked sandwich. */
    sandwich: () => `
      <path d="M20 54 60 30l40 24-40 22-40-22Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 48 60 28l36 20" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 56c12 2 22 6 34 6s22-4 34-6" stroke="${C.leaf}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M28 62c12 2 20 5 32 5s20-3 32-5" stroke="${C.tomato}" stroke-width="4" fill="none" stroke-linecap="round"/>`,

    /* A rolled wrap, cut on the diagonal. */
    wrap: () => `
      <path d="M34 74 62 18c8 2 14 6 18 12L54 78c-8-1-15-2-20-4Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M62 18c8 2 14 6 18 12l-8 4c-4-6-8-10-14-12l4-4Z" fill="#FFE9C4" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="56" cy="40" r="4" fill="${C.leaf}"/>
      <circle cx="50" cy="54" r="4" fill="${C.tomato}"/>
      <circle cx="46" cy="66" r="3.5" fill="${C.yolk}"/>`,

    /* A smoothie in a tall glass. */
    smoothie: () => `
      <path d="M40 22h40l-5 54c-1 5-6 8-15 8s-14-3-15-8L40 22Z" fill="${C.pink}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M42 32h36l-2 16H44l-2-16Z" fill="#F7B9CE"/>
      <rect x="36" y="16" width="48" height="8" rx="4" fill="${C.plate}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M72 16 84 4" stroke="${C.purple}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="54" cy="42" r="3" fill="${C.plate}" opacity=".7"/>`,

    /* Fruit — apple and banana. */
    fruit: () => `
      <path d="M44 40c-10 0-16 8-14 18 2 12 10 20 18 20 4 0 6-2 10-2s6 2 10 2c8 0 16-8 18-20 2-10-4-18-14-18-6 0-8 3-14 3s-8-3-14-3Z" fill="${C.tomato}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M60 38c0-8 4-12 10-14" stroke="${C.brownDk}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 30c6-8 16-8 20-4-2 8-12 10-20 4Z" fill="${C.leaf}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M16 46c14-6 26 0 30 12-12 8-26 2-30-12Z" fill="${C.yolk}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`,

    /* A little bowl of nibbles — makhana, chana, bhel. */
    snackBowl: () => `
      <path d="M26 48h68c0 18-15 28-34 28S26 66 26 48Z" fill="${C.bowl}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="60" cy="48" rx="34" ry="7" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="46" cy="40" r="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="60" cy="36" r="7" fill="#FFE9C4" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="74" cy="41" r="6" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>
      <circle cx="53" cy="45" r="4" fill="${C.yolk}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="68" cy="46" r="4" fill="${C.yolk}" stroke="${C.ink}" stroke-width="2"/>`,

    /* A dip with vegetable sticks. */
    dip: () => `
      <path d="M30 50h48c0 16-12 24-24 24S30 66 30 50Z" fill="${C.cream}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="54" cy="50" rx="24" ry="6" fill="#FFE9C4" stroke="${C.ink}" stroke-width="3"/>
      <path d="M82 66 96 22M90 68l12-40" stroke="${C.tomato}" stroke-width="7" stroke-linecap="round"/>
      <path d="M74 68 82 26" stroke="${C.leaf}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="50" cy="48" r="2.5" fill="${C.leafDk}"/>`,

    /* A divided grain bowl. */
    buddhaBowl: () => `
      ${bowl(C.milk)}
      <path d="M22 44h38v18c-16 0-30-7-38-18Z" fill="${C.yolk}"/>
      <path d="M60 44h38c-8 11-22 18-38 18V44Z" fill="${C.leaf}"/>
      <ellipse cx="60" cy="44" rx="42" ry="8" fill="none" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="44" cy="52" r="4" fill="${C.tomato}" stroke="${C.ink}" stroke-width="2"/>
      <circle cx="78" cy="52" r="4" fill="${C.purple}" stroke="${C.ink}" stroke-width="2"/>`,

    /* Paneer or tofu cubes on a skewer. */
    paneer: () => `
      <path d="M18 66 102 30" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
      <rect x="30" y="46" width="20" height="20" rx="3" transform="rotate(-23 40 56)" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="52" y="38" width="18" height="18" rx="3" transform="rotate(-23 61 47)" fill="${C.leaf}" stroke="${C.ink}" stroke-width="3"/>
      <rect x="72" y="30" width="20" height="20" rx="3" transform="rotate(-23 82 40)" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M34 58c4-3 8-4 12-3M76 42c4-3 8-4 12-3" stroke="${C.brownDk}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>`,

    /* A whole fish with a lemon wedge. */
    fish: () => `
      <path d="M20 50c14-18 42-22 60-8 6-8 14-12 22-12-4 8-4 14 0 20-4 6-4 12 0 20-8 0-16-4-22-12-18 14-46 10-60-8Z" fill="${C.pink}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="36" cy="46" r="3.5" fill="${C.ink}"/>
      <path d="M52 40c6 6 6 14 0 20" stroke="${C.ink}" stroke-width="2.5" fill="none" opacity=".5"/>
      <path d="M96 62a10 10 0 0 1 10 10H96V62Z" fill="${C.yolk}" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`,

    /* A drumstick. */
    chicken: () => `
      <path d="M46 62c-12-12-6-32 10-38s32 2 34 18c2 12-6 22-16 24l-10 12c-4 5-12 5-16 1s-4-11 0-15l-2-2Z" fill="${C.brown}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M34 68c-5-4-12-3-15 2-3 6 1 12 7 12 1 6 8 9 13 5" fill="${C.milk}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M58 34c8-4 18-2 22 6" stroke="${C.brownDk}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    /* Soup, with a spoon. */
    soup: () => `
      ${steam(50, 26)}${steam(68, 22)}
      <ellipse cx="60" cy="56" rx="46" ry="20" fill="${C.plate}" stroke="${C.ink}" stroke-width="3"/>
      <ellipse cx="60" cy="53" rx="34" ry="14" fill="${C.tomato}" stroke="${C.ink}" stroke-width="3"/>
      <circle cx="52" cy="50" r="3" fill="${C.yolk}"/>
      <circle cx="66" cy="55" r="3" fill="${C.leaf}"/>
      <path d="M88 40c8 0 10 8 4 12l-14 10" stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,

    /* A cup of chai or coffee. */
    tea: () => `
      ${steam(52, 28)}${steam(66, 24)}
      <path d="M30 40h50v22c0 8-8 14-25 14s-25-6-25-14V40Z" fill="${C.plate}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="55" cy="40" rx="25" ry="7" fill="${C.brown}" stroke="${C.ink}" stroke-width="3"/>
      <path d="M80 46h8a10 10 0 0 1 0 20h-8" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="55" cy="80" rx="36" ry="6" fill="${C.plate}" stroke="${C.ink}" stroke-width="3"/>`
  };

  /* ---------------------------------------------------------------------------
     SCENES
     Wide banner illustrations, 320 × 90, one per tab. Drawn rather than
     photographed so the app stays a single folder with no downloads.
  ----------------------------------------------------------------------------*/
  const SCENES = {

    /* Ocean — horizon, sun, layered waves. */
    ocean: () => `
      <defs>
        <linearGradient id="klSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#8FD4F2"/><stop offset="1" stop-color="#D9F2FB"/>
        </linearGradient>
        <linearGradient id="klSea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2E86C8"/><stop offset="1" stop-color="#1B5E96"/>
        </linearGradient>
      </defs>
      <rect width="320" height="90" fill="url(#klSky)"/>
      <circle cx="256" cy="30" r="15" fill="#FFD98A"/>
      <path d="M0 46h320v44H0z" fill="url(#klSea)"/>
      <path d="M0 46c26 0 26 6 52 6s26-6 52-6 26 6 52 6 26-6 52-6 26 6 52 6 26-6 60-6v8H0Z" fill="#3E9AD6" opacity=".85"/>
      <path d="M0 62c22 0 22 5 44 5s22-5 44-5 22 5 44 5 22-5 44-5 22 5 44 5 22-5 50-5v6H0Z" fill="#57ACE0" opacity=".5"/>
      <path d="M0 76c22 0 22 4 44 4s22-4 44-4 22 4 44 4 22-4 44-4 22 4 44 4 22-4 50-4v14H0Z" fill="#8FD0EE" opacity=".45"/>
      <path d="M246 43c8 0 12-4 20-4M262 37c6 0 8-3 14-3" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity=".7" fill="none"/>
      <ellipse cx="60" cy="24" rx="22" ry="7" fill="#FFF" opacity=".65"/>
      <ellipse cx="86" cy="20" rx="14" ry="5" fill="#FFF" opacity=".55"/>`,

    /* Plants — a windowsill herb garden. */
    plants: () => `
      <defs>
        <linearGradient id="klWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#EAF6E9"/><stop offset="1" stop-color="#CFE9D3"/>
        </linearGradient>
      </defs>
      <rect width="320" height="90" fill="url(#klWall)"/>
      <rect y="74" width="320" height="16" fill="#C08A5A"/>
      <rect y="74" width="320" height="4" fill="#D8A473"/>

      <path d="M52 74c-16-4-26-16-24-30 12-2 24 6 28 18" fill="#4CA85C"/>
      <path d="M52 74c16-6 24-20 20-34-12 0-24 10-26 22" fill="#67C078"/>
      <path d="M52 74V40" stroke="#2F7A3C" stroke-width="3" stroke-linecap="round"/>
      <path d="M38 74h30l-4 14H42l-4-14Z" fill="#E0714A"/>

      <path d="M140 74c-14-6-20-20-14-32 10 2 18 12 18 22" fill="#5BB46A"/>
      <path d="M140 74c14-8 18-24 10-34-10 4-16 16-14 26" fill="#7FCB8C"/>
      <path d="M140 74V44" stroke="#2F7A3C" stroke-width="3" stroke-linecap="round"/>
      <path d="M126 74h28l-3 14h-22l-3-14Z" fill="#8FB6D8"/>

      <circle cx="236" cy="46" r="9" fill="#67C078"/><circle cx="250" cy="40" r="8" fill="#4CA85C"/>
      <circle cx="248" cy="54" r="9" fill="#7FCB8C"/><circle cx="262" cy="50" r="7" fill="#4CA85C"/>
      <path d="M248 74V52" stroke="#2F7A3C" stroke-width="3" stroke-linecap="round"/>
      <path d="M232 74h32l-4 14h-24l-4-14Z" fill="#E8B44C"/>

      <path d="M300 74c-10-4-14-14-10-24 8 2 14 10 14 18" fill="#5BB46A"/>
      <path d="M300 74V54" stroke="#2F7A3C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M290 74h20l-3 14h-14l-3-14Z" fill="#B58AD8"/>

      <circle cx="196" cy="26" r="10" fill="#FFD98A" opacity=".8"/>`,

    /* Market — the grocery run. */
    market: () => `
      <rect width="320" height="90" fill="#FFF3D9"/>
      <path d="M0 66h320v24H0z" fill="#F2DCB0"/>
      <path d="M20 30h60l30 40H20z" fill="#E0714A"/><path d="M20 30h60l4 40H20z" fill="#EC8A63"/>
      <path d="M120 38h60l26 32h-86z" fill="#5BB46A"/><path d="M120 38h60l4 32h-64z" fill="#7FCB8C"/>
      <path d="M216 44h56l22 26h-78z" fill="#5B93D8"/><path d="M216 44h56l4 26h-60z" fill="#7FAEE8"/>
      <circle cx="44" cy="20" r="9" fill="#E8B44C"/><circle cx="62" cy="16" r="7" fill="#F2C76B"/>
      <circle cx="146" cy="26" r="8" fill="#D8556F"/><circle cx="162" cy="22" r="6" fill="#E87F93"/>
      <circle cx="242" cy="32" r="8" fill="#B58AD8"/><circle cx="258" cy="28" r="6" fill="#C9A6E4"/>`,

    /* Kitchen — shelves and jars. */
    shelf: () => `
      <rect width="320" height="90" fill="#F0EAF8"/>
      <rect y="42" width="320" height="6" fill="#C08A5A"/><rect y="84" width="320" height="6" fill="#C08A5A"/>
      <rect x="24" y="14" width="26" height="28" rx="4" fill="#7FCB8C" stroke="#2F7A3C" stroke-width="2"/>
      <rect x="60" y="8" width="24" height="34" rx="4" fill="#F2C76B" stroke="#B58024" stroke-width="2"/>
      <rect x="94" y="18" width="28" height="24" rx="4" fill="#EC8A63" stroke="#B4522C" stroke-width="2"/>
      <rect x="132" y="10" width="22" height="32" rx="4" fill="#7FAEE8" stroke="#3A6DAF" stroke-width="2"/>
      <rect x="164" y="16" width="30" height="26" rx="4" fill="#C9A6E4" stroke="#7B45D8" stroke-width="2"/>
      <rect x="204" y="8" width="24" height="34" rx="4" fill="#F2A9C4" stroke="#C4406E" stroke-width="2"/>
      <rect x="238" y="18" width="26" height="24" rx="4" fill="#8FD4CF" stroke="#2C8B84" stroke-width="2"/>
      <rect x="274" y="12" width="24" height="30" rx="4" fill="#F2C76B" stroke="#B58024" stroke-width="2"/>
      <rect x="30" y="56" width="30" height="28" rx="4" fill="#EC8A63" stroke="#B4522C" stroke-width="2"/>
      <rect x="72" y="52" width="24" height="32" rx="4" fill="#7FCB8C" stroke="#2F7A3C" stroke-width="2"/>
      <rect x="108" y="60" width="28" height="24" rx="4" fill="#7FAEE8" stroke="#3A6DAF" stroke-width="2"/>
      <rect x="150" y="54" width="26" height="30" rx="4" fill="#F2A9C4" stroke="#C4406E" stroke-width="2"/>
      <rect x="190" y="58" width="30" height="26" rx="4" fill="#C9A6E4" stroke="#7B45D8" stroke-width="2"/>
      <rect x="234" y="52" width="24" height="32" rx="4" fill="#8FD4CF" stroke="#2C8B84" stroke-width="2"/>
      <rect x="272" y="60" width="28" height="24" rx="4" fill="#F2C76B" stroke="#B58024" stroke-width="2"/>`,

    /* Stove — something on the hob. */
    stove: () => `
      <rect width="320" height="90" fill="#FFE8F0"/>
      <path d="M0 72h320v18H0z" fill="#F2C9D8"/>
      <path d="M104 34h112c0 26-24 40-56 40s-56-14-56-40Z" fill="#D8556F" stroke="#9E2B45" stroke-width="3"/>
      <ellipse cx="160" cy="34" rx="56" ry="10" fill="#E87F93" stroke="#9E2B45" stroke-width="3"/>
      <path d="M96 40c-8 2-10 12-2 16M224 40c8 2 10 12 2 16" stroke="#9E2B45" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M150 22c-6-8 6-12 0-20M172 20c-6-8 6-12 0-18M132 24c-5-6 5-10 0-16" stroke="#FFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
      <circle cx="42" cy="58" r="16" fill="#F2C76B"/><circle cx="42" cy="58" r="8" fill="#E8A93C"/>
      <circle cx="280" cy="58" r="16" fill="#7FCB8C"/><circle cx="280" cy="58" r="8" fill="#4CA85C"/>`,

    /* Recipe book — open pages. */
    book: () => `
      <rect width="320" height="90" fill="#F1ECFF"/>
      <path d="M160 22c-24-10-52-12-72-8v58c20-4 48-2 72 8 24-10 52-12 72-8V14c-20-4-48-2-72 8Z" fill="#FFF" stroke="#7B45D8" stroke-width="3" stroke-linejoin="round"/>
      <path d="M160 22v58" stroke="#7B45D8" stroke-width="3"/>
      <path d="M104 34h40M104 44h36M104 54h40M180 34h40M180 44h36M180 54h40" stroke="#C9A6E4" stroke-width="3" stroke-linecap="round"/>
      <circle cx="52" cy="30" r="10" fill="#F2C76B"/><circle cx="272" cy="62" r="12" fill="#7FCB8C"/>
      <circle cx="286" cy="26" r="8" fill="#F2A9C4"/><circle cx="38" cy="66" r="8" fill="#7FAEE8"/>`
  };

  /** A wide banner illustration by name. */
  function scene(name) {
    const draw = SCENES[name] || SCENES.ocean;
    return '<svg class="scene-svg" viewBox="0 0 320 90" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true">' + draw() + '</svg>';
  }

  /* ---------------------------------------------------------------------------
     Choosing a picture when a recipe doesn't name one.
     First ingredient keyword to match wins, so the list is ordered from most
     to least distinctive.
  ----------------------------------------------------------------------------*/
  const GUESSES = [
    ['fish',       ['salmon','fish','tuna','prawns']],
    ['chicken',    ['chicken','mutton']],
    ['egg',        ['eggs']],
    ['paneer',     ['paneer','tofu']],
    ['noodles',    ['noodles','pasta']],
    ['sandwich',   ['bread']],
    ['smoothie',   ['milk','peanut butter']],
    ['dal',        ['toor dal','moong dal','red lentils','gram flour']],
    ['salad',      ['lettuce','cucumber','sprouts']],
    ['greens',     ['spinach','cabbage','okra','broccoli','capsicum']],
    ['fruit',      ['banana','apple']],
    ['flatbread',  ['wheat flour','chapati','idli batter']],
    ['bowlRice',   ['rice','poha','semolina','quinoa']],
    ['curry',      ['chickpeas','kidney beans','soya chunks','eggplant']],
    ['snackBowl',  ['makhana','puffed rice','peanuts']]
  ];

  function guess(recipe) {
    if (recipe.pic && SHAPES[recipe.pic]) return recipe.pic;
    const names = (recipe.ing || []).map(i => String(i.n).toLowerCase());
    for (const [pic, keys] of GUESSES) {
      if (keys.some(k => names.some(n => n.includes(k)))) return pic;
    }
    return recipe.meal === 'snacks' ? 'snackBowl' : 'bowlRice';
  }

  /** Return one drawing as an <svg> string. Unknown names fall back safely. */
  function picture(name) {
    const draw = SHAPES[name] || SHAPES.bowlRice;
    return '<svg class="pic-svg" viewBox="0 0 120 90" role="presentation" aria-hidden="true">' + draw() + '</svg>';
  }

  return { picture, guess, scene, names: () => Object.keys(SHAPES), scenes: () => Object.keys(SCENES), palette: C };
})();
