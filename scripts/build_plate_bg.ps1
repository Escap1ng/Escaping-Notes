# Bake the landscape originals in plates-src/ into the "plate" backdrops that sit below the
# home hero. ASCII-only on purpose: Windows PowerShell 5.1 decodes .ps1 with
# the ANSI codepage, so Chinese comments here eat the closing quote of the next string
# and the file fails to parse. The rationale lives in the home-page entry of docs/design.md's
# page-by-page section (that section replaced the old section 10, which was pruned -- do not
# re-add a section number here); the command itself is the bg:build script in package.json.
#
# Why PowerShell + System.Drawing: this box has neither sharp nor PIL, and installing
# either means a network fetch.
# Where blur lives now, two different answers:
#   hero    -- baked ($BLUR_HERO unused today, kept as a knob). Zero frames on the first screen.
#   drawer  -- NOT baked. It is a runtime CSS filter driven by --plate-blur (0-12px slider,
#              default 0 = no filter emitted at all), because the author asked to see the
#              plates sharp and to be able to soften them from settings. The old rule that
#              "blur must be baked or it costs frames" was about a RESIDENT backdrop-filter;
#              an opt-in filter on one background layer, off by default, is a different trade.
#
# Usage:  npm run bg:build
# Out:    public/plates/plate-bg-deep.jpg     (night reading surface baked from plate1.jpg: desaturated cool + veiled down)
#         public/plates/plate-bg-paper4.jpg   (paper reading surface: sharp, graded, NO veil -- the drawer's single resident plate; the old three-slide carousel was retired on 2026-11-07, plate1/plate3 sources left the light rotation)
#         public/plates/plate-hero.jpg        (FIRST SCREEN base: cropped to sky+ridge, sky veiled into the page colour)
#         public/plates/plate-hero-deep.jpg   (FIRST SCREEN base, dark: the SAME hero frame graded down; see $HERO_DEEP)
# The original never enters the repo: 1/ is gitignored, only the derived assets are kept.
#
# ColorMatrix gotcha, written down so nobody re-walks it: GDI+ is ROW = source channel,
# COLUMN = destination, i.e. out_R = R*m[0][0] + G*m[1][0] + B*m[2][0] + A*m[3][0] + m[4][0].
# The sepia matrices floating around the net are written transposed (row = output); pasting
# one gives out_G = 0.769R + 0.686G + 0.534B, column sums near 2, and the whole image
# blows out to white. $COLD and $SEPIA below keep every column sum <= 1. $HERO deliberately
# does NOT any more -- it is a brightness lift (column sums 1.18/1.27/1.29), and the clipping
# that buys is measured, not assumed: 0.64% of pixels blow on plate1 at this grade.

Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$SrcDir = Join-Path $Root 'plates-src'
# Derived backdrops live in their own folder, not loose in public/ next to the favicon and og
# image. Everything in public/plates/ is generated -- never hand-edit it, change 1/ and re-bake.
$OutDir = Join-Path $Root 'public\plates'
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir | Out-Null }

$W = 2560     # long edge, px. The drawer plates used to be 1600 because a 13px blur hides the
              # upscaling; now that they ship sharp, 1600 stretched across a 2560 viewport reads
              # as soft, which is the exact thing "bright and sharp" rules out.
$QUALITY = 72  # was 62 -- that was tuned for a blurred image, where block edges are invisible

# The light theme's page colour, spelled out here because the hero's sky dissolve has to land
# on it EXACTLY: HorizonHero paints the strip above the photo with var(--ink-0), and every
# point of disagreement between the two shows up as a horizontal bar across the first screen.
# Keep in step with src/styles/site.css --ink-0 in the 'out' theme.
$INK_LIGHT = [System.Drawing.Color]::FromArgb(242, 245, 249)

# The deep theme's page colour, same contract as $INK_LIGHT above: the dark hero's sky veil
# and the deep drawer's wash both have to land on it EXACTLY. Keep in step with
# src/styles/site.css --ink-0 in the html:root:not([data-theme='out']) block.
# Was (2,2,4) = #020204 until 2026-11-15, when the author judged the whole page too black.
$INK_DEEP = [System.Drawing.Color]::FromArgb(11, 14, 22)

# Two INDEPENDENT blur knobs: how blurry the drawer is must never move how blurry the hero is.
# Larger = blurrier (the source is shrunk to 1/N then scaled back; two resamples ~ a gaussian).
# Retuning is one command, not an edit:  BLUR_HERO=8 BLUR_DRAWER=44 npm run bg:build
$BLUR_HERO = 12      # first screen: the ridge must still read as a ridge
$BLUR_DRAWER = 1     # 1 = no resample at all. The drawer's blur is NO LONGER baked in: it is a
                    # runtime parameter (--plate-blur, 0-12px slider, default 0), so the shipped
                    # asset has to carry full detail and let CSS soften it. It used to be 13
                    # (~a 12px CSS blur at this width), which made the slider a no-op at the top.
if ($env:BLUR_HERO) { $BLUR_HERO = [int]$env:BLUR_HERO }
if ($env:BLUR_DRAWER) { $BLUR_DRAWER = [int]$env:BLUR_DRAWER }
Write-Output ("blur hero={0} drawer={1}" -f $BLUR_HERO, $BLUR_DRAWER)

# Which original to use, by name. Picking "the first file in the directory" made the derived
# assets depend on directory order -- silently re-baking everything when a photo was added.
# Chosen by the author (he overruled my luminance pick): the sunset ridge, sky in the upper
# half, ridge line at 57% of the frame.
$SourceName = if ($env:SRC_HERO) { $env:SRC_HERO } else { 'hero.jpg' }

$srcPath = Join-Path $SrcDir $SourceName
if (-not (Test-Path $srcPath)) {
  $src = Get-ChildItem -Path $SrcDir -Include *.jpg, *.jpeg, *.png -File -Recurse | Select-Object -First 1
  if (-not $src) { throw "no jpg/jpeg/png original found in $SrcDir" }
  Write-Output ("warn: '{0}' not in 1/, falling back to {1}" -f $SourceName, $src.Name)
}
else {
  $src = Get-Item $srcPath
}
Write-Output ("src {0} ({1:N1} MB)" -f $src.Name, ($src.Length / 1MB))

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
  Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
if (-not $codec) { throw 'no JPEG encoder registered' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
  [System.Drawing.Imaging.Encoder]::Quality, [long]$QUALITY)

# 25 coefficients in row-major order (index = row*5 + col)
function New-Matrix([double[]]$v) {
  $m = New-Object System.Drawing.Imaging.ColorMatrix
  for ($k = 0; $k -lt 25; $k++) {
    $row = [int][Math]::Floor($k / 5)
    $col = $k % 5
    $prop = "matrix$row$col"
    $m.$prop = [float]$v[$k]
  }
  return $m
}

# Scale the 3x3 colour block of a matrix (indices 0-14 minus the offset column) and leave the
# offsets and alpha alone. Used to trim ONE over-bright source without touching $PAPER, which
# the other three plates share.
function Scale-Color([double[]]$m, [double]$k) {
  $r = [double[]]$m.Clone()
  for ($i = 0; $i -lt 15; $i++) {
    if (($i % 5) -ne 4) { $r[$i] = $m[$i] * $k }
  }
  return ,$r
}

function New-Bmp([int]$w, [int]$h) {
  $b = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  # PixelOffsetMode.Half keeps bicubic from sampling outside the source rect. (Graphics.WrapMode
  # is the textbook fix but this .NET build refuses the assignment; a 1px fringe on a heavily
  # blurred full-bleed background is not worth chasing.)
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  # return an object, not an array: PowerShell flattens returned arrays, so $r[0] / $r[1]
  # would land on whatever the enumerator felt like
  return [PSCustomObject]@{ Bmp = $b; Gfx = $g }
}

# Crop + blur + tone + veil + encode. $keep is the fraction of the source HEIGHT kept, and
# $cropTop the fraction dropped from the top, so a frame can be taken from the middle of a
# photo (the hero wants the band between the cloud and the car park). $veilTop, when > 0,
# lays a vertical gradient of $veilColor over the top $veilTop of the OUTPUT frame, opaque at
# row 0 and reaching zero at $veilTop -- this is the first screen's sky dissolve, see below.
function Add-SkyVeil([System.Drawing.Graphics]$g, [int]$w, [int]$h, [double]$frac,
                     [System.Drawing.Color]$c) {
  if ($frac -le 0) { return }
  $vh = [int][Math]::Max(1, [Math]::Round($h * $frac))
  $rect = New-Object System.Drawing.Rectangle(0, 0, $w, $vh)
  # smoothstep, not linear: a linear ramp has a slope kink where it meets the flat page
  # colour above it, and a kink at that boundary is exactly what reads as a horizontal bar.
  # Piecewise linear over 9 stops; the first one (255 -> 244 across an eighth of the span)
  # is what makes the entry slope close enough to zero.
  $alphas = @(255, 244, 215, 174, 128, 81, 40, 11, 0)
  $positions = @(0.0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1.0)
  $n = $alphas.Count
  $els = New-Object 'System.Drawing.Color[]' $n
  $pos = New-Object 'System.Single[]' $n
  for ($k = 0; $k -lt $n; $k++) {
    $els[$k] = [System.Drawing.Color]::FromArgb([int]$alphas[$k], $c.R, $c.G, $c.B)
    $pos[$k] = [single]$positions[$k]
  }
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend
  # The public property is Colors, not Elements (Elements is the internal field name the
  # C# docs show); assigning it throws PropertyAssignmentException. Count is a getter that
  # mirrors Colors.Length, so it must not be assigned either.
  $blend.Colors = $els
  $blend.Positions = $pos
  $lgb = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect, $els[0], $els[($n - 1)], [System.Drawing.Drawing2D.LinearGradientMode]::Vertical)
  $lgb.InterpolationColors = $blend
  $g.FillRectangle($lgb, $rect)
  $lgb.Dispose()
}

# Phone resamples. Until 2026-11-15 these four were baked by hand, so `npm run bg:build`
# silently left them behind: the desktop plates got a new grade while the <=720px variants
# still shipped the old near-black ones (measured: hero-deep-sm meanL 37.2 vs the new
# desktop 59.5). Same grade, same crop, same veil as the desktop pass -- only the width
# differs -- so the two can never drift apart again. Downscale from the FINISHED desktop
# file (not the original) to keep the byte cost low and the pixels identical in tone.
#   hero  -> 1800px (site.css --hero-img-sm), drawer -> 1280px (--plate-img-sm)
function Resample([string]$srcFile, [string]$outFile, [int]$w, [long]$quality,
                  [System.Drawing.Color]$edgeVeil = [System.Drawing.Color]::Empty, [int]$edgeRows = 0) {
  $img = [System.Drawing.Image]::FromFile($srcFile)
  try {
    $h = [int][Math]::Round($img.Height * ($w / [double]$img.Width))
    $bmp = New-Bmp $w $h
    $bmp.Gfx.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)))
    # Top edge veil (2026-11-17, phone screenshot showed a horizontal line): downscale + JPEG
    # leaves ringing on row 0 -- light hero-sm top row measured 225,228,233 vs page 242,245,249,
    # 17 levels apart -- and CSS pins row 0 to the band top, so phones read a bar. Overwrite the
    # top row with the page colour and fade it out linearly across edgeRows: both sides match.
    # Only touches the opaque top of the sky veil, never the mountain. Deep hero-sm is idempotent.
    if ($edgeRows -gt 0) {
      $er = New-Object System.Drawing.Rectangle(0, 0, $w, $edgeRows)
      $c0 = [System.Drawing.Color]::FromArgb(255, $edgeVeil)
      $c1 = [System.Drawing.Color]::FromArgb(0, $edgeVeil)
      $eb = New-Object System.Drawing.Drawing2D.LinearGradientBrush($er, $c0, $c1,
        [System.Drawing.Drawing2D.LinearGradientMode]::Vertical)
      $bmp.Gfx.FillRectangle($eb, $er)
      $eb.Dispose()
    }
    $bmp.Gfx.Dispose()
    $p = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
      [System.Drawing.Imaging.Encoder]::Quality, $quality)
    $bmp.Bmp.Save($outFile, $codec, $p)
    $bmp.Bmp.Dispose(); $p.Dispose()
    Write-Output ("out {0} {1}x{2} {3:N0} KB" -f (Split-Path -Leaf $outFile), $w, $h,
      ((Get-Item $outFile).Length / 1KB))
  }
  finally { $img.Dispose() }
}

function Bake($img, [string]$out, [double[]]$matrix, [System.Drawing.Color]$veil, [double]$veilA,
              [int]$blur = $BLUR_DRAWER, [double]$keep = 1.0, [int]$w = $W,
              [double]$cropTop = 0.0, [double]$veilTop = 0.0,
              [System.Drawing.Color]$veilTopColor = $INK_LIGHT) {
  $y0 = [int][Math]::Round($img.Height * $cropTop)
  $srcH = [int][Math]::Round($img.Height * $keep) - $y0
  $ratio = $w / $img.Width
  $h = [int][Math]::Round($srcH * $ratio)
  $sw = [int][Math]::Max(2, [Math]::Round($w / $blur))
  $sh = [int][Math]::Max(2, [Math]::Round($h / $blur))

  $t1 = New-Bmp $w $h
  $srcRect = New-Object System.Drawing.Rectangle(0, $y0, $img.Width, $srcH)
  $t1.Gfx.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, $w, $h)), $srcRect,
    [System.Drawing.GraphicsUnit]::Pixel)

  $t2 = New-Bmp $sw $sh
  $t2.Gfx.DrawImage($t1.Bmp, (New-Object System.Drawing.Rectangle(0, 0, $sw, $sh)))
  $t1.Gfx.Dispose(); $t2.Gfx.Dispose()

  $t3 = New-Bmp $w $h
  $ia = New-Object System.Drawing.Imaging.ImageAttributes
  $ia.SetColorMatrix((New-Matrix $matrix))
  $dest = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
  $t3.Gfx.DrawImage($t2.Bmp, $dest, 0, 0, $t2.Bmp.Width, $t2.Bmp.Height,
    [System.Drawing.GraphicsUnit]::Pixel, $ia)
  if ($veilA -gt 0) {  # the theme veil is load bearing: text has to stand on top of it
    $br = New-Object System.Drawing.SolidBrush(
      [System.Drawing.Color]::FromArgb([int][Math]::Round($veilA * 255), $veil))
    $t3.Gfx.FillRectangle($br, $dest)
    $br.Dispose()
  }
  Add-SkyVeil $t3.Gfx $w $h $veilTop $veilTopColor
  $ia.Dispose(); $t3.Gfx.Dispose()
  $t1.Bmp.Dispose(); $t2.Bmp.Dispose()
  $t3.Bmp.Save($out, $codec, $ep); $t3.Bmp.Dispose()
  Write-Output ("out {0} {1}x{2} {3:N0} KB" -f (Split-Path -Leaf $out), $w, $h,
    ((Get-Item $out).Length / 1KB))
}

# deep: desaturate with blue weighted highest, red lowest, land between 0.4 and 0.8
$COLD = @(
  0.10, 0.15, 0.20, 0, 0,
  0.25, 0.35, 0.45, 0, 0,
  0.05, 0.10, 0.15, 0, 0,
  0.00, 0.00, 0.00, 1, 0,
  0.010, 0.015, 0.030, 0, 1
)
# paper: warm dry-plate sepia (R > G > B), offset lifted toward the paper colour
$SEPIA = @(
  0.30, 0.26, 0.20, 0, 0,
  0.59, 0.52, 0.41, 0, 0,
  0.15, 0.13, 0.10, 0, 0,
  0.00, 0.00, 0.00, 1, 0,
  0.12, 0.10, 0.07, 0, 1
)

# first-screen grade, COOL. The author does not want the old cream/beige direction, so red is
# pulled down hard (0.72 diagonal) and blue is kept near unity -- the photo's own warm horizon
# glow turns steel-blue instead of cream. White in -> (0.76, 0.90, 1.02) = blue-dominant;
# black in -> (0.01, 0.03, 0.06) = cool shadow, NOT lifted toward paper.
$HERO = @(
  0.72, 0.03, 0.00, 0, 0,
  0.03, 0.80, 0.04, 0, 0,
  0.00, 0.04, 0.92, 0, 0,
  0.00, 0.00, 0.00, 1, 0,
  0.01, 0.03, 0.06, 0, 1
)

# Dark first screen. It used to reuse plate-bg-deep.jpg -- the drawer's plate1-derived night
# surface -- so the two themes showed two DIFFERENT mountains, and the dark strip's top edge
# only "almost" matched --ink-0 (the note claimed #090E14, 1.07:1; after a re-bake it drifted
# to #101922 / 1.17:1, and with no ramp under it that hard edge reads as a horizon bar).
# Now it is the SAME frame as the light hero: one source ($full), one crop, one sky dissolve,
# only the grade and the veil colour differ. Keeping $HERO's hue keeps the ridge readable and
# the mountain recognisable; scaling the offset as well puts pure black back on --ink-0
# (#020204) instead of the #030810 an offset left behind. Retune:  DEEP_HERO_K=0.4 npm run bg:build
# 2026-11-15 (author: "the whole thing reads too black"): 0.32 -> 0.5.
# At 0.32 the shipped dark hero measured meanL 37.3 with 58.2% of pixels under level 40 --
# the mountain was a black silhouette and the sky above it was pure page colour. 0.5 keeps
# the same cool grade and the same ridge, but the snow and rock get their tones back.
$DEEP_HERO_K = 0.5
if ($env:DEEP_HERO_K) { $DEEP_HERO_K = [double]$env:DEEP_HERO_K }
$HERO_DEEP = Scale-Color $HERO $DEEP_HERO_K
$HERO_DEEP[20] = [double]$HERO[20] * $DEEP_HERO_K
$HERO_DEEP[21] = [double]$HERO[21] * $DEEP_HERO_K
$HERO_DEEP[22] = [double]$HERO[22] * $DEEP_HERO_K

# First-screen frame, in source rows of the hero original (6000x3470). Measured, not guessed:
# the summit tip sits at row 1120 (read off a gridded render at 25px), the dark cloud band ends
# near row 250, and the car park starts below row 2600.
#   700  -- top of the frame. CSS pins this row to the strip's top edge (background-position
#          50% 0), so the veil's opaque start is ALWAYS the boundary. Before this, `cover` with
#          a percentage position moved the boundary anywhere from source row 0 to 930 depending
#          on viewport, which is why no fixed CSS fade could ever have matched the page colour.
#   1120 -- summit. The sky veil reaches alpha 0 exactly here, so the mountain carries no veil.
#   2560 -- bottom of the frame.
$HERO_TOP = 700
$HERO_SUMMIT = 1120
$HERO_BOTTOM = 2560

# PAPER = the same hue curve as $HERO (R pulled, B high) with the diagonal raised to
# 1.15/1.20/1.25 and NO black offset. The author picked this grade off a rendered comparison;
# the baseline numbers (meanL 115.7, std 53.2, 0.64% highlights clipped on plate1) were measured
# on the old plate-bg-paper1.jpg while plate1 still sat in the light rotation. plate1 left the
# rotation on 2026-11-07 (its source keeps baking the dark deep plate), so after an edit here
# re-measure the shipped plate-bg-paper4.jpg and record what you get instead of trusting these.
# It is deliberately NOT applied to $HERO: the first screen's mountain base is the dark anchor
# the whole top/bottom-split fix rests on, and a 1.2x gain lifts it back toward the sky's own tone.
# Same hue family, different brightness -- not the old cool/beige split, which was a hue
# inversion and IS what made the two halves look like different sites.
$PAPER = @(
  1.15, 0.03, 0.00, 0, 0,
  0.03, 1.20, 0.04, 0, 0,
  0.00, 0.04, 1.25, 0, 0,
  0.00, 0.00, 0.00, 1, 0,
  0.00, 0.00, 0.00, 0, 1
)

# The author asked for full resolution with no extra compression, so the hero is NOT downscaled
# to $W -- it keeps the source's own width and only gets the grade above. blur=1 means the
# shrink/scale pair is 1:1, i.e. no blur at all.
$QUALITY_HERO = 90

# The drawer may use a DIFFERENT photo from the hero -- that is the author's design.
# Since 2026-11-07 the light drawer holds ONE plate (plate4); plate1 only bakes the deep surface.
# The fold leak that made me collapse these was a layering bug, not a subject conflict: the
# fixed drawer layer also lives behind the hero, so the hero now paints an opaque floor
# (see HorizonHero .hero background) and the two photos meet only AT the fold, never through it.
#
# Source names are ASCII now (plates-src/ holds copies of 1/'s photos renamed to hero.jpg /
# plate1.jpg / plate4.jpg; article cover originals live with their rolls as
# content/posts/<slug>/cover-src.jpg), so the defaults below are safe to keep in this file --
# PowerShell 5.1 decodes .ps1 with the ANSI codepage, and a Chinese literal here once silently
# swallowed the following statement: the script "succeeded" while producing one file short.
# plate3.jpg moved to photos-src/ (the pending-photo area) on 2026-11-07 when the carousel retired.
# Override without editing:  SRC_HERO=plate4.jpg SRC_PLATE=plate4.jpg npm run bg:build
# $SourceName / $SourcePlate split: hero is the first screen; plate1 now feeds ONLY the dark
# drawer bake (plate-bg-deep) -- the light drawer is a single paper4 with no slide to swap.
$SourceName = if ($env:SRC_HERO) { $env:SRC_HERO } else { 'hero.jpg' }
$SourcePlate = if ($env:SRC_PLATE) { $env:SRC_PLATE } else { 'plate1.jpg' }
if (-not (Test-Path (Join-Path $SrcDir $SourcePlate))) { throw "drawer source '$SourcePlate' not in 1/" }

$full = [System.Drawing.Image]::FromFile($src.FullName)
$plate = [System.Drawing.Image]::FromFile((Join-Path $SrcDir $SourcePlate))
try {
  Write-Output ("src px {0}x{1} / plate {2} {3}x{4} blur {5}" -f `
    $full.Width, $full.Height, $SourcePlate, $plate.Width, $plate.Height, $BLUR_DRAWER)
  # The veil on the paper plates is GONE (it was 0.42 of the page colour, flat over the whole
  # frame). That wash -- not the blur -- is what made them read as grey film: the top row measured
  # #75849A against a #F2F5F9 page, 3.4:1 apart. Legibility is handed back to the cards and the
  # --_sky-mask dark band instead. The deep plate KEEPS its 0.62 veil for now: in the night theme
  # that wash is what the dark identity stands on, and lifting it would put #f4f1ea text on a
  # mid-tone photo. Flagged, not silently kept -- see the report.
  # 2026-11-15: veil 0.62 -> 0.42 and the wash colour lifted to the new --ink-0.
  # The shipped deep drawer measured meanL 23.5 with 96.8% of pixels under level 40 -- nearly
  # a black rectangle, which is half of "the whole thing reads too black". The 0.62 wash was
  # kept back when legibility depended on it; today body copy sits on cards and .en-head
  # (>=5.98:1 measured), so the plate is scenery and can afford to show its own tones.
  Bake $plate (Join-Path $OutDir 'plate-bg-deep.jpg') $COLD $INK_DEEP 0.42
  # The drawer used to run $SEPIA, so one photo was cool-blue above the fold and beige below it
  # -- that split IS the "top and bottom don't belong together" complaint, not a taste issue.
  # It now runs $PAPER: same hue curve as the hero's $HERO, brighter diagonal, no black offset.
  # See the $PAPER block for why the two are not simply the same matrix.
  # One bake pass: the dark drawer surface from $SourcePlate (plate1), the light drawer from
  # plate4. Paper numbering is the SOURCE number, not a slot index -- plate2 went to article 3
  # (content/posts/writing-and-uploading/cover-src.jpg, read only by build_post_covers.ps1),
  # plate5 was deleted on request, plate3 moved to photos-src/ for later use (2026-11-07).
  foreach ($n in @('plate4.jpg')) {
    $idx = $n.Substring(5, 1)
    $imgN = [System.Drawing.Image]::FromFile((Join-Path $SrcDir $n))
    Write-Output ("paper{0} <- {1}" -f $idx, $n)
    Bake $imgN (Join-Path $OutDir ("plate-bg-paper{0}.jpg" -f $idx)) $PAPER `
      ([System.Drawing.Color]::FromArgb(242, 245, 249)) 0.0
    $imgN.Dispose()
  }
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$QUALITY_HERO)
  Bake $full (Join-Path $OutDir 'plate-hero.jpg') $HERO ([System.Drawing.Color]::FromArgb(0, 0, 0)) 0.0 1 `
    -w $full.Width -keep ($HERO_BOTTOM / $full.Height) -cropTop ($HERO_TOP / $full.Height) `
    -veilTop (($HERO_SUMMIT - $HERO_TOP) / [double]($HERO_BOTTOM - $HERO_TOP))
  # The dark first screen: identical source, crop and sky dissolve. veilTopColor must be the
  # dark --ink-0 (#0b0e16 since 2026-11-15) here, not the $INK_LIGHT default, or row 0 lands on
  # the light page colour and the strip pops. One $full, so the ridge polyline in
  # src/lib/ridge.js is shared. Keep this in step with site.css --ink-0 in the deep block.
  Bake $full (Join-Path $OutDir 'plate-hero-deep.jpg') $HERO_DEEP ([System.Drawing.Color]::FromArgb(0, 0, 0)) 0.0 1 `
    -w $full.Width -keep ($HERO_BOTTOM / $full.Height) -cropTop ($HERO_TOP / $full.Height) `
    -veilTop (($HERO_SUMMIT - $HERO_TOP) / [double]($HERO_BOTTOM - $HERO_TOP)) `
    -veilTopColor $INK_DEEP
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]$QUALITY)
}
finally {
  $full.Dispose()
  $plate.Dispose()
  [System.GC]::Collect()
}

# Phone variants, from the finished desktop files (see Resample above). Quality 82: these are
# 1800/1280px wide and already carry a runtime 12px blur on the drawer, so the old 72 was
# leaving visible blocks in the hero's sky gradient at phone width.
# Both hero phone variants get an edge veil (see Resample edgeVeil): 6 rows at 1800 wide is
# about 20 desktop px, inside the opaque top of the sky veil. Colour must equal site.css --ink-0
# in each theme ($INK_LIGHT / $INK_DEEP).
Resample (Join-Path $OutDir 'plate-hero.jpg') (Join-Path $OutDir 'plate-hero-sm.jpg') 1800 82 $INK_LIGHT 6
Resample (Join-Path $OutDir 'plate-hero-deep.jpg') (Join-Path $OutDir 'plate-hero-deep-sm.jpg') 1800 82 $INK_DEEP 6
Resample (Join-Path $OutDir 'plate-bg-paper4.jpg') (Join-Path $OutDir 'plate-bg-paper4-sm.jpg') 1280 78
Resample (Join-Path $OutDir 'plate-bg-deep.jpg') (Join-Path $OutDir 'plate-bg-deep-sm.jpg') 1280 78
