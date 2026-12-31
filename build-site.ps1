# Fills dist\ with everything that is published: the start screen, the two games, pictures and fonts.
# GitHub Pages and the Android app both use this folder.
# Run:  powershell -ExecutionPolicy Bypass -File .\build-site.ps1
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$Dist = Join-Path $Root 'dist'
foreach ($d in 'art', 'fonts') { New-Item -ItemType Directory -Force (Join-Path $Dist $d) | Out-Null }
Copy-Item (Join-Path $Root 'hub.html') (Join-Path $Dist 'index.html') -Force
Copy-Item (Join-Path $Root 'cozy-snow.html') (Join-Path $Dist 'snow.html') -Force
Copy-Item (Join-Path $Root 'Eating Pingu\index.html') (Join-Path $Dist 'pingu.html') -Force
Copy-Item (Join-Path $Root 'art\*') (Join-Path $Dist 'art') -Force
Copy-Item (Join-Path $Root 'Eating Pingu\fonts\*') (Join-Path $Dist 'fonts') -Force
Write-Host "Site ready: $Dist"
