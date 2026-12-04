// Sindirim kanalının "Sindirim" sekmesi (Mikro modu, micro-mode.js; #m=micro:gut:digest): mide asidi, sindirim salgıları
// ve enzimler, emilim, etkiler. Karaciğerin "Safra" (liver-bile.js), akciğerin "Solunum" (lung-breath.js) ve böbreğin
// "Nefron" (kidney-nephron.js) sekmelerinin karşılığıdır (gerçek sekme 2026-12-04; görev data/work/micro/ARCH-GUT.md "C").
//
// Dört görünüm:
//  - Magensäure (acid; varsayılan): ortada büyük bir Belegzelle: lümen yüzünde iki H⁺/K⁺-ATPase (altında tübülovezikül),
//    K⁺ ve Cl⁻ kanalı, IF vezikülü; içinde karbonik anhidraz (Zn), mitokondriler, çekirdek; bazolateralde Cl⁻/HCO₃⁻
//    değiştirici, EP3 reseptörü (PGE₂), CCK2 reseptörü; sol duvarda M3, SSTR ve H2 reseptörleri. Solda N. vagus (M3'e
//    ACh, G hücresine GRP), D hücresi (⊣ G, ECL, Belegzelle), ECL hücresi (histamin → H2), G hücresi (gastrin kana →
//    CCK2, ECL); altta kapiller (alkalische Flut); sağda Hauptzelle (zimojen granülleri, lümende pepsinojen → pepsin),
//    sağ altta duodenum (Sekretin, CCK, GIP ⊣). Akan noktalar iyonlar ve sinyallerdir (renk anahtarı panelde). `acid`
//    öğeleri (11) tıklanır; vagus (cephalic), lümendeki besin (gastric) ve duodenum (intestinal) adımlarını seçer.
//    `phases` (4) sırayla oynar (adım başına 3 s): o fazın etkin yolları (STEP_HL) parlak, öbürleri sönük (sinyal
//    oklarının saydamlığı: s.sig; parça ve adım nesnelerinin ışıması: s.emi; etkin parçaların etiketi `dg-act`); nokta
//    sayıları faza göre (PHASE_F). Parıltı (highlight) yalnız yenilemede çizildiği için oynayan adımı izlemez: o yalnız
//    seçili adımda. Panelde SVG faz çubuğu (#dg-phase: üç yemek fazının `share` payı ve ayrı "basal" kutu; parçalar
//    tıklanır, canlı imleç).
//  - Verdauung (enz): ağızdan kolona şematik yol: ağız ve tükürük bezi → özofagus → mide → duodenum (S ve I hücreleri,
//    papilla, enteropeptidaz) → jejunum lümeni (amilaz, proteaz, lipaz kendi besinlerinin şeridinde) → fırçamsı kenar
//    → enterositler → kılcal damar (Pfortader) ve lenf → kolon; üstte büyütülmüş pankreas asinusu (zimojen granülleri)
//    ve kanal hücreleri, safra kesesi ve yolu; Sekretin ve CCK kesik okları. `enz` öğeleri (10) tıklanır; ağız, mide,
//    duodenum, lümen, enterositler, damarlar ve kolon `meal` adımlarını seçer. Üç besin (karbonhidrat, protein, yağ)
//    sekiz adımı birlikte dolaşır; biçimleri adıma göre (FORM: zincir → ikili → tekil; damla → emülsiyon → misel →
//    TAG → şilomikron). Panelde SVG besin tablosu (#dg-meal: 3 satır × 8 adım, sütunlar tıklanır, canlı imleç).
//  - Resorption (abs): büyük bir enterosit (apikal: SGLT1, GLUT5, PEPT1, AS taşıyıcı, misel / yağ girişi, DMT1, TRPV6,
//    kubilin; içinde düz ER ve şilomikron, ferritin, kalbindin; bazolateral: GLUT2, Na⁺/K⁺-ATPase, AS çıkışı,
//    şilomikron ekzositozu, ferroportin, Ca²⁺-ATPase, TC-II), altında kapiller ve lenf damarı, solda kript hücresi
//    (NKCC1, CFTR, Cl⁻ salgısı), sağda parasellüler su yolu ve emilim yerleri şeridi (Duodenum, Jejunum, Ileum, Kolon).
//    `abs` öğeleri (12) tıklanır; seçili öğenin akışları gösterilir. Panelde SVG su bilançosu (#dg-water).
//  - Einflüsse (mod): Magensäure (`acidmod`, 6) ve Verdauung / Resorption (`malabs`, 8). Seçilen etkinin sahnesi
//    (acidmod: Magensäure; malabs: ilk hedefin sahnesi); hedefler (verideki `target`) halka ve etikette ✕ / ↑ (yön ve kısa
//    niteleme MODS.t'den; yoksa veriden çıkarılır: dirOf); sahne etkiyi gösterir (MODS bayrakları: gri pompa / reseptör,
//    blokör, PGE₂ yok, H. pylori, gastrinom, atrofi ve otoantikor; gri laktaz, fibrotik asinus, kanal tıkacı, orlistat;
//    düz fırçamsı kenar ve lenfositler, kolera toksini, kesik ileum, hepsidin), nokta sayıları laboratuvar ve bayraklardan.
//    acidmod: SVG laboratuvar tablosu (#dg-lab: asit salgısı, serum gastrini, B₁₂; beş basamaklı ölçekte normal kesik
//    halka, Befund dolu nokta); malabs: bilanço tablosu (#dg-bal: sekiz satır ✕ gestört / ↑ gesteigert ve dışkı türü,
//    rozet). Kartta açıklama, sahne notu (MODS.note), `effect_de`, hedef çipleri (parça kartını açar), ipucu.
// Sahne ŞEMATİKTİR (koddan çizilir, ölçek gerçek değildir); tablolar ders kitabı biçimidir, ölçüm değildir: panelde çip
// tx('Şematik çizim ve tablo: ölçüm değil', 'Schematic drawing and table, not a measurement') ve görünüm başına çizim notu
// (DRAWN). Dört görünüm çipi 375 px'te tek satıra sığar (.dg-views). Sayılar SPEC-GUT ve verideki `values` ile aynı (su
// bilançosu: ca. 9 l / Tag, Dünndarm ca. 7–8 l, Kolon ca. 1–1,5 l, Stuhl ca. 100–200 ml).
//
// İKİ DİLLİ (bu organdan itibaren kural): her arayüz metni tx('Türkçe', 'English') (uilang.js; sözlük
// data/work/i18n/ARCH-EN-UI.md); Almanca terimler, etiketler, tablo başlıkları Almanca kalır (lang="de"). İçerik
// açıklamaları pick(obj, 'tr') ile seçilir (İngilizce arayüzde `en`, yoksa `tr`; başlık pick(D, 'title_tr'), ipucu
// pick(x, 'tip') -> `tip_en`); İngilizce metin gösterilen öğe de `data-content` taşır (langcheck / microlang onu içerik
// sayar). Sahne notları (MODS[].note) ve çizim notları (DRAWN) tx() ile iki dilde.
//
// SÖZLEŞME (micro-mode.js ORGANS.gut.physio = { key: 'digest', label: tx('Sindirim', 'Digestion'), cat: 'dig', create:
// createDigest }; mod bu nesneyi micro-view.js örneğiyle aynı yerlerde çağırır; liver-bile.js createBile, lung-breath.js
// createBreath, kidney-nephron.js createNephron ve heart-channels.js createChannels ile aynı biçim):
//   createDigest(opts) -> {
//     data            (getter) yüklenen veri ya da null (mod "veri geldi mi" diye buna bakar)
//     load()          Promise: veriyi indirir (bir kez); gelince sorularını opts.facts dizisine EKLER (push); hata olursa
//                     reddeder (AbortError dışında kullanıcıya bildirir). Test sekmesi de çağırır (sekme hiç açılmadan).
//     apply()         sekme açılırken ve her yeniden kurulumda (mod önce model.overrides'ı boşaltır): organları gizle
//                     (ctx.all() kimliklerine görünmez malzeme), state.isolate = new Set(ctx.all()), sahneyi opts.root'a
//                     ekle ve göster, etiketleri kur (opts.labels.set). Veri yoksa yüklemeyi başlatır, gelince
//                     opts.reapply() + frame() çağırır.
//     detach()        sahneyi gizle (başka sekmeye geçildi; durum korunur). Etiketleri mod / öbür sekme değiştirir.
//     leave()         moddan çıkıldı ya da organ değişti: detach + süren indirmeyi iptal et
//     frame()         kamerayı sahneye getir (stage.frameBox)
//     tick(now)       her karede (yalnız sekme açıkken): canlandırma; true dönerse görünüm yeniden çizilir. Etiketlerin
//                     yerleşimini mod yapar (labels.place()).
//     html()          sekmenin panel içeriği (sekme satırının altı). Veri yokken "Yükleniyor…" / "Yeniden dene".
//     click(e)        panel tıklaması: kendi düğmesiyse işler ve true döner (yoksa false: mod kendi düğmelerine bakar)
//     pickAt(x, y)    3B alanda tıklama (ekran koordinatı): bir parçaya rastladıysa seçer ve true döner
//     highlight()     parıltı çizilecek Mesh dizisi (seçili parça, seçili adımın parçaları ya da etkinin hedefleri; yoksa [])
//     setPart(spec)   derin bağlantının sekmeden sonraki kısmı: '[görünüm[:anahtar]]' (veri gelmeden çağrılabilir)
//     spec()          setPart ile aynı biçimde o anki durum ('' = varsayılan görünüm, seçim yok). Adres çubuğuna
//                     #m=micro:gut:digest[:<spec>] olarak yazılır.
//     -- test ve hata ayıklama (window.__anatomi.micro.physio) --
//     state (getter: { view, part, step, mod, t, playing, … }), group (getter: sahnenin kök grubu 'gut-digest' ya da null;
//     adı 'micro-' ile BAŞLAMAZ: microcheck.mjs o adları Mikro sahnesi sayar; alt gruplar 'digest-acid' / 'digest-enz' /
//     'digest-abs'), probe(x, y): ekran noktasındaki parça ya da adım nesnesi anahtarı (seçmeden) | null, seek(t):
//     canlandırmayı t saniyesine getirir ve durdurur (adım başına T_STEP = 3 s; adım seçiliyse o adımın içinde), info():
//     { view, scene ('acid' | 'enz' | 'abs'), narrow, parts (sahnede etiketli parçaların anahtarları), marks ({ anahtar:
//     −1 | 1 } işaretli hedefler; yalnız o sahnedekiler), steps (sahnede tıklanınca adım seçen nesnelerin anahtarları:
//     acid: cephalic, gastric, intestinal; enz: mouth, stomach, duodenum, lumen, uptake, export, colon; abs ve
//     Einflüsse: yok) },
//     model(): o anki tablo ve sahne parametreleri { scene, group ('acidmod' | 'malabs' | null: seçili etkinin grubu), lab
//     ({ acid, gastrin, b12 }: etkinin ya da normal değerler), normal, stool ('normal' | 'osmotic' | 'secretory' |
//     'fatty'), loss, gain (simge dizileri), at ({ step, i, n, u, share | where, carb, protein, fat, form }: o an oynayan
//     adım; form: { carb, protein, fat } besinlerin o adımdaki biçimi (FORM; enz); adım dizisi olmayan sahnede ve
//     Einflüsse'de null), active (o adımda parlayan parçalar / adım nesneleri; adım yoksa null), flags (MODS bayrakları),
//     flows ({ akış: nokta sayısı }: sahnenin bütün akışları, seçimden bağımsız; akış adları ACID_FLOWS / ENZ_FLOWS /
//     ABS_FLOWS), normalFlows (aynı sahnenin etkisiz, adımsız akışları: etkinin değiştirdiği akışlar bununla
//     karşılaştırılır), shown (o an çizilen nokta sayısı: parça seçiliyse yalnız onun akışları), tracers ({ carb, protein,
//     fat }: Verdauung görünümünde besinlerin çizilen biçimi; yoksa null) }
//   }
//   opts = { stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }
//     root: modun 3B grubu (sahne buna eklenir); labels: modun etiket katmanı (study.js createLabels; #labels tıklaması
//     ortak olduğu için dinleyici isOn() ile korunur); refresh(): ana yenileme (panel yeniden çizilir); isOn(): bu sekme
//     şu an açık mı; reapply(): modun görünümü yeniden kurması (applyTab + refresh); facts: Test sekmesinin soru dizisi
//     (Mikro sorularıyla ortak; buradaki sorular `cat: "dig"` taşır ve Test'te "Verdauung" / "Sindirim" konusu olarak
//     süzülür); ctx: micro-view.js'e verilenle AYNI nesne: all() (gizlenecek / izole edilecek kimlikler), core() (sahnenin
//     yerinin alınacağı kayıtlar: mide ve komşuları), ghost(), lensAt().
// Sahne parçaları (picking, glow): tıklanabilir parça tag(obj, anahtar) (userData.mk; micro-kit.js); createPicker ekran
// noktasındaki ilk anahtarlı parçayı verir (userData.thru taşıyanlar atlanır); parıltı meshesOf(grup, anahtar) (Mesh'ler;
// InstancedMesh, thru ve userData.noGlow taşıyanlar hariç). Her öğenin parçası, etiketlerin örtmediği bir iç noktasından
// gerçek fareyle tıklanabilir (1400x900 ve 375x812): ince parçalara görünmez vuruş kutusu (hitBox / hitTube). Etiket:
// { text: '<span data-mk="anahtar">ad</span>', p (dünya noktası), at (çizgi ucu), align, cls: 'mk xpick' }. Yerel birim ≈
// cm; sahne yaklaşık ±9 x ±5,5 cm'ye sığar, +z'den bakılır; kök grup organların ortasına (centerOf(ctx.core())) konur. Dar
// ekranda (tuval < 760 px) kısa etiket adları (LAB[anahtar][1]) ve daha az açıklama etiketi.
// Derin bağlantı: #m=micro:gut:digest[:görünüm[:anahtar]]; görünüm: acid (varsayılan; anahtar: acid öğesi ya da `phases`
// adımı) | enz (anahtar: enz öğesi ya da `meal` adımı) | abs (anahtar: abs öğesi) | mod (anahtar: acidmod ya da malabs
// etkisi). Bilinmeyen görünüm ya da anahtar yok sayılır (XSS sondaları dahil: anahtar yalnız verideki anahtarlarla
// karşılaştırılır, HTML'e yazılmaz). Örnekler: #m=micro:gut:digest, #m=micro:gut:digest:acid:hkatpase,
// #m=micro:gut:digest:acid:gastric, #m=micro:gut:digest:enz, #m=micro:gut:digest:enz:lumen, #m=micro:gut:digest:abs:sglt1,
// #m=micro:gut:digest:mod:ppi, #m=micro:gut:digest:mod:cholera.
// Veri: public/data/gut-digest.json (tools/digest-build.mjs; biçim ve SABİT anahtarlar data/work/micro/SPEC-GUT.md "Dosya
// 2", tools/digest-keys.mjs): title_de / title_tr / title_en, values [{ de, value, tr, en }], acid / enz / abs [{ key,
// name_de, value, tr, en, facts_de, tip?, tip_en? }], phases [{ key, de, tr, en, share }], meal [{ key, de, tr, en, where,
// carb, protein, fat }], acidmod [{ key, de, target, tr, en, lab { acid: n | up | up2 | down | down2, gastrin: n | up | up2
// | down, b12: n | down }, effect_de }], malabs [{ key, de, target, tr, en, stool: normal | osmotic | secretory | fatty,
// loss: [simge], gain?: [simge], effect_de }] (simgeler: carb, protein, fat, fatvit, b12, iron, bile, water), quiz (cat
// "dig", `ref`: öğe ya da etki anahtarı ya da "phases" / "meal"; her soruda `de` ve `en`); placeholder: true ise içerik
// geçicidir (çip gösterilir). Öğe, adım ve etki anahtarlarının hiçbiri birbiriyle çakışmaz. SVG metninde <sub> kullanma
// (<tspan>; HTML öğesi SVG'yi keser).
// Sınama: tools/_qawork/swtest/digestcheck.mjs [adres] [genişlik yükseklik] (her görünüm; her öğenin etiketi, etiket
// tıklaması, kartı (açıklama verideki metinle aynı), panel çizimi ve gerçek fareyle 3B tıklaması; her `phases` / `meal`
// adımı ve adım nesnesi, canlandırma sırası; her etki (tablo, işaret, halka, kart, akış); derin bağlantılar ve XSS
// sondaları; 375 px taşma; UI_LANG=en ile İngilizce arayüz); sözleşme düzeyi microcheck.mjs gut, panel taşması
// microoverflow.mjs, İngilizce arayüz microlang.mjs. Stiller: ortak ch-* / mk-* / hc-* sınıfları, tablolar için liver-bile'ın
// .bl-plot yazı sınıfları ve style.css sonundaki `dg-*` bloğu.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { esc } from './text.js';
import { tx, pick } from './uilang.js';
import { hex, centerOf } from './study.js';
import { hiddenMat, std, basic, V, box, sphere, tag, createPicker, meshesOf } from './micro-kit.js';

const URL_DATA = 'data/gut-digest.json';
const VIEWS = [['acid', 'Magensäure'], ['enz', 'Verdauung'], ['abs', 'Resorption'], ['mod', 'Einflüsse']];
// parça grupları (veri alanı = sahne türü = görünüm anahtarı) ve liste başlıkları
const PART_GROUPS = [['acid', 'Belegzelle und Regulation'], ['enz', 'Sekrete und Enzyme'], ['abs', 'Resorption im Dünndarm']];
// sahne türü -> adım dizisi (veri alanı) ve başlığı; `abs` görünümünün adım dizisi yok
const STEPS_OF = { acid: 'phases', enz: 'meal' };
const STEP_TITLE = { phases: 'Phasen der Magensaftsekretion', meal: 'Weg einer Mahlzeit' };
const MOD_GROUPS = [['acidmod', 'Magensäure'], ['malabs', 'Verdauung und Resorption']];
const SCENE_KEYS = ['acid', 'enz', 'abs'];
const T_STEP = 3;                                               // s: bir adımın canlandırma süresi
const BASAL = 'inter';                                          // yemekten bağımsız faz (faz çubuğunda ayrı kutu)
const clamp01 = x => Math.max(0, Math.min(1, x));
const modp = (a, m) => ((a % m) + m) % m;

// ======================================================================================================
// --- tablolar: izinli değerler (tools/digest-keys.mjs LAB / STOOL / LOSS ile aynı) ---
const NORMAL_LAB = { acid: 'n', gastrin: 'n', b12: 'n' };
const LAB_ROWS = [['acid', 'Säuresekretion', 'Belegzelle'], ['gastrin', 'Serumgastrin', 'G-Zelle'], ['b12', 'Vitamin B₁₂', 'Intrinsic Factor']];
const LEVEL = { down2: -2, down: -1, n: 0, up: 1, up2: 2 };
const LEVEL_DE = { down2: '↓↓ stark vermindert', down: '↓ vermindert', n: 'normal', up: '↑ erhöht', up2: '↑↑ stark erhöht' };
const LAB_OK = { acid: ['n', 'up', 'up2', 'down', 'down2'], gastrin: ['n', 'up', 'up2', 'down'], b12: ['n', 'down'] };
const labOf = m => Object.fromEntries(Object.keys(NORMAL_LAB).map(f => [f, LAB_OK[f].includes(m?.lab?.[f]) ? m.lab[f] : NORMAL_LAB[f]]));
const STOOL = { normal: 'normal geformt', osmotic: 'osmotische Diarrhö', secretory: 'sekretorische Diarrhö', fatty: 'Steatorrhö (Fettstuhl)' };
const STOOL_NOTE = { normal: '', osmotic: 'sistiert beim Fasten', secretory: 'persistiert beim Fasten', fatty: 'voluminös, glänzend, > 7 g Fett / Tag' };
const BAL = [['carb', 'Kohlenhydrate'], ['protein', 'Proteine'], ['fat', 'Fette'], ['fatvit', 'Vitamine A, D, E, K'], ['b12', 'Vitamin B₁₂'], ['iron', 'Eisen'],
  ['bile', 'Gallensäuren'], ['water', 'Wasser']];
const balOf = (m, f) => (Array.isArray(m?.[f]) ? m[f].filter(s => BAL.some(b => b[0] === s)) : []);
// nokta sayısının katsayısı: asit salgısı ve serum gastrini (laboratuvar basamağı)
const ACID_LVL = { down2: 0.06, down: 0.45, n: 1, up: 1.6, up2: 2.3 }, GAS_LVL = { down: 0.4, n: 1, up: 1.7, up2: 2.6 };

// --- renkler ---
const ION = { h: 0xff5a4d, k: 0xb08ae0, cl: 0x7dff8a, hco3: 0x5aa8ff };
const SIG = { ach: 0xffe08a, gastrin: 0xc6e86a, hist: 0xff9a4a, sst: 0xff8ad8, pg: 0x4fd1c5, pge: 0x9ff0e8, pep: 0xf0a040, ifc: 0xa8e6b0, sec: 0x9fd0ff, cck: 0xd8f07a, bile: 0x6fbf3a };
const NUT = { carb: 0xf2b134, protein: 0xe85d75, fat: 0xf4eeb0, fiber: 0x9a8f7a };
const ABS_COL = { glc: NUT.carb, fru: 0xff9a4a, pep: NUT.protein, aa: 0xff8fa3, fat: NUT.fat, na: 0xe9ecf2, fe: 0xb0643a, ca: 0xd8e0ff, b12: 0xd03050, water: 0x5aa8ff, cl: ION.cl };
const GREY = 0x6a6f78;
// panelin renk anahtarları (Almanca)
const LEG = {
  acid: [['H⁺', ION.h], ['K⁺', ION.k], ['Cl⁻', ION.cl], ['HCO₃⁻', ION.hco3], ['ACh', SIG.ach], ['Gastrin', SIG.gastrin], ['Histamin', SIG.hist], ['Somatostatin', SIG.sst], ['PGE₂', SIG.pge]],
  enz: [['Kohlenhydrate', NUT.carb], ['Proteine', NUT.protein], ['Fette', NUT.fat], ['Pankreasenzyme', SIG.pep], ['HCO₃⁻', ION.hco3], ['Galle', SIG.bile], ['Sekretin', SIG.sec], ['CCK', SIG.cck]],
  abs: [['Glucose, Galactose', ABS_COL.glc], ['Fructose', ABS_COL.fru], ['Peptide', ABS_COL.pep], ['Aminosäuren', ABS_COL.aa], ['Fette', ABS_COL.fat], ['Na⁺', ABS_COL.na], ['Eisen', ABS_COL.fe], ['Ca²⁺', ABS_COL.ca], ['B₁₂', ABS_COL.b12], ['Wasser', ABS_COL.water], ['Cl⁻', ABS_COL.cl]],
};

// sahne etiketleri [geniş, dar] (Almanca)
const LAB = {
  hkatpase: ['H⁺/K⁺-ATPase', 'H⁺/K⁺-ATPase'], ca: ['Carboanhydrase', 'CA'], ae: ['Cl⁻/HCO₃⁻-Austauscher', 'Cl⁻/HCO₃⁻'], clk: ['K⁺- und Cl⁻-Kanal', 'K⁺, Cl⁻'],
  m3: ['ACh → M3-Rezeptor', 'M3'], cck2: ['Gastrin → CCK2', 'CCK2'], h2: ['ECL: Histamin → H2', 'H2'], sst: ['D-Zelle: Somatostatin', 'SST'],
  pg: ['PGE₂ → EP3 (Gi)', 'PGE₂'], if: ['Intrinsic Factor + B₁₂', 'IF'], pepsin: ['Pepsinogen → Pepsin', 'Pepsin'],
  acinar: ['Azinuszelle', 'Azinus'], ductal: ['Gangzelle (HCO₃⁻)', 'Gang'], secretin: ['S-Zellen: Sekretin', 'Sekretin'], cck: ['I-Zellen: CCK', 'CCK'],
  zymogen: ['Zymogene, SPINK1', 'Zymogene'], enteropeptidase: ['Enteropeptidase', 'Entero­peptidase'], amylase: ['α-Amylase', 'Amylase'], lipase: ['Lipase + Colipase', 'Lipase'],
  protease: ['Proteasen', 'Proteasen'], brush: ['Bürstensaumenzyme', 'Bürstensaum'],
  sglt1: ['SGLT1 + 2 Na⁺', 'SGLT1'], glut5: ['GLUT5 (Fructose)', 'GLUT5'], glut2: ['GLUT2 (basolateral)', 'GLUT2'], pept1: ['PEPT1 + H⁺', 'PEPT1'],
  aa: ['Aminosäuretransporter', 'AS'], fat: ['Fett → Chylomikron', 'Fett'], iron: ['Eisen: DMT1, Ferroportin', 'Fe'], b12: ['B₁₂: Cubilin, TC-II', 'B₁₂'],
  calcium: ['Ca²⁺: TRPV6, Calbindin', 'Ca²⁺'], water: ['Wasser (parazellulär)', 'H₂O'], crypt: ['Krypte: Cl⁻-Sekretion', 'Krypte'], sites: ['Resorptionsorte', 'Orte'],
};
// adımların sahnede vurguladığı parçalar ve adım nesneleri (o fazda / adımda etkin yollar)
const STEP_HL = {
  cephalic: ['cephalic', 'm3', 'h2', 'cck2', 'hkatpase'], gastric: ['gastric', 'cck2', 'h2', 'm3', 'hkatpase', 'pepsin'],
  intestinal: ['intestinal', 'sst'], inter: ['hkatpase', 'pepsin'],
  mouth: ['mouth', 'amylase'], stomach: ['stomach'], duodenum: ['duodenum', 'secretin', 'cck', 'acinar', 'ductal', 'enteropeptidase'],
  lumen: ['lumen', 'amylase', 'protease', 'lipase', 'zymogen'], brushb: ['brush'], uptake: ['uptake'], export: ['export'], colon: ['colon'],
};
const STEP_OBJ = { acid: ['cephalic', 'gastric', 'intestinal'], enz: ['mouth', 'stomach', 'duodenum', 'lumen', 'uptake', 'export', 'colon'], abs: [] };
const SCENE_OF = { acidmod: 'acid' };                           // etki grubu -> sahne (malabs: ilk hedefin sahnesi)
// fazın akışlara etkisi (nokta sayısının katsayısı; yoksa 1)
const PHASE_F = {
  cephalic: { acid: 0.7, ach: 2.2, gastrin: 0.8, hist: 1, sst: 0.3, pep: 1 },
  gastric: { acid: 1.25, ach: 1, gastrin: 1.7, hist: 1.4, sst: 0.5, pep: 1.3 },
  intestinal: { acid: 0.35, ach: 0.3, gastrin: 0.4, hist: 0.4, sst: 2.2, pep: 0.4, duo: 2 },
  inter: { acid: 0.2, ach: 0.2, gastrin: 0.3, hist: 0.3, sst: 1, pep: 0.3 },
  mouth: { saliva: 2.5, enzymes: 0.4, hco3: 0.4, bile: 0.3, secretin: 0.3, cck: 0.3 },
  stomach: { saliva: 0.5, enzymes: 0.6, hco3: 0.5, bile: 0.4, secretin: 0.3, cck: 0.3 },
  duodenum: { secretin: 2, cck: 2, enzymes: 1.6, hco3: 1.6, bile: 1.6 },
  lumen: { enzymes: 1.3, lipolysis: 1.6, peptides: 1.6 }, brushb: { mono: 2, peptides: 1.4 }, uptake: { mono: 1.4, absorb: 1.5 }, export: { absorb: 2.2 },
};
// besinlerin adıma göre biçimi (sahnedeki üç besin ve panelin besin tablosu); verideki carb / protein / fat metinleriyle uyumlu
const FORM = {
  mouth: { carb: 'chain4', protein: 'ball', fat: 'drop' },
  stomach: { carb: 'chain4', protein: 'chain4', fat: 'drop' },
  duodenum: { carb: 'chain4', protein: 'chain4', fat: 'emul' },
  lumen: { carb: 'chain3', protein: 'chain3', fat: 'micelle' },
  brushb: { carb: 'one', protein: 'chain2', fat: 'micelle' },
  uptake: { carb: 'one', protein: 'one', fat: 'tag' },
  export: { carb: 'one', protein: 'one', fat: 'chylo' },
  colon: { carb: 'fiber', protein: 'trace', fat: 'trace' },
};
const FORM_DE = { chain4: 'Polymer', chain3: 'Oligomer', chain2: 'Di-, Tripeptid', one: 'Monomer', ball: 'natives Protein', fiber: 'Ballaststoffe', trace: 'Rest',
  drop: 'Fetttropfen', emul: 'emulgiert', micelle: 'Mizelle', tag: 'Triacylglycerin', chylo: 'Chylomikron' };
const NUTS = [['carb', 'Kohlenh.', 'Kohlenhydrate'], ['protein', 'Proteine', 'Proteine'], ['fat', 'Fette', 'Fette']];

// Etkiler: t (hedef yönü −1 vermindert / gestört, +1 erhöht / gesteigert; [yön, kısa niteleme] çipte ve etikette;
// hedef listesi veriden, yönü yoksa dirOf veriden çıkarır), sahne bayrakları ve not (sahnenin okunuşu; iki dilde).
// Magensäure: pump (0: pompa gri, PPI bağlı), h2 (0: H2 gri, blokör), pg (0: PGE₂ yok, EP3 gri), hp (H. pylori),
// dcell (D hücresi saydamlığı), gcell (G hücresi büyüklüğü), tumor (gastrinom), atrophy (Belegzelle ve Hauptzelle gri, IF
// yok), ab (otoantikorlar). Verdauung: lact (0: laktaz gri), pan (pankreas enzimleri ×), fib (fibrotik asinus), plug
// (kanal tıkacı), duct (HCO₃⁻ ×), lip (0: lipaz gri, orlistat). Resorption: villi (fırçamsı kenar yüksekliği), iel
// (lenfositler), prox (duodenum ve jejunum şeridi soluk), toxin (kolera), cl (Cl⁻ salgısı ×), water (−1: su lümene),
// cut (ileum yok), b12 (0: kubilin gri), fpn (0: ferroportin gri, hepsidin bağlı).
const MODS = {
  ppi: { t: { hkatpase: [-1, 'irreversibel'] }, pump: 0, gcell: 1.15,
    note: tx('Pompalar (gri) ilaca kovalent bağlı: lümene neredeyse H⁺ akmaz. Asit freni kalkınca G hücresi daha çok gastrin salgılar.', 'The pumps (grey) are covalently bound to the drug: almost no H⁺ flows into the lumen. Without the acid brake the G cell releases more gastrin.') },
  h2block: { t: { h2: [-1, 'kompetitiv'] }, h2: 0, gcell: 1.08,
    note: tx('H2 reseptörü (gri) bloke: histamin yolu kesilir, ACh ve gastrinin doğrudan Ca²⁺ yolu açık kalır; asit azalır ama PPI kadar değil.', 'The H2 receptor (grey) is blocked: the histamine pathway is cut, the direct Ca²⁺ pathway of ACh and gastrin stays open; acid falls, but less than with a PPI.') },
  nsaid: { t: { pg: [-1, 'COX-1 ↓'] }, pg: 0,
    note: tx('PGE₂ yok (EP3 gri): asit salgısı normal, ama mukus, HCO₃⁻ ve kanlanma azalır; koruma eksikliği ülsere yol açar.', 'No PGE₂ (EP3 grey): acid secretion is normal, but mucus, HCO₃⁻ and blood flow decrease; the lack of protection leads to ulcers.') },
  hpylori: { t: { sst: [-1, 'D-Zellen ↓'], cck2: [1, 'Gastrin ↑'] }, hp: 1, dcell: 0.3, gcell: 1.3,
    note: tx('Lümende H. pylori; antrumda D hücreleri azalır (soluk), somatostatin freni kalkar: gastrin ve asit artar (Ulcus duodeni).', 'H. pylori in the lumen; in the antrum the D cells decrease (pale), the somatostatin brake is lost: gastrin and acid rise (Ulcus duodeni).') },
  zes: { t: { cck2: [1, 'Gastrinom'], hkatpase: [1, 'Säure ↑↑'] }, tumor: 1,
    note: tx('G hücresinin yerinde gastrinom: geri bildirimden bağımsız çok gastrin, Belegzelle sürekli ve çok asit salgılar.', 'A gastrinoma in place of the G cell: much gastrin independent of feedback, the Belegzelle secretes acid continuously and in large amounts.') },
  atrophic: { t: { hkatpase: [-1, 'Belegzellverlust'], if: [-1, 'Autoantikörper'], pepsin: [-1, 'Hauptzellen ↓'] }, atrophy: 1, ab: 1, gcell: 1.35, pump: 0,
    note: tx('Otoantikorlar (Y) Belegzelle ve IF\'ye karşı: Belegzelle ve Hauptzelle gri, IF yok; asit kalmaz, antrumdaki G hücresi çok gastrin salgılar.', 'Autoantibodies (Y) against the Belegzelle and IF: Belegzelle and Hauptzelle grey, no IF; no acid remains, the antral G cell releases much gastrin.') },
  lactase: { t: { brush: [-1, 'Lactase ↓'] }, lact: 0,
    note: tx('Fırçamsı kenarda laktaz (gri) eksik: laktoz parçalanmaz, lümende su tutar ve kolonda bakterilerce mayalanır.', 'Lactase (grey) is missing at the brush border: lactose is not split, holds water in the lumen and is fermented by bacteria in the colon.') },
  celiac: { t: { sites: [-1, 'proximal'], iron: [-1, 'Duodenum'], fat: [-1, 'Fläche ↓'] }, villi: 0.3, iel: 1, prox: 1,
    note: tx('Fırçamsı kenar düzleşmiş, epitelde lenfositler; emilim alanı en çok duodenum ve jejunumda azalır (şerit soluk): demir ve yağ emilimi bozulur.', 'The brush border is flattened, lymphocytes sit in the epithelium; the absorptive surface is lost above all in the duodenum and jejunum (pale strip): iron and fat absorption are impaired.') },
  pei: { t: { lipase: [-1, 'früh, stark'], protease: [-1, 'vermindert'], amylase: [-1, 'gering'] }, pan: 0.15, fib: 1,
    note: tx('Asinus fibrotik, granül az: lümene çok az enzim ulaşır (küçük, soluk enzimler). Yağ sindirimi ilk ve en çok bozulur; karbonhidrat en az.', 'The acinus is fibrotic with few granules: very little enzyme reaches the lumen (small, pale enzymes). Fat digestion is impaired first and most; carbohydrate least.') },
  cf: { t: { ductal: [-1, 'CFTR defekt'], acinar: [-1, 'Gang verstopft'] }, plug: 1, duct: 0.1, pan: 0.3, fib: 1,
    note: tx('Kanal hücresinde CFTR bozuk (gri): Cl⁻ ve HCO₃⁻ salgılanmaz, salgı koyulaşır ve kanalı tıkar (pembe tıkaç); asinus zamanla harap olur.', 'CFTR is defective in the duct cell (grey): Cl⁻ and HCO₃⁻ are not secreted, the secretion thickens and blocks the duct (pink plug); the acinus is destroyed over time.') },
  cholera: { t: { crypt: [1, 'Cl⁻-Sekretion ↑↑'], water: [-1, 'Nettosekretion'] }, toxin: 1, cl: 3.5, water: -1,
    note: tx('Kolera toksini (enterositte) cAMP\'yi sürekli artırır: kript hücresi çok Cl⁻ salgılar, su lümene akar. SGLT1 sağlam kalır (ORS).', 'Cholera toxin (on the enterocyte) keeps cAMP high: the crypt cell secretes much Cl⁻ and water flows into the lumen. SGLT1 stays intact (ORS).') },
  ileum: { t: { b12: [-1, 'Cubilin fehlt'], sites: [-1, 'Ileum fehlt'] }, cut: 1, b12: 0,
    note: tx('İleum yok (şeritte kırmızı boşluk): IF-B₁₂ ve safra asitleri geri emilemez; kubilin (gri) iş görmez.', 'No ileum (red gap in the strip): IF-B₁₂ and bile acids cannot be absorbed; cubilin (grey) is not working.') },
  orlistat: { t: { lipase: [-1, 'gehemmt'] }, lip: 0,
    note: tx('Lipaz (gri) orlistata kovalent bağlı: trigliseritler parçalanmaz, yağın yaklaşık %30\'u dışkıyla atılır.', 'Lipase (grey) is covalently bound to orlistat: triglycerides are not split, about 30 % of the fat is excreted with the stool.') },
  hepcidin: { t: { iron: [-1, 'Hepcidin ↑'] }, fpn: 0,
    note: tx('Sahne iltihabı gösterir: hepsidin ferroportine bağlanır (gri), demir enterositte ferritinde kalır. Hemokromatozda tersi: hepsidin az, ferroportin hep açık, emilim artar (tabloda ↑).', 'The scene shows inflammation: hepcidin binds ferroportin (grey), iron stays in the enterocyte as ferritin. In hemochromatosis it is the other way round: little hepcidin, ferroportin always open, absorption rises (↑ in the table).') },
};
// görünüm başına çizim notu (sadeleştirmeler)
const DRAWN = {
  acid: tx('Belegzelle, komşu hücreler ve sinir tek çizimde; gerçekte G hücresi antrumda, Belegzelle ve Hauptzelle korpus bezlerinde; Canaliculi çizilmedi.',
    'Belegzelle, neighboring cells and nerve in one drawing; in reality the G cell is in the antrum, Belegzelle and Hauptzelle in the corpus glands; the canaliculi are not drawn.'),
  enz: tx('Yol şematik: organların boyu ve yeri gerçek değil; pankreas asinusu büyütülmüş, ince bağırsak açık bir kesit.',
    'The path is schematic: organ sizes and positions are not real; the pancreatic acinus is enlarged, the small intestine is an opened section.'),
  abs: tx('Bütün taşıyıcılar tek bir enterositte; gerçekte bölüme göre değişir (şerit: emilim yerleri). Mikrovilluslar kısaltılmış.',
    'All transporters in one enterocyte; in reality they differ by segment (strip: sites of absorption). The microvilli are shortened.'),
};

// ======================================================================================================
// --- sahne yerleşimi (yerel birim ≈ cm; ekranda +x sağ) ---
const ACID_BOX = new THREE.Box3(V(-9.0, -4.0, -1), V(8.7, 4.9, 1.3));
const ENZ_BOX = new THREE.Box3(V(-8.9, -5.3, -1), V(8.7, 4.8, 1.3));
const ABS_BOX = new THREE.Box3(V(-8.8, -4.7, -1), V(8.7, 4.3, 1.3));
// Magensäure: akışlar [ad, ilgili parçalar, katsayı anahtarı, nokta, renk, hız, yol]
const ACID_FLOWS = [
  ['hplus', ['hkatpase', 'ca'], 'acid', 5, ION.h, 0.9, [[0.7, -0.2], [0.1, 0.7], [-0.95, 1.9], [-1.0, 2.8], [-0.9, 3.5], [-0.4, 4.3]]],
  ['kcycle', ['hkatpase', 'clk'], 'acid', 3, ION.k, 0.7, [[-0.2, 3.6], [-0.55, 2.8], [-0.2, 2.0], [0.9, 1.8], [1.45, 2.8], [1.6, 3.6]]],
  ['cl', ['ae', 'clk'], 'acid', 4, ION.cl, 0.8, [[-0.4, -3.6], [0.25, -2.2], [1.2, -0.9], [2.3, 1.4], [2.4, 2.8], [2.6, 3.6]]],
  ['hco3', ['ca', 'ae'], 'acid', 4, ION.hco3, 0.8, [[0.7, -0.2], [0.55, -1.2], [0.55, -2.2], [1.0, -3.55], [3.0, -3.6], [5.5, -3.55]]],
  ['ach', ['m3'], 'ach', 2, SIG.ach, 0.5, [[-3.05, 2.05], [-2.5, 2.0]]],
  ['gastrin', ['cck2'], 'gastrin', 3, SIG.gastrin, 0.9, [[-7.2, -2.7], [-7.0, -3.55], [-4.5, -3.62], [-1.6, -3.6], [-1.3, -2.5]]],
  ['gastrin2', ['cck2'], 'gastrin', 2, SIG.gastrin, 0.7, [[-6.5, -3.62], [-4.2, -3.6], [-4.0, -1.45]]],
  ['hist', ['h2'], 'hist', 2, SIG.hist, 0.55, [[-3.4, -0.65], [-2.5, -0.5]]],
  ['sst', ['sst'], 'sst', 2, SIG.sst, 0.6, [[-4.0, 1.1], [-2.5, 0.85]]],
  ['sst2', ['sst'], 'sst', 2, SIG.sst, 0.6, [[-5.15, 0.75], [-6.0, -0.3], [-6.75, -1.05]]],
  ['pge', ['pg'], 'pg', 2, SIG.pge, 0.4, [[2.4, -3.2], [2.55, -2.5]]],
  ['pepsinogen', ['pepsin'], 'pep', 3, SIG.pep, 0.6, [[5.6, 1.6], [5.6, 2.8], [5.4, 3.7], [6.4, 4.3]]],
  ['ifb12', ['if'], 'if', 2, SIG.ifc, 0.5, [[3.25, 2.1], [3.3, 2.9], [3.4, 3.8]]],
  ['duo', ['intestinal'], 'duo', 2, SIG.sec, 0.6, [[6.9, -2.0], [5.4, -2.6], [4.1, -2.15]]],
];
// Verdauung: yol ve besinlerin adım yolları (merkez çizgi; besinler şeritlerde yan yana)
const DUO = [[-3.5, 0.0], [-2.7, -0.1], [-2.2, -0.9], [-1.85, -1.9], [-0.8, -2.35], [0.6, -1.85]];
const DUCT = [[2.4, 2.6], [1.75, 2.15], [1.0, 1.45], [0.0, 0.55], [-1.0, -0.35], [-1.78, -0.85]];
const BILE = [[-3.2, 2.35], [-2.35, 1.25], [-1.5, -0.3], [-1.78, -0.85]];
const SEC_ARR = [[-1.5, -1.45], [0.05, -0.55], [0.95, 0.75], [1.15, 1.25]];
const CCK_ARR = [[0.75, -1.2], [1.85, 0.25], [2.25, 1.75]];
const MEAL_PATH = {
  mouth: [[-7.8, 4.0], [-7.5, 3.5], [-7.1, 2.6], [-6.6, 1.95]],
  stomach: [[-6.6, 1.95], [-6.1, 0.9], [-5.3, 0.15], [-4.4, -0.2], [-3.5, 0.0]],
  duodenum: DUO,
  lumen: [[0.6, -1.8], [1.8, -1.8], [3.0, -1.8], [3.9, -1.8]],
  brushb: [[3.9, -1.8], [4.3, -2.3], [4.45, -2.72]],
  uptake: [[4.45, -2.72], [4.5, -3.1], [4.55, -3.55]],
  export: [[4.55, -3.55], [4.6, -4.25], [3.4, -4.28], [2.0, -4.28]],
  colon: [[5.2, -1.8], [6.3, -1.8], [7.3, -1.55], [7.95, -0.4], [8.05, 1.2], [7.6, 2.7]],
};
const MEAL_FAT = { export: [[4.55, -3.55], [4.75, -4.95], [3.4, -5.0], [2.0, -5.0]] };
const LANE = { mouth: 0.22, stomach: 0.38, duodenum: 0.2, lumen: 0.42, brushb: 0.3, uptake: 0.3, export: 0.18, colon: 0.24 };
const LANE_OF = { carb: 1, protein: 0, fat: -1 };
const ENZ_FLOWS = [
  ['enzymes', ['acinar', 'zymogen', 'enteropeptidase', 'protease', 'amylase', 'lipase'], 'enzymes', 6, SIG.pep, 0.9, DUCT],
  ['hco3', ['ductal', 'secretin'], 'hco3', 5, ION.hco3, 0.9, DUCT.slice(1)],
  ['bile', ['lipase', 'cck'], 'bile', 4, SIG.bile, 0.8, BILE],
  ['secretin', ['secretin'], 'secretin', 3, SIG.sec, 0.7, SEC_ARR],
  ['cck', ['cck', 'acinar'], 'cck', 3, SIG.cck, 0.7, CCK_ARR],
  ['saliva', ['amylase'], 'saliva', 2, 0xe9ecf2, 0.6, [[-6.35, 4.45], [-6.9, 4.25], [-7.4, 4.05]]],
  ['lipolysis', ['lipase'], 'lipolysis', 3, NUT.fat, 0.6, [[3.4, -2.25], [3.9, -2.45], [4.3, -2.62]]],
  ['peptides', ['protease', 'enteropeptidase', 'brush'], 'peptides', 3, NUT.protein, 0.6, [[2.6, -1.8], [3.3, -2.2], [3.8, -2.62]]],
  ['mono', ['brush', 'amylase'], 'mono', 3, NUT.carb, 0.6, [[1.8, -1.35], [2.6, -2.2], [3.0, -2.62], [3.05, -3.2]]],
  ['absorb', ['export'], 'absorb', 4, 0xc0504d, 0.8, [[5.2, -3.5], [5.3, -4.25], [3.0, -4.28], [0.4, -4.25]]],
  ['lymph', ['export', 'lipase'], 'absorb', 3, NUT.fat, 0.6, [[5.0, -3.5], [5.2, -4.95], [3.0, -5.0], [0.4, -4.95]]],
];
// Resorption: taşıyıcıların x yeri (apikal y = 2.7, bazolateral y = −2.3), akışlar
const AX = { sglt1: -4.6, glut5: -3.4, pept1: -2.2, aa: -1.0, fat: 0.4, iron: 1.7, calcium: 2.8, b12: 3.8, glut2: -4.0, nak: -2.7, water: 4.5 };
const AP = 2.7, BL = -2.3, CAP = -3.35, LYM = -4.3;
const ABS_FLOWS = [
  ['glc', ['sglt1', 'glut2'], 'glc', 4, ABS_COL.glc, 0.8, [[-4.6, 3.9], [-4.6, AP], [-4.4, 0.2], [-4.05, BL], [-4.0, CAP], [-2.0, CAP]]],
  ['na', ['sglt1', 'aa'], 'na', 3, ABS_COL.na, 0.8, [[-4.85, 3.9], [-4.8, AP], [-3.8, 0.6], [-2.75, BL], [-2.7, CAP], [-1.5, CAP]]],
  ['fru', ['glut5', 'glut2'], 'glc', 3, ABS_COL.fru, 0.8, [[-3.4, 3.9], [-3.4, AP], [-3.8, 0.0], [-3.95, BL], [-3.9, CAP], [-1.8, CAP]]],
  ['pep', ['pept1'], 'pep', 3, ABS_COL.pep, 0.6, [[-2.2, 3.9], [-2.2, AP], [-2.2, 1.1], [-1.5, 0.1]]],
  ['aa', ['aa', 'pept1'], 'aa', 3, ABS_COL.aa, 0.8, [[-1.0, 3.9], [-1.0, AP], [-1.1, 0.2], [-1.0, BL], [-1.0, CAP], [0.6, CAP]]],
  ['fat', ['fat'], 'fat', 4, ABS_COL.fat, 0.6, [[0.4, 3.9], [0.4, AP], [0.45, 0.6], [0.4, -1.1], [0.4, BL], [0.5, LYM], [1.6, LYM]]],
  ['fe', ['iron'], 'fe', 3, ABS_COL.fe, 0.6, [[1.7, 3.9], [1.7, AP], [1.7, 0.25]]],
  ['fe2', ['iron'], 'fe2', 3, ABS_COL.fe, 0.6, [[1.7, 0.25], [1.75, BL], [1.8, CAP], [3.2, CAP]]],
  ['ca', ['calcium'], 'ca', 3, ABS_COL.ca, 0.7, [[2.8, 3.9], [2.8, AP], [2.8, 0.25], [2.8, BL], [2.85, CAP], [4.0, CAP]]],
  ['b12', ['b12'], 'b12', 3, ABS_COL.b12, 0.6, [[3.8, 3.9], [3.8, AP], [3.75, 0.2], [3.8, BL], [3.85, CAP], [4.6, CAP]]],
  ['water', ['water'], 'water', 4, ABS_COL.water, 0.8, [[4.5, 3.9], [4.5, AP], [4.5, 0.2], [4.5, BL], [4.45, CAP]]],
  ['cl', ['crypt'], 'cl', 3, ABS_COL.cl, 0.7, [[-9.0, -1.3], [-8.5, -1.3], [-7.6, -0.6], [-7.5, 0.1], [-7.5, 1.5], [-7.4, 2.9], [-6.9, 3.6]]],
];

// --- yardımcılar (sahne) ---
const cr = (pts, z = 0) => new THREE.CatmullRomCurve3(pts.map(([x, y, zz = z]) => V(x, y, zz)), false, 'centripetal');
const tubeM = (curve, r, mat, seg = 32, rad = 8) => new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat);
const noRay = o => { o.traverse(c => { c.raycast = () => {}; c.userData.thru = true; }); return o; };
const hitMat = new THREE.MeshBasicMaterial(); hitMat.visible = false;
const hitTube = (curve, key, r) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 6, false), hitMat); m.userData.noGlow = true; return tag(m, key); };
const hitBox = (w, h, d, key, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat); m.position.set(x, y, z); m.userData.noGlow = true; return tag(m, key); };
const setCol = (m, c) => { m.color.setHex(c); m.emissive.setHex(c); };
// aynı malzemeli küçük parçaları tek Mesh'te birleştirir (çizim çağrısı azalır)
function fuse(meshes, mat) {
  const gs = meshes.map(m => { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); m.geometry.dispose(); return g; });
  const out = new THREE.Mesh(mergeGeometries(gs, false), mat || meshes[0].material);
  for (const g of gs) g.dispose();
  return out;
}
// yuvarlak köşeli dikdörtgen (hücre): kalınlıklı saydam gövde ve önde zar çizgisi
function rrect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function cell(w, h, r, depth, mat, memMat) {
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(rrect(w, h, r), { depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2, curveSegments: 6 });
  geo.translate(0, 0, -depth / 2);
  const body = new THREE.Mesh(geo, mat);
  const pts = rrect(w, h, r).getPoints(10).map(p => V(p.x, p.y, depth / 2 + 0.06)); pts.pop();
  const mem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.05, 6, true), memMat);
  g.add(body, mem); g.userData.body = body;
  return g;
}
const polyPts = (pts, z = 1) => { const P = pts.map(([x, y, zz = z]) => V(x, y, zz)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); return { pts: P, L, len: L.at(-1) || 1e-6 }; };
function along(pl, f, out) {
  const d = clamp01(f) * pl.len; let i = 1;
  while (i < pl.L.length - 1 && pl.L[i] < d) i++;
  const a = pl.L[i - 1], b = pl.L[i];
  return out.lerpVectors(pl.pts[i - 1], pl.pts[i], b > a ? (d - a) / (b - a) : 0);
}
function pump(mat, x, y, z, r, len, axis = 'x') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat); m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
}
// yedi geçişli reseptör (dört küçük kapsül): wall = dikey zar (sol duvar), değilse yatay zar
function rec7(mat, x, y, z, wall) {
  return fuse([-1.5, -0.5, 0.5, 1.5].map(i => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.3, 3, 6), mat);
    if (wall) { m.rotation.z = Math.PI / 2; m.position.set(x, y + i * 0.115, z); } else m.position.set(x + i * 0.115, y, z); return m; }), mat);
}
// kanal (ortası açık iki yarım)
function chan(mat, x, y, z, wall = false) {
  return fuse([-1, 1].map(i => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 3, 8), mat);
    if (wall) { m.rotation.z = Math.PI / 2; m.position.set(x, y + i * 0.14, z); } else m.position.set(x + i * 0.14, y, z); return m; }), mat);
}
// enzim simgesi: ağzı (kesik dilimi) `ang` yönüne bakan küre
function enzyme(mat, x, y, z, r = 0.26, ang = 0, gap = 1.1) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12, ang - Math.PI + gap / 2, Math.PI * 2 - gap), mat);
  m.rotation.x = Math.PI / 2; m.position.set(x, y, z); return m;
}
// boncuk zinciri (polimer), Y biçimli antikor, kıvrık bakteri
const beads = (mat, pts, r = 0.1, z = 0.5) => fuse(pts.map(([x, y]) => sphere(r, mat, x, y, z)), mat);
function antibody(mat, x, y, z, a = 0) {
  const g = new THREE.Group();
  for (const [dx, dy, rot, len] of [[0, -0.16, 0, 0.24], [-0.11, 0.1, 0.6, 0.2], [0.11, 0.1, -0.6, 0.2]]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, len, 3, 6), mat); c.position.set(dx, dy, 0); c.rotation.z = rot; g.add(c); }
  g.position.set(x, y, z); g.rotation.z = a; return g;
}
function bacterium(mat, x, y, z, a = 0) {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 14, 2.2), mat); g.add(b);
  const f = new THREE.Mesh(new THREE.TubeGeometry(cr([[0.22, 0], [0.38, -0.12], [0.5, 0.02], [0.66, -0.1]], 0), 8, 0.015, 4, false), mat); g.add(f);
  g.position.set(x, y, z); g.rotation.z = a; return g;
}
// sinyal oku: eğri boyunca ince tüp (ya da kesik) ve ucunda koni (uyarı) ya da çubuk (⊣ baskı); malzeme döner (etkin fazda parlar)
function sigArrow(pts, col, { inhib = false, r = 0.045, z = 0.5, dash = false } = {}) {
  const mat = std(col, { opacity: 0.9, emissive: 0.5 }), c = cr(pts, z), parts = [];
  if (dash) { const P = c.getSpacedPoints(26); for (let i = 0; i < P.length - 1; i += 2) parts.push(tubeM(new THREE.LineCurve3(P[i], P[i + 1]), r, mat, 1, 5)); }
  else parts.push(tubeM(c, r, mat, 24, 6));
  const end = c.getPointAt(1), tg = c.getTangentAt(1);
  if (inhib) { const bar = box(0.36, 0.075, 0.075, mat, end.x, end.y, end.z); bar.rotation.z = Math.atan2(tg.y, tg.x) + Math.PI / 2; parts.push(bar); }
  else { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), mat); cone.position.copy(end); cone.quaternion.setFromUnitVectors(V(0, 1, 0), tg); parts.push(cone); }
  return { mesh: fuse(parts, mat), mat, curve: c };
}

// ======================================================================================================
// --- tablolar (SVG dizesi; metinde <sub> yok, <tspan>) ---
const f1 = v => (Number.isFinite(v) ? v.toFixed(1) : '0');
const txt = (x, y, s, cls = 'bl-ax', anchor = '', extra = '') => `<text class="${cls}" x="${f1(x)}" y="${f1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${extra}>${s}</text>`;
const shareNum = s => { const m = String(s || '').match(/(\d+(?:[.,]\d+)?)\s*%/); return m ? parseFloat(m[1].replace(',', '.')) : 0; };
const shareShort = s => String(s || '').replace(/\s*\(.*$/, '');
const PH_SHORT = { cephalic: 'kephal', gastric: 'gastral', intestinal: 'intestinal', inter: 'interdigestiv' };
// besin biçiminin küçük SVG simgesi (besin tablosu)
function glyph(form, cx, cy, col) {
  const c = (x, y, r, extra = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" style="fill:${col}"${extra}></circle>`;
  const chain = k => `<line class="dg-bond" x1="${f1(cx - (k - 1) * 2.6)}" x2="${f1(cx + (k - 1) * 2.6)}" y1="${f1(cy)}" y2="${f1(cy)}"></line>` + Array.from({ length: k }, (_, i) => c(cx + (i - (k - 1) / 2) * 5.2, cy, 2.3)).join('');
  switch (form) {
    case 'chain4': return chain(4);
    case 'chain3': return chain(3);
    case 'chain2': return chain(2) + c(cx + 8, cy + 3, 1.8);
    case 'one': return c(cx - 4, cy, 2.3) + c(cx + 4, cy - 2, 2.3);
    case 'ball': return c(cx, cy, 6) + `<path class="dg-bond" d="M${f1(cx - 3)},${f1(cy - 1)} q2,-3 3,0 t3,0"></path>`;
    case 'fiber': return chain(4).replaceAll(`fill:${col}`, 'fill:#9a8f7a');
    case 'trace': return c(cx, cy, 1.6);
    case 'drop': return c(cx, cy, 6);
    case 'emul': return c(cx - 4.5, cy + 1.5, 3) + c(cx + 4, cy + 2, 2.6) + c(cx, cy - 3, 2.8);
    case 'micelle': return Array.from({ length: 7 }, (_, i) => c(cx + 4.6 * Math.cos(i / 7 * Math.PI * 2), cy + 4.6 * Math.sin(i / 7 * Math.PI * 2), 1.4)).join('');
    case 'tag': return c(cx, cy, 4.4, ' class="dg-ring"');
    case 'chylo': return c(cx, cy, 4.6) + `<circle class="dg-shell" cx="${f1(cx)}" cy="${f1(cy)}" r="7"></circle>`;
    default: return '';
  }
}

export function createDigest({ stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }) {
  let D = null, loading = null, ctrl = null, failed = false;
  // view: açık görünüm; part: seçili acid / enz / abs öğesi; step: seçili phases (acid) ya da meal (enz) adımı; mod: seçili
  // etki; t: canlandırma zamanı (s)
  const n = { view: 'acid', part: null, step: null, mod: null, t: 0, playing: true, last: 0, want: null, liveKey: '' };
  let scene = null, hide = null, origin = null, boxKey = '', narrowNow = null;
  const S = {};                                                 // sahne türü ('acid' | 'enz' | 'abs') -> sahne nesnesi
  // 3B seçici `pick3` adını taşır: `pick` uilang.js'in içerik dili seçicisidir (aynı adlı yerel değişken onu gölgeler ve
  // bütün açıklamalar boş çıkar; micro-view.js bu yüzden `pick as pickText` alır)
  const pick3 = createPicker(stage);
  const maps = {};                                              // SVG'lerin canlı imleç yerleri

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        if (!Array.isArray(d?.acid) || !d.acid.length) throw new Error('acid yok');
        D = d; facts?.push(...(d.quiz || [])); setPart(n.want); n.want = null;
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('sindirim verisi yüklenemedi:', e); ui?.notify?.(tx('Sindirim sekmesinin verisi yüklenemedi', 'Could not load the Digestion tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }

  // --- veri erişimi ---
  const arr = k => (Array.isArray(D?.[k]) ? D[k] : []);
  const groupOf = k => SCENE_KEYS.find(g => arr(g).some(x => x.key === k)) || null;          // öğenin grubu = sahnesi
  const partOf = k => (k ? SCENE_KEYS.map(g => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const stepList = v => (STEPS_OF[v] ? arr(STEPS_OF[v]) : []);
  const stepOf = (k, v = n.view) => (k ? stepList(v).find(x => x.key === k) || null : null);
  const modOf = k => (k ? MOD_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const modGroup = k => MOD_GROUPS.map(([g]) => g).find(g => arr(g).some(x => x.key === k)) || null;
  const curMod = () => (n.view === 'mod' ? modOf(n.mod) : null);
  const flags = () => { const m = curMod(); return m ? MODS[m.key] || {} : {}; };
  const curLab = () => { const m = curMod(); return m && modGroup(m.key) === 'acidmod' ? labOf(m) : { ...NORMAL_LAB }; };
  function sceneKind() {
    if (n.view !== 'mod') return n.view;
    const m = modOf(n.mod); if (!m) return 'acid';
    const first = (m.target || []).map(groupOf).find(Boolean);
    return SCENE_OF[modGroup(m.key)] || first || 'enz';
  }
  // hedef yönü: MODS.t, yoksa veriden (asit etkisinde asit salgısı, bozuklukta kayıp / kazanç) ya da −1
  function dirOf(m, k) {
    const d = MODS[m.key]?.t?.[k]; if (d !== undefined) return Array.isArray(d) ? d[0] : d;
    if (modGroup(m.key) === 'acidmod') { const a = labOf(m).acid; return (a === 'up' || a === 'up2') && k !== 'sst' && k !== 'pg' ? 1 : -1; }
    return balOf(m, 'gain').length && !balOf(m, 'loss').length ? 1 : -1;
  }
  const markQ = k => { const d = MODS[n.mod]?.t?.[k]; return Array.isArray(d) ? d[1] : ''; };
  // seçili etkinin hedefleri ve yönleri { anahtar: −1 | 1 } (bütün hedefler; sahnede yalnız o sahnenin öğeleri işaretlenir)
  function targets() { const m = curMod(), out = {}; if (m) for (const k of m.target || []) if (partOf(k)) out[k] = dirOf(m, k); return out; }
  function marks() { const k = sceneKind(), t = targets(); return Object.fromEntries(Object.entries(t).filter(([q]) => groupOf(q) === k)); }
  const narrow = () => stage.canvas.clientWidth < 760;
  const btnName = s => { let t = String(s).split(':')[0]; if (t.length > 30) t = t.replace(/\s*\([^)]*\)\s*$/, ''); if (t.length > 32) t = t.slice(0, 29).replace(/\s+\S*$/, '') + '…'; return t; };

  // spec: '[görünüm[:anahtar]]'
  function setPart(spec) {
    if (!spec) return; if (!D) { n.want = spec; return; }
    const [v, k] = String(spec).split(':');
    if (!VIEWS.some(([x]) => x === v)) return;
    if (v !== n.view) { n.view = v; n.part = null; n.step = null; }
    if (!k) return;
    if (v === 'mod') { if (modOf(k)) { n.mod = k; n.part = null; } return; }
    if (partOf(k) && groupOf(k) === v) { n.part = k; n.step = null; } else if (stepOf(k, v)) { n.step = k; n.part = null; }
  }
  const spec = () => {
    if (!D) return n.want || '';   // veri gelene kadar istenen adres korunur (micro-view.js ile aynı)
    const k = n.view === 'mod' ? n.mod : n.part || n.step;
    return n.view === 'acid' && !k ? '' : n.view + (k ? ':' + k : '');
  };

  // o an oynayan adım: adım seçiliyse onun içinde, değilse bütün adımlar sırayla (adım başına T_STEP saniye)
  function playing(kind = sceneKind(), t = n.t) {
    if (n.view === 'mod') return null;
    const L = stepList(kind); if (!L.length) return null;
    let i, u;
    const sel = n.view === kind && n.step ? L.findIndex(x => x.key === n.step) : -1;
    if (sel >= 0) { i = sel; u = modp(t, T_STEP) / T_STEP; }
    else { const x = modp(t, L.length * T_STEP); i = Math.min(L.length - 1, Math.floor(x / T_STEP)); u = (x - i * T_STEP) / T_STEP; }
    return { key: L[i].key, i, n: L.length, u, step: L[i] };
  }

  // ======================================================================================================
  // --- sahne ---
  const GEO = { dot: new THREE.SphereGeometry(0.09, 8, 6), ring: new THREE.TorusGeometry(0.42, 0.05, 8, 30), unit: new THREE.SphereGeometry(1, 14, 10) };
  const ringMat = { [-1]: basic(0xff5a4d), 1: basic(0x7dff8a) };
  const mkRing = (p, r = 1) => { const m = noRay(new THREE.Mesh(GEO.ring, ringMat[-1])); m.position.copy(p); m.scale.setScalar(r); m.visible = false; m.userData.dgMark = true; return m; };
  const dotsMesh = cap => { const m = noRay(new THREE.InstancedMesh(GEO.dot, new THREE.MeshBasicMaterial({ color: 0xffffff }), cap)); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; };
  // etiketli parça: at (çizgi ucu ve halka), lp (etiket yeri), align; dar ekranda ayrı yer (lpN, alignN) verilebilir
  function addPart(s, key, at, lp, align = '', r = 1, lpN = null, alignN = null) { const ring = mkRing(at, r); s.g.add(ring); s.parts[key] = { at, lp, align, lpN, alignN, mark: ring }; }
  const sigOf = (s, key, a) => { (s.sig[key] ||= []).push(a.mat); return a.mesh; };

  function build() {
    if (scene) return;
    scene = new THREE.Group(); scene.name = 'gut-digest';
    S.acid = buildAcid(); S.enz = buildEnz(); S.abs = buildAbs();
    for (const k of SCENE_KEYS) { scene.add(S[k].g); collectEmi(S[k]); }
  }
  // oynayan adımda parlayacak malzemeler: anahtarlı parça ve adım nesnelerinin standart malzemeleri ve ışıma payları (sinyal
  // oklarının malzemeleri ayrı: s.sig; vuruş kutuları ve akan noktalar hariç)
  function collectEmi(s) {
    const sig = new Set(Object.values(s.sig).flat()), M = new Map();
    s.g.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh || o.material === hitMat || !o.material?.isMeshStandardMaterial || sig.has(o.material)) return;
      let key = null; for (let q = o; q && q !== s.g; q = q.parent) if (q.userData.mk) { key = q.userData.mk; break; }
      if (!key) return;
      const e = M.get(o.material) || { base: o.material.emissiveIntensity, keys: new Set() }; e.keys.add(key); M.set(o.material, e);
    });
    s.emi = M;
  }

  // ---- Magensäure ----
  function buildAcid() {
    const g = new THREE.Group(); g.name = 'digest-acid';
    const s = { g, parts: {}, box: ACID_BOX, dir: V(0.03, 0.08, 1), dims: acidDims, sig: {}, mats: {} };
    // lümen ve kapiller (dekor)
    g.add(noRay(box(9.8, 1.9, 0.5, std(0x9fd0e6, { opacity: 0.1, emissive: 0.3 }), 2.3, 3.95, -0.45)));
    g.add(noRay(tubeM(cr([[-8.7, -3.6], [-3.0, -3.62], [2.0, -3.6], [7.0, -3.55]]), 0.32, std(0xc0504d, { opacity: 0.3, emissive: 0.3 }), 40, 12)));
    // Belegzelle: gövde, çekirdek, mitokondriler, mikrovilluslar (tıklanmaz)
    s.mats.par = std(0xf2a0b4, { opacity: 0.3, emissive: 0.28 }); s.mats.parMem = std(0xf7c0cc, { emissive: 0.4 });
    { const c = cell(6.2, 5.0, 0.7, 1.2, s.mats.par, s.mats.parMem); c.position.set(0.8, 0.3, 0); g.add(noRay(c));
      g.add(noRay(sphere(0.55, std(0x6b4c8a, { opacity: 0.75, emissive: 0.22 }), 2.1, -1.2, 0.2, 1, 0.85, 0.7)));
      s.mats.mito = std(0xd86a7a, { opacity: 0.85, emissive: 0.3 });
      g.add(noRay(fuse([[-1.5, 0.45, 0.3], [-0.9, -1.0, 0.5], [1.6, 0.35, -0.4], [3.2, 0.2, 0.8], [3.3, 1.5, -0.3], [-1.6, -1.7, 0.2], [3.1, -1.6, 0.6], [0.4, 1.25, -0.5], [-0.3, -1.65, 1.2], [1.7, 1.35, 0.3], [2.6, -0.6, -0.7]]
        .map(([x, y, a]) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.3, 3, 8), s.mats.mito); m.position.set(x, y, 0.15); m.rotation.z = a; return m; }), s.mats.mito)));
      g.add(noRay(fuse(Array.from({ length: 15 }, (_, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.22, 3, 6), s.mats.parMem); m.position.set(-1.9 + i * 0.38, 3.02, -0.05); return m; }), s.mats.parMem))); }
    // H⁺/K⁺-ATPase: iki pompa, ATP, tübülovezikül; PPI (etkide)
    { const pg = new THREE.Group(); tag(pg, 'hkatpase');
      s.mats.pump = std(0xff6a4d, { emissive: 0.45 });
      pg.add(pump(s.mats.pump, -1.45, 2.8, 0.45, 0.22, 0.6, 'y'), pump(s.mats.pump, -0.55, 2.8, 0.45, 0.22, 0.6, 'y'));
      const atp = std(0xffd479, { emissive: 0.45 }); pg.add(fuse([sphere(0.09, atp, -1.45, 2.36, 0.5), sphere(0.09, atp, -0.55, 2.36, 0.5)], atp));
      const tv = std(0xff9a80, { opacity: 0.9, emissive: 0.35 });
      pg.add(fuse([[-1.75, 1.8], [-1.05, 1.5], [-0.35, 1.85]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 16), tv); m.position.set(x, y, 0.4); return m; }), tv));
      const pm = std(0xf2f2f2, { emissive: 0.45 });
      s.ppi = noRay(fuse([-1.45, -0.55].map(x => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.2, 3, 6), pm); m.position.set(x + 0.3, 3.08, 0.6); m.rotation.z = 0.7; return m; }), pm)); s.ppi.visible = false; pg.add(s.ppi);
      pg.add(hitBox(1.9, 1.6, 0.8, 'hkatpase', -1.0, 2.35, 0.45)); g.add(pg); }
    // K⁺- ve Cl⁻-kanalları
    { const kg = new THREE.Group(); tag(kg, 'clk');
      kg.add(chan(std(ION.k, { emissive: 0.45 }), 1.45, 2.8, 0.45), chan(std(0x4fc46a, { emissive: 0.45 }), 2.4, 2.8, 0.45));
      kg.add(hitBox(1.7, 1.0, 0.8, 'clk', 1.92, 2.8, 0.45)); g.add(kg); }
    // Intrinsic Factor: vezikül ve lümende IF-B₁₂
    { const ig = new THREE.Group(); tag(ig, 'if');
      s.mats.if = std(SIG.ifc, { emissive: 0.4 });
      ig.add(sphere(0.18, s.mats.if, 3.25, 2.15, 0.45));
      s.ifLum = new THREE.Group(); s.ifLum.add(sphere(0.26, s.mats.if, 3.35, 3.75, 0.4, 1.2, 0.9, 0.8), sphere(0.1, std(0xd03050, { emissive: 0.45 }), 3.62, 3.95, 0.62)); ig.add(s.ifLum);
      ig.add(hitBox(0.95, 2.1, 0.8, 'if', 3.3, 3.0, 0.45)); g.add(ig); }
    // Hauptzelle: gövde (tıklanır), bazofil taban, çekirdek, zimojen granülleri; lümende pepsinojen → pepsin
    { const cg = new THREE.Group(); tag(cg, 'pepsin');
      s.mats.chief = std(0x7d78c8, { opacity: 0.38, emissive: 0.3 }); s.mats.gran = std(SIG.pep, { emissive: 0.45 });
      const c = cell(2.2, 4.6, 0.5, 1.1, s.mats.chief, std(0xa8a4e8, { emissive: 0.4 })); c.position.set(5.6, 0.4, 0); cg.add(c);
      s.mats.rer = std(0x4a4a9a, { opacity: 0.6, emissive: 0.25 }); cg.add(box(1.85, 1.2, 0.3, s.mats.rer, 5.6, -1.15, 0.3));
      cg.add(sphere(0.42, std(0x3f3a7a, { opacity: 0.8, emissive: 0.22 }), 5.6, -0.55, 0.45, 1, 0.8, 0.6));
      cg.add(beads(s.mats.gran, [[5.1, 1.95], [5.6, 2.25], [6.1, 1.9], [5.35, 1.45], [5.9, 1.4], [5.6, 1.8]], 0.15, 0.45));
      s.pepLum = new THREE.Group(); s.pepLum.add(beads(s.mats.gran, [[5.0, 3.65], [5.22, 3.72], [5.44, 3.65]], 0.1, 0.5), beads(std(0xff6a3d, { emissive: 0.45 }), [[6.2, 4.2], [6.42, 4.27], [6.64, 4.2]], 0.1, 0.5));
      s.pepLum.add(sigArrow([[5.6, 3.75], [6.0, 4.05]], 0xff6a3d, { r: 0.03 }).mesh); cg.add(s.pepLum);
      cg.add(hitBox(2.3, 4.7, 0.9, 'pepsin', 5.6, 0.4, 0.2), hitBox(2.0, 1.1, 0.8, 'pepsin', 5.8, 3.95, 0.4)); g.add(cg); }
    // Carboanhydrase (Zn), CO₂ ve H₂O
    { const ag = new THREE.Group(); tag(ag, 'ca');
      ag.add(sphere(0.3, std(0x4fd1c5, { emissive: 0.45 }), 0.7, -0.2, 0.5), sphere(0.08, std(0xb0b6c0, { emissive: 0.4 }), 0.7, -0.2, 0.82));
      ag.add(beads(std(0x9aa3b2, { emissive: 0.35 }), [[0.15, -0.55], [0.05, -0.45]], 0.07, 0.5), beads(std(0xbfe3f0, { emissive: 0.35 }), [[0.2, 0.2], [0.3, 0.3]], 0.07, 0.5));
      ag.add(hitBox(1.3, 1.0, 0.8, 'ca', 0.6, -0.2, 0.5)); g.add(ag); }
    // Cl⁻/HCO₃⁻-Austauscher (bazolateral)
    { const eg = new THREE.Group(); tag(eg, 'ae');
      eg.add(pump(std(ION.hco3, { emissive: 0.45 }), 0.4, -2.2, 0.45, 0.22, 0.6, 'y'));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 6, 18), std(0x4fc46a, { emissive: 0.45 })); ring.rotation.x = Math.PI / 2; ring.position.set(0.4, -2.2, 0.45); eg.add(ring);
      eg.add(hitBox(1.0, 1.0, 0.8, 'ae', 0.4, -2.25, 0.45)); g.add(eg); }
    // PGE₂ → EP3 (bazolateral); NSAR'da PGE₂ yok
    { const pg = new THREE.Group(); tag(pg, 'pg');
      s.mats.ep3 = std(SIG.pg, { emissive: 0.45 }); pg.add(rec7(s.mats.ep3, 2.6, -2.2, 0.45, false));
      s.pge = beads(std(SIG.pge, { emissive: 0.45 }), [[2.25, -2.95], [2.75, -3.05], [3.05, -2.82]], 0.09, 0.5); pg.add(s.pge);
      pg.add(hitBox(1.2, 1.3, 0.8, 'pg', 2.65, -2.55, 0.45)); g.add(pg); }
    // ACh → M3 (sol duvar)
    { const mg = new THREE.Group(); tag(mg, 'm3');
      mg.add(rec7(std(SIG.ach, { emissive: 0.45 }), -2.3, 2.0, 0.45, true), beads(std(0xffffff, { emissive: 0.4 }), [[-2.72, 2.18], [-2.75, 1.84]], 0.06, 0.5));
      mg.add(hitBox(0.9, 0.95, 0.8, 'm3', -2.45, 2.0, 0.45)); g.add(mg); }
    // D-Zelle (Somatostatin): ⊣ Belegzelle (SSTR), ⊣ ECL, ⊣ G
    { const dg = new THREE.Group(); tag(dg, 'sst');
      s.mats.dcell = std(0xe070c0, { opacity: 0.55, emissive: 0.3 }); dg.add(sphere(1, s.mats.dcell, -4.6, 1.2, 0, 0.62, 0.75, 0.45));
      dg.add(beads(std(SIG.sst, { emissive: 0.45 }), [[-4.4, 1.5], [-4.8, 1.0], [-4.35, 0.85], [-4.75, 1.55]], 0.07, 0.4));
      dg.add(rec7(std(SIG.sst, { emissive: 0.45 }), -2.3, 0.85, 0.45, true));
      dg.add(sigOf(s, 'sst', sigArrow([[-3.98, 1.12], [-3.2, 0.98], [-2.55, 0.86]], SIG.sst, { inhib: true })));
      dg.add(sigOf(s, 'sst', sigArrow([[-4.45, 0.48], [-4.25, 0.02]], SIG.sst, { inhib: true })));
      dg.add(sigOf(s, 'sst', sigArrow([[-5.15, 0.78], [-6.0, -0.25], [-6.62, -0.98]], SIG.sst, { inhib: true })));
      dg.add(hitBox(1.4, 1.6, 0.8, 'sst', -4.6, 1.2, 0.3), hitBox(0.7, 0.7, 0.8, 'sst', -2.42, 0.85, 0.45)); g.add(dg); }
    // ECL-Zelle (Histamin) → H2 (sol duvar); H2-Blocker (etkide)
    { const hg = new THREE.Group(); tag(hg, 'h2');
      s.mats.h2 = std(SIG.hist, { emissive: 0.45 }); hg.add(rec7(s.mats.h2, -2.3, -0.5, 0.45, true));
      s.mats.ecl = std(0xc8a8e0, { opacity: 0.55, emissive: 0.3 }); hg.add(sphere(1, s.mats.ecl, -4.0, -0.75, 0, 0.7, 0.62, 0.45));
      hg.add(beads(std(SIG.hist, { emissive: 0.45 }), [[-3.75, -0.55], [-4.2, -0.95], [-3.8, -1.0], [-4.3, -0.5]], 0.07, 0.4));
      hg.add(sigOf(s, 'h2', sigArrow([[-3.3, -0.66], [-2.92, -0.58], [-2.55, -0.52]], SIG.hist)));
      const bm = std(0xf2f2f2, { emissive: 0.45 }); s.h2b = noRay(beads(bm, [[-2.72, -0.32], [-2.74, -0.7]], 0.08, 0.6)); s.h2b.visible = false; hg.add(s.h2b);
      hg.add(hitBox(0.8, 0.85, 0.8, 'h2', -2.45, -0.5, 0.45), hitBox(1.45, 1.3, 0.8, 'h2', -4.0, -0.75, 0.3)); g.add(hg); }
    // G-Zelle (Gastrin) → Blut → CCK2 (Belegzelle, bazolateral) und ECL; Gastrinom (etkide)
    { const cg = new THREE.Group(); tag(cg, 'cck2');
      cg.add(rec7(std(SIG.gastrin, { emissive: 0.45 }), -1.3, -2.2, 0.45, false));
      s.mats.gcell = std(0x9fd86a, { opacity: 0.55, emissive: 0.3 }); s.gcell = sphere(1, s.mats.gcell, -7.2, -1.9, 0, 0.6, 0.82, 0.45); cg.add(s.gcell);
      s.ggran = beads(std(SIG.gastrin, { emissive: 0.45 }), [[-7.0, -2.3], [-7.4, -2.15], [-7.1, -1.65]], 0.07, 0.4); cg.add(s.ggran);
      cg.add(sigOf(s, 'cck2', sigArrow([[-7.2, -2.72], [-7.15, -3.28]], SIG.gastrin)), sigOf(s, 'cck2', sigArrow([[-1.3, -3.3], [-1.3, -2.55]], SIG.gastrin)),
        sigOf(s, 'cck2', sigArrow([[-4.0, -3.3], [-4.0, -1.45]], SIG.gastrin)));
      s.tumor = noRay(fuse([[0, 0, 0.95], [0.5, 0.3, 0.55], [-0.45, 0.35, 0.5], [0.1, -0.55, 0.55]].map(([x, y, r]) => sphere(r, std(0x8fbf4a), -7.2 + x, -1.9 + y, 0.1)), std(0x8fbf4a, { opacity: 0.85, emissive: 0.3, flat: true }))); s.tumor.visible = false; cg.add(s.tumor);
      cg.add(hitBox(0.9, 0.8, 0.8, 'cck2', -1.3, -2.35, 0.45), hitBox(1.3, 1.8, 0.8, 'cck2', -7.2, -1.9, 0.3)); g.add(cg); }
    // N. vagus (adım: cephalic): M3'e ana dal, G hücresine (GRP) yan dal
    { const vg = new THREE.Group(); tag(vg, 'cephalic'); const vm = std(0xffd479, { opacity: 0.92, emissive: 0.4 });
      const c1 = cr([[-8.9, 3.7], [-7.0, 3.65], [-5.0, 3.1], [-3.6, 2.35], [-3.05, 2.06]], 0.35), c2 = cr([[-7.65, 3.67], [-7.55, 1.2], [-7.3, -0.85]], 0.35);
      vg.add(fuse([tubeM(c1, 0.075, vm, 32, 6), tubeM(c2, 0.06, vm, 20, 6), sphere(0.17, vm, -2.95, 2.03, 0.35), sphere(0.14, vm, -7.3, -0.9, 0.35),
        ...[0.25, 0.5, 0.75].map(f => { const p = c1.getPointAt(f); return sphere(0.11, vm, p.x, p.y, p.z); })], vm));
      (s.sig.cephalic ||= []).push(vm);
      vg.add(hitTube(c1, 'cephalic', 0.32), hitTube(c2, 'cephalic', 0.28)); g.add(vg); }
    // Nahrung im Lumen (adım: gastric): peptitler, gerilme
    { const fg = new THREE.Group(); tag(fg, 'gastric'); const fm = std(NUT.protein, { emissive: 0.4 }), cm = std(NUT.carb, { emissive: 0.4 });
      fg.add(beads(fm, [[0.0, 4.15], [0.2, 4.3], [0.42, 4.2], [0.62, 4.35]], 0.1, 0.45), beads(cm, [[0.25, 3.9], [0.47, 3.92], [0.69, 3.88]], 0.09, 0.45), sphere(0.22, std(0xc8b090, { opacity: 0.8, emissive: 0.3 }), 0.95, 4.15, 0.35));
      fg.add(hitBox(1.5, 0.8, 0.7, 'gastric', 0.45, 4.1, 0.4)); g.add(fg); }
    // Duodenum (adım: intestinal): Sekretin, CCK, GIP ⊣ Säuresekretion
    { const dg = new THREE.Group(); tag(dg, 'intestinal'); const c = cr([[7.0, -1.15], [7.7, -2.15], [8.3, -3.25]]);
      dg.add(tubeM(c, 0.42, std(0xe3a88a, { opacity: 0.42, emissive: 0.3 }), 16, 12), beads(std(SIG.sec, { emissive: 0.45 }), [[7.25, -1.35], [7.65, -2.0], [7.95, -2.6]], 0.08, 0.5));
      dg.add(sigOf(s, 'intestinal', sigArrow([[6.85, -2.0], [5.4, -2.6], [4.05, -2.15]], SIG.sec, { inhib: true, dash: true })));
      dg.add(hitTube(c, 'intestinal', 0.5)); g.add(dg); }
    // H. pylori ve otoantikorlar (etkide)
    { const bm = std(0x7ac943, { emissive: 0.45 }); s.hp = noRay(new THREE.Group()); for (const [x, y, a] of [[-1.9, 3.6, 0.3], [-1.3, 4.35, -0.8], [4.4, 3.4, 1.4], [6.8, 3.55, 0.6]]) s.hp.add(bacterium(bm, x, y, 0.5, a)); s.hp.visible = false; g.add(s.hp);
      const am = std(0xfff0a0, { emissive: 0.45 }); s.ab = noRay(new THREE.Group()); for (const [x, y, a] of [[-2.0, 3.45, 0.4], [-0.2, 3.5, -0.3], [2.0, 3.5, 0.2], [3.95, 1.0, -1.2], [-1.85, -1.5, 1.4]]) s.ab.add(antibody(am, x, y, 0.6, a)); s.ab.visible = false; g.add(s.ab); }
    // etiket ve halka yerleri
    addPart(s, 'hkatpase', V(-1.0, 2.85, 0.95), V(-2.7, 5.4, 0.95), 'end', 0.9);
    addPart(s, 'clk', V(1.92, 2.85, 0.95), V(1.3, 5.4, 0.95), '', 0.8);
    addPart(s, 'if', V(3.4, 3.75, 0.95), V(4.0, 5.4, 0.95), 'start', 0.7);
    addPart(s, 'pepsin', V(6.1, 1.9, 0.95), V(7.1, 2.75, 0.95), 'start', 0.9, V(6.7, 2.95, 0.95), '');
    addPart(s, 'ca', V(0.7, -0.2, 0.95), V(1.7, -4.75, 0.95), 'start', 0.75, V(1.5, -4.75, 0.95), '');
    addPart(s, 'ae', V(0.4, -2.2, 0.95), V(0.0, -5.4, 0.95), '', 0.7);
    addPart(s, 'pg', V(2.6, -2.2, 0.95), V(3.9, -5.4, 0.95), '', 0.7);
    addPart(s, 'cck2', V(-1.3, -2.2, 0.95), V(-1.9, -4.75, 0.95), 'end', 0.7, V(-1.7, -4.75, 0.95), '');
    addPart(s, 'm3', V(-2.45, 2.0, 0.95), V(-3.4, 4.55, 0.95), 'end', 0.6, V(-3.2, 4.55, 0.95), '');
    addPart(s, 'sst', V(-4.6, 1.2, 0.95), V(-6.1, 2.35, 0.95), 'end', 0.85, V(-5.9, 2.4, 0.95), '');
    addPart(s, 'h2', V(-4.0, -0.75, 0.95), V(-5.35, -2.5, 0.95), 'end', 0.85, V(-5.4, -2.55, 0.95), '');
    s.dots = dotsMesh(160); g.add(s.dots);
    g.visible = false;
    return s;
  }
  // Etkiye göre Magensäure sahnesi (bayraklar MODS'tan)
  function lookAcid(M) {
    const s = S.acid, at = !!M.atrophy;
    setCol(s.mats.pump, M.pump === 0 ? GREY : 0xff6a4d); s.ppi.visible = M.pump === 0 && !at;
    setCol(s.mats.h2, M.h2 === 0 ? GREY : SIG.hist); s.h2b.visible = M.h2 === 0;
    setCol(s.mats.ep3, M.pg === 0 ? GREY : SIG.pg); s.pge.visible = M.pg !== 0;
    s.hp.visible = !!M.hp; s.ab.visible = !!M.ab;
    s.mats.dcell.opacity = 0.55 * (M.dcell ?? 1);
    s.gcell.visible = s.ggran.visible = !M.tumor; s.tumor.visible = !!M.tumor; s.gcell.scale.set(0.6, 0.82, 0.45).multiplyScalar(M.gcell || 1);
    setCol(s.mats.par, at ? 0x8a8f98 : 0xf2a0b4); setCol(s.mats.mito, at ? 0x7a7f88 : 0xd86a7a);
    setCol(s.mats.chief, at ? 0x7a7f88 : 0x7d78c8); setCol(s.mats.gran, at ? 0x9a9aa2 : SIG.pep);
    s.ifLum.visible = !at; s.pepLum.visible = !at;
  }
  function planAcid(ph, M, lab) {
    const f = PHASE_F[ph] || {}, A = ACID_LVL[lab.acid] ?? 1, G = GAS_LVL[lab.gastrin] ?? 1;
    const lvl = { acid: A, ach: 1, gastrin: G, hist: M.h2 === 0 ? 0.6 : A < 1 ? Math.max(0.5, A) : 1, sst: M.hp ? 0.3 : M.tumor ? 1.5 : 1, pg: M.pg === 0 ? 0 : 1, pep: M.atrophy ? 0.1 : 1, if: M.atrophy ? 0 : 1, duo: 1 };
    return ACID_FLOWS.map(([id, parts, k, cnt, col, speed, pts]) => ({ id, parts, n: Math.max(0, Math.round(cnt * (lvl[k] ?? 1) * (f[k] ?? 1))), col, speed, pl: polyPts(pts, 0.75) }));
  }
  function acidDims(nar) {
    const M = flags(), o = [], d = (text, x, y, cls = 'dimlbl', align = '') => o.push({ text, p: V(x, y, 0.9), cls, align });
    d('Belegzelle', 2.4, 0.75); d(nar ? 'Lumen' : 'Lumen · pH 1–2', 6.4, 4.65);
    if (!nar) { d('Hauptzelle', 5.6, -2.45); d('N. vagus', -8.2, 4.15); d('Blut', -8.3, -4.15); d('Duodenum', 8.0, -3.85); if (!M.hp && !M.ab) d('Nahrung', 0.45, 4.75); }
    if (M.tumor) d('Gastrinom', -7.2, -0.55, 'dimlbl bl-num');
    if (M.hp) d(nar ? 'H. pylori' : 'H. pylori (Urease)', -0.6, 4.65, 'dimlbl bl-num');
    if (M.ab) d(nar ? 'Antikörper' : 'Autoantikörper', -0.1, 4.65, 'dimlbl bl-num');
    if (M.pump === 0 && !M.atrophy) d('PPI', -0.2, 3.55, 'dimlbl bl-num');
    if (M.pg === 0) d(nar ? 'kein PGE₂' : 'COX-1 gehemmt: kein PGE₂', 2.6, -3.0, 'dimlbl bl-num');
    if (M.h2 === 0 && !nar) d('H2-Blocker', -3.0, 0.15, 'dimlbl bl-num');
    return o;
  }

  // ---- Verdauung ----
  function buildEnz() {
    const g = new THREE.Group(); g.name = 'digest-enz';
    const s = { g, parts: {}, box: ENZ_BOX, dir: V(0.03, 0.06, 1), dims: enzDims, sig: {}, mats: {} };
    const gut = () => std(0xe3a88a, { opacity: 0.36, emissive: 0.28 });
    // Mund und Ösophagus (adım: mouth)
    { const mg = new THREE.Group(); tag(mg, 'mouth');
      mg.add(sphere(1, std(0xd9707a, { opacity: 0.55, emissive: 0.3 }), -7.8, 4.0, 0, 0.95, 0.55, 0.5), sphere(1, std(0xe58a8a, { opacity: 0.85, emissive: 0.3 }), -7.85, 3.82, 0.25, 0.5, 0.17, 0.25));
      const tm = std(0xf4f0e6, { emissive: 0.3 }); mg.add(fuse([-8.3, -8.0, -7.7, -7.4].flatMap(x => [box(0.17, 0.14, 0.12, tm, x, 4.36, 0.35), box(0.17, 0.14, 0.12, tm, x, 3.64, 0.35)]), tm));
      const oe = cr([[-7.5, 3.55], [-7.1, 2.6], [-6.6, 1.95]]); mg.add(tubeM(oe, 0.2, gut(), 16, 10), hitTube(oe, 'mouth', 0.3));
      mg.add(hitBox(2.0, 1.2, 0.8, 'mouth', -7.85, 4.0, 0.2)); g.add(mg); }
    // Magen (adım: stomach)
    { const sg = new THREE.Group(); tag(sg, 'stomach');
      const st = sphere(1, std(0xe3a08a, { opacity: 0.42, emissive: 0.3 }), -5.4, 0.75, 0, 1.15, 1.6, 0.7); st.rotation.z = 0.55; sg.add(st);
      sg.add(tubeM(cr([[-4.6, -0.3], [-4.0, -0.1], [-3.5, 0.0]]), 0.28, gut(), 12, 10));
      sg.add(hitBox(2.1, 2.9, 0.9, 'stomach', -5.4, 0.75, 0.2)); g.add(sg); }
    // Duodenum (adım: duodenum) und Papille
    { const c = cr(DUO), dg = new THREE.Group(); tag(dg, 'duodenum');
      dg.add(tubeM(c, 0.42, gut(), 40, 12), hitTube(c, 'duodenum', 0.46));
      const pap = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 14), std(0xc8584f, { emissive: 0.4 })); pap.position.set(-1.8, -0.85, 0.35); dg.add(pap); g.add(dg); }
    // Gallenblase und Gallengang (dekor)
    { const gb = sphere(1, std(0x8fbf4a, { opacity: 0.5, emissive: 0.32 }), -3.5, 3.0, 0, 0.45, 0.8, 0.4); gb.rotation.z = -0.6; g.add(noRay(gb));
      g.add(noRay(tubeM(cr(BILE), 0.08, std(0x9fc860, { opacity: 0.75, emissive: 0.35 }), 24, 6))); }
    // Pankreas: Azinus (acinar), Zymogengranula (zymogen), Gangzellen (ductal), Gang
    s.mats.acin = std(0x7d78c8, { opacity: 0.6, emissive: 0.3 });
    { const ag = new THREE.Group(); tag(ag, 'acinar');
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.4, m = sphere(1, s.mats.acin, 2.4 + 0.66 * Math.cos(a), 2.6 + 0.66 * Math.sin(a), 0, 0.36, 0.26, 0.3); m.rotation.z = a; ag.add(m); }
      ag.add(hitBox(2.0, 2.0, 0.7, 'acinar', 2.4, 2.6, 0.25)); g.add(ag); }
    { const zg = new THREE.Group(); tag(zg, 'zymogen');
      s.mats.zym = std(SIG.pep, { emissive: 0.45 }); s.zym = beads(s.mats.zym, Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2 + 0.4; return [2.4 + 0.36 * Math.cos(a), 2.6 + 0.36 * Math.sin(a)]; }), 0.08, 0.45); zg.add(s.zym);
      zg.add(sphere(0.07, std(0x7cc6ff, { emissive: 0.45 }), 2.4, 2.6, 0.5));   // SPINK1
      zg.add(hitBox(0.75, 0.75, 0.4, 'zymogen', 2.4, 2.6, 0.8)); g.add(zg); }
    { const dg = new THREE.Group(); tag(dg, 'ductal');
      s.mats.duct = std(0x9fb8e0, { opacity: 0.75, emissive: 0.3 }); s.mats.cftr = std(0x4fc46a, { emissive: 0.45 });
      for (const [x, y, a] of [[1.55, 2.05, 0.65], [1.15, 1.65, 0.75]]) { const b = box(0.34, 0.3, 0.3, s.mats.duct, x + 0.16, y - 0.2, 0.15); b.rotation.z = a; dg.add(b); dg.add(sphere(0.06, s.mats.cftr, x + 0.02, y - 0.04, 0.35)); }
      dg.add(hitBox(1.0, 1.0, 0.7, 'ductal', 1.35, 1.75, 0.35)); g.add(dg); }
    g.add(noRay(tubeM(cr(DUCT), 0.08, std(0xd8c8f0, { opacity: 0.75, emissive: 0.35 }), 32, 6)));
    { s.plug = noRay(sphere(0.2, std(0xe87aa0, { emissive: 0.4 }), 0.5, 1.0, 0.1, 1.2, 1.0, 1)); s.plug.visible = false; g.add(s.plug); }
    // S-Zellen (Sekretin) → Gangzellen, I-Zellen (CCK) → Azinus
    { const sg = new THREE.Group(); tag(sg, 'secretin');
      sg.add(beads(std(SIG.sec, { emissive: 0.5 }), [[-1.82, -1.3], [-1.72, -1.62], [-1.62, -1.94]], 0.1, 0.4), sigOf(s, 'secretin', sigArrow(SEC_ARR, SIG.sec, { dash: true })));
      sg.add(hitBox(0.6, 0.9, 0.7, 'secretin', -1.75, -1.6, 0.35), hitTube(cr(SEC_ARR, 0.5), 'secretin', 0.2)); g.add(sg); }
    { const cg = new THREE.Group(); tag(cg, 'cck');
      cg.add(beads(std(SIG.cck, { emissive: 0.5 }), [[0.2, -1.5], [0.5, -1.42], [0.8, -1.48]], 0.1, 0.4), sigOf(s, 'cck', sigArrow(CCK_ARR, SIG.cck, { dash: true })));
      cg.add(hitBox(0.9, 0.55, 0.7, 'cck', 0.5, -1.45, 0.35), hitTube(cr(CCK_ARR, 0.5), 'cck', 0.2)); g.add(cg); }
    // Enteropeptidase (Bürstensaum des Duodenums): Trypsinogen → Trypsin
    { const eg = new THREE.Group(); tag(eg, 'enteropeptidase');
      eg.add(enzyme(std(0x5fc7b0, { emissive: 0.45, side: THREE.DoubleSide }), -0.95, -2.45, 0.45, 0.2, 2.5), beads(std(SIG.pep, { emissive: 0.45 }), [[-0.55, -2.1], [-0.36, -2.06]], 0.08, 0.45));
      eg.add(hitBox(0.8, 0.7, 0.6, 'enteropeptidase', -0.85, -2.35, 0.5)); g.add(eg); }
    // Jejunum (adım: lumen): açık kesit, besin şeritleri
    { const lg = new THREE.Group(); tag(lg, 'lumen'); lg.add(box(5.7, 1.5, 0.6, std(0xe8c0a8, { opacity: 0.2, emissive: 0.3 }), 3.45, -1.8, -0.2)); g.add(lg); }
    // Enzyme im Lumen neben ihrem Substrat: α-Amylase (+ Speichel im Mund), Proteasen, Lipase + Colipase
    s.mats.amy = std(0xd09a20, { emissive: 0.45, side: THREE.DoubleSide }); s.mats.pro = std(0xc23a58, { emissive: 0.45, side: THREE.DoubleSide }); s.mats.lip = std(0xd8c860, { emissive: 0.45, side: THREE.DoubleSide });
    { const ag = new THREE.Group(); tag(ag, 'amylase');
      s.enzL = [];
      const e1 = enzyme(s.mats.amy, 1.75, -1.38, 0.55, 0.24, Math.PI); ag.add(e1); s.enzL.push(e1);
      ag.add(enzyme(s.mats.amy, -7.4, 3.95, 0.45, 0.16, Math.PI));
      ag.add(fuse([[-6.35, 4.5], [-6.1, 4.65], [-6.2, 4.3], [-5.95, 4.42], [-6.45, 4.75]].map(([x, y]) => sphere(0.16, std(0xc9a0dc), x, y, 0.1)), std(0xc9a0dc, { opacity: 0.8, emissive: 0.3 })));
      ag.add(tubeM(cr([[-6.35, 4.45], [-6.9, 4.25], [-7.4, 4.05]], 0.15), 0.04, std(0xc9a0dc, { emissive: 0.35 }), 8, 5));
      ag.add(hitBox(0.6, 0.6, 0.6, 'amylase', 1.75, -1.38, 0.55), hitBox(0.9, 0.8, 0.6, 'amylase', -6.2, 4.5, 0.2)); g.add(ag); }
    { const pg = new THREE.Group(); tag(pg, 'protease');
      const e1 = enzyme(s.mats.pro, 2.6, -1.82, 0.55, 0.24, Math.PI), e2 = enzyme(s.mats.pro, 2.95, -1.55, 0.5, 0.14, Math.PI * 1.2); pg.add(e1, e2); s.enzL.push(e1, e2);
      pg.add(hitBox(0.7, 0.75, 0.6, 'protease', 2.72, -1.72, 0.55)); g.add(pg); }
    { const lg = new THREE.Group(); tag(lg, 'lipase');
      const e1 = enzyme(s.mats.lip, 3.45, -2.25, 0.55, 0.24, Math.PI); lg.add(e1); s.enzL.push(e1);
      lg.add(sphere(0.09, std(0x7cc6ff, { emissive: 0.45 }), 3.75, -2.05, 0.55));   // Colipase
      s.orl = noRay(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 3, 6), std(0xf2f2f2, { emissive: 0.45 }))); s.orl.position.set(3.15, -2.27, 0.7); s.orl.rotation.z = 1.4; s.orl.visible = false; lg.add(s.orl);
      lg.add(hitBox(0.7, 0.6, 0.6, 'lipase', 3.5, -2.2, 0.55)); g.add(lg); }
    // Bürstensaum (brush): Mikrovilli und Enzyme (Lactase hellblau)
    { const bg = new THREE.Group(); tag(bg, 'brush');
      const mv = std(0xf0c8b8, { opacity: 0.85, emissive: 0.35 }); bg.add(fuse(Array.from({ length: 26 }, (_, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 3, 5), mv); m.position.set(0.95 + i * 0.205, -2.66, 0.25); return m; }), mv));
      s.mats.lact = std(0x7cc6ff, { emissive: 0.5 }); bg.add(beads(s.mats.lact, Array.from({ length: 7 }, (_, i) => [1.15 + i * 0.75, -2.5]), 0.065, 0.4));
      bg.add(beads(std(0xf4f0e6, { emissive: 0.45 }), Array.from({ length: 7 }, (_, i) => [1.52 + i * 0.75, -2.5]), 0.055, 0.4));
      bg.add(hitBox(5.4, 0.42, 0.6, 'brush', 3.5, -2.64, 0.45)); g.add(bg); }
    // Enterozyten (adım: uptake)
    { const ug = new THREE.Group(); tag(ug, 'uptake'); const em = std(0xe9b8a0, { opacity: 0.55, emissive: 0.3 }), nm = std(0x6b4c8a, { opacity: 0.7, emissive: 0.22 });
      ug.add(fuse(Array.from({ length: 7 }, (_, i) => box(0.68, 0.92, 0.5, em, 1.25 + i * 0.75, -3.25, 0)), em), fuse(Array.from({ length: 7 }, (_, i) => sphere(0.14, nm, 1.25 + i * 0.75, -3.45, 0.3)), nm));
      ug.add(hitBox(5.3, 0.95, 0.7, 'uptake', 3.5, -3.25, 0.2)); g.add(ug); }
    // Pfortaderblut und Lymphe (adım: export)
    { const xg = new THREE.Group(); tag(xg, 'export');
      const vc = cr([[6.0, -4.25], [3.0, -4.3], [0.45, -4.25]]), lc = cr([[5.8, -4.95], [3.0, -5.0], [0.45, -4.95]]);
      const rm = std(0xc0504d, { opacity: 0.55, emissive: 0.32 }), ym = std(0xf3e6a8, { opacity: 0.6, emissive: 0.32 });
      xg.add(tubeM(vc, 0.2, rm, 24, 8), tubeM(lc, 0.16, ym, 24, 8));
      for (const [c, m, y] of [[vc, rm, -4.25], [lc, ym, -4.95]]) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 10), m); cone.position.set(0.25, y, 0); cone.rotation.z = Math.PI / 2; xg.add(cone); xg.add(hitTube(c, 'export', 0.3)); }
      g.add(xg); }
    // Kolon (adım: colon): Haustren, Bakterien
    { const c = cr(MEAL_PATH.colon.slice(1)), kg = new THREE.Group(); tag(kg, 'colon'); const km = std(0xd9a08a, { opacity: 0.36, emissive: 0.26 });
      kg.add(tubeM(c, 0.5, km, 40, 12), fuse([0.12, 0.3, 0.48, 0.66, 0.84].map(f => { const p = c.getPointAt(f); return sphere(0.62, km, p.x, p.y, -0.05, 1, 0.8, 0.8); }), std(0xd9a08a, { opacity: 0.22, emissive: 0.26 })));
      const bm = std(0x7ac943, { emissive: 0.4 }); kg.add(fuse([[7.4, -1.2, 0.4], [7.85, 0.1, -0.8], [8.05, 0.9, 1.2], [7.75, 2.0, 0.2], [7.2, -1.65, -1.0]].map(([x, y, a]) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 3, 6), bm); m.position.set(x, y, 0.55); m.rotation.z = a; return m; }), bm));
      kg.add(hitTube(c, 'colon', 0.55)); g.add(kg); }
    // etiket ve halka yerleri
    // dar ekranda enzimlerin etiketleri sahnenin altında iki sırada, pankreasınkiler üstte
    addPart(s, 'amylase', V(1.75, -1.38, 0.95), V(1.3, 0.35, 0.95), 'end', 0.6, V(-0.9, -6.6, 0.95), '');
    addPart(s, 'protease', V(2.7, -1.75, 0.95), V(3.0, 0.05, 0.95), 'start', 0.6, V(2.2, -6.6, 0.95), '');
    addPart(s, 'lipase', V(3.5, -2.2, 0.95), V(4.4, -0.65, 0.95), 'start', 0.6, V(4.0, -5.9, 0.95), '');
    addPart(s, 'brush', V(5.2, -2.62, 0.95), V(6.4, -3.35, 0.95), 'start', 0.6, V(6.7, -6.6, 0.95), '');
    addPart(s, 'enteropeptidase', V(-0.95, -2.45, 0.95), V(-1.6, -3.45, 0.95), 'end', 0.55, V(-1.7, -5.9, 0.95), '');
    addPart(s, 'secretin', V(-1.75, -1.6, 0.95), V(-3.1, -2.45, 0.95), 'end', 0.6, V(-3.5, -3.0, 0.95), '');
    addPart(s, 'cck', V(0.5, -1.45, 0.95), V(-0.2, 0.45, 0.95), 'end', 0.55, V(-0.6, 1.5, 0.95), '');
    addPart(s, 'acinar', V(2.85, 3.15, 0.95), V(3.9, 4.15, 0.95), 'start', 0.7, V(3.0, 5.0, 0.95), '');
    addPart(s, 'zymogen', V(2.4, 2.6, 0.95), V(4.1, 2.45, 0.95), 'start', 0.5, V(5.4, 3.5, 0.95), '');
    addPart(s, 'ductal', V(1.35, 1.75, 0.95), V(0.9, 3.75, 0.95), 'end', 0.55, V(0.3, 4.2, 0.95), '');
    s.dots = dotsMesh(120); g.add(s.dots);
    // üç besin: her biri altı küre ve bir kabuk (biçim adıma göre: setForm)
    s.nut = {};
    for (const [k] of NUTS) {
      const tg = noRay(new THREE.Group()), mat = std(NUT[k], { emissive: 0.5 }), spheres = [];
      for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(GEO.unit, mat); m.visible = false; tg.add(m); spheres.push(m); }
      const shell = new THREE.Mesh(GEO.unit, std(0xfff6d0, { opacity: 0.35, emissive: 0.3 })); shell.visible = false; tg.add(shell);
      noRay(tg); g.add(tg); s.nut[k] = { g: tg, mat, spheres, shell, form: '' };
    }
    g.visible = false;
    return s;
  }
  // besin biçimi: kürelerin yeri ve büyüklüğü (yerel, besin grubunun merkezine göre)
  function setForm(t, kind, form) {
    if (t.form === form) return; t.form = form;
    const P = [], r = (x, y, rr) => P.push([x, y, rr]);
    if (form === 'chain4') for (let i = 0; i < 4; i++) r((i - 1.5) * 0.2, 0, 0.1);
    else if (form === 'chain3') for (let i = 0; i < 3; i++) r((i - 1) * 0.2, 0, 0.1);
    else if (form === 'chain2') { r(-0.1, 0, 0.1); r(0.1, 0, 0.1); r(0.32, 0.12, 0.08); }
    else if (form === 'one') { r(-0.12, 0.06, 0.1); r(0.14, -0.06, 0.1); }
    else if (form === 'ball') { r(-0.09, -0.08, 0.11); r(0.09, -0.08, 0.11); r(-0.09, 0.09, 0.11); r(0.09, 0.09, 0.11); r(0, 0, 0.12); }
    else if (form === 'fiber') for (let i = 0; i < 4; i++) r((i - 1.5) * 0.2, (i % 2) * 0.05, 0.1);
    else if (form === 'trace') r(0, 0, 0.06);
    else if (form === 'drop') r(0, 0, 0.26);
    else if (form === 'emul') { r(-0.15, -0.06, 0.13); r(0.14, -0.05, 0.12); r(0, 0.15, 0.12); }
    else if (form === 'micelle') for (let i = 0; i < 7; i++) r(0.17 * Math.cos(i / 7 * Math.PI * 2), 0.17 * Math.sin(i / 7 * Math.PI * 2), 0.05);
    else if (form === 'tag') r(0, 0, 0.17);
    else if (form === 'chylo') r(0, 0, 0.2);
    t.spheres.forEach((m, i) => { const p = P[i]; m.visible = !!p; if (p) { m.position.set(p[0], p[1], 0); m.scale.setScalar(p[2]); } });
    t.shell.visible = form === 'chylo'; t.shell.scale.setScalar(0.3);
    setCol(t.mat, form === 'fiber' ? NUT.fiber : NUT[kind]);
  }
  function lookEnz(M) {
    const s = S.enz;
    setCol(s.mats.lact, M.lact === 0 ? GREY : 0x7cc6ff);
    setCol(s.mats.acin, M.fib ? 0xa89880 : 0x7d78c8); s.zym.scale.setScalar(1); s.zym.visible = (M.pan ?? 1) > 0.2;
    setCol(s.mats.duct, M.plug ? GREY : 0x9fb8e0); setCol(s.mats.cftr, M.plug ? GREY : 0x4fc46a); s.plug.visible = !!M.plug;
    const e = (M.pan ?? 1) < 0.5 ? 0.6 : 1; for (const m of s.enzL) m.scale.setScalar(e);
    setCol(s.mats.amy, e < 1 ? 0x8a7a50 : 0xd09a20); setCol(s.mats.pro, e < 1 ? 0x7a5060 : 0xc23a58); setCol(s.mats.lip, M.lip === 0 ? GREY : e < 1 ? 0x8a8458 : 0xd8c860);
    s.orl.visible = M.lip === 0;
  }
  function planEnz(ph, M) {
    const f = PHASE_F[ph] || {}, pan = M.pan ?? 1;
    const lvl = { enzymes: pan, hco3: M.duct ?? 1, lipolysis: M.lip === 0 ? 0.1 : pan < 1 ? 0.2 : 1, peptides: pan < 1 ? 0.4 : 1, mono: M.lact === 0 ? 0.4 : 1 };
    return ENZ_FLOWS.map(([id, parts, k, cnt, col, speed, pts]) => ({ id, parts, n: Math.max(0, Math.round(cnt * (lvl[k] ?? 1) * (f[k] ?? 1))), col, speed, pl: polyPts(pts, 0.7) }));
  }
  function enzDims(nar) {
    const M = flags(), o = [], d = (text, x, y, cls = 'dimlbl', align = '') => o.push({ text, p: V(x, y, 0.9), cls, align });
    d('Mund', -7.8, 4.85); d('Magen', -5.5, -1.25); d('Kolon', 8.3, 3.45);
    if (!nar) { d('Pankreas', 2.4, 1.55); d('Galle', -3.5, 4.05); d('Duodenum', -3.35, -1.0); d('Jejunum', 5.5, -1.3); d('Pfortader → Leber', -0.05, -4.25, 'dimlbl', 'end'); d('Lymphe → Ductus thoracicus', -0.05, -4.95, 'dimlbl', 'end'); }
    if (M.plug) d(nar ? 'Pfropf' : 'zäher Pfropf', 0.15, 1.35, 'dimlbl bl-num', 'end');
    if (M.fib) d(nar ? 'Fibrose' : 'Fibrose, wenig Enzym', 2.4, 3.75, 'dimlbl bl-num');
    if (M.lact === 0) d(nar ? 'Lactase ↓' : 'Lactase fehlt', 2.0, -3.95, 'dimlbl bl-num');
    if (M.lip === 0) d('Orlistat', 3.1, -2.9, 'dimlbl bl-num');
    return o;
  }

  // ---- Resorption ----
  function buildAbs() {
    const g = new THREE.Group(); g.name = 'digest-abs';
    const s = { g, parts: {}, box: ABS_BOX, dir: V(0.03, 0.06, 1), dims: absDims, sig: {}, mats: {} };
    // lümen, kapiller, lenf damarı (dekor)
    g.add(noRay(box(13.6, 1.5, 0.5, std(0xe8c0a8, { opacity: 0.12, emissive: 0.3 }), -2.2, 3.65, -0.45)));
    g.add(noRay(tubeM(cr([[-6.0, CAP], [-1.0, CAP - 0.05], [4.8, CAP]]), 0.28, std(0xc0504d, { opacity: 0.32, emissive: 0.3 }), 32, 10)));
    g.add(noRay(tubeM(cr([[-0.8, LYM], [1.0, LYM - 0.04], [2.3, LYM]]), 0.24, std(0xf3e6a8, { opacity: 0.4, emissive: 0.3 }), 16, 10)));
    // Enterozyt: gövde, çekirdek, mikrovilluslar (dekor); sağda komşu hücre
    { const c = cell(10.0, 5.0, 0.6, 1.2, std(0xe9b8a0, { opacity: 0.26, emissive: 0.28 }), std(0xf0c8b8, { emissive: 0.4 })); c.position.set(-0.6, 0.2, 0); g.add(noRay(c));
      g.add(noRay(sphere(0.6, std(0x6b4c8a, { opacity: 0.7, emissive: 0.22 }), -2.6, -1.0, 0.1, 1.2, 0.7, 0.6)));
      const mv = std(0xf0c8b8, { opacity: 0.85, emissive: 0.35 });
      s.villi = new THREE.Group(); s.villi.position.set(0, AP + 0.02, -0.05);
      s.villi.add(fuse(Array.from({ length: 32 }, (_, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 3, 5), mv); m.position.set(-5.35 + i * 0.31, 0.22, 0); return m; }), mv)); g.add(noRay(s.villi));
      const nb = cell(1.2, 5.0, 0.4, 1.0, std(0xe9b8a0, { opacity: 0.18, emissive: 0.26 }), std(0xf0c8b8, { opacity: 0.7, emissive: 0.35 })); nb.position.set(5.25, 0.2, -0.1); g.add(noRay(nb));
      const nk = std(0xffd479, { emissive: 0.4 }); g.add(noRay(pump(nk, AX.nak, BL, 0.45, 0.2, 0.55, 'y')));   // Na⁺/K⁺-ATPase
      s.iel = noRay(fuse([[-3.6, 1.6], [-0.4, 1.9], [2.3, 1.55], [-1.6, -0.2]].map(([x, y]) => sphere(0.22, std(0x4a3a8a), x, y, 0.35)), std(0x4a3a8a, { emissive: 0.3 }))); s.iel.visible = false; g.add(s.iel); }
    const T = (key, mk) => { const tg = new THREE.Group(); tag(tg, key); mk(tg); g.add(tg); return tg; };
    const ap = (tg, col, x, sub) => { tg.add(pump(std(col, { emissive: 0.45 }), x, AP, 0.45, 0.2, 0.55, 'y')); if (sub) tg.add(sub); };
    // apikal taşıyıcılar ve lümendeki substratlar
    T('sglt1', tg => { ap(tg, 0xf2b134, AX.sglt1, beads(std(ABS_COL.glc, { emissive: 0.45 }), [[AX.sglt1 + 0.05, 3.55]], 0.13, 0.5)); tg.add(beads(std(ABS_COL.na, { emissive: 0.4 }), [[AX.sglt1 - 0.3, 3.35], [AX.sglt1 - 0.32, 3.7]], 0.07, 0.5)); tg.add(hitBox(0.9, 1.5, 0.8, 'sglt1', AX.sglt1, 3.05, 0.45)); });
    T('glut5', tg => { ap(tg, 0xff9a4a, AX.glut5, beads(std(ABS_COL.fru, { emissive: 0.45 }), [[AX.glut5, 3.55]], 0.12, 0.5)); tg.add(hitBox(0.9, 1.5, 0.8, 'glut5', AX.glut5, 3.05, 0.45)); });
    T('pept1', tg => { ap(tg, 0xe85d75, AX.pept1, beads(std(ABS_COL.pep, { emissive: 0.45 }), [[AX.pept1 - 0.1, 3.55], [AX.pept1 + 0.1, 3.6]], 0.1, 0.5)); tg.add(beads(std(ION.h, { emissive: 0.45 }), [[AX.pept1 + 0.33, 3.35]], 0.06, 0.5));
      tg.add(enzyme(std(0xc23a58, { emissive: 0.45, side: THREE.DoubleSide }), AX.pept1 + 0.35, 1.1, 0.45, 0.15, 0)); tg.add(hitBox(0.9, 1.5, 0.8, 'pept1', AX.pept1, 3.05, 0.45)); });
    T('aa', tg => { ap(tg, 0xff8fa3, AX.aa, beads(std(ABS_COL.aa, { emissive: 0.45 }), [[AX.aa, 3.55]], 0.1, 0.5)); tg.add(beads(std(ABS_COL.na, { emissive: 0.4 }), [[AX.aa - 0.3, 3.4]], 0.07, 0.5));
      tg.add(pump(std(0xff8fa3, { emissive: 0.45 }), AX.aa, BL, 0.45, 0.18, 0.5, 'y')); tg.add(hitBox(0.9, 1.5, 0.8, 'aa', AX.aa, 3.05, 0.45), hitBox(0.8, 0.8, 0.8, 'aa', AX.aa, BL, 0.45)); });
    s.mats.ser = std(0x9fc4a0, { opacity: 0.85, emissive: 0.3 });
    T('fat', tg => { const mm = std(ABS_COL.fat, { emissive: 0.45 }); tg.add(beads(mm, Array.from({ length: 7 }, (_, i) => [AX.fat + 0.22 * Math.cos(i / 7 * Math.PI * 2), 3.6 + 0.22 * Math.sin(i / 7 * Math.PI * 2)]), 0.055, 0.5));
      tg.add(pump(std(0xd8c860, { emissive: 0.45 }), AX.fat, AP, 0.45, 0.13, 0.5, 'y'));
      tg.add(fuse([0.35, 0.65, 0.95].map(y => tubeM(cr([[AX.fat - 0.55, y - 0.05], [AX.fat, y + 0.06], [AX.fat + 0.55, y - 0.04]], 0.3), 0.06, s.mats.ser, 16, 6)), s.mats.ser));
      tg.add(sphere(0.22, mm, AX.fat, -1.1, 0.45), sphere(0.3, std(0xfff6d0, { opacity: 0.35, emissive: 0.3 }), AX.fat, -1.1, 0.45), sphere(0.17, mm, AX.fat + 0.1, BL - 0.05, 0.45));
      tg.add(hitBox(0.9, 1.5, 0.8, 'fat', AX.fat, 3.05, 0.45), hitBox(1.0, 2.7, 0.8, 'fat', AX.fat, -0.8, 0.4)); });
    s.mats.fpn = std(0xb0643a, { emissive: 0.45 });
    T('iron', tg => { ap(tg, 0xb0643a, AX.iron, beads(std(ABS_COL.fe, { emissive: 0.45 }), [[AX.iron, 3.55]], 0.1, 0.5));
      tg.add(sphere(0.24, std(0x8a5a3a, { opacity: 0.85, emissive: 0.3 }), AX.iron, 0.25, 0.45)); tg.add(pump(s.mats.fpn, AX.iron, BL, 0.45, 0.19, 0.55, 'y'));
      s.hepc = noRay(beads(std(0xb06ad0, { emissive: 0.45 }), [[AX.iron - 0.28, BL - 0.35], [AX.iron + 0.28, BL - 0.32]], 0.09, 0.5)); s.hepc.visible = false; tg.add(s.hepc);
      tg.add(hitBox(0.9, 1.5, 0.8, 'iron', AX.iron, 3.05, 0.45), hitBox(0.8, 0.9, 0.8, 'iron', AX.iron, BL, 0.45)); });
    T('calcium', tg => { ap(tg, 0xd8e0ff, AX.calcium, beads(std(ABS_COL.ca, { emissive: 0.45 }), [[AX.calcium, 3.55]], 0.1, 0.5));
      const cb = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 6, 16), std(0x9aa7d8, { emissive: 0.4 })); cb.position.set(AX.calcium, 0.25, 0.45); tg.add(cb);
      tg.add(pump(std(0xd8e0ff, { emissive: 0.45 }), AX.calcium, BL, 0.45, 0.18, 0.5, 'y')); tg.add(hitBox(0.9, 1.5, 0.8, 'calcium', AX.calcium, 3.05, 0.45), hitBox(0.8, 0.9, 0.8, 'calcium', AX.calcium, BL, 0.45)); });
    s.mats.cub = std(0xd03050, { emissive: 0.45 });
    T('b12', tg => { tg.add(pump(s.mats.cub, AX.b12, AP, 0.45, 0.2, 0.55, 'y')); tg.add(sphere(0.2, std(SIG.ifc, { emissive: 0.4 }), AX.b12, 3.55, 0.45, 1.15, 0.9, 0.8), sphere(0.08, std(0xd03050, { emissive: 0.45 }), AX.b12 + 0.18, 3.72, 0.62));
      tg.add(pump(std(0xe07090, { emissive: 0.45 }), AX.b12, BL, 0.45, 0.16, 0.5, 'y')); tg.add(hitBox(0.9, 1.5, 0.8, 'b12', AX.b12, 3.05, 0.45), hitBox(0.75, 0.9, 0.8, 'b12', AX.b12, BL, 0.45)); });
    T('glut2', tg => { tg.add(pump(std(0xf2b134, { emissive: 0.45 }), AX.glut2, BL, 0.45, 0.2, 0.55, 'y')); tg.add(hitBox(0.9, 0.95, 0.8, 'glut2', AX.glut2, BL, 0.45)); });
    // Wasser: Tight Junction und parazellulärer Weg (rechts)
    T('water', tg => { tg.add(box(0.16, 0.35, 0.5, std(0x3a4250, { emissive: 0.2 }), AX.water, AP - 0.15, 0.2));
      tg.add(tubeM(cr([[AX.water, AP - 0.3], [AX.water, 0.2], [AX.water, BL], [AX.water - 0.05, CAP + 0.2]], 0.1), 0.1, std(ABS_COL.water, { opacity: 0.45, emissive: 0.35 }), 20, 8));
      tg.add(beads(std(ABS_COL.water, { emissive: 0.45 }), [[AX.water, 3.5], [AX.water + 0.22, 3.75]], 0.1, 0.5));
      tg.add(hitBox(0.6, 5.8, 0.8, 'water', AX.water, 0.5, 0.4)); });
    // Krypte: Zelle, CFTR (apikal), NKCC1 (basolateral), Kryptenlumen
    s.mats.crypt = std(0xe9b8a0, { opacity: 0.4, emissive: 0.3 });
    T('crypt', tg => { const c = cell(2.0, 2.8, 0.4, 1.0, s.mats.crypt, std(0xf0c8b8, { emissive: 0.4 })); c.position.set(-7.5, -1.3, 0); tg.add(c);
      tg.add(sphere(0.35, std(0x6b4c8a, { opacity: 0.7, emissive: 0.22 }), -7.5, -1.8, 0.3, 1, 0.8, 0.6));
      tg.add(chan(std(0x4fc46a, { emissive: 0.45 }), -7.5, 0.1, 0.45), pump(std(0xff9a4a, { emissive: 0.45 }), -8.5, -1.3, 0.45, 0.2, 0.5, 'x'));
      tg.add(hitBox(2.1, 2.9, 0.9, 'crypt', -7.5, -1.3, 0.3)); });
    g.add(noRay(tubeM(cr([[-7.5, 0.15], [-7.5, 1.5], [-7.4, 2.95]], 0), 0.26, std(0xe8c0a8, { opacity: 0.3, emissive: 0.3 }), 12, 10)));
    // Kolera toksini (etkide): AB5
    { const tm = std(0x8a6ad0, { emissive: 0.45 }); s.toxin = noRay(fuse([...Array.from({ length: 5 }, (_, i) => sphere(0.09, tm, -1.6 + 0.17 * Math.cos(i / 5 * Math.PI * 2), 3.3 + 0.17 * Math.sin(i / 5 * Math.PI * 2), 0.55)), sphere(0.11, tm, -1.6, 3.6, 0.55)], tm)); s.toxin.visible = false; g.add(s.toxin); }
    // Resorptionsorte: Darmstreifen (Duodenum, Jejunum, Ileum, Kolon) mit Symbolen
    { const sg = new THREE.Group(); tag(sg, 'sites'); s.seg = {}; s.segMat = {};
      const segs = [['duo', 3.2, 0xe8c87a, [[0x8a4a2a, -0.18], [0xd8e0ff, 0.18]]], ['jej', 1.3, 0xe8a0a0, [[NUT.carb, -0.2], [NUT.protein, 0], [NUT.fat, 0.2], [0x6ad06a, 0.05, 0.22]]],
        ['ile', -0.6, 0xc8a0d8, [[0xd03050, -0.15], [0x9fd86a, 0.18]]], ['col', -2.5, 0xc89a78, [[ABS_COL.water, -0.15], [0x9a8f7a, 0.18]]]];
      for (const [k, y, col, sym] of segs) {
        const sgg = new THREE.Group(); s.segMat[k] = std(col, { opacity: 0.55, emissive: 0.32 });
        sgg.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 1.1, 4, 12), s.segMat[k])); sgg.children[0].position.set(7.4, y, 0);
        for (const [c, dx, dy = -0.2] of sym) sgg.add(sphere(0.1, std(c, { emissive: 0.45 }), 7.4 + dx, y + dy + 0.1, 0.5));
        sg.add(sgg); s.seg[k] = sgg;
      }
      sg.add(tubeM(cr([[7.4, 4.0], [7.4, -3.3]], -0.2), 0.12, std(0xd8b0a0, { opacity: 0.5, emissive: 0.3 }), 8, 8));
      s.gap = noRay(new THREE.Group()); const gm = std(0xff5a4d, { opacity: 0.85, emissive: 0.4 }); s.gap.add(box(1.2, 0.07, 0.4, gm, 7.4, 0.35, 0.3), box(1.2, 0.07, 0.4, gm, 7.4, -1.55, 0.3)); s.gap.visible = false; sg.add(s.gap);
      sg.add(hitBox(1.3, 7.6, 0.8, 'sites', 7.4, 0.35, 0.3)); g.add(sg); }
    // etiket ve halka yerleri
    addPart(s, 'sglt1', V(AX.sglt1, 3.2, 0.95), V(-5.4, 4.85, 0.95), 'end', 0.6, V(-4.7, 4.85, 0.95), '');
    addPart(s, 'glut5', V(AX.glut5, 3.2, 0.95), V(-3.5, 5.6, 0.95), '', 0.6, V(-3.2, 5.55, 0.95), '');
    addPart(s, 'pept1', V(AX.pept1, 3.2, 0.95), V(-1.9, 4.85, 0.95), '', 0.6, V(-1.9, 4.85, 0.95), '');
    addPart(s, 'fat', V(AX.fat, 3.2, 0.95), V(0.6, 5.6, 0.95), '', 0.6, V(0.1, 5.55, 0.95), '');
    addPart(s, 'water', V(AX.water, 3.3, 0.95), V(3.9, 4.85, 0.95), '', 0.55, V(2.9, 4.85, 0.95), '');
    addPart(s, 'crypt', V(-7.5, -0.6, 0.95), V(-7.6, 4.85, 0.95), '', 0.7, V(-7.2, 4.85, 0.95), '');
    addPart(s, 'sites', V(7.4, 3.6, 0.95), V(7.4, 5.6, 0.95), '', 0.6, V(6.4, 5.55, 0.95), '');
    addPart(s, 'glut2', V(AX.glut2, BL, 0.95), V(-5.1, -5.2, 0.95), '', 0.6, V(-4.6, -5.1, 0.95), '');
    addPart(s, 'aa', V(AX.aa, BL, 0.95), V(-2.3, -5.95, 0.95), '', 0.55, V(-2.0, -5.8, 0.95), '');
    addPart(s, 'iron', V(AX.iron, BL, 0.95), V(0.6, -5.2, 0.95), '', 0.55, V(0.4, -5.1, 0.95), '');
    addPart(s, 'calcium', V(AX.calcium, BL, 0.95), V(3.1, -5.95, 0.95), '', 0.55, V(2.4, -5.8, 0.95), '');
    addPart(s, 'b12', V(AX.b12, BL, 0.95), V(5.3, -5.2, 0.95), '', 0.55, V(4.2, -5.1, 0.95), '');
    s.dots = dotsMesh(160); g.add(s.dots);
    g.visible = false;
    return s;
  }
  function lookAbs(M) {
    const s = S.abs;
    s.villi.scale.y = M.villi ?? 1; s.iel.visible = !!M.iel; s.toxin.visible = !!M.toxin;
    setCol(s.segMat.duo, M.prox ? 0x5a5f68 : 0xe8c87a); setCol(s.segMat.jej, M.prox ? 0x6a6f78 : 0xe8a0a0); s.segMat.duo.opacity = s.segMat.jej.opacity = M.prox ? 0.35 : 0.55;
    s.seg.ile.visible = !M.cut; s.gap.visible = !!M.cut;
    setCol(s.mats.cub, M.b12 === 0 ? GREY : 0xd03050);
    setCol(s.mats.fpn, M.fpn === 0 ? GREY : 0xb0643a); s.hepc.visible = M.fpn === 0;
    setCol(s.mats.crypt, M.toxin ? 0xf0a090 : 0xe9b8a0);
  }
  function planAbs(M) {
    const v = M.villi ? 0.5 : 1;
    const lvl = { glc: v, na: v, pep: v, aa: v, fat: M.villi ? 0.25 : 1, fe: M.villi ? 0.3 : M.fpn === 0 ? 1 : 1, fe2: M.villi ? 0.3 : M.fpn === 0 ? 0 : 1, ca: v, b12: M.b12 === 0 ? 0 : 1,
      water: M.water === -1 ? 2 : v, cl: M.cl || 1 };
    return ABS_FLOWS.map(([id, parts, k, cnt, col, speed, pts]) => ({ id, parts, n: Math.max(0, Math.round(cnt * (lvl[k] ?? 1))), col, speed, rev: id === 'water' && M.water === -1, pl: polyPts(pts, 0.75) }));
  }
  function absDims(nar) {
    const M = flags(), o = [], d = (text, x, y, cls = 'dimlbl', align = '') => o.push({ text, p: V(x, y, 0.9), cls, align });
    d('Enterozyt', -0.2, 1.75);
    if (!nar) { d('Lumen', -5.6, 3.65, 'dimlbl', 'end'); d('Blut → Pfortader', -6.2, CAP, 'dimlbl', 'end'); d('Lymphe', -1.0, LYM, 'dimlbl', 'end'); d('Na⁺/K⁺-ATPase', AX.nak, -1.65);
      for (const [t, y] of [['Duodenum', 3.2], ['Jejunum', 1.3], ['Ileum', -0.6], ['Kolon', -2.5]]) d(t, 6.75, y, 'dimlbl', 'end'); }
    if (M.toxin) d(nar ? 'Toxin' : 'Choleratoxin: cAMP ↑', -1.6, 4.1, 'dimlbl bl-num');
    if (M.iel && !nar) d('Zottenatrophie, IEL', -0.2, 0.95, 'dimlbl bl-num');
    if (M.cut) d(nar ? 'fehlt' : 'Ileum fehlt', 8.1, -0.6, 'dimlbl bl-num', 'start');
    if (M.fpn === 0) d(nar ? 'Hepcidin' : 'Hepcidin ⊣ Ferroportin', AX.iron, -3.0, 'dimlbl bl-num');
    return o;
  }

  // ---- görünüme göre sahne ----
  const LOOK = { acid: lookAcid, enz: lookEnz, abs: lookAbs };
  function plan() {
    const k = sceneKind(), s = S[k], M = flags(), p = playing(k), ph = p ? p.key : null;
    const F = k === 'acid' ? planAcid(ph, M, curLab()) : k === 'enz' ? planEnz(ph, M) : planAbs(M);
    s.flowCount = {}; for (const f of F) s.flowCount[f.id] = f.n;
    const sel = n.view !== 'mod' && n.part && s.parts[n.part] ? n.part : null, list = [];
    for (const f of F) if (!sel || f.parts.includes(sel)) for (let i = 0; i < f.n; i++) list.push({ pl: f.pl, off: i / f.n + (Math.abs(f.pl.pts[0].x * 7.3) % 1) * 0.37, speed: f.speed / f.pl.len, col: f.col, rev: !!f.rev });
    list.length = Math.min(list.length, s.dots.instanceMatrix.count);
    const c = new THREE.Color(); list.forEach((d, i) => s.dots.setColorAt(i, c.setHex(d.col))); s.dots.count = list.length; if (s.dots.instanceColor) s.dots.instanceColor.needsUpdate = true;
    s.plan = list; s.planPh = ph;
    // o fazın / adımın etkin yolları parlak, öbürleri sönük (adım yoksa hepsi parlak)
    const act = ph ? STEP_HL[ph] || [] : null;
    for (const [key, mats] of Object.entries(s.sig)) for (const m of mats) { const on = !act || act.includes(key); m.opacity = on ? 0.95 : 0.3; m.emissiveIntensity = on ? 0.55 : 0.15; }
    for (const [m, e] of s.emi || []) { const on = act && [...e.keys].some(q => act.includes(q)); m.emissiveIntensity = !act ? e.base : on ? Math.min(1, e.base * 1.9 + 0.1) : e.base * 0.7; }
  }
  function syncScene() {
    if (!scene) return;
    const k = sceneKind(), mk = marks(), s = S[k];
    for (const [kk, x] of Object.entries(S)) x.g.visible = kk === k;
    for (const [key, a] of Object.entries(s.parts)) { const d = mk[key] || 0; a.mark.visible = !!d; if (d) a.mark.material = ringMat[d]; }
    LOOK[k](flags());
    if (k === 'enz') for (const t of Object.values(s.nut)) t.g.visible = n.view === 'enz';
    plan();
    animate();
  }
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _m = new THREE.Matrix4();
  function animate() {
    if (!scene) return;
    const k = sceneKind(), s = S[k], t = n.t, p = playing(k);
    if ((p ? p.key : null) !== s.planPh) { plan(); if (isOn()) setLabels(); }   // yeni adım: etkin parçaların etiketleri de
    (s.plan || []).forEach((d, i) => { const f = modp(t * d.speed + d.off, 1); along(d.pl, d.rev ? 1 - f : f, _v); _m.makeTranslation(_v.x, _v.y, _v.z); s.dots.setMatrixAt(i, _m); });
    s.dots.instanceMatrix.needsUpdate = true;
    // Verdauung: üç besin adımın yolunda yan yana (şerit), biçimleri adıma göre
    if (k === 'enz' && n.view === 'enz' && p) {
      const lane = LANE[p.key] ?? 0.25;
      for (const [nk] of NUTS) {
        const T = s.nut[nk], pts = (nk === 'fat' && MEAL_FAT[p.key]) || MEAL_PATH[p.key]; if (!pts) continue;
        const pl = polyPts(pts, 0.75), u = Math.min(0.98, p.u);
        along(pl, u, _v); along(pl, u + 0.02, _w); const dx = _w.x - _v.x, dy = _w.y - _v.y, l = Math.hypot(dx, dy) || 1;
        const off = (p.key === 'export' && nk !== 'fat' ? (nk === 'carb' ? 0.5 : -0.5) : LANE_OF[nk]) * lane;
        T.g.position.set(_v.x - dy / l * off, _v.y + dx / l * off, 0.75 + LANE_OF[nk] * 0.05);
        setForm(T, nk, FORM[p.key]?.[nk] || 'trace');
      }
    }
  }

  // ---- etiketler ----
  function labText(k, nar) { const L = LAB[k]; return L ? (nar && L[1] ? L[1] : L[0]) : esc(partOf(k)?.name_de || k); }
  function setLabels() {
    const k = sceneKind(), s = S[k]; if (!scene || !D || !s) { labels.set([]); return; }
    const W = p => s.g.localToWorld(p.clone()), mk = marks(), nar = narrow(), list = [];
    const mark = d => (d < 0 ? ' <b class="ch-x">✕</b>' : d > 0 ? ' <b class="ch-up">↑</b>' : '');
    const stepKeys = n.view === k && n.step ? STEP_HL[n.step] || [] : [];
    const pl = n.view === k && !n.step ? playing(k) : null, act = pl ? STEP_HL[pl.key] || [] : [];   // oynayan adımın etkin parçaları
    for (const [key, a] of Object.entries(s.parts)) {
      if (!partOf(key)) continue;
      const on = n.part === key || stepKeys.includes(key);
      list.push({ text: `<span data-mk="${key}">${labText(key, nar)}${mark(mk[key] || 0)}</span>`, p: W(nar && a.lpN ? a.lpN : a.lp), at: W(a.at), align: nar && a.lpN ? a.alignN ?? '' : a.align || '',
        cls: 'mk xpick' + (on ? ' on' : mk[key] ? ' bl-tg' : act.includes(key) ? ' dg-act' : '') });
    }
    for (const d of s.dims(nar)) list.push({ ...d, p: W(d.p) });
    labels.set(list);
  }
  // paneldeki canlı satır ve SVG imleçleri
  function updateLive() {
    const live = document.getElementById('dg-live'); if (!live) return;
    const k = sceneKind(), p = playing(k), key = k + n.view + (p ? `${p.i}:${(p.u * 20) | 0}` : '-');
    if (key === n.liveKey) return; n.liveKey = key;
    if (!p) { live.textContent = ''; return; }
    live.textContent = `Schritt ${p.i + 1}/${p.n} · ${k === 'acid' ? shareShort(p.step.share) : p.step.where || ''}`;
    const seg = maps.phase?.[p.key], cur = document.getElementById('dg-pcur');
    if (seg && cur) cur.setAttribute('x', f1(seg[0] + seg[1] * p.u - 1));
    const col = maps.meal?.[p.key], mc = document.getElementById('dg-mcur');
    if (col && mc) mc.setAttribute('x', f1(col[0]));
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
    narrowNow = narrow(); boxKey = layoutKey();
    syncScene(); scene.updateMatrixWorld(true); setLabels();
    n.last = performance.now(); n.liveKey = '';
  }
  function detach() { if (scene) scene.visible = false; }
  function leave() { detach(); cancel(); }
  const layoutKey = () => `${sceneKind()}|${narrow()}`;
  const corners = b => { const o = []; for (let i = 0; i < 8; i++) o.push(V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z)); return o; };
  function frame() {
    if (!scene?.visible) return;
    const s = S[sceneKind()]; if (!s) return;
    scene.updateMatrixWorld(true);
    const b = new THREE.Box3(), nar = narrow(), pad = nar ? 1.6 : 2.3;
    for (const c of corners(s.box)) b.expandByPoint(s.g.localToWorld(c));
    // etiket sütunu da kadraja girsin
    for (const a of Object.values(s.parts)) {
      const lp = nar && a.lpN ? a.lpN : a.lp, al = nar && a.lpN ? a.alignN ?? '' : a.align;
      const p = s.g.localToWorld(lp.clone()); b.expandByPoint(p); if (al === 'start') p.x += pad; else if (al === 'end') p.x -= pad; b.expandByPoint(p);
    }
    stage.frameBox(b, s.dir.clone());
  }
  // görünüm değişti: sahne, etiketler, gerekirse kadraj, panel
  function update({ panel = true } = {}) {
    if (scene) { const k = layoutKey(); syncScene(); setLabels(); if (k !== boxKey) { boxKey = k; frame(); } }
    n.liveKey = '';
    if (panel) refresh();
  }
  function tick(now) {
    if (!D || !scene?.visible) return false;
    const dt = Math.min(0.25, (now - (n.last || now)) / 1000); n.last = now;
    if (n.playing) n.t += dt;
    if (narrow() !== narrowNow) { narrowNow = narrow(); boxKey = layoutKey(); syncScene(); setLabels(); frame(); }
    animate(); updateLive();
    return true;                                              // noktalar sürekli akar
  }

  // ======================================================================================================
  // --- tablolar (SVG) ---
  // Faz çubuğu: üç yemek fazının payı (verideki `share`), ayrı "basal" kutu (interdigestiv); parçalar tıklanır, canlı imleç
  function phaseSVG(sel) {
    const L = arr('phases'), meal = L.filter(x => x.key !== BASAL), bas = L.find(x => x.key === BASAL);
    const tot = meal.reduce((a, x) => a + shareNum(x.share), 0) || 1, x0 = 4, W = 184, y = 16, h = 18;
    let s = txt(x0, 10, 'Anteil an der stimulierten Säuresekretion', 'bl-ax'), x = x0;
    maps.phase = {};
    const col = [0xffd479, 0xc6e86a, 0x9fd0ff];
    const seg = (p, xx, w, i, dashed) => {
      maps.phase[p.key] = [xx, w];
      const v = shareNum(p.share), on = sel === p.key ? ' on' : '';
      return `<g class="dg-seg${on}${dashed ? ' bas' : ''}" data-dgs="${esc(p.key)}"><title>${esc(p.de)}</title><rect x="${f1(xx + 0.5)}" y="${y}" width="${f1(Math.max(1, w - 1))}" height="${h}" style="fill:${dashed ? 'none' : hex(col[i % 3])}"></rect>`
        + (w > 16 && v ? txt(xx + w / 2, y + 12.5, `${v} %`, dashed ? 'bl-k dg-pct2' : 'dg-pct', 'middle') : '') + txt(xx + w / 2, y + h + 11, PH_SHORT[p.key] || esc(p.key), 'bl-ax dg-plab' + on, 'middle') + '</g>';
    };
    meal.forEach((p, i) => { const w = W * shareNum(p.share) / tot; s += seg(p, x, w, i, false); x += w; });
    if (bas) s += seg(bas, x0 + W + 26, 54, 3, true);
    s += `<rect id="dg-pcur" class="dg-cur" x="${x0}" y="${y - 3}" width="2" height="${h + 6}"></rect>`;
    return `<svg id="dg-phase" class="bl-plot dg-plot" lang="de" viewBox="0 0 272 ${y + h + 16}" aria-label="Phasen der Magensaftsekretion">${s}</svg>`;
  }
  // Besin tablosu: 3 satır (Kohlenhydrate, Proteine, Fette) × 8 adım; sütun tıklanır, canlı imleç
  function mealSVG(sel) {
    const L = arr('meal'), x0 = 52, cw = (270 - x0) / Math.max(1, L.length), y0 = 22, rh = 22;
    maps.meal = {};
    let s = txt(4, 10, 'Form der Nährstoffe auf dem Weg', 'bl-ax');
    s += `<rect id="dg-mcur" class="dg-cur" x="${f1(x0)}" y="${y0 - 8}" width="${f1(cw)}" height="${f1(rh * 3 + 8)}" rx="3"></rect>`;
    L.forEach((x, j) => {
      const cx = x0 + j * cw; maps.meal[x.key] = [cx, cw];
      s += `<g class="dg-col${sel === x.key ? ' on' : ''}" data-dgs="${esc(x.key)}"><title>${esc(x.de)}</title><rect x="${f1(cx)}" y="${y0 - 8}" width="${f1(cw)}" height="${f1(rh * 3 + 8)}" rx="3"></rect>`
        + txt(cx + cw / 2, y0 - 1, String(j + 1), 'bl-k dg-cn', 'middle');
      NUTS.forEach(([k], i) => { const fm = FORM[x.key]?.[k]; if (fm) s += `<g data-form="${fm}">${glyph(fm, cx + cw / 2, y0 + 10 + i * rh, hex(NUT[k]))}</g>`; });
      s += '</g>';
    });
    NUTS.forEach(([, short], i) => { s += txt(4, y0 + 13.5 + i * rh, short, 'bl-lb'); });
    return `<svg id="dg-meal" class="bl-plot dg-plot" lang="de" viewBox="0 0 272 ${y0 + rh * 3 + 4}" aria-label="Weg einer Mahlzeit">${s}</svg>`;
  }
  // Wasserbilanz des Darms (Lehrbuchwerte; SPEC-GUT, Kennwerte)
  function waterSVG() {
    const rows = [['Zufluss', 'ca. 9 l / Tag', 9, '2 l getrunken + 7 l Sekrete'], ['Dünndarm resorbiert', 'ca. 7–8 l', 7.5, ''], ['Kolon resorbiert', 'ca. 1–1,5 l', 1.25, ''], ['Stuhlwasser', 'ca. 0,1–0,2 l', 0.15, '']];
    const x0 = 112, xw = 94, RH = 19, y0 = 16;
    let s = txt(4, 10, 'Wasserbilanz des Darms (ca. pro Tag)', 'bl-ax');
    rows.forEach(([a, v, l, sub], i) => {
      const y = y0 + i * RH + (i ? 8 : 0);
      s += txt(4, y + 9, a, 'bl-lb') + (sub ? txt(4, y + 17.5, sub, 'bl-sl') : '') + `<rect class="dg-wbar${i ? '' : ' in'}" x="${x0}" y="${f1(y + 2)}" width="${f1(Math.max(1.5, xw * l / 9))}" height="9" rx="2"></rect>` + txt(268, y + 10, v, 'bl-val', 'end');
    });
    return `<svg id="dg-water" class="bl-plot dg-plot" lang="de" data-dgp="water" viewBox="0 0 272 ${y0 + rows.length * RH + 8}" aria-label="Wasserbilanz"><title>Wasser und Elektrolyte</title>${s}</svg>`;
  }
  // Asit etkisinin laboratuvar tablosu: üç satır (asit salgısı, serum gastrini, B₁₂), beş basamaklı ölçekte normal (kesik
  // halka) ve Befund (dolu nokta); değişen satır sarı
  function labSVG(lab) {
    const x0 = 100, xw = 68, RH = 26, y0 = 26, fx = v => x0 + xw * (LEVEL[v] + 2) / 4;
    let s = txt(x0, 18, '↓↓', 'bl-ax', 'middle') + txt(fx('n'), 18, 'normal', 'bl-ax', 'middle') + txt(x0 + xw, 18, '↑↑', 'bl-ax', 'middle');
    s += `<circle class="bl-norm" cx="8" cy="6" r="4.5"></circle>` + txt(16, 9, 'normal', 'bl-ax') + `<circle class="dg-dot chg" cx="58" cy="6" r="3.6"></circle>` + txt(65, 9, 'Befund', 'bl-ax');
    LAB_ROWS.forEach(([k, a, b], i) => {
      const y = y0 + i * RH, v = lab[k], chg = v !== NORMAL_LAB[k];
      s += `<g class="bl-row" data-row="${k}" data-v="${v}" data-n="${NORMAL_LAB[k]}">` + txt(4, y + 9, a, 'bl-lb') + txt(4, y + 19, b, 'bl-sl');
      s += `<line class="bl-grid" x1="${x0}" x2="${x0 + xw}" y1="${f1(y + 9)}" y2="${f1(y + 9)}"></line>`;
      for (const q of LAB_OK[k]) s += `<line class="bl-sep" x1="${f1(fx(q))}" x2="${f1(fx(q))}" y1="${f1(y + 5)}" y2="${f1(y + 13)}"></line>`;
      s += `<circle class="bl-norm" cx="${f1(fx('n'))}" cy="${f1(y + 9)}" r="6"></circle>`;
      s += `<circle class="dg-dot${chg ? ' chg' : ''}" cx="${f1(fx(v))}" cy="${f1(y + 9)}" r="4.2"></circle>`;
      s += txt(x0 + xw + 10, y + 12.5, LEVEL_DE[v], chg ? 'bl-val bl-chg' : 'bl-val') + '</g>';
    });
    return `<svg id="dg-lab" class="bl-plot dg-plot" lang="de" viewBox="0 0 272 ${y0 + 3 * RH}" aria-label="Laborkonstellation im Vergleich mit dem Normalbefund">${s}</svg>`;
  }
  // Bozukluğun bilançosu: sekiz satır (gestörte ✕ / gesteigerte ↑ Aufnahme) ve dışkı türü
  function balanceHTML(m) {
    const loss = balOf(m, 'loss'), gain = balOf(m, 'gain'), st = STOOL[m.stool] ? m.stool : 'normal';
    const cell = k => { const g = gain.includes(k), l = loss.includes(k); return `${l ? '<b class="ch-x">✕ gestört</b>' : ''}${l && g ? ' / ' : ''}${g ? '<b class="ch-up">↑ gesteigert</b>' : ''}${!l && !g ? '<span class="dim">○ normal</span>' : ''}`; };
    return `<table id="dg-bal" class="cnfacts mk-clin dg-bal" lang="de"><tr><th>Aufnahme</th><th>Befund</th></tr>${BAL.map(([k, de]) =>
      `<tr data-bal="${k}" data-v="${loss.includes(k) && gain.includes(k) ? 'both' : loss.includes(k) ? 'loss' : gain.includes(k) ? 'gain' : 'n'}" class="${loss.includes(k) || gain.includes(k) ? 'chg' : ''}"><td>${de}</td><td>${cell(k)}</td></tr>`).join('')}
      <tr data-bal="stool" data-v="${st}"><td>Stuhl</td><td>${st === 'normal' ? `<span class="dim">${STOOL[st]}</span>` : `<span class="chip dg-stool ${st}">${STOOL[st]}</span>${STOOL_NOTE[st] ? ` <small class="dim">${STOOL_NOTE[st]}</small>` : ''}`}</td></tr></table>`;
  }

  // ======================================================================================================
  // --- panel ---
  const facts_ = (a, cls = '') => (a?.length ? `<ul class="mk-facts ${cls}" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  const sub = (title, body) => (body ? `<div class="ch-sub" lang="de">${title}</div>${body}` : '');
  const tipHTML = x => (x.tip ? `<div class="tip" data-content>${esc(pick(x, 'tip'))}</div>` : '');
  const legendHTML = k => `<div class="ch-legend dg-legend" lang="de">${LEG[k].map(([t, c]) => `<span><i class="sw" style="background:${hex(c)}"></i>${t}</span>`).join('')}</div>`;
  const drawnHTML = k => `<p class="ch-note dg-drawn">${DRAWN[k]}</p>`;
  function itemHTML(x) {
    const on = n.part === x.key;
    return `<div class="mk-item${on ? ' on' : ''}" data-dgp="${esc(x.key)}">
      <div class="mk-h"${on ? ` data-dga="close" title="${tx('Kapat', 'Close')}"` : ''}><b lang="de">${esc(x.name_de || x.key)}</b>${x.value ? `<small lang="de">${esc(x.value)}</small>` : ''}</div>
      ${on ? `<p data-content>${esc(pick(x, 'tr'))}</p>${facts_(x.facts_de)}${tipHTML(x)}` : ''}</div>`;
  }
  const listHTML = g => { const t = PART_GROUPS.find(p => p[0] === g)[1]; return `<div class="ch-title" lang="de">${t}</div><div class="mk-list">${arr(g).map(itemHTML).join('')}</div>`; };
  const valuesHTML = () => (arr('values').length ? `<details class="mk-more"><summary lang="de">Kennwerte: Sekrete, Mengen, Zeiten</summary>
      <table class="cnfacts mk-clin">${arr('values').map(r => `<tr><td lang="de">${esc(r.de)}</td><td><b lang="de">${esc(r.value)}</b>${r.tr ? `<br><small data-content>${esc(pick(r, 'tr'))}</small>` : ''}</td></tr>`).join('')}</table></details>` : '');
  const titleHTML = () => `<div class="ch-title" lang="de">${esc(D.title_de || '')}</div>${D.title_tr ? `<p class="htext dim small" data-content>${esc(pick(D, 'title_tr'))}</p>` : ''}`;
  const ctlHTML = () => `<div class="hc-ctl"><button data-dga="play" id="dg-play" class="${n.playing ? 'active' : ''}" title="${tx('Oynat / durdur', 'Play / pause')}">${n.playing ? tx('❚❚ Durdur', '❚❚ Pause') : tx('▶ Oynat', '▶ Play')}</button><span id="dg-live" class="hc-time" lang="de"></span></div>`;
  const stepNav = (L, i) => `<div class="hc-ctl"><button data-dga="prev"${i <= 0 ? ' disabled' : ''}>${tx('◀ Önceki', '◀ Previous')}</button><button data-dga="next"${i >= L.length - 1 ? ' disabled' : ''}>${tx('Sonraki ▶', 'Next ▶')}</button></div>`;
  // adımda etkin parçalar (çip: parça kartını açar)
  const activeHTML = k => { const L = (STEP_HL[k] || []).filter(q => partOf(q)); return L.length ? sub('Aktiv in dieser Phase', `<div class="ch-chips">${L.map(q => `<button class="ch-chip bl-chip${n.part === q ? ' on' : ''}" data-dgp="${esc(q)}" lang="de">${esc(partOf(q).name_de || q)}</button>`).join('')}</div>`) : ''; };
  const sw = c => `<i class="sw" style="background:${hex(c)}"></i>`;
  function stepsHTML(v) {
    const f = STEPS_OF[v], L = stepList(v), s = stepOf(n.step, v), i = L.findIndex(x => x.key === n.step);
    const small = x => (f === 'phases' ? shareShort(x.share) : x.where);
    const food = x => { const rows = NUTS.filter(([k]) => x[k]); return rows.length ? `<table class="cnfacts mk-clin dg-food" lang="de">${rows.map(([k, , de]) => `<tr data-food="${k}"><td>${sw(NUT[k])}${de}</td><td>${esc(x[k])}${FORM[x.key]?.[k] ? ` <small class="dim">(${FORM_DE[FORM[x.key][k]]})</small>` : ''}</td></tr>`).join('')}</table>` : ''; };
    return `<div class="ch-title" lang="de">${STEP_TITLE[f]}</div>
      <ol class="flowlist ch-steps dg-steps">${L.map(x => `<li data-dgs="${esc(x.key)}" class="${n.step === x.key ? 'on' : ''}" lang="de">${esc(x.de)}${small(x) ? ` <small>${esc(small(x))}</small>` : ''}</li>`).join('')}</ol>
      ${s ? `<div class="ch-card dg-stepcard"><b lang="de">${esc(s.de)}</b>${(f === 'phases' ? s.share : s.where) ? `<div class="ch-ex" lang="de">${esc(f === 'phases' ? s.share : s.where)}</div>` : ''}<p data-content>${esc(pick(s, 'tr'))}</p>${f === 'meal' ? food(s) : activeHTML(s.key)}${tipHTML(s)}</div>${stepNav(L, i)}`
      : `<p class="htext dim small">${f === 'phases'
        ? tx('Bir faz seç (listeden, çubuktan ya da sahneden: vagus, lümendeki besin, duodenum): o fazda etkin yollar sahnede parlar, öbürleri söner. Noktalar iyonları ve sinyalleri gösterir. Bir öğeye tıkla (listeden, etiketten ya da 3B alandan).',
          'Pick a phase (in the list, on the bar or in the scene: vagus, food in the lumen, duodenum): the pathways active in that phase light up in the scene, the others dim. The dots are ions and signals. Click an item (in the list, on a label or in the 3D view).')
        : tx('Bir adım seç (listeden, tablodan ya da sahneden): üç besin (karbonhidrat, protein, yağ) yol boyunca birlikte ilerler ve parçalanır; kartta o adımda her birine ne olduğu yazar. Bir enzime ya da salgıya tıkla (listeden, etiketten ya da 3B alandan).',
          'Pick a step (in the list, in the table or in the scene): the three nutrients (carbohydrate, protein, fat) move along the path together and are broken down; the card says what happens to each at that step. Click an enzyme or a secretion (in the list, on a label or in the 3D view).')}</p>`}`;
  }
  function acidHTML() {
    return `${ctlHTML()}<div class="ch-plotbox">${phaseSVG(n.step)}</div>${legendHTML('acid')}${titleHTML()}${stepsHTML('acid')}${listHTML('acid')}${drawnHTML('acid')}${valuesHTML()}`;
  }
  function enzHTML() {
    return `${ctlHTML()}<div class="ch-plotbox">${mealSVG(n.step)}</div>${legendHTML('enz')}${titleHTML()}${stepsHTML('enz')}${listHTML('enz')}${drawnHTML('enz')}${valuesHTML()}`;
  }
  function absHTML() {
    return `${ctlHTML()}<div class="ch-plotbox">${waterSVG()}</div>${legendHTML('abs')}${titleHTML()}
      <p class="htext dim small">${tx('Bir taşıyıcıya tıkla (listeden, etiketten ya da 3B alandan): kartta ne taşıdığı yazar, sahnede yalnız onun akışı kalır. Sağdaki şerit emilim yerlerini gösterir.',
        'Click a transporter (in the list, on a label or in the 3D view): the card says what it carries, and only its flow stays in the scene. The strip on the right shows the sites of absorption.')}</p>
      ${listHTML('abs')}${drawnHTML('abs')}${valuesHTML()}`;
  }
  function modHTML() {
    const m = curMod(), g = m ? modGroup(m.key) : null, tg = targets(), k = sceneKind(), M = m ? MODS[m.key] || {} : {};
    const btn = x => `<button data-dgm="${esc(x.key)}" class="${n.mod === x.key ? 'on' : ''}" lang="de" title="${esc(x.de)}">${esc(btnName(x.de))}</button>`;
    const groups = MOD_GROUPS.map(([f, t]) => `<div class="ch-sub" lang="de">${t}</div><div class="ch-mods">${arr(f).map(btn).join('')}</div>`).join('');
    if (!m) return `${groups}<p class="htext dim">${tx('Bir etki seç: hedefi sahnede işaretlenir (✕ azalır / bozulur, ↑ artar) ve sahne etkiyi gösterir. Mide asidi etkilerinde laboratuvar tablosu normal değerlerle karşılaştırılır; sindirim ve emilim bozukluklarında bilanço tablosu hangi besinin emiliminin bozulduğunu ve dışkı türünü gösterir.',
      'Pick an influence: its target is marked in the scene (✕ reduced / impaired, ↑ increased) and the scene shows the effect. For gastric acid influences the lab table is compared with normal values; for digestion and absorption disorders the balance table shows which nutrients are poorly absorbed and the type of stool.')}</p>`;
    // hedef çipleri: o sahnede olmayan hedef de çip olur (sahnede işaretlenmez)
    const chip = ([key, d]) => { const x = partOf(key), off = groupOf(key) !== k, q = markQ(key);
      return `<button class="ch-chip bl-chip${n.part === key ? ' on' : ''}" data-dgp="${esc(key)}" lang="de"${off ? ` title="${tx('Bu öğe öbür sahnededir', 'This item is in the other scene')}"` : ''}>${esc(x?.name_de || key)} <b class="${d < 0 ? 'ch-x' : 'ch-up'}">${d < 0 ? '✕' : '↑'}</b>${q ? ` <small>${esc(q)}</small>` : ''}</button>`; };
    const card = body => `<div class="ch-card"><b lang="de">${esc(m.de)}</b><p data-content>${esc(pick(m, 'tr'))}</p>${M.note ? `<p class="ch-note" data-content>${esc(M.note)}</p>` : ''}${body}
        ${sub('Angriffspunkt', Object.keys(tg).length ? `<div class="ch-chips">${Object.entries(tg).map(chip).join('')}</div>` : '')}
        <p class="ch-note" lang="de">✕ vermindert / gestört · ↑ erhöht / gesteigert</p>
        ${tipHTML(m)}</div>`;
    const partCard = n.part && partOf(n.part) ? `<div class="mk-list dg-partcard">${itemHTML(partOf(n.part))}</div>` : '';
    const body = sub('Mechanismus, Folgen, Klinik', facts_(m.effect_de));
    if (g === 'acidmod') return `${groups}${ctlHTML()}<div class="ch-sub" lang="de">Laborkonstellation (Vergleich mit dem Normalbefund)</div><div class="ch-plotbox">${labSVG(labOf(m))}</div>${card(body)}${partCard}`;
    return `${groups}${ctlHTML()}<div class="ch-sub" lang="de">Bilanz der Aufnahme und Stuhl</div>${balanceHTML(m)}${card(body)}${partCard}`;
  }
  function html() {
    if (!D) return `<p class="htext dim">${failed ? `${tx('Bu sekmenin verisi yüklenemedi.', 'Could not load the data for this tab.')} <button class="btnlink" data-dga="retry">${tx('Yeniden dene', 'Retry')}</button>` : tx('Yükleniyor…', 'Loading…')}</p>`;
    n.liveKey = '';
    for (const k of Object.keys(maps)) delete maps[k];
    const views = `<div class="seg small ch-views dg-views">${VIEWS.map(([k, t]) => `<button data-dgv="${k}" class="${n.view === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>`;
    const chips = `<div class="chips"><span class="chip" title="${tx('Sahne koddan çizilmiş bir şemadır, ölçek gerçek değildir. Tablolar ders kitabı biçimindedir (şematik değerler), ölçüm değildir.',
      'The scene is a diagram drawn in code, not to scale. The tables are textbook shapes (schematic values), not measurements.')}">${tx('Şematik çizim ve tablo: ölçüm değil', 'Schematic drawing and table, not a measurement')}</span>${D.placeholder ? `<span class="chip dim">${tx('Geçici içerik (yer tutucu)', 'Temporary content (placeholder)')}</span>` : ''}</div>`;
    const body = n.view === 'acid' ? acidHTML() : n.view === 'enz' ? enzHTML() : n.view === 'abs' ? absHTML() : modHTML();
    return `${views}${chips}${body}`;
  }

  // --- seçim ---
  function selectPart(k, scroll = false) {
    if (!partOf(k)) return;
    if (n.view === 'mod') n.part = n.part === k ? null : k;
    else { const v = groupOf(k); if (v !== n.view) { n.view = v; n.step = null; n.part = k; } else n.part = n.part === k ? null : k; }
    update();
    if (scroll && n.part) document.getElementById('info')?.querySelector(n.view === 'mod' ? '.dg-partcard' : '.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }
  function pickStep(k) { if (!stepOf(k)) return; n.step = n.step === k ? null : k; n.part = null; update(); }
  function pickKey(k, scroll) {
    if (partOf(k)) { selectPart(k, scroll); return true; }
    if (n.view !== 'mod' && stepOf(k)) { pickStep(k); return true; }
    return false;
  }
  function setView(v) { if (v === n.view || !VIEWS.some(([x]) => x === v)) return; n.view = v; n.part = null; n.step = null; update(); }
  function click(e) {
    const t = e.target.closest('[data-dga],[data-dgv],[data-dgp],[data-dgs],[data-dgm]'); if (!t) return false;
    if (t.dataset.dga === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    const d = t.dataset;
    if (d.dga === 'close') { n.part = null; update(); }
    else if (d.dga === 'play') { n.playing = !n.playing; n.last = performance.now(); refresh(); }
    else if (d.dga === 'prev' || d.dga === 'next') { const L = stepList(n.view), i = L.findIndex(x => x.key === n.step) + (d.dga === 'next' ? 1 : -1); if (L[i]) { n.step = null; pickStep(L[i].key); } }
    else if (d.dgv) setView(d.dgv);
    else if (d.dgp) { if (n.part === d.dgp && t.classList.contains('mk-item')) return true; selectPart(d.dgp); }
    else if (d.dgs) pickStep(d.dgs);
    else if (d.dgm) { n.mod = n.mod === d.dgm ? null : d.dgm; n.part = null; update(); }
    return true;
  }
  // etiket tıklaması (etiket katmanı ortak: yalnız bu sekme açıkken)
  document.querySelector('#labels')?.addEventListener('click', e => {
    if (!isOn() || !D) return;
    const k = e.target.closest('.lbl')?.querySelector('[data-mk]')?.dataset.mk;
    if (k) pickKey(k, true);
  });
  function pickAt(x, y) {
    if (!D || !scene) return false;
    const h = pick3(scene, x, y); if (!h) return false;
    return pickKey(h.key, true);
  }
  // görünmeyen parçalar (etkinin gizlediği: ör. kesik ileum, atrofide IF ve pepsin) parlamaz
  const shown = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  function highlight() {
    if (!D || !scene?.visible) return [];
    const s = S[sceneKind()]; if (!s) return [];
    let L = [];
    if (n.part && s.parts[n.part]) L = meshesOf(s.g, n.part);
    else if (n.view !== 'mod' && n.step) L = (STEP_HL[n.step] || []).flatMap(k => meshesOf(s.g, k));
    else if (n.view === 'mod') L = Object.keys(marks()).flatMap(k => (s.parts[k] ? meshesOf(s.g, k) : []));
    return L.filter(shown);
  }

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, setPart, spec,
    // test ve hata ayıklama için (window.__anatomi.micro.physio)
    get data() { return D; }, get state() { return n; }, get group() { return scene; },
    probe(x, y) { return scene ? pick3(scene, x, y)?.key || null : null; },
    seek(t) { n.playing = false; n.t = +t || 0; n.liveKey = ''; animate(); updateLive(); },
    info() { const k = D ? sceneKind() : null, s = k ? S[k] : null; return { view: n.view, scene: k, narrow: narrow(), parts: s ? Object.keys(s.parts).filter(q => partOf(q)) : [], marks: D ? marks() : {}, steps: k && n.view !== 'mod' ? [...STEP_OBJ[k]] : [] }; },
    model() {
      const k = D ? sceneKind() : null, m = curMod(), g = m ? modGroup(m.key) : null, p = k ? playing(k) : null, s = k ? S[k] : null;
      return { scene: k, group: g, lab: g === 'acidmod' ? labOf(m) : { ...NORMAL_LAB }, normal: { ...NORMAL_LAB },
        stool: g === 'malabs' && STOOL[m.stool] ? m.stool : 'normal', loss: g === 'malabs' ? balOf(m, 'loss') : [], gain: g === 'malabs' ? balOf(m, 'gain') : [],
        at: p ? { step: p.key, i: p.i, n: p.n, u: p.u, ...(STEPS_OF[k] === 'phases' ? { share: p.step.share || '' } : { where: p.step.where || '', carb: p.step.carb || '', protein: p.step.protein || '', fat: p.step.fat || '', form: { ...(FORM[p.key] || {}) } }) } : null,
        active: p ? [...(STEP_HL[p.key] || [])] : null,
        flags: Object.fromEntries(Object.entries(m ? MODS[m.key] || {} : {}).filter(([q]) => q !== 't' && q !== 'note')),
        flows: s?.flowCount ? { ...s.flowCount } : {}, shown: s?.plan ? s.plan.length : 0,
        // etkisiz aynı sahnenin akışları (adım yok, bayrak yok, normal laboratuvar): etkinin değiştirdiği akışlar bununla karşılaştırılır
        normalFlows: k ? Object.fromEntries((k === 'acid' ? planAcid(null, {}, { ...NORMAL_LAB }) : k === 'enz' ? planEnz(null, {}) : planAbs({})).map(f => [f.id, f.n])) : {},
        tracers: k === 'enz' && n.view === 'enz' && s ? Object.fromEntries(Object.entries(s.nut).map(([q, t]) => [q, t.form])) : null };
    },
  };
}
