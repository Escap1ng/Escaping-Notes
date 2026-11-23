# Build the two README title cards (light / dark).
# Source: docs/assets/readme/title.html. Rendered with headless Edge at 2000x714,
# then converted to JPEG (quality 90) with System.Drawing.
#
#   npm run title:build
#
# Requires Microsoft Edge on Windows. This file is ASCII-only on purpose:
# Windows PowerShell 5.1 reads .ps1 as GBK, so non-ASCII comments break parsing.

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path $PSScriptRoot -Parent
$html = Join-Path $root 'docs/assets/readme/title.html'
$outDir = Join-Path $root 'docs/assets/readme'

if (-not (Test-Path $html)) { throw "missing source: $html" }

$edge = @(
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found; install it or pass a browser path.' }

$uri = ([System.Uri]$html).AbsoluteUri

function Save-Jpeg([string]$png, [string]$jpg) {
  $img = [System.Drawing.Image]::FromFile($png)
  try {
    $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
      Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
    $enc = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $enc.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
      [System.Drawing.Imaging.Encoder]::Quality, [long]90)
    $img.Save($jpg, $codec, $enc)
  } finally {
    $img.Dispose()
  }
}

foreach ($variant in @('light', 'dark')) {
  $png = Join-Path $outDir "title-$variant.raw.png"
  $jpg = Join-Path $outDir "title-$variant.jpg"
  if (Test-Path $png) { Remove-Item $png -Force }

  $args = @(
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=2000,714',
    "--screenshot=`"$png`"",
    '--allow-file-access-from-files',
    "`"$uri#$variant`""
  )
  $proc = Start-Process -FilePath $edge -ArgumentList $args -Wait -PassThru -NoNewWindow
  if (-not (Test-Path $png)) { throw "Edge did not write $png (exit $($proc.ExitCode))" }

  Save-Jpeg $png $jpg
  Remove-Item $png -Force
  $kb = [math]::Round((Get-Item $jpg).Length / 1KB, 1)
  Write-Output ("title: {0} ({1} KB)" -f (Split-Path $jpg -Leaf), $kb)
}
