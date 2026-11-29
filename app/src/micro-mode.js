// "Mikro" çalışma modu: kendi çalışma modu olmayan organların mikroskobik anatomisi (Histologie). Şimdilik yalnız prostat;
// ileride böbrek, akciğer, karaciğer gibi organlar ORGANS tablosuna birer satır ve birer sahne dosyasıyla eklenir
// (kalbin ve beynin Mikro sekmeleri kendi modlarındadır: heart-micro.js, brain.js). Görünümün kendisi micro-view.js'tir:
// şematik 3B basamaklar, metinler, sorular, gerçek preparat fotoğrafları.
// Sağ panel: "Mikro (histoloji)" çipi, organ başlığı, iki sekme:
//  - Mikro: basamaklar (micro-view.js). İlk basamakta, geniş ekranda organ ve yakın komşuları saydam olarak sahnenin
//    yanında durur, organın üstündeki büyüteç halkasından sahneye iki çizgi gider.
//  - Test: yalnız bilgi soruları (study.js createStudyQuiz, factsOnly); 3B görünümde organ ve komşuları saydam bağlam.
// Mod izole görünümle yaşar (state.primary = { type: 'micro' }): izolasyondan çıkılınca (Esc, "Çık") sahneler ve etiketler
// kaldırılır (sync). Organ yalnız bir bedende varsa (prostat: erkek) moda girilirken o bedene geçilir ve bildirilir.
// Derin bağlantı: #m=micro:<organ>[:basamak[:preparat]] ya da #m=micro:<organ>:quiz.
import * as THREE from 'three';
import { esc, SEX } from './text.js';
import { tint, nameIndex, centerOf, anchorOf, isExploded, createLabels, createStudyQuiz } from './study.js';
import { createMicroView } from './micro-view.js';
import * as PROSTATE from './micro-scenes-prostate.js';

// Organlar. Bir organ:
//  - title (Türkçe), la, short (Araçlar > Çalışma modları düğmesi), hint (düğmenin ve kart düğmesinin ipucu)
//  - sex: organ yalnız bu bedende varsa ('m' | 'f'); sys: gereken sistemler (yüklenmemişse önce yüklenir)
//  - parts: organın kendisi (model adları): büyüteç halkası bunun üstüne konur, bilgi kartında "Mikro" düğmesi çıkar
//  - near: ilk basamakta organla birlikte saydam görünen ve kadraja giren yakın komşular
//  - far: saydam görünen ama kadraja girmeyen uzun komşular (ör. üretra)
//  - dataUrl, slidesUrl (dosya yoksa preparat düğmeleri çıkmaz), scenes: sahne dosyası ({ SCENES, LAB, DRAWN })
//  - lens: büyüteç halkasının yeri, organın ortasından şu yöndeki en yakın yüzey noktası (cm)
// Prostatın komşuları: mesane, üretra, vesiculae seminales, ductus ejaculatorii (rektum modelde yok).
export const ORGANS = {
  prostate: {
    title: 'Prostat', la: 'Prostata', short: 'Prostat (mikro)',
    hint: 'Prostatın mikroskobik anatomisi: McNeal bölgeleri, bezler ve stroma, bez epiteli, BPH ve karsinom, test',
    sex: 'm', sys: ['organ'],
    parts: ['Prostate'], near: ['Urinary bladder', 'Seminal gland', 'Ejaculatory duct'], far: ['Urethra'],
    dataUrl: 'data/micro-prostate.json', slidesUrl: 'data/prostate-slides.json', scenes: PROSTATE,
    lens: [3, 0, 3], color: 0xe0907f, nearColor: 0xd9b9a8,
  },
};
const FIRST = Object.keys(ORGANS)[0];
const has = k => Object.hasOwn(ORGANS, k);   // '#m=micro:constructor' gibi bağlantılar organ sayılmasın

export function createMicroMode({ stage, model, state, refresh, defer, ui, viewLayers, endStudy, setSex }) {
  let active = false, wasExploded = null;
  const o = { organ: FIRST, tab: 'micro', sex: null };
  const { recs } = nameIndex(model, state);
  const root = new THREE.Group(); root.visible = false; stage.scene.add(root);
  const labels = createLabels(stage);
  const inst = new Map();   // organ anahtarı -> { key, O, set, mats, facts, view, test } (ilk girişte kurulur)

  function organOf(key) {
    let x = inst.get(key); if (x) return x;
    const O = ORGANS[key], facts = [];
    x = { key, O, facts, set: null, mats: { organ: tint(O.color ?? 0xe0907f, 0.14, 0.7) } };
    x.view = createMicroView({
      stage, model, state, root, labels, ui, refresh, facts, name: O.title,
      isOn: () => active && o.organ === key && o.tab === 'micro', reapply: () => { applyTab(); refresh(); },
      dataUrl: O.dataUrl, slidesUrl: O.slidesUrl, scenes: O.scenes.SCENES, lab: O.scenes.LAB || {}, drawn: O.scenes.DRAWN || {},
      ctx: {
        all: () => x.set.all, core: () => x.set.core, ghost: () => x.set.ghost, ghostColor: O.nearColor, lensR: O.lensR, beside: O.beside,
        lensAt() { const c = centerOf(x.set.parts), d = O.lens || [3, 0, 3]; return anchorOf(x.set.parts, new THREE.Vector3(c.x + d[0], c.y + d[1], c.z + d[2])); },
      },
    });
    // yalnız bilgi soruları (yapı sorusu yok): sorular veri gelince facts dizisine eklenir
    x.test = createStudyQuiz({ recs, items: [], facts, refresh, stage, model, factsOnly: true });
    inst.set(key, x);
    return x;
  }
  const cur = () => organOf(o.organ);
  // organın bu bedendeki kayıtları (her girişte: beden değişmiş olabilir)
  function build(x) {
    const parts = recs(x.O.parts), near = recs(x.O.near || []), far = recs(x.O.far || []);
    x.set = { parts, core: [...parts, ...near], ghost: [...parts, ...near, ...far], all: new Set([...parts, ...near, ...far].map(r => r.id)) };
  }

  function applyTab() {
    const x = cur(), ov = model.overrides; ov.clear();
    state.isoGhost = null;
    if (o.tab === 'micro') {
      x.view.apply();   // organ gizlenir (ilk basamakta, geniş ekranda saydam), şematik sahne ve etiketleri gelir
      if (x.view.beside()) for (const r of x.set.parts) ov.set(r.id, x.mats.organ);   // organın kendisi komşularından belirgin
      return;
    }
    // Test: şematik sahne yok; organ ve komşuları saydam bağlam olarak durur
    x.view.detach();
    x.mats.near ||= tint(x.O.nearColor ?? 0xd9a8a0, 0.05, 0.45);
    for (const r of x.set.ghost) ov.set(r.id, x.mats.near);
    for (const r of x.set.parts) ov.set(r.id, x.mats.organ);
    state.isolate = new Set(x.set.all);
    labels.set([]);
    x.test.ensure();
    if (!x.view.data) x.view.load().then(() => { if (active && o.organ === x.key && o.tab === 'quiz') { x.test.ensure(); refresh(); } }, () => { if (active) refresh(); });
  }
  function frame() {
    const x = cur();
    if (o.tab === 'micro' && x.view.data) return x.view.frame();
    const b = new THREE.Box3(); for (const r of x.set.core) b.union(r.box);
    stage.frameBox(b, new THREE.Vector3(0.25, 0.22, 1));
  }

  // spec: '<organ>[:basamak[:preparat]]' ya da '<organ>:quiz'
  function enter(spec) {
    const [k, ...rest] = String(spec || '').split(':');
    const key = has(k) ? k : active ? o.organ : FIRST, O = ORGANS[key];
    const sub = has(k) ? rest : [];
    for (const s of O.sys) if (!model.loaded[s]) { defer(s, () => enter(spec)); return; }
    endStudy?.('micro');   // başka bir çalışma modu açıksa renklerini ve etiketlerini şimdi kaldırsın
    // beden önce değişir: görünüm yeni bedende bir kez kurulur (uygulamanın beden düğmesiyle aynı yol)
    const switched = !!(O.sex && O.sex !== state.sex && setSex);
    if (switched) setSex(O.sex);
    const x = organOf(key);
    build(x);
    if (!x.set.parts.length) { ui?.notify?.(`${O.title} modelde bulunamadı`); return; }
    if (active && o.organ !== key) { const p = cur(); p.view.leave(); p.test.clear(); }
    o.organ = key; o.tab = sub[0] === 'quiz' ? 'quiz' : 'micro';
    if (o.tab === 'micro' && sub.length) x.view.setPart(sub.join(':'));
    active = true; o.sex = state.sex; root.visible = true; wasExploded = null;   // parçalarına ayırma durumu ilk karede yeniden okunur
    state.selected = new Set(); state.primary = { type: 'micro' };
    viewLayers(Object.fromEntries(O.sys.map(s => [s, 'show'])));
    applyTab();
    refresh();
    if (switched) ui?.notify?.(`${SEX[O.sex].label} modele geçildi`);
    frame();
  }
  function cleanup() {
    active = false;
    for (const x of inst.values()) { x.test.clear(); x.view.leave(); }   // sahneler gizlenir, fotoğraf dokusu bırakılır, süren indirme iptal
    model.overrides.clear(); root.visible = false; labels.set([]);
  }
  // Ana yenilemeden önce: mod bittiyse (izolasyondan çıkıldı, başka bir görünüm açıldı ya da beden değişip organın bütün
  // parçaları kayboldu) temizle
  function sync() {
    if (!active || state.primary?.type === 'micro') return;
    if (state.primary == null && o.sex !== state.sex && !state.isolate) ui?.notify?.(`${cur().O.title} ${SEX[state.sex]?.label.toLowerCase() || 'bu'} modelde yok`);
    cleanup();
  }
  // Parıltı: seçili öğenin şematik parçası
  function highlight() { return active && o.tab === 'micro' ? cur().view.highlight() : []; }
  // 3B görünümde tıklama: saydam organa (onPick) ya da boşluğa / şematik sahneye (pickAt, main.js) gelen tıklama modda kalır
  function onPick(id, x, y) {
    if (!active) return false;
    if (o.tab === 'micro') cur().view.pickAt(x, y);
    return true;
  }
  function pickAt(x, y) { return active && o.tab === 'micro' ? cur().view.pickAt(x, y) : false; }
  stage.onFrame(now => {
    if (!active) return false;
    const x = cur();
    const exploded = isExploded(x.set.parts);
    if (exploded !== wasExploded) { wasExploded = exploded; root.visible = !exploded; labels.hide(exploded); }
    if (exploded) return false;
    labels.place();
    return o.tab === 'micro' ? x.view.tick(now) : false;
  });

  // --- panel ---
  function panelHTML() {
    const x = cur(), O = x.O, keys = Object.keys(ORGANS);
    // Test: sorular Mikro verisiyle gelir; veri henüz yoksa (ya da yüklenemediyse) görünümün "Yükleniyor / Yeniden dene" satırı
    const body = o.tab === 'micro' || !x.view.data ? x.view.html() : x.test.html();
    return `
      <div class="chips"><span class="chip micro">Mikro (histoloji)</span>${O.sex ? `<span class="chip">${SEX[O.sex].sign} ${SEX[O.sex].label}</span>` : ''}</div>
      ${keys.length > 1 ? `<div class="seg tiny mm-organs">${keys.map(k => `<button data-mmo="${k}" class="${k === o.organ ? 'active' : ''}">${esc(ORGANS[k].title)}</button>`).join('')}</div>` : ''}
      <div class="mm-organ"><b lang="la">${esc(O.la)}</b>${O.title !== O.la ? ` <small>${esc(O.title)}</small>` : ''}</div>
      <div class="seg small htabs"><button data-mmt="micro" class="${o.tab === 'micro' ? 'active' : ''}">Mikro</button><button data-mmt="quiz" class="${o.tab === 'quiz' ? 'active' : ''}">Test</button></div>
      ${body}
      <div class="btns"><button data-mmx="exit" title="Mikro modundan çık (Esc)">Mikro modundan çık</button></div>`;
  }
  function click(e) {
    const x = cur();
    if (o.tab === 'quiz' && x.test.click(e)) return;
    if ((o.tab === 'micro' || !x.view.data) && x.view.click(e)) return;
    const t = e.target.closest('[data-mmt],[data-mmo],[data-mmx]'); if (!t) return;
    if (t.dataset.mmt) { if (t.dataset.mmt !== o.tab) { o.tab = t.dataset.mmt; applyTab(); refresh(); frame(); } return; }
    if (t.dataset.mmo) { if (t.dataset.mmo !== o.organ) enter(t.dataset.mmo); return; }
    if (t.dataset.mmx) { state.isolate = null; refresh(); }
  }

  return {
    enter, sync, highlight, onPick, pickAt, panelHTML, click,
    isActive: () => active, hideTips: () => active && o.tab === 'quiz',
    // adres çubuğundaki bağlantı için enter() ile aynı biçim (main.js, #m=micro:<spec>)
    spec: () => { const v = o.tab === 'quiz' ? 'quiz' : cur().view.spec(); return o.organ + (v ? ':' + v : ''); },
    // bilgi kartı: bu model parçasının (adı ve bedeni) Mikro modu olan organı; yoksa null
    forPart: r => Object.keys(ORGANS).find(k => ORGANS[k].parts.includes(r.n) && (!ORGANS[k].sex || !r.x || r.x === ORGANS[k].sex)) || null,
    // test ve hata ayıklama için (window.__anatomi.micro): açık organ, onun micro-view örneği ve testi
    organ: () => o.organ, tab: () => o.tab, get view() { return cur().view; }, get test() { return cur().test; },
  };
}
