// Akciğerin "Solunum" sekmesi (src/lung-breath.js; #m=micro:lung:resp): nephroncheck.mjs'in karşılığı. Denetlenenler:
//  - Mechanik: her hacim (`volumes`) ve mekanik öğesinin (`mechanics`) sahnede etiketi var mı, etikete tıklamak öğeyi
//    seçiyor mu (liste kartı açık, kart dolu), seçime göre eğriler (spirogram; ikinci eğri: basınçlar | Ruhedehnungskurve
//    | forcierte Exspiration; hacimde spirogram bandı ve köşeli ayraç), 3B parçası gerçek fareyle tıklanınca seçiliyor mu
//    (ekran ızgarası taranır); spirogramdaki köşeli ayraç tıklaması; canlı değerler (sakin solukta P_pl −5 → −8, P_alv
//    ∓1 cmH₂O; maksimal inspirasyon), canlı etiket.
//  - Gasaustausch: her gaz öğesi (aynı denetimler; eğriler: kapiller PO₂ ve O₂ bağlanma eğrisi), sekiz `path` adımının her
//    biri (sırası, seçili, kartında PO₂ / PCO₂, iki eğri, parıltı), Önceki / Sonraki, sahnedeki adım nesnelerinin 3B
//    tıklaması; model değerleri (SaO₂ ca. 97 %, SvO₂ ca. 75 %, CaO₂ ca. 20 ml/dl, kapiller sonu = PAO₂).
//  - Einflüsse: her etki (seçili, sahne türü, en az bir eğri ve normal eğri kesik çizgi, kartta Lungenfunktion (veride
//    varsa) ve Blut listeleri, hedef çipleri, sahnede ✕ / ↑ etiketi ve görünür hedef halkası, model normalden farklı).
//  - Derin bağlantılar (parça, gaz öğesi, adım, etki; XSS sondası).
//  - Panel taşması (her boyutta ölçülür; asıl ölçüt 375x812): üç görünümün bütün durumları (her öğe kartı açık, her adım,
//    her etki ve her hedef çipi), kırpılan düğme yazısı; SVG içinde <sub> yok; konsol hatası yok.
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md); kaynak dosya düzenlenirken
// çalıştırma (geliştirme sunucusu sayfayı yeniler: sınama kendini baştan başlatır, en çok 6 kez).
// Kullanım: node breathcheck.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools, OVERFLOW } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const P = 'window.__anatomi.micro.physio';
const c = await connect();
const T = tools(c, W), { ev, click } = T;
const PROBE = `((x, y) => ${P}.probe(x, y))`;
const MECH_PLOT = { fev1: 'fe', expiration: 'fe', resistance: 'fe', compliance: 'pv', surface: 'pv' };
let out, bad;
for (let attempt = 1; ; attempt++) {
  out = { size: W ? `${W}x${H}` : 'pencere', attempt, parts: {}, live: {}, steps: {}, mods: {}, links: {}, overflow: {}, problems: [] };
  bad = m => out.problems.push(m);
  try { await run(); const same = await ev(`window.__breathMark === ${attempt}`).catch(() => false); if (!same) throw new Error('sayfa yenilendi'); break; }
  catch (e) { if (attempt >= 6) { bad('sınama tamamlanamadı: ' + String(e.message).slice(0, 200)); break; } console.error(`deneme ${attempt}: ${String(e.message).slice(0, 700)} -> yeniden`); }
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e) && !/\[vite\]|WebSocket|Failed to fetch dynamically/.test(e)).slice(0, 10);
if (out.errors.length) bad(`konsol hatası: ${out.errors.length}`);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();

async function run() {
const ready = await start(c, ORIGIN + '#m=micro:lung:resp', `window.__anatomi?.state?.primary?.type === 'micro' && window.__anatomi.micro.tab() === 'resp' && !!${P}?.data && !!${P}.group`, W, H);
if (!ready) throw new Error('Solunum sekmesi açılmadı');
await ev(`window.__breathMark = ${out.attempt}; 1`);
c.events.length = 0;   // önceki denemelerin konsol kayıtları sayılmasın
const sleep = ms => c.sleep(ms);
const J = JSON.stringify;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const tap = sel => ev(`(() => { const e = document.querySelector(${J(sel)}); e?.dispatchEvent(new MouseEvent('click', { bubbles: true })); return !!e; })()`);
const st = () => ev(`(() => { const s = ${P}.state; return { view: s.view, part: s.part, step: s.step, mod: s.mod }; })()`);
const labelKeys = () => ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
const clickLabel = k => ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); return !!l; })()`);
const setView = async v => { if ((await st()).view !== v) { await tap(`#info [data-brv="${v}"]`); await sleep(1200); } };
const partOff = async () => { if ((await st()).part) { await tap('#info .mk-item.on .mk-h[data-bra="close"]'); await sleep(300); } };
const stepOff = async () => { if ((await st()).step) { await tap('#info .ch-steps li.on'); await sleep(300); } };
const D = await ev(`(() => { const d = ${P}.data; return { volumes: d.volumes.map(x => x.key), mechanics: d.mechanics.map(x => x.key), gas: d.gas.map(x => x.key), path: d.path.map(x => x.key),
  mods: [...d.clinic, ...d.shifts, ...d.conditions].map(x => ({ key: x.key, lung: (x.lung_de || []).length, blood: (x.blood_de || []).length })) }; })()`);
await ev(`${P}.seek(1.2)`);   // canlandırma durur (etiketler ve parçalar sabit)

// her öğe: etiket, etiket tıklaması, kart, eğriler, gerçek fareyle 3B tıklama
async function partsCheck(view, keys, name, plots) {
  await setView(view); await partOff(); await stepOff();
  const info = await ev(`${P}.info()`);
  if (info.scene !== view) bad(`${name}: sahne ${info.scene}`);
  const missP = keys.filter(k => !info.parts.includes(k)); if (missP.length) bad(`${name}: sahnede parçası yok: ${missP.join(', ')}`);
  const lk = await labelKeys();
  const missL = keys.filter(k => !lk.includes(k)); if (missL.length) bad(`${name}: etiketi yok: ${missL.join(', ')}`);
  let labelOk = 0, cardOk = 0, plotOk = 0;
  for (const k of keys) {
    await partOff();
    await clickLabel(k); await sleep(320);
    const r = await ev(`(() => { const i = document.getElementById('info'), on = i.querySelector('.mk-item.on');
      return { part: ${P}.state.part, view: ${P}.state.view, on: on?.dataset.brp || null, card: (on?.innerText || '').length, label: !!document.querySelector('#labels .lbl.on [data-mk="${k}"]'),
        plots: [...i.querySelectorAll('svg.br-plot')].map(s => s.id + ':' + s.querySelectorAll('polyline').length), band: !!i.querySelector('#br-spiro .br-band'), br: i.querySelector('#br-spiro .br-br.on')?.dataset.brp || null,
        sub: i.querySelectorAll('svg sub').length }; })()`);
    if (r.part === k && r.on === k && r.view === view && r.label) labelOk++; else bad(`${name}: etiket ${k} seçmedi ${J(r)}`);
    if (r.card > 150) cardOk++; else bad(`${name}: ${k} kartı boş (${r.card})`);
    const want = plots(k), have = r.plots.filter(p => +p.split(':')[1] > 0).map(p => p.split(':')[0]);
    const vol = view === 'mech' && D.volumes.includes(k) && k !== 'fev1';
    if (want.every(p => have.includes(p)) && !r.sub && (!vol || (r.band && r.br === k))) plotOk++; else bad(`${name}: ${k} eğrileri ${J({ want, have, band: r.band, br: r.br, sub: r.sub })}`);
  }
  await partOff();
  const hit = await T.scan(PROBE);
  const missH = keys.filter(k => !hit[k]); if (missH.length) bad(`${name}: 3B parçası tıklanamıyor: ${missH.join(', ')}`);
  let pickOk = 0;
  for (const k of keys.filter(k => hit[k])) {
    await partOff();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`${name}: ${k} için açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await sleep(420);
    const s = await st();
    if (s.part === k && s.view === view) pickOk++; else bad(`${name}: 3B tıklama ${k} yerine ${s.view}/${s.part}`);
  }
  await partOff();
  out.parts[name] = { items: keys.length, labels: keys.filter(k => lk.includes(k)).length, labelOk, cardOk, plotOk, pickable: keys.filter(k => hit[k]).length, pickOk };
  return hit;
}

// ---------------- Mechanik ----------------
await partsCheck('mech', D.volumes, 'Lungenvolumina', k => ['br-spiro', 'br-' + (MECH_PLOT[k] || 'press')]);
await partsCheck('mech', D.mechanics, 'Atemmechanik', k => ['br-spiro', 'br-' + (MECH_PLOT[k] || 'press')]);
// spirogramın köşeli ayraçları tıklanır
{
  let ok = 0;
  for (const k of ['vt', 'irv', 'erv', 'rv', 'vc', 'frc', 'tlc']) {
    await partOff();
    await tap(`#br-spiro .br-br[data-brp="${k}"]`); await sleep(300);
    if ((await st()).part === k) ok++; else bad(`spirogram ayracı ${k} seçmedi (${(await st()).part})`);
  }
  await partOff();
  out.parts.brackets = `${ok}/7`;
}
// canlı değerler: sakin soluk (P_pl −5 → −8, P_alv ∓1), maksimal inspirasyon (TLC), canlı etiket
{
  const at = async t => { await ev(`${P}.seek(${t})`); await sleep(150); return ev(`(() => { const m = ${P}.model(); return { v: m.end.v, ppl: m.end.ppl, palv: m.end.palv, live: document.getElementById('br-live')?.textContent || '', lab: document.querySelector('#labels [data-lv="ppl"]')?.textContent || null, plate: !!${P}.group }; })()`); };
  const a = await at(0), b = await at(2), i1 = await at(1), e1 = await at(3.5), mi = await at(16.5), mx = await at(18), rv = await at(24);
  out.live = { frc: [a.v, a.ppl], endInsp: [b.v, b.ppl], insp: i1.palv, exp: e1.palv, tlc: [mx.v, mx.ppl], rv: [rv.v, rv.ppl], text: mi.live, label: b.lab };
  if (!near(a.v, 2.5, 0.01) || !near(a.ppl, -5, 0.15) || !near(b.v, 3.0, 0.01) || !near(b.ppl, -8, 0.15)) bad(`P_pl / V sakin solukta ${J(out.live)}`);
  if (!near(i1.palv, -1, 0.1) || !near(e1.palv, 1, 0.1)) bad(`P_alv ${J(out.live)}`);
  if (!near(mx.v, 6, 0.02) || !near(rv.v, 1.3, 0.02) || !/max\. Inspiration/.test(mi.live) || !/cmH₂O/.test(mi.live)) bad(`maksimal inspirasyon / ekspirasyon ${J(out.live)}`);
  if (!b.lab || !/^−8/.test(b.lab)) bad(`canlı P_pl etiketi ${b.lab}`);
  await ev(`${P}.seek(1.2)`);
}

// ---------------- Gasaustausch ----------------
const gasHit = await partsCheck('gas', D.gas, 'Gasaustausch', () => ['br-cap', 'br-odc']);
{
  await stepOff();
  const listed = await ev(`[...document.querySelectorAll('#info .ch-steps li[data-brs]')].map(e => e.dataset.brs)`);
  if (J(listed) !== J(D.path)) bad(`adımlar: ${J(listed)}`);
  let ok = 0;
  for (const k of D.path) {
    if ((await st()).step === k) { await tap(`#info .ch-steps li[data-brs="${k}"]`); await sleep(300); }
    await tap(`#info .ch-steps li[data-brs="${k}"]`); await sleep(450);
    const r = await ev(`(() => { const i = document.getElementById('info'), card = i.querySelector('.ch-card');
      return { on: i.querySelector('.ch-steps li.on')?.dataset.brs || null, step: ${P}.state.step, card: (card?.innerText || '').length, pp: /PO₂ .+ PCO₂ /.test(card?.innerText || ''),
        cap: i.querySelectorAll('#br-cap polyline').length, odc: i.querySelectorAll('#br-odc polyline').length, glow: window.__anatomi.micro.highlight?.().length ?? -1, labels: document.querySelectorAll('#labels .lbl').length }; })()`);
    if (r.on === k && r.step === k && r.card > 80 && r.pp && r.cap >= 2 && r.odc >= 1 && r.glow > 0 && r.labels > 0) ok++; else bad(`adım ${k}: ${J(r)}`);
  }
  // Önceki / Sonraki
  await stepOff(); await tap(`#info .ch-steps li[data-brs="${D.path[0]}"]`); await sleep(300);
  await tap('#info [data-bra="next"]'); await sleep(300); const s1 = (await st()).step;
  await tap('#info [data-bra="prev"]'); await sleep(300); const s0 = (await st()).step;
  if (s1 !== D.path[1] || s0 !== D.path[0]) bad(`Önceki / Sonraki: ${s1} / ${s0}`);
  await stepOff();
  // sahnedeki adım nesneleri (hava yolu, akciğer kapilleri, arter, doku, ven): 3B tıklama adımı seçer
  const objs = (await ev(`${P}.info().steps`)) || [];
  let pick = 0;
  for (const k of objs) {
    if (!gasHit[k]) { bad(`adım nesnesi 3B tıklanamıyor: ${k}`); continue; }
    await stepOff();
    const p = await T.best(PROBE, k, gasHit[k]); if (!p) { bad(`adım nesnesi ${k}: açıkta nokta yok`); continue; }
    await click(p[0], p[1]); await sleep(400);
    if ((await st()).step === k) pick++; else bad(`adım nesnesi ${k} tıklaması ${(await st()).step} seçti`);
  }
  await stepOff();
  out.steps = { ok: `${ok}/${D.path.length}`, objects: `${pick}/${objs.length}` };
  // model: ders kitabı değerleri
  await ev(`${P}.seek(1.2)`);
  const m = await ev(`(() => { const e = ${P}.model().end; return { sao2: e.sao2, svo2: e.svo2, cao2: e.cao2, endcap: e.endcap }; })()`);
  out.steps.model = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.round(v * 10) / 10]));
  if (!near(m.sao2, 97, 1) || !near(m.svo2, 75, 1) || !near(m.cao2, 20, 0.6) || !near(m.endcap, 100, 0.5)) bad(`gaz modeli ${J(m)}`);
}

// ---------------- Einflüsse ----------------
await setView('mod');
{
  const listed = await ev(`[...document.querySelectorAll('#info .ch-mods [data-brm]')].map(e => e.dataset.brm)`);
  if (J(listed) !== J(D.mods.map(m => m.key))) bad(`etkiler: ${J(listed)}`);
  let ok = 0; const marks = {};
  const N = await ev(`(() => { const s = ${P}.state, m = s.mod; s.mod = null; const P0 = ${P}.model().P; s.mod = m; return P0; })()`);
  for (const M of D.mods) {
    const k = M.key;
    await ev(`(() => { const b = document.querySelector('#info [data-brm="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(800);
    const r = await ev(`(() => { const i = document.getElementById('info'), card = [...i.querySelectorAll('.ch-card')].find(x => x.querySelector('.ch-sub')), subs = card ? [...card.querySelectorAll('.ch-sub')] : [];
      const list = t => { const s = subs.find(x => x.textContent.trim().toLowerCase() === t.toLowerCase()); return s?.nextElementSibling?.querySelectorAll('li').length || 0; };
      let rings = 0; ${P}.group.traverse(o => { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v && o.isMesh && o.userData.brMark && o.material?.color && (o.material.color.getHex() === 0xff5a4d || o.material.color.getHex() === 0x7dff8a)) rings++; });
      const P1 = ${P}.model().P, N = ${J(N)}, changed = Object.keys(N).filter(q => typeof N[q] === 'number' && Math.abs((P1[q] ?? N[q]) - N[q]) > 1e-9).length;
      return { on: i.querySelector('[data-brm].on')?.dataset.brm || null, plots: i.querySelectorAll('svg.br-plot').length, norm: i.querySelectorAll('svg.br-plot polyline.br-norm').length, lung: list('Lungenfunktion'), blood: list('Blut'),
        card: (card?.innerText || '').length, chips: card ? card.querySelectorAll('.br-chip').length : 0, marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length, rings,
        targets: Object.keys(${P}.info().marks).length, scene: ${P}.info().scene, changed, sub: i.querySelectorAll('svg sub').length }; })()`);
    marks[k] = `${r.scene}:${r.marks}/${r.targets}`;
    if (r.on === k && r.plots >= 1 && r.norm >= 1 && (M.lung < 2 || r.lung >= 2) && r.blood >= 2 && r.card > 150 && r.chips === r.targets && r.marks >= 1 && r.rings >= 1 && r.targets >= 1 && r.changed >= 1 && !r.sub) ok++;
    else bad(`etki ${k}: ${J(r)}`);
  }
  out.mods = { ok: `${ok}/${D.mods.length}`, marks };
  // hedef çipi: parça kartı açılır, sahne değişmez
  { await ev(`(() => { const b = document.querySelector('#info [data-brm="asthma"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(600);
    await tap('#info .ch-card .br-chip[data-brp="resistance"]'); await sleep(400);
    const r = await ev(`({ part: ${P}.state.part, view: ${P}.state.view, card: (document.querySelector('#info .br-partcard .mk-item.on')?.innerText || '').length })`);
    if (r.part !== 'resistance' || r.view !== 'mod' || r.card < 150) bad(`hedef çipi: ${J(r)}`);
    await tap('#info .ch-card .br-chip[data-brp="resistance"]'); await sleep(300); }
  await ev(`(() => { document.querySelector('#info [data-brm].on')?.click(); return 1; })()`); await sleep(600);
}

// ---------------- derin bağlantılar ----------------
{
  const go = async (h, js) => { await ev(`location.hash = ${J(h)}; 1`); await sleep(1500); return ev(`({ s: ${js}, hash: decodeURIComponent(location.hash), tab: window.__anatomi.micro.tab() })`); };
  const L = [
    ['#m=micro:lung:resp:mech:frc', `${P}.state.view + ':' + ${P}.state.part`, 'mech:frc'],
    ['#m=micro:lung:resp:gas:odc', `${P}.state.view + ':' + ${P}.state.part`, 'gas:odc'],
    ['#m=micro:lung:resp:gas:diffuse', `${P}.state.view + ':' + ${P}.state.step`, 'gas:diffuse'],
    ['#m=micro:lung:resp:mod:asthma', `${P}.state.view + ':' + ${P}.state.mod`, 'mod:asthma'],
  ];
  for (const [h, js, want] of L) { const r = await go(h, js); out.links[h] = r.s; if (r.s !== want || r.hash !== h || r.tab !== 'resp') bad(`derin bağlantı ${h}: ${J(r)}`); }
  await ev(`location.hash = '#m=micro:lung:resp:mod:%3Cimg%20src=x%3E'; 1`); await sleep(1200);
  const x = await ev(`({ v: ${P}.state.view, m: ${P}.state.mod, img: document.querySelectorAll('#info img[src="x"], #labels img').length })`);
  out.links.xss = x;
  if (x.v !== 'mod' || (x.m !== null && !D.mods.some(m => m.key === x.m)) || x.img) bad(`XSS sondası: ${J(x)}`);   // bilinmeyen anahtar yok sayılır: önceki etki kalabilir
  await ev(`location.hash = '#m=micro:lung:resp'; 1`); await sleep(1500);
  await ev(`${P}.seek(1.2)`);
}

// ---------------- panel taşması ----------------
{
  const note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad(`taşma ${where}: ${J(r)}`); };
  const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
  let n = 0;
  const measure = async where => { await openAll(); note(where, await ev(OVERFLOW)); n++; const s = await ev(`document.querySelectorAll('#info svg sub').length`); if (s) bad(`SVG içinde <sub> (${where})`); };
  const clipped = async where => { const cl = await ev(`[...document.querySelectorAll('#info .ch-views button, #info .ch-mods button, #info .htabs button, #info .hc-ctl button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`); if (cl.length) bad(`kırpılan düğme yazısı (${where}): ${cl.join(', ')}`); };
  const items = async (where, keys) => { for (const k of keys) { await ev(`(() => { const e = document.querySelector('#info .mk-item[data-brp="${k}"]'); if (e && !e.classList.contains('on')) e.click(); return 1; })()`); await sleep(110); await measure(`${where}.${k}`); } };
  await setView('mech'); await partOff(); await measure('mech'); await clipped('mech');
  await items('mech', [...D.volumes, ...D.mechanics]); await partOff();
  await setView('gas'); await measure('gas'); await clipped('gas');
  await items('gas', D.gas); await partOff();
  for (const k of D.path) { if ((await st()).step !== k) { await tap(`#info .ch-steps li[data-brs="${k}"]`); await sleep(120); } await measure(`gas ${k}`); }
  await stepOff();
  await setView('mod'); await measure('mod'); await clipped('mod');
  for (const M of D.mods) {
    await ev(`(() => { const b = document.querySelector('#info [data-brm="${M.key}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(160); await measure(`mod ${M.key}`);
    const tg = await ev(`[...document.querySelectorAll('#info .ch-card .br-chip[data-brp]')].map(b => b.dataset.brp)`);
    for (const t of tg) { await ev(`(() => { const b = document.querySelector('#info .ch-card .br-chip[data-brp="${t}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(120); await measure(`mod ${M.key}.${t}`); }
  }
  await clipped('mod (etki)');
  out.overflow = { states: n };
}
}
