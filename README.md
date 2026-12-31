<div align="center">

# Cozy Games

**Two small winter games in one place: a snowy world to play in, and a very hungry penguin.**

[![Play in the browser](https://img.shields.io/badge/Play-in_the_browser-4f6bed?style=for-the-badge)](https://cozygames.costidimian.me/)
[![Download for Android](https://img.shields.io/badge/Download-Android_APK-3ddc84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozyGames.apk)

![JavaScript](https://img.shields.io/badge/JavaScript-no_libraries-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![WebGL 2](https://img.shields.io/badge/WebGL-2-990000?style=flat-square&logo=webgl&logoColor=white)
![Works offline](https://img.shields.io/badge/Android_app-works_offline-3ddc84?style=flat-square)

[Getting started](#getting-started) · [Cozy Snow](#cozy-snow) · [Pingu](#poftă-bună-pingu) · [How it works](#how-it-works) · [Development](#development)

[![The start screen: a signpost with a plank for each game, in front of a cabin and two snowmen](docs/hub.jpg)](https://cozygames.costidimian.me/)

</div>

Scroll the signpost to choose a game, see it in the background, and press **Play**.

## Getting started

- **Browser:** [open Cozy Games](https://cozygames.costidimian.me/). There is nothing to install.
- **Android:** download the [APK](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozyGames.apk), open it and allow the installation. It has both games and works offline. If you have the older Cozy Snow app, this one updates it and keeps your progress.
- **One file:** Cozy Snow also runs on its own. Download [`cozy-snow.html`](cozy-snow.html) and open it in a browser.

Your progress is saved on your own device. To go back to the start screen, use **All games** in the Cozy Snow menu, **Toate jocurile** in Pingu's menu, or the back button.

## Cozy Snow

Roll snowballs, build snowmen, and watch the snow pile up.

[![Two snowmen, a reindeer and a hare beside a cabin under the northern lights](docs/demo.png)](https://cozygames.costidimian.me/snow.html)

### Features

| | |
| --- | --- |
| **Real snow** | Snow falls, settles and builds up. Snowballs grow as they roll and leave a trench behind them. Footprints, snow angels and shovelled paths stay in the snow. |
| **Snowmen with character** | Stack snowballs of any size, dress them and listen to them chat. Some shapes bring a special snowman; the journal has a hint for each. |
| **A living world** | Animals come by if you keep still and put out food. The time of day, the weather and the wind are yours to choose. |
| **Four places** | A cabin, a frozen lake, a sledding hill and an old forest. |
| **Things to do** | Ride the sled, send a snowman skating, hit targets, decorate the trees, clear the cabin roof, light fireworks and sky lanterns. |
| **Quests and collections** | Earn stars, catch rare snow crystals, and unlock clothes and things for the cabin. |
| **Time to relax** | A relax mode, a photo mode, and a real countdown on New Year's Eve. |

### Two looks

The same world, drawn in two ways. Switch at any time with `G` or in the menu under Graphics.

| 2D, illustrated (default) | 3D, realistic |
| :---: | :---: |
| ![The cabin at night in the 2D look](docs/look-2d.jpg) | ![The same scene in the 3D look](docs/look-3d.jpg) |
| Light, and best for phones | More demanding, for faster devices |

### Controls

| Action | Mouse or touch | Key |
| --- | --- | :---: |
| Make or grab a snowball | Press and drag | |
| Throw | Flick and let go | |
| Break a ball | Double-tap or right-click | |
| Shake a tree, switch a window light | Tap it | |
| Catch a rare crystal | Tap the flake that glints | |
| Clear a path or the cabin roof | Pick the shovel and drag | |
| Shake the scene | Shake your phone | `S` |
| New snowman | | `N` |

<details>
<summary><b>Menus and shortcuts</b></summary>

| Action | Button | Key |
| --- | --- | :---: |
| Items | Hand | `I`, or `1` to `9` and `0` |
| Journal | Book | `J` |
| How to play | Question mark | `?` |
| Menu | Sliders | `M` |
| Switch between 2D and 3D | Graphics, in the menu | `G` |
| Photo mode | In the menu | `P` |
| Relax mode | In the menu | `R` |
| Music on or off | | `B` |
| Pause | | `Space` |
| Hide the interface | | `H` |

</details>

## Poftă bună, Pingu!

[![Pingu, a round penguin with a hat and scarf, behind a table of Romanian Christmas dishes](art/pingu-wide.webp)](https://cozygames.costidimian.me/pingu.html)

Pingu is hungry and asks for Romanian Christmas dishes, from sarmale to cozonac. Give him the right one before time runs out. The game is in Romanian.

- **Three speeds:** 7, 4 or 2.2 seconds for each dish. Your best time is kept for each.
- **Two tries:** a wrong dish or a missed one costs a try. Lose both, and… Poc!
- **Free mode:** feed him anything, without a timer. Tickle his belly to slim him down.

| Action | Mouse or touch | Key |
| --- | --- | :---: |
| Give a dish | Tap it, or drag it to his beak | `1` to `9`, `0`, `-`, `=` |
| Pet or tickle Pingu | Rub his head or his belly | `P`, `T` |
| Sound on or off | Speaker button | `M` |

## How it works

- **No framework, no game engine.** Each game is one HTML file with plain CSS and JavaScript, and everything in it is drawn by code.
- **Snow is a height map.** In Cozy Snow, rolling, shovelling and footprints change the depth of the snow, and only the parts that were touched are worked out again.
- **Two renderers, one simulation.** WebGL 2 draws the 3D look of Cozy Snow. The 2D look combines WebGL with a canvas for the characters.
- **The start screen** shows pictures taken from the games. The snow that falls there settles on the chosen plank.

## Development

There is nothing to compile: edit a file, run `build-site.ps1`, and open `dist/index.html` in a browser.

| Path | Contents |
| --- | --- |
| `hub.html`, `art/` | The start screen and its pictures |
| `cozy-snow.html` | Cozy Snow |
| `Eating Pingu/` | Poftă bună, Pingu! and its font |
| `dist/` | What is published on GitHub Pages and packed into the app |
| `apk/CozyGames.apk` | The Android app |
| `build-site.ps1` | Fills `dist/` |
| `build-apk.ps1` | Fills `dist/` and builds the APK (needs a local Android build kit) |
| `src/` | An older React version of Cozy Snow, no longer updated |

<details>
<summary><b>Publishing an update</b></summary>

```sh
git pull --ff-only origin main
powershell -ExecutionPolicy Bypass -File ./build-site.ps1
git add dist hub.html cozy-snow.html "Eating Pingu/index.html"
git commit -m "Update games"
git push origin main

# The live page. The gh-pages branch keeps its own CNAME file.
git fetch origin gh-pages
git worktree add --detach ../cozy-pages origin/gh-pages
cp -r dist/. ../cozy-pages/
git -C ../cozy-pages add -A
git -C ../cozy-pages commit -m "Update games"
git -C ../cozy-pages push origin HEAD:gh-pages
git worktree remove ../cozy-pages
```

</details>

Pingu and the start screen use the [Baloo 2](https://github.com/EkType/Baloo2) font, under the SIL Open Font License.

---

<div align="center">

**Thanks for stopping by. Stay warm, build a snowman, and don't let Pingu go hungry.** ⛄🐧

[Play now](https://cozygames.costidimian.me/) · [Get the Android app](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozyGames.apk) · [Report a problem or share an idea](https://github.com/CostiDimian/Cozy-Snow/issues)

<sub>Made by <a href="https://github.com/CostiDimian">CostiDimian</a></sub>

</div>
