<div align="center">

# ❄ Cozy Snow ❄

**A snowy world you can play with: roll snowballs, build and dress snowmen, shovel paths and shake the trees.**

[**▶ Play in your browser**](https://costidimian.github.io/Cozy-Snow/)  ·  [**📱 Download for Android**](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozySnow.apk)

[![Cozy Snow: snowmen chatting beside a cabin under a moonlit, snowy sky](docs/demo.png)](https://costidimian.github.io/Cozy-Snow/)

</div>

## What you can do

- ⚪ **Roll** a snowball: it has weight, grows with the snow it picks up and ploughs a groove behind it
- ☃ **Build** snowmen by stacking snowballs of any size, then **dress** them
- 💥 **Throw** things: snowmen take a few knocks, then the ball that was hit shatters and the rest tumble apart
- 💬 **Listen** to snowmen chatting; they don't repeat themselves until they have said it all
- 👣 **Leave your mark**: footprints, snow angels and shovelled paths
- 🌲 **Shake** a tree to bring its snow down, and click the cabin's windows to switch the lights
- 🏔 **Visit** the cabin, a frozen lake, a sledding hill and an old forest
- 🌗 **Choose** the time of day, the weather, the wind and how fast the snow piles up, from off to heavy
- 🤫 **Discover** a hidden surprise

## Controls

| Action | Mouse / touch | Key |
| --- | --- | --- |
| Make or grab a snowball | Press and drag | |
| Throw | Flick upward and let go | |
| Break a ball | Double-tap or right-click | |
| Shake a tree, switch a window light | Tap it | |
| Pick a tool | Buttons at the bottom | `1` to `9` |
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
git add -A
git commit -m "Update game"
git push origin main
git subtree push --prefix dist origin gh-pages
```
