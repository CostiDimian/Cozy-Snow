# Cozy Snow

A canvas snow simulator with snowballs and snowmen, published to GitHub Pages and as an Android APK.

## Where the code is

- **`cozy-snow.html` is the game.** Make all changes here. It is one self-contained file (HTML, CSS, JS) with numbered section comments; the header comment of the script lists the sections. It draws with WebGL 2. Everything stands on a "row" (the screen y of its ground patch), which is also its depth. Snow is a 2D height map (`F_fresh`, `F_packed`, `F_mark`): change it with `brush`, `carve`, `addSnow` and `takeSnow`.
- Objects join the scene through hooks: push `{ row, draw() }` to `extras` every frame, per-frame logic to `stepHooks`, lights to `lampHooks` and `glows`. Anything worth counting calls `event(name)`, which drives the quests.
- Animals are skeletons (`RIGS`: joints, radii, colours). `bakeRig` grows one skin round the bones in slices after loading; `poseRig` moves the bones.
- `src/`, `index.html` and `vite.config.js` are an older React version that is behind the game. Do not edit them for game changes.
- **Do not run `npm run build`:** it overwrites `dist/` with that old version.
- `dist/index.html` is a plain copy of `cozy-snow.html`.

## After every change: build, commit, push

Do this without asking.

1. `cp cozy-snow.html dist/index.html`
2. If the game changed, rebuild the APK with a higher version than the last one:
   `powershell -ExecutionPolicy Bypass -File .\build-apk.ps1 -VersionCode <n> -VersionName <x.y>`
   The current version is code 15, name 2.3. Update this line after each build.
3. `git add -A`, commit, `git push origin main`
4. `git subtree push --prefix dist origin gh-pages` (this updates the live page)

Live page: https://costidimian.github.io/Cozy-Snow/ (takes about a minute to update). The repo is public. `gh` is not installed.

The APK build needs the local kit in `%LOCALAPPDATA%\Android\webapp-kit`, which is not in the repo.

## Testing

There is no test suite. The game runs inside an IIFE, so to reach its internals, make a temporary copy with test code inserted before the final `})()`. Run it in Node with a stubbed DOM, or screenshot it with headless Edge through the DevTools protocol (`--headless=new`; `--screenshot` with `--virtual-time-budget` hangs on this game).

## Game rules to keep

- Hitting a snowman shatters only the ball that was hit; the others become plain loose snowballs.
- A single ball never has a face.
- Easter egg "Cosmin": exactly two balls, head at most 0.75 of the bottom one. At most two at a time. Keep it out of the README.
- Rolling a snowball removes snow from the ground and leaves a trench.
- One moonlight direction (`KEY_DIR`) for every time of day. No bokeh, light rays, big halos or asterisk-shaped flakes.
- Snowmen's lines go through `line()` or `draw1()`, so that nothing repeats until everything has been said.
