# Ham preparat fotoğraflarını (data\histo; tools\histo-download.mjs indirir) uygulama için hazırlar: gerekirse kırpar,
# uzun kenarı en çok 1600 px olacak biçimde küçültür, JPEG (kalite 82) olarak app\public\models\histo altına yazar.
# Ayrıca işaret yerlerini okumak için her resmin %10 aralıklı koordinat ızgaralı bir kopyasını
# data\work\heart-micro\grid altına yazar. Yalnız Windows (System.Drawing); kurulum gerektirmez.
# Çalıştırma (depo kökünde): powershell -ExecutionPolicy Bypass -File app\tools\histo-process.ps1 [-Only <ön ekler>] [-Grid <klasör>]
#   -Only 'pro-,br-'              yalnız adı bu ön eklerle başlayan işler (öteki fotoğraflar yeniden yazılmaz)
#   -Grid data\work\micro\grid    ızgaralı kopyaların klasörü (varsayılan: data\work\heart-micro\grid)
param([string]$Only = '', [string]$Grid = 'data\work\heart-micro\grid')
Add-Type -AssemblyName System.Drawing
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$src = Join-Path $root 'data\histo'
$dst = Join-Path $root 'app\public\models\histo'
$grid = Join-Path $root $Grid
New-Item -ItemType Directory -Force $dst, $grid | Out-Null
# ad = @(kaynak, kırpma x, y, genişlik, yükseklik) ; kırpma 0,0,0,0: bütün resim
$jobs = [ordered]@{
  'myo-he'        = @('myo-cross.jpg', 0, 0, 0, 0)
  'myo-eh'        = @('myo-long.jpg', 0, 0, 0, 0)
  'skeletal'      = @('skeletal.jpg', 0, 0, 0, 0)
  'smooth'        = @('smooth.jpg', 0, 0, 0, 0)
  'glanzstreifen' = @('glanzstreifen.jpg', 0, 0, 0, 0)
  'purkinje'      = @('purkinje.jpg', 226, 908, 1296, 796)
  'sa-node'       = @('sa-node.jpg', 0, 0, 0, 0)
  'lipofuscin'    = @('lipofuscin.jpg', 231, 683, 1436, 1065)
  'sarcomere-tem' = @('sarcomere-tem.jpg', 0, 0, 0, 0)
  'mi-necrosis'   = @('mi-necrosis.jpg', 0, 0, 0, 0)
  'mi-neutrophils'= @('mi-neutrophils.jpg', 0, 0, 0, 0)
  'mi-granulation'= @('mi-granulation.jpg', 0, 0, 0, 0)
  'mi-scar'       = @('mi-scar.jpg', 0, 0, 0, 0)
  # prostat (mikro modu)
  'pro-normal'    = @('pro-normal.jpg', 0, 0, 0, 0)
  'pro-epithel'   = @('pro-epithel.jpg', 0, 0, 0, 0)
  'pro-amylacea'  = @('pro-amylacea.jpg', 0, 0, 0, 0)
  'pro-bph'       = @('pro-bph.jpg', 0, 0, 0, 0)
  'pro-ca'        = @('pro-ca.jpg', 0, 0, 0, 0)
  'pro-ihc'       = @('pro-ihc.jpg', 0, 0, 0, 0)
  # beyin (Mikro sekmesi)
  'br-cortex'     = @('br-cortex.jpg', 0, 0, 0, 0)
  'br-pyramidal'  = @('br-pyramidal.jpg', 0, 0, 0, 0)
  'br-astro'      = @('br-astro.jpg', 0, 0, 0, 0)
  'br-myelin'     = @('br-myelin.jpg', 0, 0, 0, 0)
  'br-microglia'  = @('br-microglia-2.jpg', 0, 0, 0, 0)
  'br-cerebellum' = @('br-cerebellum.jpg', 0, 0, 0, 0)
  'br-purkinje'   = @('br-purkinje.jpg', 0, 0, 0, 0)
  'br-synapse'    = @('br-synapse.png', 0, 0, 0, 0)
  'br-choroid'    = @('br-choroid.jpg', 0, 0, 0, 0)
  # böbrek (mikro modu): beyaz kenarlar ve çok panelli şekillerin gereksiz panelleri kırpılır
  'kid-cortex'    = @('kid-cortex.jpg', 0, 0, 0, 0)
  'kid-papilla'   = @('kid-papilla.jpg', 60, 0, 1780, 1220)
  'kid-pas'       = @('kid-pas.jpg', 0, 0, 0, 0)
  'kid-nierenrinde' = @('kid-corpuscle-3.jpg', 0, 0, 0, 0)
  'kid-crescent'  = @('kid-patho-crescent.jpg', 260, 0, 1460, 1280)
  'kid-tubules'   = @('kid-tubules.jpg', 270, 0, 1530, 1280)
  'kid-medulla'   = @('kid-medulla-2.jpg', 0, 0, 0, 0)
  'kid-tem'       = @('kid-tem.jpg', 465, 12, 942, 772)
  'kid-sem'       = @('kid-sem.gif', 0, 0, 0, 0)
  'kid-efface'    = @('kid-patho-efface.jpg', 5, 38, 1005, 362)
  'kid-jga'       = @('kid-jga-2.jpg', 0, 0, 0, 0)
  # akciğer (mikro modu)
  'lung-overview'   = @('lung-overview.jpg', 0, 0, 0, 0)
  'lung-trachea'    = @('lung-trachea-2.png', 0, 0, 0, 0)
  'lung-epithel'    = @('lung-epithel.jpg', 0, 0, 0, 0)
  'lung-bronchus'   = @('lung-bronchus-3.jpg', 0, 0, 0, 0)
  'lung-bronchiole' = @('lung-bronchiole.jpg', 0, 0, 0, 0)
  'lung-acinus'     = @('lung-acinus.jpg', 0, 0, 0, 0)
  'lung-alveoli'    = @('lung-alveoli.jpg', 0, 0, 0, 0)
  'lung-tem'        = @('lung-tem.jpg', 0, 0, 0, 0)
  'lung-emphysema'  = @('lung-patho-emphysema.jpg', 0, 0, 0, 0)
  'lung-asthma'     = @('lung-patho-asthma.jpg', 0, 0, 0, 0)
  'lung-pneumonia'  = @('lung-patho-pneumonia.jpg', 0, 0, 0, 0)
  'lung-fibrosis'   = @('lung-patho-fibrosis.jpg', 0, 0, 0, 0)
  # karaciğer ve safra kesesi (2026-12-03)
  'liv-lobule'      = @('liv-lobule.jpg', 0, 0, 1024, 732)   # alttaki yazı şeridi ("Pig liver 40X 3DHAM.COM", tarih) kırpılır
  'liv-central'     = @('liv-central.jpg', 0, 0, 0, 0)
  'liv-triad'       = @('liv-triad.jpg', 0, 0, 0, 0)
  'liv-sinusoid'    = @('liv-sinusoid.jpg', 0, 0, 0, 0)
  'liv-hepatocyte'  = @('liv-hepatocyte.jpg', 0, 0, 0, 0)
  'gb-wall'         = @('gb-wall.jpg', 0, 0, 0, 0)
  'gb-ras'          = @('gb-ras.jpg', 0, 0, 0, 0)
  'liv-steatosis'   = @('liv-steatosis.jpg', 0, 0, 0, 0)
  'liv-steatohep'   = @('liv-steatohep.jpg', 0, 0, 0, 0)
  'liv-hepatitis'   = @('liv-hepatitis.jpg', 0, 0, 0, 0)
  'liv-cirrhosis'   = @('liv-cirrhosis.jpg', 0, 0, 0, 0)
  'liv-cholestasis' = @('liv-cholestasis.jpg', 0, 0, 0, 0)
  'liv-congestion'  = @('liv-congestion.jpg', 0, 0, 0, 0)
  'liv-hcc'         = @('liv-hcc.jpg', 0, 0, 0, 0)
  # sindirim kanalı ve pankreas (2026-12-04); kırpma değerleri indirilen 1920 px kopyaya göre
  'gut-esophagus'   = @('gut-esophagus.jpg', 0, 0, 0, 0)          # okülerden telefon çekimi, daire çevresindeki siyah kenar kalır
  'gut-fundus'      = @('gut-fundus.jpg', 0, 200, 1920, 1080)      # üstteki boş beyaz alan kırpılır
  'gut-parietal'    = @('gut-parietal.jpg', 0, 0, 1077, 665)       # sağ alttaki oküler göstergesi (ok) kırpılır
  'gut-pylorus'     = @('gut-pylorus.jpg', 575, 0, 1345, 1440)     # sol üstteki oküler göstergesi (ok) kırpılır
  'gut-brunner'     = @('gut-brunner.jpg', 0, 0, 1920, 1195)       # alttaki oküler göstergesi (ok) kırpılır
  'gut-villus'      = @('gut-villus.jpg', 0, 0, 0, 0)
  'gut-paneth'      = @('gut-paneth.jpg', 0, 0, 0, 0)
  'gut-peyer'       = @('gut-peyer.jpg', 340, 190, 1330, 920)      # biyopsinin çevresindeki boş beyaz alan kırpılır
  'gut-colon'       = @('gut-colon.jpg', 0, 0, 0, 0)
  # 'gut-appendix'  = @('gut-appendix.jpg', 470, 0, 1220, 1079)    # ÇIKARILDI (2026-12-04): bulanık oküler telefon çekimi; lenf follikülleri seçilmiyor, ortadaki koyu kırmızı kitle kan; organ fotoğraftan doğrulanamıyor
  # 'gut-appendix'  = @('gut-appendix-3.jpg', 0, 0, 0, 0)        # YEDEK DE ÇIKARILDI (2026-12-04, bağımsız denetçinin önerisi): ilk aday gibi bulanık, hücre düzeyinde hiçbir şey seçilmiyor, işaretlerin hepsi renk ve sıra tahmini. Eski not: Commons "Appndix histology.jpg", okülerden telefon çekimi; yuvarlak görüş alanı resmin üst ve alt kenarına değiyor, siyah köşeler kırpılırsa doku kesilir: bütün resim (siyah alan kalır)
  'gut-anal'        = @('gut-anal.jpg', 0, 0, 0, 0)
  'gut-acinus'      = @('gut-acinus.jpg', 0, 0, 0, 0)
  'gut-islet'       = @('gut-islet.jpg', 0, 0, 0, 0)
  'gut-barrett'     = @('gut-barrett.jpg', 0, 300, 1920, 1387)     # üstteki boş alan (ve tarama çizgisi) kırpılır
  'gut-gastritis'   = @('gut-gastritis.jpg', 0, 0, 0, 0)
  # 'gut-ulcer'     = @('gut-ulcer.jpg', 0, 360, 1920, 920)        # ÇIKARILDI (2026-12-04): "ülser kenarı" diye geçiyor ama ülserin katları (fibrinoid nekroz, granülasyon dokusu, MM'deki kopukluk) seçilmiyor
  'gut-ulcer'       = @('gut-ulcer-3.jpg', 320, 0, 1160, 1440)     # YEDEK (2026-12-04): Commons "Erosive gastric ulcer.jpg"; soldaki ve sağdaki boş alan kırpılır (soldaki siyah toz kümesi ve sol alt köşedeki küçük, kopuk, ne olduğu seçilmeyen doku parçası da dışarıda kalır); doku şeridi üst ve alt kenara değiyor
  'gut-celiac'      = @('gut-celiac.jpg', 0, 0, 0, 0)
  'gut-crohn'       = @('gut-crohn.jpg', 0, 0, 0, 0)
  'gut-colitis'     = @('gut-colitis.jpg', 0, 0, 0, 0)
  'gut-adenoma'     = @('gut-adenoma.jpg', 0, 0, 0, 0)
  'gut-pancreatitis'= @('gut-pancreatitis.jpg', 0, 0, 0, 0)
}
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
function Save-Jpeg($bmp, $path, $q) {
  $p = New-Object System.Drawing.Imaging.EncoderParameters 1
  $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$q)
  $bmp.Save($path, $enc, $p)
}
$prefixes = @($Only.Split(',') | Where-Object { $_ })
foreach ($k in $jobs.Keys) {
  if ($prefixes.Count -and -not ($prefixes | Where-Object { $k.StartsWith($_) })) { continue }
  $j = $jobs[$k]
  $img = [System.Drawing.Image]::FromFile((Join-Path $src $j[0]))
  $cx = $j[1]; $cy = $j[2]; $cw = $j[3]; $ch = $j[4]
  if ($cw -eq 0) { $cx = 0; $cy = 0; $cw = $img.Width; $ch = $img.Height }
  $scale = [Math]::Min(1.0, 1600.0 / [Math]::Max($cw, $ch))
  $w = [int][Math]::Round($cw * $scale); $h = [int][Math]::Round($ch * $scale)
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($img, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), (New-Object System.Drawing.Rectangle $cx, $cy, $cw, $ch), [System.Drawing.GraphicsUnit]::Pixel)
  $g.Dispose()
  $out = Join-Path $dst ($k + '.jpg')
  Save-Jpeg $bmp $out 82
  # ızgaralı kopya
  $g2 = [System.Drawing.Graphics]::FromImage($bmp)
  $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(170, 0, 255, 255)), 1
  $pen5 = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(220, 255, 255, 0)), 2
  $font = New-Object System.Drawing.Font 'Arial', ([Math]::Max(10, $w / 110)), ([System.Drawing.FontStyle]::Bold)
  $bg = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(190, 0, 0, 0))
  $fg = [System.Drawing.Brushes]::White
  for ($i = 1; $i -lt 10; $i++) {
    $x = [int]($w * $i / 10); $y = [int]($h * $i / 10)
    $pn = $pen; if ($i -eq 5) { $pn = $pen5 }
    $g2.DrawLine($pn, $x, 0, $x, $h); $g2.DrawLine($pn, 0, $y, $w, $y)
    $t = '.' + $i
    $sz = $g2.MeasureString($t, $font)
    $g2.FillRectangle($bg, $x + 2, 2, $sz.Width, $sz.Height); $g2.DrawString($t, $font, $fg, $x + 2, 2)
    $g2.FillRectangle($bg, 2, $y + 2, $sz.Width, $sz.Height); $g2.DrawString($t, $font, $fg, 2, $y + 2)
  }
  $g2.Dispose()
  Save-Jpeg $bmp (Join-Path $grid ($k + '.jpg')) 80
  $bmp.Dispose(); $img.Dispose()
  '{0,-16} {1}x{2}  {3} KB' -f $k, $w, $h, [int]((Get-Item $out).Length / 1024)
}
'toplam: {0} KB' -f [int]((Get-ChildItem $dst -Filter *.jpg | Measure-Object Length -Sum).Sum / 1024)
