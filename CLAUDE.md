# Cozy Snow

A canvas snow simulator with snowballs and snowmen, published to GitHub Pages and as an Android APK.

## Where the code is

- **`cozy-snow.html` is the game.** Make all changes here. It is one self-contained file (HTML, CSS, JS) with numbered section comments; the header comment of the script lists the sections. It is one game with two looks, chosen by `settings.look`; 2D is the default, and switching to 3D asks first (`askLook`). `'3d'` draws with WebGL 2, `'2d'` draws the same scene as an illustration (`drawFlat`). In 2D, WebGL puts the picture together (sky, hills, snow, shadows, puffs and flakes, through `flGl`, a small stand-in for a 2D context), and characters and things are drawn on a hidden 2D canvas laid over the snow. Everything stands on a "row" (the screen y of its ground patch), which is also its depth. Snow is a 2D height map (`F_fresh`, `F_packed`, `F_mark`): change it with `brush`, `carve`, `addSnow` and `takeSnow`.
- Objects join the scene through hooks: push `{ row, draw(), flat(g) }` to `extras` every frame (`draw` for 3D, `flat` for 2D: anything new needs both), per-frame logic to `stepHooks`, lights to `lampHooks` and `glows`. Anything worth counting calls `event(name)`, which drives the quests.
- Snow work is limited to what was touched: `brush` wakes a stretch of a row (`wake`), the rest is swept slowly. `depthCap` is where snow stops building up; `F_room` keeps the cabin front and the lake ice clear. The camera stands still (`liftGoal` is constant), so that snow is seen to rise; `field.bottom` reaches far enough below the screen for the deepest snow. Change the sharpness only with `setScale`: resizing empties the canvas, so it waits for the next frame.
- On the sledding hill the crest hides what stands behind it: 3D by depth, 2D through `flCrest` and `flatBury`.
- Lights and ornaments find the boughs through `treeSpan` and `stringOf`: `tr.tiers` is the 2D tree, `tr.prof` the 3D one.
- `drawInfo` is the welcome panel (`?`); it opens by itself on the first visit.
- Animals are skeletons (`RIGS`: joints, radii, colours). `bakeRig` grows one skin round the bones in slices after loading; `poseRig` moves the bones.
- `src/`, `index.html` and `vite.config.js` are an older React version that is behind the game. Do not edit them for game changes.
- **Do not run `npm run build`:** it overwrites `dist/` with that old version.
- `dist/index.html` is a plain copy of `cozy-snow.html`.

## After every change: build, commit, push

Do this without asking.

1. `cp cozy-snow.html dist/index.html`
2. If the game changed, rebuild the APK with a higher version than the last one:
   `powershell -ExecutionPolicy Bypass -File .\build-apk.ps1 -VersionCode <n> -VersionName <x.y>`
   The current version is code 21, name 2.9. Update this line after each build.
3. `git add` the changed files by name (private notes may lie in the folder), commit, `git push origin main`
4. Update the live page. `gh-pages` has a `CNAME` file of its own that must stay, so do not use `git subtree push`; put the new page on top of it:

   ```sh
   git fetch origin gh-pages
   git worktree add --detach ../cozy-pages origin/gh-pages
   cp dist/index.html ../cozy-pages/
   git -C ../cozy-pages commit -am "Update game"
   git -C ../cozy-pages push origin HEAD:gh-pages
   git worktree remove ../cozy-pages
   ```

Live page: https://costidimian.github.io/Cozy-Snow/ (takes about a minute to update). The repo is public. `gh` is not installed.

The APK build needs the local kit in `%LOCALAPPDATA%\Android\webapp-kit`, which is not in the repo.

## Testing

There is no test suite. The game runs inside an IIFE, so to reach its internals, make a temporary copy with test code inserted before the final `})()`. Run it in Node with a stubbed DOM, or screenshot it with headless Edge through the DevTools protocol (`--headless=new`; `--screenshot` with `--virtual-time-budget` hangs on this game).

## Game rules to keep

- Hitting a snowman shatters only the ball that was hit; the others become plain loose snowballs.
- The ball that shatters turns to powder and crumbs, never into new snowballs, and the snowman's clothes disappear with it.
- Snow that hits the edge of the scene bursts and crumbles away. A thin dusting stays flat against the edge and fades where it is; nothing may hang, slide or stretch there.
- Snowballs are plain: no lines or cracks drawn on them. Snow settles on loose balls, and on a snowman only on the head or hat, never on the balls below (`b.cap`, `HAT_SNOW`), as more of the same snow, with no edge drawn where it begins. It gathers slowly, over several minutes.
- The upside-down snowman's face sits low on the head, so that no hat covers it.
- An animal hit by a snowball hops with snow on its coat, then runs away. It is never hurt.
- A single ball never has a face.
- Easter egg "Cosmin": exactly two balls, head at most 0.75 of the bottom one. At most two at a time.
- Five more special snowmen, by shape (`specialOf`): five or more balls, three tiny balls, three balls growing upwards, three balls with the biggest in the middle (Champ), and two balls of one size, which only sometimes become the penguin (`namePenguin`; kept in the save). Like Cosmin they wear their name on a sign (`SIGNS`). Ask the owner before adding others.
- The journal's Snowmen tab lists them all (`HOW_TO`): a hint for each, and the name only once it was met (`prog.special`). Keep their names and shapes out of the README.
- Rolling a snowball removes snow from the ground and leaves a trench. The shovel takes a thin, soft-edged layer with each pass.
- Night in 3D is dark, with dim blue snow, so that windows and lights stand out. Night in 2D is brighter, with violet-blue snow: the owner prefers it that way.
- One moonlight direction (`KEY_DIR`) for every time of day. No bokeh, light rays, big halos or asterisk-shaped flakes: the crystals (`paintCrystal`) have branches or a plate.
- Snowmen's lines go through `line()` or `draw1()`, so that nothing repeats until everything has been said.
