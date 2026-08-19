/*
 * 1-bit style sound. The SM5A drives a piezo directly, so everything here is a
 * bare square wave with a hard envelope — no filters, no detune.
 */
(function (global) {
  'use strict';

  var ctx = null, master = null, muted = false;

  function ensure() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    return ctx;
  }

  function resume() {
    var c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  // One square-wave blip.
  function blip(freq, dur, at, level) {
    var c = ensure();
    if (!c || muted) return;
    var t0 = c.currentTime + (at || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(level == null ? 1 : level, t0 + 0.004);
    g.gain.setValueAtTime(level == null ? 1 : level, t0 + dur - 0.008);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.01);
  }

  function sweep(from, to, dur, at) {
    var c = ensure();
    if (!c || muted) return;
    var t0 = c.currentTime + (at || 0);
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.linearRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.9, t0);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.01);
  }

  var SFX = {
    tick: function () { blip(1400, 0.018, 0, 0.35); },
    move: function () { blip(900, 0.022, 0, 0.5); },
    open: function () { blip(1050, 0.03, 0); },
    catch_: function () { blip(1568, 0.045, 0); blip(2093, 0.055, 0.05); },
    snag: function () { blip(700, 0.04, 0); blip(560, 0.06, 0.05); },
    splash: function () { sweep(900, 220, 0.22, 0); },
    chomp: function () { blip(180, 0.09, 0); blip(120, 0.12, 0.1); },
    missDone: function () { blip(300, 0.14, 0); },
    bonus: function () {
      [1047, 1319, 1568, 2093].forEach(function (f, i) { blip(f, 0.09, i * 0.09); });
    },
    over: function () {
      [523, 494, 440, 392, 330].forEach(function (f, i) { blip(f, 0.13, i * 0.14); });
    },
    button: function () { blip(2200, 0.014, 0, 0.4); },
    alarm: function () {
      for (var i = 0; i < 4; i++) { blip(2093, 0.06, i * 0.12); }
    }
  };

  global.PR21_AUDIO = {
    sfx: SFX,
    resume: resume,
    isMuted: function () { return muted; },
    setMuted: function (v) {
      muted = !!v;
      try { localStorage.setItem('pr21.muted', muted ? '1' : '0'); } catch (e) {}
    },
    load: function () {
      try { muted = localStorage.getItem('pr21.muted') === '1'; } catch (e) {}
      return muted;
    }
  };
})(window);
