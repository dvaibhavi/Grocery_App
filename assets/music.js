/* =============================================================================
   Kitchen Ledger — KITCHEN RADIO
   =============================================================================
   Music while you cook, with nothing to download.

   Two sources:
     • Built-in moods, generated live with the Web Audio API — soft chord pads
       with a slow arpeggio over them. No audio files, so they work offline and
       never end.
     • Your own tracks, picked from disk. They stay on your machine; the app
       reads them through an object URL and nothing is uploaded anywhere.
       Browsers can't remember file handles between visits, so re-pick them
       after a reload.

   Audio can only start from a real click — browsers block it otherwise — so
   everything here hangs off the play button.

   TO ADD A MOOD: add an entry to MOODS. `scale` is semitone offsets from the
   root, `chords` are root offsets, `bpm` sets the arpeggio speed.
============================================================================= */

window.KL_MUSIC = (function () {
  'use strict';

  const MOODS = [
    { id:'morning', name:'Morning Prep', hue:'yellow', note:'Bright and awake — for chopping at 7am.',
      root:293.66, scale:[0,2,4,7,9], chords:[0,5,7,5], bpm:96,  wave:'triangle' },
    { id:'simmer',  name:'Simmer',       hue:'green',  note:'Slow and warm, for something on a low flame.',
      root:220.00, scale:[0,3,5,7,10], chords:[0,-2,3,5], bpm:64, wave:'sine' },
    { id:'dinner',  name:'Dinner Party',  hue:'pink',   note:'A little livelier, for when people are over.',
      root:261.63, scale:[0,2,5,7,9], chords:[0,4,7,2], bpm:120, wave:'triangle' }
  ];

  /* --- audio graph, built once on first play ------------------------------ */
  let ctx = null, master = null, timer = null;
  let state = { playing:false, mood:MOODS[0].id, volume:.5, source:'built-in', trackName:'' };
  let step = 0;
  const listeners = [];

  const emit = () => listeners.forEach(fn => fn(status()));
  const onChange = fn => listeners.push(fn);

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = state.volume * .5;         // headroom: pads stack up
    master.connect(ctx.destination);
    return ctx;
  }

  /** One plucked note with a soft attack and a long tail. */
  function pluck(freq, when, length, gain, wave) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const tone = ctx.createBiquadFilter();

    tone.type = 'lowpass';
    tone.frequency.value = 1800;

    osc.type = wave;
    osc.frequency.value = freq;

    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(gain, when + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, when + length);

    osc.connect(tone); tone.connect(env); env.connect(master);
    osc.start(when);
    osc.stop(when + length + 0.05);
  }

  /** Schedules a bar at a time: a held chord plus four arpeggio notes. */
  function tick() {
    const mood = MOODS.find(m => m.id === state.mood) || MOODS[0];
    const beat = 60 / mood.bpm;
    const now = ctx.currentTime + 0.05;
    const chord = mood.chords[Math.floor(step / 4) % mood.chords.length];
    const semi = n => mood.root * Math.pow(2, n / 12);

    // The pad, once per bar.
    if (step % 4 === 0) {
      [0, 4, 7].forEach((interval, i) =>
        pluck(semi(chord + interval) / 2, now, beat * 4.2, 0.10 - i * 0.02, 'sine'));
    }

    // The arpeggio, every beat, wandering up and down the scale.
    const degree = mood.scale[(step * 3 + Math.floor(step / 5)) % mood.scale.length];
    pluck(semi(chord + degree + 12), now, beat * 1.6, 0.13, mood.wave);
    if (step % 2 === 1) pluck(semi(chord + degree + 19), now + beat / 2, beat, 0.07, mood.wave);

    step++;
    timer = setTimeout(tick, beat * 1000);
  }

  /* --- your own files ----------------------------------------------------- */
  const audio = new Audio();
  audio.preload = 'metadata';
  let playlist = [];        // [{ name, url }]
  let trackIndex = 0;

  audio.addEventListener('ended', () => { if (playlist.length) next(); });
  audio.addEventListener('error', () => {
    if (state.source !== 'files') return;
    stop();
    emit();
  });

  function loadFiles(fileList) {
    const picked = Array.prototype.slice.call(fileList || [])
      .filter(f => f.type.startsWith('audio/'));
    if (!picked.length) return 0;

    playlist.forEach(t => URL.revokeObjectURL(t.url));      // don't leak the old set
    playlist = picked.map(f => ({ name: f.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(f) }));
    trackIndex = 0;
    state.source = 'files';
    emit();
    return playlist.length;
  }

  function playTrack(i) {
    if (!playlist.length) return;
    trackIndex = (i + playlist.length) % playlist.length;
    audio.src = playlist[trackIndex].url;
    audio.volume = state.volume;
    state.trackName = playlist[trackIndex].name;
    audio.play().then(() => { state.playing = true; emit(); }).catch(() => { state.playing = false; emit(); });
  }

  const next = () => playTrack(trackIndex + 1);
  const prev = () => playTrack(trackIndex - 1);

  /* --- transport ---------------------------------------------------------- */
  function play() {
    if (state.source === 'files' && playlist.length) { playTrack(trackIndex); return; }

    if (!ensureContext()) return;                  // no Web Audio in this browser
    if (ctx.state === 'suspended') ctx.resume();
    state.source = 'built-in';
    state.trackName = (MOODS.find(m => m.id === state.mood) || MOODS[0]).name;
    state.playing = true;
    step = 0;
    clearTimeout(timer);
    tick();
    emit();
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    audio.pause();
    state.playing = false;
    emit();
  }

  const toggle = () => (state.playing ? stop() : play());

  function setMood(id) {
    state.mood = id;
    state.source = 'built-in';
    if (state.playing) { stop(); play(); } else emit();
  }

  function setVolume(v) {
    state.volume = Math.max(0, Math.min(1, v));
    if (master) master.gain.value = state.volume * .5;
    audio.volume = state.volume;
    emit();
  }

  function useBuiltIn() {
    const wasPlaying = state.playing;
    stop();
    state.source = 'built-in';
    if (wasPlaying) play(); else emit();
  }

  function status() {
    return {
      playing: state.playing,
      mood: state.mood,
      volume: state.volume,
      source: state.source,
      trackName: state.trackName,
      playlist: playlist.map(t => t.name),
      trackIndex
    };
  }

  return { MOODS, play, stop, toggle, setMood, setVolume, loadFiles, playTrack, next, prev, useBuiltIn, status, onChange };
})();
