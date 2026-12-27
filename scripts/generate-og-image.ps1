# Generates the 1200x630 Open Graph image at public/og-image.png.
# Uses only Windows System.Drawing (no AI generation, no external assets
# beyond the repository's own icon PNG).
# Run from the repository root: powershell -File scripts/generate-og-image.ps1

Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$iconPath = Join-Path $root "public\icon-512.png"
$outPath = Join-Path $root "public\og-image.png"

$width = 1200
$height = 630
$bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

function New-Color([string]$hex, [int]$alpha = 255) {
  $r = [Convert]::ToInt32($hex.Substring(1, 2), 16)
  $gg = [Convert]::ToInt32($hex.Substring(3, 2), 16)
  $b = [Convert]::ToInt32($hex.Substring(5, 2), 16)
  return [System.Drawing.Color]::FromArgb($alpha, $r, $gg, $b)
}

function New-RoundedPath([single]$x, [single]$y, [single]$w, [single]$h, [single]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

# Background: brand gradient (#1f1f23 -> #121215), diagonal like the logo SVG.
$bgRect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
$bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
  $bgRect,
  (New-Color "#1f1f23"),
  (New-Color "#121215"),
  45.0
)
$g.FillRectangle($bgBrush, $bgRect)
$bgBrush.Dispose()

# Soft yellow glow in the top-right corner (subtle, flat-brand friendly).
$glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
$glowPath.AddEllipse(820, -220, 620, 620)
$glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
$glowBrush.CenterColor = New-Color "#EAB308" 30
$glowBrush.SurroundColors = @((New-Color "#EAB308" 0))
$g.FillPath($glowBrush, $glowPath)
$glowBrush.Dispose()
$glowPath.Dispose()

# Top accent bar.
$accentBrush = New-Object System.Drawing.SolidBrush((New-Color "#EAB308"))
$g.FillRectangle($accentBrush, 0, 0, $width, 10)
$accentBrush.Dispose()

# Brand icon.
$icon = [System.Drawing.Image]::FromFile($iconPath)
$iconRect = New-Object System.Drawing.Rectangle(84, 104, 224, 224)
$g.DrawImage($icon, $iconRect)
$icon.Dispose()

# Wordmark: Smart (white) + Reply (yellow).
$wordmarkFont = New-Object System.Drawing.Font("Segoe UI", 104, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$whiteBrush = New-Object System.Drawing.SolidBrush((New-Color "#FFFFFF"))
$yellowBrush = New-Object System.Drawing.SolidBrush((New-Color "#EAB308"))
$typo = [System.Drawing.StringFormat]::GenericTypographic
$smartSize = $g.MeasureString("Smart", $wordmarkFont, 2000, $typo)
$wordX = 344
$wordY = 118
$g.DrawString("Smart", $wordmarkFont, $whiteBrush, $wordX, $wordY, $typo)
$g.DrawString("Reply", $wordmarkFont, $yellowBrush, $wordX + $smartSize.Width - 4, $wordY, $typo)

# Tagline.
$tagFont = New-Object System.Drawing.Font("Segoe UI", 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$bodyBrush = New-Object System.Drawing.SolidBrush((New-Color "#E4E4E7"))
$g.DrawString("Turn Instagram comments into automatic DMs.", $tagFont, $bodyBrush, 344, 250, $typo)
$g.DrawString("Open source, self-hosted, built on the official Meta API.", $tagFont, $bodyBrush, 344, 296, $typo)

# Divider.
$dividerPen = New-Object System.Drawing.Pen((New-Color "#2A2A30"), 2)
$g.DrawLine($dividerPen, 84, 390, 1116, 390)
$dividerPen.Dispose()

# Feature chips.
$chipFont = New-Object System.Drawing.Font("Segoe UI", 26, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$chipLabels = @("Comment-to-DM", "Official Meta API", "Self-hosted")
$chipX = 84
$chipY = 432
$chipH = 62
foreach ($label in $chipLabels) {
  $textSize = $g.MeasureString($label, $chipFont, 2000, $typo)
  $chipW = [single]($textSize.Width + 58)
  $chipPath = New-RoundedPath $chipX $chipY $chipW $chipH 14
  $chipFill = New-Object System.Drawing.SolidBrush((New-Color "#1B1B1F"))
  $chipPen = New-Object System.Drawing.Pen((New-Color "#34343B"), 2)
  $g.FillPath($chipFill, $chipPath)
  $g.DrawPath($chipPen, $chipPath)
  $dotBrush = New-Object System.Drawing.SolidBrush((New-Color "#EAB308"))
  $g.FillEllipse($dotBrush, $chipX + 22, $chipY + 25, 12, 12)
  $g.DrawString($label, $chipFont, $bodyBrush, $chipX + 44, $chipY + 14, $typo)
  $chipFill.Dispose()
  $chipPen.Dispose()
  $dotBrush.Dispose()
  $chipPath.Dispose()
  $chipX += $chipW + 16
}

# Repo URL footer.
$smallFont = New-Object System.Drawing.Font("Segoe UI", 24, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$mutedBrush = New-Object System.Drawing.SolidBrush((New-Color "#A1A1AA"))
$g.DrawString("github.com/happyhunterdigital/SmartReply", $smallFont, $mutedBrush, 84, 548, $typo)

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

$mutedBrush.Dispose()
$smallFont.Dispose()
$bodyBrush.Dispose()
$tagFont.Dispose()
$yellowBrush.Dispose()
$whiteBrush.Dispose()
$wordmarkFont.Dispose()
$g.Dispose()
$bmp.Dispose()

Write-Output "Wrote $outPath"
