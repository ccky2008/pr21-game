/* Buttons, keyboard, and the small status line under the unit. */
(function (global) {
  'use strict';

  var AUD = global.PR21_AUDIO;
  var svg = document.getElementById('lcd');
  var readout = document.getElementById('readout');
  var soundBtn = document.getElementById('sound');
  var ghostBtn = document.getElementById('ghost');

  var buttons = {};
  Array.prototype.forEach.call(document.querySelectorAll('[data-btn]'), function (el) {
    var name = el.getAttribute('data-btn');
    (buttons[name] || (buttons[name] = [])).push(el);
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      global.PR21.press(name);
    });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function flash(name) {
    (buttons[name] || []).forEach(function (el) {
      var target = el.classList.contains('pill') || el.classList.contains('pin') ? el : el;
      target.classList.add('is-down');
      setTimeout(function () { target.classList.remove('is-down'); }, 90);
    });
  }

  var KEYS = {
    ArrowLeft: 'left', ArrowRight: 'right',
    a: 'left', A: 'left', d: 'right', D: 'right',
    '1': 'gameA', '2': 'gameB',
    t: 'time', T: 'time',
    l: 'alarm', L: 'alarm',
    r: 'acl', R: 'acl'
  };

  document.addEventListener('keydown', function (e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'm' || e.key === 'M') { toggleSound(); return; }
    var btn = KEYS[e.key];
    if (!btn) return;
    e.preventDefault();
    global.PR21.press(btn);
    flash(btn);
  });

  function toggleSound() {
    var next = !AUD.isMuted();
    AUD.setMuted(next);
    soundBtn.textContent = 'Sound: ' + (next ? 'off' : 'on');
    soundBtn.setAttribute('aria-pressed', String(!next));
  }
  soundBtn.addEventListener('click', function () { AUD.resume(); toggleSound(); });

  var ghost = false;
  ghostBtn.addEventListener('click', function () {
    ghost = !ghost;
    svg.classList.toggle('ghost', ghost);
    ghostBtn.textContent = 'Ghost segments: ' + (ghost ? 'on' : 'off');
    ghostBtn.setAttribute('aria-pressed', String(ghost));
  });

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  var lastLine = '';
  global.PR21_UI = {
    sync: function (st) {
      var line;
      if (st.mode === 'game') {
        if (st.over) {
          line = 'GAME OVER — Game ' + st.variant + ', score <b>' + st.score +
            '</b>. Best <b>' + st.best + '</b>. Press GAME A or GAME B to play again.';
        } else {
          line = 'Game ' + st.variant + ' — score <b>' + st.score + '</b>, misses <b>' +
            st.misses + '/3</b>. Best <b>' + st.best + '</b>.';
        }
      } else if (st.mode === 'clockSet') {
        line = 'Setting the clock — <b>&#8592;</b> advances the hour, <b>&#8594;</b> the minute. Press TIME when done.';
      } else if (st.mode === 'alarm') {
        line = 'Alarm ' + pad(st.alarm.h) + ':' + pad(st.alarm.m) + ' — <b>' +
          (st.alarmOn ? 'armed' : 'off') +
          '</b>. <b>&#8592;</b> hour, <b>&#8594;</b> minute, ALARM again to arm/disarm.';
      } else if (st.ringing) {
        line = 'Alarm! Press any button to silence it.';
      } else {
        line = 'Clock mode' + (st.alarmOn ? ' — alarm armed for ' + pad(st.alarm.h) + ':' + pad(st.alarm.m) : '') +
          '. Press <b>GAME A</b> or <b>GAME B</b> to play.' +
          (st.best ? ' Best <b>' + st.best + '</b>.' : '');
      }
      if (line !== lastLine) { readout.innerHTML = line; lastLine = line; }
    }
  };

  if (AUD.load()) {
    soundBtn.textContent = 'Sound: off';
    soundBtn.setAttribute('aria-pressed', 'false');
  }

  global.PR21.init(svg);
})(window);
