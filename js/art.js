/*
 * PR-21 "Parachute" — LCD artwork layer.
 *
 * Every coordinate in this file was measured from MAME's all-segments-lit
 * render of gnw_pchute (740 x 500, the same 1602:1080 aspect the real panel
 * uses). Segment bounding boxes came out of a connected-component pass over
 * that image, so positions are the real ones; the vector shapes themselves are
 * redrawn here in the Game & Watch idiom rather than copied.
 */
(function (global) {
  'use strict';

  var VIEW = { w: 740, h: 500 };

  /* ---------------------------------------------------------------- layout */

  // Shared 7-segment cell: 31 x 52, slanted right like the real LCD font.
  var DIGIT_CELL = { w: 31, h: 52 };
  var DIGIT_SEGS = {
    a: { x: 10, y: 0, w: 17, h: 6, dir: 'h' },
    b: { x: 24, y: 4, w: 7, h: 19, dir: 'v' },
    c: { x: 21, y: 28, w: 7, h: 22, dir: 'v' },
    d: { x: 4, y: 47, w: 15, h: 5, dir: 'h' },
    e: { x: 0, y: 28, w: 8, h: 19, dir: 'v' },
    f: { x: 4, y: 3, w: 7, h: 19, dir: 'v' },
    g: { x: 8, y: 22, w: 15, h: 6, dir: 'h' }
  };
  var DIGIT_MAP = {
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd',
    ' ': ''
  };

  // Digit cells run right to left: D0 is the "1"-only tens-of-hours cell.
  var DIGITS = [
    { x: 82, y: 48, onlyOne: true },
    { x: 133, y: 48 },
    { x: 204, y: 48 },
    { x: 255, y: 48 }
  ];
  var COLON = [{ x: 183, y: 58, w: 6, h: 6 }, { x: 179, y: 83, w: 6, h: 6 }];
  var AM = { x: 41, y: 48, w: 36, h: 18 };

  var HELI = { x: 575, y: 35, w: 127, h: 91 };
  var ROTORS = [
    { x: 546, y: 38, w: 42, h: 5 },
    { x: 606, y: 37, w: 42, h: 6 },
    { x: 619, y: 52, w: 34, h: 5 },
    { x: 675, y: 51, w: 35, h: 6 }
  ];

  var MISS_LABEL = { x: 554, y: 332, w: 93, h: 21 };
  // Markers light right to left, matching MAME's in-game capture at 1 miss.
  var MISS_MARKS = [
    { x: 656, y: 363, w: 54, h: 40 },
    { x: 594, y: 363, w: 55, h: 40 },
    { x: 533, y: 363, w: 53, h: 40 }
  ];
  var GAME_A = { x: 38, y: 437, w: 90, h: 22 };
  var GAME_B = { x: 600, y: 437, w: 92, h: 22 };

  // Three boat stations. The rescued man drops onto the hull 94px to the right
  // of the boat's left edge, which reproduces the measured landing centres
  // (181, 315, 456).
  var BOAT_Y = 306, BOAT_W = 120, BOAT_H = 74;
  var BOATS = [{ x: 87 }, { x: 221 }, { x: 362 }];
  var CATCH_OFFSET = 94;

  function chute(sym, x, y, w, h, flip) {
    return { sym: sym, x: x, y: y, w: w, h: h, flip: !!flip };
  }
  function man(x, y, w, h) { return { sym: 'manHang', x: x, y: y, w: w, h: h }; }

  /*
   * Descent arcs. Each entry is one LCD step: the parachutist is drawn there
   * for exactly one game tick. The arcs curve down-left out of the helicopter
   * and decelerate horizontally as the canopy inflates — the x/y deltas below
   * are the measured ones, not interpolated.
   */
  var LANES = [
    [ // lane 0 — the long arc, 7 steps, lands on boat station 0
      { man: { sym: 'manFall', x: 490, y: 36, w: 41, h: 40 } },
      { man: { sym: 'streamer', x: 425, y: 44, w: 54, h: 47 } },
      { chute: chute('chuteA', 376, 43, 42, 43), man: man(356, 85, 45, 32) },
      { chute: chute('chuteNarrow', 302, 69, 48, 46), man: man(301, 114, 41, 43) },
      { chute: chute('chuteDome', 232, 139, 63, 43), man: man(244, 173, 41, 40) },
      { chute: chute('chuteDome', 183, 206, 69, 47), man: man(206, 244, 48, 40) },
      { chute: chute('chuteDome', 141, 280, 81, 48), man: man(159, 321, 44, 39) }
    ],
    [ // lane 1 — 6 steps, lands on boat station 1
      { man: { sym: 'manFall', x: 518, y: 84, w: 41, h: 42 } },
      { man: { sym: 'streamer', x: 466, y: 79, w: 60, h: 46 } },
      { chute: chute('chuteA', 429, 82, 39, 44), man: man(414, 128, 36, 48) },
      { chute: chute('chuteDome', 346, 135, 63, 44), man: man(367, 168, 42, 47) },
      { chute: chute('chuteDome', 305, 195, 70, 50), man: man(329, 232, 45, 45) },
      { chute: chute('chuteDome', 280, 277, 82, 49), man: man(291, 321, 48, 38) }
    ],
    [ // lane 2 — the short arc, 5 steps, lands on boat station 2
      { man: { sym: 'manFall', x: 573, y: 127, w: 34, h: 40 } },
      { man: { sym: 'streamer', x: 528, y: 114, w: 47, h: 68 } },
      { chute: chute('chuteDome', 458, 134, 64, 40), man: man(478, 167, 42, 39) },
      { chute: chute('chuteDome', 430, 197, 70, 45), man: man(445, 237, 45, 39) },
      { chute: chute('chuteDome', 428, 281, 81, 55), man: man(434, 320, 45, 40) }
    ]
  ];

  /*
   * Game B hazard. Two mirrored half-open canopies sit exactly on the printed
   * right-hand palm tree (x 533-633, y 191-273): the jumper snags in the
   * fronds, hangs there, then swings free and rejoins lane 2.
   */
  var LANE2_TREE = [
    LANES[2][0],
    { chute: chute('chuteA', 577, 191, 33, 43, true), man: man(592, 231, 41, 42) },
    { chute: chute('chuteA', 533, 191, 37, 43), man: man(506, 227, 41, 43) },
    LANES[2][3],
    LANES[2][4]
  ];

  // Water: splash column per boat station, then the shared shark chase.
  var SPLASH = [
    { x: 151, y: 394, w: 53, h: 31 },
    { x: 280, y: 389, w: 50, h: 34 },
    { x: 432, y: 388, w: 45, h: 31 }
  ];
  var DROPS = [
    [{ x: 144, y: 390, w: 14, h: 6 }, { x: 201, y: 386, w: 15, h: 8 }, { x: 131, y: 406, w: 14, h: 7 }],
    [{ x: 268, y: 391, w: 13, h: 7 }, { x: 330, y: 389, w: 16, h: 7 }, { x: 339, y: 406, w: 13, h: 9 }],
    [{ x: 406, y: 391, w: 15, h: 6 }, { x: 478, y: 391, w: 15, h: 7 }, { x: 408, y: 405, w: 13, h: 11 }]
  ];
  var FIN_HIGH = [{ x: 226, y: 401, w: 28, h: 20 }, { x: 368, y: 399, w: 28, h: 18 }];
  var FIN_LOW = [{ x: 158, y: 434, w: 25, h: 23 }, { x: 283, y: 433, w: 28, h: 24 }];
  var SWIM = [{ x: 223, y: 431, w: 52, h: 26 }, { x: 347, y: 427, w: 50, h: 30 }];
  var SHARK = { x: 411, y: 405, w: 105, h: 53 };
  var VICTIM = { x: 528, y: 412, w: 50, h: 46 };

  // Time / alarm animation: the monkey in the left palm, ringing his bell.
  var MONKEY = { x: 34, y: 140, w: 107, h: 124 };
  var MONKEY_ARM = { x: 95, y: 203, w: 46, h: 16 };
  var BELL_HI = { x: 176, y: 152, w: 46, h: 39 };
  var BELL_LO = { x: 129, y: 222, w: 40, h: 43 };
  var NOTE = { x: 148, y: 142, w: 23, h: 22 };

  /* ------------------------------------------------------------ svg helpers */

  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, kids) {
    var n = document.createElementNS(NS, name);
    if (attrs) for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (kids) kids.forEach(function (c) { n.appendChild(c); });
    return n;
  }

  // Pointed bar, the shape an LCD 7-segment actually uses.
  function segPath(s) {
    var x = s.x, y = s.y, w = s.w, h = s.h;
    if (s.dir === 'h') {
      var m = h / 2;
      return 'M' + x + ',' + (y + m) + 'L' + (x + m) + ',' + y +
        'L' + (x + w - m) + ',' + y + 'L' + (x + w) + ',' + (y + m) +
        'L' + (x + w - m) + ',' + (y + h) + 'L' + (x + m) + ',' + (y + h) + 'Z';
    }
    var n = w / 2;
    return 'M' + (x + n) + ',' + y + 'L' + (x + w) + ',' + (y + n) +
      'L' + (x + w) + ',' + (y + h - n) + 'L' + (x + n) + ',' + (y + h) +
      'L' + x + ',' + (y + h - n) + 'L' + x + ',' + (y + n) + 'Z';
  }

  /* ------------------------------------------------------------- symbol art */

  // Each symbol is authored in its own box and stretched to the measured
  // bounding box by <use width/height>, exactly how the real segments differ
  // slightly in size as a figure descends.
  var SYMBOLS = [
    // Free-falling man: arms flung up, legs apart, no canopy.
    ['manFall', 100, 100,
      '<g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M50 44 L50 64"/>' +
      '<path d="M48 48 L26 40 L14 22"/><path d="M52 48 L74 40 L86 22"/>' +
      '<path d="M48 64 L34 80 L18 86"/><path d="M52 64 L66 80 L82 86"/>' +
      '</g>' +
      '<path fill="currentColor" d="M50 6c10 0 18 7 18 16 0 4-2 8-5 11l10 3c2 1 2 3 0 4l-14 3c-3 1-6 1-9 1-10 0-18-8-18-18S40 6 50 6z"/>'],

    // Man hanging in the harness: arms up to the shrouds.
    ['manHang', 100, 100,
      '<g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M50 46 L50 66"/>' +
      '<path d="M46 46 L28 30 L22 12"/><path d="M54 46 L72 30 L78 12"/>' +
      '<path d="M48 66 L32 82 L16 88"/><path d="M52 66 L68 82 L84 88"/>' +
      '</g>' +
      '<path fill="currentColor" d="M50 8c10 0 18 7 18 16 0 4-2 8-5 11l10 3c2 1 2 3 0 4l-14 3c-3 1-6 1-9 1-10 0-18-8-18-18S40 8 50 8z"/>'],

    // Ripcord pulled: the canopy streams up-behind while the man still falls.
    ['streamer', 100, 100,
      '<ellipse cx="72" cy="24" rx="31" ry="10" transform="rotate(-42 72 24)" fill="currentColor"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">' +
      '<path d="M60 40 L44 58"/><path d="M66 46 L50 62"/></g>' +
      '<g transform="translate(-2 34) scale(0.80)">' +
      '<g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M50 44 L50 64"/>' +
      '<path d="M48 48 L26 40 L14 22"/><path d="M52 48 L74 40 L86 22"/>' +
      '<path d="M48 64 L34 80 L18 86"/><path d="M52 64 L66 80 L82 86"/></g>' +
      '<path fill="currentColor" d="M50 6c10 0 18 7 18 16 0 4-2 8-5 11l10 3c2 1 2 3 0 4l-14 3c-3 1-6 1-9 1-10 0-18-8-18-18S40 6 50 6z"/>' +
      '</g>'],

    // Half-inflated canopy — the leaning "A" the panel uses while it fills.
    ['chuteA', 60, 62,
      '<path fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="4" ' +
      'stroke-linejoin="round" d="M49 4 L5 45 L34 57 Z M42 18 L19 40 L33 46 Z"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">' +
      '<path d="M17 47 L12 59"/><path d="M29 51 L36 59"/></g>'],

    // Canopy just opened: still narrow, two gores.
    ['chuteNarrow', 60, 60,
      '<mask id="mNarrow" maskUnits="userSpaceOnUse" x="0" y="0" width="60" height="60">' +
      '<rect width="60" height="60" fill="#fff"/>' +
      '<ellipse cx="23" cy="22" rx="4.5" ry="11" transform="rotate(-8 23 22)" fill="#000"/>' +
      '<ellipse cx="37" cy="22" rx="4.5" ry="11" transform="rotate(8 37 22)" fill="#000"/>' +
      '</mask>' +
      '<path mask="url(#mNarrow)" fill="currentColor" d="M8 42C2 18 12 3 30 3s28 15 22 39c-8-7-14-10-22-10s-14 3-22 10z"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">' +
      '<path d="M10 40 C14 50 20 55 26 57"/><path d="M50 40 C46 50 40 55 34 57"/></g>'],

    // Fully open canopy: three gores plus the shroud lines.
    ['chuteDome', 100, 60,
      '<mask id="mDome" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="60">' +
      '<rect width="100" height="60" fill="#fff"/>' +
      '<ellipse cx="27" cy="22" rx="5.5" ry="12" transform="rotate(-19 27 22)" fill="#000"/>' +
      '<ellipse cx="50" cy="17" rx="6" ry="14" fill="#000"/>' +
      '<ellipse cx="73" cy="22" rx="5.5" ry="12" transform="rotate(19 73 22)" fill="#000"/>' +
      '</mask>' +
      '<path mask="url(#mDome)" fill="currentColor" d="M3 40C3 15 24 2 50 2s47 13 47 38c-17-9-31-13-47-13s-30 4-47 13z"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">' +
      '<path d="M5 36 C13 49 23 56 32 59"/><path d="M95 36 C87 49 77 56 68 59"/></g>'],

    // Rescue boat: rower with cap and oar, hull riding the waterline.
    ['boat', 120, 74,
      '<path fill="currentColor" d="M2 50 Q60 43 118 50 L112 61 Q60 67 10 61 Z"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round">' +
      '<path d="M44 26 L78 54"/></g>' +
      '<ellipse cx="85" cy="59" rx="12" ry="5" transform="rotate(26 85 59)" fill="currentColor"/>' +
      '<g fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M26 26 L23 46"/><path d="M27 31 L48 30"/><path d="M23 46 L44 48"/></g>' +
      '<path fill="currentColor" d="M24 2c9 0 17 6 17 14 0 3-1 6-3 8l13 2c2 1 2 4 0 4l-14 3c-4 1-8 1-13 1-9 0-17-7-17-16S15 2 24 2z"/>'],

    // Man in the water, arms up, going under.
    ['splashMan', 60, 36,
      '<g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M22 20 L10 8"/><path d="M40 20 L52 8"/><path d="M14 32 C26 26 36 26 48 32"/></g>' +
      '<path fill="currentColor" d="M31 2c8 0 14 5 14 12 0 2-1 5-2 6l8 2c2 1 2 3 0 3l-10 3c-3 1-6 1-10 1-8 0-14-6-14-13S23 2 31 2z"/>'],

    ['drop', 16, 12, '<ellipse cx="8" cy="6" rx="8" ry="5" transform="rotate(-22 8 6)" fill="currentColor"/>'],

    // Swimming for the boat, shark closing.
    ['swimMan', 60, 30,
      '<g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M20 16 L6 24"/><path d="M28 18 C36 24 46 26 56 24"/></g>' +
      '<path fill="currentColor" d="M27 2c8 0 15 6 15 13 0 2-1 4-2 6l8 2c2 1 2 3 0 3l-10 2c-3 1-7 1-11 1-8 0-15-6-15-13S19 2 27 2z"/>'],

    ['fin', 30, 24, '<path fill="currentColor" d="M3 23C7 10 15 2 28 0c-9 7-13 14-14 23z"/>'],

    // The shark itself, jaws open.
    ['sharkBig', 105, 53,
      '<mask id="mShark" maskUnits="userSpaceOnUse" x="0" y="0" width="105" height="53">' +
      '<rect width="105" height="53" fill="#fff"/>' +
      '<circle cx="34" cy="26" r="4" fill="#000"/>' +
      '<path d="M58 27 L64 21 L70 27 L76 21 L82 27 L88 22 L94 28 L58 33Z" fill="#000"/>' +
      '<path d="M62 39 L68 45 L74 39 L80 45 L86 39 L92 45 L96 40 L62 44Z" fill="#000"/>' +
      '</mask>' +
      '<g mask="url(#mShark)" fill="currentColor">' +
      '<path d="M2 43C10 24 28 12 52 12c14 0 30-4 51-11-6 15-16 25-30 30L58 34z"/>' +
      '<path d="M56 38c14 1 30 5 47 14-20 3-38 1-51-6z"/>' +
      '</g>'],

    // Miss marker: shark head breaking the surface.
    ['missMark', 54, 40,
      '<mask id="mMark" maskUnits="userSpaceOnUse" x="0" y="0" width="54" height="40">' +
      '<rect width="54" height="40" fill="#fff"/>' +
      '<circle cx="30" cy="16" r="3.5" fill="#000"/><circle cx="42" cy="16" r="3.5" fill="#000"/>' +
      '<circle cx="17" cy="32" r="3.5" fill="#000"/><circle cx="28" cy="33" r="3.5" fill="#000"/>' +
      '<circle cx="39" cy="32" r="3.5" fill="#000"/>' +
      '</mask>' +
      '<g mask="url(#mMark)" fill="currentColor">' +
      '<path d="M4 27C4 12 16 2 31 2c13 0 21 8 21 19v6H4z"/>' +
      '<path d="M0 26h54v13H0z"/></g>'],

    // Tandem-rotor helicopter, nose to the right. Blades are separate segments.
    ['heli', 127, 91,
      '<mask id="mHeli" maskUnits="userSpaceOnUse" x="0" y="0" width="127" height="91">' +
      '<rect width="127" height="91" fill="#fff"/>' +
      '<rect x="30" y="38" width="10" height="14" rx="1" fill="#000"/>' +
      '<rect x="45" y="38" width="10" height="14" rx="1" fill="#000"/>' +
      '<rect x="60" y="38" width="10" height="14" rx="1" fill="#000"/>' +
      '<rect x="75" y="38" width="10" height="14" rx="1" fill="#000"/>' +
      '<path d="M95 32 L118 34 L118 46 L95 46Z" fill="#000"/>' +
      '</mask>' +
      '<g fill="currentColor">' +
      '<rect x="19" y="0" width="6" height="20" rx="3"/><rect x="86" y="8" width="6" height="18" rx="3"/>' +
      '<g mask="url(#mHeli)">' +
      '<path d="M6 44C6 30 15 18 30 16l58-2c20 0 34 10 39 26 2 8-3 16-12 16H24C13 56 6 52 6 44z"/>' +
      '</g>' +
      '<path d="M34 56h6v10h-6z"/><path d="M86 56h6v10h-6z"/>' +
      '<circle cx="37" cy="72" r="8"/><circle cx="89" cy="72" r="8"/>' +
      '</g>' +
      '<circle cx="37" cy="72" r="3.5" fill="none" stroke="currentColor" stroke-width="0"/>'],

    ['blade', 42, 6, '<rect x="0" y="0" width="42" height="6" rx="3" fill="currentColor"/>'],

    // Alarm animation cast.
    ['monkey', 107, 124,
      '<mask id="mMonkey" maskUnits="userSpaceOnUse" x="0" y="0" width="107" height="124">' +
      '<rect width="107" height="124" fill="#fff"/>' +
      '<ellipse cx="53" cy="30" rx="21" ry="18" fill="#000"/>' +
      '<ellipse cx="45" cy="27" rx="4" ry="6" fill="#fff"/>' +
      '<ellipse cx="62" cy="27" rx="4" ry="6" fill="#fff"/>' +
      '<ellipse cx="53" cy="48" rx="15" ry="8" fill="#000"/>' +
      '<ellipse cx="53" cy="46" rx="8" ry="3" fill="#fff"/>' +
      '</mask>' +
      '<g fill="currentColor">' +
      '<g mask="url(#mMonkey)">' +
      '<circle cx="24" cy="30" r="13"/><circle cx="82" cy="30" r="13"/>' +
      '<ellipse cx="53" cy="35" rx="31" ry="31"/>' +
      '</g>' +
      '<path d="M44 4c3-5 8-4 9 2l1 7-9-2z"/>' +
      '</g>' +
      '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
      '<path stroke-width="17" d="M53 66 L51 92"/>' +
      '<path stroke-width="12" d="M47 72 L24 58 L14 48"/>' +
      '<path stroke-width="12" d="M46 92 L28 106 L16 110"/>' +
      '<path stroke-width="12" d="M56 92 L70 104 L82 106"/>' +
      '<path stroke-width="8" d="M56 90 C72 104 74 118 62 122"/>' +
      '</g>'],

    ['monkeyArm', 46, 16,
      '<path fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" d="M7 9 L39 7"/>'],

    ['bell', 46, 43,
      '<path fill="currentColor" d="M23 1c11 0 18 9 18 20 0 6 2 10 4 12H1c2-2 4-6 4-12C5 10 12 1 23 1z"/>' +
      '<ellipse cx="23" cy="38" rx="7" ry="5" fill="currentColor"/>'],

    ['note', 23, 22,
      '<path fill="currentColor" d="M18 1c4 3 5 9 1 14-3 4-8 7-13 7-4 0-6-3-4-7 3-6 11-13 16-14z"/>']
  ];

  /* ------------------------------------------------------- printed backdrop */

  function backdrop() {
    return '' +
      '<defs>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#cfd79a"/><stop offset="0.45" stop-color="#d8dc90"/>' +
      '<stop offset="1" stop-color="#c6d68b"/></linearGradient>' +
      '<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#9fc6cf"/><stop offset="1" stop-color="#8fbccb"/></linearGradient>' +
      '</defs>' +
      '<rect width="740" height="500" fill="url(#sky)"/>' +
      '<rect y="378" width="740" height="122" fill="url(#sea)"/>' +
      // left island + palm (the monkey lives in this one)
      '<g fill="#c9a06a">' +
      '<ellipse cx="84" cy="384" rx="92" ry="18"/>' +
      '<ellipse cx="664" cy="386" rx="104" ry="20"/>' +
      '</g>' +
      palm(92, 380, 70, 200, 0.92) +
      palm(654, 382, 628, 196, 1.02) +
      palm(712, 384, 726, 252, 0.66) +
      waves();
  }

  function palm(bx, by, tx, ty, s) {
    var fronds = [
      [-74, 4, -42, -32], [-52, 34, -46, -4],
      [74, 6, 42, -32], [54, 36, 48, -2],
      [-14, -40, -18, -28], [18, -38, 22, -28]
    ];
    var out = '<g>' +
      '<path fill="none" stroke="#a2703f" stroke-width="' + (8 * s) + '" stroke-linecap="round" d="M' +
      bx + ' ' + by + ' Q' + ((bx + tx) / 2 - 14 * s) + ' ' + ((by + ty) / 2) + ' ' + tx + ' ' + ty + '"/>';
    for (var i = 0; i < fronds.length; i++) {
      var f = fronds[i], dx = f[0] * s, dy = f[1] * s, cx = f[2] * s, cy = f[3] * s;
      out += '<path fill="#4e9c48" d="M' + tx + ' ' + ty +
        ' q' + cx + ' ' + cy + ' ' + dx + ' ' + dy +
        ' q' + (-dx * 0.66) + ' ' + (-dy * 0.06) + ' ' + (-dx) + ' ' + (-dy) + 'z"/>';
    }
    out += '<circle cx="' + (tx + 6 * s) + '" cy="' + (ty + 10 * s) + '" r="' + (5 * s) + '" fill="#8a5c33"/>';
    out += '<circle cx="' + (tx - 5 * s) + '" cy="' + (ty + 13 * s) + '" r="' + (4.5 * s) + '" fill="#8a5c33"/>';
    return out + '</g>';
  }

  function waves() {
    var out = '<g fill="none" stroke="#5f9fb5" stroke-width="3.5" stroke-linecap="round" opacity="0.75">';
    var rows = [396, 414, 432, 450, 468, 486];
    for (var r = 0; r < rows.length; r++) {
      for (var x = (r % 2 ? 14 : 46); x < 740; x += 78) {
        out += '<path d="M' + x + ' ' + rows[r] + ' q9 -6 18 0 q9 6 18 0"/>';
      }
    }
    return out + '</g>';
  }

  /* --------------------------------------------------------------- assembly */

  function build(svg) {
    svg.setAttribute('viewBox', '0 0 ' + VIEW.w + ' ' + VIEW.h);
    svg.innerHTML = '';

    var bg = el('g', { class: 'lcd-bg' });
    bg.innerHTML = backdrop();
    svg.appendChild(bg);

    var defs = el('defs');
    defs.innerHTML = SYMBOLS.map(function (s) {
      return '<symbol id="sym-' + s[0] + '" viewBox="0 0 ' + s[1] + ' ' + s[2] + '">' + s[3] + '</symbol>';
    }).join('');
    svg.appendChild(defs);

    var layer = el('g', { class: 'lcd-segs' });
    svg.appendChild(layer);

    var reg = {};
    function put(id, sym, box, extra) {
      var u = el('use', {
        href: '#sym-' + sym,
        x: box.x, y: box.y, width: box.w, height: box.h,
        class: 'seg' + (extra ? ' ' + extra : '')
      });
      u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#sym-' + sym);
      if (box.flip) {
        u.setAttribute('transform',
          'translate(' + (2 * box.x + box.w) + ' 0) scale(-1 1)');
      }
      layer.appendChild(u);
      reg[id] = u;
      return u;
    }
    function putPath(id, d, extra) {
      var p = el('path', { d: d, class: 'seg' + (extra ? ' ' + extra : ''), fill: 'currentColor' });
      layer.appendChild(p);
      reg[id] = p;
      return p;
    }
    function putText(id, box, text) {
      var t = el('text', {
        x: box.x, y: box.y + box.h, class: 'seg seg-text',
        'font-size': box.h, textLength: box.w, lengthAdjust: 'spacingAndGlyphs'
      });
      t.textContent = text;
      layer.appendChild(t);
      reg[id] = t;
      return t;
    }

    // clock / score
    DIGITS.forEach(function (d, i) {
      var keys = d.onlyOne ? ['b', 'c'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
      keys.forEach(function (k) {
        var s = DIGIT_SEGS[k];
        putPath('d' + i + k, segPath({
          x: d.x + s.x, y: d.y + s.y, w: s.w, h: s.h, dir: s.dir
        }));
      });
    });
    COLON.forEach(function (c, i) {
      putPath('colon' + i, 'M' + c.x + ' ' + c.y + 'h' + c.w + 'v' + c.h + 'h-' + c.w + 'z');
    });
    putText('am', AM, 'AM');

    // fixed scenery
    put('heli', 'heli', HELI);
    ROTORS.forEach(function (r, i) { put('rotor' + i, 'blade', r); });

    // status
    putText('missLabel', MISS_LABEL, 'MISS');
    MISS_MARKS.forEach(function (m, i) { put('miss' + i, 'missMark', m); });
    putText('gameA', GAME_A, 'GAME A');
    putText('gameB', GAME_B, 'GAME B');

    // boats
    BOATS.forEach(function (b, i) {
      put('boat' + i, 'boat', { x: b.x, y: BOAT_Y, w: BOAT_W, h: BOAT_H });
    });

    // parachutists — one element per lane, per step, per part
    LANES.forEach(function (steps, li) {
      steps.forEach(function (st, si) {
        if (st.chute) put('L' + li + 'S' + si + 'c', st.chute.sym, st.chute);
        if (st.man) put('L' + li + 'S' + si + 'm', st.man.sym, st.man);
      });
    });
    LANE2_TREE.forEach(function (st, si) {
      if (si === 1 || si === 2) {
        put('T' + si + 'c', st.chute.sym, st.chute);
        put('T' + si + 'm', st.man.sym, st.man);
      }
    });

    // water
    SPLASH.forEach(function (s, i) { put('splash' + i, 'splashMan', s); });
    DROPS.forEach(function (col, i) {
      col.forEach(function (d, j) { put('drop' + i + '_' + j, 'drop', d); });
    });
    FIN_HIGH.forEach(function (f, i) { put('finH' + i, 'fin', f); });
    FIN_LOW.forEach(function (f, i) { put('finL' + i, 'fin', f); });
    SWIM.forEach(function (s, i) { put('swim' + i, 'swimMan', s); });
    put('shark', 'sharkBig', SHARK);
    put('victim', 'splashMan', VICTIM);

    // alarm cast
    put('monkey', 'monkey', MONKEY);
    put('monkeyArm', 'monkeyArm', MONKEY_ARM);
    put('bellHi', 'bell', BELL_HI);
    put('bellLo', 'bell', BELL_LO);
    put('note', 'note', NOTE);

    return reg;
  }

  global.PR21_ART = {
    VIEW: VIEW,
    LANES: LANES,
    LANE2_TREE: LANE2_TREE,
    BOATS: BOATS,
    CATCH_OFFSET: CATCH_OFFSET,
    DIGIT_MAP: DIGIT_MAP,
    build: build
  };
})(window);
