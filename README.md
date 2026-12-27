# Cozy Snow

A night-time snow simulator: build, roll and throw snowmen.

**Play:** https://costidimian.github.io/Cozy-Snow/

- `cozy-snow.html` is the game (a single self-contained file).
- `dist/index.html` is the copy that gets published.
- `apk/CozySnow.apk` is the Android build (`build-apk.ps1` rebuilds it).
- `src/` is an older React version.

## Publishing an update

```sh
cp cozy-snow.html dist/index.html
git add -A
git commit -m "Update game"
git push origin main
git subtree push --prefix dist origin gh-pages
```
