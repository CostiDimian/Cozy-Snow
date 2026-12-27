<div align="center">

# ❄ Cozy Snow ❄

**A snowy night you can play with: roll snowballs, build snowmen and throw them.**

[**▶ Play in your browser**](https://costidimian.github.io/Cozy-Snow/)  ·  [**📱 Download for Android**](https://github.com/CostiDimian/Cozy-Snow/raw/main/apk/CozySnow.apk)

[![Cozy Snow: snowmen chatting beside a cabin under a moonlit, snowy sky](docs/demo.png)](https://costidimian.github.io/Cozy-Snow/)

</div>

## What you can do

- ☃ **Build** snowmen by stacking snowballs of any size
- ⚪ **Roll** a snowball along the ground; it grows and leaves a trench behind
- 💥 **Throw** things: the ball that gets hit shatters and the rest tumble apart
- 💬 **Listen** to snowmen chatting when they stand close together
- 🌨 **Tune** the wind, snowfall and how fast the snow piles up
- 🤫 **Discover** a hidden surprise

## Controls

| Action | Mouse / touch | Key |
| --- | --- | --- |
| Make or grab a snowball | Press and drag | |
| Throw | Drag and let go | |
| Break a ball | Double-tap or right-click | |
| New snowman | | `N` |
| Shake the scene | Shake your phone | `S` |
| Open the menu | ❄ button | `M` |
| Music on / off | | `B` |
| Pause | | `Space` |
| Hide the interface | | `H` |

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
