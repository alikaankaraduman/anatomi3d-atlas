// Kalp modunun "Mikro" sekmesi: kalbin mikroskobik anatomisi (Histologie), makrodan sarkomere inen basamaklar.
// Her basamak koddan çizilen ŞEMATİK bir 3B sahnedir (heart-micro-scenes.js; ölçek gerçek değildir), metinler
// data/heart-micro.json'dan gelir (tools/heart-micro-build.mjs; anahtarlar sahnelerle aynıdır). İlk basamakta (duvar
// katmanları) kalp saydam olarak yanında durur ve sol karıncık duvarından sahneye bir büyüteç çizgisi gider; öbür
// basamaklarda kalp gizlenir. Sahnedeki parçalar, etiketler ve paneldeki liste aynı öğeyi seçer. Basamakların gerçek
// preparat fotoğrafları varsa (heart-slides.js) "Şema | Präparat" düğmeleriyle şemanın yerine açılır.
import * as THREE from 'three';
import { esc } from './text.js';
import { tint, centerOf, anchorOf } from './study.js';
import { hiddenMat, createPicker, meshesOf } from './micro-kit.js';
import { SCENES } from './heart-micro-scenes.js';
import { createSlides } from './heart-slides.js';

const URL_DATA = 'data/heart-micro.json';
// sahnenin neyi çizdiğine dair kısa not (basamak anahtarı -> metin): çizim verideki genel anlatımdan dar olduğunda
const DRAWN = {
  conduct: 'Çizimde dört örnek yan yana durur; gerçekte kalbin farklı yerlerindedirler.',
  valve: 'Çizilen: bir Segelklappe (AV kapak) ve tutunduğu Anulus fibrosus. Elastik tabaka burada kulakçık yüzündedir (Lamina atrialis), Fibrosa karıncık yüzünde; Taschenklappen\'de elastik tabaka karıncık yüzündedir (Lamina ventricularis), Fibrosa arter yüzünde.',
};
// sahne etiketlerinin kısa adları (öğe anahtarı -> ad); olmayanlarda verideki ad kullanılır
const LAB = {
  endothel: 'Endokard', epikard: 'Epikard', cavum: 'Perikardhöhle', parietal: 'Lamina parietalis', subepi: 'Tela subepicardialis',
  myocyte: 'Kardiomyozyt', nucleus: 'Zellkern', disc: 'Glanzstreifen', branch: 'Verzweigung', capillary: 'Kapillare',
  desmo: 'Desmosom', nexus: 'Nexus (Gap Junction)', long: 'Pars longitudinalis',
  sarcomere: 'Sarkomer', ttub: 'T-Tubulus', sr: 'SR', dyad: 'Diade', mito: 'Mitochondrien', glyco: 'Glykogen', lipofuscin: 'Lipofuszin', anp: 'ANP-Granula',
  sa: 'Sinusknotenzellen', purkinje: 'Purkinje-Fasern', worker: 'Arbeitsmyokard', his: 'His-Bündel',
  cover: 'Endokardüberzug', ventricularis: 'Lamina atrialis (elastisch)', avascular: 'gefäßfrei', anulus: 'Anulus fibrosus', trigonum: 'Trigonum fibrosum', isolation: 'elektrische Isolation',
};

export function createMicro({ stage, model, state, recs, root, labels, ui, refresh, isOn, reapply, sets, facts }) {
  let D = null, loading = null, ctrl = null, failed = false;
  const m = { lv: 0, sel: null, want: null, wantSlide: null };   // want / wantSlide: veri gelmeden istenen basamak ve preparat (derin bağlantı)
  const slides = createSlides({ stage, root, labels, refresh });
  const built = new Map();                      // basamak anahtarı -> { group, items, tick, box }
  const pick = createPicker(stage);
  let hide = null, ghost = null, lens = null, origin = null, lastWide = null;

  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    failed = false; ctrl = new AbortController();
    loading = fetch(URL_DATA, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => {
        D = d; facts.push(...(d.quiz || [])); setPart(m.want); m.want = null;
        // preparat fotoğraflarının listesi ayrı dosyada: gelince düğmeler görünür (gelmezse yalnız şema kalır)
        slides.load().then(() => { if (m.wantSlide) { openSlide(m.wantSlide); m.wantSlide = null; } if (isOn()) { if (slides.active()) { reapply(); frame(); } else refresh(); } });
        return d;
      })
      .catch(e => {
        loading = null;
        if (e?.name !== 'AbortError') { failed = true; console.warn('kalp histolojisi verisi yüklenemedi:', e); ui?.notify?.('Mikro sekmesinin verisi yüklenemedi'); }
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
  // geniş ekranda ilk basamak kalbin yanında durur; dar ekranda (telefon) sahne tek başına ortada
  const wide = () => stage.canvas.clientWidth >= 760;
  const withHeart = () => level().key === 'wall' && wide();

  function scene() {
    const L = level(); let s = built.get(L.key);
    if (!s) {
      const make = SCENES[L.key]; if (!make) return null;
      s = make(); s.group.name = 'micro-' + L.key;
      root.add(s.group); built.set(L.key, s);
    }
    return s;
  }
  // sahnenin yeri: kalbin ortası; ilk basamakta (geniş ekran) kalbin solunda (ekranda sağda)
  function place(s) {
    const set = sets();
    origin ||= centerOf(set.core);
    s.group.position.copy(origin);
    s.group.scale.setScalar(withHeart() ? 1.35 : 1);     // kalbin yanında biraz büyük: katmanlar okunur kalsın
    if (withHeart()) s.group.position.x += 16.5;
    s.group.updateMatrixWorld(true);
    s.box = new THREE.Box3().setFromObject(s.group);
  }
  // büyüteç: sol karıncığın serbest duvarındaki halkadan sahnenin iki köşesine çizgi
  function buildLens(s) {
    if (lens) { lens.removeFromParent(); lens.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); lens = null; }
    if (!withHeart()) return;
    const lv = recs(['Left ventricle']); if (!lv.length) return;
    const c = centerOf(lv), p = anchorOf(lv, new THREE.Vector3(c.x + 4, c.y - 0.5, c.z + 2));
    const mat = new THREE.LineBasicMaterial({ color: 0xffd479, transparent: true, opacity: 0.85, depthTest: false });
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd479, depthTest: false, transparent: true }));
    ring.position.copy(p); ring.renderOrder = 6; g.add(ring);
    const b = s.box, x = b.min.x, z = (b.min.z + b.max.z) / 2;
    for (const y of [b.min.y, b.max.y]) {
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, new THREE.Vector3(x, y, z)]), mat); ln.renderOrder = 6; g.add(ln);
    }
    g.userData.ring = ring;
    root.add(g); lens = g;
  }

  function apply() {
    const ov = model.overrides, set = sets();
    hide ||= hiddenMat(); ghost ||= tint(0xd9a8a0, 0.05, 0.45);
    for (const id of set.all) ov.set(id, hide);
    state.isolate = new Set(set.all);
    for (const s of built.values()) s.group.visible = false;
    if (lens) lens.visible = false;
    if (!D) { labels.set([]); if (!failed) load().then(() => { if (isOn()) { reapply(); frame(); } }, () => { if (isOn()) refresh(); }); return; }
    if (slides.active()) { origin ||= centerOf(set.core); slides.apply(origin); lastWide = wide(); return; }
    slides.detach();
    if (withHeart()) for (const r of set.chambers) ov.set(r.id, ghost);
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
  const shortName = it => { const n = it.lab || LAB[it.key] || it.la || it.de || it.key; return n.length > 30 ? n.split(' (')[0] : n; };

  function frame() {
    if (!D) return;
    if (slides.active()) return slides.frame();
    const s = built.get(level().key); if (!s?.box) return;
    const b = s.box.clone();
    // etiket sütunu da kadraja girsin (etiketin genişliği için pay): yoksa dar ekranda etiketler sahnenin üstüne biner
    const pad = wide() ? 2.6 : 3.6;
    for (const a of Object.values(s.items)) if (a.lp) { const p = s.group.localToWorld(a.lp.clone()); b.expandByPoint(p); if (a.align === 'start') p.x += pad; else if (a.align === 'end') p.x -= pad; b.expandByPoint(p); }
    if (withHeart()) for (const r of sets().core) b.union(r.box);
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

  // 3B sahnede tıklama (main.js: model parçasına rastlamayan tıklama; heart.js yönlendirir)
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
      ${on ? `<p>${esc(it.tr || '')}</p>${facts_(it.facts_de)}${it.tip ? `<div class="tip">${esc(it.tip)}</div>` : ''}` : ''}</div>`;
  }
  const compareHTML = () => {
    const rows = D.compare?.rows || []; if (!rows.length) return '';
    return `<details class="mk-more"><summary lang="de">Vergleich: Skelett-, Herz-, glatte Muskulatur</summary>
      <div class="mk-scroll"><table class="mk-cmp" lang="de"><tr><th></th><th>Skelett</th><th>Herz</th><th>glatt</th></tr>
      ${rows.map(r => `<tr><td>${esc(r.de)}</td><td>${esc(r.skelett)}</td><td class="hz">${esc(r.herz)}</td><td>${esc(r.glatt)}</td></tr>`).join('')}</table></div></details>`;
  };
  const infarctHTML = () => {
    const rows = D.infarct || []; if (!rows.length) return '';
    return `<details class="mk-more"><summary lang="de">Myokardinfarkt: histologischer Zeitverlauf</summary>
      <table class="cnfacts mk-clin">${rows.map(r => `<tr><td lang="de">${esc(r.t_de)}</td><td><span lang="de">${esc(r.de || '')}</span>${r.tr ? `<br><small>${esc(r.tr)}</small>` : ''}</td></tr>`).join('')}</table></details>`;
  };
  function html() {
    if (!D) return `<p class="htext dim">${failed ? 'Bu sekmenin verisi yüklenemedi. <button class="btnlink" data-ma="retry">Yeniden dene</button>' : 'Yükleniyor…'}</p>`;
    const L = level(), n = D.levels.length;
    return `
      <div class="stepnav"><button data-ma="prev" title="Önceki basamak">◀</button><span>Basamak ${m.lv + 1} / ${n}</span><button data-ma="next" title="Sonraki basamak">▶</button></div>
      <ol class="flowlist mk-ladder">${D.levels.map((l, i) => `<li class="${i === m.lv ? 'on' : ''}" data-ml="${i}"><span lang="de">${esc(l.title_de)}</span>${l.scale ? ` <small>${esc(l.scale)}</small>` : ''}</li>`).join('')}</ol>
      <h1 class="name" lang="de">${esc(L.title_de)}</h1>
      <div class="name-de">${esc(L.title_tr || '')}</div>
      ${slides.switchHTML(L.key)}
      ${slides.active() ? slides.html() : `
      <div class="chips"><span class="chip">Şematik çizim: ölçek gerçek değil</span>${L.scale ? `<span class="chip">${esc(L.scale)}</span>` : ''}</div>
      ${L.intro_tr ? `<p class="htext">${esc(L.intro_tr)}</p>` : ''}
      ${DRAWN[L.key] ? `<p class="ch-note">${esc(DRAWN[L.key])}</p>` : ''}
      <div class="mk-list">${L.items.map(itemHTML).join('')}</div>
      ${L.clinic?.length ? `<table class="cnfacts mk-clin">${L.clinic.map(c => `<tr><td lang="de">${esc(c.de)}</td><td>${esc(c.tr)}</td></tr>`).join('')}</table>` : ''}
      ${L.key === 'tissue' ? compareHTML() + infarctHTML() : ''}`}`;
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
  // etiket tıklaması (etiket katmanı ortak: yalnız bu sekme açıkken)
  document.querySelector('#labels')?.addEventListener('click', e => {
    if (!isOn() || !D) return;
    if (slides.active()) { slides.labelClick(e); return; }
    const k = e.target.closest('.lbl')?.querySelector('[data-mk]')?.dataset.mk;
    if (k && itemOf(k)) select(k);
  });

  return {
    load, apply, detach, leave, frame, tick, pickAt, highlight, html, click, spec: () => (D ? level().key + (slides.key() ? ':' + slides.key() : '') : m.want || ''), setPart, slides,
    // test ve hata ayıklama için (window.__anatomi.heart.micro): veri, durum, ekran noktasındaki öğe anahtarı (seçmeden)
    get data() { return D; }, get state() { return m; },
    probe(x, y) { const s = D && built.get(level().key); return s ? pick(s.group, x, y)?.key || null : null; },
  };
}
