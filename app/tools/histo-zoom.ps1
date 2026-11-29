# Bir preparat fotoğrafının bir bölgesini büyütür (işaret yerlerini yakından görmek için); ızgara çizgileri resmin bütünündeki
# oranlarla (0..1) etiketlenir. Kullanım: powershell -File histo-zoom.ps1 <ad> <x0> <y0> <x1> <y1> [işaretler: "x,y;x,y"] [-Grid <klasör>] [-As <ad>]
param([string]$name, [double]$x0, [double]$y0, [double]$x1, [double]$y1, [string]$marks = '', [string]$Grid = 'data\work\heart-micro\grid', [string]$As = '')
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$img = [System.Drawing.Image]::FromFile((Join-Path $root "app\public\models\histo\$name.jpg"))
$sx = [int]($img.Width * $x0); $sy = [int]($img.Height * $y0); $sw = [int]($img.Width * ($x1 - $x0)); $sh = [int]($img.Height * ($y1 - $y0))
$scale = [Math]::Min(1500.0 / $sw, 1000.0 / $sh)
$w = [int]($sw * $scale); $h = [int]($sh * $scale)
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), (New-Object System.Drawing.Rectangle $sx, $sy, $sw, $sh), [System.Drawing.GraphicsUnit]::Pixel)
$pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(150, 0, 255, 255)), 1
$font = New-Object System.Drawing.Font 'Arial', 11, ([System.Drawing.FontStyle]::Bold)
$bg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(190, 0, 0, 0))
$step = 0.05; if (($x1 - $x0) -le 0.26) { $step = 0.02 }
for ($v = [Math]::Ceiling($x0 / $step) * $step; $v -lt $x1; $v += $step) { $x = [int](($v - $x0) / ($x1 - $x0) * $w); $g.DrawLine($pen, $x, 0, $x, $h); $t = ('{0:0.00}' -f $v); $s = $g.MeasureString($t, $font); $g.FillRectangle($bg, $x + 2, 2, $s.Width, $s.Height); $g.DrawString($t, $font, [System.Drawing.Brushes]::White, $x + 2, 2) }
for ($v = [Math]::Ceiling($y0 / $step) * $step; $v -lt $y1; $v += $step) { $y = [int](($v - $y0) / ($y1 - $y0) * $h); $g.DrawLine($pen, 0, $y, $w, $y); $t = ('{0:0.00}' -f $v); $s = $g.MeasureString($t, $font); $g.FillRectangle($bg, 2, $y + 2, $s.Width, $s.Height); $g.DrawString($t, $font, [System.Drawing.Brushes]::White, 2, $y + 2) }
if ($marks) {
  $red = New-Object System.Drawing.Pen ([System.Drawing.Color]::Red), 3; $n = 1
  foreach ($m in $marks.Split(';')) { $p = $m.Split(','); $mx = [int](([double]$p[0] - $x0) / ($x1 - $x0) * $w); $my = [int](([double]$p[1] - $y0) / ($y1 - $y0) * $h); $g.DrawEllipse($red, $mx - 14, $my - 14, 28, 28); $g.DrawString([string]$n, $font, [System.Drawing.Brushes]::Yellow, $mx + 15, $my - 22); $n++ }
}
$g.Dispose()
if (-not $As) { $As = "zoom-$name" }
$out = Join-Path (Join-Path $root $Grid) "$As.jpg"
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Jpeg); $bmp.Dispose(); $img.Dispose()
"$out  ${w}x${h}"
