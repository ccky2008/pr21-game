# Game & Watch PR-21 — Parachute

A browser recreation of Nintendo's *Parachute*, the Wide Screen Game & Watch
released 19 June 1981 (model **PR-21**, Sharp SM5A). No build step, no
dependencies — open `index.html` and play.

![The unit running Game B](screenshot.png)

```
pr21-game/
├── index.html      the handheld shell
├── css/style.css   faceplate, bezel, buttons, LCD glass
└── js/
    ├── art.js      segment geometry + the SVG symbol set
    ├── audio.js    1-bit square-wave sound
    ├── game.js     game logic and the LCD tick
    └── ui.js       buttons, keyboard, status line
```

## Playing it

| Input | Does |
|---|---|
| `←` `→` or `A` `D` | row the boat left / right |
| tap left or right half of the screen | same, on touch devices |
| `1` / `2` | GAME A (easy) / GAME B (hard) |
| `T` | TIME — clock; press again to set (`←` hour, `→` minute) |
| `L` | ALARM — view and set; press again to arm or disarm |
| `R` | ACL — hard reset |
| `M` | mute |

Catch every parachutist that jumps from the helicopter: one point each, to a
ceiling of 999. A man who reaches the water is taken by the shark and costs a
miss; three misses end the game. **200** and **500** points wipe the miss count.
In Game B jumpers can snag on the right-hand palm and hang there before
dropping on.

## Where the fidelity comes from

The screen is not a reinterpretation. MAME's all-segments-lit render of
`gnw_pchute` (740 × 500, the same 1602:1080 aspect as the panel) was put through
a connected-component pass, and the resulting 112 bounding boxes are the
coordinates in `js/art.js`. That fixes:

- **Three descent arcs**, 7 / 6 / 5 steps, curving down-left out of the
  helicopter at top right and landing on boat stations 0 / 1 / 2. The
  horizontal steps shorten as the canopy inflates — those deltas are measured,
  not interpolated.
- **Pose order** along an arc: free fall → canopy streaming → half-open "A"
  canopy → (lane 0 only) narrow canopy → open dome, dome, dome.
- **The Game B palm.** Two mirrored half-open canopies sit at x 533–633,
  y 191–273, which is exactly where the printed right-hand palm is. That is the
  snag: the jumper hangs in the fronds, swings free, and rejoins lane 2.
- **The water.** A splash column under each boat station, then a shared chase —
  swim, fin, jaws — ending at the shark at x 411–516.
- **Status furniture.** Score shares the clock's three digits (hence the 999
  ceiling); the fourth cell physically only has the two segments that make a
  "1". `MISS` plus three shark markers that fill right to left, matching MAME's
  in-game capture at one miss. `GAME A` and `GAME B` in the bottom corners.
- **The monkey** in the left palm, with his bell and note segments, is the
  time/alarm animation — not a game object.

Controls, mode buttons and the two-way joystick come from MAME's
`hh_sm510.cpp` driver definition. The faceplate proportions are taken from
photographs of the unit.

The vector shapes themselves are drawn from scratch in the Game & Watch idiom
rather than copied from Nintendo's artwork; only the geometry is reproduced.

### How the loop works

One global tick advances *every* parachutist exactly one segment position,
which is how the real hardware drives the panel. There is no sub-pixel motion,
so the catch window is always precisely one tick wide — a man is drawn at the
landing row for one tick, and on the following tick the boat's station decides
catch or miss. Everything freezes while the shark animation plays.

### What is tuned rather than measured

The ROM's timing tables were not available, so the difficulty curve is fitted
to the documented behaviour ("more parachutists appear, and they eventually
fall faster"; the count stops climbing past 700 points) rather than extracted:

| | Game A | Game B |
|---|---|---|
| tick at 0 pts | 560 ms | 470 ms |
| tick floor | 290 ms | 240 ms |
| jumpers on screen | 2 → 6 | 3 → 8 |
| spawn gap | 4 → 1 ticks | 3 → 1 ticks |

`level` steps every 100 points and stops at 7. All of it lives in `stepMs()`,
`maxActors()` and `spawnGap()` in `js/game.js` if you want a different feel.

## Notes

- `PR21.status()` in the console reports mode, score, misses, boat station and
  the live descent state.
- Best score persists in `localStorage`; the original kept nothing.
- The **Ghost segments** toggle faintly shows the unlit segments, the way a real
  LCD does at an angle. Off by default, since the panel reads as blank.

## Sources

- [MAME `hh_sm510.cpp`](https://github.com/mamedev/mame/blob/master/src/mame/handheld/hh_sm510.cpp) — hardware, inputs, model designation
- [Arcade Database: `gnw_pchute`](http://adb.arcadeitalia.net/dettaglio_mame.php?game_name=gnw_pchute) — segment artwork renders
- [Game and Watch Wiki](https://game-watch.fandom.com/wiki/Parachute) and [Super Mario Wiki](https://www.mariowiki.com/Parachute_(Game_%26_Watch)) — scoring, misses, the 200/500 rule
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Game_and_watch_parachute.JPG) — photographs of the unit

Nintendo owns Game & Watch and Parachute. This is an unaffiliated homage.
