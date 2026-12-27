# Rebuilds apk\CozySnow.apk from cozy-snow.html using the reusable kit in %LOCALAPPDATA%\Android\webapp-kit.
# Run:  powershell -ExecutionPolicy Bypass -File .\build-apk.ps1 -VersionCode 2 -VersionName 1.1
param([int]$VersionCode = 1, [string]$VersionName = '1.0')
& "$env:LOCALAPPDATA\Android\webapp-kit\build-webapp-apk.ps1" `
  -Web (Join-Path $PSScriptRoot 'cozy-snow.html') `
  -Name 'Cozy Snow' -Package 'com.cozysnow.app' `
  -VersionCode $VersionCode -VersionName $VersionName `
  -OutDir (Join-Path $PSScriptRoot 'apk')
