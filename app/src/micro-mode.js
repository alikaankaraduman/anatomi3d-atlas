// "Mikro" çalışma modu: kendi çalışma modu olmayan organların mikroskobik anatomisi (Histologie): prostat, böbrek, akciğer,
// karaciğer ve sindirim kanalı; yeni bir organ ORGANS tablosuna bir satır ve bir sahne dosyasıyla eklenir (kalbin ve
// beynin Mikro sekmeleri kendi modlarındadır: heart-micro.js, brain.js). Görünümün kendisi micro-view.js'tir: şematik 3B
// basamaklar, metinler, sorular, gerçek preparat fotoğrafları.
// Sağ panel: "Mikro (histoloji)" çipi, organ seçici (birden çok organ varsa), organ başlığı, sekmeler:
//  - Mikro: basamaklar (micro-view.js). İlk basamakta, geniş ekranda organ ve yakın komşuları saydam olarak sahnenin
//    yanında durur, organın üstündeki büyüteç halkasından sahneye iki çizgi gider.
//  - organa özel ek sekme (ORGANS satırında `physio`; böbrekte "Nefron": kidney-nephron.js, akciğerde "Solunum":
//    lung-breath.js, karaciğerde "Safra": liver-bile.js, sindirim kanalında "Sindirim": gut-digest.js): organın fizyolojisi, kalp
//    modunun "Kanallar" sekmesi gibi kendi şematik sahnesi ve paneliyle. Mikro ile Test arasında durur.
//  - Test: yalnız bilgi soruları (study.js createStudyQuiz, factsOnly); ek sekmesi olan organda iki soru havuzu tek
//    testte, konu süzgeciyle (Histologie | ek sekmenin konusu). 3B görünümde organ ve komşuları saydam bağlam.
// Mod izole görünümle yaşar (state.primary = { type: 'micro' }): izolasyondan çıkılınca (Esc, "Çık") sahneler ve etiketler
// kaldırılır (sync). Organ yalnız bir bedende varsa (prostat: erkek) moda girilirken o bedene geçilir ve bildirilir; iki
// bedende de olan organda (böbrek, akciğer, karaciğer, sindirim kanalı) beden değişince mod açık kalır, komşu kayıtları yeni
// bedene göre yenilenir.
// Derin bağlantı: #m=micro:<organ>[:basamak[:preparat]], #m=micro:<organ>:quiz, ek sekme için
// #m=micro:<organ>:<ek sekme anahtarı>[:<sekmenin kendi alt adresi>] (böbrek: #m=micro:kidney:nephron[:görünüm[:anahtar]],
// akciğer: #m=micro:lung:resp[:görünüm[:anahtar]], karaciğer: #m=micro:liver:bili[:görünüm[:anahtar]], sindirim kanalı:
// #m=micro:gut:digest[:görünüm[:anahtar]]).
// Bir basamak anahtarı bir sekme anahtarıyla aynıysa (böbreğin `nephron` basamağı ve "Nefron" sekmesi) yalın bağlantı
// SEKMEYİ açar; basamağın adresi açık biçimdedir: #m=micro:<organ>:micro:<basamak>[:preparat] (her basamak için geçerli,
// mod yalnız çakışmada bu biçimi yazar).
import * as THREE from 'three';
import { esc, SEX, SIDE } from './text.js';
import { tx } from './uilang.js';
import { tint, nameIndex, centerOf, anchorOf, isExploded, createLabels, createStudyQuiz } from './study.js';
import { createMicroView } from './micro-view.js';
import * as PROSTATE from './micro-scenes-prostate.js';
import * as KIDNEY from './micro-scenes-kidney.js';
import { createNephron } from './kidney-nephron.js';
import * as LUNG from './micro-scenes-lung.js';
import { createBreath } from './lung-breath.js';
import * as LIVER from './micro-scenes-liver.js';
import { createBile } from './liver-bile.js';
import * as GUT from './micro-scenes-gut.js';
import { createDigest } from './gut-digest.js';

// Organlar. Bir organ:
//  - title (Türkçe), la, short (Araçlar > Çalışma modları düğmesi), hint (düğmenin ve kart düğmesinin ipucu)
//  - sw: organ seçicideki kısa ad (verilmezse title; beş organ 375 px'te ve İngilizcede tek satıra sığmalı)
//  - sex: organ yalnız bu bedende varsa ('m' | 'f'); sys: gereken sistemler (yüklenmemişse önce yüklenir)
//  - side: çift organda modun kullandığı yan ('l' | 'r'; kayıtların yan alanı meta'da `sd`): parts / near / far adlarının
//    yalnız bu yandaki (ve yansız) kayıtları alınır; büyüteç, kadraj ve saydam bağlam tek organa göre hesaplanır. Bilgi
//    kartındaki "Mikro" düğmesi iki yanın kartında da çıkar.
//  - parts: organın kendisi (model adları): büyüteç halkası bunun üstüne konur, bilgi kartında "Mikro" düğmesi çıkar
//  - card: bilgi kartında "Mikro" düğmesinin çıktığı model adları (verilmezse parts; akciğerde iki akciğerin beş lobu: mod
//    yine kendi yanını gösterir; karaciğerde "Liver", sekiz segment ve safra kesesi)
//  - near: ilk basamakta organla birlikte saydam görünen ve kadraja giren yakın komşular
//  - far: saydam görünen ama kadraja girmeyen uzun komşular (ör. üretra, üreter)
//  - dataUrl, slidesUrl (dosya yoksa preparat düğmeleri çıkmaz), scenes: sahne dosyası ({ SCENES, LAB, DRAWN })
//  - lens: büyüteç halkasının yeri, organın ortasından şu yöndeki en yakın yüzey noktası (cm; model: +x bedenin solu);
//    lensR: halkanın yarıçapı (cm; varsayılan 0,55); beside: ilk basamağın organın yanındaki yerleşimi { gap, scale, dx }
//    (micro-view.js; varsayılan gap 3 cm, scale 1,35; büyük organda (akciğer) sahne daha çok büyütülür)
//  - physio: organa özel ek sekme { key (sekme ve adres anahtarı), label (sekme yazısı), cat (sorularının kategorisi;
//    testlang 'cat.<cat>'), create(opts) }. create şu nesneyi döndürür (heart-channels.js createChannels ile aynı biçim;
//    mod bu yöntemleri micro-view örneğiyle aynı yerlerde çağırır): { data (getter), load(): Promise, apply(), detach(),
//    leave(), frame(), tick(now): boolean, html(): string, click(e): boolean, pickAt(x, y): boolean, highlight(): Mesh[],
//    setPart(spec), spec(): string }. opts = { stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, ctx }
//    (ctx: micro-view'a verilenle aynı nesne; facts: Test sekmesinin soru dizisi, veri gelince sorular buna eklenir).
//    Ayrıntılı sözleşme: kidney-nephron.js, lung-breath.js, liver-bile.js ve gut-digest.js başında.
// Prostatın komşuları: mesane, üretra, vesiculae seminales, ductus ejaculatorii (rektum modelde yok).
// Böbrek: mod yalnız SOL böbreği kullanır (sol renal pelvis ve sol böbrek üstü bezi yakın, sol üreter uzak komşu); damar
// sistemi gerekmez. Büyüteç böbreğin yan (lateral) yüzündedir, sahne böbreğin solunda (ekranda sağında) durur.
// Akciğer: mod yalnız SOL akciğeri kullanır: modelde "Superior / Inferior lobe of left lung" (adlar zaten sol, kayıtların
// yan alanı yok; side: 'l' paneldeki "Sol" çipi içindir), yakın komşular sol ana bronş, sol lob bronşları ve sol segment
// bronşları, uzak komşu trakea; yalnız organ sistemi. Büyüteç akciğerin yan (kostal, +x) yüzündedir, sahne akciğerin
// +x yanında durur ve organın boyuna göre 2 kat büyütülür. Bilgi kartındaki düğme iki akciğerin beş lobunda da çıkar.
// Karaciğer: tek organ (yan yok), iki bedende de; Mikro (histoloji) ve "Safra" ek sekmesi (`bili`: bilirubin, safra
// asitleri, ikter; liver-bile.js).
// Modelde "Liver" bütün organdır, sekiz segment ("… segment of liver (I)" … "(VIII)") onun yüzeyini paylaşan ayrı
// parçalardır: mod yalnız "Liver"ı kullanır (segmentler izolasyonda gizli kalır, saydam iki kat yüzey olmasın); yakın
// komşular safra kesesi ve koledok (organ sistemi). Damarlar (V. portae, A. hepatica propria, Vv. hepaticae) damar
// sistemindedir: moda girmez (telefonda fazladan sistem yüklenmesin). Büyüteç karaciğerin ön-alt yüzünde (sol lobun ön
// yüzü, III. segment, alt kenarın hemen üstü), sahne karaciğerin +x kenarının 3 cm ötesinde, 2 kat büyütülmüş. Bilgi
// kartındaki düğme "Liver", sekiz segment ve safra kesesinin kartında çıkar.
// Sindirim kanalı (gut): bir organ değil, bir organ dizisi; iki bedende de, yan yok, yalnız organ sistemi. Mikro (histoloji:
// duvar, mide, ince bağırsak, kolon, pankreas, hastalıklar) ve "Sindirim" ek sekmesi (`digest`: mide asidi, enzimler,
// emilim, etkiler; gut-digest.js). Büyüteç MİDENİN sol (+x, büyük kurvatur) yüzündedir: `parts` yalnız "Stomach" (belirgin
// renkte), öbür bölümler yakın komşu (saydam, kadrajda): "Duodenum", "Jejunum" (modelde ince bağırsak yumağının tamamı bu
// addadır: "Ileum" kaydı yok), kolonun dört bölümü ("Cecum" ve "Rectum" kaydı yok), apendiks ve pankreas; özofagus
// ("Oesophagus": modeldeki yazım) uzun olduğu için uzak komşu. "Sigmoid colon" bedene göre ayrı kayıttır (beden değişince
// yenilenir). Omentum ve mezolar ayrı kayıtlardır, izolasyonda gizli kalır. Basamağa göre ayrı bölüm vurgulanmaz (organ
// yalnız ilk basamakta görünür: micro-view.js); sahne kanalın +x kenarının 4 cm ötesinde, 4,5 kat büyütülmüş (kanal 42 cm
// boyunda; 3 katta duvar kesiti ve içindeki yazılar 1400x900'de çok küçük kalıyordu, 5 katta kolona değiyor). Bilgi
// kartındaki düğme bu bölümlerin hepsinin kartında çıkar.
const GUT_PARTS = ['Duodenum', 'Jejunum', 'Ascending colon', 'Transverse colon', 'Descending colon', 'Sigmoid colon', 'Vermiform appendix', 'Pancreas'];
const LIVER_SEGMENTS = ['Posterior segment of liver (I)', 'Left posterior lateral segment of liver (II)', 'Left anterior lateral segment of liver (III)',
  'Left medial segment of liver (IV)', 'Anterior medial segment of liver (V)', 'Anterior lateral segment of liver (VI)', 'Posterior lateral segment of liver (VII)',
  'Posterior medial segment of liver (VIII)'];
const LEFT_SEGMENTAL = ['Apicoposterior segmental bronchus of left lung (BI+BII)', 'Anterior segmental bronchus of left lung (BIII)',
  'Superior lingular segmental bronchus of left lung (BIV)', 'Inferior lingular segmental bronchus of left lung (BV)', 'Superior segmental bronchus of left lung (BVI)',
  'Anteromedial basal segmental bronchus of left lung', 'Medial basal segmental bronchus of left lung (BVII)', 'Anterior basal segmental bronchus of left lung (BVIII)',
  'Lateral basal segmental bronchus of left lung (BIX)', 'Posterior basal segmental bronchus of left lung (BX)'];
export const ORGANS = {
  prostate: {
    title: tx('Prostat', 'Prostate'), la: 'Prostata', short: tx('Prostat (mikro)', 'Prostate (micro)'),
    hint: tx('Prostatın mikroskobik anatomisi: McNeal bölgeleri, bezler ve stroma, bez epiteli, BPH ve karsinom, test',
      'Microscopic anatomy of the prostate: McNeal zones, glands and stroma, glandular epithelium, BPH and carcinoma, test'),
    sex: 'm', sys: ['organ'],
    parts: ['Prostate'], near: ['Urinary bladder', 'Seminal gland', 'Ejaculatory duct'], far: ['Urethra'],
    dataUrl: 'data/micro-prostate.json', slidesUrl: 'data/prostate-slides.json', scenes: PROSTATE,
    lens: [3, 0, 3], color: 0xe0907f, nearColor: 0xd9b9a8,
  },
  kidney: {
    title: tx('Böbrek', 'Kidney'), la: 'Ren', short: tx('Böbrek (mikro)', 'Kidney (micro)'),
    hint: tx('Böbreğin mikroskobik anatomisi: korteks ve medulla, nefron, böbrek cisimciği, filtrasyon bariyeri, tübül kesitleri, jukstaglomerüler aygıt; Nefron sekmesi: taşıyıcılar, idrarın yoğunlaştırılması, diüretikler; test',
      'Microscopic anatomy of the kidney: cortex and medulla, nephron, renal corpuscle, filtration barrier, tubule cross-sections, juxtaglomerular apparatus; Nephron tab: transporters, urine concentration, diuretics; test'),
    sys: ['organ'], side: 'l',
    parts: ['Kidney'], near: ['Renal pelvis', 'Suprarenal gland'], far: ['Ureter'],
    dataUrl: 'data/micro-kidney.json', slidesUrl: 'data/kidney-slides.json', scenes: KIDNEY,
    lens: [4, 0, 1], color: 0xc9705f, nearColor: 0xd9b9a8,
    physio: { key: 'nephron', label: tx('Nefron', 'Nephron'), cat: 'neph', create: createNephron },
  },
  lung: {
    title: tx('Akciğer', 'Lung'), la: 'Pulmo', short: tx('Akciğer (mikro)', 'Lung (micro)'),
    hint: tx('Akciğerin mikroskobik anatomisi: bronş ağacı, trakea ve bronş duvarı, bronşiyol ve asinus, alveol, kan-hava bariyeri, hastalıklar; Solunum sekmesi: solunum mekaniği ve akciğer hacimleri, gaz değişimi ve taşınması, klinik tablolar; test',
      'Microscopic anatomy of the lung: bronchial tree, tracheal and bronchial wall, bronchiole and acinus, alveolus, blood-air barrier, diseases; Respiration tab: respiratory mechanics and lung volumes, gas exchange and transport, clinical conditions; test'),
    sys: ['organ'], side: 'l',
    parts: ['Superior lobe of left lung', 'Inferior lobe of left lung'],
    near: ['Left main bronchus', 'Left superior lobar bronchus', 'Left inferior lobar bronchus', ...LEFT_SEGMENTAL], far: ['Trachea'],
    card: ['Superior lobe of left lung', 'Inferior lobe of left lung', 'Superior lobe of right lung', 'Middle lobe of right lung', 'Inferior lobe of right lung'],
    dataUrl: 'data/micro-lung.json', slidesUrl: 'data/lung-slides.json', scenes: LUNG,
    lens: [9, -2, 1], lensR: 1.1, beside: { gap: 3, scale: 2 }, color: 0xd98f95, nearColor: 0xd9b9a8,
    physio: { key: 'resp', label: tx('Solunum', 'Respiration'), cat: 'resp', create: createBreath },
  },
  liver: {
    title: tx('Karaciğer', 'Liver'), la: 'Hepar', short: tx('Karaciğer (mikro)', 'Liver (micro)'),
    hint: tx('Karaciğerin mikroskobik anatomisi: yapı, damarlar ve safra yolları, karaciğer lobülü ve asinus, sinüzoid ve Disse aralığı, hepatosit, safra yolları ve safra kesesi, hastalıklar; Safra sekmesi: bilirubin metabolizması, safra asitleri ve enterohepatik dolaşım, ikter türleri; test',
      'Microscopic anatomy of the liver: structure, vessels and bile ducts, liver lobule and acinus, sinusoid and space of Disse, hepatocyte, bile ducts and gallbladder, diseases; Bile tab: bilirubin metabolism, bile acids and enterohepatic circulation, types of jaundice; test'),
    sys: ['organ'],
    parts: ['Liver'], near: ['Gallbladder', 'Bile duct'], far: [],
    card: ['Liver', ...LIVER_SEGMENTS, 'Gallbladder'],
    dataUrl: 'data/micro-liver.json', slidesUrl: 'data/liver-slides.json', scenes: LIVER,
    lens: [4, -2, 9], lensR: 0.9, beside: { gap: 3, scale: 2 }, color: 0xb8684f, nearColor: 0xd9b9a8,
    physio: { key: 'bili', label: tx('Safra', 'Bile'), cat: 'bili', create: createBile },
  },
  gut: {
    title: tx('Sindirim kanalı', 'Digestive tract'), la: 'Tractus digestorius', short: tx('Sindirim (mikro)', 'Digestive tract (micro)'), sw: tx('Sindirim', 'Digestive'),
    hint: tx('Sindirim kanalının mikroskobik anatomisi: duvar katmanları, mide, ince bağırsak, kolon, pankreas, hastalıklar; Sindirim sekmesi: mide asidi, sindirim salgıları ve enzimler, emilim, etkiler; test',
      'Microscopic anatomy of the digestive tract: wall layers, stomach, small intestine, colon, pancreas, diseases; Digestion tab: gastric acid, digestive secretions and enzymes, absorption, influences; test'),
    sys: ['organ'],
    parts: ['Stomach'], near: GUT_PARTS, far: ['Oesophagus'],
    card: ['Stomach', 'Oesophagus', ...GUT_PARTS],
    dataUrl: 'data/micro-gut.json', slidesUrl: 'data/gut-slides.json', scenes: GUT,
    lens: [5, 0, 4], lensR: 0.9, beside: { gap: 4, scale: 4.5 }, color: 0xd98a72, nearColor: 0xd9b9a8,
    physio: { key: 'digest', label: tx('Sindirim', 'Digestion'), cat: 'dig', create: createDigest },
  },
};
// İngilizce arayüzün beden ve yan adları (bildirim cümlesi ve yan çipi; Türkçede text.js SEX / SIDE kullanılır)
const SEX_EN = { m: 'male', f: 'female' }, SIDE_EN = { l: 'Left', r: 'Right' };
const sexLabel = s => tx(SEX[s]?.label || '', SEX_EN[s] ? SEX_EN[s][0].toUpperCase() + SEX_EN[s].slice(1) : '');
const sideLabel = s => tx(SIDE[s] || '', SIDE_EN[s] || '');
const FIRST = Object.keys(ORGANS)[0];
const has = k => Object.hasOwn(ORGANS, k);   // '#m=micro:constructor' gibi bağlantılar organ sayılmasın

export function createMicroMode({ stage, model, state, refresh, defer, ui, viewLayers, endStudy, setSex }) {
  let active = false, wasExploded = null;
  const o = { organ: FIRST, tab: 'micro', sex: null };   // tab: 'micro' | ek sekmenin anahtarı | 'quiz'
  const { recs } = nameIndex(model, state);
  const root = new THREE.Group(); root.visible = false; stage.scene.add(root);
  const labels = createLabels(stage);
  const inst = new Map();   // organ anahtarı -> { key, O, set, mats, facts, view, physio, test } (ilk girişte kurulur)

  function organOf(key) {
    let x = inst.get(key); if (x) return x;
    const O = ORGANS[key], P = O.physio, facts = [];
    x = { key, O, facts, set: null, physio: null, mats: { organ: tint(O.color ?? 0xe0907f, 0.14, 0.7) } };
    // organın modeldeki karşılığı: Mikro görünümü ve ek sekme aynı nesneyi kullanır
    const ctx = {
      all: () => x.set.all, core: () => x.set.core, ghost: () => x.set.ghost, ghostColor: O.nearColor, lensR: O.lensR, beside: O.beside,
      lensAt() { const c = centerOf(x.set.parts), d = O.lens || [3, 0, 3]; return anchorOf(x.set.parts, new THREE.Vector3(c.x + d[0], c.y + d[1], c.z + d[2])); },
    };
    const common = { stage, model, state, root, labels, ui, refresh, facts, ctx, reapply: () => { applyTab(); refresh(); } };
    x.view = createMicroView({
      ...common, name: O.title, isOn: () => active && o.organ === key && o.tab === 'micro',
      dataUrl: O.dataUrl, slidesUrl: O.slidesUrl, scenes: O.scenes.SCENES, lab: O.scenes.LAB || {}, drawn: O.scenes.DRAWN || {},
    });
    if (P) x.physio = P.create({ ...common, isOn: () => active && o.organ === key && o.tab === P.key });
    // yalnız bilgi soruları (yapı sorusu yok): sorular veri gelince facts dizisine eklenir; ek sekmesi olan organda iki
    // havuz (Mikro: cat 'micro', ek sekme: P.cat) konu süzgeciyle ayrılır
    x.test = createStudyQuiz({ recs, items: [], facts, cats: P ? [['micro', 'cat.micro'], [P.cat, 'cat.' + P.cat]] : null, refresh, stage, model, factsOnly: true });
    inst.set(key, x);
    return x;
  }
  const cur = () => organOf(o.organ);
  // açık sekmenin görünümü: Mikro (micro-view), ek sekme (physio) ya da Test'te null
  const sub = (x = cur()) => (o.tab === 'micro' ? x.view : o.tab === 'quiz' ? null : x.physio);
  // organın bu bedendeki kayıtları (her girişte: beden değişmiş olabilir); çift organda yalnız modun yanı
  function build(x) {
    const O = x.O, pick = names => recs(names || []).filter(r => !O.side || !r.sd || r.sd === O.side);
    const parts = pick(O.parts), near = pick(O.near), far = pick(O.far);
    x.set = { parts, core: [...parts, ...near], ghost: [...parts, ...near, ...far], all: new Set([...parts, ...near, ...far].map(r => r.id)) };
  }

  function applyTab() {
    const x = cur(), ov = model.overrides, s = sub(x); ov.clear();
    state.isoGhost = null;
    if (s !== x.view) x.view.detach();
    if (x.physio && s !== x.physio) x.physio.detach();
    if (o.tab === 'micro') {
      x.view.apply();   // organ gizlenir (ilk basamakta, geniş ekranda saydam), şematik sahne ve etiketleri gelir
      if (x.view.beside()) for (const r of x.set.parts) ov.set(r.id, x.mats.organ);   // organın kendisi komşularından belirgin
      return;
    }
    if (s) { s.apply(); return; }   // ek sekme: organ gizlenir, sekmenin kendi şematik sahnesi ve etiketleri gelir
    // Test: şematik sahne yok; organ ve komşuları saydam bağlam olarak durur
    x.mats.near ||= tint(x.O.nearColor ?? 0xd9a8a0, 0.05, 0.45);
    for (const r of x.set.ghost) ov.set(r.id, x.mats.near);
    for (const r of x.set.parts) ov.set(r.id, x.mats.organ);
    state.isolate = new Set(x.set.all);
    labels.set([]);
    x.test.ensure();
    // sorular sekmelerin verisiyle gelir: henüz gelmeyen dosya şimdi istenir, gelince panel yenilenir
    for (const v of [x.view, x.physio]) if (v && !v.data) v.load().then(() => { if (active && o.organ === x.key && o.tab === 'quiz') { x.test.ensure(); refresh(); } }, () => { if (active) refresh(); });
  }
  function frame() {
    const x = cur(), s = sub(x);
    if (s?.data) return s.frame();
    const b = new THREE.Box3(); for (const r of x.set.core) b.union(r.box);
    stage.frameBox(b, new THREE.Vector3(0.25, 0.22, 1));
  }

  // spec: '<organ>[:basamak[:preparat]]', '<organ>:micro:<basamak>[:preparat]' (açık biçim), '<organ>:quiz' ya da
  // '<organ>:<ek sekme anahtarı>[:<sekmenin alt adresi>]'
  function enter(spec) {
    const [k, ...rest] = String(spec || '').split(':');
    const key = has(k) ? k : active ? o.organ : FIRST, O = ORGANS[key], P = O.physio;
    const part = has(k) ? rest : [];
    for (const s of O.sys) if (!model.loaded[s]) { defer(s, () => enter(spec)); return; }
    endStudy?.('micro');   // başka bir çalışma modu açıksa renklerini ve etiketlerini şimdi kaldırsın
    // beden önce değişir: görünüm yeni bedende bir kez kurulur (uygulamanın beden düğmesiyle aynı yol)
    const switched = !!(O.sex && O.sex !== state.sex && setSex);
    if (switched) setSex(O.sex);
    const x = organOf(key);
    build(x);
    if (!x.set.parts.length) { ui?.notify?.(tx(`${O.title} modelde bulunamadı`, `${O.title} not found in the model`)); return; }
    if (active && o.organ !== key) { const p = cur(); p.view.leave(); p.physio?.leave(); p.test.clear(); }
    // sekme: ilk parça 'quiz', ek sekmenin anahtarı ya da 'micro' (açık biçim) ise o; değilse Mikro ve parça basamaktır
    const tab = part[0] === 'quiz' ? 'quiz' : P && part[0] === P.key ? P.key : 'micro';
    const rest2 = tab !== 'micro' || part[0] === 'micro' ? part.slice(1) : part;
    o.organ = key; o.tab = tab;
    if (tab !== 'quiz' && rest2.length) sub(x).setPart(rest2.join(':'));
    active = true; o.sex = state.sex; root.visible = true; wasExploded = null;   // parçalarına ayırma durumu ilk karede yeniden okunur
    state.selected = new Set(); state.primary = { type: 'micro' };
    viewLayers(Object.fromEntries(O.sys.map(s => [s, 'show'])));
    applyTab();
    refresh();
    if (switched) ui?.notify?.(tx(`${SEX[O.sex].label} modele geçildi`, `Switched to the ${SEX_EN[O.sex]} model`));
    frame();
  }
  function cleanup() {
    active = false;
    for (const x of inst.values()) { x.test.clear(); x.view.leave(); x.physio?.leave(); }   // sahneler gizlenir, fotoğraf dokusu bırakılır, süren indirme iptal
    model.overrides.clear(); root.visible = false; labels.set([]);
  }
  // Ana yenilemeden önce: mod bittiyse (izolasyondan çıkıldı, başka bir görünüm açıldı ya da beden değişip organın bütün
  // parçaları kayboldu) temizle. Mod sürüyorsa ve organ iki bedende de varsa (böbrek) beden değişimi: bedene göre ayrı
  // parça olan komşular (üreter) yeni bedenin kayıtlarıyla yeniden kurulur.
  function sync() {
    if (!active) return;
    if (state.primary?.type === 'micro') {
      if (o.sex !== state.sex && !cur().O.sex) { o.sex = state.sex; build(cur()); applyTab(); }
      return;
    }
    if (state.primary == null && o.sex !== state.sex && !state.isolate) ui?.notify?.(tx(`${cur().O.title} ${SEX[state.sex]?.label.toLowerCase() || 'bu'} modelde yok`, `${cur().O.title} is not in the ${SEX_EN[state.sex] || 'current'} model`));
    cleanup();
  }
  // Parıltı: seçili öğenin şematik parçası
  function highlight() { return active ? sub()?.highlight() || [] : []; }
  // 3B görünümde tıklama: saydam organa (onPick) ya da boşluğa / şematik sahneye (pickAt, main.js) gelen tıklama modda kalır
  function onPick(id, x, y) {
    if (!active) return false;
    sub()?.pickAt(x, y);
    return true;
  }
  function pickAt(x, y) { return active ? !!sub()?.pickAt(x, y) : false; }
  stage.onFrame(now => {
    if (!active) return false;
    const x = cur();
    const exploded = isExploded(x.set.parts);
    if (exploded !== wasExploded) { wasExploded = exploded; root.visible = !exploded; labels.hide(exploded); }
    if (exploded) return false;
    labels.place();
    return !!sub(x)?.tick(now);
  });

  // --- panel ---
  const tabsOf = O => [['micro', tx('Mikro', 'Micro')], ...(O.physio ? [[O.physio.key, O.physio.label]] : []), ['quiz', 'Test']];
  function panelHTML() {
    const x = cur(), O = x.O, keys = Object.keys(ORGANS), s = sub(x);
    // Test: sorular Mikro verisiyle gelir; veri henüz yoksa (ya da yüklenemediyse) görünümün "Yükleniyor / Yeniden dene" satırı
    const body = s ? s.html() : !x.view.data ? x.view.html() : x.test.html();
    return `
      <div class="chips"><span class="chip micro">${tx('Mikro (histoloji)', 'Micro (histology)')}</span>${O.sex ? `<span class="chip">${SEX[O.sex].sign} ${sexLabel(O.sex)}</span>` : ''}${O.side ? `<span class="chip side ${O.side}" title="${tx(`Çift organ: mod ${SIDE[O.side].toLowerCase()} yandakini gösterir`, `Paired organ: the mode shows the ${SIDE_EN[O.side].toLowerCase()} one`)}">${sideLabel(O.side)}</span>` : ''}</div>
      ${keys.length > 1 ? `<div class="seg tiny mm-organs">${keys.map(k => `<button data-mmo="${k}" class="${k === o.organ ? 'active' : ''}"${ORGANS[k].sw ? ` title="${esc(ORGANS[k].title)}"` : ''}>${esc(ORGANS[k].sw || ORGANS[k].title)}</button>`).join('')}</div>` : ''}
      <div class="mm-organ"><b lang="la">${esc(O.la)}</b>${O.title !== O.la ? ` <small>${esc(O.title)}</small>` : ''}</div>
      <div class="seg small htabs">${tabsOf(O).map(([k, t]) => `<button data-mmt="${k}" class="${o.tab === k ? 'active' : ''}">${t}</button>`).join('')}</div>
      ${body}
      <div class="btns"><button data-mmx="exit" title="${tx('Mikro modundan çık (Esc)', 'Exit micro mode (Esc)')}">${tx('Mikro modundan çık', 'Exit micro mode')}</button></div>`;
  }
  function click(e) {
    const x = cur();
    if (o.tab === 'quiz' && x.test.click(e)) return;
    if (sub(x)?.click(e)) return;
    if (o.tab === 'quiz' && !x.view.data && x.view.click(e)) return;   // Test'te veri yokken görünümün "Yeniden dene" düğmesi
    const t = e.target.closest('[data-mmt],[data-mmo],[data-mmx]'); if (!t) return;
    if (t.dataset.mmt) { const k = t.dataset.mmt; if (k !== o.tab && tabsOf(x.O).some(([q]) => q === k)) { o.tab = k; applyTab(); refresh(); frame(); } return; }
    if (t.dataset.mmo) { if (t.dataset.mmo !== o.organ) enter(t.dataset.mmo); return; }
    if (t.dataset.mmx) { state.isolate = null; refresh(); }
  }
  // adres çubuğundaki bağlantı için enter() ile aynı biçim (main.js, #m=micro:<spec>). Basamak anahtarı bir sekme
  // anahtarıyla çakışıyorsa (böbrek: 'nephron') açık biçim ('<organ>:micro:<basamak>') yazılır.
  function spec() {
    const x = cur(), P = x.O.physio;
    if (o.tab === 'quiz') return o.organ + ':quiz';
    const v = sub(x).spec();
    if (o.tab !== 'micro') return o.organ + ':' + o.tab + (v ? ':' + v : '');
    const clash = !!v && ['quiz', 'micro', P?.key].includes(v.split(':')[0]);
    return o.organ + (v ? (clash ? ':micro:' : ':') + v : '');
  }

  return {
    enter, sync, highlight, onPick, pickAt, panelHTML, click, spec,
    isActive: () => active, hideTips: () => active && o.tab === 'quiz',
    // bilgi kartı: bu model parçasının (adı ve bedeni) Mikro modu olan organı; yoksa null (çift organda iki yan da;
    // akciğerde card listesindeki beş lob, karaciğerde segmentler ve safra kesesi)
    forPart: r => Object.keys(ORGANS).find(k => (ORGANS[k].card || ORGANS[k].parts).includes(r.n) && (!ORGANS[k].sex || !r.x || r.x === ORGANS[k].sex)) || null,
    // test ve hata ayıklama için (window.__anatomi.micro): açık organ, sekme, organın micro-view örneği, ek sekmesi
    // (yoksa null), testi ve modelde kullanılan kayıt kümeleri (parts, core, ghost, all)
    organ: () => o.organ, tab: () => o.tab, get view() { return cur().view; }, get physio() { return cur().physio; }, get test() { return cur().test; }, get set() { return cur().set; },
  };
}
