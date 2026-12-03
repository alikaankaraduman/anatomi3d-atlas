// Böbreğin "Nefron" sekmesi (Mikro modu, micro-mode.js; #m=micro:kidney:nephron): nefronun fizyolojisi. Kalp modunun
// "Kanallar" sekmesinin (heart-channels.js) karşılığıdır. Üç görünüm:
//  - Segmente (seg): nefronun şematik yolu (glomerulus → proksimal tübül → ince kollar → kalın çıkan kol → distal
//    kıvrımlı tübül → toplayıcı kanal) korteks / dış medulla / iç medulla bantlarının önünde; her segment tıklanır. Seçilen
//    segmentin hücresi büyütülmüş olarak yanında durur (üstte lümen, altta interstisyum ve kan; toplayıcı kanalda Typ-A-,
//    Haupt- ve Typ-B-hücresi): taşıyıcılar apikal / bazolateral / paraselüler yerlerinde tıklanabilir parçalardır, taşınan
//    iyonlar renkli noktalar olarak akar; glomerulusta taşıyıcı yerine filtrasyon basınçları (oklar, kapiler boyunca),
//    Vas afferens / efferens ve otoregülasyon. Eğri: tübül boyunca kalan su ve Na⁺ (süzülenin %'si) ve tübül sıvısının
//    ozmolalitesi; seçili segment vurgulu; tübülde yol alan bir sıvı paketi eğrinin imlecidir (eğri üzerinde sürüklenir).
//  - Konzentrierung (conc): karşı akım sistemi sekiz adımda (verideki `conc` sırası): Henle kıvrımı, toplayıcı kanal ve
//    Vasa recta; interstisyum ozmolalitesi renk geçişi (ca. 290 → 1200 mosm/kg, su diürezinde düzleşir); NaCl / su / üre
//    hareketleri; Antidiurese (ADH) | Wasserdiurese (ADH yok) geçişi; eğri: tübül boyunca ozmolalite, iki durumda.
//  - Einflüsse (mod): diüretikler ve ilaçlar, hormonlar, klinik (verideki üç grup). Seçilen etkinin hedef segmenti ya da
//    taşıyıcısı sahnede halkayla işaretlenir (✕ engellenir / azalır / daralır, ↑ artar / genişler), hücre etkinin
//    gösterildiği segmente geçer; eğri normal eğriyle (kesik çizgi) karşılaştırılır; kartta idrar ve kan bulguları.
// Sahne ŞEMATİKTİR (koddan çizilir, ölçek gerçek değildir); eğriler küçük bir parametre modelinden çıkan ders kitabı
// BİÇİMLERİDİR (NORM, STATE, MODS aşağıda; sayılar SPEC-KIDNEY "Dosya 2" ile aynı), ölçüm değildir: panelde çip söyler.
//
// SÖZLEŞME (micro-mode.js ORGANS.<organ>.physio = { key, label, cat, create }; mod bu nesneyi micro-view.js örneğiyle
// aynı yerlerde çağırır; heart-channels.js createChannels ile aynı biçim):
//   createNephron(opts) -> {
//     data            (getter) yüklenen veri ya da null (mod "veri geldi mi" diye buna bakar)
//     load()          Promise: veriyi indirir (bir kez); gelince sorularını opts.facts dizisine EKLER (push); hata olursa
//                     reddeder (AbortError dışında kullanıcıya bildirir). Test sekmesi de çağırır (sekme hiç açılmadan).
//     apply()         sekme açılırken ve her yeniden kurulumda (mod önce model.overrides'ı boşaltır): organı gizle
//                     (ctx.all() kimliklerine görünmez malzeme), state.isolate = new Set(ctx.all()), sahneyi opts.root'a
//                     ekle ve göster, etiketleri kur (opts.labels.set). Veri yoksa yüklemeyi başlatır, gelince
//                     opts.reapply() + frame() çağırır.
//     detach()        sahneyi gizle (başka sekmeye geçildi; durum korunur). Etiketleri mod / öbür sekme değiştirir.
//     leave()         moddan çıkıldı ya da organ değişti: detach + süren indirmeyi iptal et, canlandırmayı durdur
//     frame()         kamerayı sahneye getir (stage.frameBox)
//     tick(now)       her karede (yalnız sekme açıkken): canlandırma; true dönerse görünüm yeniden çizilir. Etiketlerin
//                     yerleşimini mod yapar (labels.place()).
//     html()          sekmenin panel içeriği (sekme satırının altı). Veri yokken "Yükleniyor…" / "Yeniden dene".
//     click(e)        panel tıklaması: kendi düğmesiyse işler ve true döner (yoksa false: mod kendi düğmelerine bakar)
//     pickAt(x, y)    3B alanda tıklama (ekran koordinatı): bir parçaya rastladıysa seçer ve true döner
//     highlight()     parıltı çizilecek Mesh dizisi (seçili parça; yoksa [])
//     setPart(spec)   derin bağlantının sekmeden sonraki kısmı: '[görünüm[:anahtar]]' (veri gelmeden çağrılabilir)
//     spec()          setPart ile aynı biçimde o anki durum ('' = varsayılan görünüm, seçim yok). Adres çubuğuna
//                     #m=micro:kidney:nephron[:<spec>] olarak yazılır.
//     -- test ve hata ayıklama (window.__anatomi.micro.physio) --
//     state (getter: { view, seg, part, step, conc, mod, modSeg, t, playing }), group (getter: sahnenin kök grubu ya da
//     null), probe(x, y): ekran noktasındaki parça anahtarı (seçmeden) | null, seek(t): canlandırmayı t saniyesine getirir
//     ve durdurur (sıvı paketi t / 16 s oranında tübülde; iyon noktaları da donar), info(): { view, cell (gösterilen
//     hücrenin segmenti | null), narrow, parts (o hücrenin etiketli parçaları), marks ({ anahtar: −1 | 1 } işaretli
//     hedefler) }, model(): o anki eğri parametreleri ve tübül sonundaki değerler ({ P, end: { w, na, osm } })
//   }
//   opts = { stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }
//     root: modun 3B grubu (sahne buna eklenir); labels: modun etiket katmanı (study.js createLabels; #labels tıklaması
//     ortak olduğu için dinleyici isOn() ile korunur); refresh(): ana yenileme (panel yeniden çizilir); isOn(): bu sekme
//     şu an açık mı; reapply(): modun görünümü yeniden kurması (applyTab + refresh); facts: Test sekmesinin soru dizisi
//     (Mikro sorularıyla ortak; buradaki sorular `cat: "neph"` taşır ve Test'te "Nephron" konusu olarak süzülür);
//     ctx: micro-view.js'e verilenle AYNI nesne: all() (gizlenecek / izole edilecek kimlikler), core() (sahnenin yerinin
//     alınacağı kayıtlar: sol böbrek + pelvis + böbrek üstü bezi), ghost(), lensAt().
// Derin bağlantı: #m=micro:kidney:nephron[:görünüm[:anahtar]]; görünüm: seg (varsayılan; anahtar: segment, taşıyıcı ya da
// filtrasyon öğesi: ilk segmenti açılır) | conc (anahtar: adım; `adh` / `water` adımı durumu da seçer) | mod (anahtar:
// etki). Bilinmeyen görünüm ya da anahtar yok sayılır (XSS sondaları dahil: anahtar yalnız verideki anahtarlarla
// karşılaştırılır, HTML'e yazılmaz).
// Veri: public/data/kidney-nephron.json (tools/nephron-build.mjs; biçim ve SABİT anahtarlar data/work/micro/SPEC-KIDNEY.md
// "Dosya 2", tools/nephron-keys.mjs): title_de / title_tr, values [{ de, value, tr }], segments [{ key, name_de, tr,
// facts_de, na_de, water_de, osm_de, hormones_de, drugs_de, transporters: [anahtar] }], filtration [{ key, name_de, value,
// tr, facts_de }], transporters [{ key, name_de, protein?, gene?, side, moves_de?, tr, facts_de, drugs_de, clinic_de }],
// conc [{ key, de, tr }], diuretics / hormones / clinic [{ key, de, examples_de?, target: [anahtar], tr, urine_de,
// blood_de }], quiz (cat "neph", `ref`: segment / taşıyıcı / filtrasyon / etki anahtarı ya da "conc"); placeholder: true
// ise içerik geçicidir (çip gösterilir). Sahne çizimi (biçim, renk, yer) buradaki TR / CELLS tablolarından, taşıyıcının
// hangi zarda durduğu verideki `side`dan gelir. SVG metninde <sub> kullanma (<tspan>; HTML öğesi SVG'yi keser).
// Sınama: tools/_qawork/swtest/nephroncheck.mjs [adres] [genişlik yükseklik] (her görünüm, her segment, taşıyıcı ve
// filtrasyon öğesinin etiketi ve 3B tıklaması, her adım, iki durum, her etki, panel taşması).
import * as THREE from 'three';
import { esc } from './text.js';
import { tx } from './uilang.js';
import { hex, centerOf } from './study.js';
import { hiddenMat, std, basic, V, box, sphere, tube, tag, thru, createPicker, meshesOf } from './micro-kit.js';

const URL_DATA = 'data/kidney-nephron.json';
const VIEWS = [['seg', 'Segmente'], ['conc', 'Konzentrierung'], ['mod', 'Einflüsse']];
const MOD_GROUPS = [['diuretics', 'Diuretika und Pharmaka'], ['hormones', 'Hormone'], ['clinic', 'Klinik']];
const SEGS = ['glom', 'pt', 'tdl', 'tal', 'dct', 'cd'], TUB = SEGS.slice(1);
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const fmt = v => (Math.abs(v) < 10 ? (Math.round(v * 10) / 10).toFixed(1) : String(Math.round(v))).replace('.', ',').replace(/,0$/, '');

// --- renkler ---
const SEG_COL = { glom: 0xe0605a, pt: 0xe3a857, tdl: 0x9fd0ee, tal: 0x4b93e0, dct: 0x72c98a, cd: 0xc08fe6 };
const SEG_AB = { glom: 'G', pt: 'PT', tdl: 'dünn', tal: 'TAL', dct: 'DCT', cd: 'SR' };
const SEG_LAB = { glom: 'Glomerulus', pt: 'proximaler Tubulus', tdl: 'dünner Schenkel', tal: 'dicker aufst. Schenkel', dct: 'distales Konvolut', cd: 'Sammelrohr' };
const SEG_LAB_N = { glom: 'Glomerulus', pt: 'prox. Tubulus', tdl: 'dünner Schenkel', tal: 'TAL', dct: 'DCT', cd: 'Sammelrohr' };
const ION = { Na: 0xf2b83a, K: 0xa57be8, Cl: 0x8fe3ff, Ca: 0x43c878, Mg: 0x2fb5a0, H: 0xff5a5a, HCO3: 0xf2f2f2, W: 0x3f8ef0, Glc: 0xff8fd0,
  Pi: 0xd99a5b, Urea: 0xc4e65a, Prot: 0xb07a52, OA: 0xff8a3d, CO2: 0x9aa3b2, ADH: 0xffe2a8, Aldo: 0xffb8dc, cAMP: 0xffd479, fl: 0xdde6f2, blood: 0xd9524a };
const ION_DE = { Na: 'Na⁺', K: 'K⁺', Cl: 'Cl⁻', Ca: 'Ca²⁺', Mg: 'Mg²⁺', H: 'H⁺', HCO3: 'HCO₃⁻', W: 'H₂O', Glc: 'Glukose', Pi: 'Phosphat', Urea: 'Harnstoff',
  Prot: 'Protein', OA: 'org. Anionen / Kationen', CO2: 'CO₂', ADH: 'ADH', Aldo: 'Aldosteron', cAMP: 'cAMP' };
const CUR = { w: '#5aa9ff', na: '#ffd479', osm: '#ff8a65' };   // eğri renkleri (style.css #kn-plot ile aynı)

// --- taşıyıcıların çizimi ---
// type: biçim (chan kanal, co eş taşıyıcı, anti değiştirici, pump ATPaz, uni tek taşıyıcı, aqp akuaporin, rec zar
// reseptörü, nuc hücre içi reseptör, enz enzim, endo endositoz, para hücreler arası yol); at: verideki side yoksa yer
// (ap apikal, bl bazolateral, tj sıkı bağlantı, cy sitozol); cell: toplayıcı kanalda hücre (A | B; yoksa ana hücre);
// also: 'bl' bazolateral eşi (su / üre yolunun devamı), exit: 'ap' apikal çıkış (OAT: salgı); lab: etiket (HTML);
// fl: iyon akımları [iyon, yol, nokta]; yol: in / out (o zarda hücreye / hücreden), ab (lümenden hücre içinden kana),
// ba (kandan lümene), para (hücreler arasından lümenden kana), bind (ligand reseptöre), signal (cAMP → AQP2), cyto
// (aldosteron → MR → çekirdek), endo (protein → vezikül → lizozom), co2 (HCO₃⁻ → CA IV → CO₂ hücreye)
const TR = {
  nka: { type: 'pump', at: 'bl', lab: 'Na⁺/K⁺-ATPase', fl: [['Na', 'out', 3], ['K', 'in', 2]] },
  nhe3: { type: 'anti', at: 'ap', lab: 'NHE3', fl: [['Na', 'in', 2], ['H', 'out', 2]] },
  sglt2: { type: 'co', at: 'ap', lab: 'SGLT2', fl: [['Na', 'in', 2], ['Glc', 'in', 2]] },
  glut2: { type: 'uni', at: 'bl', lab: 'GLUT2', fl: [['Glc', 'out', 2]] },
  napi: { type: 'co', at: 'ap', lab: 'NaPi-IIa', fl: [['Na', 'in', 3], ['Pi', 'in', 1]] },
  ca: { type: 'enz', at: 'ap', lab: 'CA IV / II', fl: [['HCO3', 'co2', 3]] },
  nbc: { type: 'co', at: 'bl', lab: 'NBCe1', fl: [['Na', 'out', 1], ['HCO3', 'out', 3]] },
  aqp1: { type: 'aqp', at: 'ap', also: 'bl', lab: 'AQP1', fl: [['W', 'ab', 4]] },
  megalin: { type: 'endo', at: 'ap', lab: 'Megalin', fl: [['Prot', 'endo', 2]] },
  oat: { type: 'uni', at: 'bl', exit: 'ap', lab: 'OAT / OCT', fl: [['OA', 'ba', 3]] },
  para: { type: 'para', at: 'tj', lab: 'parazellulär', fl: [['Cl', 'para', 2], ['W', 'para', 2], ['Na', 'para', 1]] },
  ut: { type: 'uni', at: 'ap', lab: 'UT-A2', fl: [['Urea', 'ba', 3]] },
  nkcc2: { type: 'co', at: 'ap', lab: 'NKCC2', fl: [['Na', 'in', 1], ['K', 'in', 1], ['Cl', 'in', 2]] },
  romk: { type: 'chan', at: 'ap', lab: 'ROMK', fl: [['K', 'out', 2]] },
  clckb: { type: 'chan', at: 'bl', lab: 'ClC-Kb', fl: [['Cl', 'out', 2]] },
  paracell: { type: 'para', at: 'tj', lab: 'parazellulär', fl: [['Ca', 'para', 1], ['Mg', 'para', 1], ['Na', 'para', 1]] },
  ncc: { type: 'co', at: 'ap', lab: 'NCC', fl: [['Na', 'in', 1], ['Cl', 'in', 1]] },
  trpv5: { type: 'chan', at: 'ap', lab: 'TRPV5', fl: [['Ca', 'in', 2]] },
  ncx1: { type: 'anti', at: 'bl', lab: 'NCX1', fl: [['Na', 'in', 3], ['Ca', 'out', 1]] },
  enac: { type: 'chan', at: 'ap', lab: 'ENaC', fl: [['Na', 'in', 3]] },
  aqp2: { type: 'aqp', at: 'ap', also: 'bl', lab: 'AQP2', fl: [['W', 'ab', 4]] },
  v2: { type: 'rec', at: 'bl', lab: 'V<sub>2</sub>', fl: [['ADH', 'bind', 2], ['cAMP', 'signal', 3]] },
  mr: { type: 'nuc', at: 'cy', lab: 'MR', fl: [['Aldo', 'cyto', 2]] },
  uta1: { type: 'uni', at: 'ap', also: 'bl', lab: 'UT-A1', fl: [['Urea', 'ab', 3]] },
  hatp: { type: 'pump', at: 'ap', cell: 'A', lab: 'H⁺-ATPase', fl: [['H', 'out', 3]] },
  ae1: { type: 'anti', at: 'bl', cell: 'A', lab: 'AE1', fl: [['HCO3', 'out', 1], ['Cl', 'in', 1]] },
  pendrin: { type: 'anti', at: 'ap', cell: 'B', lab: 'Pendrin', fl: [['HCO3', 'out', 1], ['Cl', 'in', 1]] },
};
// filtrasyon öğeleri (glomerulus): etiket ve renk
const FL = {
  pgc: { lab: 'P<sub>kap</sub>', col: 0xff6b5a }, pbow: { lab: 'P<sub>Bow</sub>', col: 0xf2c14e }, ponc: { lab: 'π<sub>onk</sub>', col: 0x5aa9ff },
  peff: { lab: 'P<sub>eff</sub>', col: 0x7dff8a }, gfr: { lab: 'GFR', col: SEG_COL.pt }, auto: { lab: 'Autoregulation', col: SEG_COL.tal },
  aff: { lab: 'Vas afferens', col: 0xd9524a }, eff: { lab: 'Vas efferens', col: 0xb04a6a },
};
// hücre dizisi: h yükseklik; cells [rol, genişlik] (nl / nr: komşu hücre, saydam; m: ana hücre; A / B: Schaltzellen)
const CELLS = {
  pt: { h: 3.0, cells: [['nl', 1.2], ['m', 7.0], ['nr', 1.2]], col: 0xd98c9c, brush: true, mito: 7, blood: 'Interstitium · peritubuläre Kapillare' },
  tdl: { h: 1.15, cells: [['nl', 1.6], ['m', 4.8], ['nr', 1.6]], col: 0xe6b8c4, blood: 'Interstitium · Vasa recta' },
  tal: { h: 2.4, cells: [['nl', 1.4], ['m', 5.6], ['nr', 1.4]], col: 0xd99aa8, mito: 6, blood: 'Interstitium · peritubuläre Kapillare' },
  dct: { h: 2.4, cells: [['nl', 1.4], ['m', 5.2], ['nr', 1.4]], col: 0xdca2b0, mito: 6, blood: 'Interstitium · peritubuläre Kapillare' },
  cd: { h: 2.6, cells: [['A', 2.6], ['m', 5.8], ['B', 2.4]], col: 0xe8c4cc, blood: 'Interstitium · peritubuläre Kapillare' },
};
const CELL_NAME = { A: 'Typ-A-Schaltzelle', B: 'Typ-B-Schaltzelle', cd: 'Hauptzelle' };
const CX = 5.3, CY = 0.15, GAP = 0.22, DZ = 1.5;            // hücre bölgesinin ortası, hücre arası boşluk, derinlik
const REGION = new THREE.Box3(V(-1.6, -3.7, -0.6), V(12.4, 3.9, 0.6));   // hücre / glomerulus bölgesi + etiketler (kadraj)

// --- nefron yolu (yerel cm; korteks üstte) ---
const BAND = { top: 5.0, c: 1.6, o: -1.4, bot: -5.0 };      // korteks | dış medulla | iç medulla sınırları
const PL = { x0: -11.0, x1: -3.2 };
const PATH = {
  pt: [[-8.35, 3.25], [-9.0, 3.45], [-9.6, 3.1], [-9.55, 2.45], [-8.95, 2.25], [-8.6, 1.85], [-8.55, 1.1], [-8.55, 0.2]],
  tdl: [[-8.55, 0.2], [-8.55, -1.0], [-8.5, -2.8], [-8.35, -4.0], [-8.05, -4.5], [-7.7, -4.58], [-7.45, -4.2], [-7.35, -3.0], [-7.3, -1.4]],
  tal: [[-7.3, -1.4], [-7.25, 0.3], [-7.2, 1.7], [-7.05, 2.75], [-6.8, 3.3], [-6.72, 3.62]],
  dct: [[-6.72, 3.62], [-6.3, 3.95], [-5.75, 4.35], [-5.2, 4.1], [-5.3, 3.5], [-5.75, 3.1], [-5.35, 2.65]],
  cd: [[-5.35, 2.65], [-4.8, 2.45], [-4.35, 2.0], [-4.2, 1.2], [-4.2, -1.4], [-4.25, -3.5], [-4.4, -4.95]],
};
const GL = { c: V(-7.7, 3.75, 0), r: 0.85 };
const GLPATH = [[-7.0, 4.95], [-7.3, 4.3], [-7.7, 3.8], [-8.1, 3.45], [-8.35, 3.25]];   // sıvı paketinin glomerulustaki yolu
const VASA = [[-6.35, 1.6], [-6.35, -1.4], [-6.35, -3.5], [-6.2, -4.05], [-6.05, -4.15], [-5.9, -4.05], [-5.75, -3.5], [-5.75, -1.4], [-5.75, 1.6]];
const PATH_BOX = new THREE.Box3(V(-12.4, -5.6, -0.6), V(-2.6, 6.0, 0.6));
// etiket yerleri (seg / mod; conc'ta bazıları başka yerde)
const PLAB = {
  glom: { at: [-7.7, 4.62], lp: [-7.7, 5.62] }, pt: { at: [-9.62, 2.8], lp: [-10.35, 2.8], align: 'end' },
  tdl: { at: [-8.52, -2.4], lp: [-9.25, -2.4], align: 'end' }, tal: { at: [-7.23, 0.0], lp: [-6.65, -0.55], align: 'start' },
  dct: { at: [-5.62, 4.32], lp: [-5.3, 5.58] }, cd: { at: [-4.23, -3.2], lp: [-3.65, -3.2], align: 'start' },
};
const PLAB_CONC = { tal: { at: [-7.22, 0.9], lp: [-9.25, 0.95], align: 'end' }, cd: { at: [-4.23, -2.6], lp: [-3.65, -2.6], align: 'start' } };

// --- eğri modeli (ders kitabı biçimi): tübül boyunca konum s ∈ [0, 1]; segmentlerin aralıkları ---
const SX = { glom: [0, 0.05], pt: [0.05, 0.3], tdl: [0.3, 0.48], tal: [0.48, 0.64], dct: [0.64, 0.76], cd: [0.76, 1] };
const HAIR = 0.42, CDC = 0.82;                               // kıvrımın ucu; kortikal toplayıcı kanalın sonu
// Normal (orta düzeyde ADH, günlük ortalama): segmentlerin geri emdiği pay (süzülenin %'si), ozmolalite noktaları,
// glomerulus basınçları (mmHg). SPEC: Na⁺ pt 65, tal 25, dct 5-7, cd 2-4, idrarla ≤ 1; su pt 65, tdl 10-15, tal / erken
// dct 0, cd ADH'ye bağlı; ozmolalite pt sonu 290, kıvrım ucu 1200, tal sonu 100; P_kap 48, P_Bow 13, π_onk 25 → 35.
const NORM = { na: { pt: 65, tdl: 0, tal: 25, dct: 6, cd: 3 }, w: { pt: 65, tdl: 15, tal: 0, dct: 0, cd: 19.2 }, wCtx: 0.72,
  grad: 1200, talEnd: 100, dctEnd: 90, cdCtx: 290, cdEnd: 650, pgc: 48, pbow: 13, ponc0: 25, ponc1: 35 };
// Konzentrierung'un iki durumu: antidiürez (son idrar ca. 1200 mosm/kg, ca. 0,5 l/gün) ve su diürezi (ca. 50 mosm/kg,
// süzüntünün ca. %10-15'i; medulla gradyanı düzleşir: üre azalır, Vasa recta yıkar)
const STATE = { adh: { w: { cd: 19.6 }, cdEnd: 1200 }, water: { w: { cd: 8 }, wCtx: 0.3, grad: 600, dctEnd: 85, cdCtx: 75, cdEnd: 50 } };
const ST_LAB = { adh: 'Antidiurese (ADH)', water: 'Wasserdiurese (ohne ADH)' };
// Etkiler: seg (hücresi gösterilen segment), t (hedef yönü: −1 engellenir / azalır / daralır, +1 artar / genişler; hedef
// listesi veriden gelir, yönü yoksa −1), eğri parametreleri (NORM'un üstüne), note (eğri az değişiyorsa Türkçe not).
const MODS = {
  cai: { seg: 'pt', t: { ca: -1, nhe3: -1 }, na: { pt: 57, tal: 28, dct: 7, cd: 4 }, w: { pt: 57, tdl: 14, cd: 26 }, cdEnd: 520, note: 'Asıl bulgu eğride değil, idrar pH\'ındadır: bikarbonat idrara kaçar; distal segmentler Na⁺ kaybının çoğunu telafi eder.' },
  sglt2i: { seg: 'pt', t: { sglt2: -1, aff: -1 }, na: { pt: 63, tal: 25.5, dct: 6.5, cd: 3.2 }, w: { pt: 63, tdl: 15, cd: 20.4 }, cdEnd: 600, pgc: 45, ponc1: 33 },
  osmotic: { seg: 'pt', t: { pt: -1, tdl: -1 }, na: { pt: 57, tal: 27, dct: 7, cd: 4 }, w: { pt: 50, tdl: 8, cd: 30 }, wCtx: 0.5, grad: 700, cdEnd: 340 },
  loop: { seg: 'tal', t: { nkcc2: -1, paracell: -1 }, na: { tal: 3, dct: 8, cd: 4 }, w: { tdl: 6, cd: 11 }, wCtx: 0.3, grad: 420, talEnd: 300, dctEnd: 280, cdEnd: 320 },
  thiazide: { seg: 'dct', t: { ncc: -1, ncx1: 1 }, na: { dct: 1, cd: 4 }, w: { cd: 16 }, dctEnd: 140, cdEnd: 500 },
  amilorid: { seg: 'cd', t: { enac: -1 }, na: { cd: 0.8 }, w: { cd: 17.8 }, cdEnd: 560 },
  mra: { seg: 'cd', t: { mr: -1, enac: -1 }, na: { cd: 1.2 }, w: { cd: 18.2 }, cdEnd: 580 },
  vaptan: { seg: 'cd', t: { v2: -1, aqp2: -1 }, w: { cd: 14 }, wCtx: 0.35, grad: 1000, cdCtx: 120, cdEnd: 140 },
  nsaid: { seg: 'glom', t: { aff: -1 }, na: { pt: 66, tal: 25.5, cd: 2 }, w: { pt: 66, cd: 18.4 }, cdEnd: 750, pgc: 42, ponc1: 29 },
  acei: { seg: 'glom', t: { eff: 1 }, na: { pt: 64, cd: 3.5 }, w: { pt: 64, cd: 19.8 }, cdEnd: 600, pgc: 43, ponc1: 30 },
  adh: { seg: 'cd', t: { v2: 1, aqp2: 1, uta1: 1 }, w: { cd: 19.7 }, cdEnd: 1200 },
  aldosteron: { seg: 'cd', t: { mr: 1, enac: 1, romk: 1, nka: 1, hatp: 1 }, na: { cd: 3.6 }, w: { cd: 19.4 }, cdEnd: 700 },
  anp: { seg: 'glom', t: { aff: 1, eff: -1, enac: -1 }, na: { cd: 1 }, w: { cd: 17.5 }, grad: 1000, cdEnd: 500, pgc: 53, ponc1: 40 },
  ang2: { seg: 'glom', t: { eff: -1, nhe3: 1 }, na: { pt: 68, dct: 5.6, cd: 1 }, w: { pt: 68, tdl: 14, cd: 17.5 }, cdEnd: 800, pgc: 52, ponc1: 39 },
  pth: { seg: 'pt', t: { napi: -1, trpv5: 1, nhe3: -1 }, na: { pt: 63, tal: 26, dct: 7 }, note: 'Su ve Na⁺ eğrileri az değişir: PTH\'nin asıl etkisi fosfat (NaPi-IIa ↓, fosfatüri) ve Ca²⁺ (TRPV5 ↑) taşımasındadır.' },
  dicentral: { seg: 'cd', t: { v2: -1, aqp2: -1 }, w: { cd: 12 }, wCtx: 0.3, grad: 750, cdCtx: 80, cdEnd: 90 },
  direnal: { seg: 'cd', t: { v2: -1, aqp2: -1 }, w: { cd: 12 }, wCtx: 0.3, grad: 750, cdCtx: 80, cdEnd: 90 },
  siadh: { seg: 'cd', t: { v2: 1, aqp2: 1 }, na: { cd: 2.2 }, w: { cd: 19.6 }, cdEnd: 900 },
  bartter: { seg: 'tal', t: { nkcc2: -1, romk: -1, clckb: -1 }, na: { tal: 8, dct: 9, cd: 5 }, w: { tdl: 8, cd: 15 }, wCtx: 0.3, grad: 500, talEnd: 250, dctEnd: 230, cdEnd: 330 },
  gitelman: { seg: 'dct', t: { ncc: -1 }, na: { dct: 1.5, cd: 4 }, w: { cd: 16 }, dctEnd: 130, cdEnd: 500 },
  liddle: { seg: 'cd', t: { enac: 1 }, na: { cd: 3.7 }, w: { cd: 19.4 }, cdEnd: 750 },
  conn: { seg: 'cd', t: { mr: 1, enac: 1, romk: 1 }, na: { cd: 3.6 }, w: { cd: 19.3 }, cdEnd: 700 },
  fanconi: { seg: 'pt', t: { pt: -1, sglt2: -1, napi: -1, megalin: -1 }, na: { pt: 50, tal: 30, dct: 9, cd: 5 }, w: { pt: 50, tdl: 16, cd: 29 }, cdEnd: 400 },
  rta1: { seg: 'cd', t: { hatp: -1, ae1: -1 }, na: { cd: 2.5 }, cdEnd: 600, note: 'Su ve Na⁺ eğrileri neredeyse değişmez: bozukluk asit-baz dengesindedir (H⁺ salgısı yetersiz, idrar pH\'ı > 5,5).' },
  glucosuria: { seg: 'pt', t: { sglt2: 1, pt: -1 }, na: { pt: 60, tal: 27, dct: 7.5, cd: 3.5 }, w: { pt: 58, tdl: 14, cd: 23 }, grad: 900, cdEnd: 450, note: 'SGLT\'ler taşıma maksimumunda çalışır (↑): fazla glukoz lümende kalır, suyu ozmotik olarak tutar.' },
};
// Konzentrierung adımlarının sahnede vurguladığı parçalar ve eğride vurgulanan aralık
const STEP = {
  gradient: { keys: [], span: null }, single: { keys: ['tal'], span: SX.tal }, multiply: { keys: ['tdl', 'tal'], span: [SX.tdl[0], SX.tal[1]] },
  tdlwater: { keys: ['tdl'], span: [SX.tdl[0], HAIR] }, urea: { keys: ['cd', 'tdl'], span: [CDC, 1] }, vasa: { keys: ['vasa'], span: null },
  adh: { keys: ['cd'], span: SX.cd, state: 'adh' }, water: { keys: ['cd'], span: SX.cd, state: 'water' },
};
// eğri parametreleri: NORM'un üstüne sırayla eklenir
const params = (...mods) => mods.reduce((P, m) => (m ? { ...P, ...m, na: { ...P.na, ...(m.na || {}) }, w: { ...P.w, ...(m.w || {}) } } : P), NORM);
function shape(k, u, P, which) {
  if (k === 'pt') return 1 - (1 - u) ** 1.7;                                     // proksimalde emilimin çoğu başta
  if (k === 'tdl') return which === 'w' ? clamp01(u * (SX.tdl[1] - SX.tdl[0]) / (HAIR - SX.tdl[0])) : u;   // su yalnız inen kolda
  if (k === 'cd' && which === 'w') { const c = (CDC - SX.cd[0]) / (SX.cd[1] - SX.cd[0]); return u < c ? P.wCtx * u / c : P.wCtx + (1 - P.wCtx) * (u - c) / (1 - c); }
  return u;
}
// süzülenin kalan yüzdesi (which: 'w' su, 'na' Na⁺)
function remain(P, which, s) {
  let r = 100;
  for (const k of TUB) {
    const [a, b] = SX[k], sh = P[which][k] || 0;
    if (s <= a) return r;
    if (s < b) return r - sh * shape(k, (s - a) / (b - a), P, which);
    r -= sh;
  }
  return r;
}
// tübül sıvısının ozmolalitesi (mosm/kg)
function osmAt(P, s) {
  const g = P.grad, asc = 290 + (g - 290) * 0.36;
  if (s < SX.tdl[0]) return 290;
  if (s < HAIR) return 290 + (g - 290) * ((s - SX.tdl[0]) / (HAIR - SX.tdl[0])) ** 1.35;
  if (s < SX.tal[0]) return g - (g - asc) * (s - HAIR) / (SX.tal[0] - HAIR);
  if (s < SX.dct[0]) { const u = (s - SX.tal[0]) / (SX.tal[1] - SX.tal[0]); return asc + (P.talEnd - asc) * (1 - (1 - u) ** 1.25); }
  if (s < SX.cd[0]) return P.talEnd + (P.dctEnd - P.talEnd) * (s - SX.dct[0]) / (SX.dct[1] - SX.dct[0]);
  if (s < CDC) return P.dctEnd + (P.cdCtx - P.dctEnd) * smooth((s - SX.cd[0]) / (CDC - SX.cd[0]));
  const u = (s - CDC) / (1 - CDC);
  return P.cdCtx + (P.cdEnd - P.cdCtx) * (P.cdEnd > P.cdCtx ? u ** 1.3 : u);
}
// glomerulus kapileri boyunca basınçlar (u: 0 başı, 1 sonu); π_onk filtrasyon dengesine (P_eff = 0) kadar yükselir
function press(P, u) {
  const pgc = P.pgc - 0.6 * u, rise = (1 - Math.exp(-3 * u)) / (1 - Math.exp(-3));
  const ponc = Math.min(P.ponc0 + (P.ponc1 - P.ponc0) * rise, pgc - P.pbow);
  return { pgc, pbow: P.pbow, ponc, peff: Math.max(0, pgc - P.pbow - ponc) };
}
const segAt = s => SEGS.find(k => s < SX[k][1]) || 'cd';
// interstisyum ozmolalitesinin rengi (290 soğuk → 1200 sıcak); style.css .kn-grad aynı duraklar
const OSM_STOPS = [[290, [46, 61, 85]], [600, [106, 74, 99]], [900, [164, 81, 63]], [1200, [216, 116, 47]]];
function osmRGB(o) {
  const S = OSM_STOPS; if (o <= S[0][0]) return S[0][1];
  for (let i = 1; i < S.length; i++) if (o <= S[i][0]) { const t = (o - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i - 1][1].map((c, j) => Math.round(c + (S[i][1][j] - c) * t)); }
  return S.at(-1)[1];
}

// SVG metninde <sub> olmaz (HTML öğesi SVG'yi keser): tspan
const tsub = (base, s) => `${base}<tspan dy="2.2" font-size="7.5">${s}</tspan><tspan dy="-2.2"> </tspan>`;
const LOOP = 16;                                              // sıvı paketinin glomerulustan papillaya süresi (s)

export function createNephron({ stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }) {
  let D = null, loading = null, ctrl = null, failed = false;
  // view: açık görünüm; seg / part: seçili segment ve parçası (taşıyıcı ya da filtrasyon öğesi); step: yoğunlaştırma
  // adımı; conc: durum (adh | water); mod: seçili etki; modSeg: Einflüsse'de elle seçilen hücre; t: canlandırma zamanı (s)
  const n = { view: 'seg', seg: null, part: null, step: null, conc: 'adh', mod: null, modSeg: null, t: 0, playing: true, last: 0, want: null, liveS: -1, liveSeg: '' };
  let scene = null, pathG = null, cellRoot = null, hide = null, origin = null, boxKey = '', narrowNow = null;
  const cells = {};                                           // segment anahtarı -> { g, parts, flows, dims }
  const SEGMESH = {}, PCURVE = {}, segRing = {};
  let plane = null, vasaG = null, packet = null, pathDots = null, cellDots = null, conc = null, glomVessel = null;
  const pick = createPicker(stage);

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        if (!Array.isArray(d?.segments) || !d.segments.length) throw new Error('segment yok');
        D = d; facts?.push(...(d.quiz || [])); setPart(n.want); n.want = null;
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('nefron verisi yüklenemedi:', e); ui?.notify?.(tx('Nefron sekmesinin verisi yüklenemedi', 'Could not load the Nephron tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }

  // --- veri erişimi ---
  const arr = k => (Array.isArray(D?.[k]) ? D[k] : []);
  const segOf = k => arr('segments').find(x => x.key === k) || null;
  const trOf = k => arr('transporters').find(x => x.key === k) || null;
  const flOf = k => arr('filtration').find(x => x.key === k) || null;
  const partOf = k => trOf(k) || flOf(k);
  const stepOf = k => arr('conc').find(x => x.key === k) || null;
  const modOf = k => (k ? MOD_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  // bir segmentin parçaları: taşıyıcıları; glomerulusta (taşıyıcı yok) filtrasyon öğeleri
  const partsOf = s => (s?.transporters?.length ? s.transporters.filter(k => trOf(k)) : s?.key === 'glom' ? arr('filtration').map(x => x.key) : []);
  // bir hedef anahtarının (segment, taşıyıcı, filtrasyon) segmentleri
  const segsOfTarget = k => (segOf(k) ? [k] : flOf(k) ? ['glom'] : arr('segments').filter(s => s.transporters?.includes(k)).map(s => s.key));
  const short = s => (s.length > 27 ? s.split(/[:(]/)[0].trim().slice(0, 27) : s);
  // düğme adı: sondaki ayraç atılır; hâlâ uzunsa sözcük sınırında kısaltılır
  const btnName = s => { let t = s.length > 30 ? s.replace(/\s*\([^)]*\)\s*$/, '') : s; if (t.length > 34) t = t.slice(0, 31).replace(/\s+\S*$/, '') + '…'; return t; };
  const labOf = k => (TR[k]?.lab || FL[k]?.lab || esc(short(partOf(k)?.protein || partOf(k)?.name_de || k)));
  // seçili etkinin hedefleri ve yönleri { anahtar: −1 | 1 }
  function marks() {
    const m = modOf(n.mod); if (n.view !== 'mod' || !m) return {};
    const t = MODS[m.key]?.t || {}, out = {};
    for (const k of m.target || []) if (segOf(k) || partOf(k)) out[k] = t[k] || -1;
    return out;
  }
  // gösterilen hücrenin segmenti
  function curCell() {
    if (n.view === 'seg') return n.seg && segOf(n.seg) ? n.seg : null;
    if (n.view === 'mod') { const m = modOf(n.mod); if (!m) return null; if (n.modSeg && segOf(n.modSeg)) return n.modSeg; const s = MODS[m.key]?.seg; return s && segOf(s) ? s : segsOfTarget((m.target || [])[0] || '')[0] || null; }
    return null;
  }
  // o anki eğri parametreleri
  const curP = () => (n.view === 'conc' ? params(STATE[n.conc]) : n.view === 'mod' && MODS[n.mod] ? params(MODS[n.mod]) : NORM);
  const narrow = () => stage.canvas.clientWidth < 760;

  // spec: '[görünüm[:anahtar]]'
  function setPart(spec) {
    if (!spec) return; if (!D) { n.want = spec; return; }
    const [v, k] = String(spec).split(':');
    if (!VIEWS.some(([x]) => x === v)) return;
    n.view = v;
    if (!k) return;
    if (v === 'seg') {
      if (segOf(k)) { n.seg = k; n.part = null; }
      else if (partOf(k)) { const s = segsOfTarget(k)[0]; if (s) { n.seg = s; n.part = k; } }   // taşıyıcı / filtrasyon anahtarı: ilk segmenti
    } else if (v === 'conc') { if (stepOf(k)) { n.step = k; if (STEP[k]?.state) n.conc = STEP[k].state; } }
    else if (modOf(k)) { n.mod = k; n.modSeg = null; n.part = null; }
  }
  const spec = () => {
    if (!D) return n.want || '';   // veri gelene kadar istenen adres korunur (micro-view.js ile aynı)
    const k = n.view === 'seg' ? n.part || n.seg : n.view === 'conc' ? n.step : n.mod;
    return n.view === 'seg' && !k ? '' : n.view + (k ? ':' + k : '');
  };

  // ======================================================================================================
  // --- sahne ---
  const GEO = {
    dot: new THREE.SphereGeometry(0.075, 8, 6), fdot: new THREE.SphereGeometry(0.06, 6, 5),
    shaft: new THREE.CylinderGeometry(0.085, 0.085, 1, 10), head: new THREE.ConeGeometry(0.2, 0.3, 14), ring: new THREE.TorusGeometry(0.46, 0.05, 8, 30),
  };
  const noRay = o => { o.raycast = () => {}; o.userData.thru = true; return o; };
  const ringMat = { [-1]: basic(0xff5a4d), 1: basic(0x7dff8a) };
  const mkRing = (x, y, z = 0.42, r = 1) => { const m = noRay(new THREE.Mesh(GEO.ring, ringMat[-1])); m.position.set(x, y, z); m.scale.setScalar(r); m.visible = false; m.userData.knMark = true; return m; };
  // iki uçlu çizgi (yol) üzerinde nokta: { pts, L, len }
  const poly = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L, len: L.at(-1) || 1e-6 }; };
  function along(pl, f, out) {
    const d = f * pl.len; let i = 1;
    while (i < pl.L.length - 1 && pl.L[i] < d) i++;
    const a = pl.L[i - 1], b = pl.L[i];
    return out.lerpVectors(pl.pts[i - 1], pl.pts[i], b > a ? (d - a) / (b - a) : 0);
  }
  const dotsMesh = (cap, geo) => { const m = noRay(new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff }), cap)); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; };

  // interstisyumun renk geçişi (kortekste 290, dış medullada 290 → ~600, iç medullada → grad); grad'a göre önbellekli
  const gradCache = {};
  function gradTex(grad) {
    const key = Math.round(grad / 50) * 50; if (gradCache[key]) return gradCache[key];
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d'), om = 290 + (key - 290) * 0.34;
    for (let i = 0; i < 256; i++) {
      const y = BAND.top - (i + 0.5) / 256 * (BAND.top - BAND.bot);
      const o = y > BAND.c ? 290 : y > BAND.o ? 290 + (om - 290) * (BAND.c - y) / (BAND.c - BAND.o) : om + (key - om) * (BAND.o - y) / (BAND.o - BAND.bot);
      g.fillStyle = `rgb(${osmRGB(o).join(',')})`; g.fillRect(0, i, 4, 1);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return (gradCache[key] = t);
  }

  function build() {
    if (scene) return;
    scene = new THREE.Group(); scene.name = 'nephron';
    pathG = new THREE.Group(); pathG.name = 'nephron-path';
    cellRoot = new THREE.Group(); cellRoot.name = 'nephron-cells';
    scene.add(pathG, cellRoot);
    buildPath();
    cellDots = dotsMesh(240, GEO.dot); cellRoot.add(cellDots);
  }

  function buildPath() {
    const W = (BAND.top - BAND.bot), cx = (PL.x0 + PL.x1) / 2;
    plane = noRay(new THREE.Mesh(new THREE.PlaneGeometry(PL.x1 - PL.x0, W), new THREE.MeshBasicMaterial({ map: gradTex(1200), transparent: true, opacity: 0.55, depthWrite: false })));
    plane.position.set(cx, (BAND.top + BAND.bot) / 2, -0.9); pathG.add(plane);
    for (const y of [BAND.c, BAND.o]) pathG.add(noRay(box(PL.x1 - PL.x0, 0.035, 0.03, basic(0xb8c0cc, 0.45), cx, y, -0.85)));
    const hitMat = new THREE.MeshBasicMaterial(); hitMat.visible = false;
    const hitTube = (curve, key, r = 0.34) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, r, 6, false), hitMat); m.userData.noGlow = true; return tag(m, key); };
    const curveOf = pts => new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), false, 'centripetal');
    // tübül segmentleri
    const R = { pt: 0.21, tdl: 0.14, tal: 0.19, dct: 0.19, cd: 0.26 };
    for (const k of TUB) {
      const curve = PCURVE[k] = curveOf(PATH[k]);
      const g = new THREE.Group(); tag(g, k);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 90, R[k], 10, false), std(SEG_COL[k], { emissive: 0.32, rough: 0.5 })));
      g.add(hitTube(curve, k));
      pathG.add(g); SEGMESH[k] = g;
    }
    // toplayıcı kanalın yukarı devamı (başka nefronların bağlantı tübülleri buraya açılır) ve papilla ağzı
    pathG.add(noRay(tube([V(-4.35, 2.0, 0), V(-4.25, 3.2, 0), V(-4.2, BAND.top - 0.05, 0)], 0.27, std(SEG_COL.cd, { opacity: 0.4, emissive: 0.2 }), 24)));
    // glomerulus: kapiler yumağı, Bowman kapsülü, Vas afferens / efferens
    { const g = new THREE.Group(); tag(g, 'glom');
      const capM = std(SEG_COL.glom, { emissive: 0.3, rough: 0.5 });
      const tuft = [[0, 0, 0], [0.28, 0.18, 0.1], [-0.26, 0.2, -0.05], [0.2, -0.25, 0.05], [-0.22, -0.22, 0.12], [0.02, 0.34, -0.1], [0.05, -0.05, 0.3]];
      for (const [x, y, z] of tuft) g.add(sphere(0.27, capM, GL.c.x + x, GL.c.y + y, GL.c.z + z));
      const cap = new THREE.Mesh(new THREE.SphereGeometry(GL.r, 24, 16), std(0xf1e3b0, { opacity: 0.22, emissive: 0.25, side: THREE.DoubleSide }));
      cap.position.copy(GL.c); g.add(cap);
      g.add(noRay(tube([V(-6.95, 4.95, 0), V(-7.1, 4.7, 0), V(-7.3, 4.42, 0), V(-7.45, 4.2, 0)], 0.075, std(0xd9524a, { emissive: 0.3 }), 16)));
      g.add(noRay(tube([V(-7.65, 4.3, 0.15), V(-7.6, 4.6, 0.15), V(-7.5, 4.85, 0.15), V(-7.45, 4.98, 0.15)], 0.06, std(0xb04a6a, { emissive: 0.3 }), 16)));
      pathG.add(g); SEGMESH.glom = g;
      PCURVE.glom = curveOf(GLPATH);
    }
    // hedef halkaları (Einflüsse: hedef segment)
    for (const k of SEGS) { const a = PLAB[k].at; segRing[k] = mkRing(a[0], a[1], 0.45, 0.9); pathG.add(segRing[k]); }
    // Vasa recta (yalnız Konzentrierung): inen kol arteriyel (kırmızı), çıkan kol venöz (mavi)
    vasaG = new THREE.Group(); tag(vasaG, 'vasa'); vasaG.visible = false;
    { const cv = curveOf(VASA), half = Math.floor(VASA.length / 2);
      vasaG.add(new THREE.Mesh(new THREE.TubeGeometry(curveOf(VASA.slice(0, half + 1)), 60, 0.13, 8, false), std(0xd65a5a, { emissive: 0.35 })));
      vasaG.add(new THREE.Mesh(new THREE.TubeGeometry(curveOf(VASA.slice(half)), 60, 0.13, 8, false), std(0x5a7ad6, { emissive: 0.35 })));
      vasaG.add(hitTube(cv, 'vasa', 0.3)); PCURVE.vasa = cv; }
    pathG.add(vasaG);
    // sıvı paketi (eğrinin imleci)
    packet = new THREE.Group();
    packet.add(noRay(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), basic(0xffffff))), noRay(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 8, 26), basic(0xffffff, 0.7))));
    pathG.add(packet);
    pathDots = dotsMesh(320, GEO.fdot); pathG.add(pathDots);
    buildConc();
  }

  // Konzentrierung: tübülden interstisyuma ve Vasa recta ile interstisyum arasında hareketler (adımlara bağlı)
  // { steps, cond: 'adh' | 'water' | null, ion, pl, n, speed }
  function buildConc() {
    const L = [];
    const mv = (steps, cond, ion, pairs, n = 2, speed = 0.55) => { for (const [a, b] of pairs) L.push({ steps, cond, ion, pl: poly([V(a[0], a[1], 0.3), V(b[0], b[1], 0.3)]), n, speed }); };
    const H = (x, y, dx) => [[x, y], [x + dx, y]];
    // inen kol: su çıkar (AQP1); çıkan kol: NaCl çıkar (ince kolda pasif, kalın kolda NKCC2)
    mv(['tdlwater', 'multiply'], null, 'W', [H(-8.7, -0.8, -0.75), H(-8.68, -2.0, -0.75), H(-8.6, -3.1, -0.75), H(-8.45, -3.9, -0.7)]);
    mv(['single', 'multiply'], null, 'Na', [H(-7.08, -0.8, 0.6), H(-7.06, 0.1, 0.6), H(-7.03, 0.95, 0.6)], 2, 0.5);
    mv(['single', 'multiply'], null, 'Cl', [H(-7.08, -0.45, 0.6), H(-7.05, 0.5, 0.6)], 2, 0.5);
    mv(['multiply', 'urea'], null, 'Na', [H(-7.2, -2.3, 0.55), H(-7.25, -3.3, 0.55)], 2, 0.45);
    // üre: iç medulla toplayıcı kanalından çıkar (ADH, UT-A1 / UT-A3), ince kollara girer (UT-A2)
    mv(['urea'], 'adh', 'Urea', [H(-4.42, -2.4, -0.7), H(-4.45, -3.3, -0.7), H(-4.5, -4.2, -0.65)], 2, 0.45);
    mv(['urea'], null, 'Urea', [H(-7.85, -3.55, -0.5), H(-7.95, -3.0, 0.48)], 2, 0.4);
    // toplayıcı kanal: ADH ile su çıkar (AQP2); ADH yokken yalnız Na⁺ (ENaC), su kalır
    mv(['adh'], 'adh', 'W', [H(-4.4, 1.0, -0.7), H(-4.4, -0.3, -0.7), H(-4.42, -1.6, -0.7), H(-4.45, -2.85, -0.7), H(-4.55, -3.85, -0.65)], 2, 0.6);
    mv(['water'], 'water', 'Na', [H(-4.4, 0.4, -0.65), H(-4.45, -2.2, -0.65)], 2, 0.45);
    // Vasa recta: inen damar çözünen alır, su verir; çıkan damar tersini yapar (değişim, gradyan korunur)
    mv(['vasa'], null, 'Na', [[[-6.95, -0.9], [-6.5, -0.9]], [[-6.95, -2.7], [-6.5, -2.7]], [[-5.6, -1.6], [-5.1, -1.6]], [[-5.6, -3.2], [-5.1, -3.2]]], 2, 0.4);
    mv(['vasa'], null, 'W', [[[-6.5, -1.8], [-6.95, -1.8]], [[-5.1, -2.4], [-5.6, -2.4]]], 2, 0.4);
    conc = L;
  }

  // ---- hücre ----
  function lobes(g, cols, y, sx = 1, sy = 1.6) {
    const n = cols.length, out = [];
    cols.forEach((c, i) => { const s = sphere(0.21, std(c, { emissive: 0.32 }), (i - (n - 1) / 2) * 0.3, y, 0, sx, sy, 1); g.add(s); out.push(s); });
    return out;
  }
  // bir taşıyıcının gövdesi (zar düzleminde; cyt: sitozol yönü +1 / −1)
  function trBody(k, cyt, small) {
    const T = TR[k] || { type: 'uni', fl: [] }, g = new THREE.Group(), cols = [...new Set((T.fl || []).filter(f => f[1] !== 'signal').map(f => ION[f[0]]))];
    if (!cols.length) cols.push(0xc8ced8);
    const ex = -cyt;                                           // hücre dışı yön
    if (T.type === 'chan') {
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.23, 0.86, 16), std(cols[0], { emissive: 0.32 })));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 20), std(0x20252d, { emissive: 0 })); rim.rotation.x = Math.PI / 2; rim.position.y = ex * 0.43; g.add(rim);
    } else if (T.type === 'co' || T.type === 'anti') lobes(g, cols, 0);
    else if (T.type === 'pump') { lobes(g, cols.length > 1 ? cols : [cols[0], cols[0]], 0); g.add(sphere(0.14, std(0xff9a3d, { emissive: 0.55 }), 0.28, cyt * 0.52, 0.12)); }
    else if (T.type === 'uni') g.add(sphere(0.24, std(cols[0], { emissive: 0.32 }), 0, 0, 0, 1, 1.75, 1));
    else if (T.type === 'aqp') { const m = std(ION.W, { emissive: 0.35 }); for (const [x, z] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.84, 10), m); c.position.set(x, 0, z); g.add(c); } }
    else if (T.type === 'rec') {
      g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.62, 6, 12), std(0xe8704a, { emissive: 0.3 })));
      g.add(sphere(0.17, std(0xe8704a, { emissive: 0.3 }), 0, ex * 0.5, 0, 1.6, 0.6, 1.6), sphere(0.17, std(0xf2c14e, { emissive: 0.35 }), 0.12, cyt * 0.55, 0.08));
    } else if (T.type === 'nuc') g.add(sphere(0.26, std(0xe86fa8, { emissive: 0.35 }), 0, 0, 0.1, 1.2, 0.9, 1));
    else if (T.type === 'enz') { g.add(sphere(0.3, std(0xe9e0c0, { emissive: 0.3 }), 0, ex * 0.22, 0, 1.25, 0.55, 1)); g.add(sphere(0.18, std(0xe9e0c0, { emissive: 0.3 }), 0.05, cyt * 0.62, 0.05)); }
    else if (T.type === 'endo') {
      const m = std(0xb07a52, { emissive: 0.3 });
      for (const x of [-0.16, 0.16]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), m); r.position.set(x, ex * 0.12, 0); g.add(r); g.add(sphere(0.09, m, x, ex * 0.45, 0)); }
      g.add(sphere(0.17, std(0xd8c6a0, { opacity: 0.85, emissive: 0.2 }), 0, cyt * 0.5, 0.05), sphere(0.2, std(0x7c5a9a, { emissive: 0.25 }), 0.05, cyt * 0.95, 0.05));
    }
    if (small) g.scale.setScalar(0.82);
    return g;
  }

  function buildCell(sk) {
    const C = CELLS[sk], S = segOf(sk), g = new THREE.Group(); g.name = 'nephron-cell-' + sk;
    const h = C.h, yA = CY + h / 2, yB = CY - h / 2, parts = {}, flows = [], dims = [];
    const total = C.cells.reduce((a, c) => a + c[1], 0) + GAP * (C.cells.length - 1);
    let x = CX - total / 2; const hosts = {};
    for (const [role, w] of C.cells) {
      const ghost = role === 'nl' || role === 'nr', cx = x + w / 2;
      const body = box(w, h, DZ, std(role === 'A' ? 0xd9a3c9 : role === 'B' ? 0xc9b3e0 : C.col, { opacity: ghost ? 0.16 : 0.42, emissive: 0.18 }), cx, CY, 0);
      g.add(noRay(body));
      const memM = basic(0xf3dfe6, ghost ? 0.25 : 0.7);
      g.add(noRay(box(w, 0.06, DZ + 0.02, memM, cx, yA, 0)), noRay(box(w, 0.06, DZ + 0.02, memM, cx, yB, 0)));
      for (const sx of [x, x + w]) g.add(noRay(box(0.05, h, DZ, memM, sx, CY, 0)));
      // çekirdek
      const nr = Math.min(0.5, h * 0.27);
      g.add(noRay(sphere(nr, std(0x6b4c8a, { opacity: ghost ? 0.3 : 0.8, emissive: 0.2 }), cx + (role === 'm' ? -w * 0.12 : 0), CY + h * 0.04, -0.15, 1.15, 0.85, 0.8)));
      hosts[role] = { x0: x, x1: x + w, w, cx };
      if (CELL_NAME[role] || (role === 'm' && CELL_NAME[sk])) dims.push({ text: CELL_NAME[role] || CELL_NAME[sk], p: V(cx, CY - h * 0.3, DZ / 2), cls: 'dimlbl' });
      x += w + GAP;
    }
    const left = hosts[C.cells[0][0]].x0, right = hosts[C.cells.at(-1)[0]].x1, M = hosts.m;
    // fırça kenarı (proksimal tübül) ve mitokondriler (bazal labirent)
    if (C.brush) {
      const pts = []; for (let xx = left + 0.08; xx < right; xx += 0.15) for (const z of [-0.45, 0, 0.45]) pts.push([xx + (z ? 0.05 : 0), z]);
      const im = noRay(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 5), std(0xf0c9d2, { opacity: 0.75, emissive: 0.2 }), pts.length));
      const mt = new THREE.Matrix4(); pts.forEach(([xx, z], i) => { mt.makeTranslation(xx, yA + 0.2, z); im.setMatrixAt(i, mt); }); g.add(im);
    }
    if (C.mito) {
      const im = noRay(new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.07, h * 0.24, 4, 8), std(0xb5527a, { opacity: 0.8, emissive: 0.25 }), C.mito)), mt = new THREE.Matrix4();
      for (let i = 0; i < C.mito; i++) { mt.makeTranslation(M.x0 + M.w * (i + 0.5) / C.mito + 0.18, yB + 0.3 + h * 0.14, -0.35); im.setMatrixAt(i, mt); }
      g.add(im);
    }
    // peritubuler kapiler (kan tarafı)
    g.add(noRay(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, right - left, 16, 1, true), std(0xc0504d, { opacity: 0.35, emissive: 0.25, side: THREE.DoubleSide }))));
    g.children.at(-1).rotation.z = Math.PI / 2; g.children.at(-1).position.set((left + right) / 2, yB - 2.05, -0.2);
    dims.push({ text: 'Lumen', p: V(left + 0.1, yA + 0.62, 0), cls: 'dimlbl', align: 'start' }, { text: C.blood, p: V(left + 0.1, yB - 1.55, 0), cls: 'dimlbl', align: 'start' });
    // taşıyıcıların yerleri
    const sides = { ap: {}, bl: {}, tj: [], cy: [] };
    for (const k of S?.transporters || []) {
      const T = TR[k] || {}, x0 = trOf(k); if (!x0) continue;
      const side = x0.side === 'apical' ? 'ap' : x0.side === 'basolateral' ? 'bl' : x0.side === 'paracellular' ? 'tj' : T.at || 'bl';
      const host = T.cell && hosts[T.cell] ? T.cell : 'm';
      if (side === 'tj' || side === 'cy') { sides[side].push({ key: k, host }); continue; }
      (sides[side][host] ||= []).push({ key: k, host });
      if (T.also === 'bl' && side === 'ap') (sides.bl[host] ||= []).push({ key: k, host, copy: true });
      if (T.exit === 'ap' && side === 'bl') (sides.ap[host] ||= []).push({ key: k, host, copy: true });
    }
    const pos = {};                                           // anahtar -> { ap: x, bl: x, ... }
    const small = h < 1.6, rows = narrow() ? 3 : 2, cyt = h < 1.6 ? h * 0.42 : 0.8;
    let rowAp = 0, rowBl = 0;
    const addPart = (k, obj, at, lp, ring) => {
      tag(obj, k); g.add(obj);
      const p = parts[k] ||= { key: k, objs: [], at, lp, align: '', mark: null };
      p.objs.push(obj);
      if (!p.mark) { p.mark = mkRing(ring.x, ring.y, 0.5, 1.05); g.add(p.mark); }
    };
    for (const side of ['ap', 'bl']) for (const [hk, list] of Object.entries(sides[side])) {
      const H0 = hosts[hk], y = side === 'ap' ? yA : yB, cytDir = side === 'ap' ? -1 : 1;
      list.forEach((e, i) => {
        const xx = H0.x0 + H0.w * (i + 0.5) / list.length;
        (pos[e.key] ||= {})[side + (e.copy ? 'c' : '')] = xx;
        const body = trBody(e.key, cytDir, small); body.position.set(xx, y, 0);
        if (e.copy) { if (e.key === 'oat') body.scale.setScalar(0.7); tag(body, e.key); g.add(body); parts[e.key]?.objs.push(body); (parts[e.key] ||= { key: e.key, objs: [body], copyOnly: true }); return; }
        const r = side === 'ap' ? rowAp++ : rowBl++, row = r % rows;
        const at = V(xx, y + (side === 'ap' ? 0.48 : -0.48), 0.3), lp = V(xx, y + (side === 'ap' ? 1 : -1) * (0.98 + row * 0.6), 0.3);
        if (parts[e.key]?.copyOnly) { const was = parts[e.key]; delete parts[e.key]; addPart(e.key, body, at, lp, body.position); parts[e.key].objs.push(...was.objs); }
        else addPart(e.key, body, at, lp, body.position);
      });
    }
    // parazelüler yol: ana hücre ile sağ komşu arasındaki aralık, apikalde sıkı bağlantı
    for (const e of sides.tj) {
      const xj = M.x1 + GAP / 2, gz = new THREE.Group();
      gz.add(box(0.36, h * 0.96, DZ * 0.7, std(0x8ad8c8, { opacity: 0.55, emissive: 0.35 }), xj, CY, 0.05));
      gz.add(box(0.42, 0.18, DZ * 0.8, std(0x2a3340, { emissive: 0.05 }), xj, yA - 0.14, 0.06));
      pos[e.key] = { tj: xj };
      addPart(e.key, gz, V(xj, yA - 0.1, 0.4), V(xj + 0.2, yA + 0.98 + (rowAp++ % rows) * 0.6, 0.4), V(xj, yA - 0.35, 0));
    }
    // sitozolde reseptör (MR): çekirdeğin yanında
    for (const e of sides.cy) {
      const xx = M.x1 - M.w * 0.22, yy = CY - h * 0.12, b = trBody(e.key, 1, small); b.position.set(xx, yy, 0.2);
      pos[e.key] = { cy: xx, cyy: yy };
      addPart(e.key, b, V(xx, yy, 0.45), V(xx + 0.3, yB - 0.98 - (rowBl++ % rows) * 0.6, 0.45), b.position);
    }
    // iyon akımları
    const Z = 0.42, nucX = M.cx - M.w * 0.12;
    for (const k of Object.keys(pos)) {
      const T = TR[k]; if (!T) continue; const P0 = pos[k];
      const nf = T.fl.length;
      T.fl.forEach(([ion, kind, cnt], j) => {
        const dx = (j - (nf - 1) / 2) * 0.2;
        let pts = null;
        const xa = P0.ap ?? P0.apc, xb = P0.bl ?? P0.blc;
        if (kind === 'in' || kind === 'out') {
          const side = P0.ap !== undefined ? 'ap' : 'bl', xx = (side === 'ap' ? P0.ap : P0.bl) + dx, y = side === 'ap' ? yA : yB, s = side === 'ap' ? 1 : -1;
          const outPt = V(xx, y + s * 1.0, Z), inPt = V(xx, y - s * cyt, Z);
          pts = kind === 'in' ? [outPt, V(xx, y, Z), inPt] : [inPt, V(xx, y, Z), outPt];
        } else if (kind === 'ab' && xa !== undefined && xb !== undefined) pts = [V(xa + dx, yA + 1.0, Z), V(xa + dx, yA, Z), V(xa + dx, yA - cyt * 0.7, Z), V(xb + dx, yB + cyt * 0.7, Z), V(xb + dx, yB, Z), V(xb + dx, yB - 1.0, Z)];
        else if (kind === 'ab' && xa !== undefined) pts = [V(xa + dx, yA + 1.0, Z), V(xa + dx, yA, Z), V(xa + dx, yB, Z), V(xa + dx, yB - 1.0, Z)];
        else if (kind === 'ba') { const x1 = xb ?? xa, x2 = xa ?? xb; pts = [V(x1 + dx, yB - 1.0, Z), V(x1 + dx, yB, Z), V(x1 + dx, yB + cyt * 0.6, Z), V(x2 + dx, yA - cyt * 0.6, Z), V(x2 + dx, yA, Z), V(x2 + dx, yA + 1.0, Z)]; }
        else if (kind === 'para') pts = [V(P0.tj + dx * 0.5, yA + 0.95, Z), V(P0.tj + dx * 0.5, yA, Z), V(P0.tj + dx * 0.5, yB, Z), V(P0.tj + dx * 0.5, yB - 0.95, Z)];
        else if (kind === 'bind') pts = [V(P0.bl + dx, yB - 1.1, Z), V(P0.bl + dx, yB - 0.32, Z)];
        else if (kind === 'signal') { const xq = pos.aqp2?.ap ?? P0.bl; pts = [V(P0.bl, yB + 0.4, Z), V((P0.bl + xq) / 2, CY, Z), V(xq, yA - 0.5, Z)]; }
        else if (kind === 'cyto') pts = [V(P0.cy + 0.3, yB - 1.0, Z), V(P0.cy + 0.3, yB, Z), V(P0.cy, P0.cyy, Z), V(nucX, CY + h * 0.04, Z)];
        else if (kind === 'endo') pts = [V(xa + dx * 0.3, yA + 0.9, Z), V(xa, yA, Z), V(xa, yA - 0.95, Z)];
        else if (kind === 'co2') pts = [V(xa - 0.25, yA + 0.95, Z), V(xa, yA + 0.25, Z), V(xa + 0.05, yA - 0.62, Z), V(xa + 0.05, yA - cyt - 0.2, Z)];
        if (pts) flows.push({ key: k, ion: kind === 'co2' ? 'HCO3' : ion, pl: poly(pts), n: cnt, speed: 0.65, split: kind === 'co2' ? 0.4 : 0 });
      });
    }
    // Einflüsse: segmentin kendisi hedefse (ör. Mannitol: proksimal tübül) hücre dizisinin çevresinde renkli çerçeve
    const frame = new THREE.Group(), fp = 0.14, fz = DZ / 2 + 0.06, fw = right - left + 2 * fp, cx0 = (left + right) / 2;
    for (const [w, hh, fx, fy] of [[fw, 0.07, cx0, yA + fp], [fw, 0.07, cx0, yB - fp], [0.07, h + 2 * fp, left - fp, CY], [0.07, h + 2 * fp, right + fp, CY]]) frame.add(noRay(box(w, hh, 0.07, ringMat[-1], fx, fy, fz)));
    frame.traverse(o => { o.userData.knMark = true; }); frame.visible = false; g.add(frame);
    // kadraj kutusu: hücreler, etiket sıraları, kapiler
    const box3 = new THREE.Box3(V(left - 0.35, yB - 2.45, -0.6), V(right + 0.35, yA + 1.05 + (rows - 1) * 0.6 + 0.4, 0.6));
    return { g, parts, flows, dims, box: box3, frame };
  }

  // ---- glomerulus: kapiler, Bowman boşluğu, filtrasyon basınçları (oklar), Vas afferens / efferens, otoregülasyon ----
  const ST = [2.6, 5.5, 8.4];                                  // kapiler boyunca üç yer: başı, ortası, sonu
  const AR = { pgc: -0.75, pbow: -0.25, ponc: 0.25, peff: 0.75 };
  const KY = -0.6, KR = 0.62, BY0 = 0.25, BY1 = 2.1;             // kapilerin ekseni ve yarıçapı; Bowman boşluğu
  function arrowG(col) {
    const g = new THREE.Group(), m = std(col, { emissive: 0.5 });
    const shaft = new THREE.Mesh(GEO.shaft, m), head = new THREE.Mesh(GEO.head, m);
    g.add(shaft, head); g.userData.a = { shaft, head }; return g;
  }
  function setArrow(g, y0, len) {                              // dikey ok: y0'dan len (artı yukarı)
    const L = Math.abs(len), d = len < 0 ? -1 : 1, hh = Math.min(0.3, L * 0.6), sl = Math.max(0.001, L - hh), { shaft, head } = g.userData.a;
    shaft.scale.set(1, sl, 1); shaft.position.y = y0 + d * sl / 2;
    head.scale.set(1, hh / 0.3, 1); head.position.y = y0 + d * (sl + hh / 2); head.rotation.z = d > 0 ? 0 : Math.PI;
    shaft.visible = L - hh > 0.02; g.visible = L > 0.04;
  }
  function buildGlom() {
    const g = new THREE.Group(); g.name = 'nephron-cell-glom';
    const parts = {}, flows = [], dims = [];
    const add = (k, obj, at, lp, align) => { tag(obj, k); g.add(obj); const p = parts[k] ||= { key: k, objs: [], at, lp, align, mark: mkRing(at.x, at.y, 0.6, 1.1) }; if (!p.mark.parent) g.add(p.mark); p.objs.push(obj); return obj; };
    // kapiler (saydam), filtre katmanları, Bowman boşluğu ve paryetal yaprak
    const kap = noRay(new THREE.Mesh(new THREE.CylinderGeometry(KR, KR, ST[2] - ST[0] + 2.4, 24, 1, true), std(0xd65a5a, { opacity: 0.4, emissive: 0.3, side: THREE.DoubleSide })));
    kap.rotation.z = Math.PI / 2; kap.position.set((ST[0] + ST[2]) / 2, KY, 0); g.add(kap);
    const fw = ST[2] - ST[0] + 2.4, fx = (ST[0] + ST[2]) / 2;
    for (const [dy, col] of [[0.04, 0xf3a0a8], [0.11, 0x9fb3cc], [0.19, 0xb38ad9]]) g.add(noRay(box(fw, 0.06, 1.2, std(col, { opacity: 0.75, emissive: 0.3 }), fx, KY + KR + dy - 0.02, 0)));
    g.add(noRay(box(fw + 0.2, BY1 - BY0, 1.3, std(0xf3e7a0, { opacity: 0.1, emissive: 0.3 }), fx, (BY0 + BY1) / 2, 0)));
    g.add(noRay(box(fw + 0.2, 0.14, 1.32, std(0xe9d6dc, { opacity: 0.7, emissive: 0.2 }), fx, BY1 + 0.07, 0)));
    // Vas afferens ve efferens (daralınca / genişleyince kalınlıkları değişir)
    const aff = new THREE.CatmullRomCurve3([V(-0.4, -2.9, 0), V(0.2, -1.7, 0), V(0.75, -0.85, 0), V(1.35, KY, 0)]);
    const eff = new THREE.CatmullRomCurve3([V(fx + fw / 2 - 0.05, KY, 0), V(fx + fw / 2 + 0.6, -0.85, 0), V(fx + fw / 2 + 1.2, -1.7, 0), V(fx + fw / 2 + 1.8, -2.9, 0)]);
    const vessel = (curve, r, col) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 12, false), std(col, { emissive: 0.32 })); m.userData.geo = { 1: m.geometry }; m.userData.curve = curve; m.userData.r = r; return m; };
    const affM = vessel(aff, 0.42, FL.aff.col), effM = vessel(eff, 0.32, FL.eff.col);
    add('aff', affM, V(0.25, -1.65, 0.5), V(-0.75, -2.15, 0.5), 'end');
    add('eff', effM, V(fx + fw / 2 + 1.15, -1.65, 0.5), V(fx + fw / 2 + 2.0, -1.7, 0.5), 'start');
    glomVessel = { aff: affM, eff: effM };
    // Harn kutbu → proksimal tübül (GFR: süzüntü akımı)
    const uri = new THREE.CatmullRomCurve3([V(fx + fw / 2 - 0.2, 1.25, 0), V(fx + fw / 2 + 0.55, 1.5, 0), V(fx + fw / 2 + 1.1, 2.3, 0), V(fx + fw / 2 + 1.35, 3.1, 0)]);
    add('gfr', new THREE.Mesh(new THREE.TubeGeometry(uri, 40, 0.4, 12, false), std(SEG_COL.pt, { emissive: 0.32 })), V(fx + fw / 2 + 1.1, 2.4, 0.5), V(fx + fw / 2 + 1.7, 3.3, 0.5), 'start');
    flows.push({ key: 'gfr', ion: 'fl', pl: poly(uri.getPoints(16).map(p => p.setZ(0.45))), n: 5, speed: 0.6 });
    // otoregülasyon: Macula densa (kalın çıkan kolun sonu) ve tübuloglomerüler geri bildirim
    { const gg = new THREE.Group();
      gg.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-1.3, 0.55, 0), V(-0.3, 0.75, 0), V(0.75, 0.6, 0)]), 24, 0.3, 10, false), std(SEG_COL.tal, { emissive: 0.32 })));
      for (let i = 0; i < 5; i++) gg.add(sphere(0.09, std(0x3a2a5a, { emissive: 0.15 }), -0.9 + i * 0.35, 0.42, 0.25));
      add('auto', gg, V(-0.3, 0.95, 0.4), V(-0.9, 1.9, 0.4), 'end');
      flows.push({ key: 'auto', ion: 'cAMP', pl: poly([V(-0.2, 0.4, 0.45), V(0.0, -0.4, 0.45), V(0.35, -1.25, 0.45)]), n: 3, speed: 0.45 }); }
    // basınç okları
    const arrows = {};
    for (const k of Object.keys(AR)) { arrows[k] = ST.map(x => { const a = arrowG(FL[k].col); a.position.set(x + AR[k], 0, 0.15); return a; }); }
    const lab = { pgc: [0, 2.95], peff: [0, 3.5], pbow: [1, 2.95], ponc: [2, 2.95] };
    for (const k of Object.keys(AR)) {
      const [si, ly] = lab[k], x = ST[si] + AR[k];
      for (const a of arrows[k]) add(k, a, V(x, 1.0, 0.4), V(x - (k === 'pgc' ? 0.5 : 0), ly, 0.4));
    }
    // kan akımı (afferens → kapiler → efferens) ve süzülme (kapilerden Bowman boşluğuna)
    flows.push({ key: 'blood', ion: 'blood', pl: poly([...aff.getPoints(8), V(fx + fw / 2 - 0.05, KY, 0), ...eff.getPoints(8).slice(1)].map(p => p.clone().setZ(0.1))), n: 14, speed: 1.1 });
    for (const x of [ST[0] - 0.3, ST[0] + 0.3, ST[1]]) flows.push({ key: 'peff', ion: 'fl', pl: poly([V(x + 1.05, KY + 0.2, 0.45), V(x + 1.05, KY + KR + 0.2, 0.45), V(x + 1.05, BY0 + 0.75, 0.45)]), n: 2, speed: 0.5 });
    dims.push({ text: 'Kapselraum (Bowman)', p: V(fx - fw / 2 + 0.1, BY1 - 0.25, 0.7), cls: 'dimlbl', align: 'start' },
      { text: 'Anfang', p: V(ST[0], KY - KR - 0.42, 0.6), cls: 'dimlbl' }, { text: 'Ende', p: V(ST[2], KY - KR - 0.42, 0.6), cls: 'dimlbl' },
      { text: 'Glomeruluskapillare', p: V(ST[1], KY - KR - 0.42, 0.6), cls: 'dimlbl' });
    // yolun (gezinme haritası) yanında yer kalsın: glomerulus ayrıntısı biraz sağda; etiket ve halka noktaları da kayar
    const DX = 1.0; g.position.x = DX;
    for (const p of Object.values(parts)) { p.at = p.at.clone().setX(p.at.x + DX); p.lp = p.lp.clone().setX(p.lp.x + DX); }
    for (const d of dims) d.p = d.p.clone().setX(d.p.x + DX);
    for (const f of flows) f.pl = poly(f.pl.pts.map(p => p.clone().setX(p.x + DX)));
    return { g, parts, flows, dims, arrows, box: REGION.clone().translate(V(DX, 0, 0)) };
  }
  // okların uzunlukları (0,05 cm / mmHg) ve damar kalınlıkları o anki parametrelere göre
  function syncGlom(c, P, mk) {
    for (let i = 0; i < 3; i++) {
      const p = press(P, i / 2), s = 0.05;
      setArrow(c.arrows.pgc[i], KY - 0.35, p.pgc * s);
      setArrow(c.arrows.pbow[i], BY1 - 0.15, -p.pbow * s);
      setArrow(c.arrows.ponc[i], BY0 + 0.65, -p.ponc * s);
      setArrow(c.arrows.peff[i], KY + KR + 0.05, p.peff * s);
    }
    for (const k of ['aff', 'eff']) {
      const m = glomVessel[k], f = mk[k] ? (mk[k] < 0 ? 0.6 : 1.35) : 1;
      m.geometry = m.userData.geo[f] ||= new THREE.TubeGeometry(m.userData.curve, 40, m.userData.r * f, 12, false);
    }
  }
  const cellOf = sk => (cells[sk] ||= sk === 'glom' ? buildGlom() : buildCell(sk));

  // ---- yerleşim: hücre gösterilirken yol küçülür (gezinme haritası) ve hücrenin soluna yaklaşır; dar ekranda (telefon)
  // hücre tek başına durur, yola "‹ Nephron" etiketiyle dönülür ----
  const pathShown = () => !(narrow() && curCell());
  function layout() {
    const nar = narrow(), cell = !!curCell(), sc = cell ? 0.62 : 1;
    narrowNow = nar;
    pathG.visible = pathShown();
    pathG.scale.setScalar(sc); pathG.position.set(sc === 1 ? 0 : -0.2, 0, 0);
    scene.updateMatrixWorld(true);
    return `${cell}|${sc}|${nar}|${curCell()}`;
  }
  // o anki görünüme göre sahne: hücre, Vasa recta, hareketler, renk geçişi, işaretler, noktaların ayrılması
  let dotPlan = { path: [], cell: [] };
  function syncScene() {
    if (!scene) return;
    const sk = curCell(), P = curP(), mk = marks(), v = n.view;
    // hücre
    for (const c of Object.values(cells)) if (c.g.parent) c.g.removeFromParent();
    const C = sk ? cellOf(sk) : null;
    if (C) { cellRoot.add(C.g); for (const p of Object.values(C.parts)) if (p.mark) { const d = mk[p.key] || 0; p.mark.visible = !!d; if (d) p.mark.material = ringMat[d]; } if (sk === 'glom') syncGlom(C, P, mk);
      if (C.frame) { const d = mk[sk] || 0; C.frame.visible = !!d; if (d) for (const m of C.frame.children) m.material = ringMat[d]; } }
    // yol
    vasaG.visible = v === 'conc';
    plane.material.map = gradTex(P.grad); plane.material.opacity = v === 'conc' ? (n.step === 'gradient' ? 1 : 0.9) : 0.55;
    const segMark = {};
    for (const [k, d] of Object.entries(mk)) for (const s of segsOfTarget(k)) segMark[s] = segMark[s] && segMark[s] !== d ? -1 : d;
    for (const k of SEGS) { const d = segMark[k] || 0; segRing[k].visible = !!d && v === 'mod'; if (d) segRing[k].material = ringMat[d]; }
    // noktalar: yolda sıvı akımı (ve Konzentrierung hareketleri), hücrede iyon akımları
    const path = [], cell = [];
    for (const k of TUB) { const len = PCURVE[k].getLength(), cnt = Math.max(3, Math.round(len / 0.75)); for (let i = 0; i < cnt; i++) path.push({ curve: PCURVE[k], off: i / cnt, speed: 0.8 / len, col: ION.fl }); }
    if (v === 'conc') {
      const len = PCURVE.vasa.getLength(), cnt = Math.round(len / 0.6); for (let i = 0; i < cnt; i++) path.push({ curve: PCURVE.vasa, off: i / cnt, speed: 0.7 / len, col: ION.blood });
      for (const m of conc) if ((!m.cond || m.cond === n.conc) && (!n.step || m.steps.includes(n.step))) for (let i = 0; i < m.n; i++) path.push({ pl: m.pl, off: i / m.n + (m.pl.pts[0].y % 1 + 1) % 1 * 0.37, speed: m.speed / m.pl.len, col: ION[m.ion] });
    }
    if (C) {
      for (const f of C.flows) {
        let mul = 1, cnt = f.n;
        const d = mk[f.key] || (f.ion === 'W' && mk[sk] < 0 ? -1 : 0);   // segment hedefse (Mannitol) su akımları da yavaşlar
        if (d < 0) { mul = 0.3; cnt = 1; } else if (d > 0) mul = 1.7;
        if (f.key === 'peff') { const p0 = press(P, 0).peff; if (p0 < 0.5) continue; mul *= p0 / 10; }
        for (let i = 0; i < cnt; i++) cell.push({ pl: f.pl, off: i / cnt, speed: f.speed * mul / f.pl.len, col: ION[f.ion], split: f.split });
      }
    }
    const setCols = (mesh, list) => { const col = new THREE.Color(); list.forEach((d, i) => mesh.setColorAt(i, col.setHex(d.col))); mesh.count = list.length; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; };
    path.length = Math.min(path.length, 320); cell.length = Math.min(cell.length, 240);
    setCols(pathDots, path); setCols(cellDots, cell);
    dotPlan = { path, cell };
    updateDots();
  }
  const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();
  function updateDots() {
    const t = n.t;
    dotPlan.path.forEach((d, i) => {
      const f = ((t * d.speed + d.off) % 1 + 1) % 1;
      if (d.curve) d.curve.getPointAt(f, _v).setZ(_v.z + 0.02); else along(d.pl, f, _v);
      _m.makeTranslation(_v.x, _v.y, _v.z); pathDots.setMatrixAt(i, _m);
    });
    dotPlan.cell.forEach((d, i) => {
      const f = ((t * d.speed + d.off) % 1 + 1) % 1;
      along(d.pl, f, _v); _m.makeTranslation(_v.x, _v.y, _v.z); cellDots.setMatrixAt(i, _m);
      if (d.split) cellDots.setColorAt(i, _c.setHex(f < d.split ? ION.HCO3 : ION.CO2));   // CA: HCO₃⁻ lümende CO₂'ye döner
    });
    pathDots.instanceMatrix.needsUpdate = true; cellDots.instanceMatrix.needsUpdate = true;
    if (dotPlan.cell.some(d => d.split) && cellDots.instanceColor) cellDots.instanceColor.needsUpdate = true;
    // sıvı paketi
    const s = ((n.t % LOOP) + LOOP) % LOOP / LOOP, k = segAt(s), [a, b] = SX[k];
    PCURVE[k].getPointAt(clamp01((s - a) / (b - a)), _v); packet.position.set(_v.x, _v.y, 0.32);
  }

  // ---- etiketler ----
  function setLabels() {
    if (!scene || !D) { labels.set([]); return; }
    const list = [], Wp = p => pathG.localToWorld(V(p[0], p[1], p[2] ?? 0.3)), Wc = p => cellRoot.localToWorld(p.clone());
    const v = n.view, sk = curCell(), mk = marks(), nar = narrow(), small = !!sk;
    const mark = d => (d < 0 ? ' <b class="ch-x">✕</b>' : d > 0 ? ' <b class="ch-up">↑</b>' : '');
    const segMarked = new Set(Object.keys(mk).flatMap(segsOfTarget));
    const stepKeys = v === 'conc' && n.step ? STEP[n.step]?.keys || [] : [];
    if (!pathShown()) {   // dar ekranda hücre tek başına: yola dönüş (Segmente) ve hücrenin segmenti (Einflüsse: hedefse işaretli)
      const b = cellOf(sk).box, tl = Wc(V(b.min.x + 0.1, b.max.y - 0.15, 0));
      if (v === 'seg') list.push({ text: '<span data-mk="__back">‹ Nephron</span>', p: tl, cls: 'mk xpick kn-back', align: 'start' });
      else list.push({ text: `<span data-mk="${sk}">${SEG_LAB_N[sk]}${mark(mk[sk] || 0)}</span>`, p: tl, cls: 'mk xpick on', align: 'start' });
    }
    for (const k of pathShown() ? SEGS : []) {
      if (!segOf(k)) continue;
      const A = (v === 'conc' && PLAB_CONC[k]) || PLAB[k], name = (small || (nar && v === 'conc') ? SEG_LAB_N : SEG_LAB)[k];
      const on = v === 'seg' ? n.seg === k : v === 'mod' ? sk === k : stepKeys.includes(k);
      list.push({ text: `<span data-mk="${k}">${name}${mark(mk[k] || 0)}</span>`, p: Wp(A.lp), at: Wp(A.at), align: A.align || '',
        cls: 'mk xpick' + (on ? ' on' : segMarked.has(k) ? ' kn-tg' : '') });
    }
    if (v === 'conc') {
      list.push({ text: `<span data-mk="vasa">Vasa recta</span>`, p: Wp([-5.9, -5.62]), at: Wp([-6.05, -4.2]), cls: 'mk xpick' + (stepKeys.includes('vasa') ? ' on' : '') });
      const P = curP(), om = Math.round((290 + (P.grad - 290) * 0.34) / 10) * 10;
      const num = (txt, p, align = '') => list.push({ text: txt, p: Wp(p), cls: 'dimlbl kn-num', align });
      num('290', [-9.2, -0.05], 'end'); num(fmt(P.grad), [-8.0, -5.32]); num(fmt(P.talEnd), [-6.55, 2.2], 'start');
      num(fmt(P.cdCtx), [-3.6, 1.35], 'start'); num(fmt(P.cdEnd) + ' mosm/kg', [-3.6, -4.65], 'start');
      if (!nar) list.push({ text: 'Rinde · 290', p: Wp([-10.9, 4.6]), cls: 'dimlbl', align: 'start' }, { text: `Außenmark · bis ${om}`, p: Wp([-10.9, 1.2]), cls: 'dimlbl', align: 'start' },
        { text: `Innenmark · bis ${fmt(P.grad)}`, p: Wp([-10.9, -1.8]), cls: 'dimlbl', align: 'start' });
    } else if (pathShown()) list.push({ text: 'Rinde', p: Wp([-10.9, 4.6]), cls: 'dimlbl', align: 'start' }, { text: 'Außenmark', p: Wp([-10.9, 1.2]), cls: 'dimlbl', align: 'start' }, { text: 'Innenmark', p: Wp([-10.9, -1.8]), cls: 'dimlbl', align: 'start' });
    // hücre ya da glomerulus
    if (sk) {
      const C = cellOf(sk);
      for (const p of Object.values(C.parts)) {
        if (!p.lp) continue;
        const on = n.part === p.key;
        list.push({ text: `<span data-mk="${p.key}">${labOf(p.key)}${mark(mk[p.key] || 0)}</span>`, p: Wc(p.lp), at: Wc(p.at), align: p.align || '', cls: 'mk xpick' + (on ? ' on' : mk[p.key] ? ' kn-tg' : '') });
      }
      for (const d of C.dims) list.push({ ...d, text: nar && d.text.startsWith('Interstitium') ? 'Interstitium / Blut' : d.text, p: Wc(d.p) });
    }
    labels.set(list);
  }

  function apply() {
    const ov = model.overrides, all = ctx.all();
    hide ||= hiddenMat();
    for (const id of all) ov.set(id, hide);
    state.isolate = new Set(all);
    if (!D) { labels.set([]); if (scene) scene.visible = false; if (!failed) load().then(() => { if (isOn()) { reapply(); frame(); } }, () => { if (isOn()) refresh(); }); return; }
    build();
    if (!scene.parent) root.add(scene);
    origin ||= centerOf(ctx.core());
    scene.position.copy(origin); scene.visible = true;
    boxKey = layout(); syncScene(); setLabels();
    n.last = performance.now(); n.liveS = -1;
  }
  function detach() { if (scene) scene.visible = false; }
  function leave() { detach(); cancel(); }
  const corners = b => { const o = []; for (let i = 0; i < 8; i++) o.push(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); return o; };
  function frame() {
    if (!scene?.visible) return;
    scene.updateMatrixWorld(true);
    const b = new THREE.Box3(), sk = curCell();
    if (pathShown()) for (const c of corners(PATH_BOX)) b.expandByPoint(pathG.localToWorld(c));
    if (sk) for (const c of corners(cellOf(sk).box || REGION)) b.expandByPoint(cellRoot.localToWorld(c));
    stage.frameBox(b, new THREE.Vector3(0.08, 0.14, 1));
  }
  // görünüm değişti: yerleşim (gerekirse kadraj), sahne, etiketler, panel
  function update({ panel = true } = {}) {
    if (scene) { const k = layout(); syncScene(); setLabels(); if (k !== boxKey) { boxKey = k; frame(); } }
    n.liveS = -1;
    if (panel) refresh();
  }

  function tick(now) {
    if (!D || !scene?.visible) return false;
    const dt = Math.min(0.25, (now - (n.last || now)) / 1000); n.last = now;
    if (n.playing) n.t += dt;
    if (narrow() !== narrowNow) { boxKey = layout(); syncScene(); setLabels(); frame(); }
    updateDots();
    updateLive();
    return true;                                              // iyon noktaları sürekli akar
  }

  // ======================================================================================================
  // --- eğri (SVG) ---
  const PW = 300, X0 = 32, XW = 230, Y0 = 18, YH = 100;
  const px = s => X0 + XW * s, pyP = v => Y0 + YH * (1 - v / 100), pyO = v => Y0 + YH * (1 - v / 1250);
  const line = (fn, cls) => { const pts = []; for (let i = 0; i <= 160; i++) { const s = i / 160; pts.push(`${px(s).toFixed(1)},${fn(s).toFixed(1)}`); } return `<polyline class="${cls}" points="${pts.join(' ')}"></polyline>`; };
  function bandsSVG(by, sel, tg = {}) {
    return SEGS.map(k => {
      const [a, b] = SX[k], x = px(a), w = px(b) - x, name = segOf(k)?.name_de || k;
      return `<g class="kn-band${sel.includes(k) ? ' on' : ''}${tg[k] ? (tg[k] < 0 ? ' tx' : ' tu') : ''}" data-kns="${k}"><rect x="${x.toFixed(1)}" y="${by}" width="${w.toFixed(1)}" height="12" rx="2" fill="${hex(SEG_COL[k])}"></rect>${w > 12 ? `<text x="${(x + w / 2).toFixed(1)}" y="${by + 9}" text-anchor="middle">${SEG_AB[k]}</text>` : ''}<title>${esc(name)}</title></g>`;
    }).join('');
  }
  function plotSVG() {
    const v = n.view, by = Y0 + YH + 5, PH = by + 16, P = curP();
    let body = '', grid = '', hl = '';
    const tg = {}; for (const [k, d] of Object.entries(marks())) for (const s of segsOfTarget(k)) tg[s] = d;
    let sel = [];
    if (v === 'seg' && n.seg) sel = [n.seg];
    if (v === 'mod') sel = Object.keys(tg);
    const span = v === 'seg' && n.seg ? SX[n.seg] : v === 'conc' && n.step ? STEP[n.step]?.span : null;
    if (span) hl = `<rect class="kn-selcol" x="${px(span[0]).toFixed(1)}" y="${Y0 - 2}" width="${(px(span[1]) - px(span[0])).toFixed(1)}" height="${YH + 4}"></rect>`;
    if (v === 'conc') {
      grid = [0, 300, 600, 900, 1200].map(o => `<line class="kn-grid" x1="${X0}" x2="${X0 + XW}" y1="${pyO(o).toFixed(1)}" y2="${pyO(o).toFixed(1)}"></line><text class="kn-ax" x="${X0 - 4}" y="${(pyO(o) + 3).toFixed(1)}" text-anchor="end">${o}</text>`).join('')
        + `<text class="kn-ax" x="2" y="9">mosm/kg</text><line class="kn-plasma" x1="${X0}" x2="${X0 + XW}" y1="${pyO(290).toFixed(1)}" y2="${pyO(290).toFixed(1)}"></line>`
        + `<text class="kn-ax" x="${X0 + XW + 3}" y="${(pyO(290) + 3).toFixed(1)}">Plasma</text>`;
      const other = n.conc === 'adh' ? 'water' : 'adh';
      body = line(s => pyO(osmAt(params(STATE[other]), s)), `kn-osm kn-${other} kn-oth`) + line(s => pyO(osmAt(P, s)), `kn-osm kn-${n.conc}`)
        + `<circle id="kn-do" r="3" class="kn-cdot"></circle>`;
    } else {
      grid = [0, 50, 100].map(p => `<line class="kn-grid" x1="${X0}" x2="${X0 + XW}" y1="${pyP(p).toFixed(1)}" y2="${pyP(p).toFixed(1)}"></line><text class="kn-ax" x="${X0 - 4}" y="${(pyP(p) + 3).toFixed(1)}" text-anchor="end">${p}</text>`).join('')
        + [0, 600, 1200].map(o => `<text class="kn-ax o" x="${X0 + XW + 3}" y="${(pyO(o) + 3).toFixed(1)}">${o}</text>`).join('')
        + `<text class="kn-ax" x="2" y="9">% des Filtrats</text><text class="kn-ax o" x="${PW - 1}" y="9" text-anchor="end">mosm/kg</text>`;
      const cmp = v === 'mod' && !!MODS[n.mod];
      if (cmp) body += line(s => pyP(remain(NORM, 'w', s)), 'kn-norm kn-w') + line(s => pyP(remain(NORM, 'na', s)), 'kn-norm kn-na') + line(s => pyO(osmAt(NORM, s)), 'kn-norm kn-osm');
      body += line(s => pyO(osmAt(P, s)), 'kn-osm') + line(s => pyP(remain(P, 'na', s)), 'kn-na') + line(s => pyP(remain(P, 'w', s)), 'kn-w');
      body += `<circle id="kn-dw" r="2.6" class="kn-cdot"></circle><circle id="kn-dn" r="2.6" class="kn-cdot"></circle><circle id="kn-do" r="2.6" class="kn-cdot"></circle>`;
    }
    return `<svg id="kn-plot" viewBox="0 0 ${PW} ${PH}" role="slider" aria-label="${tx('Tübül boyunca konum: sıvı paketi', 'Position along the tubule: fluid packet')}" aria-valuemin="0" aria-valuemax="100">
      ${hl}${grid}${body}${bandsSVG(by, sel, v === 'mod' ? tg : {})}
      <line id="kn-cur" x1="0" x2="0" y1="${Y0 - 4}" y2="${by - 1}"></line></svg>`;
  }
  // glomerulus kapileri boyunca basınçlar (mmHg): P_kap, P_Bow + π_onk; aradaki alan P_eff
  function pressSVG(P, cmp) {
    const W = 300, x0 = 32, xw = 230, y0 = 16, yh = 78, py = v => y0 + yh * (1 - v / 60), qx = u => x0 + xw * u;
    const pts = fn => { const a = []; for (let i = 0; i <= 60; i++) { const u = i / 60; a.push([qx(u), py(fn(press(P, u)))]); } return a; };
    const top = pts(p => p.pgc), opp = pts(p => p.pbow + p.ponc), bow = pts(p => p.pbow);
    const pl = a => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `<polygon class="kn-peff" points="${pl(top)} ${pl([...opp].reverse())}"></polygon>`;
    const norm = cmp ? `<polyline class="kn-norm kn-pk" points="${pl((() => { const a = []; for (let i = 0; i <= 60; i++) a.push([qx(i / 60), py(press(NORM, i / 60).pgc)]); return a; })())}"></polyline><polyline class="kn-norm kn-po" points="${pl((() => { const a = []; for (let i = 0; i <= 60; i++) { const p = press(NORM, i / 60); a.push([qx(i / 60), py(p.pbow + p.ponc)]); } return a; })())}"></polyline>` : '';
    const p0 = press(P, 0), pe = u => press(P, u).peff;
    return `<svg id="kn-press" viewBox="0 0 ${W} ${y0 + yh + 16}" aria-label="${tx('Glomerulus kapileri boyunca filtrasyon basınçları', 'Filtration pressures along the glomerular capillary')}">
      ${[0, 20, 40, 60].map(v => `<line class="kn-grid" x1="${x0}" x2="${x0 + xw}" y1="${py(v)}" y2="${py(v)}"></line><text class="kn-ax" x="${x0 - 4}" y="${py(v) + 3}" text-anchor="end">${v}</text>`).join('')}
      <text class="kn-ax" x="2" y="9">mmHg</text><text class="kn-ax t-pe" x="${x0 + xw}" y="9" text-anchor="end">${tsub('P', 'eff')}${fmt(p0.peff)} → ${fmt(pe(0.5))} → ${fmt(pe(1))}</text>${area}${norm}
      <polyline class="kn-pk" points="${pl(top)}"></polyline><polyline class="kn-po" points="${pl(opp)}"></polyline><polyline class="kn-pb" points="${pl(bow)}"></polyline>
      <text class="kn-ax" x="${x0}" y="${y0 + yh + 12}">Anfang</text><text class="kn-ax" x="${x0 + xw}" y="${y0 + yh + 12}" text-anchor="end">Ende der Kapillare</text></svg>
      <div class="ch-legend kn-legend" lang="de"><span class="l-pk"></span><span>P<sub>kap</sub></span><span class="l-po"></span><span>P<sub>Bow</sub> + π<sub>onk</sub></span><span class="l-pb"></span><span>P<sub>Bow</sub></span><span class="l-pe"></span><span>P<sub>eff</sub></span>${cmp ? '<span class="l-n"></span><span>normal</span>' : ''}</div>`;
  }
  // panelin canlı kısımları (panel yeniden çizilmeden): imleç, eğri üzerindeki noktalar, değer satırı
  function updateLive() {
    const s = ((n.t % LOOP) + LOOP) % LOOP / LOOP;
    if (Math.abs(s - n.liveS) < 0.0015) return;
    n.liveS = s;
    const q = id => document.getElementById(id), x = px(s).toFixed(1), P = curP();
    const cur = q('kn-cur'); if (!cur) return;
    cur.setAttribute('x1', x); cur.setAttribute('x2', x);
    const set = (id, y) => { const e = q(id); if (e) { e.setAttribute('cx', x); e.setAttribute('cy', y.toFixed(1)); } };
    const w = remain(P, 'w', s), na = remain(P, 'na', s), o = osmAt(P, s), k = segAt(s);
    set('kn-dw', pyP(w)); set('kn-dn', pyP(na)); set('kn-do', pyO(o));
    const tm = q('kn-time');
    if (tm) tm.textContent = n.view === 'conc' ? `${SEG_AB[k]} · ${Math.round(o)} mosm/kg (${n.conc === 'adh' ? 'ADH' : 'ohne ADH'})` : `${SEG_AB[k]} · H₂O ${fmt(w)} % · Na⁺ ${fmt(na)} % · ${Math.round(o)} mosm/kg`;
    if (k !== n.liveSeg) { n.liveSeg = k; document.querySelectorAll('#kn-plot .kn-band').forEach(g => g.classList.toggle('cur', g.dataset.kns === k)); }
  }

  // ======================================================================================================
  // --- panel ---
  const facts_ = (a, cls = '') => (a?.length ? `<ul class="mk-facts ${cls}" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  const sub = (title, body) => (body ? `<div class="ch-sub" lang="de">${title}</div>${body}` : '');
  const sw = c => `<span class="sw" style="background:${hex(c)}"></span>`;
  const trCol = k => { const T = TR[k]; return T ? ION[T.fl.find(f => f[1] !== 'signal')?.[0]] || 0xc8ced8 : FL[k]?.col || 0xc8ced8; };
  const chip = (k, extra = '') => `<button class="ch-chip kn-chip${n.part === k ? ' on' : ''}" data-knp="${esc(k)}" lang="de">${sw(trCol(k))}${labOf(k)}${extra}</button>`;
  const SIDE_DE = { apical: 'apikal', basolateral: 'basolateral', paracellular: 'parazellulär', receptor: 'Rezeptor' };
  function partHTML(k) {
    const x = partOf(k); if (!x) return '';
    const meta = [x.value, x.protein, x.gene && `<i>${esc(x.gene)}</i>`, SIDE_DE[x.side]].filter(Boolean).map(s => (s.startsWith?.('<i>') ? s : esc(s))).join(' · ');
    return `<div class="ch-card kn-part"><b lang="de">${esc(x.name_de)}</b>${meta ? `<div class="ch-ex" lang="de">${meta}</div>` : ''}
      ${x.moves_de ? `<p class="ch-sto" lang="de">${esc(x.moves_de)}</p>` : ''}<p data-content>${esc(x.tr || '')}</p>${facts_(x.facts_de)}
      ${sub('Pharmaka', facts_(x.drugs_de, 'drug'))}${sub('Klinik', facts_(x.clinic_de, 'clin'))}${x.tip ? `<div class="tip" data-content>${esc(x.tip)}</div>` : ''}</div>`;
  }
  function chipsBySide(s) {
    const keys = partsOf(s);
    if (s.key === 'glom') return `<div class="ch-chips">${keys.map(k => chip(k)).join('')}</div>`;
    const by = {}; for (const k of keys) (by[trOf(k)?.side || 'apical'] ||= []).push(k);
    return Object.keys(SIDE_DE).filter(sd => by[sd]).map(sd => `<div class="kn-side"><span class="kn-sl">${SIDE_DE[sd]}</span>${by[sd].map(k => chip(k)).join('')}</div>`).join('');
  }
  function segHTML(s) {
    const on = n.seg === s.key, P = NORM, na = P.na[s.key], w = P.w[s.key];
    const sum = s.key === 'glom' ? 'GFR ca. 120 ml/min' : `Na⁺ ${fmt(na)} % · H₂O ${fmt(w)} %`;
    return `<div class="mk-item${on ? ' on' : ''}" data-kns="${esc(s.key)}">
      <div class="mk-h"${on ? ` data-kna="close" title="${tx('Kapat', 'Close')}"` : ''}>${sw(SEG_COL[s.key] ?? 0x999999)}<b lang="de">${esc(s.name_de)}</b><small lang="de">${sum}</small></div>
      ${on ? `<p data-content>${esc(s.tr || '')}</p>
        <table class="cnfacts mk-clin" lang="de">${[['Na⁺', s.na_de], ['Wasser', s.water_de], ['Osmolalität', s.osm_de]].filter(r => r[1]).map(r => `<tr><td>${r[0]}</td><td>${esc(r[1])}</td></tr>`).join('')}</table>
        ${facts_(s.facts_de)}${sub('Hormone', facts_(s.hormones_de))}${sub('Pharmaka', facts_(s.drugs_de, 'drug'))}
        ${partsOf(s).length ? sub(s.key === 'glom' ? 'Filtration' : 'Transporter, Kanäle, Rezeptoren', chipsBySide(s)) : ''}
        ${n.part && partsOf(s).includes(n.part) ? partHTML(n.part) : `<p class="htext dim small">${s.key === 'glom'
    ? tx('Bir basınca, damara ya da GFR\'ye tıkla (listeden, etiketten ya da 3B alandan).', 'Click a pressure, a vessel or GFR (in the list, on a label or in the 3D view).')
    : tx('Bir taşıyıcıya tıkla (listeden, etiketten ya da 3B alandan): ne taşıdığı, ilaçlar ve klinik.', 'Click a transporter (in the list, on a label or in the 3D view): what it carries, drugs and clinical notes.')}</p>`}
        ${s.tip ? `<div class="tip" data-content>${esc(s.tip)}</div>` : ''}` : ''}</div>`;
  }
  const valuesHTML = () => (arr('values').length ? `<details class="mk-more"><summary lang="de">Kennwerte der Nierenfunktion</summary>
      <table class="cnfacts mk-clin">${arr('values').map(r => `<tr><td lang="de">${esc(r.de)}</td><td><b lang="de">${esc(r.value)}</b>${r.tr ? `<br><small data-content>${esc(r.tr)}</small>` : ''}</td></tr>`).join('')}</table></details>` : '');
  function ionsHTML() {
    const sk = curCell(), used = new Set();
    if (sk && sk !== 'glom') for (const k of segOf(sk)?.transporters || []) for (const f of TR[k]?.fl || []) used.add(f[0]);
    if (!used.size) return '';
    return `<div class="kn-ions" lang="de">${[...used].filter(i => ION_DE[i]).map(i => `<span>${sw(ION[i])}${ION_DE[i]}</span>`).join('')}</div>`;
  }
  const ctlHTML = () => `<div class="hc-ctl"><button data-kna="play" id="kn-play" class="${n.playing ? 'active' : ''}" title="${tx('Oynat / durdur', 'Play / pause')}">${n.playing ? tx('❚❚ Durdur', '❚❚ Pause') : tx('▶ Oynat', '▶ Play')}</button><span id="kn-time" class="hc-time"></span></div>`;
  const legendHTML = (cmp, label) => `<div class="ch-legend kn-legend"><span class="l-w"></span><span lang="de">H₂O</span><span class="l-na"></span><span lang="de">Na⁺</span><span class="l-o"></span><span lang="de">Osmolalität</span>${cmp ? `<span class="l-n"></span><span lang="de">${esc(label)}</span>` : ''}</div>`;
  const endHTML = (P, cmp) => { const e = { w: remain(P, 'w', 1), na: remain(P, 'na', 1) }, N = { w: remain(NORM, 'w', 1), na: remain(NORM, 'na', 1) };
    return `<p class="ch-note" lang="de"><b>Endharn</b>${cmp ? '' : ' (normal, mittlere ADH-Wirkung)'} (% der filtrierten Menge): H₂O ${fmt(e.w)} % · Na⁺ ${fmt(e.na)} % · ${fmt(P.cdEnd)} mosm/kg${cmp ? `<br><span class="dim">normal: H₂O ${fmt(N.w)} % · Na⁺ ${fmt(N.na)} % · ${fmt(NORM.cdEnd)} mosm/kg</span>` : ''}</p>`; };
  function html() {
    if (!D) return `<p class="htext dim">${failed ? `${tx('Bu sekmenin verisi yüklenemedi.', 'Could not load the data for this tab.')} <button class="btnlink" data-kna="retry">${tx('Yeniden dene', 'Retry')}</button>` : tx('Yükleniyor…', 'Loading…')}</p>`;
    n.liveS = -1; n.liveSeg = '';
    const views = `<div class="seg small ch-views">${VIEWS.map(([k, t]) => `<button data-knv="${k}" class="${n.view === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>`;
    const chips = `<div class="chips"><span class="chip" title="${tx('Sahne koddan çizilmiş bir şemadır, ölçek gerçek değildir. Eğriler ders kitabı biçimindedir (küçük bir parametre modeli), ölçüm değildir.',
      'The scene is a diagram drawn in code, not to scale. The curves are textbook shapes (a small parameter model), not measurements.')}">${tx('Şematik çizim, ders kitabı eğrisi: ölçüm değil', 'Schematic drawing, textbook curves: not a measurement')}</span>${D.placeholder ? `<span class="chip dim">${tx('Geçici içerik (yer tutucu)', 'Temporary content (placeholder)')}</span>` : ''}</div>`;
    let body;
    if (n.view === 'seg') {
      const s = segOf(n.seg);
      body = `${ctlHTML()}<div class="ch-plotbox">${plotSVG()}</div>${legendHTML(false)}${endHTML(NORM, false)}
        ${s?.key === 'glom' ? `<div class="ch-plotbox">${pressSVG(NORM, false)}</div>` : ''}
        ${ionsHTML()}
        <div class="ch-title" lang="de">${esc(D.title_de || '')}</div>
        <p class="htext dim small">${tx('Bir segment seç (listeden, etiketten, 3B alandan ya da eğrinin altındaki şeritten): hücresi büyütülmüş olarak yanında açılır. Beyaz nokta tübülde ilerleyen sıvıdır; eğri üzerinde sürüklenebilir.',
          'Pick a segment (in the list, on a label, in the 3D view or on the strip below the curve): its cell opens enlarged beside it. The white dot is the fluid moving along the tubule; you can drag it along the curve.')}</p>
        <div class="mk-list">${arr('segments').map(segHTML).join('')}</div>${valuesHTML()}`;
    } else if (n.view === 'conc') {
      const s = stepOf(n.step), i = arr('conc').findIndex(x => x.key === n.step), P = curP();
      body = `<div class="seg tiny kn-state">${Object.entries(ST_LAB).map(([k, t]) => `<button data-knz="${k}" class="${n.conc === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>
        ${ctlHTML()}<div class="ch-plotbox">${plotSVG()}</div>
        <div class="ch-legend kn-legend"><span class="l-adh"></span><span lang="de">ADH</span><span class="l-wat"></span><span lang="de">ohne ADH</span><small lang="de">Endharn ${fmt(P.cdEnd)} mosm/kg</small></div>
        <div class="kn-gradbox" lang="de"><span>Interstitium</span><span class="kn-grad"></span><span>290 → ${fmt(P.grad)}</span></div>
        <div class="ch-title" lang="de">Gegenstromsystem und Harnkonzentrierung</div>
        <ol class="flowlist ch-steps">${arr('conc').map(x => `<li data-knc="${esc(x.key)}" class="${n.step === x.key ? 'on' : ''}" lang="de">${esc(x.de)}</li>`).join('')}</ol>
        ${s ? `<div class="ch-card"><b lang="de">${esc(s.de)}</b><p data-content>${esc(s.tr || '')}</p>${s.tip ? `<div class="tip" data-content>${esc(s.tip)}</div>` : ''}</div>
          <div class="hc-ctl"><button data-kna="prev"${i <= 0 ? ' disabled' : ''}>${tx('◀ Önceki', '◀ Previous')}</button><button data-kna="next"${i >= arr('conc').length - 1 ? ' disabled' : ''}>${tx('Sonraki ▶', 'Next ▶')}</button></div>`
        : `<p class="htext dim">${tx('Bir adım seç: karşı akım sistemi adım adım anlatılır, sahnede o adımın hareketleri (NaCl, su, üre) gösterilir. Sarı: Na⁺ / NaCl, mavi: su, yeşil: üre.',
          'Pick a step: the countercurrent system is explained step by step, and the scene shows the movements of that step (NaCl, water, urea). Yellow: Na⁺ / NaCl, blue: water, green: urea.')}</p>`}`;
    } else {
      const m = modOf(n.mod), M0 = m ? MODS[m.key] : null, P = curP(), mk = marks(), sk = curCell();
      const groups = MOD_GROUPS.map(([g, t]) => `<div class="ch-sub" lang="de">${t}</div><div class="ch-mods">${arr(g).map(x => `<button data-knm="${esc(x.key)}" class="${n.mod === x.key ? 'on' : ''}" lang="de">${esc(btnName(x.de))}</button>`).join('')}</div>`).join('');
      body = `${groups}
        ${m ? `${ctlHTML()}<div class="ch-plotbox">${plotSVG()}</div>${legendHTML(true, 'normal')}${endHTML(P, true)}
          ${sk === 'glom' || Object.keys(mk).some(k => flOf(k)) ? `<div class="ch-plotbox">${pressSVG(P, true)}</div>` : ''}
          <div class="ch-card"><b lang="de">${esc(m.de)}</b>${m.examples_de ? `<div class="ch-ex" lang="de">${esc(m.examples_de)}</div>` : ''}
            <p data-content>${esc(m.tr || '')}</p>${M0?.note ? `<p class="ch-note" data-content>${esc(M0.note)}</p>` : ''}
            ${sub('Urin', facts_(m.urine_de))}${sub('Blut', facts_(m.blood_de))}
            ${sub('Angriffspunkt', `<div class="ch-chips">${Object.entries(mk).map(([k, d]) => (segOf(k) ? `<button class="ch-chip kn-chip" data-kns="${esc(k)}" lang="de">${sw(SEG_COL[k])}${esc(segOf(k).name_de)} <b class="${d < 0 ? 'ch-x' : 'ch-up'}">${d < 0 ? '✕' : '↑'}</b></button>` : chip(k, ` <b class="${d < 0 ? 'ch-x' : 'ch-up'}">${d < 0 ? '✕' : '↑'}</b>`))).join('')}</div>`)}
            <p class="ch-note" lang="de">✕ gehemmt / vermindert / verengt · ↑ gesteigert / erweitert</p>
            ${m.tip ? `<div class="tip" data-content>${esc(m.tip)}</div>` : ''}</div>
          ${n.part && partOf(n.part) ? partHTML(n.part) : ''}`
        : `<p class="htext dim">${tx('Bir etki seç: hedef segment ve taşıyıcı sahnede işaretlenir (✕ engellenir / azalır, ↑ artar), eğri normal eğriyle (kesik çizgi) karşılaştırılır; kartta idrar ve kan bulguları.',
          'Pick an influence: the target segment and transporter are marked in the scene (✕ blocked / reduced, ↑ increased), and the curve is compared with the normal curve (dashed); the card lists urine and blood findings.')}</p>`}`;
    }
    return `${views}${chips}${body}`;
  }

  // --- seçim ---
  function selectSeg(k, scroll = false) {
    if (!segOf(k)) return;
    if (n.view === 'conc') {                                   // Konzentrierung: segment → ilgili adım; diğerleri Segmente'de açılır
      const st = { tdl: 'tdlwater', tal: 'single', cd: n.conc === 'adh' ? 'adh' : 'water' }[k];
      if (st && stepOf(st)) { pickStep(st); return; }
      n.view = 'seg'; n.seg = k; n.part = null; update(); return;
    }
    if (n.view === 'mod') { if (modOf(n.mod)) { n.modSeg = k; n.part = null; update(); } return; }
    n.seg = n.seg === k ? null : k; n.part = null;
    update();
    if (scroll && n.seg) document.getElementById('info')?.querySelector('.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }
  function selectPart(k, scroll = false) {
    if (!partOf(k)) return;
    if (n.view === 'seg') { if (!n.seg || !partsOf(segOf(n.seg)).includes(k)) { const s = segsOfTarget(k)[0]; if (!s) return; n.seg = s; n.part = k; } else n.part = n.part === k ? null : k; }
    else if (n.view === 'mod') { n.part = n.part === k ? null : k; const sk = curCell(); if (n.part && !(sk && partsOf(segOf(sk)).includes(k))) n.modSeg = segsOfTarget(k)[0] || null; }
    else return;
    update();
    if (scroll && n.part) document.getElementById('info')?.querySelector('.kn-part')?.scrollIntoView({ block: 'nearest' });
  }
  function pickStep(k) {
    if (!stepOf(k)) return;
    n.step = n.step === k ? null : k;
    if (n.step && STEP[k]?.state) n.conc = STEP[k].state;
    update();
  }
  function pickKey(k, scroll) {
    if (k === 'vasa') { if (n.view === 'conc') pickStep('vasa'); return; }
    if (k === '__back') { if (n.view === 'seg') { n.seg = null; n.part = null; update(); } return; }
    if (segOf(k)) selectSeg(k, scroll); else if (partOf(k)) selectPart(k, scroll);
  }
  function setView(v) {
    if (v === n.view || !VIEWS.some(([x]) => x === v)) return;
    n.view = v; n.part = null;
    update();
  }
  function click(e) {
    const t = e.target.closest('[data-kna],[data-knv],[data-knp],[data-kns],[data-knc],[data-knm],[data-knz]'); if (!t) return false;
    if (t.dataset.kna === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    const d = t.dataset;
    if (d.kna === 'close') { n.seg = null; n.part = null; update(); }
    else if (d.kna === 'play') { n.playing = !n.playing; n.last = performance.now(); refresh(); }
    else if (d.kna === 'prev' || d.kna === 'next') { const L = arr('conc'), i = L.findIndex(x => x.key === n.step) + (d.kna === 'next' ? 1 : -1); if (L[i]) { n.step = null; pickStep(L[i].key); } }
    else if (d.knv) setView(d.knv);
    else if (d.knp) selectPart(d.knp);
    else if (d.kns) { if (n.view === 'seg' && n.seg === d.kns && t.classList.contains('mk-item')) return true; selectSeg(d.kns); }
    else if (d.knc) pickStep(d.knc);
    else if (d.knz) { if (d.knz !== n.conc && STATE[d.knz]) { n.conc = d.knz; if (STEP[n.step]?.state && STEP[n.step].state !== n.conc) n.step = null; update(); } }
    else if (d.knm) { n.mod = n.mod === d.knm ? null : d.knm; n.modSeg = null; n.part = null; update(); }
    return true;
  }
  // eğri üzerinde tıklama ve sürükleme: sıvı paketini o konuma getirir (durdurur); şerit (segmentler) tıklanır
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest?.('#kn-plot'); if (!svg || !isOn() || !D || e.target.closest('.kn-band')) return;
    e.preventDefault();
    const toT = ev => { const r = svg.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width * PW; return clamp01((x - X0) / XW) * (LOOP - 0.01); };
    const wasPlaying = n.playing;
    n.playing = false; n.t = toT(e);
    const pb = document.getElementById('kn-play'); if (pb) { pb.textContent = tx('▶ Oynat', '▶ Play'); pb.classList.remove('active'); }
    try { svg.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ }
    const move = ev => { n.t = toT(ev); };
    const up = () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); if (wasPlaying) refresh(); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  });
  // etiket tıklaması (etiket katmanı ortak: yalnız bu sekme açıkken)
  document.querySelector('#labels')?.addEventListener('click', e => {
    if (!isOn() || !D) return;
    const k = e.target.closest('.lbl')?.querySelector('[data-mk]')?.dataset.mk;
    if (k) pickKey(k, true);
  });
  function pickAt(x, y) {
    if (!D || !scene) return false;
    const h = pick(scene, x, y); if (!h) return false;
    pickKey(h.key, true);
    return true;
  }
  function highlight() {
    if (!D || !scene?.visible) return [];
    const sk = curCell(), C = sk ? cells[sk] : null;
    if (n.part && C?.parts[n.part]) return meshesOf(C.g, n.part);
    if (n.view === 'seg' && n.seg) return meshesOf(pathG, n.seg);
    if (n.view === 'conc' && n.step) return (STEP[n.step]?.keys || []).flatMap(k => meshesOf(pathG, k));
    if (n.view === 'mod' && C) return Object.keys(marks()).flatMap(k => (C.parts[k] ? meshesOf(C.g, k) : []));
    return [];
  }

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, setPart, spec,
    // test ve hata ayıklama için (window.__anatomi.micro.physio)
    get data() { return D; }, get state() { return n; }, get group() { return scene; },
    probe(x, y) { return scene ? pick(scene, x, y)?.key || null : null; },
    seek(t) { n.playing = false; n.t = +t || 0; if (scene) updateDots(); n.liveS = -1; updateLive(); },
    info() { const sk = curCell(), C = sk ? cells[sk] : null; return { view: n.view, cell: sk, narrow: narrow(), parts: C ? Object.values(C.parts).filter(p => p.lp).map(p => p.key) : [], marks: marks() }; },
    model() { const P = curP(); return { P, end: { w: remain(P, 'w', 1), na: remain(P, 'na', 1), osm: osmAt(P, 1) } }; },
  };
}
