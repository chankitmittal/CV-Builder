<#
.SYNOPSIS
  Bundles index.html, css/*.css, and js/*.js into a single standalone dist/index.html file.
#>
$ErrorActionPreference = 'Stop'

$RootDir = Split-Path -Parent $PSScriptRoot
$IndexPath = Join-Path $RootDir 'index.html'
$DistDir = Join-Path $RootDir 'dist'
$OutPath = Join-Path $DistDir 'index.html'

if (-not (Test-Path $DistDir)) {
  New-Item -ItemType Directory -Path $DistDir | Out-Null
}

$html = [System.IO.File]::ReadAllText($IndexPath, [System.Text.Encoding]::UTF8)

# Inline CSS stylesheets
$cssRegex = [regex]'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>'
$html = $cssRegex.Replace($html, {
  param($match)
  $relPath = $match.Groups[1].Value -replace '/', [System.IO.Path]::DirectorySeparatorChar
  $fullPath = Join-Path $RootDir $relPath
  $cssContent = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
  return "<style>`n$cssContent`n</style>"
})

# Inline classic defer scripts
$jsRegex = [regex]'<script\s+defer\s+src="([^"]+)"\s*></script>'
$html = $jsRegex.Replace($html, {
  param($match)
  $relPath = $match.Groups[1].Value -replace '/', [System.IO.Path]::DirectorySeparatorChar
  $fullPath = Join-Path $RootDir $relPath
  $jsContent = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)
  # Escape closing script tags if any appear inside string literals
  $jsContent = $jsContent -replace '</script>', '<\/script>'
  return "<script>`n$jsContent`n</script>"
})

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($OutPath, $html, $utf8NoBom)

Write-Host "Bundled single-file CV Creator to: $OutPath"
