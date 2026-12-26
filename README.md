# Sunset Rush Nitro — 7.4.1 Performance Edition

**落日飞驰 · 氮气轰鸣** is a touch-friendly, single-player browser racing game
with 13 themed routes, configurable handling and graphics, and a Three.js/WebGL 2
rendering pipeline. This source release corresponds to the **7.4.1 performance
optimization** work; it is not the separate Android 7.4.0 package.

## Play

[Play the standalone build](SunsetRush-Nitro-7.4.1-performance.html) in a modern
browser with WebGL 2. On Android, rotate to landscape for the intended layout.
You can also [play the source entry page](game.html), which uses the pinned
Three.js dependency from `node_modules` after installing dependencies. For local
source use, run `npm ci && npm run build` or serve the folder with
`python3 -m http.server 8000`.

The HTML is a standalone build. It includes the game code and visual assets, but
**does not include third-party songs or an online music catalogue**. Engine and
racing sound effects are synthesized by the game and remain available.

## Build from source

Requirements: Node.js 18 or later and npm.

```sh
npm ci
npm run build
```

This writes `SunsetRush-Nitro-7.4.1-performance.html` in the project root.
The build only reads files in this repository and the pinned dependencies; it
never reads or packages a user's music library. The standalone build is ignored
by Git so it can be regenerated locally.

## Tests

```sh
npm test
```

The suite covers the optimization logic, post-processing pipeline, route/physics
logic, themed scenery, and source/build wiring. Several checks are source-level
or use stubbed Three.js objects; they are **not** measurements of device FPS,
GPU frame time, thermals, or visual quality. Browser/WebGL integration checks
may require a local Chromium/Playwright installation and are not represented as
passing here.

## Source map

- `game.html` and the root-level JavaScript/CSS modules are the editable source.
- `assets/` and `cards/` contain the local visual assets used by the game.
- `SunsetRush-Nitro-7.4.1-performance.html` is the ready-to-play, standalone
  distribution build. Rebuild it with `npm run build`.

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

The included texture and route-card files are project assets used by this game;
no third-party music recordings are included. The 7 local audio files from the
private working copy were deliberately excluded because public redistribution
rights could not be confirmed. Please do not add songs, commercial recordings,
brand logos, or other third-party material unless you have the required rights
and document them separately.

## Contributions

Issues and pull requests are welcome. Please avoid submitting personal files,
credentials, signing keys, copyrighted recordings, or generated build artifacts.
