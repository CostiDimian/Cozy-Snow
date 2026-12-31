# Builds apk\CozyGames.apk from dist\ using the reusable kit in %LOCALAPPDATA%\Android\webapp-kit.
# The package stays com.cozysnow.app, so that it installs over the older Cozy Snow app and keeps its saves.
# Run:  powershell -ExecutionPolicy Bypass -File .\build-apk.ps1 -VersionCode 2 -VersionName 1.1
param([int]$VersionCode = 1, [string]$VersionName = '1.0')
$ErrorActionPreference = 'Stop'
& (Join-Path $PSScriptRoot 'build-site.ps1')
& "$env:LOCALAPPDATA\Android\webapp-kit\build-webapp-apk.ps1" `
  -Web (Join-Path $PSScriptRoot 'dist') `
  -Name 'Cozy Games' -Package 'com.cozysnow.app' `
  -VersionCode $VersionCode -VersionName $VersionName `
  -OutDir (Join-Path $PSScriptRoot 'apk')
