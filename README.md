# Sunset Rush Nitro — 7.4.1 Performance Edition

**落日飞驰 · 星港不夜城** is a standalone WebGL 2 racing game for desktop
and landscape touch screens. The sole course is Starport, a 4.5 km city
circuit with 20 main-road bends and a high shortcut reaching 63 m. A race lasts
three laps, covering 13.5 km on the main road.

## Play

Open [the standalone build](SunsetRush-Nitro-7.4.1-performance.html) or
double-click [启动.cmd](启动.cmd) on Windows. Choose 8 车竞速 to race seven
rivals in traffic or 单人计时 for a clear road and a gold pace marker.
Narrow desktop panes use a stacked menu. On phones, rotate to landscape.
Each mode saves new times for the redesigned circuit. Medals, driver
progress and preferences carry over from the previous 4.5 km layout.

- Choose 路段练习 to try a bridge or the first right turn without
  affecting records or career progress. Press R to restart the section
  or pause and select 重新开始. After each run you can pick another section.
- Drive with WASD or the arrow keys. Press Shift for nitro, Q / E to dodge
  and F to jump. Esc pauses. On a phone, tap 加速 once for automatic
  throttle. The same button then triggers nitro. Steer with the left pad.
- Enter a main-road bend at 105 km/h or more. Steer into it and hold
  Space or the brake. Braking is the slide action. The rear wheels turn
  outward as the nose holds its line. Hold the direction to tighten the arc, ease off
  to widen it, or lift the throttle to shorten the slide. Keep the brake
  held through an S bend and steer with the next turn to link the slides.
- Release the brake on gold sparks for a 0.84-second boost or pink sparks
  for a 1.62-second boost and one cell of nitro. Steering corrections and
  impacts preserve earned sparks. Short slides also recover some nitro.
- The camera pulls back 185 m before each fork. Follow blue signs for
  the main road and its two nitro pads. Follow green arrows to take a
  shortcut. Move 1.35 m toward the green lane by the gate, or steer
  into it from the middle during the next 18 m.
- Steer right after the Ferris wheel for the 68 m jump at 180 km/h.
  Take the left fork after the bay bridge for the 48 m jump at 155 km/h.
  Release steering and hold the accelerator on the bridge. The final
  72 m of orange pavement help slower cars reach takeoff speed.
  All six shortcuts together save about 362 m over three laps.
- Both landing decks are 11.24 m wide. The white needle predicts where
  the car will land if you release steering. Land in the green zone to
  cross safely. The bright centre awards a 0.72-second boost. Press F
  or tap 跃车 within 0.56 seconds of takeoff to roll for a 1.35-second
  boost. Rolling reduces steering authority. A short jump or a landing
  outside the deck sends the car back to the main route.
- Tap nitro again in the yellow window to spend a second cell. A perfect
  shift in the purple zone adds another 0.30 seconds. Drafting, brake-induced sliding,
  clean passes and pickups replenish nitro.
- Rivals contest shortcuts, draft, jump and boost out of corners. A red
  diamond warns of an aggressive move. Select 高手 in 设置 → 驾驶偏好 →
  对手难度 for a faster field on the next grid.
- Music starts by default, on first input if the browser blocks autoplay.
  Open 车载歌单 to select one of three original 80-second tracks. Press N
  during a race to skip. Race pause also pauses the music. Settings
  provide independent music and effects volume controls.

## Build from source

Requirements: Node.js 18 or later and npm.

```sh
npm ci
npm run build
```

This writes `SunsetRush-Nitro-7.4.1-performance.html` in the project root.
The build uses the local game assets and pinned dependencies. The repository tracks the
standalone build. Rebuild after editing the [HTML template](game.html),
JavaScript, CSS or assets.

## Tests

For the current driving model and course data, run

```sh
node physics-test.cjs
node traffic-test.cjs
```

The driving checks include all six gap crossings, missed landings,
late entries at nitro speed, rear steering, linked slides, stored boosts and
rival tactics. Traffic checks include vehicle mesh validation. Historical performance comparisons in `npm test`
require snapshots under `backups/` that are absent from this workspace.

## Source map

- `game.html` and root JavaScript and CSS modules are the editable source.
- `assets/` contains the textures. `音乐/` contains the three MP3s used
  for the standalone build. `音乐/原声/` holds the source recordings.
- `历史版本/` preserves the earlier multi-course source snapshot.
- [ABOUT.md](ABOUT.md) lists the main files and folders in Chinese.

## 7.4.1 performance notes

- Fast and balanced quality tiers cap Nitro effect geometry using existing index
  buffers; ultra/cinematic retain the full effect detail.
- The post-processing path reuses its centre scene sample and removes a per-frame
  temporary blur-spread array.
- The continuing optimization work adds a cadence for high-quality shadow passes,
  explicit render pixel budgets, and an empty weather-particle-pool short circuit.
- See [`nitro-performance-report.md`](nitro-performance-report.md) and
  [`continued-optimization-report.md`](continued-optimization-report.md) for
  scope, measured submission budgets, limitations, and test gaps.

The performance numbers in those reports are source/CPU microbenchmarks and
geometry-submission budgets, not a promise of a corresponding FPS improvement.

## License and assets

Original project code in this release is offered under
[GNU GPL v3.0 or later](LICENSE). This license applies only to material the
project authors are entitled to license. Third-party dependencies remain under
their own licenses; see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

The current build embeds three original Sound tracks, 霓虹点火, 潮汐航线
and 极限追击. The older private music library is excluded. Keep third-party
material out of public distributions unless you have permission and record
the applicable terms.

## Contributions

Issues and pull requests are welcome. Please avoid submitting personal files,
credentials, signing keys, copyrighted recordings, or generated build artifacts.
