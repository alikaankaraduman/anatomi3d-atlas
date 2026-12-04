// "Mikro" görünümünde gerçek preparat fotoğrafları (micro-view.js kullanır; kalp, beyin ve prostat aynı kodu paylaşır). Bir
// fotoğraf, şematik sahnenin yerine 3B alanda düz bir levha olarak açılır: yakınlaştırma ve kaydırma mevcut kamera
// denetimleriyle yapılır, işaretli yapılar etiketlerle gösterilir (geniş ekranda iki yanda adlı sütunlar, dar ekranda yalnız
// numaralar; adlar panelde). "Adları gizle" açıkken etiketler yalnız numaradır; bir işarete tıklanınca adı açılır
// (Histo-Testat alıştırması).
// Veri: organ başına bir dosya, data/<organ>-slides.json (url seçeneği; tools/micro-slides-build.mjs): { slides: [{ key,
// level, file, w, h, tab_de, title_de, stain_de, mag, tr, marks: [{ x, y (0..1, sol üstten), de, tr }], diag_de: [...],
// credit, license, license_url, source, changed }] }. Dosya yoksa ya da boşsa liste boş kalır: "Şema | Präparat" düğmeleri
// çıkmaz. Fotoğraflar açık lisanslıdır (Wikimedia Commons); yazar, lisans ve kaynak her fotoğrafın altında ve
// lisanslar.txt içinde yazar. Dosyalar models/histo/ altındadır: service worker onları modeller gibi ilk kullanımda
// (ya da "Hepsini indir" ile) önbelleğe alır.
import * as THREE from 'three';
import { esc } from './text.js';
import { tx, pick } from './uilang.js';

// lisans satırındaki "değiştirildi" notu (verideki `changed` Türkçedir): İngilizce arayüzde bilinen notların karşılığı,
// bilinmeyen not olduğu gibi kalır
const CHANGED_EN = {
  'küçültüldü': 'resized', 'yeniden kaydedildi (JPEG)': 're-saved (JPEG)', 'kırpıldı ve küçültüldü': 'cropped and resized',
  'kırpıldı (şeklin B paneli)': 'cropped (panel B of the figure)', 'JPEG olarak yeniden kaydedildi': 're-saved as JPEG',
  'kırpıldı (şeklin A ve B panelleri)': 'cropped (panels A and B of the figure)', 'küçültüldü, JPEG olarak kaydedildi': 'resized, saved as JPEG',
  'alttaki yazı şeridi (büyütme, site adı, tarih) kırpıldı': 'text strip at the bottom (magnification, site name, date) cropped',
  'üstteki boş beyaz alan kırpıldı ve küçültüldü': 'empty white area at the top cropped and resized',
  'sağ alttaki oküler göstergesi (ok) kırpıldı': 'eyepiece pointer (arrow) at the bottom right cropped',
  'sol üstteki oküler göstergesi (ok) kırpıldı': 'eyepiece pointer (arrow) at the top left cropped',
  'alttaki oküler göstergesi (ok) kırpıldı ve küçültüldü': 'eyepiece pointer (arrow) at the bottom cropped and resized',
  'biyopsinin çevresindeki boş beyaz alan kırpıldı': 'empty white area around the biopsy cropped',
  'soldaki ve sağdaki boş alan kırpıldı': 'empty areas on the left and right cropped',
};
export const changedText = c => tx(c, CHANGED_EN[c] || c);

export function createSlides({ stage, root, labels, refresh, url }) {
  let S = null, loading = null;
  const st = { key: null, sel: null, hide: false, shown: new Set(), state: '' };   // state: '' | 'loading' | 'error'
  let group = null, plane = null, ring = null, tex = null, texKey = null;
  const dims = { W: 12, H: 6.75 };
  const loader = new THREE.TextureLoader();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  function load() {
    if (S) return Promise.resolve(S);
    loading ||= (url ? fetch(url).then(r => (r.ok ? r.json() : { slides: [] })) : Promise.resolve({ slides: [] })).catch(() => ({ slides: [] })).then(d => (S = d && Array.isArray(d.slides) ? d : { slides: [] }));
    return loading;
  }
  const list = lv => (S?.slides || []).filter(s => [].concat(s.level).includes(lv));
  const cur = () => (st.key ? (S?.slides || []).find(s => s.key === st.key) || null : null);
  const wide = () => stage.canvas.clientWidth >= 760;
  function open(key) { if (key === st.key) return; st.key = key; st.sel = null; st.shown = new Set(); }
  function close() { st.key = null; st.sel = null; }

  function build() {
    if (group) return;
    group = new THREE.Group(); group.name = 'slide';
    plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2a2d35, toneMapped: false }));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x0c0d10 })); back.position.z = -0.02; back.name = 'back';
    ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 40), new THREE.MeshBasicMaterial({ color: 0x19c8f5, depthTest: false, transparent: true })); ring.renderOrder = 6; ring.visible = false;
    group.add(back, plane, ring);
  }
  // işaretin levha üzerindeki yeri (yerel)
  const local = mk => new THREE.Vector3((mk.x - 0.5) * dims.W, (0.5 - mk.y) * dims.H, 0.03);
  // sahneye koy: levha boyutu, doku, etiketler. origin: organın ortası (dünya)
  function apply(origin) {
    const s = cur(); if (!s) return;
    build();
    if (!group.parent) root.add(group);
    group.visible = true; group.position.copy(origin);
    const asp = s.h / s.w;
    if (asp <= 0.8) { dims.W = 12; dims.H = 12 * asp; } else { dims.H = 9.6; dims.W = 9.6 / asp; }
    plane.scale.set(dims.W, dims.H, 1);
    group.getObjectByName('back').scale.set(dims.W + 0.16, dims.H + 0.16, 1);
    if (texKey !== s.key) {
      if (tex) { tex.dispose(); tex = null; }
      plane.material.map = null; plane.material.color.set(0x2a2d35); plane.material.needsUpdate = true;
      texKey = s.key; st.state = 'loading';
      loader.load(s.file, t => {
        if (texKey !== s.key) { t.dispose(); return; }
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy());
        tex = t; plane.material.map = t; plane.material.color.set(0xffffff); plane.material.needsUpdate = true;
        st.state = ''; stage.requestRender(); refresh();
      }, undefined, () => { if (texKey === s.key) { st.state = 'error'; refresh(); } });
    }
    group.updateMatrixWorld(true);
    setLabels();
  }
  function detach() { if (group) group.visible = false; }
  // moddan ya da sekmeden çıkınca doku bırakılır (bellek)
  function dispose() { detach(); if (tex) { tex.dispose(); tex = null; } if (plane) { plane.material.map = null; plane.material.needsUpdate = true; } texKey = null; }

  const nameOf = (mk, i) => (st.hide && !st.shown.has(i) && st.sel !== i ? '' : mk.de);
  function setLabels() {
    const s = cur(); if (!s || !group) { labels.set([]); return; }
    const W = p => group.localToWorld(p.clone()), w = wide(), out = [];
    // geniş ekranda adlar levhanın iki yanında sütun; sütun içinde işaretin yüksekliğine göre sıralı ve aralıklı
    const side = { l: [], r: [] };
    s.marks.forEach((mk, i) => side[mk.x < 0.5 ? 'l' : 'r'].push({ mk, i }));
    for (const k of ['l', 'r']) {
      const arr = side[k].sort((a, b) => a.mk.y - b.mk.y), gap = 0.95, top = dims.H / 2 + 0.2;
      let last = Infinity;
      for (const { mk, i } of arr) {
        const at = local(mk), nm = nameOf(mk, i), on = st.sel === i;
        if (!w) { out.push({ text: `<span data-slm="${i}"><b>${i + 1}</b>${on && nm ? ' ' + esc(nm) : ''}</span>`, p: W(at), cls: 'mk sl xpick ' + (on ? 'on' : 'num') }); continue; }
        let y = Math.min(at.y, top, last - gap); last = y;
        const lp = new THREE.Vector3((k === 'l' ? -1 : 1) * (dims.W / 2 + 0.55), y, 0.03);
        out.push({ text: `<span data-slm="${i}"><b>${i + 1}</b>${nm ? ' ' + esc(nm) : ''}</span>`, p: W(lp), at: W(at), cls: 'mk sl xpick' + (on ? ' on' : ''), align: k === 'l' ? 'end' : 'start' });
      }
    }
    labels.set(out);
    const sel = st.sel != null ? s.marks[st.sel] : null;
    ring.visible = !!sel; if (sel) { ring.position.copy(local(sel)); ring.position.z = 0.04; ring.scale.setScalar(Math.max(0.8, dims.W / 12)); }
    stage.requestRender();
  }
  function frame() {
    const s = cur(); if (!s || !group) return;
    const o = group.position, w = wide(), hasL = s.marks.some(mk => mk.x < 0.5), hasR = s.marks.some(mk => mk.x >= 0.5), pad = 3.0;
    const b = new THREE.Box3(new THREE.Vector3(o.x - dims.W / 2 - (w && hasL ? pad : 0.2), o.y - dims.H / 2 - 0.2, o.z - 0.1), new THREE.Vector3(o.x + dims.W / 2 + (w && hasR ? pad : 0.2), o.y + dims.H / 2 + 0.2, o.z + 0.1));
    stage.frameBox(b, new THREE.Vector3(0, 0, 1));
  }
  function select(i) {
    st.sel = st.sel === i ? null : i;
    if (st.sel != null) st.shown.add(st.sel);
    setLabels(); refresh();
    if (st.sel != null) document.getElementById('info')?.querySelector('.sl-marks li.on')?.scrollIntoView({ block: 'nearest' });
  }
  // levhaya tıklama: en yakın işaret (levha genişliğinin %4'ü içinde) seçilir; levhaya rastlayan her tıklama işlenmiş sayılır
  function pickAt(x, y) {
    const s = cur(); if (!s || !group?.visible) return false;
    const rect = stage.canvas.getBoundingClientRect();
    ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    const h = ray.intersectObject(plane, false)[0]; if (!h?.uv) return false;
    const u = h.uv.x, v = 1 - h.uv.y, asp = dims.H / dims.W;
    let best = -1, bd = 0.04;
    s.marks.forEach((mk, i) => { const d = Math.hypot(mk.x - u, (mk.y - v) * asp); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) select(best);
    return true;
  }

  // --- panel ---
  // basamağın görünüm seçici satırı: Şema ve o basamağın preparatları
  function switchHTML(lv) {
    const L = list(lv); if (!L.length) return '';
    return `<div class="sl-switch"><button data-slv="" class="${st.key ? '' : 'active'}">${tx('Şema', 'Diagram')}</button>${L.map(s => `<button data-slv="${esc(s.key)}" class="${st.key === s.key ? 'active' : ''}" lang="de" title="${esc(s.title_de)}">◉ ${esc(s.tab_de || s.title_de)}</button>`).join('')}</div>`;
  }
  function html() {
    const s = cur(); if (!s) return '';
    const ul = a => (a?.length ? `<ul class="mk-facts" lang="de">${a.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '');
    return `<div class="sl-box">
      <div class="ch-title" lang="de">${esc(s.title_de)}</div>
      <div class="chips"><span class="chip sl-real">${tx('Gerçek preparat', 'Real Präparat')}</span>${s.stain_de ? `<span class="chip" lang="de">${esc(s.stain_de)}</span>` : ''}${s.mag ? `<span class="chip">${esc(s.mag)}</span>` : ''}</div>
      ${st.state === 'loading' ? `<p class="htext dim">${tx('Fotoğraf yükleniyor…', 'Loading photo…')}</p>` : st.state === 'error' ? `<p class="htext dim">${tx('Fotoğraf yüklenemedi (çevrimdışıysan önce bir kez çevrimiçi açılmalı).', 'Could not load the photo (to use it offline, open it once while online).')}</p>` : ''}
      ${s.tr ? `<p class="htext" data-content>${esc(pick(s, 'tr'))}</p>` : ''}
      <label class="hc-toggle"><input type="checkbox" data-slh="1" ${st.hide ? 'checked' : ''}> ${tx('Adları gizle', 'Hide names')} <small>${tx('(kendini sına: numaraya tıkla, adı açılır)', '(test yourself: click a number to reveal its name)')}</small></label>
      <ol class="sl-marks">${s.marks.map((mk, i) => { const open = !st.hide || st.shown.has(i) || st.sel === i; return `<li data-slm="${i}" class="${st.sel === i ? 'on' : ''}">${open ? `<b lang="de">${esc(mk.de)}</b>${mk.tr && st.sel === i ? `<p data-content>${esc(pick(mk, 'tr'))}</p>` : ''}` : '<span class="dim">?</span>'}</li>`; }).join('')}</ol>
      ${s.diag_de?.length ? `<details class="mk-more"><summary lang="de">Erkennungsmerkmale und Differenzialdiagnose</summary>${ul(s.diag_de)}</details>` : ''}
      <p class="sl-credit">${tx('Foto', 'Photo')}: ${esc(s.credit)} · <a href="${esc(s.license_url || '#')}" target="_blank" rel="noopener noreferrer">${esc(s.license)}</a> · <a href="${esc(s.source)}" target="_blank" rel="noopener noreferrer">${/commons\.wikimedia\.org/.test(s.source || '') ? 'Wikimedia Commons' : tx('Kaynak', 'Source')}</a>${s.changed ? ` · ${esc(changedText(s.changed))}` : ''}</p>
    </div>`;
  }
  // panel tıklaması; dönen: 'view' (görünüm değişti: çağıran yeniden kurar ve kadrajlar), true (işlendi), false
  function click(e) {
    const t = e.target.closest('[data-slv],[data-slm],[data-slh]'); if (!t) return false;
    if (t.dataset.slv !== undefined) { const k = t.dataset.slv || null; if (k === st.key) return true; if (k) open(k); else close(); return 'view'; }
    if (t.dataset.slh) { st.hide = !st.hide; if (st.hide) { st.shown = new Set(); st.sel = null; } setLabels(); refresh(); return true; }
    if (t.dataset.slm !== undefined) { select(+t.dataset.slm); return true; }
    return false;
  }
  // etiket tıklaması
  function labelClick(e) {
    const i = e.target.closest('.lbl')?.querySelector('[data-slm]')?.dataset.slm;
    if (i === undefined) return false;
    select(+i); return true;
  }

  return {
    load, list, cur, open, close, apply, detach, dispose, frame, pickAt, html, switchHTML, click, labelClick, setLabels,
    active: () => !!cur(), key: () => st.key, get state() { return st; }, get data() { return S; },
    // test için: işaretin ekrandaki yeri
    markScreen(i) { const s = cur(); if (!s || !group) return null; const p = group.localToWorld(local(s.marks[i])).project(stage.camera), r = stage.canvas.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; },
  };
}
