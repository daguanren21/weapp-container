# Qianfan Du: one game, two builds

[简体中文](README.md) · **English**

This portrait game in Chinese features 100 stops across five seas. Choose a captain, escort and formation. At the first stop, tap the central lighthouse to intercept nearby red sails automatically. Pick supplies after the first wave and protect the beacon through the second. Drag to steer, flick to dash or use a second finger to activate a shield while steering. Hosts with storage save progress after a win.

<a id="build"></a>
## Build and run

Use Node.js 24.22.2+ (24.x) and pnpm 12.11.2 at the core repository root. Installation fetches the pinned prerelease `@wevu/pixijs@0.1.1-dev.20261219.1` from npm. The build does not download source code.

```sh
pnpm install --frozen-lockfile
pnpm demo:fleet
pnpm exec vite preview --outDir artifacts/qianfan-du/web --host 127.0.0.1
```

Open the URL printed by Vite. The container version requires Rust and the [simulator build prerequisites](../../../crates/container-simulator/README.en.md):

```sh
cargo run -p container-simulator --features quickjs-native -- \
  dev --pack artifacts/qianfan-du/pack --viewport 360x696
```

The [build script](build.mjs) checks types, then uses Vite to produce the browser page in `web/` and the mini-game in `game/`. The repository packer reads `game.json` and `game.js` with `mode: 'game'` to produce a schema v4 `pack/` and an importable `qianfan-du.zip`. All outputs are under `artifacts/qianfan-du/`. The browser uses its own Canvas and is not a native container test.

<a id="implementation"></a>
## From the first frame to a win

1. The [game entry](src/games/fleet.ts) uses `getViewportContent()` to subtract safe area insets and transforms touches into a 360 × 696 scene. Only the steering finger feeds `createFlickGesture()` to determine the dash direction. Backgrounding pauses the game and clears pending input.
2. The [loading scene](src/games/fleet/departure.ts) paints a ship before decoding either atlas, then loads them one by one. Retry only reloads missing images. The [container entry](src/container.ts) uses `startContainerGame` for touches and timestamps and `imageSources` to map atlas paths to inline PNGs. The [Web entry](src/web.ts) uses `startWebGame` with same-origin images.
3. The [voyage model](src/games/fleet/voyage.ts) advances in fixed steps. Edit `spawn()` and `follow()` to design new routes and formations. The [sea view](src/games/fleet/sea.ts) reuses sprites for positions, health and effects. The clock stops while choosing supplies.

<a id="sources"></a>
## Sources and license

The game and art come from the [original Qianfan Du example](https://github.com/weapp-vite/weapp-vite/tree/bd449c4d6e9d9da246e23e7c6c0dcd2a27f18eb4/apps/wevu-graphics-games). The atlases and calligraphy were created with generative tools, cropped, keyed and composited. The game uses the public `/2d` and `/game` entry points of [@wevu/pixijs](https://www.npmjs.com/package/@wevu/pixijs) under the [MIT license](graphics/LICENSE.upstream).
