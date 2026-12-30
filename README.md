<div align="center">

# ❄ Cozy Snow ❄

**A snowy world you can play with: roll snowballs, build and dress snowmen, ride the sled and light up the sky.**

[**▶ Play in your browser**](https://costidimian.github.io/Cozy-Snow/)  ·  [**📱 Download for Android**](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozySnow.apk)

[![Cozy Snow: snowmen, a reindeer and a hare beside a cabin under the northern lights](docs/demo.png)](https://costidimian.github.io/Cozy-Snow/)

</div>

## What you can do

- ⚪ **Roll** a snowball: it has weight, grows with the snow it picks up and ploughs a groove behind it
- ☃ **Build** snowmen by stacking snowballs of any size, then **dress** them
- 💥 **Throw** things: snowmen take a few knocks, then the ball that was hit shatters and the rest tumble apart
- 💬 **Listen** to snowmen chatting; they don't repeat themselves until they have said it all
- 👣 **Leave your mark**: footprints, snow angels, shovelled paths and a swept cabin roof
- 🌲 **Shake** a tree to bring its snow down, and click the cabin's windows to switch the lights
- 🦊 **Feed** the animals that come by: keep still and put out what they like
- 🛷 **Ride** the sled, send a snowman skating, throw snowballs at targets and sip cocoa
- 🎄 **Trim** the trees with lights, baubles and stars
- 🎆 **Celebrate**: fireworks, sky lanterns, and a real countdown on New Year's Eve
- ⭐ **Collect** stars from quests, rare snow crystals, clothes and things for the cabin
- 📷 **Relax** or take photos under the northern lights
- 🏔 **Visit** the cabin, a frozen lake, a sledding hill and an old forest
- 🌗 **Choose** the time of day, the weather, the wind and how fast the snow piles up, from off to heavy
- 🎨 **Switch** between two looks at any moment: drawn 2D or realistic 3D
- 🤫 **Discover** four special snowmen: the journal has a hint for each

## Controls

| Action | Mouse / touch | Key |
| --- | --- | --- |
| Make or grab a snowball | Press and drag | |
| Throw | Flick upward and let go | |
| Break a ball | Double-tap or right-click | |
| Shake a tree, switch a window light | Tap it | |
| Catch a rare crystal | Tap the flake that glints | |
| Clear a path, or the cabin roof | Pick the shovel and drag | |
| Pick an item | Hand button at the bottom | `I`, or `1` to `9` and `0` |
| How to play, and how to get stars | Question mark button | `?` |
| Journal, photo mode, relax mode | Book button, menu | `J`, `P`, `R` |
| Switch between 2D and 3D | Graphics, in the menu | `G` |
| New snowman | | `N` |
| Shake the scene | Shake your phone | `S` |
| Open the menu | Sliders button | `M` |
| Music on / off | | `B` |
| Pause | | `Space` |
| Hide the interface | | `H` |

It needs a browser with WebGL 2, which every current browser has.

## Project layout

| Path | What it is |
| --- | --- |
| `cozy-snow.html` | The game, in one self-contained file |
| `dist/index.html` | The copy published to GitHub Pages |
| `apk/CozySnow.apk` | The Android app |
| `build-apk.ps1` | Rebuilds the APK (needs the local Android build kit) |
| `src/` | An older React version |

## Publishing an update

```sh
cp cozy-snow.html dist/index.html
git commit -am "Update game"
git push origin main

# the live page; gh-pages keeps its own CNAME file
git fetch origin gh-pages
git worktree add --detach ../cozy-pages origin/gh-pages
cp dist/index.html ../cozy-pages/
git -C ../cozy-pages commit -am "Update game"
git -C ../cozy-pages push origin HEAD:gh-pages
git worktree remove ../cozy-pages
```
