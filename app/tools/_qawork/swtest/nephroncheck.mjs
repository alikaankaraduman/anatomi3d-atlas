// Böbreğin "Nefron" sekmesi (src/kidney-nephron.js; #m=micro:kidney:nephron): heartmicro.mjs'in Kanallar bölümünün
// karşılığı. Denetlenenler:
//  - Segmente: her segmentin etiketi var mı, etikete tıklamak segmenti seçiyor mu, 3B parçası gerçek fareyle tıklanınca
//    seçiliyor mu (ekran ızgarası taranır; seçim yokken yol tam boyuttadır); her segment seçiliyken hücresindeki HER
//    taşıyıcının (glomerulusta her filtrasyon öğesinin) etiketi, etiket tıklaması ve 3B tıklaması; eğri (su, Na⁺,
//    ozmolalite; glomerulusta basınç eğrisi), segment kartı ve taşıyıcı kartı; derin bağlantıyla taşıyıcı açma.
//  - Konzentrierung: sekiz adımın her biri (seçili, kartı ve iki eğrisi var, `adh` / `water` adımı durumu seçer), iki
//    durum (Antidiurese | Wasserdiurese: eğri ve sahnedeki son idrar etiketi), Vasa recta etiketi ve 3B tıklaması.
//  - Einflüsse: her etki (seçili, eğride normal eğri kesik çizgi, kartta Urin ve Blut listeleri, sahnede ✕ / ↑ işareti
//    ve görünür hedef halkası).
//  - Panel taşması (her boyutta ölçülür; asıl ölçüt 375x812): üç görünümün bütün durumları (her segment ve parçası, her
//    adım ve iki durum, her etki), kırpılan düğme yazısı; SVG içinde <sub> yok; konsol hatası yok.
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md); kaynak dosya düzenlenirken
// çalıştırma (geliştirme sunucusu sayfayı yeniler, sınama yarıda düşer: yeniden çalıştır).
// Kullanım: node nephroncheck.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools, OVERFLOW } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const P = 'window.__anatomi.micro.physio';
const c = await connect();
const T = tools(c, W), { ev, click } = T;
const PROBE = `((x, y) => ${P}.probe(x, y))`;
let out, bad;
// Başka bir ajan kaynak dosya kaydederse geliştirme sunucusu sayfayı yeniler: sınama baştan çalışır (en çok 6 kez).
// Yenilenme, sayfaya baştan konan işaretin kaybolmasından anlaşılır.
for (let attempt = 1; ; attempt++) {
  out = { size: W ? `${W}x${H}` : 'pencere', attempt, segments: [], parts: [], conc: {}, mods: {}, overflow: {}, problems: [] };
  bad = m => out.problems.push(m);
  try { await run(); const same = await ev(`window.__nephMark === ${attempt}`).catch(() => false); if (!same) throw new Error('sayfa yenilendi'); break; }
  catch (e) { if (attempt >= 6) { bad('sınama tamamlanamadı: ' + String(e.message).slice(0, 200)); break; } console.error(`deneme ${attempt}: ${String(e.message).slice(0, 160)} -> yeniden`); }
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e) && !/\[vite\]|WebSocket|Failed to fetch dynamically/.test(e)).slice(0, 10);
if (out.errors.length) bad(`konsol hatası: ${out.errors.length}`);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();

async function run() {
const ready = await start(c, ORIGIN + '#m=micro:kidney:nephron', `window.__anatomi?.state?.primary?.type === 'micro' && window.__anatomi.micro.tab() === 'nephron' && !!${P}?.data && !!${P}.group`, W, H);
if (!ready) throw new Error('Nefron sekmesi açılmadı');
await ev(`window.__nephMark = ${out.attempt}; 1`);
c.events.length = 0;   // önceki denemelerin konsol kayıtları sayılmasın
const sleep = ms => c.sleep(ms);
const J = JSON.stringify;
const tap = sel => ev(`(() => { const e = document.querySelector(${J(sel)}); e?.click(); return !!e; })()`);
const st = () => ev(`(() => { const s = ${P}.state; return { view: s.view, seg: s.seg, part: s.part, step: s.step, conc: s.conc, mod: s.mod }; })()`);
const labelKeys = () => ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
const clickLabel = k => ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); return !!l; })()`);
const setView = async v => { await tap(`#info [data-knv="${v}"]`); await sleep(1100); };
// seçili segmenti kapat (başlığa tıkla); yol yeniden tam boyuta gelir, kamera döner
const deselectSeg = async () => { if ((await st()).seg) { await tap('#info .mk-item.on .mk-h[data-kna="close"]'); await sleep(950); } };
const partOff = async () => { if ((await st()).part) { await tap('#info button.ch-chip.on[data-knp]'); await sleep(250); } };
const D = await ev(`(() => { const d = ${P}.data; return { segs: d.segments.map(s => ({ key: s.key, parts: s.transporters.length ? s.transporters : (s.key === 'glom' ? d.filtration.map(f => f.key) : []) })),
  conc: d.conc.map(x => x.key), mods: [...d.diuretics, ...d.hormones, ...d.clinic].map(x => x.key) }; })()`);
await ev(`${P}.seek(2)`);   // canlandırma durur (etiketler ve noktalar sabit)

// ---------------- Segmente ----------------
await setView('seg'); await deselectSeg();
{
  const keys = await labelKeys(), segs = D.segs.map(s => s.key);
  const miss = segs.filter(k => !keys.includes(k)); if (miss.length) bad(`segment etiketi yok: ${miss.join(', ')}`);
  const res = Object.fromEntries(segs.map(k => [k, { label: keys.includes(k), labelOk: false, pickOk: false }]));
  for (const k of segs) {
    await deselectSeg();
    await clickLabel(k); await sleep(300);
    const s = await st(), on = await ev(`document.querySelector('#info .mk-item.on')?.dataset.kns || null`);
    if (s.seg === k && on === k) res[k].labelOk = true; else bad(`segment etiketi ${k} seçmedi (${s.seg} / ${on})`);
  }
  await deselectSeg();
  const hit = await T.scan(PROBE);
  for (const k of segs) {
    if (!hit[k]) { bad(`segmentin 3B parçası tıklanamıyor: ${k}`); continue; }
    await deselectSeg();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`segment ${k}: açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await sleep(400);
    const s = await st();
    if (s.seg === k) res[k].pickOk = true; else bad(`segment 3B tıklaması ${k} yerine ${s.seg}`);
  }
  for (const k of segs) out.segments.push({ seg: k, ...res[k], pickable: !!hit[k] });
}
// her segmentin taşıyıcıları / filtrasyon öğeleri
for (const S of D.segs) {
  await deselectSeg();
  await tap(`#info .mk-item[data-kns="${S.key}"]`); await sleep(1100);
  const info = await ev(`${P}.info()`);
  if (info.cell !== S.key) { bad(`${S.key}: hücre açılmadı (${info.cell})`); continue; }
  const missP = S.parts.filter(k => !info.parts.includes(k)); if (missP.length) bad(`${S.key}: sahnede parçası yok: ${missP.join(', ')}`);
  const keys = await labelKeys();
  const missL = S.parts.filter(k => !keys.includes(k)); if (missL.length) bad(`${S.key}: etiketi yok: ${missL.join(', ')}`);
  // panel: kart, çipler, eğri
  const panel = await ev(`(() => { const i = document.getElementById('info'); return { card: (i.querySelector('.mk-item.on')?.innerText || '').length, chips: [...i.querySelectorAll('.mk-item.on button.ch-chip[data-knp]')].map(b => b.dataset.knp),
    curves: i.querySelectorAll('#kn-plot .kn-w, #kn-plot .kn-na, #kn-plot .kn-osm').length, band: i.querySelector('#kn-plot .kn-band.on')?.dataset.kns || null, press: !!i.querySelector('#kn-press .kn-pk'), sub: i.querySelectorAll('#kn-plot sub, #kn-press sub').length }; })()`);
  if (panel.card < 200 || panel.curves < 3 || panel.band !== S.key || panel.sub || (S.key === 'glom' && !panel.press)) bad(`${S.key}: panel / eğri eksik ${J(panel)}`);
  const missC = S.parts.filter(k => !panel.chips.includes(k)); if (missC.length) bad(`${S.key}: listede yok: ${missC.join(', ')}`);
  let labelOk = 0, cardOk = 0;
  for (const k of S.parts) {
    await partOff();
    await clickLabel(k); await sleep(280);
    const r = await ev(`({ part: ${P}.state.part, chip: document.querySelector('#info button.ch-chip.on[data-knp]')?.dataset.knp || null, card: (document.querySelector('#info .kn-part')?.innerText || '').length })`);
    if (r.part === k && r.chip === k) labelOk++; else bad(`${S.key}: etiket ${k} seçmedi ${J(r)}`);
    if (r.card > 60) cardOk++; else bad(`${S.key}: ${k} kartı boş (${r.card})`);
  }
  await partOff();
  const hit = await T.scan(PROBE);
  const missH = S.parts.filter(k => !hit[k]); if (missH.length) bad(`${S.key}: 3B parçası tıklanamıyor: ${missH.join(', ')}`);
  let pickOk = 0;
  for (const k of S.parts.filter(k => hit[k])) {
    await partOff();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`${S.key}: ${k} için açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await sleep(350);
    const s = await st();
    if (s.part === k && s.seg === S.key) pickOk++; else bad(`${S.key}: 3B tıklama ${k} yerine ${s.seg}/${s.part}`);
  }
  await partOff();
  out.parts.push({ seg: S.key, parts: S.parts.length, labels: S.parts.filter(k => keys.includes(k)).length, labelOk, cardOk, pickable: S.parts.filter(k => hit[k]).length, pickOk });
}
await deselectSeg();
// derin bağlantı: taşıyıcı anahtarı ilk segmentini açar; zaman ileri sarılınca sıvı paketi ve değer satırı
{
  await ev(`location.hash = '#m=micro:kidney:nephron:seg:nkcc2'; 1`); await sleep(1500);
  const r = await ev(`({ s: ${P}.state.seg, p: ${P}.state.part, hash: decodeURIComponent(location.hash) })`);
  if (r.s !== 'tal' || r.p !== 'nkcc2' || r.hash !== '#m=micro:kidney:nephron:seg:nkcc2') bad(`derin bağlantı seg:nkcc2 ${J(r)}`);
  await ev(`${P}.seek(4.5)`); await sleep(300);
  const live = await ev(`document.getElementById('kn-time')?.textContent || ''`);
  if (!/dünn|PT/.test(live) || !/mosm\/kg/.test(live)) bad(`değer satırı: ${live}`);
  await ev(`location.hash = '#m=micro:kidney:nephron:mod:%3Cimg%20src=x%3E'; 1`); await sleep(1200);
  const x = await ev(`({ v: ${P}.state.view, m: ${P}.state.mod, img: document.querySelectorAll('#info img[src="x"], #labels img').length })`);
  if (x.v !== 'mod' || x.m !== null || x.img) bad(`XSS sondası: ${J(x)}`);
  await ev(`location.hash = '#m=micro:kidney:nephron'; 1`); await sleep(1500);
  await ev(`${P}.seek(2)`);
}

// ---------------- Konzentrierung ----------------
await setView('conc');
{
  const listed = await ev(`[...document.querySelectorAll('#info .ch-steps li[data-knc]')].map(e => e.dataset.knc)`);
  if (J(listed) !== J(D.conc)) bad(`adımlar: ${J(listed)}`);
  let ok = 0;
  for (const k of D.conc) {
    if ((await st()).step === k) { await tap(`#info .ch-steps li[data-knc="${k}"]`); await sleep(300); }
    await tap(`#info .ch-steps li[data-knc="${k}"]`); await sleep(450);
    const r = await ev(`({ on: document.querySelector('#info .ch-steps li.on')?.dataset.knc || null, card: (document.querySelector('#info .ch-card')?.innerText || '').length, curves: document.querySelectorAll('#kn-plot .kn-osm').length, state: ${P}.state.conc, step: ${P}.state.step, glow: window.__anatomi.micro.highlight?.().length ?? -1 })`);
    const wantState = k === 'adh' ? 'adh' : k === 'water' ? 'water' : null;
    if (r.on === k && r.step === k && r.card > 80 && r.curves === 2 && (!wantState || r.state === wantState)) ok++; else bad(`adım ${k}: ${J(r)}`);
  }
  out.conc.steps = `${ok}/${D.conc.length}`;
  if ((await st()).step) { await tap('#info .ch-steps li.on'); await sleep(300); }
  out.conc.states = {};
  for (const [z, end] of [['water', '50 mosm/kg'], ['adh', '1200 mosm/kg']]) {
    await tap(`#info [data-knz="${z}"]`); await sleep(500);
    const r = await ev(`({ state: ${P}.state.conc, active: document.querySelector('#info .kn-state .active')?.dataset.knz || null, main: !!document.querySelector('#kn-plot .kn-${z}:not(.kn-oth)'), other: !!document.querySelector('#kn-plot .kn-oth'),
      end: [...document.querySelectorAll('#labels .lbl.kn-num')].map(e => e.textContent).join(' | '), model: Math.round(${P}.model().end.osm) })`);
    out.conc.states[z] = r;
    if (r.state !== z || r.active !== z || !r.main || !r.other || !r.end.includes(end) || r.model !== parseInt(end, 10)) bad(`durum ${z}: ${J(r)}`);
  }
  const keys = await labelKeys();
  for (const k of ['tdl', 'tal', 'cd', 'vasa']) if (!keys.includes(k)) bad(`Konzentrierung: etiket yok: ${k}`);
  await clickLabel('vasa'); await sleep(400);
  if ((await st()).step !== 'vasa') bad(`Vasa recta etiketi adımı seçmedi (${(await st()).step})`);
  await tap('#info .ch-steps li.on'); await sleep(400);
  const hit = await T.scan(PROBE);
  out.conc.pickable = Object.keys(hit).sort();
  if (!hit.vasa) bad('Vasa recta 3B tıklanamıyor');
  else { const p = await T.best(PROBE, 'vasa', hit.vasa); if (p) { await click(p[0], p[1]); await sleep(400); } if ((await st()).step !== 'vasa') bad(`Vasa recta 3B tıklaması adımı seçmedi (${(await st()).step})`); }
  if ((await st()).step) { await tap('#info .ch-steps li.on'); await sleep(300); }
}

// ---------------- Einflüsse ----------------
await setView('mod');
{
  const listed = await ev(`[...document.querySelectorAll('#info .ch-mods [data-knm]')].map(e => e.dataset.knm)`);
  if (J(listed) !== J(D.mods)) bad(`etkiler: ${J(listed)}`);
  let ok = 0; const marks = {};
  for (const k of D.mods) {
    await ev(`(() => { const b = document.querySelector('#info [data-knm="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(750);
    const r = await ev(`(() => { const i = document.getElementById('info'), card = [...i.querySelectorAll('.ch-card')].find(x => x.querySelector('.ch-sub')), subs = card ? [...card.querySelectorAll('.ch-sub')] : [];
      const list = t => { const s = subs.find(x => x.textContent.trim() === t); return s?.nextElementSibling?.querySelectorAll('li').length || 0; };
      let rings = 0; ${P}.group.traverse(o => { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v && o.isMesh && o.userData.knMark && o.material?.color && (o.material.color.getHex() === 0xff5a4d || o.material.color.getHex() === 0x7dff8a)) rings++; });   // hedef halkası ya da hücre çerçevesi
      return { on: i.querySelector('[data-knm].on')?.dataset.knm || null, norm: i.querySelectorAll('#kn-plot .kn-norm').length, urine: list('Urin'), blood: list('Blut'), card: (card?.innerText || '').length,
        marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length, rings, targets: Object.keys(${P}.info().marks).length, cell: ${P}.info().cell }; })()`);
    marks[k] = `${r.cell}:${r.marks}/${r.targets}`;
    if (r.on === k && r.norm >= 3 && r.urine >= 2 && r.blood >= 2 && r.card > 120 && r.marks >= 1 && r.rings >= 1 && r.targets >= 1 && r.cell) ok++; else bad(`etki ${k}: ${J(r)}`);
  }
  out.mods = { ok: `${ok}/${D.mods.length}`, marks };
  await ev(`(() => { document.querySelector('#info [data-knm].on')?.click(); return 1; })()`); await sleep(600);
}

// ---------------- panel taşması ----------------
{
  const note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad(`taşma ${where}: ${J(r)}`); };
  const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
  const measure = async where => { await openAll(); note(where, await ev(OVERFLOW)); n++; };
  const clipped = async where => { const cl = await ev(`[...document.querySelectorAll('#info .ch-views button, #info .kn-state button, #info .ch-mods button, #info .htabs button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`); if (cl.length) bad(`kırpılan düğme yazısı (${where}): ${cl.join(', ')}`); };
  let n = 0;
  await setView('seg'); await deselectSeg(); await measure('seg'); await clipped('seg');
  for (const S of D.segs) {
    await tap(`#info .mk-item[data-kns="${S.key}"]`); await sleep(250); await measure(`seg ${S.key}`);
    for (const k of S.parts) { await ev(`(() => { const b = document.querySelector('#info button.ch-chip[data-knp="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(90); await measure(`seg ${S.key}.${k}`); }
  }
  await deselectSeg();
  await setView('conc'); await measure('conc'); await clipped('conc');
  for (const k of D.conc) { if ((await st()).step !== k) { await tap(`#info .ch-steps li[data-knc="${k}"]`); await sleep(120); } await measure(`conc ${k}`); }
  for (const z of ['water', 'adh']) { await tap(`#info [data-knz="${z}"]`); await sleep(150); await measure(`conc ${z}`); }
  await setView('mod'); await measure('mod'); await clipped('mod');
  for (const k of D.mods) {
    await ev(`(() => { const b = document.querySelector('#info [data-knm="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(150); await measure(`mod ${k}`);
    const tg = await ev(`[...document.querySelectorAll('#info .ch-card button.ch-chip[data-knp]')].map(b => b.dataset.knp)`);
    for (const t of tg) { await ev(`(() => { const b = document.querySelector('#info .ch-card button.ch-chip[data-knp="${t}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(120); await measure(`mod ${k}.${t}`); }
  }
  out.overflow = { states: n };
}
}
