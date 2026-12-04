// Onaylanan preparat fotoğraflarını Wikimedia Commons'tan data/histo/ altına indirir (sahibin onayı:
// 2026-11-29, kalp: "indir ama d ye indir"; prostat ve beyin: "Evet, indir"). Büyük dosyalarda Commons'ın 1920 px küçültülmüş sürümü alınır. Her dosyanın
// yazarı, lisansı ve kaynak sayfası meta.json'a yazılır. İstekler aralıklıdır (Wikimedia hız sınırı).
// Çalıştırma (app/ içinde): node tools/histo-download.mjs   (var olan dosyalar yeniden indirilmez)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data/histo');
const UA = { 'User-Agent': 'Anatomi3D-atlas/1.0 (educational anatomy atlas; image download with attribution)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const FILES = [
  ['myo-long', 'Muscle Tissue Intercalated Discs in Cardiac Muscle (41931906821).jpg'],
  ['myo-cross', 'Muscle Tissue Cardiac Muscle (28184529378).jpg'],
  ['skeletal', 'Muscle Tissue Skeletal Muscle Fibers (28089114338).jpg'],
  ['smooth', 'Muscle Tissue Smooth (41894249481).jpg'],
  ['glanzstreifen', 'Glanzstreifen.jpg'],
  ['purkinje', 'Purkinje fibers 2.jpg'],
  ['sa-node', 'Sinoatrial node high mag.jpg'],
  ['lipofuscin', 'Myocardial lipofuscin (original).jpg'],
  ['sarcomere-tem', 'Human skeletal muscle tissue 1 - TEM.jpg'],
  ['mi-necrosis', 'Histopathology of coagulative necrosis of cardiomyocytes.jpg'],
  ['mi-neutrophils', 'Histopathology of neutrophil infiltration in myocardial infarction.jpg'],
  ['mi-granulation', 'Histopathology of granulation tissue with formation of microvessels in myocardial infarction.jpg'],
  ['mi-scar', 'Histopathology of dense fibrous scar replacing myocyte loss in myocardial infarction.jpg'],
  // prostat (adaylar ve gerekçeler: data/work/micro/photo-candidates.md)
  ['pro-normal', 'Histology of normal prostate.jpg'],
  ['pro-epithel', 'Prostate gland microanatomy, original.jpg'],
  ['pro-amylacea', 'Histology of a multilayered corpus amylaceous of the prostate, intermediate mag.jpg'],
  ['pro-bph', 'Nodular hyperplasia of the prostate.jpg'],
  ['pro-ca', 'Prostate cancer (1).jpg'],
  ['pro-ihc', 'PIN-4 staining of benign prostate gland and adenocarcinoma.jpg'],
  // beyin
  ['br-cortex', 'Visual (striate) cortex.jpg'],
  ['br-pyramidal', 'Pyramidal hippocampal neuron 40x.jpg'],
  ['br-astro', 'NP astrocyte GFAP.jpg'],
  ['br-myelin', 'LFB CNS cortex grey-white matter junction.jpg'],
  ['br-microglia-2', 'Microglial cells.tif'],   // ilk aday (NIH, kültür görüntüsü) indirilip bakıldı, kullanılmadı
  ['br-cerebellum', 'Cerebellum Cross Section (42040992062).jpg'],
  ['br-purkinje', 'Cerebellum Cross Section Purkinje Cells (42040995732).jpg'],
  ['br-synapse', 'Sinapsis Pre-Post.png'],
  ['br-choroid', 'Choroid plexus (human).jpg'],
  // böbrek (sahibin onayı: 2026-11-29 "Evet, indir"; adaylar data/work/micro/kidney/photo-candidates.md)
  // indirilip bakıldı, kullanılmadı: 'Lovely heart.jpg' (büyük olasılıkla gelişmekte olan böbrek), 'Kidney cortex (947 22)
  // Human.jpg', 'Juxtaglomerular cells.JPG' (yapı seçilmiyor), 'Mikroskopische Aufnahme eines Glomerulus in der
  // Schweineniere.jpg' (açıklamada kutup adı karışık), 'Kidney-medulla.JPG' (çok küçük büyütme)
  ['kid-cortex', 'Kidney-Cortex.JPG'],
  ['kid-corpuscle-3', 'Niere (1).jpg'],
  ['kid-pas', 'Renal corpuscle.jpg'],
  ['kid-tubules', 'Benign kidney -- intermed mag.jpg'],
  ['kid-medulla-2', 'Renal medulla.jpg'],
  ['kid-jga-2', 'Macula densa im Glomerulum einer Schweineniere.jpg'],
  ['kid-tem', 'Podocyte morphology.jpg'],
  ['kid-sem', 'Glomerulum of mouse kidney in Scanning Electron Microscope, magnification 5,000x.GIF'],
  ['kid-patho-crescent', 'Crescentic glomerulonephritis - high mag.jpg'],
  ['kid-patho-efface', 'Podocyte foot process effacement and podocyte loss resulting from adriamycin injury.jpg'],
  ['kid-papilla', 'Fetal kidney 23 weeks.jpg'],
  // akciğer (sahibin onayı 2026-12-01: "Evet, indir"; adaylar: data/work/micro/lung/photo-candidates.md)
  ['lung-overview', 'Normal lung (5414785258).jpg'],
  ['lung-trachea-2', 'Trachea (mammal) histology cross-section low mag.png'],   // Jpogi Trachea.JPG bulanıktı: yedek aday
  ['lung-epithel', 'Viacradový cylindrický epitel s riasinkami a pohárikovými bunkami, Respiratory epithelium.jpg'],
  ['lung-bronchus-3', 'Normal lung; bronchus (3661495488).jpg'],   // Jpogi Bronchi.JPG bulanıktı: yedek aday
  ['lung-bronchiole', 'Terminal bronchiole.JPG'],
  ['lung-acinus', 'Alveolar sac.JPG'],
  ['lung-alveoli', 'Normal lung Alveoli (3678762542).jpg'],
  ['lung-tem', 'Alveolar sac region of the lung - TEM.jpg'],
  ['lung-patho-emphysema', 'Histopathology of emphysema.jpg'],
  ['lung-patho-asthma', 'Asthma.jpg'],
  ['lung-patho-pneumonia', 'Lobar pneumonia, acute (3785988179).jpg'],
  ['lung-patho-fibrosis', 'UIPlungbiopsy.jpg'],
  // karaciğer ve safra kesesi (sahibin onayı 2026-12-03: "Evet, indir"; adaylar: data/work/micro/liver/photo-candidates.md)
  ['liv-lobule', 'Pigliver40x1.jpg'],
  ['liv-central', 'Central vein.JPG'],
  ['liv-triad', 'Liver reticulin.jpg'],
  ['liv-sinusoid', 'SFEC-2012-EXP-LIVER-RABIT-H&E-CARBON INJ005.JPG'],
  ['liv-hepatocyte', 'Kupffer cell with hemosiderin and hepatocyte with lipofuscin, original.jpg'],
  ['gb-wall', 'Gallenblase - Schnitt.jpg'],
  ['gb-ras', 'Rokitansky-Aschoff Sinus (7740084082).jpg'],
  ['liv-steatosis', 'Histopathology of centrilobular steatosis of the liver.jpg'],
  ['liv-steatohep', 'CDC mallory bodies.jpg'],
  ['liv-hepatitis', 'Interface hepatitis -- high mag.jpg'],
  ['liv-cirrhosis', 'Trichrome stain of chronic alcoholic cirrhosis.jpg'],
  ['liv-cholestasis', 'Cholestasis high mag.jpg'],
  ['liv-congestion', 'Congestive hepatopathy intermed mag.jpg'],
  ['liv-hcc', 'Hepatocellular Carcinoma (7205111948).jpg'],
  // sindirim kanalı (sahibin onayı 2026-12-04: "Evet, indir"; adaylar data/work/micro/gut/photo-candidates.md, ilk tercihler)
  ['gut-esophagus', "Trasversal histologic section of human esophagus.jpg"],
  ['gut-fundus', "Gastric oxyntic mucosa, low mag.jpg"],
  ['gut-parietal', "Parietal cells.jpg"],
  ['gut-pylorus', "Pyloric stomach LPO.JPG"],
  ['gut-brunner', "Duodenum-brunner's glands.JPG"],
  ['gut-villus', "Small intestine low mag.jpg"],
  ['gut-paneth', "Histology of paneth cells, original.jpg"],
  ['gut-peyer', "Ileum biopsy with lymphoid tissue, low mag.jpg"],
  ['gut-colon', "Histology of a normal colonic mucosal epithelium.jpg"],
  ['gut-appendix', "Histology of human appendix.jpg"],
  ['gut-anal', "Anorectal mucosa with hemorrhoid.jpg"],
  ['gut-acinus', "The Endocrine and Exocrine Pancreas (47725286761).jpg"],
  ['gut-islet', "Endocrine and Exocrine Pancreas (47673153352).jpg"],
  ['gut-barrett', "Histopathology of Barrett's esophagus, original.jpg"],
  ['gut-gastritis', "Moderate superficial chronic gastritis.jpg"],
  ['gut-ulcer', "Stomach ulcer -- low mag.jpg"],
  ['gut-celiac', "Celiac Sprue, Small Bowel Biopsy (5709845115).jpg"],
  ['gut-crohn', "Histopathology of granuloma of colonic mucosa.jpg"],
  ['gut-colitis', "Histopathology of severe ulcerative colitis.jpg"],
  ['gut-adenoma', "Normal versus dysplastic colonic crypt - low magnification.jpg"],
  ['gut-pancreatitis', "Tryptic fat tissue necrosis in severe pancreatitis, HE 1.JPG"],
  // sindirim kanalı yedekleri (sahibin onayı 2026-12-04: "Yes, download"; gut-appendix ve gut-ulcer kullanılamadı)
  ['gut-appendix-3', "Appndix histology.jpg"],
  ['gut-ulcer-3', "Erosive gastric ulcer.jpg"],
  ...(process.argv.slice(2).map(a => a.split('=')).filter(a => a.length === 2)),   // ek dosya: anahtar="Commons dosya adı"
];
fs.mkdirSync(OUT, { recursive: true });
const metaFile = path.join(OUT, 'meta.json');
const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
async function get(url, tries = 5) {
  for (let t = 0; t < tries; t++) {
    const r = await fetch(url, { headers: UA }).catch(() => null);
    if (r?.ok) return r;
    console.log(`  ${r ? 'HTTP ' + r.status : 'ağ hatası'}; ${20 * (t + 1)} sn bekleniyor`);
    await sleep(20000 * (t + 1));
  }
  return null;
}
for (const [key, title] of FILES) {
  if (meta[key] && fs.existsSync(path.join(OUT, meta[key].file || key + '.jpg'))) { console.log(key, ': zaten var'); continue; }
  const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|sha1|extmetadata&iiurlwidth=1920&titles=' + encodeURIComponent('File:' + title);
  const r = await get(api); if (!r) { console.log(key, ': meta veri alınamadı'); continue; }
  const page = Object.values((await r.json()).query.pages)[0], i = page.imageinfo?.[0];
  if (!i) { console.log(key, ': dosya bulunamadı'); continue; }
  const m = i.extmetadata || {};
  // genişliği 1920'den büyükse küçültülmüş sürüm, değilse özgün dosya
  const url = i.width > 1920 && i.thumburl ? i.thumburl : i.url;
  await sleep(4000);
  const f = await get(url); if (!f) { console.log(key, ': indirilemedi', url); continue; }
  const buf = Buffer.from(await f.arrayBuffer());
  // uzantı içeriğe göre (PNG imzası 89 50 4E 47); histo-process.ps1 ikisini de okur
  const file = key + (buf[0] === 0x89 && buf[1] === 0x50 ? '.png' : buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 ? '.gif' : '.jpg');
  fs.writeFileSync(path.join(OUT, file), buf);
  meta[key] = { file, title: 'File:' + title, page: i.descriptionurl, original: { w: i.width, h: i.height, bytes: i.size, sha1: i.sha1 }, downloaded: { url, bytes: buf.length, thumb: url !== i.url },
    author: strip(m.Artist?.value), credit: strip(m.Credit?.value), license: strip(m.LicenseShortName?.value), license_url: strip(m.LicenseUrl?.value), description: strip(m.ImageDescription?.value).slice(0, 600), date: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 1));
  console.log(key, ':', (buf.length / 1024).toFixed(0), 'KB', url !== i.url ? '(1920 px sürümü)' : '(özgün)', '|', meta[key].license, '|', meta[key].author.slice(0, 50));
  await sleep(6000);
}
const total = Object.values(meta).reduce((a, x) => a + x.downloaded.bytes, 0);
console.log(`toplam ${Object.keys(meta).length} dosya, ${(total / 1048576).toFixed(1)} MB`);
