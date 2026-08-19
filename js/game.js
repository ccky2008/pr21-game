/*
 * PR-21 "Parachute" — game logic.
 *
 * Modelled the way the original works: one global LCD tick moves every
 * parachutist forward exactly one segment position. There is no sub-pixel
 * motion and no per-actor timer, so the catch window is always precisely one
 * tick wide, which is what makes the timing feel like the handheld.
 */
(function (global) {
  'use strict';

  var A = global.PR21_ART;
  var AUD = global.PR21_AUDIO;
  var S = AUD.sfx;

  var seg = null;            // segment id -> element
  var litState = Object.create(null);

  var mode = 'clock';        // clock | clockSet | alarm | game
  var g = null;              // active game state
  var clock = { h: 12, m: 0, s: 0, base: 0 };
  var alarm = { h: 12, m: 0, on: false, ringing: 0 };
  var best = 0;

  /* ------------------------------------------------------------- rendering */

  function light(ids) {
    for (var id in seg) {
      var want = ids[id] === true;
      if (litState[id] !== want) {
        seg[id].classList.toggle('on', want);
        litState[id] = want;
      }
    }
  }

  // Writes one character into a digit cell. Cell 0 physically only has the two
  // segments that make a "1", exactly like the real panel.
  function putDigit(ids, cell, ch) {
    var on = A.DIGIT_MAP[ch] || '';
    for (var i = 0; i < on.length; i++) {
      var id = 'd' + cell + on[i];
      if (seg[id]) ids[id] = true;
    }
  }

  function showScore(ids, n) {
    var s = String(Math.min(n, 999));
    var cells = [1, 2, 3];
    for (var i = 0; i < 3; i++) {
      var ch = i >= 3 - s.length ? s[i - (3 - s.length)] : ' ';
      putDigit(ids, cells[i], ch);
    }
  }

  function showTime(ids, h, m, colonOn) {
    var hh = h % 12 === 0 ? 12 : h % 12;
    if (hh >= 10) { putDigit(ids, 0, '1'); putDigit(ids, 1, String(hh - 10)); }
    else { putDigit(ids, 1, String(hh)); }
    putDigit(ids, 2, String(Math.floor(m / 10)));
    putDigit(ids, 3, String(m % 10));
    if (colonOn) { ids.colon0 = true; ids.colon1 = true; }
    if (h < 12) ids.am = true;
  }

  function helicopter(ids) {
    ids.heli = true;
    ids.rotor0 = ids.rotor1 = ids.rotor2 = ids.rotor3 = true;
  }

  function drawActor(ids, a) {
    var key = a.tree ? 'T' : ('L' + a.lane + 'S');
    if (a.tree && (a.step === 1 || a.step === 2)) {
      ids['T' + a.step + 'c'] = true;
      ids['T' + a.step + 'm'] = true;
      return;
    }
    var base = 'L' + a.lane + 'S' + a.step;
    if (seg[base + 'c']) ids[base + 'c'] = true;
    if (seg[base + 'm']) ids[base + 'm'] = true;
  }

  // Splash -> swim -> fin closing -> jaws. Six frames, then the miss registers.
  function drawMiss(ids, miss) {
    var c = miss.col;
    switch (miss.frame) {
      case 0:
        ids['splash' + c] = true;
        ids['drop' + c + '_0'] = ids['drop' + c + '_1'] = ids['drop' + c + '_2'] = true;
        break;
      case 1:
        ids['splash' + c] = true;
        ids['finH' + (c >= 1 ? 1 : 0)] = true;
        break;
      case 2: ids.swim0 = true; ids.finL0 = true; break;
      case 3: ids.swim1 = true; ids.finL1 = true; break;
      case 4: ids.victim = true; ids.shark = true; break;
      default: ids.shark = true; break;
    }
  }

  function render(now) {
    var ids = Object.create(null);

    if (mode === 'game') {
      helicopter(ids);
      ids.missLabel = true;
      ids[g.variant === 'A' ? 'gameA' : 'gameB'] = true;
      showScore(ids, g.score);

      var shownMisses = g.over ? 3 : g.misses;
      for (var i = 0; i < shownMisses; i++) ids['miss' + i] = true;

      ids['boat' + g.boat] = true;
      for (var j = 0; j < g.actors.length; j++) drawActor(ids, g.actors[j]);
      if (g.miss) drawMiss(ids, g.miss);

      // Game over flashes the whole cast off and on, like the real alarm blink.
      if (g.over && Math.floor(now / 380) % 2 === 0) {
        ids.miss0 = ids.miss1 = ids.miss2 = false;
      }
    } else {
      var showColon, h = clock.h, m = clock.m;
      if (mode === 'alarm') {
        h = alarm.h; m = alarm.m;
        showColon = Math.floor(now / 250) % 2 === 0;
      } else if (mode === 'clockSet') {
        showColon = Math.floor(now / 250) % 2 === 0;
      } else {
        showColon = clock.s % 2 === 0;
      }
      showTime(ids, h, m, showColon);

      // Idle scene, matching the clock-mode layout on the real unit.
      helicopter(ids);
      ids.boat1 = true;
      ids.L1S2c = true;
      ids.L1S2m = true;

      if (alarm.ringing > 0) {
        var phase = Math.floor(now / 160) % 2;
        ids.monkey = true;
        if (phase) { ids.monkeyArm = true; ids.bellLo = true; ids.note = true; }
        else { ids.bellHi = true; }
      }
    }

    light(ids);
    global.PR21_UI && global.PR21_UI.sync(status());
  }

  function status() {
    return {
      mode: mode,
      variant: g ? g.variant : null,
      score: g ? g.score : 0,
      misses: g ? g.misses : 0,
      over: !!(g && g.over),
      best: best,
      boat: g ? g.boat : null,
      // Exposed so the descent can be inspected from the console (and tested).
      actors: g ? g.actors.map(function (a) {
        return { lane: a.lane, step: a.step, tree: a.tree, hold: a.hold,
                 last: pathFor(a).length - 1 };
      }) : [],
      alarmOn: alarm.on,
      ringing: alarm.ringing > 0,
      clock: clock,
      alarm: alarm
    };
  }

  /* --------------------------------------------------------- game dynamics */

  function level() { return Math.min(Math.floor(g.score / 100), 7); }

  function stepMs() {
    return g.variant === 'A'
      ? Math.max(290, 560 - level() * 40)
      : Math.max(240, 470 - level() * 34);
  }

  function maxActors() {
    return g.variant === 'A'
      ? Math.min(2 + level(), 6)
      : Math.min(3 + level(), 8);
  }

  function spawnGap() {
    var base = g.variant === 'A' ? 4 : 3;
    return Math.max(1, base - Math.floor((level() + 1) / 2));
  }

  function pathFor(a) { return a.tree ? A.LANE2_TREE : A.LANES[a.lane]; }

  function pickLane() {
    var free = [];
    for (var l = 0; l < 3; l++) {
      var busy = false;
      for (var i = 0; i < g.actors.length; i++) {
        if (g.actors[i].lane === l && g.actors[i].step <= 1) { busy = true; break; }
      }
      if (!busy) free.push(l);
    }
    return free.length ? free[Math.floor(Math.random() * free.length)] : -1;
  }

  function caught() {
    g.score = Math.min(999, g.score + 1);
    S.catch_();
    if (g.score >= g.nextBonus && g.nextBonus <= 500) {
      // 200 and 500 points wipe the miss count — the original's only mercy.
      g.misses = 0;
      g.nextBonus = g.nextBonus === 200 ? 500 : 1000;
      S.bonus();
    }
    if (g.score > best) {
      best = g.score;
      try { localStorage.setItem('pr21.best', String(best)); } catch (e) {}
    }
  }

  function startMiss(lane) {
    g.miss = { col: lane, frame: 0, next: 0 };
    S.splash();
  }

  function tick(now) {
    g.tick++;

    for (var i = g.actors.length - 1; i >= 0; i--) {
      var a = g.actors[i];
      if (a.hold > 0) { a.hold--; continue; }
      a.step++;
      var path = pathFor(a);
      if (a.step >= path.length) {
        g.actors.splice(i, 1);
        if (g.boat === a.lane) {
          caught();
        } else {
          startMiss(a.lane);
          return;                       // everything freezes for the shark
        }
      } else if (a.tree && a.step === 1) {
        a.hold = 2 + Math.floor(Math.random() * 3);
        S.snag();
      }
    }

    if (g.spawnTimer > 0) {
      g.spawnTimer--;
    } else if (g.actors.length < maxActors()) {
      var lane = pickLane();
      if (lane >= 0) {
        g.actors.push({
          lane: lane,
          step: 0,
          hold: 0,
          tree: g.variant === 'B' && lane === 2 && Math.random() < 0.3
        });
        g.spawnTimer = spawnGap();
        S.open();
      }
    }
  }

  function advanceMiss(now) {
    if (now < g.miss.next) return;
    g.miss.next = now + 240;
    g.miss.frame++;
    if (g.miss.frame === 4) S.chomp();
    if (g.miss.frame > 5) {
      g.miss = null;
      g.misses++;
      S.missDone();
      if (g.misses >= 3) {
        g.over = true;
        S.over();
      }
    }
  }

  /* ------------------------------------------------------------- main loop */

  var acc = 0, last = 0;

  function loop(now) {
    if (!last) last = now;
    var dt = Math.min(now - last, 250);
    last = now;

    // Wall clock advances in every mode, exactly like the real unit.
    clock.base += dt;
    while (clock.base >= 1000) {
      clock.base -= 1000;
      clock.s++;
      if (clock.s >= 60) {
        clock.s = 0;
        clock.m++;
        if (clock.m >= 60) { clock.m = 0; clock.h = (clock.h + 1) % 24; }
        if (alarm.on && clock.h === alarm.h && clock.m === alarm.m) {
          alarm.ringing = 20;
          if (mode === 'game') mode = 'clock';
        }
      }
      if (alarm.ringing > 0) {
        alarm.ringing--;
        S.alarm();
      }
    }

    if (mode === 'game' && !g.over) {
      if (g.miss) {
        advanceMiss(now);
      } else {
        acc += dt;
        var ms = stepMs();
        while (acc >= ms) { acc -= ms; if (!g.miss) tick(now); }
      }
    }

    render(now);
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------- inputs */

  function newGame(variant) {
    g = {
      variant: variant, score: 0, misses: 0, boat: 1, actors: [],
      over: false, miss: null, spawnTimer: 0, tick: 0, nextBonus: 200
    };
    mode = 'game';
    acc = 0;
    alarm.ringing = 0;
  }

  function press(btn) {
    AUD.resume();
    if (alarm.ringing > 0 && btn !== 'acl') { alarm.ringing = 0; return; }
    S.button();

    switch (btn) {
      case 'gameA': newGame('A'); break;
      case 'gameB': newGame('B'); break;
      case 'time':
        if (mode === 'game' || mode === 'alarm') mode = 'clock';
        else if (mode === 'clock') mode = 'clockSet';
        else mode = 'clock';
        break;
      case 'alarm':
        if (mode === 'alarm') { alarm.on = !alarm.on; mode = 'clock'; }
        else mode = 'alarm';
        break;
      case 'acl':
        clock = { h: 12, m: 0, s: 0, base: 0 };
        alarm = { h: 12, m: 0, on: false, ringing: 0 };
        g = null;
        mode = 'clock';
        break;
      case 'left':
        if (mode === 'game' && !g.over) {
          if (g.boat > 0) { g.boat--; S.move(); }
        } else if (mode === 'clockSet') {
          clock.h = (clock.h + 1) % 24;
        } else if (mode === 'alarm') {
          alarm.h = (alarm.h + 1) % 24;
        }
        break;
      case 'right':
        if (mode === 'game' && !g.over) {
          if (g.boat < 2) { g.boat++; S.move(); }
        } else if (mode === 'clockSet') {
          clock.m = (clock.m + 1) % 60;
        } else if (mode === 'alarm') {
          alarm.m = (alarm.m + 1) % 60;
        }
        break;
    }
  }

  function init(svg) {
    seg = A.build(svg);
    try { best = parseInt(localStorage.getItem('pr21.best'), 10) || 0; } catch (e) {}
    var d = new Date();
    clock.h = d.getHours(); clock.m = d.getMinutes(); clock.s = d.getSeconds();
    requestAnimationFrame(loop);
  }

  global.PR21 = { init: init, press: press, status: status };
})(window);
