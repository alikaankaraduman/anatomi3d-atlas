// Organdan bağımsız "Mikro" görünümü: bir organın mikroskobik anatomisi (Histologie), büyükten küçüğe inen basamaklar.
// Kalp modunun Mikro sekmesi (heart-micro.js), beyin modunun Mikro sekmesi (brain.js) ve kendi modu olmayan organların
// "Mikro" modu (micro-mode.js; şimdilik prostat) aynı görünümü kullanır.
// Her basamak koddan çizilen ŞEMATİK bir 3B sahnedir (scenes: { <basamak anahtarı>: kurucu }; sözleşme micro-scenes-*.js
// ve heart-micro-scenes.js başında; ölçek gerçek değildir), metinler dataUrl'deki dosyadan gelir (tools/micro-build.mjs,
// kalpte tools/heart-micro-build.mjs; öğe anahtarları sahnelerle aynıdır). İlk basamakta, geniş ekranda (>= 760 px) organ
// saydam olarak sahnenin yanında durur ve organın üstündeki bir büyüteç halkasından sahneye iki çizgi gider; dar ekranda
// ve öbür basamaklarda organ gizlenir, sahne tek başına ortadadır. Sahnedeki parçalar, etiketler ve paneldeki liste aynı
// öğeyi seçer. Basamakların gerçek preparat fotoğrafları varsa (slidesUrl, micro-slides.js) "Şema | Präparat" düğmeleriyle
// şemanın yerine açılır.
// İKİ DİLLİ İÇERİK (sindirim kanalından itibaren; data/work/micro/SPEC-GUT.md): verideki her Türkçe açıklamanın yanında
// İngilizcesi olabilir (`tr` + `en`, `title_tr` + `title_en`, `intro_tr` + `intro_en`, `tip` + `tip_en`). Açıklamalar
// uilang.js pick() ile seçilir: İngilizce arayüzde `en` (varsa), yoksa ve Türkçe arayüzde `tr`; `en` alanı olmayan eski
// organlar aynen Türkçe görünür. İçerik öğesi iki dilde de `data-content` taşır (langcheck / microlang onu arayüz saymaz).
// Almanca alanlar (title_de, de, facts_de, extras) tek dildedir. `drawn` notları sahne dosyasında tx() ile iki dilli yazılır.
//
// Seçenekler:
//  - root: sahnelerin ekleneceği grup (modun kendi grubu); labels: modun etiket katmanı (study.js createLabels)
//  - isOn(): bu görünüm şu an açık mı; reapply(): modun görünümü yeniden kurması (applyTab + refresh)
//  - facts: bilgi sorularının katılacağı dizi (veri gelince push çağrılır)
//  - lab: { öğe anahtarı: sahnedeki kısa etiket }; drawn: { basamak anahtarı: çizimle ilgili not }
//  - extrasHTML(basamak anahtarı, veri): organa özgü ek tablolar (kalbin kas karşılaştırması ve enfarktüs çizelgesi);
//    verideki genel `extras` ([{ level, title_de, head_de, rows_de }]) her organda basamağın altında açılır tablo olur
//  - ctx: organın modeldeki karşılığı
//      all(): gizlenecek ve izole edilecek parça kimlikleri (Set; mod izole görünümle yaşar)
//      core(): kökenin (sahnenin yeri) ve ilk basamaktaki kadrajın alınacağı kayıtlar
//      ghost(): ilk basamakta (geniş ekran) saydam görünecek kayıtlar
//      lensAt(): büyüteç halkasının konacağı dünya noktası (Vector3) ya da null
//      isteğe bağlı: ghostColor (saydam organın rengi) ya da ghostMat() (hazır malzeme), lensR (halka yarıçapı, cm),
//      beside: { dx (sahnenin organ ortasından +x uzaklığı; verilmezse organın kenarından gap kadar ötede), gap, scale }
import * as THREE from 'three';
import { esc } from './text.js';
import { tx, pick as pickText } from './uilang.js';   // pickText: içerik dili (aşağıdaki yerel `pick` 3B seçicidir)
import { tint, centerOf } from './study.js';
import { hiddenMat, createPicker, meshesOf } from './micro-kit.js';
import { createSlides } from './micro-slides.js';

export function createMicroView({ stage, model, state, root, labels, ui, refresh, isOn, reapply, facts, dataUrl, slidesUrl, scenes, lab = {}, drawn = {}, extrasHTML = null, ctx, name = 'Mikro' }) {
  let D = null, loading = null, ctrl = null, failed = false;
  const m = { lv: 0, sel: null, want: null, wantSlide: null };   // want / wantSlide: veri gelmeden istenen basamak ve preparat (derin bağlantı)
  const slides = createSlides({ stage, root, labels, refresh, url: slidesUrl });
  const built = new Map();                      // basamak anahtarı -> { group, items, tick, box }
  const pick = createPicker(stage);
  const SIDE = { dx: null, gap: 3, scale: 1.35, ...(ctx.beside || {}) };
  let hide = null, ghost = null, lens = null, origin = null, lastWide = null;

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(dataUrl, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        if (!Array.isArray(d?.levels) || !d.levels.length) throw new Error('basamak yok');
        D = d; facts?.push(...(d.quiz || [])); setPart(m.want); m.want = null;
        // preparat fotoğraflarının listesi ayrı dosyada: gelince düğmeler görünür (gelmezse yalnız şema kalır)
        slides.load().then(() => { if (m.wantSlide) { openSlide(m.wantSlide); m.wantSlide = null; } if (isOn()) { if (slides.active()) { reapply(); frame(); } else refresh(); } });
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn(name + ': histoloji verisi yüklenemedi:', e); ui?.notify?.(tx('Mikro sekmesinin verisi yüklenemedi', 'Could not load the Micro tab data')); }
        throw e;
      });
    return loading;
  }
  function cancel() { if (loading && !D) { ctrl?.abort(); loading = null; } }

  // k: 'basamak[:preparat]'
  function setPart(k) {
    if (!k) return; if (!D) { m.want = k; return; }
    const [lv, sl] = String(k).split(':'), i = D.levels.findIndex(l => l.key === lv);
    if (i >= 0 && i !== m.lv) { m.lv = i; m.sel = null; slides.close(); }
    if (sl) { if (slides.data) openSlide(sl); else m.wantSlide = sl; }
  }
  function openSlide(key) { if (slides.list(level().key).some(x => x.key === key)) slides.open(key); }
  const level = () => D.levels[m.lv];
  const itemOf = k => level().items.find(i => i.key === k) || null;
  // geniş ekranda ilk basamak organın yanında durur; dar ekranda (telefon) sahne tek başına ortada
  const wide = () => stage.canvas.clientWidth >= 760;
  const beside = () => m.lv === 0 && wide();

  function scene() {
    const L = level(); let s = built.get(L.key);
    if (!s) {
      const make = scenes[L.key]; if (!make) return null;
      s = make(); s.group.name = 'micro-' + L.key;
      root.add(s.group); built.set(L.key, s);
    }
    return s;
  }
  // sahnenin yeri: organın ortası; ilk basamakta (geniş ekran) organın solunda (önden bakışta ekranda sağda)
  function place(s) {
    const core = ctx.core();
    origin ||= centerOf(core);
    s.group.position.copy(origin);
    s.group.scale.setScalar(beside() ? SIDE.scale : 1);     // organın yanında biraz büyük: katmanlar okunur kalsın
    if (beside()) {
      if (SIDE.dx != null) s.group.position.x += SIDE.dx;
      else {
        // sahnenin sol kenarı organın +x kenarından gap kadar ötede başlasın
        s.group.updateMatrixWorld(true);
        const b = new THREE.Box3().setFromObject(s.group), cb = new THREE.Box3(); for (const r of core) cb.union(r.box);
        s.group.position.x += cb.max.x + SIDE.gap - b.min.x;
      }
    }
    s.group.updateMatrixWorld(true);
    s.box = new THREE.Box3().setFromObject(s.group);
  }
  // büyüteç: organın üstündeki halkadan sahnenin iki köşesine çizgi
  function buildLens(s) {
    if (lens) { lens.removeFromParent(); lens.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); lens = null; }
    if (!beside()) return;
    const p = ctx.lensAt?.(); if (!p) return;
    const R = ctx.lensR || 0.55;
    const mat = new THREE.LineBasicMaterial({ color: 0xffd479, transparent: true, opacity: 0.85, depthTest: false });
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R / 11, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd479, depthTest: false, transparent: true }));
    ring.position.copy(p); ring.renderOrder = 6; g.add(ring);
    const b = s.box, x = b.min.x, z = (b.min.z + b.max.z) / 2;
    for (const y of [b.min.y, b.max.y]) {
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, new THREE.Vector3(x, y, z)]), mat); ln.renderOrder = 6; g.add(ln);
    }
    g.userData.ring = ring;
    root.add(g); lens = g;
  }

  function apply() {
    const ov = model.overrides, all = ctx.all();
    hide ||= hiddenMat(); ghost ||= ctx.ghostMat?.() || tint(ctx.ghostColor ?? 0xd9a8a0, 0.05, 0.45);
    for (const id of all) ov.set(id, hide);
    state.isolate = new Set(all);
    for (const s of built.values()) s.group.visible = false;
    if (lens) lens.visible = false;
    if (!D) { labels.set([]); if (!failed) load().then(() => { if (isOn()) { reapply(); frame(); } }, () => { if (isOn()) refresh(); }); return; }
    if (slides.active()) { origin ||= centerOf(ctx.core()); slides.apply(origin); lastWide = wide(); return; }
    slides.detach();
    if (beside()) for (const r of ctx.ghost()) ov.set(r.id, ghost);
    const s = scene(); if (!s) { labels.set([]); return; }
    place(s); s.group.visible = true; lastWide = wide();
    buildLens(s);
    setLabels();
  }
  function detach() { for (const s of built.values()) s.group.visible = false; if (lens) lens.visible = false; slides.detach(); }
  function leave() { detach(); slides.dispose(); cancel(); }

  function setLabels() {
    const s = built.get(level().key); if (!s) { labels.set([]); return; }
    const W = p => s.group.localToWorld(p.clone());
    const list = [];
    for (const it of level().items) {
      const a = s.items[it.key]; if (!a) continue;
      const on = m.sel === it.key;
      list.push({ text: `<span data-mk="${esc(it.key)}">${esc(shortName(it))}</span>`, p: W(a.lp || a.at), at: a.lp ? W(a.at) : null, cls: 'mk xpick' + (on ? ' on' : ''), align: a.align || '' });
    }
    labels.set(list);
  }
  // sahnedeki etiket: kısa ad (verideki Latince adlar uzun olabilir; listede tam adı görünür)
  const shortName = it => { const n = it.lab || lab[it.key] || it.la || it.de || it.key; return n.length > 30 ? n.split(' (')[0] : n; };

  function frame() {
    if (!D) return;
    if (slides.active()) return slides.frame();
    const s = built.get(level().key); if (!s?.box) return;
    const b = s.box.clone();
    // etiket sütunu da kadraja girsin (etiketin genişliği için pay): yoksa dar ekranda etiketler sahnenin üstüne biner
    const pad = wide() ? 2.6 : 3.6;
    for (const a of Object.values(s.items)) if (a.lp) { const p = s.group.localToWorld(a.lp.clone()); b.expandByPoint(p); if (a.align === 'start') p.x += pad; else if (a.align === 'end') p.x -= pad; b.expandByPoint(p); }
    if (beside()) for (const r of ctx.core()) b.union(r.box);
    stage.frameBox(b, s.dir ? s.dir.clone() : new THREE.Vector3(0.25, 0.22, 1));
  }
  function go(i) {
    const n = D.levels.length; m.lv = ((i % n) + n) % n; m.sel = null; slides.close();
    reapply(); frame();
  }
  function select(k, scroll = true) {
    m.sel = m.sel === k ? null : k;
    setLabels(); refresh();
    if (scroll && m.sel) document.getElementById('info')?.querySelector('.mk-item.on')?.scrollIntoView({ block: 'nearest' });
  }

  // 3B sahnede tıklama (main.js: model parçasına rastlamayan tıklama; mod yönlendirir)
  function pickAt(x, y) {
    if (!D) return false;
    if (slides.active()) return slides.pickAt(x, y);
    const s = built.get(level().key); if (!s) return false;
    const h = pick(s.group, x, y); if (!h) return false;
    if (itemOf(h.key)) select(h.key);
    return true;
  }
  function highlight() {
    if (!D || !m.sel || slides.active()) return [];
    const s = built.get(level().key);
    return s ? meshesOf(s.group, m.sel) : [];
  }
  // her karede: sahnenin kendi canlandırması; ekran genişliği eşiği değişirse yerleşim yenilenir
  function tick(now) {
    if (!D) return false;
    if (lastWide !== null && lastWide !== wide()) { reapply(); frame(); return true; }
    if (slides.active()) return false;
    const s = built.get(level().key);
    if (lens?.visible && lens.userData.ring) lens.userData.ring.quaternion.copy(stage.camera.quaternion);
    if (s?.tick) { s.tick(now / 1000); return true; }
    return false;
  }

  // --- panel ---
  const facts_ = a => (a?.length ? `<ul class="mk-facts" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
  function itemHTML(it) {
    const on = m.sel === it.key;
    return `<div class="mk-item${on ? ' on' : ''}" data-mi="${esc(it.key)}">
      <div class="mk-h"><b lang="la">${esc(it.la || it.de)}</b>${it.de && it.la ? `<small lang="de">${esc(it.de)}</small>` : ''}</div>
      ${on ? `<p data-content>${esc(pickText(it, 'tr'))}</p>${facts_(it.facts_de)}${it.tip ? `<div class="tip" data-content>${esc(pickText(it, 'tip'))}</div>` : ''}` : ''}</div>`;
  }
  // çizim notu: sahne dosyası metni tx() ile verir; { tr, en } nesnesi de kabul edilir
  const drawnOf = k => { const d = drawn[k]; return d && typeof d === 'object' ? pickText(d, 'tr') : d || ''; };
  // verideki genel ek tablolar (extras): basamağın altında açılır; çok sütunlu tablo kendi kutusunda yatay kayar
  const cells = (r, tag) => (Array.isArray(r) ? r : []).map(c => `<${tag}>${esc(c ?? '')}</${tag}>`).join('');
  const extrasOf = k => (Array.isArray(D.extras) ? D.extras : []).filter(x => x && x.level === k).map(x => `<details class="mk-more"><summary lang="de">${esc(x.title_de || '')}</summary>
      <div class="mk-scroll"><table class="mk-cmp mk-x${(x.head_de?.length || 0) > 4 ? ' mk-wide' : ''}" lang="de">${x.head_de?.length ? `<tr>${cells(x.head_de, 'th')}</tr>` : ''}
      ${(Array.isArray(x.rows_de) ? x.rows_de : []).map(r => `<tr>${cells(r, 'td')}</tr>`).join('')}</table></div></details>`).join('');
  function html() {
    if (!D) return `<p class="htext dim">${failed ? `${tx('Bu sekmenin verisi yüklenemedi.', 'Could not load the data for this tab.')} <button class="btnlink" data-ma="retry">${tx('Yeniden dene', 'Retry')}</button>` : tx('Yükleniyor…', 'Loading…')}</p>`;
    const L = level(), n = D.levels.length;
    return `
      <div class="stepnav"><button data-ma="prev" title="${tx('Önceki basamak', 'Previous level')}">◀</button><span>${tx('Basamak', 'Level')} ${m.lv + 1} / ${n}</span><button data-ma="next" title="${tx('Sonraki basamak', 'Next level')}">▶</button></div>
      <ol class="flowlist mk-ladder">${D.levels.map((l, i) => `<li class="${i === m.lv ? 'on' : ''}" data-ml="${i}"><span lang="de">${esc(l.title_de)}</span>${l.scale ? ` <small>${esc(l.scale)}</small>` : ''}</li>`).join('')}</ol>
      <h1 class="name" lang="de">${esc(L.title_de)}</h1>
      <div class="name-de" data-content>${esc(pickText(L, 'title_tr'))}</div>
      ${slides.switchHTML(L.key)}
      ${slides.active() ? slides.html() : `
      <div class="chips"><span class="chip">${tx('Şematik çizim: ölçek gerçek değil', 'Schematic drawing, not to scale')}</span>${L.scale ? `<span class="chip">${esc(L.scale)}</span>` : ''}${D.placeholder ? `<span class="chip dim">${tx('Geçici içerik (yer tutucu)', 'Temporary content (placeholder)')}</span>` : ''}</div>
      ${L.intro_tr ? `<p class="htext" data-content>${esc(pickText(L, 'intro_tr'))}</p>` : ''}
      ${drawnOf(L.key) ? `<p class="ch-note" data-content>${esc(drawnOf(L.key))}</p>` : ''}
      <div class="mk-list">${L.items.map(itemHTML).join('')}</div>
      ${L.clinic?.length ? `<table class="cnfacts mk-clin">${L.clinic.map(c => `<tr><td lang="de">${esc(c.de)}</td><td data-content>${esc(pickText(c, 'tr'))}</td></tr>`).join('')}</table>` : ''}
      ${extrasOf(L.key)}${extrasHTML ? extrasHTML(L.key, D) || '' : ''}`}`;
  }
  function click(e) {
    if (D) { const r = slides.click(e); if (r === 'view') { m.sel = null; reapply(); frame(); return true; } if (r) return true; }
    const t = e.target.closest('[data-ma],[data-ml],[data-mi]'); if (!t) return false;
    if (t.dataset.ma === 'retry') { failed = false; reapply(); refresh(); return true; }
    if (!D) return true;
    if (t.dataset.ma) go(m.lv + (t.dataset.ma === 'next' ? 1 : -1));
    else if (t.dataset.ml !== undefined) { if (+t.dataset.ml !== m.lv) go(+t.dataset.ml); }
    else if (t.dataset.mi) select(t.dataset.mi, false);
    return true;
  }
  // etiket tıklaması (etiket katmanı ortak: yalnız bu görünüm açıkken)
  document.querySelector('#labels')?.addEventListener('click', e => {
    if (!isOn() || !D) return;
    if (slides.active()) { slides.labelClick(e); return; }
    const k = e.target.closest('.lbl')?.querySelector('[data-mk]')?.dataset.mk;
    if (k && itemOf(k)) select(k);
  });

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, spec: () => (D ? level().key + (slides.key() ? ':' + slides.key() : '') : m.want || ''), setPart, slides,
    // ilk basamak şu an organın yanında mı duruyor (mod, saydam organa kendi rengini verebilsin)
    beside: () => !!D && !slides.active() && beside(),
    // test ve hata ayıklama için (window.__anatomi.<mod>.micro): veri, durum, ekran noktasındaki öğe anahtarı (seçmeden)
    get data() { return D; }, get state() { return m; },
    probe(x, y) { const s = D && built.get(level().key); return s ? pick(s.group, x, y)?.key || null : null; },
  };
}
