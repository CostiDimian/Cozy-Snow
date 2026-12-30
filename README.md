<div align="center">

# Cozy Snow

**A quiet winter world in your browser. Roll snowballs, build snowmen, and watch the snow pile up.**

[![Play in the browser](https://img.shields.io/badge/Play-in_the_browser-4f6bed?style=for-the-badge)](https://costidimian.github.io/Cozy-Snow/)
[![Download for Android](https://img.shields.io/badge/Download-Android_APK-3ddc84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozySnow.apk)

![WebGL 2](https://img.shields.io/badge/WebGL-2-990000?style=flat-square&logo=webgl&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-no_libraries-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![One HTML file](https://img.shields.io/badge/Game-one_HTML_file-e34f26?style=flat-square&logo=html5&logoColor=white)

[Features](#features) · [Two looks](#two-looks) · [Controls](#controls) · [How it works](#how-it-works) · [Development](#development)

[![Two snowmen, a reindeer and a hare beside a cabin under the northern lights](docs/demo.png)](https://costidimian.github.io/Cozy-Snow/)

</div>

## Features

| | |
| --- | --- |
| **Real snow** | Snow falls, settles and builds up. Snowballs grow as they roll and leave a trench behind them. Footprints, snow angels and shovelled paths stay in the snow. |
| **Snowmen with character** | Stack snowballs of any size, dress them and listen to them chat. Some shapes bring a special snowman; the journal has a hint for each. |
| **A living world** | Animals come by if you keep still and put out food. The time of day, the weather and the wind are yours to choose. |
| **Four places** | A cabin, a frozen lake, a sledding hill and an old forest. |
| **Things to do** | Ride the sled, send a snowman skating, hit targets, decorate the trees, clear the cabin roof, light fireworks and sky lanterns. |
| **Quests and collections** | Earn stars, catch rare snow crystals, and unlock clothes and things for the cabin. |
| **Time to relax** | A relax mode, a photo mode, and a real countdown on New Year's Eve. |

## Two looks

The same world, drawn in two ways. Switch at any time with `G` or in the menu under Graphics.

| 2D, illustrated (default) | 3D, realistic |
| :---: | :---: |
| ![The cabin at night in the 2D look](docs/look-2d.jpg) | ![The same scene in the 3D look](docs/look-3d.jpg) |
| Light, and best for phones | More demanding, for faster devices |

## Getting started

- **Browser:** [open the game](https://costidimian.github.io/Cozy-Snow/). There is nothing to install. It needs WebGL 2, which every current browser has.
- **Android:** download the [APK](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozySnow.apk), open it and allow the installation.
- **Offline:** download [`cozy-snow.html`](cozy-snow.html) and open it in a browser.

Your progress is saved on your own device.

## Controls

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

## How it works

- **One file.** The whole game is `cozy-snow.html`: plain HTML, CSS and JavaScript, with no framework, game engine or build step.
- **Snow is a height map.** Rolling, shovelling and footprints change the depth of the snow, and only the parts that were touched are worked out again.
- **Two renderers, one simulation.** WebGL 2 draws the 3D look. The 2D look combines WebGL with a canvas for the characters.
- **Everything is made in code.** Models, textures and animals are generated when the game loads.

## Development

There is nothing to compile: edit `cozy-snow.html` and open it in a browser.

| Path | Contents |
| --- | --- |
| `cozy-snow.html` | The game |
| `dist/index.html` | The copy published on GitHub Pages |
| `apk/CozySnow.apk` | The Android app |
| `build-apk.ps1` | Builds the APK (needs a local Android build kit) |
| `src/` | An older React version, no longer updated |

<details>
<summary><b>Publishing an update</b></summary>

```sh
cp cozy-snow.html dist/index.html
git commit -am "Update game"
git push origin main

# The live page. The gh-pages branch keeps its own CNAME file.
git fetch origin gh-pages
git worktree add --detach ../cozy-pages origin/gh-pages
cp dist/index.html ../cozy-pages/
git -C ../cozy-pages commit -am "Update game"
git -C ../cozy-pages push origin HEAD:gh-pages
git worktree remove ../cozy-pages
```

</details>
