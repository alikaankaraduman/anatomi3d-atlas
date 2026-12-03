// Akciğerin "Solunum" sekmesi (Mikro modu, micro-mode.js; #m=micro:lung:resp): solunum fizyolojisi. Böbreğin "Nefron"
// sekmesinin (kidney-nephron.js) karşılığıdır. Üç görünüm:
//  - Mechanik (mech; varsayılan): göğüs kafesi (kaburgalar, Mm. intercostales), diyafram, iki akciğer ve plevra aralığı
//    (akciğerin çevresindeki mavi kuşak), trakea ve bronş ağacı, bir asinus (P_alv), Laplace çifti (iki alveol ve
//    surfaktan), karın duvarı, ağızda spirometre ve sağda hacim sütunu (RV, ERV, V_T, IRV) ile kapasite köşeli ayraçları
//    (FRC, VC, TLC). Canlandırma spirogramın zaman çizelgesini izler (32 s: üç sakin soluk, maksimal inspirasyon TLC'ye,
//    maksimal ekspirasyon RV'ye, FRC'ye dönüş, sakin soluk): diyafram iner, akciğerler genişler, sütundaki çizgi o anki
//    hacmi gösterir, hava noktaları akar; P_pl ve P_alv etiketleri canlıdır (sakin solukta P_pl ca. −5 → −8, P_alv
//    inspirasyonda ca. −1, ekspirasyonda ca. +1 cmH₂O). Hacimler (`volumes`) ve mekanik öğeleri (`mechanics`) tıklanır.
//    Eğriler: spirogram (hacim-zaman; köşeli ayraçlar tıklanır, seçili hacim bantla vurgulanır) ve seçime göre ikinci
//    eğri: sakin soluğun basınçları (V, P_alv, P_pl; varsayılan), Ruhedehnungskurve (compliance, surface: Lunge, Thorax,
//    gesamt; surface'te NaCl-gefüllt) ya da zorlu ekspirasyon (fev1, expiration, resistance: FEV1, FVC, Tiffeneau).
//  - Gasaustausch (gas): alveol (alveol havası), kan-hava bariyeri (üç katman), akciğer kapilleri, arter ve ven (döngü),
//    doku kapilleri ve doku hücreleri, glomus caroticum, HPV arteriyolü, döngünün ortasında büyütülmüş eritrosit (oksi-Hb,
//    desoksi-Hb ile H⁺ / karbamino, karbonik anhidraz ve Bande 3), sağ üstte üç birimlik V̇A/Q̇ şeması (şant, normal, ölü
//    boşluk). Eritrositler döngüde akar, rengi doygunlukla değişir; beyaz halkalı olan eğrilerin imlecidir. `path`
//    adımları sırayla (adım seçilince o adımın O₂ / CO₂ noktaları), her adımda verideki po2 / pco2; gaz öğeleri (`gas`)
//    tıklanır; adımların nesneleri (hava yolu, akciğer kapilleri, arter, doku, ven) tıklanınca adımı seçer. Eğriler:
//    kapiller boyunca PO₂ ve PCO₂ (kontakt süresi 0,75 s, denge ca. 0,25-0,3 s; sağda karışık arteriyel PaO₂) ve O₂
//    bağlanma eğrisi (a ve v̄ noktaları, P50; sağ eksende O₂ içeriği).
//  - Einflüsse (mod): üç grup (Klinik `clinic`, O₂-Bindungskurve `shifts`, Zustände `conditions`). Seçilen etkinin sahnesi
//    MODS.scene (yoksa ilk hedefin sahnesi); hedefleri (verideki `target`) sahnede halka ve etikette ✕ (vermindert /
//    gestört) ya da ↑ (erhöht / gesteigert) ile işaretlenir (yön ve kısa niteleme MODS.t'den, böbrekteki MODS gibi), sahne
//    etkiyi gösterir (daralmış bronşlar, aşırı şişmiş ya da küçülmüş akciğer, kollabe akciğer ve havalı plevra aralığı,
//    çöken küçük alveol, ödemli bariyer, kasılmış arteriyol, kalın venöz karışım, V̇A/Q̇ biriminin vurgusu, Hb rengi, az
//    eritrosit). Eğriler (MODS.plots, en çok iki) normal eğriyle (kesik çizgi) karşılaştırılır: akım-hacim halkası (fv),
//    zorlu ekspirasyon (fe), Ruhedehnungskurve (pv), sakin soluğun basınçları (press), kapiller PO₂ (cap), O₂ bağlanma
//    eğrisi (odc; CO, anemi, MetHb'de O₂ içeriği eğrisi). Kartta `lung_de` (Lungenfunktion) ve `blood_de` (Blut), hedef
//    çipleri ve sayı satırı (etki / normal).
// Sahne ŞEMATİKTİR (koddan çizilir, ölçek gerçek değildir); eğriler küçük bir parametre modelinden çıkan ders kitabı
// BİÇİMLERİDİR (NORM, MODS aşağıda), ölçüm değildir: panelde çip söyler. Sayılar SPEC-LUNG "Dosya 2" ile aynı: VT 0,5,
// IRV 3, ERV 1,2, RV 1,3, VC 4,7, FRC 2,5, TLC 6 l, FEV1 / FVC 80 %; P_pl −5 → −8, P_alv ∓1 cmH₂O; PIO₂ 150, PAO₂ 100,
// PaO₂ 95 (90-95), PvO₂ 40, PACO₂ = PaCO₂ 40, PvCO₂ 46 mmHg; P50 26,5 mmHg (Hill n 2,7 → SaO₂ 97 %, SvO₂ 75 %), Hb 15 g/dl
// → CaO₂ ca. 20 ml/dl; kontakt süresi 0,75 s, denge ca. 0,25-0,3 s.
//
// SÖZLEŞME (micro-mode.js ORGANS.<organ>.physio = { key: 'resp', label: 'Solunum', cat: 'resp', create: createBreath };
// mod bu nesneyi micro-view.js örneğiyle aynı yerlerde çağırır; kidney-nephron.js createNephron ve heart-channels.js
// createChannels ile aynı biçim):
//   createBreath(opts) -> {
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
//                     #m=micro:lung:resp[:<spec>] olarak yazılır.
//     -- test ve hata ayıklama (window.__anatomi.micro.physio) --
//     state (getter: { view, part, step, mod, t, playing, … }), group (getter: sahnenin kök grubu ya da null; adı
//     'micro-' ile BAŞLAMAZ: microcheck.mjs o adları Mikro sahnesi sayar; alt gruplar 'breath-mech' / 'breath-gas'),
//     probe(x, y): ekran noktasındaki parça ya da adım anahtarı (seçmeden) | null, seek(t): canlandırmayı t saniyesine
//     getirir ve durdurur (Mechanik: spirogramın 32 s'lik çizelgesi; Gasaustausch: eritrositin döngüsü, ilk 5 s akciğer
//     kapilleri), info(): { view, scene (gösterilen sahne: 'mech' | 'gas'), narrow, parts (sahnede etiketli parçaların
//     anahtarları), marks ({ anahtar: −1 | 1 } işaretli hedefler), steps (sahnede tıklanan adım nesneleri) }, model(): o
//     anki eğri parametreleri ve türetilen değerler ({ P: NORM ya da etkinin değiştirdiği değerler, end: { v, ppl, palv,
//     fev1, fvc, tiff, endcap, sao2, svo2, cao2, cvo2 } })
//   }
//   opts = { stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }
//     root: modun 3B grubu (sahne buna eklenir); labels: modun etiket katmanı (study.js createLabels; #labels tıklaması
//     ortak olduğu için dinleyici isOn() ile korunur); refresh(): ana yenileme (panel yeniden çizilir); isOn(): bu sekme
//     şu an açık mı; reapply(): modun görünümü yeniden kurması (applyTab + refresh); facts: Test sekmesinin soru dizisi
//     (Mikro sorularıyla ortak; buradaki sorular `cat: "resp"` taşır ve Test'te "Atmung" / "Solunum" konusu olarak
//     süzülür); ctx: micro-view.js'e verilenle AYNI nesne: all() (gizlenecek / izole edilecek kimlikler), core() (sahnenin
//     yerinin alınacağı kayıtlar: sol akciğerin iki lobu ve sol bronşlar), ghost(), lensAt().
// Derin bağlantı: #m=micro:lung:resp[:görünüm[:anahtar]]; görünüm: mech (varsayılan; anahtar: hacim ya da mekanik öğesi)
// | gas (anahtar: gaz öğesi ya da `path` adımı) | mod (anahtar: etki). Bilinmeyen görünüm ya da anahtar yok sayılır (XSS
// sondaları dahil: anahtar yalnız verideki anahtarlarla karşılaştırılır, HTML'e yazılmaz). Örnekler: #m=micro:lung:resp,
// #m=micro:lung:resp:mech:frc, #m=micro:lung:resp:gas, #m=micro:lung:resp:gas:odc, #m=micro:lung:resp:gas:diffuse,
// #m=micro:lung:resp:mod:asthma.
// Veri: public/data/lung-breath.json (tools/breath-build.mjs; biçim ve SABİT anahtarlar data/work/micro/SPEC-LUNG.md
// "Dosya 2", tools/breath-keys.mjs): title_de / title_tr, values [{ de, value, tr }], volumes / mechanics / gas [{ key,
// name_de, value, tr, facts_de, tip? }], path [{ key, de, tr, po2, pco2, tip? }], clinic / shifts / conditions [{ key,
// de, target: [anahtar], tr, lung_de (shifts'te boş olabilir), blood_de, tip? }], quiz (cat "resp", `ref`: hacim /
// mekanik / gaz / etki anahtarı ya da "path"); placeholder: true ise içerik geçicidir (çip gösterilir). SVG metninde
// <sub> kullanma (<tspan>; HTML öğesi SVG'yi keser).
// Sınama: tools/_qawork/swtest/breathcheck.mjs [adres] [genişlik yükseklik] (her görünüm; her hacim, mekanik ve gaz
// öğesinin etiketi, etiket tıklaması, kartı ve gerçek fareyle 3B tıklaması; her adım; her etki; eğriler; panel taşması).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { esc } from './text.js';
import { tx } from './uilang.js';
import { hex, centerOf } from './study.js';
import { hiddenMat, std, basic, V, box, sphere, tag, createPicker, meshesOf } from './micro-kit.js';

const URL_DATA = 'data/lung-breath.json';
const VIEWS = [['mech', 'Mechanik'], ['gas', 'Gasaustausch'], ['mod', 'Einflüsse']];
const PART_GROUPS = [['volumes', 'Lungenvolumina und Kapazitäten'], ['mechanics', 'Atemmechanik'], ['gas', 'Gasaustausch und Gastransport']];
const MOD_GROUPS = [['clinic', 'Klinik'], ['shifts', 'O₂-Bindungskurve'], ['conditions', 'Zustände']];
const clamp01 = x => Math.max(0, Math.min(1, x));
const cosE = x => (1 - Math.cos(Math.PI * clamp01(x))) / 2;
const modp = (a, m) => ((a % m) + m) % m;
// sayı: virgül, gerçek eksi işareti; d = 1 iken 10 ve üstü tam sayı
function fmt(v, d = 1) {
  if (!Number.isFinite(v)) return '–';
  const a = Math.abs(v), s = (d === 1 && a >= 10 ? String(Math.round(a)) : a.toFixed(d)).replace('.', ',').replace(/,0+$/, '');
  return (v < 0 && s !== '0' ? '−' : '') + s;
}
const sgn = v => (v > 0.05 ? '+' : '') + fmt(v);

// ======================================================================================================
// --- ders kitabı modeli (SPEC-LUNG "Dosya 2") ---
// hacimler l (genç erkek), Tiffeneau %, PEF / PIF l/s, fvk: akım-hacim eğrisinin inen kolunun biçimi (1 doğrusal, > 1
// içe çökük), lk: akciğerin sertliği (× normal), rin / rex: sakin solukta P_alv ±1 cmH₂O verecek direnç (Ti 2 s, Te 3 s;
// ekspirasyonda hava yolu daralır), rmul: direnç çarpanı, airway: bronş çapı çarpanı; kısmi basınçlar mmHg (pao2A / paco2A
// alveoler, pao2 / paco2 karışık arteriyel), P50 mmHg ve Hill katsayısı, Hb g/dl, hbAvail: O₂ bağlayabilen Hb payı (CO,
// MetHb), contact: kontakt süresi s, tau: kapillerde PO₂ dengelenmesinin zaman sabiti s
const NORM = {
  vt: 0.5, rv: 1.3, frc: 2.5, tlc: 6, lk: 1, tiff: 80, pef: 9.5, fvk: 1, pif: 6, rin: 2.55, rex: 3.8, rmul: 1, airway: 1,
  pio2: 150, pao2A: 100, paco2A: 40, pao2: 95, paco2: 40, pvo2: 40, pvco2: 46, p50: 26.5, hill: 2.7, hb: 15, hbAvail: 1,
  contact: 0.75, tau: 0.075,
};
// Etkiler: scene (gösterilen sahne; yoksa ilk hedefin sahnesi), t (hedef yönü: −1 vermindert / gestört, +1 erhöht /
// gesteigert; [yön, kısa niteleme] çipte görünür; hedef listesi veriden, yönü yoksa −1), plots (en çok iki eğri), eğri ve
// sahne parametreleri (NORM'un üstüne; rv / tlc / lk verilirse FRC Ruhedehnungskurve'nin sıfır noktasından hesaplanır),
// sahne bayrakları (pnx kollaps, irds, edema, hpvC, shunt, vqHi, hbCol), note (eğrinin okunuşu, Türkçe)
const MODS = {
  asthma: { scene: 'mech', t: { resistance: [1, 'R<sub>aw</sub>'], fev1: [-1, 'FEV<sub>1</sub>'] }, plots: ['fv', 'fe'],
    rv: 2.0, tlc: 6.2, tiff: 60, pef: 4.6, fvk: 2.0, pif: 4.8, rmul: 2.5, airway: 0.55, pao2: 85, paco2: 34, paco2A: 34, pao2A: 107,
    note: `Akım-hacim halkasında ekspiryum kolu içe çökük (konkav) ve PEF düşük; hava hapsi nedeniyle halka büyük hacimlere kayar (RV ↑). Sahnede bronşlar daralmıştır.` },
  copd: { scene: 'mech', t: { resistance: [1, 'R<sub>aw</sub>'], fev1: [-1, 'FEV<sub>1</sub>'], vq: [-1, 'Verteilung'] }, plots: ['fv', 'fe'],
    rv: 2.6, tlc: 6.6, lk: 0.9, tiff: 55, pef: 3.8, fvk: 2.4, pif: 4.5, rmul: 2.5, airway: 0.6, pao2: 65, paco2: 48, paco2A: 48, pao2A: 90, pvo2: 35, pvco2: 53,
    note: `Obstrüktif: FEV1/FVC < 0,70, ekspiryum kolu konkav; hava hapsi (RV ↑, FRC ↑).` },
  emphysema: { scene: 'mech', t: { compliance: [1, 'C'], diffusion: [-1, 'DLCO'], rv: 1, tlc: 1 }, plots: ['fv', 'pv'],
    rv: 3.0, tlc: 7.4, lk: 0.7, tiff: 50, pef: 3.2, fvk: 3.0, pif: 5, pao2: 75, tau: 0.15,
    note: `Ruhedehnungskurve dikleşir (kompliyans ↑, geri çekilme kuvveti ↓); FRC'de P_pl daha az negatiftir. Akım-hacim halkasında ekspiryumda erken çökme ve aşırı şişme (TLC ↑, RV ↑).` },
  fibrosis: { scene: 'mech', t: { compliance: [-1, 'C'], tlc: -1, vc: -1, diffusion: [-1, 'DLCO'] }, plots: ['fv', 'cap'],
    rv: 0.9, tlc: 4.2, lk: 1.6, tiff: 88, pef: 7.5, fvk: 0.8, pif: 5, tau: 0.3, pao2: 80, paco2: 36, paco2A: 36, pao2A: 105,
    note: `Restriktif: halka dar ve küçük hacimlere kaymış, Tiffeneau normal ya da yüksek. Difüzyon yolu uzadığı için kapiller PO₂ dengeye geç ulaşır; kısalmış kontakt süresinde (iş) PO₂ belirgin düşer.` },
  pneumothorax: { scene: 'mech', t: { ppl: [1, '→ 0'], vc: -1 }, plots: ['press', 'fv'],
    rv: 0.9, tlc: 4.1, tiff: 82, pef: 6, pif: 4, pnx: 1, pao2: 70, paco2: 38,
    note: `Basınç eğrisi etkilenen tarafı gösterir: P_pl atmosfer basıncına (0) yükselir, akciğer kollabe olur, o tarafta ventilasyon durur. Sahnede sol ekrandaki akciğer çökmüş, plevra aralığı hava doludur.` },
  embolism: { scene: 'gas', t: { deadspace: [1, 'V<sub>D</sub>/V<sub>T</sub>'], vq: [-1, '→ ∞'] }, plots: ['odc', 'fv'],
    vqHi: 'dead', pao2: 70, paco2: 32, paco2A: 32, pao2A: 110, pvo2: 32, pvco2: 37,
    note: `Spirometri çoğunlukla normaldir: akım-hacim halkası değişmez. Bulgu gaz değişimindedir (ölü boşluk ↑, PaO₂ ↓, hiperventilasyonla PaCO₂ ↓). V̇A/Q̇ şemasında perfüzyonsuz birim vurgulu.` },
  edema: { scene: 'gas', t: { diffusion: [-1, 'DLCO'], compliance: [-1, 'C'] }, plots: ['cap', 'fv'],
    rv: 1.1, tlc: 5.0, lk: 1.5, tiff: 82, pef: 7, pif: 4.5, tau: 0.35, edema: 1, pao2: 62, paco2: 34, paco2A: 34, pao2A: 107, pvo2: 34, pvco2: 40,
    note: `Difüzyon yolu kalınlaşır (sahnede bariyerde sıvı): kapiller PO₂ yavaş yükselir. Alveoler ödemde şant da eklenir: arteriyel işaret kapiller sonunun belirgin altındadır.` },
  irds: { scene: 'mech', t: { surface: [-1, 'Surfactant'], compliance: [-1, 'C'] }, plots: ['pv', 'cap'],
    rv: 0.8, tlc: 3.6, lk: 2.0, irds: 1, pao2: 50, paco2: 55, paco2A: 55, pao2A: 81, pvo2: 30, pvco2: 60, tau: 0.12,
    note: `Eğriler yetişkin ölçeğinde şematiktir (yenidoğanda hacimler çok daha küçüktür): önemli olan biçimdir, kompliyans düşük, eğri yassı. Sahnede küçük alveol büyüğüne boşalmış (Laplace). Arteriyel işaret şant nedeniyle kapiller sonunun çok altında.` },
  right: { scene: 'gas', t: { odc: [1, 'P<sub>50</sub>'], bohr: 1 }, plots: ['odc'], p50: 32 },
  left: { scene: 'gas', t: { odc: [-1, 'P<sub>50</sub>'] }, plots: ['odc'], p50: 21 },
  hbf: { scene: 'gas', t: { odc: [-1, 'P<sub>50</sub>'] }, plots: ['odc'], p50: 19, guide: 30, noPts: 1,
    note: `Dikey çizgi fetal kanın tipik PO₂'sidir (umbilikal ven, ca. 30 mmHg): aynı PO₂'de HbF annenin HbA'sından belirgin daha çok O₂ bağlar.` },
  co: { scene: 'gas', t: { odc: [-1, 'O₂-Gehalt'] }, plots: ['odc'], p50: 17, hbAvail: 0.6, pvo2: 20, content: 1, hbCol: 0xff4f8a,
    note: `Sarı eğri O₂ içeriğidir (sağ eksen): Hb'nin bir kısmı CO ile dolu (burada %40) olduğu için tavan düşer, kalan Hb'nin eğrisi sola kayar. PaO₂ normaldir; nabız oksimetresi yanıltıcı biçimde normal gösterir.` },
  anemia: { scene: 'gas', t: { odc: [-1, 'O₂-Gehalt'] }, plots: ['odc'], hb: 9, p50: 28, pvo2: 32, content: 1,
    note: `Doygunluk eğrisi neredeyse değişmez (kesik ve düz çizgi üst üste); düşen O₂ içeriğidir (sarı eğri, sağ eksen; Hb 9 g/dl). Sahnede döngüde daha az eritrosit vardır.` },
  methb: { scene: 'gas', t: { odc: [-1, 'O₂-Gehalt'] }, plots: ['odc'], p50: 20, hbAvail: 0.7, pvo2: 25, content: 1, hbCol: 0x8a5a3a,
    note: `Sarı eğri O₂ içeriğidir: Fe³⁺'lü Hb (burada %30) O₂ bağlamaz, kalan Hb'nin eğrisi sola kayar. PaO₂ normaldir.` },
  altitude: { scene: 'gas', t: { pp: [-1, 'P<sub>A</sub>O₂'], control: [1, 'Ventilation'], hpv: 1, odc: [-1, 'SaO₂'] }, plots: ['cap', 'odc'],
    pio2: 94, pao2A: 54, paco2A: 32, pao2: 50, paco2: 32, pvo2: 31, pvco2: 37, p50: 27.5, tau: 0.12, hpvC: 1,
    note: `Örnek ca. 3500 m: PIO₂ ca. 94 mmHg; hiperventilasyonla PACO₂ ca. 32, PAO₂ ca. 54 mmHg. Difüzyon gradyanı küçülür, denge geç kurulur; arteriyel nokta eğrinin dik kısmına iner.` },
  hypervent: { scene: 'gas', t: { control: [1, 'Ventilation'], co2: [-1, 'PaCO₂'] }, plots: ['cap', 'odc'],
    pao2A: 120, paco2A: 25, pao2: 115, paco2: 25, pvo2: 40, pvco2: 31, p50: 23,
    note: `PACO₂ 25 iken PAO₂ ca. 120 mmHg (alveoler gaz denklemi); alkaloz eğriyi sola kaydırır.` },
  hypovent: { scene: 'gas', t: { control: [-1, 'Atemantrieb'], co2: [1, 'PaCO₂'], pp: [-1, 'P<sub>A</sub>O₂'] }, plots: ['cap', 'odc'],
    pao2A: 75, paco2A: 60, pao2: 70, paco2: 60, pvo2: 37, pvco2: 66, p50: 29.5,
    note: `Alveoler gaz denklemi: PAO₂ ≈ PIO₂ − PACO₂ / 0,8; PACO₂ 60 iken PAO₂ ca. 75 mmHg. Asidoz eğriyi sağa kaydırır.` },
  exercise: { scene: 'gas', t: { vt: 1, diffusion: [1, 'DLCO'], vq: [1, 'gleichmäßiger'], odc: [1, 'P<sub>50</sub> (Muskel)'] }, plots: ['cap', 'odc'],
    vt: 1.5, contact: 0.25, tau: 0.065, pvo2: 25, pvco2: 55, p50: 29,
    note: `Kontakt süresi ca. 0,25 s'ye kısalır; sağlıklı akciğerde PO₂ dengesi yine kurulur (difüzyon rezervi). Çalışan kasta eğri sağa kayar, venöz doygunluk düşer.` },
  shunt: { scene: 'gas', t: { vq: [-1, 'V̇<sub>A</sub>/Q̇ = 0'], pp: [-1, 'PaO₂'] }, plots: ['cap', 'odc'],
    shunt: 1, vqHi: 'shunt', pao2: 60, paco2: 38, pvo2: 33, pvco2: 44,
    note: `Kapiller eğrisi ventile alveolleri gösterir (normal); arteriyel PO₂ şant kanının karışmasıyla düşer (sağdaki işaret). O₂ vermek şant kanına ulaşmaz.` },
};

// Ruhedehnungskurve: akciğerin geri çekilme basıncı (transpulmoner, cmH₂O) ve göğüs duvarının basıncı, mutlak hacme (l)
// göre; FRC'de ikisinin toplamı 0 (Ruhelage), sakin solukta P_pl = −P_L(V) + P_alv: FRC'de −5, FRC + VT'de −8 cmH₂O;
// akciğer kompliyansı FRC'de ca. 0,17, toraks ca. 0,2, toplam ca. 0,1 l/cmH₂O
const LUNG_K = [[1.3, 0.5], [2.0, 2.6], [2.5, 5], [3.0, 8], [4.0, 13.5], [5.0, 19.5], [6.0, 30]];
const CW_K = [[1.3, -30], [2.0, -12], [2.5, -5], [3.5, 0], [4.5, 5], [6.0, 15], [7.5, 28]];
// tekdüze kübik ara değer (Fritsch-Carlson)
function mono(K) {
  const N = K.length, x = K.map(k => k[0]), y = K.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < N - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  m[0] = d[0]; m[N - 1] = d[N - 2];
  for (let i = 1; i < N - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < N - 1; i++) {
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return v => {
    if (v <= x[0]) return y[0] + m[0] * (v - x[0]);
    if (v >= x[N - 1]) return y[N - 1] + m[N - 1] * (v - x[N - 1]);
    let i = 0; while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const lungN = mono(LUNG_K), cwN = mono(CW_K);
const pLung = (P, v) => P.lk * lungN(NORM.rv + (v - P.rv) / (P.tlc - P.rv) * (NORM.tlc - NORM.rv));
const pCw = v => cwN(v);
function frcRoot(P) { let a = P.rv + 0.02, b = P.tlc - 0.02; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (pLung(P, m) + pCw(m) > 0) b = m; else a = m; } return (a + b) / 2; }
// zorlu ekspirasyon V(t) = FVC (1 − e^(−t/τ)) / (1 − e^(−6/τ)); τ, FEV1 / FVC oranını verecek biçimde
function feTau(r) { r = Math.min(0.995, Math.max(0.3, r)); let a = 0.05, b = 20; for (let i = 0; i < 50; i++) { const m = (a + b) / 2, q = (1 - Math.exp(-1 / m)) / (1 - Math.exp(-6 / m)); if (q > r) a = m; else b = m; } return (a + b) / 2; }
const feAt = (P, t) => P.fvc * (1 - Math.exp(-t / P.feTau)) / (1 - Math.exp(-6 / P.feTau));
// akım-hacim halkası: ekspiryum TLC → RV (PEF hacmin %8'inde), inspiryum RV → TLC
function fvExp(P, v) { const u = clamp01((P.tlc - v) / (P.tlc - P.rv)), up = 0.08; return u < up ? P.pef * Math.sin(Math.PI / 2 * u / up) : P.pef * ((1 - u) / (1 - up)) ** P.fvk; }
function fvIns(P, v) { const u = clamp01((P.tlc - v) / (P.tlc - P.rv)); return -P.pif * Math.sin(Math.PI * u) ** 0.8; }
// kapiller boyunca (s: kontakt süresi) ve O₂ bağlanma eğrisi
const capO2 = (P, s) => P.pao2A - (P.pao2A - P.pvo2) * Math.exp(-s / P.tau);
const capCO2 = (P, s) => P.paco2A + (P.pvco2 - P.paco2A) * Math.exp(-s / (P.tau * 0.9));
const sat = (P, po2, p50 = P.p50) => { const x = (Math.max(0, po2) / p50) ** P.hill; return 100 * x / (1 + x); };
const content = (P, po2) => 1.34 * P.hb * P.hbAvail * sat(P, po2) / 100 + 0.003 * Math.max(0, po2);
function makeP(m) {
  const P = { ...NORM, ...(m || {}) };
  if (m && (m.lk !== undefined || m.rv !== undefined || m.tlc !== undefined)) P.frc = m.frc ?? frcRoot(P);
  P.vc = P.tlc - P.rv; P.erv = P.frc - P.rv; P.irv = P.tlc - P.frc - P.vt; P.fvc = P.vc; P.fev1 = P.fvc * P.tiff / 100; P.feTau = feTau(P.tiff / 100);
  return P;
}
const PCACHE = {};
const params = k => (PCACHE[k || ''] ||= makeP(k ? MODS[k] : null));
const NP = params('');

// Mechanik'in zaman çizelgesi (s): üç sakin soluk (Ti 2, Te 3), maksimal inspirasyon, maksimal ekspirasyon, FRC'ye dönüş,
// sakin soluk; spirogram, sahne ve canlı değerler bunu izler
const TI = 2, TE = 3, LOOPM = 32;
const SEQ = [[0, 'tid', 5], [5, 'tid', 5], [10, 'tid', 5], [15, 'in', 3], [18, 'ex', 6], [24, 'back', 3], [27, 'tid', 5]];
const PHASE_DE = { tid: 'Ruheatmung', in: 'max. Inspiration', ex: 'max. Exspiration', back: 'zurück zur FRC' };
function phaseAt(t) { t = modp(t, LOOPM); let i = SEQ.length - 1; while (i > 0 && SEQ[i][0] > t) i--; return { kind: SEQ[i][1], u: t - SEQ[i][0], dur: SEQ[i][2] }; }
function volAt(P, t) {
  const { kind, u, dur } = phaseAt(t);
  if (kind === 'tid') return u < TI ? P.frc + P.vt * cosE(u / TI) : P.frc + P.vt * (1 - cosE((u - TI) / TE));
  if (kind === 'in') return P.frc + (P.tlc - P.frc) * cosE(u / dur);
  if (kind === 'ex') return P.tlc - (P.tlc - P.rv) * cosE(u / dur);
  return P.rv + (P.frc - P.rv) * cosE(u / dur);
}
const flowAt = (P, t) => (volAt(P, t + 0.01) - volAt(P, t - 0.01)) / 0.02;
const palvAt = (P, t) => { const f = flowAt(P, t); return -f * (f > 0 ? P.rin : P.rex) * P.rmul; };
const pplAt = (P, t) => (P.pnx ? 0 : -pLung(P, volAt(P, t)) + palvAt(P, t));
const volRanges = P => ({ rv: [0, P.rv], erv: [P.rv, P.frc], vt: [P.frc, P.frc + P.vt], irv: [P.frc + P.vt, P.tlc], frc: [0, P.frc], vc: [P.rv, P.tlc], tlc: [0, P.tlc] });

// Gasaustausch'ın döngüsü: eritrosit akciğer kapillerinde (kontakt süresi ölçekli: 0,75 s = 5 s), arterde (venöz karışım
// %40'ta), doku kapillerinde ve vende
function gasLoop(P) { const dl = 5 * P.contact / NORM.contact; return { dl, L: dl + 11 }; }
function gasAt(P, t) {
  const { dl, L } = gasLoop(P); let x = modp(t, L);
  if (x < dl) { const f = x / dl; return { seg: 'lung', f, s: f * P.contact, po2: capO2(P, f * P.contact) }; }
  x -= dl;
  if (x < 3) { const f = x / 3; return { seg: 'art', f, po2: f < 0.4 ? capO2(P, P.contact) : P.pao2 }; }
  x -= 3;
  if (x < 4) { const f = x / 4; return { seg: 'tis', f, po2: P.pvo2 + (P.pao2 - P.pvo2) * (1 - f) ** 1.6 }; }
  x -= 4;
  return { seg: 'ven', f: x / 4, po2: P.pvo2 };
}
const SEG_DE = { lung: 'Lungenkapillare', art: 'Arterie', tis: 'Gewebekapillare', ven: 'Vene' };

// --- renkler ---
const COL = { vt: 0x72c98a, irv: 0xe9c95c, erv: 0x5aa9ff, rv: 0x8a93a6, frc: 0xe3a857, vc: 0xe58fb5, tlc: 0xc9d1dc, fev1: 0x4fd1c5 };
const ION = { O2: 0xff6a4d, CO2: 0x4ab0ff, HCO3: 0xf2f2f2, Cl: 0x7dff8a, H: 0xffd479, air: 0xdde6f2, ven: 0x6f7fd8 };
const CUR = { v: '#7cc6ff', palv: '#ffd479', ppl: '#ff8a65', lung: '#ff8fa3', cw: '#9fd0ee', rs: '#e9ecf2', fe: '#4fd1c5', o2: '#ff6a4d', co2: '#4ab0ff', sat: '#ff6a4d', cont: '#ffd479' };
const RBC_OXY = new THREE.Color(0xe0403a), RBC_DEOXY = new THREE.Color(0x7a4fb0);
// sahne etiketleri [geniş, dar]; @ canlı değerin yeri
const LAB = {
  vt: ['V<sub>T</sub> (AZV)', 'V<sub>T</sub>'], irv: ['IRV'], erv: ['ERV'], rv: ['RV'], vc: ['VC'], frc: ['FRC'], tlc: ['TLC'],
  fev1: ['FEV<sub>1</sub> (Spirometer)', 'FEV<sub>1</sub>'],
  inspiration: ['Zwerchfell (Inspiration)', 'Zwerchfell'], expiration: ['Bauchwand (Exspiration)', 'Exspiration'],
  ppl: ['P<sub>pl</sub> @ cmH₂O', 'P<sub>pl</sub> @'], palv: ['P<sub>alv</sub> @ cmH₂O', 'P<sub>alv</sub> @'],
  compliance: ['Lunge (Compliance)', 'Compliance'], surface: ['Surfactant · Laplace', 'Surfactant'],
  resistance: ['Atemwegswiderstand', 'R<sub>aw</sub>'], deadspace: ['Totraum (ca. 150 ml)', 'Totraum'],
  pp: ['Alveolarluft', 'Alveole'], diffusion: ['Blut-Luft-Schranke', 'Schranke'], vq: ['V̇<sub>A</sub>/Q̇'], hpv: ['HPV (Arteriole)', 'HPV'],
  odc: ['Oxy-Hb (O₂-Bindung)', 'Oxy-Hb'], bohr: ['Bohr-Effekt (Gewebe)', 'Bohr'], co2: ['CO₂: CA · Bande 3', 'CO₂ (CA)'],
  haldane: ['Desoxy-Hb (Haldane)', 'Haldane'], control: ['Glomus caroticum', 'Glomus'],
};
// Mechanik'te seçime göre ikinci eğri (yoksa sakin soluğun basınçları)
const MECH_PLOT = { fev1: 'fe', expiration: 'fe', resistance: 'fe', compliance: 'pv', surface: 'pv' };
// Gasaustausch adımlarının sahnede vurguladığı nesneler (parça ya da adım anahtarları) ve vurgulanan eğri
const STEP = { inspire: ['inspire'], mix: ['pp'], diffuse: ['diffusion', 'diffuse'], bind: ['odc'], arterial: ['arterial', 'control'],
  tissue: ['tissue', 'bohr'], co2pick: ['co2pick', 'co2', 'haldane'], exhale: ['haldane', 'co2', 'inspire'] };
const STEP_PLOT = { diffuse: 'cap', exhale: 'cap', bind: 'odc', arterial: 'odc', tissue: 'odc', co2pick: 'odc' };
const STEP_OBJ = ['inspire', 'diffuse', 'arterial', 'tissue', 'co2pick'];   // sahnede tıklanan adım nesneleri

// --- sahne yerleşimi (yerel birim ≈ cm; ekranda +x sağ) ---
const LUNG_L = [[1.75, 4.95], [2.45, 4.78], [3.15, 4.25], [3.7, 3.35], [4.05, 2.25], [4.25, 0.95], [4.32, -0.35], [4.3, -1.45], [4.15, -2.25],
  [3.6, -2.05], [2.9, -1.78], [2.2, -1.64], [1.6, -1.72], [1.15, -1.88], [1.05, -1.3], [1.4, -0.72], [1.45, -0.08], [1.15, 0.42], [0.82, 0.9],
  [0.66, 1.8], [0.74, 2.9], [1.0, 3.9], [1.3, 4.6]];
const LUNG_R = [[-1.75, 5.0], [-2.45, 4.83], [-3.15, 4.3], [-3.7, 3.4], [-4.05, 2.3], [-4.25, 1.0], [-4.32, -0.25], [-4.3, -1.3], [-4.15, -2.1],
  [-3.6, -1.92], [-2.9, -1.64], [-2.2, -1.5], [-1.6, -1.56], [-1.15, -1.74], [-0.85, -1.15], [-0.7, -0.3], [-0.62, 0.8], [-0.6, 1.8], [-0.72, 2.9],
  [-0.98, 3.9], [-1.3, 4.62]];
const DOME = [[-4.75, -2.75], [-4.25, -2.28], [-3.6, -1.95], [-2.9, -1.67], [-2.2, -1.53], [-1.5, -1.6], [-0.9, -1.84], [-0.3, -2.0], [0.3, -2.0],
  [0.9, -1.92], [1.6, -1.8], [2.2, -1.72], [2.9, -1.86], [3.6, -2.12], [4.25, -2.42], [4.75, -2.88]];
const RIBS = [4.25, 3.35, 2.45, 1.55, 0.65, -0.25, -1.15];
const JL = [1.2, 2.95], JR = [-1.0, 3.05];                     // ana bronşun akciğere girdiği yer: solunum ölçeklemesinin merkezi
const BASE_Y = -1.7, AZ = 0.98;                                 // akciğer tabanı; hava yollarının z'si (akciğerin önünde)
const COLX = 7.8, COL0 = -3.9, LS = 1.3;                        // hacim sütunu: orta x, taban y, 1 l = 1,3 birim
const BRX = { frc: 8.85, vc: 9.45, tlc: 10.05 };
const MECH_BOX = new THREE.Box3(V(-5.4, -5.3, -1), V(10.4, 9.0, 1.3)), GAS_BOX = new THREE.Box3(V(-5.2, -6.5, -1), V(6.6, 7.6, 1.4));
// Gasaustausch: döngünün damarları
const VEN = [[-3.4, -4.6], [-4.25, -4.3], [-4.7, -2.6], [-4.4, -1.0], [-3.4, -0.45]];
const ART = [[3.4, -0.45], [4.4, -1.0], [4.7, -2.6], [4.25, -4.3], [3.4, -4.6]];
const VQX = [3.2, 4.5, 5.8], VQY = 5.25;

// --- yardımcılar (sahne) ---
const cr = pts => new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0]) => V(x, y, z)), false, 'centripetal');
const tubeM = (curve, r, mat, seg = 32, rad = 8) => new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, rad, false), mat);
const noRay = o => { o.traverse(c => { c.raycast = () => {}; c.userData.thru = true; }); return o; };
const hitMat = new THREE.MeshBasicMaterial(); hitMat.visible = false;
const hitTube = (curve, key, r) => { const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 6, false), hitMat); m.userData.noGlow = true; return tag(m, key); };
const hitBox = (w, h, d, key, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hitMat); m.position.set(x, y, z); m.userData.noGlow = true; return tag(m, key); };
// aynı malzemeli küçük parçaları tek Mesh'te birleştirir (çizim çağrısı azalır)
function fuse(meshes, mat) {
  const gs = meshes.map(m => { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); m.geometry.dispose(); return g; });
  const out = new THREE.Mesh(mergeGeometries(gs, false), mat || meshes[0].material);
  for (const g of gs) g.dispose();
  return out;
}
// kapalı yumuşak dış çizgi (Vector2 dizisi) ve dışa doğru ötelenmişi
function outline(pts, n = 96) { const p = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0)), true, 'centripetal').getPoints(n); p.pop(); return p.map(v => new THREE.Vector2(v.x, v.y)); }
function offset(p, d) {
  let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.y - q.x * p[i].y; }
  const s = a > 0 ? 1 : -1;
  return p.map((v, i) => { const A = p[(i - 1 + p.length) % p.length], B = p[(i + 1) % p.length], tx = B.x - A.x, ty = B.y - A.y, l = Math.hypot(tx, ty) || 1; return new THREE.Vector2(v.x + s * d * ty / l, v.y - s * d * tx / l); });
}
// dış çizgiden kalınlıklı plaka (z0 ortası)
function slab(p2, depth, bevel, mat, z0 = 0) {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(p2), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 4, steps: 1 });
  g.translate(0, 0, z0 - depth / 2);
  return new THREE.Mesh(g, mat);
}
// x boyunca renk geçişli saydam tüp (kapiller)
function gradTube(x0, x1, y, r, c0, c1, opacity = 0.38) {
  const g = new THREE.TubeGeometry(new THREE.LineCurve3(V(x0, y, 0), V(x1, y, 0)), 24, r, 14, false), pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), a = new THREE.Color(c0), b = new THREE.Color(c1);
  for (let i = 0; i < pos.count; i++) { c.lerpColors(a, b, clamp01((pos.getX(i) - x0) / (x1 - x0))); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, roughness: 0.55, emissive: 0x2a1010, side: THREE.DoubleSide }));
}
// iki uçlu çizgi üzerinde nokta
const polyPts = pts => { const P = pts.map(([x, y, z = 0]) => V(x, y, z)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); return { pts: P, L, len: L.at(-1) || 1e-6 }; };
function along(pl, f, out) {
  const d = f * pl.len; let i = 1;
  while (i < pl.L.length - 1 && pl.L[i] < d) i++;
  const a = pl.L[i - 1], b = pl.L[i];
  return out.lerpVectors(pl.pts[i - 1], pl.pts[i], b > a ? (d - a) / (b - a) : 0);
}
const circle = (x, y, r, z = 0.3) => { const o = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; o.push([x + r * Math.cos(a), y + r * Math.sin(a) * 0.7, z]); } return o; };

// ======================================================================================================
// --- eğriler (SVG dizesi; metinde <sub> yok, <tspan>) ---
const f1 = v => (Number.isFinite(v) ? v.toFixed(1) : '0');
const poly = (cls, a) => `<polyline class="${cls}" points="${a.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}"></polyline>`;
const sample = (a, b, k, fn) => { const o = []; for (let i = 0; i <= k; i++) { const p = fn(a + (b - a) * i / k); if (p) o.push(p); } return o; };
const txt = (x, y, s, cls = 'br-ax', anchor = '', style = '') => `<text class="${cls}" x="${f1(x)}" y="${f1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${style ? ` style="${style}"` : ''}>${s}</text>`;
const hl = (x0, x1, y, cls = 'br-grid') => `<line class="${cls}" x1="${f1(x0)}" x2="${f1(x1)}" y1="${f1(y)}" y2="${f1(y)}"></line>`;
const vl = (x, y0, y1, cls = 'br-grid') => `<line class="${cls}" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(y0)}" y2="${f1(y1)}"></line>`;
const ts = (b, s, rest = '') => `${b}<tspan dy="2" font-size="7">${s}</tspan><tspan dy="-2">${rest || ' '}</tspan>`;
const inBox = (x, y, x0, x1, y0, y1) => x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y0 - 0.5 && y <= y1 + 0.5;

export function createBreath({ stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }) {
  let D = null, loading = null, ctrl = null, failed = false;
  // view: açık görünüm; part: seçili hacim / mekanik / gaz öğesi; step: seçili `path` adımı; mod: seçili etki;
  // t: canlandırma zamanı (s)
  const n = { view: 'mech', part: null, step: null, mod: null, t: 0, playing: true, last: 0, want: null, liveKey: '', lv: {} };
  let scene = null, hide = null, origin = null, boxKey = '', narrowNow = null;
  const S = {};                                                 // sahne türü ('mech' | 'gas') -> sahne nesnesi
  const pick = createPicker(stage);
  const maps = {};                                              // eğrilerin eksen dönüşümleri (canlı imleç için)

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        if (!Array.isArray(d?.volumes) || !d.volumes.length) throw new Error('hacim yok');
        D = d; facts?.push(...(d.quiz || [])); setPart(n.want); n.want = null;
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('solunum verisi yüklenemedi:', e); ui?.notify?.(tx('Solunum sekmesinin verisi yüklenemedi', 'Could not load the Respiration tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }

  // --- veri erişimi ---
  const arr = k => (Array.isArray(D?.[k]) ? D[k] : []);
  const groupOf = k => PART_GROUPS.map(([g]) => g).find(g => arr(g).some(x => x.key === k)) || null;
  const partOf = k => (k ? PART_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const stepOf = k => (k ? arr('path').find(x => x.key === k) || null : null);
  const modOf = k => (k ? MOD_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const kindOf = k => (groupOf(k) === 'gas' ? 'gas' : 'mech');
  function sceneKind() {
    if (n.view !== 'mod') return n.view;
    const m = modOf(n.mod); if (!m) return 'mech';
    return MODS[m.key]?.scene || (m.target?.length ? kindOf(m.target[0]) : 'mech');
  }
  // seçili etkinin hedefleri ve yönleri { anahtar: −1 | 1 }
  function marks() {
    const m = modOf(n.mod); if (n.view !== 'mod' || !m) return {};
    const t = MODS[m.key]?.t || {}, out = {};
    for (const k of m.target || []) if (partOf(k)) { const d = t[k]; out[k] = (Array.isArray(d) ? d[0] : d) || -1; }
    return out;
  }
  const markQ = k => { const d = MODS[n.mod]?.t?.[k]; return Array.isArray(d) ? d[1] : ''; };
  const curP = () => (n.view === 'mod' && MODS[n.mod] && modOf(n.mod) ? params(n.mod) : NP);
  const narrow = () => stage.canvas.clientWidth < 760;
  const btnName = s => { let t = s.split(':')[0].replace(/ der O₂-Bindungskurve$/, ''); if (t.length > 30) t = t.replace(/\s*\([^)]*\)\s*$/, ''); if (t.length > 34) t = t.slice(0, 31).replace(/\s+\S*$/, '') + '…'; return t; };

  // spec: '[görünüm[:anahtar]]'
  function setPart(spec) {
    if (!spec) return; if (!D) { n.want = spec; return; }
    const [v, k] = String(spec).split(':');
    if (!VIEWS.some(([x]) => x === v)) return;
    if (v !== n.view) { n.view = v; n.part = null; }
    if (!k) return;
    if (v === 'mech') { if (partOf(k) && groupOf(k) !== 'gas') n.part = k; }
    else if (v === 'gas') { if (groupOf(k) === 'gas') { n.part = k; n.step = null; } else if (stepOf(k)) { n.step = k; n.part = null; } }
    else if (modOf(k)) { n.mod = k; n.part = null; }
  }
  const spec = () => {
    if (!D) return n.want || '';   // veri gelene kadar istenen adres korunur (micro-view.js ile aynı)
    const k = n.view === 'mod' ? n.mod : n.view === 'gas' ? n.part || n.step : n.part;
    return n.view === 'mech' && !k ? '' : n.view + (k ? ':' + k : '');
  };

  // ======================================================================================================
  // --- sahne ---
  const GEO = { dot: new THREE.SphereGeometry(0.075, 8, 6), ring: new THREE.TorusGeometry(0.46, 0.05, 8, 30), rbc: new THREE.SphereGeometry(0.3, 14, 10) };
  const ringMat = { [-1]: basic(0xff5a4d), 1: basic(0x7dff8a) };
  const mkRing = (p, r = 1) => { const m = noRay(new THREE.Mesh(GEO.ring, ringMat[-1])); m.position.copy(p); m.scale.setScalar(r); m.visible = false; m.userData.brMark = true; return m; };
  const dotsMesh = cap => { const m = noRay(new THREE.InstancedMesh(GEO.dot, new THREE.MeshBasicMaterial({ color: 0xffffff }), cap)); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; };
  function addPart(s, key, at, lp, align = '', r = 1) { const ring = mkRing(at, r); s.g.add(ring); s.parts[key] = { at, lp, align, mark: ring }; }

  function build() {
    if (scene) return;
    scene = new THREE.Group(); scene.name = 'lung-breath';
    S.mech = buildMech(); S.gas = buildGas();
    scene.add(S.mech.g, S.gas.g);
  }

  // ---- Mechanik ----
  function buildMech() {
    const g = new THREE.Group(); g.name = 'breath-mech';
    const s = { g, parts: {}, lung: {}, bronchi: [], box: MECH_BOX, dir: V(0.04, 0.12, 1), dims: mechDims };
    // göğüs kafesi: kaburgalar, köprücük kemikleri, sternum (tıklanmaz) ve Mm. intercostales externi (Inspiration)
    const ribs = new THREE.Group(); ribs.name = 'breath-ribs';
    const bone = std(0xe6dcc6, { emissive: 0.22, rough: 0.55, opacity: 0.85 }), rm = [];
    for (const y of RIBS) for (const sd of [-1, 1]) rm.push(tubeM(cr([[0.42 * sd, y, 1.15], [1.7 * sd, y + 0.32, 1.2], [3.3 * sd, y + 0.22, 1.05], [4.55 * sd, y - 0.25, 0.7], [5.05 * sd, y - 0.95, 0.2], [5.15 * sd, y - 1.5, -0.3]]), 0.1, bone, 36, 6));
    for (const sd of [-1, 1]) rm.push(tubeM(cr([[0.45 * sd, 5.2, 1.1], [2.0 * sd, 5.45, 1.0], [3.6 * sd, 5.7, 0.6]]), 0.13, bone, 20, 6));
    rm.push(box(0.62, 5.2, 0.24, bone, 0, 1.95, 1.22));
    ribs.add(noRay(fuse(rm, bone)));
    const icMat = std(0xc0605a, { opacity: 0.8, emissive: 0.32 }), im = [];
    for (let i = 0; i < RIBS.length - 1; i++) for (const sd of [-1, 1]) { const b = box(0.36, 0.66, 0.14, icMat, 4.83 * sd, (RIBS[i] + RIBS[i + 1]) / 2 - 0.6, 0.6); b.rotation.z = sd * 0.45; im.push(b); }
    ribs.add(tag(fuse(im, icMat), 'inspiration'));
    g.add(ribs); s.ribs = ribs;
    // kalp (mediasten; tıklanmaz)
    g.add(noRay(sphere(1, std(0xc0504d, { opacity: 0.3, emissive: 0.25 }), 0.3, -0.55, -0.35, 1.45, 1.2, 0.9)));
    // akciğerler ve plevra aralığı: dış grup (kollaps, Pneumothorax) -> solunum ölçeklemesi -> geri ötelenmiş iç grup
    const lungMat = std(0xe89aa2, { opacity: 0.5, emissive: 0.28, rough: 0.5 });
    for (const [side, pts, J] of [['l', LUNG_L, JL], ['r', LUNG_R, JR]]) {
      const o2 = outline(pts);
      const col = new THREE.Group(); col.position.set(J[0], J[1], 0);
      const br = new THREE.Group(); col.add(br);
      const inner = new THREE.Group(); inner.position.set(-J[0], -J[1], 0); br.add(inner);
      inner.add(tag(slab(o2, 1.4, 0.15, lungMat), 'compliance'));
      const pg = new THREE.Group(); pg.position.set(J[0], J[1], 0);
      const pin = new THREE.Group(); pin.position.set(-J[0], -J[1], 0); pg.add(pin);
      const pm = std(0x9fc4e0, { opacity: 0.26, emissive: 0.34 });
      pin.add(tag(slab(offset(o2, 0.38), 1.2, 0.08, pm, -0.05), 'ppl'));
      g.add(pg, col);
      s.lung[side] = { col, br, inner, pleura: pg, pm };
    }
    // hava yolları: trakea ve gırtlak (Totraum), ana bronşlar ve dalları (Resistance); dallar akciğerle birlikte ölçeklenir
    const awMat = std(0xe8b4b8, { opacity: 0.78, emissive: 0.3, rough: 0.5 });
    const airway = (parent, pts, r, key) => {
      const c = cr(pts.map(p => [p[0], p[1], AZ])), m = new THREE.Mesh(new THREE.TubeGeometry(c, 20, r, 8, false), awMat);
      m.userData.tb = { c, r, geo: { 1: m.geometry } }; tag(m, key); parent.add(m, hitTube(c, key, Math.max(r + 0.12, 0.3)));
      if (key === 'resistance') s.bronchi.push(m);
    };
    airway(g, [[0, 3.55], [0, 5.1], [0, 6.6]], 0.3, 'deadspace');
    { const lx = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.72, 16), awMat); lx.position.set(0, 6.92, AZ); g.add(tag(lx, 'deadspace'));
      const rg = []; for (let y = 3.9; y < 6.5; y += 0.38) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 6, 20), awMat); t.rotation.x = Math.PI / 2; t.position.set(0, y, AZ); rg.push(t); }
      g.add(tag(fuse(rg, std(0xf3e3d6, { emissive: 0.3 })), 'deadspace')); }
    airway(g, [[0, 3.55], [0.6, 3.25], [JL[0], JL[1]]], 0.21, 'resistance');
    airway(g, [[0, 3.55], [-0.5, 3.3], [JR[0], JR[1]]], 0.22, 'resistance');
    const L = s.lung.l.inner, R = s.lung.r.inner;
    airway(L, [[JL[0], JL[1]], [1.7, 3.6], [2.2, 4.2]], 0.15, 'resistance');
    airway(L, [[JL[0], JL[1]], [2.1, 2.5], [3.0, 2.3]], 0.14, 'resistance');
    airway(L, [[JL[0], JL[1]], [1.7, 1.6], [2.4, 0.5], [3.05, -0.3]], 0.15, 'resistance');
    airway(L, [[1.7, 1.6], [1.6, 0.3], [1.85, -0.9]], 0.11, 'resistance');
    airway(R, [[JR[0], JR[1]], [-1.6, 3.7], [-2.15, 4.25]], 0.15, 'resistance');
    airway(R, [[JR[0], JR[1]], [-1.9, 2.4], [-2.5, 1.3], [-2.45, 0.72]], 0.14, 'resistance');
    airway(R, [[JR[0], JR[1]], [-1.45, 1.6], [-1.75, 0.2], [-1.9, -0.9]], 0.15, 'resistance');
    // asinus (P_alv): sol alt dalın ucunda, solunumla şişer
    { const am = std(0xf2c4c8, { opacity: 0.9, emissive: 0.32 }), sp = [[0, 0, 0], [0.33, 0.1, 0.05], [-0.06, -0.34, 0.04], [0.3, -0.3, 0.1], [0.12, 0.27, 0.12], [-0.28, 0.02, 0.1]].map(([x, y, z]) => sphere(0.22, am, x, y, z));
      const a = tag(fuse(sp, am), 'palv'); a.position.set(3.3, -0.58, AZ + 0.05); L.add(a); s.acinus = a; }
    // Laplace çifti (Surfactant): küçük ve büyük alveol, aralarında kanal, surfaktan filmi
    { const lg = new THREE.Group(); lg.position.set(-2.85, 0.3, AZ + 0.08); tag(lg, 'surface');
      const am = std(0xf2c4c8, { opacity: 0.85, emissive: 0.32 }), sf = std(0xf2d16b, { opacity: 0.35, emissive: 0.4 });
      lg.add(sphere(0.5, am, 0.45, -0.05, 0), sphere(0.57, sf, 0.45, -0.05, 0));
      const small = new THREE.Group(); small.position.set(-0.45, 0.05, 0); small.add(sphere(0.28, am), sphere(0.34, sf)); lg.add(small); s.lapSmall = small;
      const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.42, 8), am); duct.rotation.z = Math.PI / 2; duct.position.set(-0.05, 0, 0); lg.add(duct);
      R.add(lg); }
    // diyafram (Inspiration): kubbe biçimli kas bandı
    { const dome = new THREE.CatmullRomCurve3(DOME.map(([x, y]) => V(x, y, 0)), false, 'centripetal').getPoints(60);
      const shp = [...dome.map(p => new THREE.Vector2(p.x, p.y)), ...dome.slice().reverse().map(p => new THREE.Vector2(p.x, p.y - 0.44))];
      const dg = new THREE.Group(); dg.add(tag(slab(shp, 3.0, 0.05, std(0xc8584f, { emissive: 0.3, rough: 0.55 })), 'inspiration')); g.add(dg); s.dia = dg; }
    // karın duvarı (forcierte Exspiration): M. rectus abdominis ve yan karın kasları
    { const ab = new THREE.Group(); tag(ab, 'expiration');
      const mus = std(0xb8504a, { opacity: 0.75, emissive: 0.28 }), mus2 = std(0xa8584a, { opacity: 0.55, emissive: 0.26 }), ln = basic(0xe8d0c0, 0.4);
      ab.add(box(2.6, 2.3, 0.22, mus, 0, -4.05, 1.3));
      ab.add(fuse([...[-3.25, -4.0, -4.75].map(y => box(2.62, 0.06, 0.24, ln, 0, y, 1.31)), box(0.06, 2.3, 0.24, ln, 0, -4.05, 1.32)], ln));
      for (const sd of [-1, 1]) ab.add(slab([[2.0 * sd, -2.75], [4.6 * sd, -2.65], [4.3 * sd, -5.0], [1.5 * sd, -5.1]].map(([x, y]) => new THREE.Vector2(x, y)), 0.2, 0, mus2, 1.0));
      g.add(ab); s.ab = ab; }
    // spirometre (FEV1): ağızlık ve akım ölçer
    { const sp = new THREE.Group(); tag(sp, 'fev1');
      const spm = std(COL.fev1, { opacity: 0.88, emissive: 0.35 }), mp = std(0xd5d9e1, { emissive: 0.25 });
      sp.add(tubeM(cr([[0, 7.2, AZ], [0, 7.65, AZ], [0.35, 8.0, AZ], [0.9, 8.12, AZ], [1.65, 8.12, AZ]]), 0.16, mp, 24, 8));
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.8, 20), spm); cyl.rotation.z = Math.PI / 2; cyl.position.set(2.55, 8.12, AZ); sp.add(cyl);
      sp.add(box(0.95, 0.5, 0.14, std(0x1d2733, { emissive: 0.1 }), 2.55, 8.82, AZ + 0.12));
      sp.add(noRay(tubeM(cr([[2.2, 8.7, AZ + 0.2], [2.45, 8.95, AZ + 0.2], [2.7, 8.72, AZ + 0.2], [2.95, 8.8, AZ + 0.2]]), 0.025, basic(COL.fev1), 12, 4)));
      g.add(sp); }
    // hacim sütunu (RV, ERV, VT, IRV) ve kapasitelerin köşeli ayraçları (FRC, VC, TLC); çizgi o anki hacim
    { const cg = new THREE.Group(); cg.name = 'breath-col'; s.seg = {};
      for (const k of ['rv', 'erv', 'vt', 'irv']) { const m = tag(box(1.2, 1, 1.0, std(COL[k], { opacity: 0.62, emissive: 0.38 })), k); m.position.x = COLX; cg.add(m); s.seg[k] = m; }
      for (const k of ['frc', 'vc', 'tlc']) {
        const b = new THREE.Group(); tag(b, k); const m = std(COL[k], { emissive: 0.45 });
        const bar = box(0.2, 1, 0.3, m), t0 = box(0.5, 0.08, 0.3, m), t1 = box(0.5, 0.08, 0.3, m), hit = hitBox(0.58, 1, 0.5, k, 0, 0, 0);
        b.add(bar, t0, t1, hit); b.position.x = BRX[k]; b.userData.p = { bar, t0, t1, hit }; cg.add(b); s.seg[k] = b;
      }
      s.plate = noRay(box(1.55, 0.07, 1.25, basic(0xffffff, 0.95), COLX, 0, 0)); s.fill = noRay(box(1.1, 1, 0.9, basic(0x7cc6ff, 0.2), COLX, 0, 0));
      cg.add(s.plate, s.fill); g.add(cg); }
    // etiket ve halka yerleri (hacimler lookMech'te)
    addPart(s, 'deadspace', V(-0.3, 5.6, 1.3), V(-1.7, 6.5, 1.3), 'end');
    addPart(s, 'fev1', V(3.45, 8.12, 1.45), V(4.3, 8.12, 1.45), 'start');
    addPart(s, 'resistance', V(1.75, 3.65, 1.15), V(3.1, 6.3, 1.15), 'start');
    addPart(s, 'compliance', V(-2.9, 3.0, 0.86), V(-6.0, 3.4, 0.86), 'end', 1.2);
    addPart(s, 'ppl', V(-4.5, 1.3, 0.64), V(-6.0, 1.55, 0.64), 'end', 0.8);
    addPart(s, 'surface', V(-3.3, 0.35, 1.45), V(-6.0, -0.35, 1.45), 'end');
    addPart(s, 'inspiration', V(-2.3, -1.75, 1.55), V(-6.0, -2.05, 1.55), 'end', 1.1);
    addPart(s, 'expiration', V(-1.0, -4.2, 1.45), V(-6.0, -4.3, 1.45), 'end', 1.1);
    addPart(s, 'palv', V(3.3, -0.58, 1.35), V(5.0, -2.25, 1.35), 'start', 0.9);
    for (const k of ['rv', 'erv', 'vt', 'irv']) addPart(s, k, V(COLX - 0.6, 0, 0.5), V(COLX - 1.05, 0, 0.5), 'end', 0.8);
    for (const k of ['frc', 'vc', 'tlc']) addPart(s, k, V(BRX[k] + 0.1, 0, 0.2), V(10.65, 0, 0.2), 'start', 0.7);
    // hava noktaları: ağızdan bronşlara
    s.air = [polyPts([[0, 7.15, AZ], [0, 3.55, AZ], [0.6, 3.25, AZ], [JL[0], JL[1], AZ]]), polyPts([[0, 7.15, AZ], [0, 3.55, AZ], [-0.5, 3.3, AZ], [JR[0], JR[1], AZ]])];
    s.dots = dotsMesh(24); g.add(s.dots);
    { const c = new THREE.Color(ION.air); for (let i = 0; i < 24; i++) s.dots.setColorAt(i, c); s.dots.count = 24; s.dots.instanceColor.needsUpdate = true; }
    g.visible = false;
    return s;
  }
  // Etkiye göre Mechanik sahnesi: bronş çapı, hacim sütunu, kollaps, Laplace
  function lookMech(P, mk) {
    const s = S.mech;
    for (const m of s.bronchi) { const T = m.userData.tb, f = P.airway; m.geometry = T.geo[f] ||= new THREE.TubeGeometry(T.c, 20, T.r * f, 8, false); }
    const R = volRanges(P);
    for (const k of ['rv', 'erv', 'vt', 'irv']) {
      const [a, b] = R[k], y0 = COL0 + LS * a, y1 = COL0 + LS * b, m = s.seg[k];
      m.scale.y = Math.max(0.02, y1 - y0 - 0.04); m.position.y = (y0 + y1) / 2;
      const p = s.parts[k]; p.at.set(COLX - 0.6, (y0 + y1) / 2, 0.5); p.lp.set(COLX - 1.05, (y0 + y1) / 2, 0.5); p.mark.position.copy(p.at);
    }
    for (const k of ['frc', 'vc', 'tlc']) {
      const [a, b] = R[k], y0 = COL0 + LS * a, y1 = COL0 + LS * b, h = y1 - y0, q = s.seg[k].userData.p;
      q.bar.scale.y = h; q.bar.position.y = (y0 + y1) / 2; q.hit.scale.y = h; q.hit.position.y = (y0 + y1) / 2; q.t0.position.y = y0; q.t1.position.y = y1;
      const p = s.parts[k]; p.at.set(BRX[k] + 0.1, (y0 + y1) / 2, 0.2); p.lp.set(10.65, (y0 + y1) / 2, 0.2); p.mark.position.copy(p.at);
    }
    const r = s.lung.r;
    r.col.scale.setScalar(P.pnx ? 0.52 : 1);
    r.pm.color.setHex(P.pnx ? 0x5a6b85 : 0x9fc4e0); r.pm.emissive.copy(r.pm.color); r.pm.opacity = P.pnx ? 0.5 : 0.26;
    s.lapSmall.scale.setScalar(P.irds ? 0.35 : 1);
    void mk;
  }
  const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color();
  function animMech(P) {
    const s = S.mech, t = n.t, v = volAt(P, t), f = v / NORM.frc, sy = f ** 0.3, sx = f ** 0.12;
    const fF = P.frc / NORM.frc, syF = fF ** 0.3, sxF = fF ** 0.12;
    for (const side of ['l', 'r']) { const L = s.lung[side], still = P.pnx && side === 'r'; L.br.scale.set(still ? sxF : sx, still ? syF : sy, 1); L.pleura.scale.set(sx, sy, 1); }
    const down = (JL[1] - BASE_Y) * (sy - 1);
    s.dia.position.y = -down; s.ab.position.y = -Math.max(0, down) * 0.45;
    s.ribs.scale.x = sx; s.ribs.position.y = 0.35 * (sy - 1);
    s.acinus.scale.setScalar(1 + 1.4 * (sy - 1));
    s.plate.position.y = COL0 + LS * v; s.fill.scale.y = Math.max(0.01, LS * v - 0.02); s.fill.position.y = COL0 + LS * v / 2;
    for (let i = 0; i < 24; i++) {
      const pl = s.air[i % 2], ff = modp((Math.floor(i / 2) / 12) + (v - P.frc) * 0.42, 1);
      along(pl, ff, _v); _m.makeTranslation(_v.x, _v.y, _v.z); s.dots.setMatrixAt(i, _m);
    }
    s.dots.instanceMatrix.needsUpdate = true;
  }
  function mechDims(P, nar) {
    const top = COL0 + LS * P.tlc;
    const out = [{ text: nar ? 'Volumina (l)' : 'Lungenvolumina (l)', p: V(8.9, top + 0.6, 0.5), cls: 'dimlbl' }];
    if (P.pnx) out.push({ text: 'Luft im Pleuraspalt', p: V(-3.2, 4.4, 0.7), cls: 'dimlbl br-num' });
    return out;
  }

  // ---- Gasaustausch ----
  function buildGas() {
    const g = new THREE.Group(); g.name = 'breath-gas';
    const s = { g, parts: {}, box: GAS_BOX, dir: V(0.04, 0.08, 1), dims: gasDims, steps: {} };
    // alveol (Alveolarluft) ve hava yolu (adım: inspire)
    g.add(tag(sphere(2.0, std(0xd2ecff, { opacity: 0.24, emissive: 0.45, side: THREE.DoubleSide }), 0, 2.6, 0), 'pp'));
    s.fluid = noRay(sphere(1, std(0x7fb8e8, { opacity: 0.5, emissive: 0.3 }), 0, 0.95, 0, 1.55, 0.38, 1.35)); s.fluid.visible = false; g.add(s.fluid);
    { const c = cr([[-0.85, 4.4], [-1.5, 5.3], [-2.0, 6.2], [-2.25, 7.1]]); const a = new THREE.Group(); tag(a, 'inspire');
      a.add(tubeM(c, 0.42, std(0xe8b4b8, { opacity: 0.6, emissive: 0.3 }), 24, 10), hitTube(c, 'inspire', 0.5)); g.add(a); }
    // kan-hava bariyeri: alveol epiteli (Typ I), kaynaşmış bazal membran, kapiller endoteli
    { const b = new THREE.Group(); tag(b, 'diffusion');
      s.epi = box(6.6, 0.14, 1.9, std(0xf3a0a8, { emissive: 0.32 }), 0, 0.47, 0); s.bm = box(6.6, 0.1, 1.9, std(0x9fb3cc, { emissive: 0.3 }), 0, 0.35, 0);
      b.add(s.epi, s.bm, box(6.6, 0.14, 1.9, std(0xb38ad9, { emissive: 0.32 }), 0, 0.23, 0), hitBox(6.6, 0.6, 2.0, 'diffusion', 0, 0.35, 0.05)); g.add(b); }
    // akciğer kapilleri (adım: diffuse), ven (co2pick) ve HPV arteriyolü, arter (arterial) ve venöz karışım, glomus
    { const cap = gradTube(-3.4, 3.4, -0.45, 0.55, 0x6a5ad0, 0xd9524a); tag(cap, 'diffuse'); g.add(cap); }
    const venC = cr(VEN), artC = cr(ART);
    { const vg = new THREE.Group(); tag(vg, 'co2pick'); vg.add(tubeM(venC, 0.46, std(0x5a6fd6, { opacity: 0.45, emissive: 0.32 }), 40, 12), hitTube(venC, 'co2pick', 0.55)); g.add(vg); }
    { const p = venC.getPointAt(0.86), tng = venC.getTangentAt(0.86), cuff = new THREE.Group(); tag(cuff, 'hpv');
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.62, 20, 1, true), std(0xc8584f, { opacity: 0.9, emissive: 0.32, side: THREE.DoubleSide }));
      const rings = [-0.18, 0.18].map(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.07, 6, 22), std(0xe07a6a, { emissive: 0.35 })); t.rotation.x = Math.PI / 2; t.position.y = y; return t; });
      cuff.add(m, ...rings); cuff.position.copy(p); cuff.quaternion.setFromUnitVectors(V(0, 1, 0), tng); g.add(cuff); s.cuff = cuff; }
    { const ag = new THREE.Group(); tag(ag, 'arterial'); ag.add(tubeM(artC, 0.46, std(0xd9524a, { opacity: 0.45, emissive: 0.32 }), 40, 12), hitTube(artC, 'arterial', 0.55));
      const mixC = cr([[6.1, -1.2], [5.4, -1.55], [4.72, -2.12]]); s.mix = tubeM(mixC, 0.15, std(0x5a6fd6, { opacity: 0.7, emissive: 0.32 }), 16, 8); s.mix.userData.tb = { c: mixC, geo: { 0.15: s.mix.geometry } }; ag.add(s.mix);
      g.add(ag); s.mixPl = polyPts([[6.1, -1.2, 0.2], [5.4, -1.55, 0.2], [4.72, -2.12, 0.2]]); }
    { const gl = new THREE.Group(); tag(gl, 'control'); const ym = std(0xf2c14e, { emissive: 0.4 });
      const sp = [[0, 0], [0.3, 0.15], [0.25, -0.22], [-0.05, 0.3], [0.05, -0.3], [0.42, 0.0], [-0.22, 0.02]].map(([x, y]) => sphere(0.21, ym, x, y, 0));
      gl.add(fuse(sp, ym), tubeM(cr([[1.3, 0.35, 0], [0.7, 0.2, 0], [0.3, 0.05, 0]]), 0.05, std(0xf2e6a0, { emissive: 0.3 }), 10, 5));   // Sinusnerv
      gl.position.set(5.3, -3.3, 0.2); g.add(gl); }
    // doku kapilleri (Bohr) ve doku hücreleri (adım: tissue)
    { const tc = gradTube(-3.4, 3.4, -4.6, 0.5, 0x6a5ad0, 0xd9524a); tag(tc, 'bohr'); g.add(tc); }
    { const tg = new THREE.Group(); tag(tg, 'tissue'); const cm = std(0xd9a3b0, { opacity: 0.6, emissive: 0.28 }), nm = std(0x6b4c8a, { opacity: 0.8, emissive: 0.2 }), mm = std(0xb5527a, { opacity: 0.9, emissive: 0.3 });
      const cells = [], nuc = [], mito = [];
      for (const x of [-2.25, 0, 2.25]) { cells.push(box(2.0, 1.15, 1.4, cm, x, -5.78, 0)); nuc.push(sphere(0.28, nm, x - 0.45, -5.78, 0.2, 1.2, 0.85, 0.8)); for (const [dx, dy] of [[0.35, 0.22], [0.6, -0.2], [0.15, -0.28]]) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 3, 6), mm); c.position.set(x + dx, -5.78 + dy, 0.45); c.rotation.z = 1.2; mito.push(c); } }
      tg.add(fuse(cells, cm), fuse(nuc, nm), fuse(mito, mm)); g.add(tg); }
    // büyütülmüş eritrosit: oksi-Hb (odc), desoksi-Hb + H⁺ / karbamino (haldane), CA ve Bande 3 (co2)
    { const eg = new THREE.Group(); eg.position.set(0, -2.55, 0);
      eg.add(noRay(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.38, 12, 40), std(0xd9524a, { opacity: 0.3, emissive: 0.3 }))));
      eg.add(noRay(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 32).rotateX(Math.PI / 2), std(0xd9524a, { opacity: 0.16, emissive: 0.3 }))));
      const hb = (x, y, col) => { const m = std(col, { emissive: 0.38 }); return fuse([[-0.15, 0.15], [0.15, 0.15], [-0.15, -0.15], [0.15, -0.15]].map(([dx, dy]) => sphere(0.19, m, x + dx, y + dy, 0.3)), m); };
      const oxy = new THREE.Group(); tag(oxy, 'odc'); s.oxyHb = hb(-0.55, 0.48, 0xe0403a); oxy.add(s.oxyHb);
      const o2m = std(ION.O2, { emissive: 0.5 }); oxy.add(fuse([[-0.38, 0.32], [0.38, 0.32], [-0.38, -0.32], [0.38, -0.32]].map(([dx, dy]) => sphere(0.075, o2m, -0.55 + dx, 0.48 + dy, 0.38)), o2m));
      const de = new THREE.Group(); tag(de, 'haldane'); de.add(hb(-0.45, -0.55, 0x7a4fb0));
      const hm = std(ION.H, { emissive: 0.5 }), cm2 = std(ION.CO2, { emissive: 0.5 }); de.add(sphere(0.09, hm, -0.05, -0.38, 0.4), sphere(0.09, hm, -0.08, -0.72, 0.4), sphere(0.09, cm2, -0.82, -0.8, 0.4));
      const ca = new THREE.Group(); tag(ca, 'co2'); ca.add(sphere(0.25, std(0xe9e0c0, { emissive: 0.32 }), 0.48, 0, 0.3, 1.2, 0.85, 1));
      const ae = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.42, 4, 10), std(0x8fd0c8, { emissive: 0.35 })); ae.position.set(1.15, 0, 0.42); ca.add(ae);
      eg.add(oxy, de, ca); g.add(eg); s.ery = eg; }
    // V̇A/Q̇ şeması: şant (V̇A/Q̇ = 0), normal, ölü boşluk (∞)
    { const vq = new THREE.Group(); tag(vq, 'vq'); s.vqUnits = [];
      const alv = std(0xbfe3ff, { opacity: 0.5, emissive: 0.32 }), filled = std(0xb48a9a, { opacity: 0.9, emissive: 0.3 }), aw = std(0xe8b4b8, { emissive: 0.3 }), red = std(0xd9524a, { emissive: 0.32 }), pale = std(0x8a6a6a, { opacity: 0.7, emissive: 0.2 }), plug = std(0x3a2a30, { emissive: 0.1 });
      VQX.forEach((x, i) => {
        const u = new THREE.Group(); u.position.set(x, VQY, 0);
        u.add(sphere(0.42, i === 0 ? filled : alv, 0, 0, 0), tubeM(cr([[0, 0.4], [0, 1.1]]), 0.1, aw, 4, 6), tubeM(cr([[-0.6, -0.62], [0.6, -0.62]]), 0.13, i === 2 ? pale : red, 4, 8));
        if (i === 0) u.add(sphere(0.14, plug, 0, 0.72, 0.02));
        if (i === 2) u.add(sphere(0.15, std(0x5a1a1a, { emissive: 0.15 }), -0.32, -0.62, 0.02));
        vq.add(u); s.vqUnits.push(u);
      });
      g.add(vq); }
    // etiket ve halka yerleri
    addPart(s, 'pp', V(-1.0, 3.2, 1.62), V(-3.6, 3.5, 1.62), 'end', 1.2);
    addPart(s, 'diffusion', V(-2.6, 0.35, 1.0), V(-5.4, 0.95, 1.0), 'end');
    addPart(s, 'hpv', V(-4.15, -0.72, 0.7), V(-5.6, -0.55, 0.7), 'end', 0.9);
    addPart(s, 'odc', V(-0.55, -2.07, 0.6), V(-2.65, -1.75, 0.6), 'end', 0.8);
    addPart(s, 'haldane', V(-0.45, -3.1, 0.6), V(-2.65, -3.4, 0.6), 'end', 0.8);
    addPart(s, 'co2', V(1.25, -2.55, 0.6), V(2.5, -2.15, 0.6), 'start', 0.8);
    addPart(s, 'bohr', V(2.4, -4.6, 0.55), V(4.2, -5.7, 0.55), 'start', 0.9);
    addPart(s, 'control', V(5.45, -3.3, 0.5), V(6.5, -3.85, 0.5), 'start', 0.8);
    addPart(s, 'vq', V(VQX[1], VQY, 0.5), V(VQX[1], VQY + 1.6, 0.5), '', 0.9);
    // akan eritrositler (renk doygunluğa göre) ve izlenen eritrositin halkası
    s.paths = { lung: new THREE.LineCurve3(V(-3.4, -0.45, 0.05), V(3.4, -0.45, 0.05)), art: artC, tis: new THREE.LineCurve3(V(3.4, -4.6, 0.05), V(-3.4, -4.6, 0.05)), ven: venC };
    s.rbc = noRay(new THREE.InstancedMesh(GEO.rbc, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, emissive: 0x401010 }), 24)); s.rbc.frustumCulled = false; s.rbc.count = 0; s.rbc.setColorAt(0, new THREE.Color(1, 1, 1)); g.add(s.rbc);
    s.track = noRay(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 24), basic(0xffffff, 0.95))); g.add(s.track);
    s.dots = dotsMesh(90); g.add(s.dots);
    s.flows = gasFlows();
    g.visible = false;
    return s;
  }
  // O₂ / CO₂ hareketleri: { steps, ion, pl, n, speed }
  function gasFlows() {
    const L = [], mv = (steps, ion, list, k = 2, speed = 0.5) => { for (const pts of list) L.push({ steps, ion, pl: polyPts(pts), n: k, speed }); };
    mv(['inspire'], 'O2', [[[-2.25, 7.1, 0.1], [-2.0, 6.2, 0.1], [-1.5, 5.3, 0.1], [-0.85, 4.4, 0.1], [-0.3, 3.4, 0.3]]], 5, 0.55);
    mv(['mix'], 'O2', [circle(-0.6, 2.9, 0.55), circle(0.6, 2.3, 0.5), circle(0.2, 3.5, 0.4)], 3, 0.35);
    mv(['diffuse'], 'O2', [-1.9, -0.7, 0.5, 1.7].map(x => [[x, 1.6, 0.6], [x, 0.35, 0.6], [x, -0.3, 0.6]]), 2, 0.5);
    mv(['diffuse', 'exhale'], 'CO2', [-1.3, -0.1, 1.1, 2.3].map(x => [[x, -0.35, 0.65], [x, 0.35, 0.65], [x, 1.5, 0.65]]), 2, 0.5);
    mv(['exhale'], 'CO2', [[[0.4, 2.6, 0.3], [-0.85, 4.4, 0.15], [-1.5, 5.3, 0.15], [-2.0, 6.2, 0.15], [-2.25, 7.1, 0.15]]], 5, 0.55);
    mv(['bind'], 'O2', [[[-1.45, -1.75, 0.5], [-0.95, -1.95, 0.5], [-0.6, -2.05, 0.5]], [[-1.4, -2.3, 0.5], [-0.95, -2.15, 0.5], [-0.6, -2.1, 0.5]]], 2, 0.45);
    mv(['bind', 'exhale'], 'H', [[[-0.15, -2.95, 0.5], [0.15, -2.75, 0.5], [0.4, -2.55, 0.5]]], 2, 0.4);
    mv(['exhale', 'co2pick'], 'HCO3', [[[1.9, -2.55, 0.5], [1.25, -2.55, 0.5], [0.6, -2.55, 0.5]]], 2, 0.4);
    mv(['exhale', 'co2pick'], 'Cl', [[[1.25, -2.4, 0.55], [1.6, -2.3, 0.55], [2.0, -2.2, 0.55]]], 2, 0.4);
    mv(['exhale'], 'CO2', [[[0.5, -2.45, 0.5], [0.55, -1.8, 0.5], [0.6, -1.0, 0.5], [0.6, -0.5, 0.5]]], 2, 0.45);
    mv(['tissue'], 'O2', [-2.25, 0, 2.25].map(x => [[x + 0.3, -4.6, 0.6], [x + 0.3, -5.2, 0.8], [x + 0.4, -5.6, 0.8]]), 2, 0.45);
    mv(['co2pick'], 'CO2', [-2.25, 0, 2.25].map(x => [[x - 0.2, -5.6, 0.8], [x - 0.2, -5.15, 0.8], [x - 0.2, -4.6, 0.6]]), 2, 0.45);
    mv(['arterial'], 'ven', [[[6.1, -1.2, 0.2], [5.4, -1.55, 0.2], [4.72, -2.12, 0.2]]], 3, 0.5);
    return L;
  }
  function lookGas(P, mk) {
    const s = S.gas, ed = !!P.edema;
    s.bm.scale.y = ed ? 4 : 1; s.bm.position.y = ed ? 0.5 : 0.35; s.epi.position.y = ed ? 0.77 : 0.47; s.fluid.visible = ed;
    s.cuff.scale.set(P.hpvC ? 0.72 : 1, 1, P.hpvC ? 0.72 : 1);
    { const r = P.shunt ? 0.32 : 0.15, T = s.mix.userData.tb; s.mix.geometry = T.geo[r] ||= new THREE.TubeGeometry(T.c, 16, r, 8, false); }
    s.oxyHb.material.color.setHex(P.hbCol || 0xe0403a); s.oxyHb.material.emissive.setHex(P.hbCol || 0xe0403a);
    const hi = P.vqHi === 'shunt' ? 0 : P.vqHi === 'dead' ? 2 : -1;
    s.vqUnits.forEach((u, i) => u.scale.setScalar(i === hi ? 1.18 : 1));
    const vp = s.parts.vq; vp.at.set(VQX[hi < 0 ? 1 : hi], VQY - 0.1, 0.5); vp.mark.position.copy(vp.at);
    s.nRbc = Math.max(8, Math.round(22 * P.hb / NORM.hb));
    void mk;
  }
  function planGasDots(P) {
    const s = S.gas, list = [];
    for (const f of s.flows) if (!n.step || f.steps.includes(n.step)) for (let i = 0; i < f.n; i++) list.push({ pl: f.pl, off: i / f.n + (Math.abs(f.pl.pts[0].x * 7.3) % 1) * 0.4, speed: f.speed / f.pl.len, col: ION[f.ion] });
    list.length = Math.min(list.length, 90);
    list.forEach((d, i) => s.dots.setColorAt(i, _c.setHex(d.col))); s.dots.count = list.length; if (s.dots.instanceColor) s.dots.instanceColor.needsUpdate = true;
    s.plan = list;
    void P;
  }
  function animGas(P) {
    const s = S.gas, t = n.t;
    (s.plan || []).forEach((d, i) => { along(d.pl, modp(t * d.speed + d.off, 1), _v); _m.makeTranslation(_v.x, _v.y, _v.z); s.dots.setMatrixAt(i, _m); });
    s.dots.instanceMatrix.needsUpdate = true;
    const { L } = gasLoop(P), N = s.nRbc || 22;
    for (let i = 0; i < N; i++) {
      const a = gasAt(P, t - i * L / N), c = s.paths[a.seg];
      c.getPointAt(clamp01(a.f), _v); _v.z += 0.05;
      _s.set(1, 0.72, 0.5); _m.compose(_v, _q, _s); s.rbc.setMatrixAt(i, _m);
      s.rbc.setColorAt(i, _c.lerpColors(RBC_DEOXY, RBC_OXY, clamp01((sat(P, a.po2) - 55) / 42)));
      if (i === 0) s.track.position.copy(_v);
    }
    s.rbc.count = N; s.rbc.instanceMatrix.needsUpdate = true; if (s.rbc.instanceColor) s.rbc.instanceColor.needsUpdate = true;
  }
  function gasDims(P, nar) {
    const num = (text, p, align = '') => ({ text, p, cls: 'dimlbl br-num', align });
    const o = [
      num(`P<sub>I</sub>O₂ ${fmt(P.pio2)}`, V(-2.3, 7.65, 0.3)),
      num(nar ? `${fmt(P.pao2A)} / ${fmt(P.paco2A)}` : `P<sub>A</sub>O₂ ${fmt(P.pao2A)} · P<sub>A</sub>CO₂ ${fmt(P.paco2A)} mmHg`, V(0.35, 2.55, 1.0)),
      num(nar ? `v̄ ${fmt(P.pvo2)} / ${fmt(P.pvco2)}` : `v̄: PO₂ ${fmt(P.pvo2)} · PCO₂ ${fmt(P.pvco2)}`, V(-5.25, -2.7, 0.3), 'end'),
      num(nar ? `a ${fmt(P.pao2)} / ${fmt(P.paco2)}` : `a: PO₂ ${fmt(P.pao2)} · PCO₂ ${fmt(P.paco2)}`, V(5.3, -0.55, 0.3), 'start'),
      { text: 'Gewebe', p: V(0, -6.65, 0.3), cls: 'dimlbl' },
    ];
    if (!nar) o.push({ text: 'Erythrozyt (vergrößert)', p: V(0, -3.78, 0.6), cls: 'dimlbl' });
    VQX.forEach((x, i) => o.push({ text: ['0', '0,8', '∞'][i], p: V(x, VQY - 1.0, 0.3), cls: 'dimlbl br-num' }));
    return o;
  }

  // ---- görünüme göre sahne ----
  function syncScene() {
    if (!scene) return;
    const k = sceneKind(), P = curP(), mk = marks();
    for (const [kk, s] of Object.entries(S)) s.g.visible = kk === k;
    const s = S[k];
    for (const [key, a] of Object.entries(s.parts)) { const d = mk[key] || 0; a.mark.visible = !!d; if (d) a.mark.material = ringMat[d]; }
    if (k === 'mech') lookMech(P, mk); else { lookGas(P, mk); planGasDots(P); }
    animate();
  }
  function animate() { if (!scene) return; const P = curP(); if (sceneKind() === 'mech') animMech(P); else animGas(P); }

  // ---- etiketler ----
  function labText(k, nar) {
    const L = LAB[k], base = L ? (nar && L[1] ? L[1] : L[0]) : esc(partOf(k)?.name_de || k);
    return base.replace('@', `<span class="br-lv" data-lv="${k}">${k === 'ppl' ? '−5' : '0'}</span>`);
  }
  function setLabels() {
    const k = sceneKind(), s = S[k]; if (!scene || !D || !s) { labels.set([]); return; }
    const W = p => s.g.localToWorld(p.clone()), mk = marks(), nar = narrow(), list = [];
    const mark = d => (d < 0 ? ' <b class="ch-x">✕</b>' : d > 0 ? ' <b class="ch-up">↑</b>' : '');
    const stepKeys = n.view === 'gas' && n.step ? STEP[n.step] || [] : [];
    for (const [key, a] of Object.entries(s.parts)) {
      if (!partOf(key)) continue;
      const on = n.part === key || stepKeys.includes(key);
      list.push({ text: `<span data-mk="${key}">${labText(key, nar)}${mark(mk[key] || 0)}</span>`, p: W(a.lp), at: W(a.at), align: a.align || '',
        cls: 'mk xpick' + (on ? ' on' : mk[key] ? ' br-tg' : '') });
    }
    for (const d of s.dims(curP(), nar)) list.push({ ...d, p: W(d.p) });
    labels.set(list);
    n.lv = {};
  }
  // canlı etiketler (P_pl, P_alv) ve paneldeki canlı satır, eğrilerin imleçleri
  function liveLabels(P) {
    if (sceneKind() !== 'mech') return;
    const set = (k, v) => { if (n.lv[k] === v) return; n.lv[k] = v; const e = document.querySelector(`#labels [data-lv="${k}"]`); if (e) e.textContent = v; };
    set('ppl', fmt(pplAt(P, n.t))); set('palv', sgn(palvAt(P, n.t)));
  }
  function updateLive() {
    const P = curP(), k = sceneKind();
    liveLabels(P);
    const live = document.getElementById('br-live'); if (!live) return;
    const key = k + (n.t * 30 | 0); if (key === n.liveKey) return; n.liveKey = key;
    const q = id => document.getElementById(id), at = (id, x, y) => { const e = q(id); if (e) { e.setAttribute('cx', f1(x)); e.setAttribute('cy', f1(y)); e.style.display = ''; } };
    const line = (id, x) => { const e = q(id); if (e) { e.setAttribute('x1', f1(x)); e.setAttribute('x2', f1(x)); e.style.display = ''; } };
    const off = (...ids) => ids.forEach(id => { const e = q(id); if (e) e.style.display = 'none'; });
    if (k === 'mech') {
      const t = modp(n.t, LOOPM), v = volAt(P, t), ph = phaseAt(t), ppl = pplAt(P, t), palv = palvAt(P, t);
      live.innerHTML = `${PHASE_DE[ph.kind]} · V ${fmt(v, 2)} l · P<sub>pl</sub> ${fmt(ppl)} · P<sub>alv</sub> ${sgn(palv)} cmH₂O`;
      const M = maps.spiro; if (M) { line('br-scur', M.px(t)); at('br-sdot', M.px(t), M.py(v)); }
      const R = maps.press; if (R) { if (ph.kind === 'tid') { line('br-pcur', R.px(ph.u)); } else off('br-pcur'); }
      const Q = maps.pv; if (Q) at('br-pvdot', Q.px(pLung(P, v)), Q.py(v));
    } else {
      const a = gasAt(P, n.t), so2 = sat(P, a.po2);
      live.innerHTML = `${SEG_DE[a.seg]}${a.seg === 'lung' ? ` · ${fmt(a.s, 2)} s` : ''} · PO₂ ${Math.round(a.po2)} mmHg · SO₂ ${Math.round(so2)} %`;
      const C = maps.cap; if (C) { if (a.seg === 'lung') { line('br-ccur', C.px(a.s)); at('br-cdo', C.px(a.s), C.py(a.po2)); at('br-cdc', C.px(a.s), C.py(capCO2(P, a.s))); } else off('br-ccur', 'br-cdo', 'br-cdc'); }
      const O = maps.odc; if (O) at('br-odot', O.px(a.po2), O.content ? O.pyC(content(P, a.po2)) : O.py(so2));
    }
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
    const b = new THREE.Box3(), pad = narrow() ? 2.6 : 2.3;
    for (const c of corners(s.box)) b.expandByPoint(s.g.localToWorld(c));
    // etiket sütunu da kadraja girsin
    for (const a of Object.values(s.parts)) { const p = s.g.localToWorld(a.lp.clone()); b.expandByPoint(p); if (a.align === 'start') p.x += pad; else if (a.align === 'end') p.x -= pad; b.expandByPoint(p); }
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
    return true;                                              // nefes ve kan sürekli akar
  }

  // ======================================================================================================
  // --- eğriler ---
  const names = k => esc(partOf(k)?.name_de || k);
  // spirogram: hacim-zaman (32 s) ve sağda köşeli ayraçlar (tıklanır)
  function spiroSVG(P, o = {}) {
    const x0 = 24, xw = 186, y0 = 10, yh = 100, VM = Math.max(7, Math.ceil(P.tlc + 0.6)), H = y0 + yh + 15;
    const px = t => x0 + xw * t / LOOPM, py = v => y0 + yh * (1 - v / VM);
    maps.spiro = { px, py };
    let s = '';
    for (const v of [0, 2, 4, 6]) s += hl(x0, x0 + xw, py(v)) + txt(x0 - 3, py(v) + 3, v, 'br-ax', 'end');
    s += txt(2, 8, 'l') + [0, 10, 20, 30].map(t => txt(px(t), y0 + yh + 11, t === 30 ? '30 s' : t, 'br-ax', 'middle')).join('');
    const R = volRanges(P), sel = o.sel;
    if (R[sel]) s += `<rect class="br-band" x="${x0}" y="${f1(py(R[sel][1]))}" width="${xw}" height="${f1(py(R[sel][0]) - py(R[sel][1]))}" style="fill:${hex(COL[sel])}"></rect>`;
    for (const v of [P.rv, P.frc, P.tlc]) s += hl(x0, x0 + xw, py(v), 'br-lvl');
    if (o.cmp) s += poly('br-v br-norm', sample(0, LOOPM, 320, t => [px(t), py(volAt(NP, t))]));
    s += poly('br-v', sample(0, LOOPM, 320, t => [px(t), py(volAt(P, t))]));
    const br = (k, x, lo, hi, label, rot) => {
      const a = py(hi) + 0.8, b = py(lo) - 0.8, c = hex(COL[k]), d = o.tg?.[k];
      const cls = 'br-br' + (sel === k ? ' on' : '') + (d ? (d < 0 ? ' tx' : ' tu') : '');
      const lab = rot ? `<text x="${f1(x + 8)}" y="${f1((a + b) / 2)}" text-anchor="middle" transform="rotate(-90 ${f1(x + 8)} ${f1((a + b) / 2)})" style="fill:${c}">${label}</text>`
        : `<text x="${f1(x + 4)}" y="${f1((a + b) / 2 + 3)}" style="fill:${c}">${label}</text>`;
      return `<g class="${cls}" data-brp="${k}"><rect x="${f1(x - 3)}" y="${f1(a)}" width="${rot ? 15 : 24}" height="${f1(Math.max(5, b - a))}" style="fill:transparent"></rect>`
        + `<line x1="${f1(x)}" x2="${f1(x)}" y1="${f1(a)}" y2="${f1(b)}" style="stroke:${c}"></line><line x1="${f1(x - 2.5)}" x2="${f1(x + 2.5)}" y1="${f1(a)}" y2="${f1(a)}" style="stroke:${c}"></line>`
        + `<line x1="${f1(x - 2.5)}" x2="${f1(x + 2.5)}" y1="${f1(b)}" y2="${f1(b)}" style="stroke:${c}"></line>${lab}<title>${names(k)}</title></g>`;
    };
    s += br('rv', 216, ...R.rv, 'RV') + br('erv', 216, ...R.erv, 'ERV') + br('vt', 216, ...R.vt, ts('V', 'T')) + br('irv', 216, ...R.irv, 'IRV');
    s += br('frc', 244, ...R.frc, 'FRC', 1) + br('vc', 262, ...R.vc, 'VC', 1) + br('tlc', 280, ...R.tlc, 'TLC', 1);
    s += `<line id="br-scur" class="br-cur" x1="0" x2="0" y1="${y0 - 2}" y2="${y0 + yh}"></line><circle id="br-sdot" class="br-dot" r="2.6"></circle>`;
    return `<svg id="br-spiro" class="br-plot br-scrub" data-scrub="m" viewBox="0 0 300 ${H}" aria-label="Spirogramm">${s}</svg>`;
  }
  // sakin soluğun basınçları (0-5 s): hacim, P_alv, P_pl (kesik ince: yalnız elastik, direnç olmadan)
  function pressSVG(P, o = {}) {
    const x0 = 42, xw = 224, px = u => x0 + xw * u / 5;
    maps.press = { px };
    const row = Q => { const a = []; for (let i = 0; i <= 160; i++) { const u = i * 5 / 160, v = volAt(Q, u); a.push({ u, v: v - Q.frc, palv: palvAt(Q, u), ppl: pplAt(Q, u), st: Q.pnx ? 0 : -pLung(Q, v) }); } return a; };
    const A = row(P), N = o.cmp ? row(NP) : [], all = [...A, ...N];
    const vmax = Math.max(...all.map(r => r.v), 0.1) * 1.1, amp = Math.max(1.2, ...all.map(r => Math.abs(r.palv)) ) * 1.1;
    const lo = Math.floor(Math.min(...all.map(r => Math.min(r.ppl, r.st))) - 0.5), hi = Math.ceil(Math.max(...all.map(r => Math.max(r.ppl, r.st))) + 0.5);
    const B = { v: [15, 27], a: [50, 28], p: [88, 38] };
    const pyV = v => B.v[0] + B.v[1] * (1 - v / vmax), pyA = p => B.a[0] + B.a[1] * (1 - (p + amp) / (2 * amp)), pyP = p => B.p[0] + B.p[1] * (1 - (p - lo) / (hi - lo));
    let s = `<rect class="br-ins" x="${x0}" y="2" width="${f1(px(TI) - x0)}" height="${B.p[0] + B.p[1] - 2}"></rect>`;
    s += txt(px(1), 10, 'Inspiration', 'br-ax br-ph', 'middle') + txt(px(3.5), 10, 'Exspiration', 'br-ax br-ph', 'middle');
    s += txt(2, B.v[0] + 10, 'V (l)') + txt(x0 - 3, pyV(0) + 3, '0', 'br-ax', 'end') + txt(x0 - 3, pyV(P.vt) + 3, fmt(P.vt), 'br-ax', 'end') + hl(x0, x0 + xw, pyV(0));
    s += txt(2, B.a[0] + 10, ts('P', 'alv')) + hl(x0, x0 + xw, pyA(0), 'br-zero') + txt(x0 - 3, pyA(1) + 3, '+1', 'br-ax', 'end') + txt(x0 - 3, pyA(-1) + 3, '−1', 'br-ax', 'end') + hl(x0, x0 + xw, pyA(1)) + hl(x0, x0 + xw, pyA(-1));
    s += txt(2, B.p[0] + 10, ts('P', 'pl'));
    for (const p of [...(P.pnx ? [0] : []), -5, -8].filter(p => p >= lo && p <= hi)) s += hl(x0, x0 + xw, pyP(p)) + txt(x0 - 3, pyP(p) + 3, fmt(p), 'br-ax', 'end');
    if (o.cmp) s += poly('br-v br-norm', N.map(r => [px(r.u), pyV(r.v)])) + poly('br-palv br-norm', N.map(r => [px(r.u), pyA(r.palv)])) + poly('br-ppl br-norm', N.map(r => [px(r.u), pyP(r.ppl)]));
    s += poly('br-st', A.map(r => [px(r.u), pyP(r.st)]));
    s += poly('br-v', A.map(r => [px(r.u), pyV(r.v)])) + poly('br-palv', A.map(r => [px(r.u), pyA(r.palv)])) + poly('br-ppl', A.map(r => [px(r.u), pyP(r.ppl)]));
    const H = B.p[0] + B.p[1] + 14;
    s += [0, 1, 2, 3, 4, 5].map(u => txt(px(u), H - 3, u === 5 ? '5 s' : u, 'br-ax', 'middle')).join('');
    s += `<line id="br-pcur" class="br-cur" x1="0" x2="0" y1="2" y2="${B.p[0] + B.p[1]}"></line>`;
    return `<svg id="br-press" class="br-plot" viewBox="0 0 300 ${H}" aria-label="Druckverlauf eines ruhigen Atemzugs">${s}</svg>`;
  }
  // Ruhedehnungskurve: hacim (l) ve basınç (cmH₂O): akciğer, toraks, toplam; FRC = Ruhelage
  function pvSVG(P, o = {}) {
    const x0 = 28, xw = 248, y0 = 8, yh = 106, PMIN = -30, PMAX = 45, VM = 8, H = y0 + yh + 16;
    const px = p => x0 + xw * (p - PMIN) / (PMAX - PMIN), py = v => y0 + yh * (1 - v / VM);
    maps.pv = { px, py };
    const curve = (Q, fn) => sample(Q.rv, Q.tlc, 80, v => { const x = px(fn(v)), y = py(v); return inBox(x, y, x0, x0 + xw, y0, y0 + yh) ? [x, y] : null; });
    let s = '';
    for (const v of [0, 2, 4, 6, 8]) s += hl(x0, x0 + xw, py(v)) + txt(x0 - 3, py(v) + 3, v, 'br-ax', 'end');
    for (const p of [-20, 0, 20, 40]) s += vl(px(p), y0, y0 + yh, p === 0 ? 'br-zero' : 'br-grid') + txt(px(p), y0 + yh + 11, p === 40 ? '40 cmH₂O' : p, 'br-ax', 'middle');
    s += txt(2, 8, 'l');
    s += `<rect class="br-ins" x="${x0}" y="${f1(py(P.frc + P.vt))}" width="${xw}" height="${f1(py(P.frc) - py(P.frc + P.vt))}"></rect>`;
    if (o.cmp) s += poly('br-lung br-norm', curve(NP, v => pLung(NP, v))) + poly('br-rs br-norm', curve(NP, v => pLung(NP, v) + pCw(v)));
    if (o.salt) s += poly('br-lung br-salt', curve(P, v => pLung(P, v) * 0.35));
    s += poly('br-cw', curve(P, v => pCw(v))) + poly('br-rs', curve(P, v => pLung(P, v) + pCw(v))) + poly('br-lung', curve(P, v => pLung(P, v)));
    s += hl(x0, px(0), py(P.frc), 'br-lvl') + `<circle class="br-pt" cx="${f1(px(0))}" cy="${f1(py(P.frc))}" r="3"></circle>` + txt(px(0) + 5, py(P.frc) + 11, `FRC ${fmt(P.frc)} l = Ruhelage`, 'br-ax br-k');
    s += txt(px(pLung(P, P.tlc) > 40 ? 36 : pLung(P, P.tlc)) - 2, py(P.tlc) - 3, 'Lunge', 'br-ax t-lung', 'end') + txt(px(pCw(P.tlc * 0.92)) + 3, py(P.tlc * 0.92) + 9, 'Thorax', 'br-ax t-cw') ;
    { const v = P.rv + 0.15 * (P.frc - P.rv), x = px(Math.max(PMIN, pLung(P, v) + pCw(v))), y = py(v); s += x - 40 < x0 ? txt(x + 4, y + 12, 'gesamt', 'br-ax t-rs') : txt(x - 4, y - 3, 'gesamt', 'br-ax t-rs', 'end'); }
    s += `<circle id="br-pvdot" class="br-dot" r="2.8"></circle>`;
    return `<svg id="br-pv" class="br-plot" viewBox="0 0 300 ${H}" aria-label="Ruhedehnungskurve">${s}</svg>`;
  }
  // zorlu ekspirasyon: atılan hacim (l) ve zaman (0-6 s); FEV1 1. saniyede
  function feSVG(P, o = {}) {
    const x0 = 26, xw = 240, y0 = 12, yh = 96, VM = Math.max(5, Math.ceil(Math.max(P.fvc, o.cmp ? NP.fvc : 0) + 0.4)), H = y0 + yh + 15;
    const px = t => x0 + xw * t / 6, py = v => y0 + yh * (1 - v / VM);
    let s = '';
    for (let v = 0; v <= VM; v += 1) s += hl(x0, x0 + xw, py(v)) + txt(x0 - 3, py(v) + 3, v, 'br-ax', 'end');
    s += txt(2, 9, 'l') + [0, 1, 2, 3, 4, 5, 6].map(t => txt(px(t), y0 + yh + 11, t === 6 ? '6 s' : t, 'br-ax', 'middle')).join('');
    if (o.cmp) s += poly('br-fe br-norm', sample(0, 6, 120, t => [px(t), py(feAt(NP, t))]));
    s += poly('br-fe', sample(0, 6, 120, t => [px(t), py(feAt(P, t))]));
    s += vl(px(1), y0, y0 + yh, 'br-lvl') + hl(x0, px(1), py(P.fev1), 'br-lvl') + `<circle class="br-pt" cx="${f1(px(1))}" cy="${f1(py(P.fev1))}" r="3"></circle>`;
    s += txt(px(1) + 5, py(P.fev1) + 12, `${ts('FEV', '1', ` ${fmt(P.fev1)} l`)}`, 'br-ax br-k') + txt(px(6) - 2, py(P.fvc) - 4, `FVC ${fmt(P.fvc)} l`, 'br-ax br-k', 'end');
    s += txt(x0 + xw, y0 - 2, `${ts('FEV', '1', `/FVC ${Math.round(P.tiff)} %`)}${o.cmp ? ` (normal ${NP.tiff} %)` : ''}`, 'br-ax br-k', 'end');
    return `<svg id="br-fe" class="br-plot" viewBox="0 0 300 ${H}" aria-label="Forcierte Exspiration">${s}</svg>`;
  }
  // akım-hacim halkası: x mutlak hacim (l; TLC solda), y akım (l/s; ekspiryum yukarı)
  function fvSVG(P, o = {}) {
    const x0 = 28, xw = 248, y0 = 8, yh = 106, VMX = 8, FMAX = 11, FMIN = -8, H = y0 + yh + 16;
    const px = v => x0 + xw * (VMX - v) / VMX, py = f => y0 + yh * (FMAX - f) / (FMAX - FMIN);
    const loop = Q => [...sample(Q.tlc, Q.rv, 70, v => [px(v), py(fvExp(Q, v))]), ...sample(Q.rv, Q.tlc, 50, v => [px(v), py(fvIns(Q, v))])];
    let s = '';
    for (const f of [-5, 0, 5, 10]) s += hl(x0, x0 + xw, py(f), f === 0 ? 'br-zero' : 'br-grid') + txt(x0 - 3, py(f) + 3, f, 'br-ax', 'end');
    for (const v of [8, 6, 4, 2, 0]) s += txt(px(v), y0 + yh + 11, v === 0 ? '0 l' : v, 'br-ax', 'middle');
    s += txt(2, 8, 'l/s') + txt(x0 + xw - 2, py(9.8), 'Exspiration', 'br-ax br-ph', 'end') + txt(x0 + xw - 2, py(-6.8), 'Inspiration', 'br-ax br-ph', 'end');
    if (o.cmp) s += poly('br-fe br-norm', loop(NP));
    s += poly('br-fe', loop(P));
    const pk = P.tlc - 0.08 * (P.tlc - P.rv);
    s += `<circle class="br-pt" cx="${f1(px(pk))}" cy="${f1(py(P.pef))}" r="2.6"></circle>` + txt(px(pk) + 5, py(P.pef) - 2, `PEF ${fmt(P.pef)}`, 'br-ax br-k');
    s += txt(px(P.tlc), py(0) + 10, 'TLC', 'br-ax br-k', 'middle') + txt(px(P.rv), py(0) - 4, 'RV', 'br-ax br-k', 'middle');
    return `<svg id="br-fv" class="br-plot" viewBox="0 0 300 ${H}" aria-label="Fluss-Volumen-Kurve">${s}</svg>`;
  }
  // kapiller boyunca PO₂ ve PCO₂ (kontakt süresi); sağda karışık arteriyel PaO₂
  function capSVG(P, o = {}) {
    const x0 = 30, xw = 214, y0 = 10, yh = 98, YM = Math.max(130, P.pao2A + 15), H = y0 + yh + 15, TM = 0.75;
    const px = t => x0 + xw * t / TM, py = p => y0 + yh * (1 - p / YM);
    maps.cap = { px, py };
    let s = `<rect class="br-eq" x="${f1(px(0.25))}" y="${y0}" width="${f1(px(0.3) - px(0.25))}" height="${yh}"></rect>` + txt(px(0.275), y0 - 2, 'Ausgleich', 'br-ax br-ph', 'middle');
    for (const p of [0, 40, 80, 120]) s += hl(x0, x0 + xw, py(p)) + txt(x0 - 3, py(p) + 3, p, 'br-ax', 'end');
    s += txt(2, 8, 'mmHg') + [0, 0.25, 0.5, 0.75].map(t => txt(px(t), y0 + yh + 11, { 0: '0', 0.25: '0,25', 0.5: '0,5', 0.75: '0,75 s' }[t], 'br-ax', 'middle')).join('');
    s += hl(x0, x0 + xw, py(P.pao2A), 'br-alv') + txt(x0 + xw - 2, py(P.pao2A) - 3, ts('P', 'A', `O₂ ${fmt(P.pao2A)}`), 'br-ax t-o2', 'end');
    if (o.cmp) s += poly('br-o2 br-norm', sample(0, NP.contact, 60, t => [px(t), py(capO2(NP, t))])) + poly('br-co2 br-norm', sample(0, NP.contact, 60, t => [px(t), py(capCO2(NP, t))]));
    s += poly('br-o2', sample(0, P.contact, 60, t => [px(t), py(capO2(P, t))])) + poly('br-co2', sample(0, P.contact, 60, t => [px(t), py(capCO2(P, t))]));
    if (P.contact < TM) s += vl(px(P.contact), y0, y0 + yh, 'br-lvl') + txt(px(P.contact) + 3, py(20), 'Kontaktzeit (Arbeit)', 'br-ax br-k');
    const ya = py(P.pao2);
    s += `<path class="br-tri" d="M${f1(x0 + xw + 2)},${f1(ya)} l7,-4 l0,8 z"></path>` + txt(x0 + xw + 11, ya + 3, ts('P', 'a', `O₂ ${fmt(P.pao2)}`), 'br-ax t-o2');
    s += txt(x0 + 4, py(capO2(P, 0)) + 11, ts('P', 'v̄', `O₂ ${fmt(P.pvo2)}`), 'br-ax t-o2') + txt(x0 + 14, py(capCO2(P, 0)) - 4, ts('P', 'v̄', `CO₂ ${fmt(P.pvco2)}`), 'br-ax t-co2');
    s += `<line id="br-ccur" class="br-cur" x1="0" x2="0" y1="${y0}" y2="${y0 + yh}" style="display:none"></line><circle id="br-cdo" class="br-dot" r="2.6" style="display:none"></circle><circle id="br-cdc" class="br-dot" r="2.6" style="display:none"></circle>`;
    return `<svg id="br-cap" class="br-plot br-scrub" data-scrub="c" viewBox="0 0 300 ${H}" aria-label="PO₂ entlang der Lungenkapillare">${s}</svg>`;
  }
  // O₂ bağlanma eğrisi: SO₂ (%) ve PO₂ (mmHg); sağ eksen O₂ içeriği (Hb 15 g/dl: %100 ≈ 20,1 ml/dl)
  function odcSVG(P, o = {}) {
    const x0 = 28, xw = 226, y0 = 16, yh = 92, PM = 120, H = y0 + yh + 15, CM = 1.34 * NORM.hb;
    const px = p => x0 + xw * Math.min(p, PM) / PM, py = v => y0 + yh * (1 - v / 100), pyC = c => y0 + yh * (1 - c / CM);
    const cont = !!o.content;
    maps.odc = { px, py, pyC, content: cont };
    let s = '';
    for (const v of [0, 50, 100]) s += hl(x0, x0 + xw, py(v)) + txt(x0 - 3, py(v) + 3, v, 'br-ax', 'end');
    for (const c of [0, 10, 20]) s += txt(x0 + xw + 3, pyC(c) + 3, c, 'br-ax t-cont');
    s += txt(2, 8, '%') + txt(298, 8, 'ml/dl', 'br-ax t-cont', 'end') + [0, 40, 80, 120].map(p => txt(px(p), y0 + yh + 11, p === 120 ? '120 mmHg' : p, 'br-ax', 'middle')).join('');
    const satC = Q => sample(0, PM, 120, p => [px(p), py(sat(Q, p))]), contC = Q => sample(0, PM, 120, p => [px(p), pyC(content(Q, p))]);
    if (o.cmp) s += poly('br-sat br-norm', satC(NP));
    if (!cont || P.hbAvail === 1) s += poly('br-sat', satC(P));
    if (cont) s += poly('br-cont', contC(P));
    // P50
    s += hl(x0, px(P.p50), py(50), 'br-lvl') + vl(px(P.p50), py(50), y0 + yh, 'br-lvl') + txt(px(P.p50) + 3, y0 + yh - 4, ts('P', '50', ` ${String(P.p50).replace('.', ',')}`), 'br-ax br-k');
    if (o.cmp && Math.abs(P.p50 - NP.p50) > 0.4) s += vl(px(NP.p50), py(50), y0 + yh, 'br-lvl br-nl');
    // a ve v̄
    const pt = (p, a) => {
      const y = cont ? pyC(content(P, p)) : py(sat(P, p)), lab = cont ? ts('C', a ? 'a' : 'v̄', `O₂ ${fmt(content(P, p))} ml/dl`) : ts('S', a ? 'a' : 'v̄', `O₂ ${Math.round(sat(P, p))} %`);
      return `<circle class="br-pt" cx="${f1(px(p))}" cy="${f1(y)}" r="3"></circle>` + txt(px(p) + (a ? -4 : 7), y + (a ? -5 : 13), lab, 'br-ax br-k', a ? 'end' : '');
    };
    if (!P.noPts) s += pt(P.pao2, true) + pt(P.pvo2, false);
    if (P.guide) { const g = P.guide; s += vl(px(g), y0, y0 + yh, 'br-lvl') + `<circle class="br-pt" cx="${f1(px(g))}" cy="${f1(py(sat(P, g)))}" r="2.6"></circle><circle class="br-pt br-np" cx="${f1(px(g))}" cy="${f1(py(sat(NP, g)))}" r="2.6"></circle>`
      + txt(px(g) + 4, py(sat(P, g)) - 3, `HbF ${Math.round(sat(P, g))} %`, 'br-ax br-k') + txt(px(g) + 4, py(sat(NP, g)) + 10, `HbA ${Math.round(sat(NP, g))} %`, 'br-ax'); }
    s += `<circle id="br-odot" class="br-dot" r="2.8"></circle>`;
    return `<svg id="br-odc" class="br-plot" viewBox="0 0 300 ${H}" aria-label="O₂-Bindungskurve">${s}</svg>`;
  }
  const LEG = {
    spiro: () => `<i style="border-color:${CUR.v}"></i><span>Spirogramm: Ruheatmung, Vitalkapazitätsmanöver</span>`,
    press: () => `<i style="border-color:${CUR.v}"></i><span>V</span><i style="border-color:${CUR.palv}"></i><span>P<sub>alv</sub></span><i style="border-color:${CUR.ppl}"></i><span>P<sub>pl</sub></span><i class="st"></i><span>P<sub>pl</sub> ohne Atemwegswiderstand</span><span class="dim">Drücke in cmH₂O</span>`,
    pv: o => `<i style="border-color:${CUR.lung}"></i><span>Lunge</span><i style="border-color:${CUR.cw}"></i><span>Thorax</span><i style="border-color:${CUR.rs}"></i><span>gesamt</span>${o.salt ? `<i class="dash" style="border-color:${CUR.lung}"></i><span>NaCl-gefüllt</span>` : ''}`,
    fe: () => `<i style="border-color:${CUR.fe}"></i><span>forcierte Exspiration (Tiffeneau-Test)</span>`,
    fv: () => `<i style="border-color:${CUR.fe}"></i><span>Fluss-Volumen-Kurve</span>`,
    cap: () => `<i style="border-color:${CUR.o2}"></i><span>PO₂</span><i style="border-color:${CUR.co2}"></i><span>PCO₂</span><span class="dim">entlang der Lungenkapillare</span>`,
    odc: o => (o.content ? `<i style="border-color:${CUR.cont}"></i><span>O₂-Gehalt (rechte Achse)</span>` : '') + (!o.content || o.sat ? `<i style="border-color:${CUR.sat}"></i><span>O₂-Sättigung</span>` : ''),
  };
  function plotHTML(kind, P, o = {}) {
    const f = { spiro: spiroSVG, press: pressSVG, pv: pvSVG, fe: feSVG, fv: fvSVG, cap: capSVG, odc: odcSVG }[kind];
    return `<div class="ch-plotbox${o.hl ? ' br-hl' : ''}">${f(P, o)}</div><div class="ch-legend br-legend" lang="de">${LEG[kind](o)}${o.cmp ? '<i class="n"></i><span>normal</span>' : ''}</div>`;
  }

  // ======================================================================================================
  // --- panel ---
  const facts_ = (a, cls = '') => (a?.length ? `<ul class="mk-facts ${cls}" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  const sub = (title, body) => (body ? `<div class="ch-sub" lang="de">${title}</div>${body}` : '');
  const sw = c => `<span class="sw" style="background:${hex(c)}"></span>`;
  function itemHTML(x) {
    const on = n.part === x.key;
    return `<div class="mk-item${on ? ' on' : ''}" data-brp="${esc(x.key)}">
      <div class="mk-h"${on ? ` data-bra="close" title="${tx('Kapat', 'Close')}"` : ''}>${COL[x.key] ? sw(COL[x.key]) : ''}<b lang="de">${esc(x.name_de || x.key)}</b>${x.value ? `<small lang="de">${esc(x.value)}</small>` : ''}</div>
      ${on ? `<p data-content>${esc(x.tr || '')}</p>${facts_(x.facts_de)}${x.tip ? `<div class="tip" data-content>${esc(x.tip)}</div>` : ''}` : ''}</div>`;
  }
  const listHTML = g => { const t = PART_GROUPS.find(p => p[0] === g)[1]; return `<div class="ch-title" lang="de">${t}</div><div class="mk-list">${arr(g).map(itemHTML).join('')}</div>`; };
  const valuesHTML = () => (arr('values').length ? `<details class="mk-more"><summary lang="de">Kennwerte der Atmung</summary>
      <table class="cnfacts mk-clin">${arr('values').map(r => `<tr><td lang="de">${esc(r.de)}</td><td><b lang="de">${esc(r.value)}</b>${r.tr ? `<br><small data-content>${esc(r.tr)}</small>` : ''}</td></tr>`).join('')}</table></details>` : '');
  const ctlHTML = () => `<div class="hc-ctl"><button data-bra="play" id="br-play" class="${n.playing ? 'active' : ''}" title="${tx('Oynat / durdur', 'Play / pause')}">${n.playing ? tx('❚❚ Durdur', '❚❚ Pause') : tx('▶ Oynat', '▶ Play')}</button><span id="br-live" class="hc-time" lang="de"></span></div>`;
  const lungLine = P => `V<sub>T</sub> ${fmt(P.vt)} · IRV ${fmt(P.irv)} · ERV ${fmt(P.erv)} · RV ${fmt(P.rv)} · VC ${fmt(P.vc)} · FRC ${fmt(P.frc)} · TLC ${fmt(P.tlc)} l · FEV<sub>1</sub> ${fmt(P.fev1)} l (${Math.round(P.tiff)} %)`;
  const bloodLine = P => `P<sub>a</sub>O₂ ${fmt(P.pao2)} · P<sub>a</sub>CO₂ ${fmt(P.paco2)} mmHg · SaO₂${P.hbAvail < 1 ? ' (funktionell)' : ''} ${Math.round(sat(P, P.pao2))} % · S<sub>v̄</sub>O₂ ${Math.round(sat(P, P.pvo2))} % · CaO₂ ${fmt(content(P, P.pao2))} ml/dl`;
  function mechHTML() {
    const P = NP, sel = n.part, second = MECH_PLOT[sel] || 'press';
    return `${ctlHTML()}${plotHTML('spiro', P, { sel })}${plotHTML(second, P, { salt: sel === 'surface' })}
      <p class="ch-note" lang="de">${lungLine(P)}</p>
      <div class="ch-title" lang="de">${esc(D.title_de || '')}</div>
      <p class="htext dim small">${tx('Bir hacme ya da mekanik öğesine tıkla (listeden, etiketten, 3B alandan ya da spirogramın sağındaki köşeli ayraçlardan). Sahne spirogramı izler: sakin soluk, maksimal inspirasyon ve ekspirasyon; eğri üzerinde sürüklenebilir.',
        'Click a volume or a mechanics item (in the list, on a label, in the 3D view or on the brackets to the right of the spirogram). The scene follows the spirogram: quiet breathing, maximal inspiration and expiration; you can drag along the curve.')}</p>
      ${listHTML('volumes')}${listHTML('mechanics')}${valuesHTML()}`;
  }
  function gasHTML() {
    const P = NP, s = stepOf(n.step), i = arr('path').findIndex(x => x.key === n.step), hp = STEP_PLOT[n.step];
    return `${ctlHTML()}${plotHTML('cap', P, { hl: hp === 'cap' })}${plotHTML('odc', P, { hl: hp === 'odc' })}
      <p class="ch-note" lang="de">${bloodLine(P)}</p>
      <div class="ch-title" lang="de">Weg von O₂ und CO₂</div>
      <ol class="flowlist ch-steps">${arr('path').map(x => `<li data-brs="${esc(x.key)}" class="${n.step === x.key ? 'on' : ''}" lang="de">${esc(x.de)}</li>`).join('')}</ol>
      ${s ? `<div class="ch-card"><b lang="de">${esc(s.de)}</b><div class="ch-ex" lang="de">PO₂ ${esc(s.po2 || '')} · PCO₂ ${esc(s.pco2 || '')}</div><p data-content>${esc(s.tr || '')}</p>${s.tip ? `<div class="tip" data-content>${esc(s.tip)}</div>` : ''}</div>
        <div class="hc-ctl"><button data-bra="prev"${i <= 0 ? ' disabled' : ''}>${tx('◀ Önceki', '◀ Previous')}</button><button data-bra="next"${i >= arr('path').length - 1 ? ' disabled' : ''}>${tx('Sonraki ▶', 'Next ▶')}</button></div>`
      : `<p class="htext dim">${tx('Bir adım seç: oksijenin ve karbondioksitin yolu adım adım, her adımda tipik kısmi basınçlarla; sahnede o adımın O₂ (kırmızı) ve CO₂ (mavi) noktaları akar. Beyaz halkalı eritrosit eğrilerin imlecidir.',
        'Pick a step: the path of oxygen and carbon dioxide step by step, with typical partial pressures at each step; in the scene the O₂ (red) and CO₂ (blue) dots of that step flow. The red blood cell with a white ring is the cursor of the curves.')}</p>`}
      ${listHTML('gas')}`;
  }
  function modHTML() {
    const m = modOf(n.mod), M0 = m ? MODS[m.key] : null, P = curP(), mk = marks();
    const groups = MOD_GROUPS.map(([g, t]) => `<div class="ch-sub" lang="de">${t}</div><div class="ch-mods">${arr(g).map(x => `<button data-brm="${esc(x.key)}" class="${n.mod === x.key ? 'on' : ''}" lang="de" title="${esc(x.de)}">${esc(btnName(x.de))}</button>`).join('')}</div>`).join('');
    if (!m) return `${groups}<p class="htext dim">${tx('Bir etki seç: hedefi sahnede işaretlenir (✕ azalır / bozulur, ↑ artar), eğri normal eğriyle (kesik çizgi) karşılaştırılır; kartta akciğer fonksiyonu ve kan bulguları.',
      'Pick an influence: its target is marked in the scene (✕ reduced / impaired, ↑ increased), and the curve is compared with the normal curve (dashed); the card lists lung function and blood findings.')}</p>`;
    const plots = (M0?.plots || []).map(k => plotHTML(k, P, { cmp: true, tg: mk, content: !!P.content, sat: P.content && P.hbAvail === 1 })).join('');
    const lungK = (M0?.plots || []).some(k => ['fv', 'fe', 'pv', 'press'].includes(k)), bloodK = (M0?.plots || []).some(k => ['cap', 'odc'].includes(k));
    const nums = `${lungK ? `<p class="ch-note" lang="de">${lungLine(P)}<br><span class="dim">normal: ${lungLine(NP)}</span></p>` : ''}${bloodK || !lungK ? `<p class="ch-note" lang="de">${bloodLine(P)}<br><span class="dim">normal: ${bloodLine(NP)}</span></p>` : ''}`;
    const chip = ([k, d]) => { const x = partOf(k), q = markQ(k); return `<button class="ch-chip br-chip${n.part === k ? ' on' : ''}" data-brp="${esc(k)}" lang="de">${COL[k] ? sw(COL[k]) : ''}${esc(x?.name_de || k)} <b class="${d < 0 ? 'ch-x' : 'ch-up'}">${d < 0 ? '✕' : '↑'}</b>${q ? ` <small>${q}</small>` : ''}</button>`; };
    return `${groups}${ctlHTML()}${plots}${nums}
      <div class="ch-card"><b lang="de">${esc(m.de)}</b><p data-content>${esc(m.tr || '')}</p>${M0?.note ? `<p class="ch-note" data-content>${esc(M0.note)}</p>` : ''}
        ${sub('Lungenfunktion', facts_(m.lung_de))}${sub('Blut', facts_(m.blood_de))}
        ${sub('Angriffspunkt', `<div class="ch-chips">${Object.entries(mk).map(chip).join('')}</div>`)}
        <p class="ch-note" lang="de">✕ vermindert / gestört · ↑ erhöht / gesteigert</p>
        ${m.tip ? `<div class="tip" data-content>${esc(m.tip)}</div>` : ''}</div>
      ${n.part && partOf(n.part) ? `<div class="mk-list br-partcard">${itemHTML(partOf(n.part))}</div>` : ''}`;
  }
  function html() {
    if (!D) return `<p class="htext dim">${failed ? `${tx('Bu sekmenin verisi yüklenemedi.', 'Could not load the data for this tab.')} <button class="btnlink" data-bra="retry">${tx('Yeniden dene', 'Retry')}</button>` : tx('Yükleniyor…', 'Loading…')}</p>`;
    n.liveKey = '';
    for (const k of Object.keys(maps)) delete maps[k];
    const views = `<div class="seg small ch-views">${VIEWS.map(([k, t]) => `<button data-brv="${k}" class="${n.view === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>`;
    const chips = `<div class="chips"><span class="chip" title="${tx('Sahne koddan çizilmiş bir şemadır, ölçek gerçek değildir. Eğriler ders kitabı biçimindedir (küçük bir parametre modeli), ölçüm değildir.',
      'The scene is a diagram drawn in code, not to scale. The curves are textbook shapes (a small parameter model), not measurements.')}">${tx('Şematik çizim, ders kitabı eğrisi: ölçüm değil', 'Schematic drawing, textbook curves: not a measurement')}</span>${D.placeholder ? `<span class="chip dim">${tx('Geçici içerik (yer tutucu)', 'Temporary content (placeholder)')}</span>` : ''}</div>`;
    const body = n.view === 'mech' ? mechHTML() : n.view === 'gas' ? gasHTML() : modHTML();
    return `${views}${chips}${body}`;
  }

  // --- seçim ---
  function selectPart(k, scroll = false) {
    if (!partOf(k)) return;
    if (n.view === 'mod') n.part = n.part === k ? null : k;
    else { const v = kindOf(k); if (v !== n.view) { n.view = v; n.step = null; n.part = k; } else n.part = n.part === k ? null : k; }
    update();
    if (scroll && n.part) document.getElementById('info')?.querySelector(n.view === 'mod' ? '.br-partcard' : '.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }
  function pickStep(k) { if (!stepOf(k)) return; n.step = n.step === k ? null : k; update(); }
  function pickKey(k, scroll) {
    if (partOf(k)) { selectPart(k, scroll); return true; }
    if (stepOf(k) && n.view === 'gas') { pickStep(k); return true; }
    return false;
  }
  function setView(v) { if (v === n.view || !VIEWS.some(([x]) => x === v)) return; n.view = v; n.part = null; update(); }
  function click(e) {
    const t = e.target.closest('[data-bra],[data-brv],[data-brp],[data-brs],[data-brm]'); if (!t) return false;
    if (t.dataset.bra === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    const d = t.dataset;
    if (d.bra === 'close') { n.part = null; update(); }
    else if (d.bra === 'play') { n.playing = !n.playing; n.last = performance.now(); refresh(); }
    else if (d.bra === 'prev' || d.bra === 'next') { const L = arr('path'), i = L.findIndex(x => x.key === n.step) + (d.bra === 'next' ? 1 : -1); if (L[i]) { n.step = null; pickStep(L[i].key); } }
    else if (d.brv) setView(d.brv);
    else if (d.brp) { if (n.part === d.brp && t.classList.contains('mk-item')) return true; selectPart(d.brp); }
    else if (d.brs) pickStep(d.brs);
    else if (d.brm) { n.mod = n.mod === d.brm ? null : d.brm; n.part = null; update(); }
    return true;
  }
  // eğri üzerinde tıklama ve sürükleme: spirogramda zamanı, kapiller eğrisinde eritrositin yerini seçer (durdurur)
  document.addEventListener('pointerdown', e => {
    const svg = e.target.closest?.('.br-scrub'); if (!svg || !isOn() || !D || e.target.closest('.br-br')) return;
    e.preventDefault();
    const P = curP(), kind = svg.dataset.scrub;
    const toT = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 300;
      if (kind === 'm') return clamp01((x - 24) / 186) * (LOOPM - 0.01);
      return clamp01((x - 30) / 214 * NORM.contact / P.contact) * gasLoop(P).dl * 0.999; };
    const wasPlaying = n.playing;
    n.playing = false; n.t = toT(e); n.liveKey = '';
    const pb = document.getElementById('br-play'); if (pb) { pb.textContent = tx('▶ Oynat', '▶ Play'); pb.classList.remove('active'); }
    try { svg.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ }
    const move = ev => { n.t = toT(ev); n.liveKey = ''; };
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
    return pickKey(h.key, true);
  }
  function highlight() {
    if (!D || !scene?.visible) return [];
    const s = S[sceneKind()]; if (!s) return [];
    if (n.part && s.parts[n.part]) return meshesOf(s.g, n.part);
    if (n.view === 'gas' && n.step) return (STEP[n.step] || []).flatMap(k => meshesOf(s.g, k));
    if (n.view === 'mod') return Object.keys(marks()).flatMap(k => (s.parts[k] ? meshesOf(s.g, k) : []));
    return [];
  }

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, setPart, spec,
    // test ve hata ayıklama için (window.__anatomi.micro.physio)
    get data() { return D; }, get state() { return n; }, get group() { return scene; },
    probe(x, y) { return scene ? pick(scene, x, y)?.key || null : null; },
    seek(t) { n.playing = false; n.t = +t || 0; n.liveKey = ''; animate(); updateLive(); },
    info() { const k = D ? sceneKind() : null, s = k ? S[k] : null; return { view: n.view, scene: k, narrow: narrow(), parts: s ? Object.keys(s.parts).filter(q => partOf(q)) : [], marks: marks(), steps: k === 'gas' ? STEP_OBJ : [] }; },
    model() {
      const P = curP(), t = n.t;
      return { P, end: { v: volAt(P, t), ppl: pplAt(P, t), palv: palvAt(P, t), fev1: P.fev1, fvc: P.fvc, tiff: P.tiff, endcap: capO2(P, P.contact),
        sao2: sat(P, P.pao2), svo2: sat(P, P.pvo2), cao2: content(P, P.pao2), cvo2: content(P, P.pvo2) } };
    },
  };
}
