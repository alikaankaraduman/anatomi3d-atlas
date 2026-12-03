// Karaciğerin "Safra" sekmesi (Mikro modu, micro-mode.js; #m=micro:liver:bili): bilirubin metabolizması, safra asitleri ve
// enterohepatik dolaşım, ikter türleri ve safra asidi bozuklukları. Akciğerin "Solunum" (lung-breath.js) ve böbreğin
// "Nefron" (kidney-nephron.js) sekmelerinin karşılığıdır. Üç görünüm:
//  - Bilirubin (bil; varsayılan): soldan sağa şema: dalak (Milz) ve makrofaj (yaşlı eritrosit, hem oksijenaz, biliverdin) →
//    kan (albümine bağlı bilirubin, büyütülmüş simge) → hepatosit (sinüzoid tarafında OATP ve ligandin, düz ER'de
//    UGT1A1, kanalikül zarında MRP2, çekirdek) → safra kanalcığı, safra yolu ve safra kesesi → bağırsak (bakteriler) →
//    kolon ve dışkı (sterkobilin); geri dönüş kolu: bağırsaktan portal ven → karaciğer, karaciğerden küçük bir kol böbrek
//    → idrar (ürobilinojen). `bilirubin` öğeleri (11) tıklanır; dalak ve kan damarı tıklanınca `path` adımını seçer.
//    Bir "molekül" (beyaz halkalı küre) sekiz `path` adımını sırayla dolaşır (adım başına 3 s, 24 s'lik döngü; adım
//    seçilince yalnız o adımda); rengi adımın `form` değerinden (heme koyu kırmızı, biliverdin yeşil, ucb sarı-turuncu ve
//    kanda albümin kabuğuyla, cb sarı, ubg soluk, stercobilin kahverengi), adımın başında öncekinden geçerek. Akan noktalar
//    her bölümde o adımın biçiminin rengindedir. Panelde SVG laboratuvar tablosu (normal durum): serum indirekt ve direkt
//    bilirubin çubukları (norm katı, log ölçek: n 1×, up ca. 3,5×, up2 ca. 12×), idrarda bilirubin (− / +), idrarda
//    ürobilinojen, dışkı rengi; biçimlerin renk anahtarı, adım listesi ve kartı (yer, biçim), öğe listesi, değer tablosu.
//  - Gallensäuren (acid): enterohepatik dolaşımın halkası: hepatosit (kolesterol ve CYP7A1, primer safra asitleri, glisin /
//    taurin konjugasyonu, kanalikül zarında BSEP, sinüzoid tarafında NTCP) → safra yolu → safra kesesi (Oddi sfinkteri,
//    CCK oku) → mide çıkışı (Mahlzeit) → duodenum ve ince bağırsak (miseller, yağ damlacıkları) → terminal ileum (ASBT'li
//    enterositler) → portal ven → hepatosit; ileumdan kolona (bakteriler, sekonder safra asitleri, dışkıyla kayıp);
//    ileumdan CYP7A1'e kesik FGF19 oku (FXR, negatif geri bildirim; üzerinde pembe haberci). `acids` öğeleri (11) tıklanır;
//    mide çıkışı `meal` adımını seçer. Altı `cycle` adımı sırayla oynatılır (halka boyunca akan noktalar ve molekül);
//    seçili adımın `amount` değeri sahnede ve kartta. Panelde SVG halka (altı yay tıklanır, sentez ve kayıp okları, FGF19
//    kirişi, ortada havuz; canlı imleç).
//  - Einflüsse (mod): iki grup: Ikterus (`jaundice`, türlerine göre küçük başlıklarla: prä-, intra-, posthepatisch) ve
//    Gallensäuren (`bileacid`). Seçilen etkinin sahnesi (ikter: Bilirubin, safra asidi: Gallensäuren); hedefleri
//    (verideki `target`) sahnede halka ve etikette ✕ (vermindert / gestört) ya da ↑ (erhöht / gesteigert) ile
//    işaretlenir (yön ve kısa niteleme MODS.t'den; yoksa laboratuvar değerinden çıkarılır: dirOf). Sahne etkiyi gösterir
//    (fazla eritrosit, sönük ya da gri UGT, gri OATP / MRP2, hasarlı hepatosit, Dubin-Johnson pigmenti, koledokta taş ya
//    da pankreas başı tümörü ve gergin safra kesesi, kana geri kaçan konjuge bilirubin, idrar ve dışkı rengi ve
//    ürobilinojen kolu verideki `lab` değerlerinden; halkada kesik ileum, reçine taneleri, taşlar, kana kaçan safra
//    asitleri, UDCA). İkterde laboratuvar tablosu etkinin `lab` değerlerini normalle karşılaştırır (normal çubuk kesik
//    çizgili kutu, idrar ve dışkı için "normal" ve "Befund" sütunları), `type` rozet olarak; kartta `lab_de` ve
//    `clinic_de`. Safra asidi etkisinde halka SVG'sinde kesilen ya da artan yay / ok işaretlenir, sentez ve kayıp okları
//    normalle (kesik) karşılaştırılır; kartta `effect_de`.
// Sahne ŞEMATİKTİR (koddan çizilir, ölçek gerçek değildir); tablo ve halka ders kitabı biçimidir, ölçüm değildir: panelde
// çip söyler. Sayılar SPEC-LIVER-BILE ile aynı (NUM): Gesamtbilirubin < ca. 1,0-1,2 mg/dl, direkt < ca. 0,3 mg/dl,
// Sklerenikterus ab ca. 2 mg/dl, Bilirubinbildung ca. 250-350 mg / Tag, Erythrozyten ca. 120 Tage, Galle ca. 600 ml / Tag,
// Gallenblase ca. 30-50 ml (5-10-fach), Pool ca. 2-4 g, ca. 4-12 Zyklen / Tag, Rückresorption ca. 95 %, Verlust =
// Neusynthese ca. 0,2-0,6 g / Tag.
//
// SÖZLEŞME (micro-mode.js ORGANS.liver.physio = { key: 'bili', label: 'Safra', cat: 'bili', create: createBile }; mod bu
// nesneyi micro-view.js örneğiyle aynı yerlerde çağırır; lung-breath.js createBreath, kidney-nephron.js createNephron ve
// heart-channels.js createChannels ile aynı biçim):
//   createBile(opts) -> {
//     data            (getter) yüklenen veri ya da null (mod "veri geldi mi" diye buna bakar)
//     load()          Promise: veriyi indirir (bir kez); gelince sorularını opts.facts dizisine EKLER (push); hata olursa
//                     reddeder (AbortError dışında kullanıcıya bildirir). Test sekmesi de çağırır (sekme hiç açılmadan).
//     apply()         sekme açılırken ve her yeniden kurulumda (mod önce model.overrides'ı boşaltır): organı gizle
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
//                     #m=micro:liver:bili[:<spec>] olarak yazılır.
//     -- test ve hata ayıklama (window.__anatomi.micro.physio) --
//     state (getter: { view, part, step, mod, t, playing, … }), group (getter: sahnenin kök grubu 'liver-bile' ya da null;
//     adı 'micro-' ile BAŞLAMAZ: microcheck.mjs o adları Mikro sahnesi sayar; alt gruplar 'bile-bil' / 'bile-acid'),
//     probe(x, y): ekran noktasındaki parça ya da adım anahtarı (seçmeden) | null, seek(t): canlandırmayı t saniyesine
//     getirir ve durdurur (adım başına 3 s; adım seçiliyse o adımın içinde), info(): { view, scene ('bil' | 'acid'),
//     narrow, parts (sahnede etiketli parçaların anahtarları), marks ({ anahtar: −1 | 1 } işaretli hedefler), steps
//     (sahnede tıklanan adım nesneleri) }, model(): o anki tablo ve sahne parametreleri ({ scene, lab (etkinin ya da normal
//     laboratuvar değerleri), normal, fold ({ ucb, cb }: çubukların norm katı), type, at ({ step, i, u, form, amount }:
//     molekülün o anki adımı; color: molekülün rengi, want: adımın biçiminin rengi, shell: albümin kabuğu), flags (MODS
//     bayrakları), flows ({ adım: nokta sayısı }) })
//   }
//   opts = { stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }
//     root: modun 3B grubu (sahne buna eklenir); labels: modun etiket katmanı (study.js createLabels; #labels tıklaması
//     ortak olduğu için dinleyici isOn() ile korunur); refresh(): ana yenileme (panel yeniden çizilir); isOn(): bu sekme
//     şu an açık mı; reapply(): modun görünümü yeniden kurması (applyTab + refresh); facts: Test sekmesinin soru dizisi
//     (Mikro sorularıyla ortak; buradaki sorular `cat: "bili"` taşır ve Test'te "Galle und Bilirubin" / "Safra ve
//     bilirubin" konusu olarak süzülür); ctx: micro-view.js'e verilenle AYNI nesne: all() (gizlenecek / izole edilecek
//     kimlikler), core() (sahnenin yerinin alınacağı kayıtlar: karaciğer, safra kesesi, koledok), ghost(), lensAt().
// Derin bağlantı: #m=micro:liver:bili[:görünüm[:anahtar]]; görünüm: bil (varsayılan; anahtar: bilirubin öğesi ya da `path`
// adımı) | acid (anahtar: acids öğesi ya da `cycle` adımı) | mod (anahtar: etki). Bilinmeyen görünüm ya da anahtar yok
// sayılır (XSS sondaları dahil: anahtar yalnız verideki anahtarlarla karşılaştırılır, HTML'e yazılmaz). Örnekler:
// #m=micro:liver:bili, #m=micro:liver:bili:bil:ugt, #m=micro:liver:bili:bil:conjugate, #m=micro:liver:bili:acid,
// #m=micro:liver:bili:acid:reabsorb, #m=micro:liver:bili:mod:gilbert, #m=micro:liver:bili:mod:resection.
// Veri: public/data/liver-bile.json (tools/bile-build.mjs; biçim ve SABİT anahtarlar data/work/micro/SPEC-LIVER-BILE.md,
// tools/bile-keys.mjs): title_de / title_tr, values [{ de, value, tr }], bilirubin / acids [{ key, name_de, value, tr,
// facts_de, tip? }], path [{ key, de, tr, where, form, tip? }], cycle [{ key, de, tr, where, amount, tip? }], jaundice
// [{ key, de, target, tr, type, lab { ucb, cb, urine_bili, urine_ubg, stool }, lab_de, clinic_de, tip? }], bileacid
// [{ key, de, target, tr, effect_de, tip? }], quiz (cat "bili", `ref`: öğe ya da etki anahtarı ya da "path" / "cycle");
// placeholder: true ise içerik geçicidir (çip gösterilir). SVG metninde <sub> kullanma (<tspan>; HTML öğesi SVG'yi keser).
// Sınama: tools/_qawork/swtest/bilecheck.mjs [adres] [genişlik yükseklik] (her görünüm; her bilirubin ve acids öğesinin
// etiketi, etiket tıklaması, kartı ve gerçek fareyle 3B tıklaması; her adım; her etki (tablo, işaret, kart); panel taşması).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { esc } from './text.js';
import { tx } from './uilang.js';
import { hex, centerOf } from './study.js';
import { hiddenMat, std, basic, V, box, sphere, tag, createPicker, meshesOf } from './micro-kit.js';

const URL_DATA = 'data/liver-bile.json';
const VIEWS = [['bil', 'Bilirubin'], ['acid', 'Gallensäuren'], ['mod', 'Einflüsse']];
const PART_GROUPS = [['bilirubin', 'Bilirubinstoffwechsel'], ['acids', 'Gallensäuren und Galle']];
const MOD_GROUPS = [['jaundice', 'Ikterus'], ['bileacid', 'Gallensäuren']];
const TYPES = ['pre', 'intra', 'post'];
const TYPE_DE = { pre: 'prähepatisch', intra: 'intrahepatisch', post: 'posthepatisch' };
const TYPE_HEAD = { pre: 'Prähepatisch', intra: 'Intrahepatisch (hepatozellulär, hereditär)', post: 'Posthepatisch (Abflussstörung)' };
const T_STEP = 3;                                               // s: bir adımın canlandırma süresi
const clamp01 = x => Math.max(0, Math.min(1, x));
const modp = (a, m) => ((a % m) + m) % m;

// ======================================================================================================
// --- ders kitabı değerleri (SPEC-LIVER-BILE; tablo, halka, sahne) ---
const NUM = { total: '< ca. 1,0–1,2 mg/dl', direct: '< ca. 0,3 mg/dl', sclera: 'ab ca. 2 mg/dl', make: 'ca. 250–350 mg / Tag', rbc: 'ca. 120 Tage',
  bile: 'ca. 600 ml / Tag', gb: 'ca. 30–50 ml, 5–10-fach eingedickt', pool: 'ca. 2–4 g', cycles: 'ca. 4–12 / Tag', reabs: 'ca. 95 %', loss: 'ca. 0,2–0,6 g / Tag' };
// bilirubinin biçimleri: renk ve Almanca ad (path[].form)
const FORM = {
  heme: { c: 0x9b1c1c, de: 'Häm' }, biliverdin: { c: 0x2fa356, de: 'Biliverdin' }, ucb: { c: 0xf08a24, de: 'unkonjugiert (an Albumin)' },
  cb: { c: 0xf5d63d, de: 'konjugiert' }, ubg: { c: 0xe6e0c4, de: 'Urobilinogen' }, stercobilin: { c: 0x7a4a1e, de: 'Sterkobilin' },
};
const formOf = f => FORM[f] || FORM.ucb;
// laboratuvar tablosu: normal değerler, çubukların norm katı (şematik), idrar ve dışkı simgeleri
const NORMAL_LAB = { ucb: 'n', cb: 'n', urine_bili: 'neg', urine_ubg: 'n', stool: 'normal' };
const FOLD = { n: 1, up: 3.5, up2: 12 };
const FOLD_DE = { n: 'normal', up: '↑ erhöht', up2: '↑↑ stark erhöht' };
const UBG = { n: ['○', 'normal'], up: ['↑', 'erhöht'], down: ['↓', 'vermindert'], none: ['∅', 'fehlt'], var: ['↕', 'variabel'] };
const STOOL = { normal: [0x7a4a1e, 'braun'], dark: [0x4a2a10, 'dunkel'], pale: [0xd9cfb4, 'acholisch'] };
const URINE = { neg: [0xf2dc7a, '−', 'negativ'], pos: [0x8a4a12, '+', 'positiv'] };
const DOTS_UBG = { n: 1, up: 2, down: 0.4, none: 0, var: 1 };
const LAB_ROWS = [['ucb', 'indirektes Bilirubin', 'unkonjugiert (Albumin)'], ['cb', 'direktes Bilirubin', 'konjugiert'],
  ['urine_bili', 'Bilirubin im Urin', 'nur konjugiertes'], ['urine_ubg', 'Urobilinogen im Urin', 'Darm → Pfortader'], ['stool', 'Stuhlfarbe', 'Sterkobilin']];
const valid = (f, v) => (f === 'ucb' || f === 'cb' ? v in FOLD : f === 'urine_bili' ? v in URINE : f === 'urine_ubg' ? v in UBG : f === 'stool' ? v in STOOL : false);
const labOf = m => Object.fromEntries(Object.keys(NORMAL_LAB).map(f => [f, valid(f, m?.lab?.[f]) ? m.lab[f] : NORMAL_LAB[f]]));

// Etkiler: t (hedef yönü: −1 vermindert / gestört, +1 erhöht / gesteigert; [yön, kısa niteleme] çipte görünür; hedef
// listesi veriden, yönü yoksa dirOf laboratuvardan çıkarır), sahne bayrakları ve not (Türkçe; sahnenin okunuşu).
// İkter (Bilirubin sahnesi): rbc (fazla eritrosit), ugt (UGT1A1 etkinliği 0-1), oatp / mrp2 (0: taşıyıcı bozuk, gri),
// damage (hasarlı hepatosit), pigment (Dubin-Johnson), block ('stone' | 'tumor'), gb (safra kesesinin büyümesi).
// Safra asidi (Gallensäuren sahnesi): cut (ileum yok), resin (Colestyramin), stones (taş boyutu), leak (Cholestase: kana
// kaçış, BSEP bozuk), udca, synth (sentez oku ve CYP7A1, × normal), loss (kayıp oku, × normal), ret (portal dönüş, ×),
// fgf (FGF19 habercisi, ×), flow (safra akımı, ×).
const MODS = {
  hemolysis: { t: { rbc: [1, 'Hämolyse'], heme: 1, biliverdin: 1, ucb: [1, 'indirekt'], ubg: [1, 'Urin'], stercobilin: [1, 'dunkel'] }, rbc: 1,
    note: 'Yıkılan eritrosit artar (makrofajda fazla eritrosit): bilirubin yapımı hepatositin alma ve konjugasyon kapasitesini aşar, kanda albümine bağlı indirekt bilirubin birikir. İdrara geçmez; bağırsağa daha çok bilirubin ulaşır, ürobilinojen ve dışkı rengi artar.' },
  neonatal: { t: { ugt: [-1, 'unreif'], rbc: [1, 'HbF-Abbau'], ucb: [1, 'indirekt'], uptake: -1, gut: [-1, 'steril'], ubg: -1 }, rbc: 1, ugt: 0.35,
    note: 'Fetal eritrositlerin yıkımı artmış, UGT1A1 henüz olgun değil (sönük enzim): indirekt bilirubin yükselir. Bağırsak henüz bakterisiz olduğu için ürobilinojen az.' },
  gilbert: { t: { ugt: [-1, 'ca. 30 %'], ucb: [1, 'indirekt'] }, ugt: 0.3,
    note: 'UGT1A1 etkinliği azalmış (sönük enzim): açlık, stres ya da enfeksiyonda indirekt bilirubin hafifçe yükselir; öbür değerler normal.' },
  crigler1: { t: { ugt: [-1, 'fehlt'], ucb: [1, 'stark'] }, ugt: 0,
    note: 'UGT1A1 yok (gri enzim): konjugasyon olmaz, safraya çok az bilirubin geçer; indirekt bilirubin çok yüksek (Kernikterus tehlikesi).' },
  crigler2: { t: { ugt: [-1, 'Rest'], ucb: [1, 'indirekt'] }, ugt: 0.15,
    note: 'UGT1A1 kalıntı etkinlikte: indirekt bilirubin yüksek ama Typ I kadar değil; fenobarbital enzimi indükler.' },
  hepatitis: { t: { uptake: [-1, 'gestört'], ugt: [-1, 'gestört'], mrp2: [-1, 'gestört'], ucb: 1, cb: [1, 'Rückfluss'] }, damage: 1, ugt: 0.6, oatp: 0.6, mrp2: 0.5,
    note: 'Hasarlı hepatosit (iltihap hücreleri) almayı, konjugasyonu ve salgılamayı bozar: hem indirekt hem direkt bilirubin artar; konjuge bilirubin kana geri kaçar ve idrara geçer.' },
  dubin: { t: { mrp2: [-1, 'defekt'], cb: [1, 'direkt'] }, mrp2: 0, pigment: 1,
    note: 'MRP2 bozuk (gri pompa): konjuge bilirubin kanaliküle salgılanamaz, kana geri kaçar; hepatositte koyu pigment.' },
  rotor: { t: { uptake: [-1, 'OATP1B'], cb: [1, 'direkt'] }, oatp: 0,
    note: 'OATP1B1 / 1B3 bozuk (gri taşıyıcı): kana geçen konjuge bilirubin karaciğere geri alınamaz; direkt bilirubin artar, pigment yok.' },
  stone: { t: { cb: [1, 'Rückstau'], stercobilin: [-1, 'fehlt'], ubg: [-1, 'fehlt'], gut: -1 }, block: 'stone',
    note: 'Koledokta taş safranın bağırsağa akışını keser: konjuge bilirubin geri kaçar ve idrara geçer (koyu idrar), bağırsağa bilirubin ulaşmaz: dışkı akolik, ürobilinojen yok.' },
  tumor: { t: { cb: [1, 'Rückstau'], stercobilin: [-1, 'fehlt'], ubg: [-1, 'fehlt'], gut: -1 }, block: 'tumor', gb: 1.6,
    note: 'Pankreas başındaki tümör koledoku dıştan sıkıştırır (ağrısız ikter); safra kesesi gergin ve büyük (Courvoisier). Laboratuvar tablosu taşınkiyle aynı.' },
  resection: { t: { ileum: [-1, 'fehlt'], synthesis: [1, 'CYP7A1'], micelle: [-1, 'Pool ↓'], secondary: [1, 'Kolon'], fxr: [-1, 'FGF19 ↓'], ntcp: -1 }, cut: 1, loss: 4, synth: 2.5, ret: 0.25, fgf: 0,
    note: 'Terminal ileum yok (kırmızı boşluk): safra asitleri geri emilemez, kolona geçer (kayıp oku kalın, safra asidi ishali). FGF19 düşer, CYP7A1 baskıdan kurtulur: sentez artar ama havuz küçülür.' },
  gallstone: { t: { gallbladder: [1, 'Steine'], bile: [-1, 'übersättigt'], synthesis: -1 }, stones: 1,
    note: 'Safra kolesterolle aşırı doymuş (safra tuzları ve fosfolipitler göreceli az): safra kesesinde kolesterol taşları çöker.' },
  cholestasis: { t: { bsep: [-1, 'gestört'], bile: [-1, 'Fluss ↓'], micelle: [-1, 'Fettresorption'], ntcp: -1, ileum: -1 }, leak: 1, flow: 0.3, ret: 0.3,
    note: 'Safra akımı bozuk (BSEP ya da yollar): safra asitleri hepatositte birikir ve kana kaçar (kaşıntı); bağırsağa az safra asidi ulaşır, yağ ve yağda eriyen vitaminlerin emilimi azalır.' },
  colestyramine: { t: { micelle: [-1, 'gebunden'], ileum: [-1, 'gebunden'], synthesis: [1, 'CYP7A1'], fxr: [-1, 'FGF19 ↓'] }, resin: 1, loss: 3, synth: 2, ret: 0.4, fgf: 0.4,
    note: 'Reçine taneleri safra asitlerini bağırsakta bağlar: geri emilim azalır, kayıp artar; karaciğer eksiği kolesterolden yeniden yapar (LDL düşer).' },
  udca: { t: { bile: [1, 'hydrophil'], gallbladder: [-1, 'Steine lösen sich'], bsep: [1, 'Sekretion'] }, udca: 1, stones: 0.45,
    note: 'Hidrofil UDCA havuza katılır (mavi noktalar): safranın kolesterol doygunluğu düşer, küçük kolesterol taşları erir.' },
};
const SCENE_OF = { jaundice: 'bil', bileacid: 'acid' };
// halkanın yayları: bir safra asidi öğesinin SVG'de işaretlendiği yer (yay: cycle anahtarı; 'syn' sentez oku, 'loss' kayıp
// oku, 'fxr' FGF19 kirişi)
const ARC_OF = { synthesis: ['make', 'syn'], primary: ['make'], conjugation: ['make'], bsep: ['make'], bile: ['make', 'store'], gallbladder: ['store', 'meal'],
  micelle: ['digest'], ileum: ['reabsorb'], ntcp: ['return'], secondary: ['loss'], fxr: ['fxr'] };
const CYC_COL = [0xf2c14e, 0x8fbf4a, 0x5fc7b0, 0x7cc6ff, 0xb08ae0, 0x6f7fd8];
const CYC_SHORT = ['Leber', 'Gallenblase', 'Duodenum', 'Dünndarm', 'Ileum', 'Pfortader'];

// --- renkler ve etiketler ---
const BA = 0x9fd86a, BA2 = 0xb08850, UDCA = 0x7cc6ff, FGF = 0xff8ad8;
// sahne etiketleri [geniş, dar]
const LAB = {
  rbc: ['Erythrozytenabbau (Makrophage)', 'Erythrozyt'], heme: ['Häm-Oxygenase: Häm → Biliverdin', 'Häm'], biliverdin: ['Biliverdin (grün)', 'Biliverdin'],
  ucb: ['Bilirubin an Albumin (indirekt)', 'indirektes Bili'], uptake: ['OATP1B1/1B3, Ligandin', 'OATP'], ugt: ['UGT1A1 (glattes ER)', 'UGT1A1'],
  mrp2: ['MRP2 (kanalikulär)', 'MRP2'], cb: ['Galle: konjugiertes Bilirubin', 'direktes Bili'], gut: ['Darmbakterien (β-Glucuronidase)', 'Bakterien'],
  stercobilin: ['Sterkobilin (Stuhl)', 'Sterkobilin'], ubg: ['Urobilinogen: Pfortader, Niere', 'Urobilinogen'],
  synthesis: ['Cholesterin → CYP7A1', 'CYP7A1'], primary: ['Primäre Gallensäuren', 'primäre GS'], conjugation: ['Glycin / Taurin', 'Konjugation'],
  bsep: ['BSEP (kanalikulär)', 'BSEP'], bile: ['Galle (Gallengang)', 'Galle'], gallbladder: ['Gallenblase, Oddi, CCK', 'Gallenblase'],
  micelle: ['Mizellen (Dünndarm)', 'Mizellen'], ileum: ['Terminales Ileum: ASBT', 'ASBT'], ntcp: ['Pfortader → NTCP', 'NTCP'],
  secondary: ['Sekundäre GS (Kolon), Stuhl', 'sekundäre GS'], fxr: ['FXR → FGF19 ⊣ CYP7A1', 'FGF19'],
};
// adımların sahnede vurguladığı parçalar (parça ya da adım nesnesi anahtarları)
const STEP_HL = {
  spleen: ['rbc', 'spleen'], split: ['heme', 'biliverdin'], transport: ['ucb', 'transport'], enter: ['uptake'], conjugate: ['ugt'], secrete: ['mrp2', 'cb'],
  bacteria: ['gut'], excrete: ['stercobilin', 'ubg'],
  make: ['synthesis', 'primary', 'conjugation', 'bsep'], store: ['gallbladder', 'bile'], meal: ['meal', 'gallbladder'], digest: ['micelle'], reabsorb: ['ileum'], return: ['ntcp'],
};
const STEP_OBJ = { bil: ['spleen', 'transport'], acid: ['meal'] };   // sahnede tıklanan adım nesneleri

// --- sahne yerleşimi (yerel birim ≈ cm; ekranda +x sağ) ---
const BIL_BOX = new THREE.Box3(V(-8.8, -5.6, -1), V(9.1, 3.9, 1.3)), ACID_BOX = new THREE.Box3(V(-7.4, -5.6, -1), V(7.6, 5.5, 1.3));
const BIL_PATH = {
  spleen: [[-8.3, 3.15], [-7.6, 2.5], [-7.0, 1.9], [-6.45, 1.35]],
  split: [[-6.45, 1.35], [-5.95, 1.95], [-5.7, 1.2], [-5.5, 0.5]],
  transport: [[-5.5, 0.5], [-4.6, 0.55], [-3.2, 0.62], [-2.15, 0.82]],
  enter: [[-2.15, 0.82], [-1.9, 0.85], [-1.2, 1.05], [-0.7, 1.45]],
  conjugate: [[-0.7, 1.45], [-0.2, 1.75], [0.35, 1.75], [1.2, 2.2]],
  secrete: [[1.2, 2.2], [2.15, 2.35], [2.42, 2.0], [2.42, 1.0], [2.9, 0.1], [3.3, -0.8], [3.65, -1.6]],
  bacteria: [[3.65, -1.7], [4.6, -2.0], [6.0, -1.85], [7.3, -1.75]],
  excrete: [[7.3, -1.75], [8.25, -2.3], [8.45, -3.4], [8.15, -4.3], [7.95, -4.95]],
};
const BIL_RET = [[5.6, -2.2], [5.4, -2.45], [4.2, -2.95], [2.6, -3.0], [1.2, -2.3], [0.6, -1.2], [0.45, -0.35]];
const BIL_KID = [[-0.9, -0.35], [-1.2, -1.6], [-1.5, -2.8], [-1.55, -4.0], [-1.55, -4.7]];
const BIL_REFLUX = [[-1.9, 1.9], [-2.5, 1.2], [-3.4, 0.7], [-5.0, 0.5]];
const BLOCK_AT = [3.25, -0.72];
const ACID_PATH = {
  make: [[-4.55, 3.65], [-3.95, 3.35], [-3.15, 3.75], [-2.3, 3.2], [-0.9, 3.55], [0.8, 3.75], [2.4, 3.6], [3.4, 2.9]],
  store: [[3.4, 2.9], [4.1, 3.3], [4.7, 3.7], [5.3, 4.3], [5.5, 3.8]],
  meal: [[5.5, 3.8], [4.7, 3.5], [3.6, 2.6], [3.85, 1.0], [4.05, -0.45], [4.4, -1.1]],
  digest: [[4.4, -1.1], [5.0, -1.7], [4.7, -2.8], [3.0, -3.3], [1.0, -3.25], [-0.5, -3.3]],
  reabsorb: [[-0.5, -3.3], [-1.2, -3.2], [-1.5, -2.65], [-1.5, -2.3]],
  return: [[-1.5, -2.3], [-2.8, -1.7], [-4.4, -0.6], [-5.0, 0.6], [-4.9, 1.6], [-4.6, 2.4], [-4.55, 3.4]],
};
const ACID_LOSS = [[-2.0, -3.4], [-3.8, -3.9], [-5.2, -4.2], [-6.2, -4.7], [-6.6, -5.15]];
const ACID_LEAK = [[-5.5, 2.6], [-6.2, 2.25], [-6.9, 1.8]];
const ACID_FXR = [[-1.0, -2.3], [-0.7, -0.4], [-1.5, 1.0], [-2.7, 2.3], [-3.6, 3.1]];

// --- yardımcılar (sahne) ---
const cr = (pts, z = 0) => new THREE.CatmullRomCurve3(pts.map(([x, y, zz = z]) => V(x, y, zz)), false, 'centripetal');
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
// iki uçlu çizgi üzerinde nokta
const polyPts = (pts, z = 1) => { const P = pts.map(([x, y, zz = z]) => V(x, y, zz)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1])); return { pts: P, L, len: L.at(-1) || 1e-6 }; };
function along(pl, f, out) {
  const d = clamp01(f) * pl.len; let i = 1;
  while (i < pl.L.length - 1 && pl.L[i] < d) i++;
  const a = pl.L[i - 1], b = pl.L[i];
  return out.lerpVectors(pl.pts[i - 1], pl.pts[i], b > a ? (d - a) / (b - a) : 0);
}
// bir çizginin f oranına kadarki kısmı (tıkanma)
function cut(pts, f) { const pl = polyPts(pts, 0), d = f * pl.len, o = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (pl.L[i] <= d) o.push(pts[i]); else { const p = along(pl, f, new THREE.Vector3()); o.push([p.x, p.y]); break; } } return o; }
// eritrosit (çukur disk), dört halkalı zincir (biliverdin / bilirubin), steroit iskeleti (safra asidi)
function rbcMesh(mat, x, y, z, s = 1) {
  const t = new THREE.Mesh(new THREE.TorusGeometry(0.22 * s, 0.1 * s, 8, 22), mat); t.position.set(x, y, z);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.07 * s, 18).rotateX(Math.PI / 2), mat); d.position.set(x, y, z);
  return fuse([t, d], mat);
}
function chain(mat, x, y, z, s = 1) { return fuse([[-0.27, -0.05], [-0.1, 0.07], [0.08, 0.07], [0.25, -0.05]].map(([dx, dy]) => sphere(0.095 * s, mat, x + dx * s, y + dy * s, z)), mat); }
function steroid(mat, x, y, z, s = 1) { return fuse([[-0.17, 0.0], [0.0, 0.08], [0.17, 0.0], [0.3, 0.1]].map(([dx, dy], i) => sphere((i < 3 ? 0.11 : 0.08) * s, mat, x + dx * s, y + dy * s, z)), mat); }
function rods(mat, list) { return fuse(list.map(([x, y, z, a]) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 3, 6), mat); c.position.set(x, y, z); c.rotation.z = a; return c; }), mat); }
function pump(mat, x, y, z, r, len, axis = 'x') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 14), mat); m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  return m;
}
// tekrarlanabilir sözde rastgele (sahnede küçük dağınık parçalar)
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

// ======================================================================================================
// --- tablolar (SVG dizesi; metinde <sub> yok, <tspan>) ---
const f1 = v => (Number.isFinite(v) ? v.toFixed(1) : '0');
const txt = (x, y, s, cls = 'bl-ax', anchor = '', extra = '') => `<text class="${cls}" x="${f1(x)}" y="${f1(y)}"${anchor ? ` text-anchor="${anchor}"` : ''}${extra}>${s}</text>`;
const vl = (x, y0, y1, cls = 'bl-grid') => `<line class="${cls}" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(y0)}" y2="${f1(y1)}"></line>`;
const hl = (x0, x1, y, cls = 'bl-grid') => `<line class="${cls}" x1="${f1(x0)}" x2="${f1(x1)}" y1="${f1(y)}" y2="${f1(y)}"></line>`;
const arrow = (x0, y0, x1, y1, w, cls, style = '') => {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, h = 4 + w * 1.6, b = 2.4 + w * 1.1;
  const bx = x1 - ux * h, by = y1 - uy * h;
  return `<g class="${cls}"${style ? ` style="${style}"` : ''}><line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(bx)}" y2="${f1(by)}" style="stroke-width:${f1(w)}"></line>`
    + `<path d="M${f1(x1)},${f1(y1)} L${f1(bx - uy * b)},${f1(by + ux * b)} L${f1(bx + uy * b)},${f1(by - ux * b)} z"></path></g>`;
};

export function createBile({ stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }) {
  let D = null, loading = null, ctrl = null, failed = false;
  // view: açık görünüm; part: seçili bilirubin / acids öğesi; step: seçili path (bil) ya da cycle (acid) adımı; mod: seçili
  // etki; t: canlandırma zamanı (s)
  const n = { view: 'bil', part: null, step: null, mod: null, t: 0, playing: true, last: 0, want: null, liveKey: '' };
  let scene = null, hide = null, origin = null, boxKey = '', narrowNow = null;
  const S = {};                                                 // sahne türü ('bil' | 'acid') -> sahne nesnesi
  const pick = createPicker(stage);
  const maps = {};                                              // SVG'lerin canlı imleç dönüşümleri

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        if (!Array.isArray(d?.bilirubin) || !d.bilirubin.length) throw new Error('bilirubin yok');
        D = d; facts?.push(...(d.quiz || [])); setPart(n.want); n.want = null;
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('safra verisi yüklenemedi:', e); ui?.notify?.(tx('Safra sekmesinin verisi yüklenemedi', 'Could not load the Bile tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }

  // --- veri erişimi ---
  const arr = k => (Array.isArray(D?.[k]) ? D[k] : []);
  const groupOf = k => PART_GROUPS.map(([g]) => g).find(g => arr(g).some(x => x.key === k)) || null;
  const partOf = k => (k ? PART_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const stepList = v => (v === 'acid' ? arr('cycle') : v === 'bil' ? arr('path') : []);
  const stepOf = (k, v = n.view) => (k ? stepList(v).find(x => x.key === k) || null : null);
  const modOf = k => (k ? MOD_GROUPS.map(([g]) => arr(g).find(x => x.key === k)).find(Boolean) || null : null);
  const modGroup = k => MOD_GROUPS.map(([g]) => g).find(g => arr(g).some(x => x.key === k)) || null;
  const kindOf = k => (groupOf(k) === 'acids' ? 'acid' : 'bil');
  function sceneKind() {
    if (n.view !== 'mod') return n.view;
    const m = modOf(n.mod); if (!m) return 'bil';
    return SCENE_OF[modGroup(m.key)] || (m.target?.length ? kindOf(m.target[0]) : 'bil');
  }
  const curMod = () => (n.view === 'mod' ? modOf(n.mod) : null);
  const flags = () => { const m = curMod(); return m ? MODS[m.key] || {} : {}; };
  const curLab = () => { const m = curMod(); return m && modGroup(m.key) === 'jaundice' ? labOf(m) : { ...NORMAL_LAB }; };
  // hedef yönü: MODS.t, yoksa laboratuvar değerinden (ikter) ya da −1
  function dirOf(m, k) {
    const d = MODS[m.key]?.t?.[k]; if (d !== undefined) return Array.isArray(d) ? d[0] : d;
    if (modGroup(m.key) === 'jaundice') {
      const L = labOf(m);
      if (k === 'ucb' || k === 'cb') return L[k] !== 'n' ? 1 : -1;
      if (k === 'stercobilin') return L.stool === 'dark' ? 1 : -1;
      if (k === 'ubg') return L.urine_ubg === 'up' ? 1 : -1;
      if (k === 'rbc' || k === 'heme' || k === 'biliverdin') return m.type === 'pre' ? 1 : -1;
    }
    return -1;
  }
  // seçili etkinin hedefleri ve yönleri { anahtar: −1 | 1 }
  function marks() {
    const m = curMod(); if (!m) return {};
    const out = {};
    for (const k of m.target || []) if (partOf(k)) out[k] = dirOf(m, k);
    return out;
  }
  const markQ = k => { const d = MODS[n.mod]?.t?.[k]; return Array.isArray(d) ? d[1] : ''; };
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
    if (partOf(k) && kindOf(k) === v) { n.part = k; n.step = null; } else if (stepOf(k, v)) { n.step = k; n.part = null; }
  }
  const spec = () => {
    if (!D) return n.want || '';   // veri gelene kadar istenen adres korunur (micro-view.js ile aynı)
    const k = n.view === 'mod' ? n.mod : n.part || n.step;
    return n.view === 'bil' && !k ? '' : n.view + (k ? ':' + k : '');
  };

  // molekülün o anki adımı: adım seçiliyse onun içinde, değilse bütün adımları sırayla
  function tracer(kind = sceneKind(), t = n.t) {
    const L = stepList(kind).filter(x => (kind === 'acid' ? ACID_PATH : BIL_PATH)[x.key]);
    if (!L.length) return null;
    let i, u;
    const sel = n.view === kind && n.step ? L.findIndex(x => x.key === n.step) : -1;
    if (sel >= 0) { i = sel; u = modp(t, T_STEP) / T_STEP; }
    else { const x = modp(t, L.length * T_STEP); i = Math.min(L.length - 1, Math.floor(x / T_STEP)); u = (x - i * T_STEP) / T_STEP; }
    const s = L[i], prev = L[(i - 1 + L.length) % L.length];
    return { key: s.key, i, n: L.length, u, form: kind === 'bil' ? s.form : null, prevForm: kind === 'bil' ? prev.form : null, amount: kind === 'acid' ? s.amount || '' : null, step: s };
  }

  // ======================================================================================================
  // --- sahne ---
  const GEO = { dot: new THREE.SphereGeometry(0.085, 8, 6), ring: new THREE.TorusGeometry(0.42, 0.05, 8, 30) };
  const ringMat = { [-1]: basic(0xff5a4d), 1: basic(0x7dff8a) };
  const mkRing = (p, r = 1) => { const m = noRay(new THREE.Mesh(GEO.ring, ringMat[-1])); m.position.copy(p); m.scale.setScalar(r); m.visible = false; m.userData.blMark = true; return m; };
  const dotsMesh = cap => { const m = noRay(new THREE.InstancedMesh(GEO.dot, new THREE.MeshBasicMaterial({ color: 0xffffff }), cap)); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); return m; };
  function addPart(s, key, at, lp, align = '', r = 1) { const ring = mkRing(at, r); s.g.add(ring); s.parts[key] = { at, lp, align, mark: ring }; }
  // molekül: renkli küre, beyaz halka, (bilirubinde) albümin kabuğu
  function tracerMesh(s, col) {
    const g = noRay(new THREE.Group());
    s.trMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, roughness: 0.4 });
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), s.trMat));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 6, 26), basic(0xffffff, 0.95)));
    s.shell = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), std(0xf3ead6, { opacity: 0.4, emissive: 0.3 })); s.shell.visible = false; g.add(s.shell);
    noRay(g); s.tracer = g; return g;
  }

  function build() {
    if (scene) return;
    scene = new THREE.Group(); scene.name = 'liver-bile';
    S.bil = buildBil(); S.acid = buildAcid();
    scene.add(S.bil.g, S.acid.g);
  }

  // ---- Bilirubin ----
  function buildBil() {
    const g = new THREE.Group(); g.name = 'bile-bil';
    const s = { g, parts: {}, box: BIL_BOX, dir: V(0.03, 0.1, 1), dims: bilDims, paths: {} };
    for (const [k, p] of Object.entries(BIL_PATH)) s.paths[k] = polyPts(p, 1.0);
    // dalak (adım: spleen) ve makrofaj (rbc): yaşlı eritrositler, hem oksijenaz (heme), biliverdin
    g.add(tag(sphere(1, std(0x7a3f6e, { opacity: 0.42, emissive: 0.3 }), -7.0, 1.5, -0.45, 1.45, 2.0, 0.5), 'spleen'));
    { const mg = new THREE.Group(); tag(mg, 'rbc');
      mg.add(sphere(1, std(0xd9b6c6, { opacity: 0.78, emissive: 0.3 }), -6.85, 1.65, 0.3, 1.2, 1.05, 0.45));
      mg.add(sphere(1, std(0x6b4c8a, { opacity: 0.9, emissive: 0.22 }), -7.35, 1.05, 0.6, 0.38, 0.22, 0.14));
      const rm = std(0xc23a36, { emissive: 0.35 }), old = std(0xb86a5e, { emissive: 0.3, opacity: 0.85 });
      mg.add(rbcMesh(rm, -8.3, 3.15, 0.55), rbcMesh(old, -7.45, 2.3, 0.72, 0.85));
      mg.add(hitBox(0.9, 0.9, 0.6, 'rbc', -8.3, 3.15, 0.55));
      g.add(mg);
      s.rbcExtra = new THREE.Group(); s.rbcExtra.add(rbcMesh(rm, -8.55, 2.35, 0.6), rbcMesh(rm, -8.05, 3.75, 0.5), rbcMesh(old, -6.7, 2.45, 0.75, 0.8), rbcMesh(rm, -8.7, 1.4, 0.55));
      tag(s.rbcExtra, 'rbc'); s.rbcExtra.visible = false; g.add(s.rbcExtra); }
    { const hg = new THREE.Group(); tag(hg, 'heme');
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.06, 6, 4), std(FORM.heme.c, { emissive: 0.4 })); ring.position.set(-6.45, 1.3, 0.85); ring.rotation.z = Math.PI / 4;
      hg.add(ring, sphere(0.075, std(0xe08a3a, { emissive: 0.45 }), -6.45, 1.3, 0.9));
      hg.add(noRay(fuse([sphere(0.07, std(0xb0b6c0), -6.05, 0.98, 0.85), sphere(0.07, std(0xe08a3a), -6.8, 0.95, 0.85)], std(0xc8b090, { emissive: 0.35 }))));
      hg.add(hitBox(0.7, 0.62, 0.5, 'heme', -6.45, 1.3, 0.85)); g.add(hg); }
    { const bg = new THREE.Group(); tag(bg, 'biliverdin');
      bg.add(chain(std(FORM.biliverdin.c, { emissive: 0.45 }), -5.95, 1.95, 0.85));
      bg.add(hitBox(0.8, 0.5, 0.5, 'biliverdin', -5.95, 1.95, 0.85)); g.add(bg); }
    // kan (adım: transport) ve büyütülmüş albümin-bilirubin (ucb)
    { const c = cr([[-5.9, 0.35], [-4.6, 0.55], [-3.2, 0.6], [-1.95, 0.85]]); const vg = new THREE.Group(); tag(vg, 'transport');
      vg.add(tubeM(c, 0.5, std(0xc0504d, { opacity: 0.3, emissive: 0.3 }), 32, 14), hitTube(c, 'transport', 0.55)); g.add(vg); }
    { const ag = new THREE.Group(); tag(ag, 'ucb');
      ag.add(sphere(0.38, std(0xeadfc6, { opacity: 0.9, emissive: 0.3 }), -3.7, 0.62, 0.62, 1.15, 0.9, 0.8));
      ag.add(chain(std(FORM.ucb.c, { emissive: 0.5 }), -3.65, 0.7, 0.98, 0.85));
      ag.add(hitBox(1.0, 0.85, 0.8, 'ucb', -3.7, 0.62, 0.7)); g.add(ag); }
    // hepatosit: gövde (tıklanmaz), çekirdek, OATP ve ligandin (uptake), düz ER ve UGT1A1 (ugt), MRP2 (mrp2)
    s.hepMat = std(0xe3a58a, { opacity: 0.3, emissive: 0.28 });
    { const c = cell(4.1, 3.5, 0.5, 1.2, s.hepMat, std(0xf0b8a0, { emissive: 0.4 })); c.position.set(0.15, 1.35, 0); g.add(noRay(c));
      g.add(noRay(sphere(0.5, std(0x6b4c8a, { opacity: 0.75, emissive: 0.22 }), 0.95, 0.35, 0.2, 1, 0.85, 0.7))); }
    { const og = new THREE.Group(); tag(og, 'uptake');
      s.oatpMat = std(0x4fb3d9, { emissive: 0.4 });
      og.add(pump(s.oatpMat, -1.9, 0.85, 0.35, 0.2, 0.55), sphere(0.17, std(0xb89ae0, { emissive: 0.35 }), -1.2, 1.05, 0.55));
      og.add(hitBox(1.25, 0.7, 0.7, 'uptake', -1.55, 0.95, 0.45)); g.add(og); }
    { const eg = new THREE.Group(); tag(eg, 'ugt');
      const er = std(0x9fc4a0, { opacity: 0.85, emissive: 0.3 });
      eg.add(fuse([1.45, 1.75, 2.05].map(y => tubeM(cr([[-0.8, y - 0.05], [0.05, y + 0.06], [0.9, y - 0.04]], 0.3), 0.075, er, 20, 6)), er));
      s.ugtMat = std(0xf2c14e, { emissive: 0.45 }); s.ugt = sphere(0.2, s.ugtMat, 0.35, 1.75, 0.6); eg.add(s.ugt, sphere(0.08, std(0x5a8ee0, { emissive: 0.4 }), 0.6, 1.95, 0.62));
      eg.add(hitBox(1.8, 0.95, 0.7, 'ugt', 0.05, 1.75, 0.45)); g.add(eg); }
    { const pg = new THREE.Group(); tag(pg, 'mrp2');
      s.mrpMat = std(0xff8a3d, { emissive: 0.4 });
      pg.add(pump(s.mrpMat, 2.12, 2.35, 0.35, 0.17, 0.44), sphere(0.07, std(0xe9e0c0, { emissive: 0.4 }), 1.85, 2.6, 0.5));
      pg.add(hitBox(0.75, 0.6, 0.7, 'mrp2', 2.05, 2.4, 0.4)); g.add(pg); }
    // Dubin-Johnson pigmenti, hepatit iltihap hücreleri (etkide görünür)
    { const pm = std(0x3a2414, { emissive: 0.1 }); s.pigment = noRay(fuse(Array.from({ length: 12 }, () => sphere(0.08, pm, -1.4 + rnd() * 3.0, -0.1 + rnd() * 2.9, 0.4 + rnd() * 0.2)), pm)); s.pigment.visible = false; g.add(s.pigment);
      const im = std(0x6a6ad0, { emissive: 0.35 }); s.inflam = noRay(fuse([[-2.3, 2.6], [-2.2, -0.5], [2.7, 3.2], [1.0, -0.75], [-1.0, 3.35], [2.75, -0.3]].map(([x, y]) => sphere(0.17, im, x, y, 0.4)), im)); s.inflam.visible = false; g.add(s.inflam); }
    // safra kanalcığı ve safra yolu, safra kesesi (cb)
    { const cg = new THREE.Group(); tag(cg, 'cb');
      const bm = std(0xd8c040, { opacity: 0.72, emissive: 0.35 });
      const can = cr([[2.42, 3.0], [2.42, 2.0], [2.42, 1.0]]), duct = cr([[2.42, 1.0], [2.9, 0.1], [3.3, -0.8], [3.65, -1.55]]), cys = cr([[2.95, 0.0], [3.55, 0.45], [3.95, 0.75]]);
      cg.add(tubeM(can, 0.17, bm, 12, 8), tubeM(duct, 0.2, bm, 24, 8), tubeM(cys, 0.13, bm, 12, 8));
      s.gb = new THREE.Group(); s.gb.position.set(4.35, 1.05, 0.05); s.gb.rotation.z = -0.65;
      s.gb.add(sphere(1, std(0x9fbf50, { opacity: 0.5, emissive: 0.32 }), 0, 0, 0, 0.5, 0.8, 0.42)); cg.add(s.gb);
      cg.add(hitTube(can, 'cb', 0.32), hitTube(duct, 'cb', 0.36)); g.add(cg); }
    // Choledocholithiasis: taş; pankreas başı tümörü (etkide görünür)
    { s.stone = noRay(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), std(0xc8a050, { emissive: 0.3, flat: true }))); s.stone.position.set(BLOCK_AT[0], BLOCK_AT[1], 0.32); s.stone.visible = false; g.add(s.stone);
      const tg = new THREE.Group(); tg.add(sphere(0.75, std(0xd8b898, { opacity: 0.85, emissive: 0.25 }), 0, 0, 0, 1.0, 0.8, 0.7), sphere(0.45, std(0x9a6a6a, { emissive: 0.2, flat: true }), -0.25, 0.1, 0.3));
      tg.position.set(BLOCK_AT[0] + 0.85, BLOCK_AT[1] - 0.2, -0.1); s.tumor = noRay(tg); s.tumor.visible = false; g.add(s.tumor); }
    // bağırsak ve bakteriler (gut), dışkı (stercobilin)
    { const c = cr([[3.4, -1.85], [4.6, -2.0], [6.0, -1.85], [7.3, -1.75], [8.25, -2.3], [8.45, -3.4], [8.15, -4.3]]); const ig = new THREE.Group(); tag(ig, 'gut');
      ig.add(tubeM(c, 0.55, std(0xe3a88a, { opacity: 0.38, emissive: 0.28 }), 48, 14), hitTube(c, 'gut', 0.6));
      ig.add(rods(std(0x7ac943, { emissive: 0.4 }), [[6.1, -1.55, 0.6, 0.4], [6.5, -2.1, 0.6, -0.8], [6.9, -1.5, 0.62, 1.2], [7.4, -2.05, 0.6, 0.1], [7.9, -2.1, 0.6, -1.1], [8.2, -2.8, 0.62, 0.6], [8.55, -3.3, 0.6, -0.4], [8.1, -3.8, 0.62, 1.3], [5.5, -1.75, 0.62, -0.3]]));
      g.add(ig); }
    { s.stoolMat = std(STOOL.normal[0], { emissive: 0.25 }); const st = fuse([[0, 0], [0.28, 0.12], [-0.22, 0.14]].map(([x, y]) => sphere(0.26, s.stoolMat, 7.95 + x, -5.0 + y, 0.25)), s.stoolMat);
      g.add(tag(st, 'stercobilin')); s.stool = st;
      g.add(hitBox(1.0, 0.7, 0.7, 'stercobilin', 7.95, -4.95, 0.3)); }
    // geri dönüş: portal ven, karaciğerden böbreğe kol, böbrek ve idrar (ubg)
    { const ug = new THREE.Group(); tag(ug, 'ubg');
      const rc = cr(BIL_RET), kc = cr(BIL_KID.slice(0, 3));
      ug.add(tubeM(rc, 0.26, std(0x6f7fd8, { opacity: 0.45, emissive: 0.32 }), 32, 10), tubeM(kc, 0.14, std(0xb07060, { opacity: 0.55, emissive: 0.3 }), 20, 8));
      ug.add(sphere(1, std(0xb05050, { opacity: 0.75, emissive: 0.28 }), -1.55, -3.4, 0.1, 0.48, 0.72, 0.34));
      ug.add(tubeM(cr([[-1.55, -4.05], [-1.55, -4.5]]), 0.06, std(0xe8d090, { emissive: 0.3 }), 4, 6));
      s.urineMat = std(0xf2d16b, { opacity: 0.9, emissive: 0.35 }); ug.add(sphere(0.3, s.urineMat, -1.55, -4.85, 0.1, 1, 1.2, 0.8));
      ug.add(hitTube(rc, 'ubg', 0.4), hitTube(kc, 'ubg', 0.3), hitBox(1.1, 2.4, 0.8, 'ubg', -1.55, -3.95, 0.2)); g.add(ug); }
    // etiket ve halka yerleri
    addPart(s, 'rbc', V(-8.3, 3.15, 0.95), V(-9.5, 3.4, 0.95), 'end');
    addPart(s, 'heme', V(-6.45, 1.3, 1.0), V(-9.5, 1.1, 1.0), 'end', 0.8);
    addPart(s, 'biliverdin', V(-5.95, 1.95, 1.0), V(-5.3, 3.9, 1.0), 'start', 0.8);
    addPart(s, 'ucb', V(-3.7, 0.62, 1.05), V(-4.2, -1.2, 1.05), 'end');
    addPart(s, 'uptake', V(-1.9, 0.85, 0.9), V(-2.4, 4.05, 0.9), 'end', 0.8);
    addPart(s, 'ugt', V(0.35, 1.75, 0.95), V(0.3, 4.05, 0.95), '', 0.8);
    addPart(s, 'mrp2', V(2.12, 2.35, 0.9), V(2.9, 4.05, 0.9), 'start', 0.8);
    addPart(s, 'cb', V(2.95, 0.0, 0.6), V(5.3, 0.0, 0.6), 'start', 0.8);
    addPart(s, 'gut', V(6.6, -1.75, 0.75), V(9.3, -1.0, 0.75), 'start', 1.1);
    addPart(s, 'stercobilin', V(7.95, -5.0, 0.7), V(9.3, -5.0, 0.7), 'start');
    addPart(s, 'ubg', V(2.6, -3.0, 0.6), V(3.6, -4.4, 0.6), 'start', 0.9);
    // akan noktalar ve molekül
    s.dots = dotsMesh(140); g.add(s.dots);
    g.add(tracerMesh(s, FORM.heme.c));
    g.visible = false;
    return s;
  }
  // Etkiye göre Bilirubin sahnesi (bayraklar MODS'tan, idrar / dışkı / ürobilinojen verideki laboratuvardan)
  function lookBil(lab, M) {
    const s = S.bil;
    s.rbcExtra.visible = !!M.rbc;
    const ugt = M.ugt ?? 1;
    s.ugtMat.color.setHex(ugt <= 0 ? 0x6a6f78 : ugt < 0.5 ? 0x9a8650 : 0xf2c14e); s.ugtMat.emissive.copy(s.ugtMat.color); s.ugt.scale.setScalar(ugt <= 0 ? 0.6 : 0.75 + 0.25 * ugt);
    s.oatpMat.color.setHex((M.oatp ?? 1) <= 0 ? 0x6a6f78 : (M.oatp ?? 1) < 1 ? 0x3f7f9a : 0x4fb3d9); s.oatpMat.emissive.copy(s.oatpMat.color);
    s.mrpMat.color.setHex((M.mrp2 ?? 1) <= 0 ? 0x6a6f78 : (M.mrp2 ?? 1) < 1 ? 0xb0643a : 0xff8a3d); s.mrpMat.emissive.copy(s.mrpMat.color);
    s.hepMat.color.setHex(M.damage ? 0xc9a050 : 0xe3a58a); s.hepMat.emissive.copy(s.hepMat.color);
    s.inflam.visible = !!M.damage; s.pigment.visible = !!M.pigment;
    s.stone.visible = M.block === 'stone'; s.tumor.visible = M.block === 'tumor';
    s.gb.scale.setScalar(M.gb || 1);
    s.stoolMat.color.setHex(STOOL[lab.stool][0]); s.stoolMat.emissive.copy(s.stoolMat.color);
    s.urineMat.color.setHex(lab.urine_bili === 'pos' ? URINE.pos[0] : lab.urine_ubg === 'up' ? 0xf0a83a : lab.urine_ubg === 'none' || lab.urine_ubg === 'down' ? 0xf6eab8 : 0xf2d16b); s.urineMat.emissive.copy(s.urineMat.color);
  }
  // akan noktaların planı: her akış bir adıma bağlı (adım seçilince yalnız o adımınki), rengi o adımın biçimi
  function planBil(lab, M) {
    const s = S.bil, fm = k => formOf(stepOf(k, 'bil')?.form).c, F = [];
    const add = (step, pts, count, col, speed = 0.9) => { const k = Math.max(0, Math.round(count)); if (k && pts.length > 1) F.push({ step, pl: polyPts(pts, 0.95), n: k, col, speed }); };
    const rb = M.rbc ? 2 : 1, ugt = M.ugt ?? 1, mrp = M.mrp2 ?? 1, oatp = M.oatp ?? 1, blocked = !!M.block;
    add('spleen', BIL_PATH.spleen, 2 * rb, fm('spleen'), 0.6);
    add('split', BIL_PATH.split, 2 * rb, fm('split'), 0.6);
    add('transport', BIL_PATH.transport, 5 * { n: 1, up: 2, up2: 3 }[lab.ucb], fm('transport'));
    add('enter', BIL_PATH.enter, 2 * (oatp < 1 ? 0.5 : 1), fm('enter'), 0.6);
    add('conjugate', BIL_PATH.conjugate, 2 * ugt, fm('conjugate'), 0.6);
    add('secrete', blocked ? cut(BIL_PATH.secrete, 0.8) : BIL_PATH.secrete, 5 * Math.min(ugt, 1) * (mrp < 1 ? Math.max(0.2, mrp) : 1), fm('secrete'));
    if (lab.cb !== 'n') add('transport', BIL_REFLUX, lab.cb === 'up2' ? 5 : 3, FORM.cb.c, 0.7);   // konjuge bilirubin kana geri kaçar
    const stool = lab.stool === 'pale' ? 0 : lab.stool === 'dark' ? 1.6 : 1;
    add('bacteria', BIL_PATH.bacteria, (blocked ? 0 : 5) * (stool || 0.3), fm('bacteria'));
    add('excrete', BIL_PATH.excrete, 4 * stool, fm('excrete'));
    const u = DOTS_UBG[lab.urine_ubg] ?? 1;
    add('excrete', BIL_RET, 4 * u, FORM.ubg.c, 0.8);
    add('excrete', BIL_KID, 2 * u, FORM.ubg.c, 0.6);
    if (lab.urine_bili === 'pos') add('excrete', BIL_KID, 3, FORM.cb.c, 0.6);
    s.flowCount = {}; for (const f of F) s.flowCount[f.step] = (s.flowCount[f.step] || 0) + f.n;
    return F;
  }
  function bilDims(nar) {
    const M = flags(), o = [], d = (text, x, y, cls = 'dimlbl', align = '') => o.push({ text, p: V(x, y, 0.9), cls, align });
    d('Milz', -7.0, -0.85); d('Hepatozyt', -0.75, -0.05);
    if (!nar) { d('Blut', -4.75, 1.25); d('Darm', 5.0, -1.05); d('Pfortader', 1.5, -3.55); if (!M.gb) d('Gallenblase', 4.6, 2.15); }
    d(nar ? 'Urin' : 'Niere → Urin', -1.55, -5.45); d('Stuhl', 7.95, -5.7);
    if (M.block === 'stone') d(nar ? 'Stein' : 'Stein im Ductus choledochus', BLOCK_AT[0] - 0.55, BLOCK_AT[1] - 0.1, 'dimlbl bl-num', 'end');
    if (M.block === 'tumor') d(nar ? 'Tumor' : 'Pankreaskopftumor', BLOCK_AT[0] + 1.0, BLOCK_AT[1] - 1.05, 'dimlbl bl-num');
    if (M.pigment) d(nar ? 'Pigment' : 'dunkles Pigment', 0.8, 2.85, 'dimlbl bl-num');
    if (M.damage) d(nar ? 'Entzündung' : 'Entzündung, Zellschaden', 0.15, -0.65, 'dimlbl bl-num');
    if (M.rbc) d(nar ? 'mehr Abbau' : 'vermehrter Abbau', -8.0, 4.25, 'dimlbl bl-num');
    if (M.gb) d(nar ? 'Courvoisier' : 'Gallenblase prall (Courvoisier)', 4.75, 2.45, 'dimlbl bl-num');
    return o;
  }

  // ---- Gallensäuren ----
  function buildAcid() {
    const g = new THREE.Group(); g.name = 'bile-acid';
    const s = { g, parts: {}, box: ACID_BOX, dir: V(0.03, 0.08, 1), dims: acidDims, paths: {} };
    for (const [k, p] of Object.entries(ACID_PATH)) s.paths[k] = polyPts(p, 0.95);
    // hepatosit: gövde (tıklanmaz), çekirdek; kolesterol ve CYP7A1 (synthesis), primer safra asitleri, konjugasyon, BSEP
    { const c = cell(4.6, 2.8, 0.5, 1.2, std(0xe3a58a, { opacity: 0.3, emissive: 0.28 }), std(0xf0b8a0, { emissive: 0.4 })); c.position.set(-3.2, 3.0, 0); g.add(noRay(c));
      g.add(noRay(sphere(0.38, std(0x6b4c8a, { opacity: 0.75, emissive: 0.22 }), -4.55, 2.2, 0.2, 1, 0.85, 0.7))); }
    { const sg = new THREE.Group(); tag(sg, 'synthesis');
      sg.add(sphere(0.28, std(0xf2e08a, { emissive: 0.4 }), -4.55, 3.65, 0.45));
      s.cypMat = std(0xff9a4a, { emissive: 0.45 }); s.cyp = sphere(0.2, s.cypMat, -3.95, 3.3, 0.6); sg.add(s.cyp);
      sg.add(hitBox(1.25, 0.95, 0.7, 'synthesis', -4.25, 3.5, 0.45)); g.add(sg); }
    const baMat = std(BA, { emissive: 0.42 });
    { const pg = new THREE.Group(); tag(pg, 'primary'); pg.add(steroid(baMat, -3.2, 3.82, 0.55)); pg.add(hitBox(0.85, 0.55, 0.6, 'primary', -3.1, 3.85, 0.5)); g.add(pg); }
    { const cg = new THREE.Group(); tag(cg, 'conjugation'); cg.add(steroid(baMat, -2.45, 3.15, 0.55));
      cg.add(sphere(0.09, std(0x5a8ee0, { emissive: 0.45 }), -2.05, 3.35, 0.6), sphere(0.09, std(0xb06ad0, { emissive: 0.45 }), -2.0, 2.95, 0.6));
      cg.add(hitBox(0.95, 0.75, 0.6, 'conjugation', -2.3, 3.15, 0.5)); g.add(cg); }
    { s.bsepMat = std(0xff8a3d, { emissive: 0.4 }); const bg = new THREE.Group(); tag(bg, 'bsep');
      bg.add(pump(s.bsepMat, -0.9, 3.55, 0.35, 0.18, 0.46), pump(std(0x6aa0e0, { emissive: 0.4 }), -0.9, 2.75, 0.35, 0.12, 0.36));
      bg.add(hitBox(0.7, 1.3, 0.7, 'bsep', -0.9, 3.15, 0.4)); g.add(bg); }
    // safra yolu ve kolanjiyositler (bile), safra kesesi, Oddi, CCK oku (gallbladder)
    { const bg = new THREE.Group(); tag(bg, 'bile'); const bm = std(0x9fc860, { opacity: 0.62, emissive: 0.35 });
      const duct = cr([[-0.65, 3.55], [0.8, 3.75], [2.4, 3.6], [3.4, 2.9], [3.75, 1.6], [3.95, 0.2], [4.05, -0.4]]);
      bg.add(tubeM(duct, 0.2, bm, 48, 8), hitTube(duct, 'bile', 0.36));
      const cm = std(0xd9c0a8, { opacity: 0.85, emissive: 0.3 }); bg.add(fuse([[0.2, 3.98], [1.2, 4.0], [2.2, 3.85], [3.75, 2.35], [4.12, 1.1]].map(([x, y]) => box(0.28, 0.2, 0.3, cm, x, y, 0.1)), cm));
      g.add(bg); }
    { const gg = new THREE.Group(); tag(gg, 'gallbladder');
      const cys = cr([[3.4, 2.9], [4.1, 3.3], [4.6, 3.55]]); gg.add(tubeM(cys, 0.13, std(0x9fc860, { opacity: 0.62, emissive: 0.35 }), 12, 8));
      s.gbody = sphere(1, std(0x8fbf4a, { opacity: 0.5, emissive: 0.32 }), 5.3, 4.05, 0.0, 0.85, 1.25, 0.6); s.gbody.rotation.z = -0.7; gg.add(s.gbody);
      const od = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.08, 8, 20), std(0xc8584f, { emissive: 0.35 })); od.rotation.x = Math.PI / 2; od.position.set(4.05, -0.42, 0); gg.add(od);
      const ck = cr([[5.15, -1.2], [6.1, 0.4], [6.35, 2.4], [6.0, 3.3]], 0.35), ckm = std(0xff8ad8, { opacity: 0.85, emissive: 0.4 });
      gg.add(tubeM(ck, 0.045, ckm, 24, 6)); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 10), ckm); cone.position.set(5.95, 3.42, 0.35); cone.rotation.z = 0.55; gg.add(cone);
      gg.add(hitTube(ck, 'gallbladder', 0.25), hitBox(0.75, 0.6, 0.6, 'gallbladder', 4.05, -0.42, 0.1));
      s.stones = new THREE.Group(); const sm = std(0xe8d080, { emissive: 0.3, flat: true });
      for (const [x, y, r] of [[5.25, 3.6, 0.24], [5.6, 4.0, 0.2], [5.05, 4.2, 0.18]]) { const st = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), sm); st.position.set(x, y, 0.25); s.stones.add(st); }
      s.stones.visible = false; gg.add(s.stones); g.add(gg); }
    // mide çıkışı ve yemek (adım: meal)
    { const mg = new THREE.Group(); tag(mg, 'meal'); const c = cr([[7.0, 1.45], [6.2, 0.15], [5.1, -0.75]]);
      mg.add(tubeM(c, 0.32, std(0xe0a090, { opacity: 0.45, emissive: 0.28 }), 20, 10), hitTube(c, 'meal', 0.42));
      const fm = std(0xf5e08a, { emissive: 0.4 }); mg.add(fuse([[6.85, 1.2], [6.5, 0.7], [6.0, 0.05], [5.6, -0.35]].map(([x, y]) => sphere(0.1, fm, x, y, 0.3)), fm)); g.add(mg); }
    // duodenum ve ince bağırsak, miseller (micelle)
    { const c = cr([[4.2, -0.85], [5.0, -1.7], [4.7, -2.8], [3.0, -3.3], [1.0, -3.25], [-0.45, -3.3]]); const ig = new THREE.Group(); tag(ig, 'micelle');
      ig.add(tubeM(c, 0.5, std(0xe3a88a, { opacity: 0.36, emissive: 0.28 }), 48, 14), hitTube(c, 'micelle', 0.55));
      const mm = std(BA, { emissive: 0.4 }), fat = std(0xf5e08a, { emissive: 0.4 }), list = [];
      for (const [cx, cy] of [[4.75, -2.3], [3.3, -3.2], [1.6, -3.15]]) { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; list.push(sphere(0.055, mm, cx + 0.2 * Math.cos(a), cy + 0.2 * Math.sin(a), 0.6)); } }
      ig.add(fuse(list, mm), fuse([[4.75, -2.3], [3.3, -3.2], [1.6, -3.15], [2.5, -3.4], [4.1, -2.95]].map(([x, y], i) => sphere(i < 3 ? 0.1 : 0.14, fat, x, y, i < 3 ? 0.6 : 0.5)), fat));
      g.add(ig);
      s.resin = noRay(fuse([[4.5, -1.8], [3.8, -3.0], [2.3, -3.35], [0.6, -3.15], [5.0, -2.5]].map(([x, y]) => sphere(0.16, std(0x9aa2af), x, y, 0.55)), std(0x9aa2af, { emissive: 0.25 }))); s.resin.visible = false; g.add(s.resin); }
    // terminal ileum: enterositler ve ASBT (ileum); kesik ileum (Resektion)
    { const c = cr([[-0.45, -3.3], [-1.5, -3.32], [-2.6, -3.3]]); s.ileum = new THREE.Group(); tag(s.ileum, 'ileum');
      s.ileum.add(tubeM(c, 0.5, std(0xd99a8a, { opacity: 0.4, emissive: 0.28 }), 16, 14), hitTube(c, 'ileum', 0.55));
      const cm = std(0xe8c0b0, { opacity: 0.9, emissive: 0.3 }), am = std(0x4fb3d9, { emissive: 0.45 });
      s.ileum.add(fuse([-0.75, -1.25, -1.75, -2.25].map(x => box(0.42, 0.55, 0.5, cm, x, -2.55, 0.2)), cm), fuse([-0.75, -1.25, -1.75, -2.25].map(x => pump(am, x, -2.85, 0.4, 0.07, 0.16, 'y')), am));
      s.ileum.add(sphere(0.09, std(FGF, { emissive: 0.45 }), -1.0, -2.45, 0.5));
      g.add(s.ileum);
      s.gap = noRay(new THREE.Group()); const gm = std(0xff5a4d, { opacity: 0.8, emissive: 0.4 });
      s.gap.add(box(0.06, 1.2, 0.6, gm, -0.55, -3.0, 0.3), box(0.06, 1.2, 0.6, gm, -2.5, -3.0, 0.3)); s.gap.visible = false; g.add(s.gap); }
    // portal ven ve NTCP (ntcp)
    { const c = cr([[-1.5, -2.3], [-2.8, -1.7], [-4.4, -0.6], [-5.0, 0.6], [-4.9, 1.45]]); const pg = new THREE.Group(); tag(pg, 'ntcp');
      pg.add(tubeM(c, 0.28, std(0x6f7fd8, { opacity: 0.45, emissive: 0.32 }), 32, 10), hitTube(c, 'ntcp', 0.4));
      pg.add(pump(std(0x4fb3d9, { emissive: 0.45 }), -4.9, 1.6, 0.35, 0.17, 0.4, 'y'), hitBox(0.6, 0.6, 0.6, 'ntcp', -4.9, 1.6, 0.35)); g.add(pg); }
    // kolon, bakteriler, sekonder safra asitleri ve dışkı (secondary)
    { const c = cr([[-2.6, -3.3], [-3.8, -3.9], [-5.2, -4.2], [-6.2, -4.7]]); const kg = new THREE.Group(); tag(kg, 'secondary');
      kg.add(tubeM(c, 0.48, std(0xd9a08a, { opacity: 0.36, emissive: 0.26 }), 24, 14), hitTube(c, 'secondary', 0.52));
      kg.add(rods(std(0x7ac943, { emissive: 0.4 }), [[-3.3, -3.55, 0.55, 0.5], [-4.1, -4.15, 0.55, -0.7], [-4.8, -3.95, 0.57, 1.1], [-5.6, -4.55, 0.55, 0.2]]));
      const sm = std(BA2, { emissive: 0.4 }); kg.add(steroid(sm, -3.7, -4.15, 0.6, 0.8), steroid(sm, -5.2, -4.4, 0.6, 0.8));
      const st = std(STOOL.normal[0], { emissive: 0.25 }); kg.add(fuse([[0, 0], [0.26, 0.1], [-0.2, 0.12]].map(([x, y]) => sphere(0.24, st, -6.6 + x, -5.15 + y, 0.2)), st));
      kg.add(hitBox(0.9, 0.7, 0.6, 'secondary', -6.6, -5.1, 0.25)); g.add(kg); }
    // FXR / FGF19: ileumdan CYP7A1'e kesik ok ve ⊣ ucu (fxr)
    { const c = cr(ACID_FXR, 0.7), fg = new THREE.Group(); tag(fg, 'fxr'); const fm = std(FGF, { opacity: 0.9, emissive: 0.45 });
      const pts = c.getSpacedPoints(26), segs = [];
      for (let i = 0; i < pts.length - 1; i += 2) segs.push(tubeM(new THREE.LineCurve3(pts[i], pts[i + 1]), 0.04, fm, 1, 5));
      fg.add(fuse(segs, fm));
      const end = pts.at(-1), tg = c.getTangentAt(1), bar = box(0.42, 0.07, 0.07, fm, end.x, end.y, end.z); bar.rotation.z = Math.atan2(tg.y, tg.x) + Math.PI / 2; fg.add(bar);
      fg.add(hitTube(c, 'fxr', 0.28)); g.add(fg);
      s.fxrPl = polyPts(ACID_FXR, 0.72); }
    // kolestaz: kana kaçan safra asitleri ve deri (kaşıntı)
    { s.leak = noRay(new THREE.Group()); s.leak.add(sphere(1, std(0xe8b89a, { opacity: 0.6, emissive: 0.3 }), -7.05, 1.45, 0.1, 0.55, 0.35, 0.3)); s.leak.visible = false; g.add(s.leak); }
    // etiket ve halka yerleri
    addPart(s, 'synthesis', V(-4.25, 3.5, 0.95), V(-8.2, 4.4, 0.95), 'end', 0.9);
    addPart(s, 'primary', V(-3.1, 3.85, 0.95), V(-4.1, 5.3, 0.95), 'end', 0.75);
    addPart(s, 'conjugation', V(-2.3, 3.15, 0.95), V(-2.0, 5.3, 0.95), 'start', 0.75);
    addPart(s, 'bsep', V(-0.9, 3.55, 0.9), V(0.6, 2.35, 0.9), 'start', 0.75);
    addPart(s, 'bile', V(1.6, 3.72, 0.6), V(1.9, 5.3, 0.6), 'start', 0.8);
    addPart(s, 'gallbladder', V(5.4, 4.3, 0.75), V(7.4, 4.7, 0.75), 'start', 1.1);
    addPart(s, 'micelle', V(4.75, -2.3, 0.8), V(6.4, -3.1, 0.8), 'start', 0.9);
    addPart(s, 'ileum', V(-1.5, -3.3, 0.7), V(-1.0, -5.0, 0.7), '', 1.0);
    addPart(s, 'ntcp', V(-4.95, 0.4, 0.6), V(-8.2, 0.4, 0.6), 'end', 0.8);
    addPart(s, 'secondary', V(-4.6, -4.05, 0.7), V(-8.2, -4.1, 0.7), 'end', 1.0);
    addPart(s, 'fxr', V(-0.75, -0.45, 0.8), V(0.5, 0.15, 0.8), 'start', 0.8);
    s.dots = dotsMesh(120); g.add(s.dots);
    s.fgf = noRay(sphere(0.12, std(FGF, { emissive: 0.6 }))); g.add(s.fgf);
    g.add(tracerMesh(s, BA));
    g.visible = false;
    return s;
  }
  function lookAcid(M) {
    const s = S.acid;
    s.cyp.scale.setScalar(1 + 0.25 * ((M.synth ?? 1) - 1));
    s.bsepMat.color.setHex(M.leak ? 0x6a6f78 : 0xff8a3d); s.bsepMat.emissive.copy(s.bsepMat.color);
    s.stones.visible = !!M.stones; s.stones.scale.setScalar(M.stones || 1);
    s.resin.visible = !!M.resin; s.leak.visible = !!M.leak;
    for (const c of s.ileum.children) if (!c.userData.noGlow) c.visible = !M.cut;
    s.gap.visible = !!M.cut;
    s.fgf.visible = (M.fgf ?? 1) > 0;
  }
  function planAcid(M) {
    const s = S.acid, F = [], flow = M.flow ?? 1;
    const add = (step, pts, count, col, speed = 0.9, mix = false) => { const k = Math.max(0, Math.round(count)); if (k) F.push({ step, pl: polyPts(pts, 0.95), n: k, col, speed, mix }); };
    const u = !!M.udca;
    add('make', M.leak ? cut(ACID_PATH.make, 0.5) : ACID_PATH.make, 5, BA, 0.9, u);
    add('store', ACID_PATH.store, 3 * flow, BA, 0.5, u);
    add('meal', ACID_PATH.meal, 4 * flow, BA, 0.9, u);
    add('digest', ACID_PATH.digest, 6 * flow * (M.resin ? 0.7 : 1), BA, 0.9, u);
    add('reabsorb', ACID_PATH.reabsorb, M.cut ? 0 : 3 * (M.resin ? 0.5 : 1) * flow, BA, 0.6, u);
    add('return', ACID_PATH.return, 5 * (M.ret ?? 1), BA, 0.9, u);
    add('reabsorb', ACID_LOSS, 1 * (M.loss ?? 1), BA2, 0.6);
    if (M.leak) add('make', ACID_LEAK, 4, BA, 0.5);
    s.flowCount = {}; for (const f of F) s.flowCount[f.step] = (s.flowCount[f.step] || 0) + f.n;
    return F;
  }
  function acidDims(nar) {
    const M = flags(), o = [], d = (text, x, y, cls = 'dimlbl') => o.push({ text, p: V(x, y, 0.9), cls });
    d('Hepatozyt', -3.2, 1.95);
    if (!nar) { d('Duodenum', 5.75, -1.05); d('Dünndarm', 2.0, -4.05); d('Kolon → Stuhl', -4.6, -5.05); d('Pfortader', -2.6, -1.0); }
    d(nar ? `Pool ${NUM.pool.replace('ca. ', '')}` : `Pool ${NUM.pool} · ${NUM.cycles.replace(' / Tag', '')} Zyklen / Tag`, 1.7, 1.15, 'dimlbl bl-num');
    if (M.cut) d(nar ? 'Ileum fehlt' : 'Ileum reseziert', -1.5, -2.0, 'dimlbl bl-num');
    if (M.resin) d('Colestyramin', 2.6, -2.35, 'dimlbl bl-num');
    if (M.leak) d(nar ? 'Pruritus' : 'Gallensäuren im Blut → Pruritus', -6.4, 0.85, 'dimlbl bl-num');
    if (M.stones) d(M.udca ? 'Steine lösen sich' : 'Cholesterinsteine', 5.3, 2.55, 'dimlbl bl-num');
    if (M.udca && !nar) d('UDCA im Pool', 1.7, 0.4, 'dimlbl bl-num');
    // seçili adımın miktarı
    const st = n.view === 'acid' && n.step ? stepOf(n.step, 'acid') : null;
    if (st?.amount && ACID_PATH[st.key]) {   // sahnede kısa biçim (ilk cümle; dar ekranda ilk parça), kartta tamamı
      const P = ACID_PATH[st.key][Math.floor(ACID_PATH[st.key].length / 2)], t = String(st.amount).split(';')[0].trim(), short = nar ? t.split(',')[0].trim() : t;
      d(esc(short), P[0], P[1] + 0.75, 'dimlbl bl-num bl-amt');
    }
    return o;
  }

  // ---- görünüme göre sahne ----
  function syncScene() {
    if (!scene) return;
    const k = sceneKind(), mk = marks(), M = flags();
    for (const [kk, s] of Object.entries(S)) s.g.visible = kk === k;
    const s = S[k];
    for (const [key, a] of Object.entries(s.parts)) { const d = mk[key] || 0; a.mark.visible = !!d; if (d) a.mark.material = ringMat[d]; }
    const F = k === 'bil' ? (lookBil(curLab(), M), planBil(curLab(), M)) : (lookAcid(M), planAcid(M));
    const list = [];
    for (const f of F) if (n.view === 'mod' || !n.step || f.step === n.step) for (let i = 0; i < f.n; i++) list.push({ pl: f.pl, off: i / f.n + (Math.abs(f.pl.pts[0].x * 7.3) % 1) * 0.37, speed: f.speed / f.pl.len, col: f.mix && i % 3 === 1 ? UDCA : f.col });
    list.length = Math.min(list.length, s.dots.instanceMatrix.count);
    const c = new THREE.Color(); list.forEach((d, i) => s.dots.setColorAt(i, c.setHex(d.col))); s.dots.count = list.length; if (s.dots.instanceColor) s.dots.instanceColor.needsUpdate = true;
    s.plan = list;
    s.tracer.visible = n.view !== 'mod';
    animate();
  }
  const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color(), _c2 = new THREE.Color();
  function animate() {
    if (!scene) return;
    const k = sceneKind(), s = S[k], t = n.t;
    (s.plan || []).forEach((d, i) => { along(d.pl, modp(t * d.speed + d.off, 1), _v); _m.makeTranslation(_v.x, _v.y, _v.z); s.dots.setMatrixAt(i, _m); });
    s.dots.instanceMatrix.needsUpdate = true;
    if (k === 'acid' && s.fgf.visible) { along(s.fxrPl, modp(t * 0.12, 1), _v); s.fgf.position.copy(_v); }
    const tr = s.tracer.visible ? tracer(k) : null;
    if (!tr || !s.paths[tr.key]) { s.tracer.visible = false; return; }
    along(s.paths[tr.key], tr.u, _v); s.tracer.position.copy(_v);
    if (k === 'bil') {
      const a = formOf(tr.prevForm).c, b = formOf(tr.form).c, f = n.step ? 1 : clamp01(tr.u / 0.3);
      _c.setHex(a).lerp(_c2.setHex(b), f); s.trMat.color.copy(_c); s.trMat.emissive.copy(_c);
      s.shell.visible = tr.form === 'ucb' && (tr.key === 'transport' || (tr.key === 'enter' && tr.u < 0.35) || (tr.key === 'split' && tr.u > 0.75));
    } else s.shell.visible = false;
  }

  // ---- etiketler ----
  function labText(k, nar) { const L = LAB[k]; return L ? (nar && L[1] ? L[1] : L[0]) : esc(partOf(k)?.name_de || k); }
  function setLabels() {
    const k = sceneKind(), s = S[k]; if (!scene || !D || !s) { labels.set([]); return; }
    const W = p => s.g.localToWorld(p.clone()), mk = marks(), nar = narrow(), list = [];
    const mark = d => (d < 0 ? ' <b class="ch-x">✕</b>' : d > 0 ? ' <b class="ch-up">↑</b>' : '');
    const stepKeys = n.view === k && n.step ? STEP_HL[n.step] || [] : [];
    for (const [key, a] of Object.entries(s.parts)) {
      if (!partOf(key)) continue;
      const on = n.part === key || stepKeys.includes(key);
      list.push({ text: `<span data-mk="${key}">${labText(key, nar)}${mark(mk[key] || 0)}</span>`, p: W(a.lp), at: W(a.at), align: a.align || '',
        cls: 'mk xpick' + (on ? ' on' : mk[key] ? ' bl-tg' : '') });
    }
    for (const d of s.dims(nar)) list.push({ ...d, p: W(d.p) });
    labels.set(list);
  }
  // paneldeki canlı satır ve halkadaki imleç
  function updateLive() {
    const live = document.getElementById('bl-live'); if (!live) return;
    const k = sceneKind(), key = k + n.view + (n.t * 10 | 0); if (key === n.liveKey) return; n.liveKey = key;
    if (n.view === 'mod') return;
    const tr = tracer(k); if (!tr) return;
    const where = tr.step.where ? ` · ${esc(tr.step.where)}` : '', what = k === 'bil' ? ` · ${formOf(tr.form).de}` : tr.amount ? ` · ${esc(tr.amount)}` : '';
    live.innerHTML = `Schritt ${tr.i + 1}/${tr.n}${where}${what}`;
    const R = maps.ring, dot = document.getElementById('bl-rdot');
    if (R && dot && k === 'acid') { const a = R.ang(tr.i) + (R.ang(tr.i + 1) - R.ang(tr.i)) * tr.u; dot.setAttribute('cx', f1(R.cx + R.R * Math.cos(a))); dot.setAttribute('cy', f1(R.cy + R.R * Math.sin(a))); }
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
    const b = new THREE.Box3(), pad = narrow() ? 2.2 : 2.3;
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
    return true;                                              // noktalar sürekli akar
  }

  // ======================================================================================================
  // --- laboratuvar tablosu ve halka (SVG) ---
  // Laboratuvar tablosu: serumda indirekt ve direkt bilirubin (norm katı, log ölçek), idrarda bilirubin ve ürobilinojen,
  // dışkı rengi. cmp: etkinin değerleri normalle karşılaştırılır (normal çubuk kesik kutu; idrar ve dışkıda iki sütun)
  function labSVG(lab, cmp) {
    const x0 = 110, xw = 120, RB = 24, RS = 22, yb = 16, ys = yb + 2 * RB + 30 + (cmp ? 12 : 0);
    const fx = f => x0 + xw * Math.log(f / 0.6) / Math.log(16 / 0.6);
    let s = txt(4, 10, 'Serum: Vielfaches der Norm (log)', 'bl-ax') + (cmp ? `<rect class="bl-norm" x="204" y="3" width="12" height="7"></rect>` + txt(220, 10, 'normal', 'bl-ax') : '');
    for (const [f, t] of [[1, 'Norm'], [3.5, '3–4×'], [12, '≥10×']]) s += vl(fx(f), yb - 2, yb + 2 * RB - 2) + txt(fx(f), yb + 2 * RB + 8, t, 'bl-ax', 'middle');
    LAB_ROWS.slice(0, 2).forEach(([k, a, b], i) => {
      const y = yb + i * RB, v = lab[k], chg = cmp && v !== NORMAL_LAB[k], col = hex(k === 'ucb' ? FORM.ucb.c : FORM.cb.c);
      s += `<g class="bl-row" data-row="${k}" data-v="${v}" data-n="${NORMAL_LAB[k]}">` + txt(4, y + 9, a, 'bl-lb') + txt(4, y + 19, b, 'bl-sl');
      s += `<rect class="bl-bar" x="${x0}" y="${f1(y + 3)}" width="${f1(fx(FOLD[v]) - x0)}" height="10" style="fill:${col}"></rect>`;
      if (cmp) s += `<rect class="bl-norm" x="${x0}" y="${f1(y + 1)}" width="${f1(fx(1) - x0)}" height="14"></rect>`;
      s += txt(256, y + 21, FOLD_DE[v], chg ? 'bl-val bl-chg' : 'bl-val', 'end') + '</g>';
    });
    s += `<line class="bl-sep" x1="4" x2="256" y1="${f1(ys - (cmp ? 22 : 10))}" y2="${f1(ys - (cmp ? 22 : 10))}"></line>`;
    const cN = 118, cE = 188;
    if (cmp) s += txt(cN, ys - 6, 'normal', 'bl-ax') + txt(cE, ys - 6, 'Befund', 'bl-ax bl-k');
    const sym = (f, v, x, y, pale) => {
      const o = pale ? ' bl-npale' : '';
      if (f === 'urine_bili') return `<circle class="bl-sym${o}" cx="${x + 6}" cy="${f1(y + 8)}" r="6.5" style="fill:${hex(URINE[v][0])}"></circle>` + txt(x + 6, y + 11.5, URINE[v][1], 'bl-symt' + (v === 'pos' ? ' w' : ''), 'middle') + txt(x + 16, y + 11.5, URINE[v][2], pale ? 'bl-ax' : 'bl-k');
      if (f === 'urine_ubg') return `<circle class="bl-sym${o}" cx="${x + 6}" cy="${f1(y + 8)}" r="6.5" style="fill:#3a4250"></circle>` + txt(x + 6, y + 11.5, UBG[v][0], 'bl-symt w', 'middle') + txt(x + 16, y + 11.5, UBG[v][1], pale ? 'bl-ax' : 'bl-k');
      return `<ellipse class="bl-sym${o}" cx="${x + 6}" cy="${f1(y + 8)}" rx="7.5" ry="5.5" style="fill:${hex(STOOL[v][0])}"></ellipse>` + txt(x + 17, y + 11.5, STOOL[v][1], pale ? 'bl-ax' : 'bl-k');
    };
    LAB_ROWS.slice(2).forEach(([k, a, b], i) => {
      const y = ys + i * RS, v = lab[k], chg = cmp && v !== NORMAL_LAB[k];
      s += `<g class="bl-row" data-row="${k}" data-v="${v}" data-n="${NORMAL_LAB[k]}">` + txt(4, y + 8, a, 'bl-lb') + txt(4, y + 18, b, 'bl-sl');
      if (cmp) s += sym(k, NORMAL_LAB[k], cN, y, true) + `<g class="${chg ? 'bl-chgs' : ''}">${sym(k, v, cE, y, false)}</g>`;
      else s += sym(k, v, cN, y, false);
      s += '</g>';
    });
    const H = ys + 3 * RS + 2;
    return `<svg id="bl-lab" class="bl-plot" viewBox="0 0 260 ${H}" aria-label="Laborkonstellation">${s}</svg>`;
  }
  // Enterohepatik halka: altı yay (cycle adımları; tıklanır), yön okları, sentez ve kayıp okları, FGF19 kirişi, ortada havuz
  function ringSVG(o = {}) {
    const L = arr('cycle'), N = L.length || 6, cx = 166, cy = 84, R = 56;
    const ang = i => (-150 + 360 / N * i) * Math.PI / 180, pt = (a, r = R) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    maps.ring = { cx, cy, R, ang };
    const M = o.M || {}, tg = o.tg || {}, mark = d => (d < 0 ? ' <tspan class="bl-x">✕</tspan>' : d > 0 ? ' <tspan class="bl-u">↑</tspan>' : '');
    const arcT = {}; for (const [k, d] of Object.entries(tg)) for (const a of ARC_OF[k] || []) arcT[a] = arcT[a] || d;
    let s = '';
    L.forEach((x, i) => {
      const a0 = ang(i) + 0.05, a1 = ang(i + 1) - 0.05, [x0, y0] = pt(a0), [x1, y1] = pt(a1), d = arcT[x.key] || 0;
      const cls = 'bl-arc' + (o.sel === x.key ? ' on' : '') + (d ? (d < 0 ? ' tx' : ' tu') : '');
      s += `<path class="${cls}" data-blc="${esc(x.key)}" d="M${f1(x0)},${f1(y0)} A${R},${R} 0 0 1 ${f1(x1)},${f1(y1)}" style="stroke:${hex(CYC_COL[i % 6])}"><title>${esc(x.de)}</title></path>`;
      const [ax, ay] = pt(a1 + 0.02), tx = -Math.sin(a1), ty = Math.cos(a1);
      s += `<path class="bl-dir" d="M${f1(ax + tx * 4)},${f1(ay + ty * 4)} L${f1(ax - tx * 2 + Math.cos(a1) * 4)},${f1(ay - ty * 2 + Math.sin(a1) * 4)} L${f1(ax - tx * 2 - Math.cos(a1) * 4)},${f1(ay - ty * 2 - Math.sin(a1) * 4)} z"></path>`;
      const am = (ang(i) + ang(i + 1)) / 2, [lx, ly] = pt(am, R + 14), c = Math.cos(am), w = String(x.where || '');
      const name = w && w.length <= 14 ? w : CYC_SHORT[i] || x.key;
      s += `<text class="bl-k bl-cl${o.sel === x.key ? ' on' : ''}" data-blc="${esc(x.key)}" x="${f1(lx)}" y="${f1(ly + 3)}" text-anchor="${c < -0.3 ? 'end' : c > 0.3 ? 'start' : 'middle'}">${esc(name)}${mark(d)}</text>`;
    });
    // sentez oku (sol üst) ve kayıp oku (sol alt): kalınlık × normal; karşılaştırmada normal kesik
    const syn = M.synth ?? 1, loss = M.loss ?? 1, [sx, sy] = pt(-140 * Math.PI / 180, R + 6), [lx0, ly0] = pt(150 * Math.PI / 180, R + 6);
    if (o.cmp && syn !== 1) s += arrow(sx - 46, sy - 18, sx, sy, 1.6, 'bl-flow bl-nf');
    s += arrow(sx - 46, sy - 18, sx, sy, 1.6 * syn, 'bl-flow syn' + (arcT.syn ? (arcT.syn < 0 ? ' tx' : ' tu') : ''));
    s += txt(4, sy - 22, `Neusynthese${mark(arcT.syn || 0)}`, 'bl-k') + txt(4, sy - 12, 'aus Cholesterin', 'bl-ax');
    if (o.cmp && loss !== 1) s += arrow(lx0, ly0, lx0 - 46, ly0 + 20, 1.6, 'bl-flow bl-nf');
    s += arrow(lx0, ly0, lx0 - 46, ly0 + 20, 1.6 * loss, 'bl-flow loss' + (arcT.loss ? (arcT.loss < 0 ? ' tx' : ' tu') : ''));
    s += txt(4, ly0 + 34, `Verlust (Stuhl)${mark(arcT.loss || 0)}`, 'bl-k') + txt(4, ly0 + 44, NUM.loss, 'bl-ax');
    // FGF19 kirişi (ileum ⊣ CYP7A1)
    { const [fx0, fy0] = pt(132 * Math.PI / 180, R - 12), [fx1, fy1] = pt(-132 * Math.PI / 180, R - 12), d = arcT.fxr || 0;
      s += `<g class="bl-fxr${d ? (d < 0 ? ' tx' : ' tu') : ''}"><line x1="${f1(fx0)}" y1="${f1(fy0)}" x2="${f1(fx1)}" y2="${f1(fy1 + 3)}"></line><line x1="${f1(fx1 - 6)}" y1="${f1(fy1 + 3)}" x2="${f1(fx1 + 6)}" y2="${f1(fy1 + 3)}"></line>`
        + `<text x="${f1(fx0 - 4)}" y="${f1(cy)}" text-anchor="middle" transform="rotate(-90 ${f1(fx0 - 4)} ${f1(cy)})">FGF19 ⊣ CYP7A1${mark(d)}</text></g>`; }
    // ortada havuz
    const tx0 = cx + 13;
    s += txt(tx0, cy - 15, 'Pool', 'bl-ax', 'middle') + txt(tx0, cy - 3, NUM.pool, 'bl-k bl-big', 'middle') + txt(tx0, cy + 10, `${NUM.cycles.replace('ca. ', '').replace(' / Tag', '')}× / Tag`, 'bl-k', 'middle') + txt(tx0, cy + 22, `${NUM.reabs} zurück`, 'bl-ax', 'middle');
    s += `<circle id="bl-rdot" class="bl-dot" r="3.4" cx="${f1(pt(ang(0))[0])}" cy="${f1(pt(ang(0))[1])}"></circle>`;
    return `<svg id="bl-ring" class="bl-plot" viewBox="0 0 300 172" aria-label="Enterohepatischer Kreislauf">${s}</svg>`;
  }
  const formLegend = () => `<div class="ch-legend bl-forms" lang="de">${Object.values(FORM).map(f => `<span><i class="sw" style="background:${hex(f.c)}"></i>${f.de}</span>`).join('')}</div>`;

  // ======================================================================================================
  // --- panel ---
  const facts_ = (a, cls = '') => (a?.length ? `<ul class="mk-facts ${cls}" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  const sub = (title, body) => (body ? `<div class="ch-sub" lang="de">${title}</div>${body}` : '');
  const sw = c => `<span class="sw" style="background:${hex(c)}"></span>`;
  function itemHTML(x) {
    const on = n.part === x.key;
    return `<div class="mk-item${on ? ' on' : ''}" data-blp="${esc(x.key)}">
      <div class="mk-h"${on ? ` data-bla="close" title="${tx('Kapat', 'Close')}"` : ''}><b lang="de">${esc(x.name_de || x.key)}</b>${x.value ? `<small lang="de">${esc(x.value)}</small>` : ''}</div>
      ${on ? `<p data-content>${esc(x.tr || '')}</p>${facts_(x.facts_de)}${x.tip ? `<div class="tip" data-content>${esc(x.tip)}</div>` : ''}` : ''}</div>`;
  }
  const listHTML = g => { const t = PART_GROUPS.find(p => p[0] === g)[1]; return `<div class="ch-title" lang="de">${t}</div><div class="mk-list">${arr(g).map(itemHTML).join('')}</div>`; };
  const valuesHTML = () => (arr('values').length ? `<details class="mk-more"><summary lang="de">Kennwerte: Bilirubin und Galle</summary>
      <table class="cnfacts mk-clin">${arr('values').map(r => `<tr><td lang="de">${esc(r.de)}</td><td><b lang="de">${esc(r.value)}</b>${r.tr ? `<br><small data-content>${esc(r.tr)}</small>` : ''}</td></tr>`).join('')}</table></details>` : '');
  const ctlHTML = () => `<div class="hc-ctl"><button data-bla="play" id="bl-play" class="${n.playing ? 'active' : ''}" title="${tx('Oynat / durdur', 'Play / pause')}">${n.playing ? tx('❚❚ Durdur', '❚❚ Pause') : tx('▶ Oynat', '▶ Play')}</button><span id="bl-live" class="hc-time" lang="de"></span></div>`;
  const stepNav = (L, i) => `<div class="hc-ctl"><button data-bla="prev"${i <= 0 ? ' disabled' : ''}>${tx('◀ Önceki', '◀ Previous')}</button><button data-bla="next"${i >= L.length - 1 ? ' disabled' : ''}>${tx('Sonraki ▶', 'Next ▶')}</button></div>`;
  function bilHTML() {
    const L = arr('path'), s = stepOf(n.step, 'bil'), i = L.findIndex(x => x.key === n.step);
    return `${ctlHTML()}<div class="ch-plotbox">${labSVG(NORMAL_LAB, false)}</div>
      <p class="ch-note" lang="de">Gesamtbilirubin ${NUM.total} · direkt ${NUM.direct} · Sklerenikterus ${NUM.sclera} · Bildung ${NUM.make} · Erythrozyten ${NUM.rbc}</p>
      <div class="ch-title" lang="de">${esc(D.title_de || '')}</div>
      <div class="ch-title" lang="de">Weg des Bilirubins</div>${formLegend()}
      <ol class="flowlist ch-steps bl-steps">${L.map(x => `<li data-bls="${esc(x.key)}" class="${n.step === x.key ? 'on' : ''}" lang="de">${sw(formOf(x.form).c)}${esc(x.de)}${x.where ? ` <small>${esc(x.where)}</small>` : ''}</li>`).join('')}</ol>
      ${s ? `<div class="ch-card bl-stepcard"><b lang="de">${esc(s.de)}</b><div class="ch-ex" lang="de">${esc(s.where || '')} · Form: ${sw(formOf(s.form).c)}${formOf(s.form).de}</div><p data-content>${esc(s.tr || '')}</p>${s.tip ? `<div class="tip" data-content>${esc(s.tip)}</div>` : ''}</div>${stepNav(L, i)}`
      : `<p class="htext dim small">${tx('Bir adım seç: bilirubinin yolu adım adım; sahnede molekül (beyaz halkalı küre) o adımda dolaşır, rengi bilirubinin o adımdaki biçimidir. Bir öğeye tıkla (listeden, etiketten ya da 3B alandan); dalak ve kan damarı da adımlarını seçer.',
        'Pick a step: the path of bilirubin step by step; in the scene the molecule (sphere with a white ring) moves through that step, and its color is the form of bilirubin at that step. Click an item (in the list, on a label or in the 3D view); the spleen and the blood vessel also select their steps.')}</p>`}
      ${listHTML('bilirubin')}${valuesHTML()}`;
  }
  function acidHTML() {
    const L = arr('cycle'), s = stepOf(n.step, 'acid'), i = L.findIndex(x => x.key === n.step);
    return `${ctlHTML()}<div class="ch-plotbox">${ringSVG({ sel: n.step })}</div>
      <p class="ch-note" lang="de">Galle ${NUM.bile} · Gallenblase ${NUM.gb} · Pool ${NUM.pool} · ${NUM.cycles} Zyklen · Rückresorption ${NUM.reabs} · Verlust = Neusynthese ${NUM.loss}</p>
      <div class="ch-title" lang="de">Enterohepatischer Kreislauf</div>
      <ol class="flowlist ch-steps bl-steps">${L.map((x, j) => `<li data-blc="${esc(x.key)}" class="${n.step === x.key ? 'on' : ''}" lang="de">${sw(CYC_COL[j % 6])}${esc(x.de)}${x.amount ? ` <small>${esc(x.amount)}</small>` : ''}</li>`).join('')}</ol>
      ${s ? `<div class="ch-card bl-stepcard"><b lang="de">${esc(s.de)}</b><div class="ch-ex" lang="de">${esc(s.where || '')}${s.amount ? ` · ${esc(s.amount)}` : ''}</div><p data-content>${esc(s.tr || '')}</p>${s.tip ? `<div class="tip" data-content>${esc(s.tip)}</div>` : ''}</div>${stepNav(L, i)}`
      : `<p class="htext dim small">${tx('Bir adım seç (listeden ya da halkanın yaylarından): safra asitleri halka boyunca akar, seçili adımın miktarı sahnede ve kartta. Bir öğeye tıkla (listeden, etiketten ya da 3B alandan); mide çıkışı "Mahlzeit" adımını seçer.',
        'Pick a step (in the list or on the arcs of the cycle): bile acids flow around the cycle, and the amount at the selected step is shown in the scene and on the card. Click an item (in the list, on a label or in the 3D view); the stomach outlet selects the "Mahlzeit" step.')}</p>`}
      ${listHTML('acids')}${valuesHTML()}`;
  }
  function modHTML() {
    const m = curMod(), g = m ? modGroup(m.key) : null, M = m ? MODS[m.key] || {} : {}, mk = marks();
    const btn = x => `<button data-blm="${esc(x.key)}" class="${n.mod === x.key ? 'on' : ''}" lang="de" title="${esc(x.de)}">${esc(btnName(x.de))}</button>`;
    const J = arr('jaundice'), rest = J.filter(x => !TYPES.includes(x.type));
    const groups = `<div class="ch-sub" lang="de">${MOD_GROUPS[0][1]}</div>${TYPES.map(ty => { const l = J.filter(x => x.type === ty); return l.length ? `<div class="bl-tyh" lang="de">${TYPE_HEAD[ty]}</div><div class="ch-mods">${l.map(btn).join('')}</div>` : ''; }).join('')}${rest.length ? `<div class="ch-mods">${rest.map(btn).join('')}</div>` : ''}
      <div class="ch-sub" lang="de">${MOD_GROUPS[1][1]}</div><div class="ch-mods">${arr('bileacid').map(btn).join('')}</div>`;
    if (!m) return `${groups}<p class="htext dim">${tx('Bir etki seç: hedefi sahnede işaretlenir (✕ azalır / bozulur, ↑ artar). İkterde laboratuvar tablosu normal değerlerle (kesik çizgi, "normal" sütunu) karşılaştırılır; safra asidi bozukluklarında halkada kesilen ya da artan kol işaretlenir.',
      'Pick an influence: its target is marked in the scene (✕ reduced / impaired, ↑ increased). For jaundice the lab table is compared with normal values (dashed line, "normal" column); for bile acid disorders the cycle marks the interrupted or increased limb.')}</p>`;
    const chip = ([k, d]) => { const x = partOf(k), q = markQ(k); return `<button class="ch-chip bl-chip${n.part === k ? ' on' : ''}" data-blp="${esc(k)}" lang="de">${esc(x?.name_de || k)} <b class="${d < 0 ? 'ch-x' : 'ch-up'}">${d < 0 ? '✕' : '↑'}</b>${q ? ` <small>${esc(q)}</small>` : ''}</button>`; };
    const card = body => `<div class="ch-card"><b lang="de">${esc(m.de)}</b><p data-content>${esc(m.tr || '')}</p>${M.note ? `<p class="ch-note" data-content>${esc(M.note)}</p>` : ''}${body}
        ${sub('Angriffspunkt', Object.keys(mk).length ? `<div class="ch-chips">${Object.entries(mk).map(chip).join('')}</div>` : '')}
        <p class="ch-note" lang="de">✕ vermindert / gestört · ↑ erhöht / gesteigert</p>
        ${m.tip ? `<div class="tip" data-content>${esc(m.tip)}</div>` : ''}</div>`;
    const partCard = n.part && partOf(n.part) ? `<div class="mk-list bl-partcard">${itemHTML(partOf(n.part))}</div>` : '';
    if (g === 'jaundice') {
      const ty = TYPES.includes(m.type) ? m.type : null;
      return `${groups}${ctlHTML()}
        <div class="bl-typebar">${ty ? `<span class="chip bl-type ${ty}" lang="de">${TYPE_DE[ty]}</span>` : ''}<small lang="de">Ikterus · Laborkonstellation</small></div>
        <div class="ch-plotbox">${labSVG(labOf(m), true)}</div>
        ${card(`${sub('Labor', facts_(m.lab_de))}${sub('Klinik', facts_(m.clinic_de))}`)}${partCard}`;
    }
    return `${groups}${ctlHTML()}<div class="ch-plotbox">${ringSVG({ cmp: true, M, tg: mk })}</div>
      <div class="ch-legend bl-legend" lang="de"><i class="n"></i><span>normal</span><i class="x"></i><span>✕ vermindert</span><i class="u"></i><span>↑ erhöht</span></div>
      ${card(sub('Mechanismus und Folgen', facts_(m.effect_de)))}${partCard}`;
  }
  function html() {
    if (!D) return `<p class="htext dim">${failed ? `${tx('Bu sekmenin verisi yüklenemedi.', 'Could not load the data for this tab.')} <button class="btnlink" data-bla="retry">${tx('Yeniden dene', 'Retry')}</button>` : tx('Yükleniyor…', 'Loading…')}</p>`;
    n.liveKey = '';
    for (const k of Object.keys(maps)) delete maps[k];
    const views = `<div class="seg small ch-views">${VIEWS.map(([k, t]) => `<button data-blv="${k}" class="${n.view === k ? 'active' : ''}" lang="de">${t}</button>`).join('')}</div>`;
    const chips = `<div class="chips"><span class="chip" title="${tx('Sahne koddan çizilmiş bir şemadır, ölçek gerçek değildir. Laboratuvar tablosu ve halka ders kitabı biçimindedir (şematik değerler), ölçüm değildir.',
      'The scene is a diagram drawn in code, not to scale. The lab table and the cycle are textbook shapes (schematic values), not measurements.')}">${tx('Şematik çizim ve tablo: ölçüm değil', 'Schematic drawing and table, not a measurement')}</span>${D.placeholder ? `<span class="chip dim">${tx('Geçici içerik (yer tutucu)', 'Temporary content (placeholder)')}</span>` : ''}</div>`;
    const body = n.view === 'bil' ? bilHTML() : n.view === 'acid' ? acidHTML() : modHTML();
    return `${views}${chips}${body}`;
  }

  // --- seçim ---
  function selectPart(k, scroll = false) {
    if (!partOf(k)) return;
    if (n.view === 'mod') n.part = n.part === k ? null : k;
    else { const v = kindOf(k); if (v !== n.view) { n.view = v; n.step = null; n.part = k; } else n.part = n.part === k ? null : k; }
    update();
    if (scroll && n.part) document.getElementById('info')?.querySelector(n.view === 'mod' ? '.bl-partcard' : '.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }
  function pickStep(k) { if (!stepOf(k)) return; n.step = n.step === k ? null : k; n.part = null; update(); }
  function pickKey(k, scroll) {
    if (partOf(k)) { selectPart(k, scroll); return true; }
    if (n.view !== 'mod' && stepOf(k)) { pickStep(k); return true; }
    return false;
  }
  function setView(v) { if (v === n.view || !VIEWS.some(([x]) => x === v)) return; n.view = v; n.part = null; n.step = null; update(); }
  function click(e) {
    const t = e.target.closest('[data-bla],[data-blv],[data-blp],[data-bls],[data-blc],[data-blm]'); if (!t) return false;
    if (t.dataset.bla === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    const d = t.dataset;
    if (d.bla === 'close') { n.part = null; update(); }
    else if (d.bla === 'play') { n.playing = !n.playing; n.last = performance.now(); refresh(); }
    else if (d.bla === 'prev' || d.bla === 'next') { const L = stepList(n.view), i = L.findIndex(x => x.key === n.step) + (d.bla === 'next' ? 1 : -1); if (L[i]) { n.step = null; pickStep(L[i].key); } }
    else if (d.blv) setView(d.blv);
    else if (d.blp) { if (n.part === d.blp && t.classList.contains('mk-item')) return true; selectPart(d.blp); }
    else if (d.bls || d.blc) pickStep(d.bls || d.blc);
    else if (d.blm) { n.mod = n.mod === d.blm ? null : d.blm; n.part = null; update(); }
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
    const h = pick(scene, x, y); if (!h) return false;
    return pickKey(h.key, true);
  }
  function highlight() {
    if (!D || !scene?.visible) return [];
    const s = S[sceneKind()]; if (!s) return [];
    if (n.part && s.parts[n.part]) return meshesOf(s.g, n.part);
    if (n.view !== 'mod' && n.step) return (STEP_HL[n.step] || []).flatMap(k => meshesOf(s.g, k));
    if (n.view === 'mod') return Object.keys(marks()).flatMap(k => (s.parts[k] ? meshesOf(s.g, k) : []));
    return [];
  }

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, setPart, spec,
    // test ve hata ayıklama için (window.__anatomi.micro.physio)
    get data() { return D; }, get state() { return n; }, get group() { return scene; },
    probe(x, y) { return scene ? pick(scene, x, y)?.key || null : null; },
    seek(t) { n.playing = false; n.t = +t || 0; n.liveKey = ''; animate(); updateLive(); },
    info() { const k = D ? sceneKind() : null, s = k ? S[k] : null; return { view: n.view, scene: k, narrow: narrow(), parts: s ? Object.keys(s.parts).filter(q => partOf(q)) : [], marks: marks(), steps: k ? STEP_OBJ[k] : [] }; },
    model() {
      const k = D ? sceneKind() : null, m = curMod(), lab = curLab(), tr = k ? tracer(k) : null;
      return { scene: k, lab, normal: { ...NORMAL_LAB }, fold: { ucb: FOLD[lab.ucb], cb: FOLD[lab.cb] }, type: m?.type || null,
        at: tr ? { step: tr.key, i: tr.i, u: tr.u, form: tr.form, amount: tr.amount, color: '#' + S[k].trMat.color.getHexString(), want: k === 'bil' ? hex(formOf(tr.form).c) : null, shell: S[k].shell.visible } : null, flags: Object.fromEntries(Object.entries(flags()).filter(([q]) => q !== 't' && q !== 'note')), flows: k && S[k] ? { ...S[k].flowCount } : {} };
    },
  };
}
