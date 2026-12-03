// Karaciğerin "Safra" sekmesi (src/liver-bile.js; #m=micro:liver:bili): breathcheck.mjs'in karşılığı. Denetlenenler:
//  - Bilirubin: her `bilirubin` öğesinin sahnede etiketi var mı, etikete tıklamak öğeyi seçiyor mu (liste kartı açık, kart
//    dolu, etiket parlıyor), laboratuvar tablosu normal (beş satır, değerler normal), 3B parçası gerçek fareyle tıklanınca
//    seçiliyor mu (ekran ızgarası taranır); sekiz `path` adımının her biri (sırası, seçili, kartta yer ve biçim, parıltı,
//    molekül o adımda ve rengi adımın biçiminin rengi; kanda albümin kabuğu), Önceki / Sonraki, sahnedeki adım nesnelerinin
//    (dalak, kan damarı) 3B tıklaması; canlandırma bütün adımları sırayla dolaşıyor mu (seek).
//  - Gallensäuren: her `acids` öğesi (aynı denetimler; halka SVG'si altı yayla), altı `cycle` adımı (sırası, seçili, kartta
//    miktar (veride varsa) ve sahnede miktar etiketi, halkada seçili yay, parıltı), halkanın yaylarına tıklama, Önceki /
//    Sonraki, mide çıkışının (Mahlzeit) 3B tıklaması.
//  - Einflüsse: her ikter (seçili, Bilirubin sahnesi, laboratuvar tablosunun beş satırı etkinin `lab` değerleri, normal
//    kesik kutu, tür rozeti, kartta Labor ve Klinik listeleri (verideki kadar), hedef çipleri, sahnede ✕ / ↑ etiketi ve
//    görünür hedef halkası, model laboratuvarı = veri) ve her safra asidi etkisi (Gallensäuren sahnesi, halkada işaretli yay
//    ya da ok, kartta Mechanismus und Folgen listesi, çipler, işaretler, halkalar); hedef çipi parça kartını açar.
//  - Derin bağlantılar (parça, adım, etki; XSS sondası).
//  - Panel taşması (her boyutta ölçülür; asıl ölçüt 375x812): üç görünümün bütün durumları (her öğe kartı açık, her adım,
//    her etki ve her hedef çipi), kırpılan düğme yazısı; SVG içinde <sub> yok; konsol hatası yok. Dar ekranda sahnenin
//    etiketleri panelin altında kalmıyor mu (sahne ile tablo üst üste binmez: tablo paneldedir).
//  - Ekran görüntüleri: bile-<genişlik>-bil.png, -acid.png, -mod.png (bu klasöre).
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md); kaynak dosya düzenlenirken
// çalıştırma (geliştirme sunucusu sayfayı yeniler: sınama kendini baştan başlatır, en çok 6 kez).
// Kullanım: node bilecheck.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools, OVERFLOW } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const P = 'window.__anatomi.micro.physio';
const here = f => new URL('./' + f, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const c = await connect();
const T = tools(c, W), { ev, click } = T;
const PROBE = `((x, y) => ${P}.probe(x, y))`;
const LAB_ROWS = ['ucb', 'cb', 'urine_bili', 'urine_ubg', 'stool'];
let out, bad;
for (let attempt = 1; ; attempt++) {
  out = { size: W ? `${W}x${H}` : 'pencere', attempt, parts: {}, steps: {}, anim: {}, mods: {}, links: {}, overflow: {}, problems: [] };
  bad = m => out.problems.push(m);
  try { await run(); const same = await ev(`window.__bileMark === ${attempt}`).catch(() => false); if (!same) throw new Error('sayfa yenilendi'); break; }
  catch (e) { if (attempt >= 6) { bad('sınama tamamlanamadı: ' + String(e.message).slice(0, 200)); break; } console.error(`deneme ${attempt}: ${String(e.message).slice(0, 700)} -> yeniden`); }
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e) && !/\[vite\]|WebSocket|Failed to fetch dynamically/.test(e)).slice(0, 10);
if (out.errors.length) bad(`konsol hatası: ${out.errors.length}`);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();

async function run() {
const ready = await start(c, ORIGIN + '#m=micro:liver:bili', `window.__anatomi?.state?.primary?.type === 'micro' && window.__anatomi.micro.tab() === 'bili' && !!${P}?.data && !!${P}.group`, W, H);
if (!ready) throw new Error('Safra sekmesi açılmadı');
await ev(`window.__bileMark = ${out.attempt}; 1`);
c.events.length = 0;   // önceki denemelerin konsol kayıtları sayılmasın
const sleep = ms => c.sleep(ms);
const J = JSON.stringify;
const tap = sel => ev(`(() => { const e = document.querySelector(${J(sel)}); e?.dispatchEvent(new MouseEvent('click', { bubbles: true })); return !!e; })()`);
const st = () => ev(`(() => { const s = ${P}.state; return { view: s.view, part: s.part, step: s.step, mod: s.mod }; })()`);
const labelKeys = () => ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
const clickLabel = k => ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); return !!l; })()`);
const setView = async v => { if ((await st()).view !== v) { await tap(`#info [data-blv="${v}"]`); await sleep(1200); } };
const partOff = async () => { if ((await st()).part) { await tap('#info .mk-item.on .mk-h[data-bla="close"]'); await sleep(300); } };
const stepOff = async () => { if ((await st()).step) { await tap('#info .ch-steps li.on'); await sleep(300); } };
const modOn = async k => { await ev(`(() => { const b = document.querySelector('#info [data-blm="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(700); };
const labRows = () => ev(`[...document.querySelectorAll('#bl-lab [data-row]')].map(g => [g.dataset.row, g.dataset.v, g.dataset.n])`);
const D = await ev(`(() => { const d = ${P}.data; return { placeholder: !!d.placeholder, bilirubin: d.bilirubin.map(x => x.key), acids: d.acids.map(x => x.key),
  path: d.path.map(x => ({ key: x.key, form: x.form, where: x.where || '' })), cycle: d.cycle.map(x => ({ key: x.key, amount: x.amount || '' })),
  jaundice: d.jaundice.map(x => ({ key: x.key, type: x.type, lab: x.lab, lab_de: (x.lab_de || []).length, clinic_de: (x.clinic_de || []).length, target: x.target })),
  bileacid: d.bileacid.map(x => ({ key: x.key, effect_de: (x.effect_de || []).length, target: x.target })) }; })()`);
out.placeholder = D.placeholder;
await ev(`${P}.seek(1.2)`);   // canlandırma durur (etiketler ve parçalar sabit)

// her öğe: etiket, etiket tıklaması, kart, panel çizimi, gerçek fareyle 3B tıklama
async function partsCheck(view, keys, name, plot) {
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
      return { part: ${P}.state.part, view: ${P}.state.view, on: on?.dataset.blp || null, card: (on?.innerText || '').length, label: !!document.querySelector('#labels .lbl.on [data-mk="${k}"]'),
        lab: i.querySelectorAll('#bl-lab [data-row]').length, arcs: i.querySelectorAll('#bl-ring .bl-arc').length, glow: window.__anatomi.micro.highlight?.().length ?? -1, sub: i.querySelectorAll('svg sub').length }; })()`);
    if (r.part === k && r.on === k && r.view === view && r.label) labelOk++; else bad(`${name}: etiket ${k} seçmedi ${J(r)}`);
    if (r.card > 150) cardOk++; else bad(`${name}: ${k} kartı boş (${r.card})`);
    if ((plot === 'lab' ? r.lab === 5 : r.arcs === D.cycle.length) && !r.sub && r.glow > 0) plotOk++; else bad(`${name}: ${k} çizim / parıltı ${J(r)}`);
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
// adımlar: sırası, seçili, kart, parıltı, molekül; Önceki / Sonraki; sahnedeki adım nesneleri
async function stepsCheck(view, steps, attr, hit, name, extra) {
  await setView(view); await partOff(); await stepOff();
  const keys = steps.map(x => x.key);
  const listed = await ev(`[...document.querySelectorAll('#info .ch-steps li[data-${attr}]')].map(e => e.dataset.${attr === 'bls' ? 'bls' : 'blc'})`);
  if (J(listed) !== J(keys)) bad(`${name} adımları: ${J(listed)}`);
  let ok = 0;
  for (const [i, x] of steps.entries()) {
    const k = x.key;
    if ((await st()).step === k) { await tap(`#info .ch-steps li[data-${attr}="${k}"]`); await sleep(300); }
    await tap(`#info .ch-steps li[data-${attr}="${k}"]`); await sleep(450);
    await ev(`${P}.seek(1.5)`); await sleep(120);   // adımın ortası: molekül adımın biçiminin renginde
    const r = await ev(`(() => { const i = document.getElementById('info'), card = i.querySelector('.ch-card.bl-stepcard'), m = ${P}.model();
      return { on: i.querySelector('.ch-steps li.on')?.dataset.${attr === 'bls' ? 'bls' : 'blc'} || null, step: ${P}.state.step, card: (card?.innerText || '').length, text: card?.innerText || '',
        glow: window.__anatomi.micro.highlight?.().length ?? -1, labels: document.querySelectorAll('#labels .lbl').length, at: m.at,
        arc: i.querySelector('#bl-ring .bl-arc.on')?.dataset.blc || null, amt: [...document.querySelectorAll('#labels .lbl.bl-amt')].map(e => e.textContent.trim()) }; })()`);
    const okx = extra(x, r, i);
    if (r.on === k && r.step === k && r.card > 60 && r.glow > 0 && r.labels > 0 && r.at?.step === k && okx) ok++; else bad(`${name} adım ${k}: ${J({ ...r, text: r.text.slice(0, 80) })}`);
  }
  // Önceki / Sonraki
  await stepOff(); await tap(`#info .ch-steps li[data-${attr}="${keys[0]}"]`); await sleep(300);
  await tap('#info [data-bla="next"]'); await sleep(300); const s1 = (await st()).step;
  await tap('#info [data-bla="prev"]'); await sleep(300); const s0 = (await st()).step;
  if (s1 !== keys[1] || s0 !== keys[0]) bad(`${name} Önceki / Sonraki: ${s1} / ${s0}`);
  await stepOff();
  // sahnedeki adım nesneleri: 3B tıklama adımı seçer
  const objs = (await ev(`${P}.info().steps`)) || [];
  let pick = 0;
  for (const k of objs) {
    if (!hit[k]) { bad(`${name} adım nesnesi 3B tıklanamıyor: ${k}`); continue; }
    await stepOff();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`${name} adım nesnesi ${k}: açıkta nokta yok`); continue; }
    await click(p[0], p[1]); await sleep(400);
    if ((await st()).step === k) pick++; else bad(`${name} adım nesnesi ${k} tıklaması ${(await st()).step} seçti`);
  }
  await stepOff();
  // canlandırma: adım seçili değilken molekül bütün adımları sırayla dolaşır (adım başına 3 s)
  const seq = [];
  for (let i = 0; i < keys.length; i++) { await ev(`${P}.seek(${i * 3 + 1.5})`); seq.push(await ev(`${P}.model().at?.step || null`)); }
  if (J(seq) !== J(keys)) bad(`${name} canlandırma sırası: ${J(seq)}`);
  out.anim[name] = seq.length;
  await ev(`${P}.seek(1.2)`);
  out.steps[name] = { ok: `${ok}/${keys.length}`, objects: `${pick}/${objs.length}` };
}

// ---------------- Bilirubin ----------------
const bilHit = await partsCheck('bil', D.bilirubin, 'Bilirubin', 'lab');
{
  const rows = await labRows();
  if (rows.length !== 5 || J(rows.map(r => r[0])) !== J(LAB_ROWS) || rows.some(r => r[1] !== r[2])) bad(`laboratuvar tablosu (normal): ${J(rows)}`);
  const leg = await ev(`document.querySelectorAll('#info .bl-forms span').length`);
  if (leg !== 6) bad(`biçim anahtarı: ${leg}`);
}
await stepsCheck('bil', D.path, 'bls', bilHit, 'path', (x, r) => {
  const good = r.at?.form === x.form && r.at?.color === r.at?.want && r.text.includes(x.where) && (x.key !== 'transport' || r.at?.shell);
  if (!good) bad(`path ${x.key}: molekül ${J(r.at)}`);
  return good;
});
if (W >= 700) { await setView('bil'); await ev(`${P}.seek(4.5)`); await sleep(600); await c.shot(here(`bile-${W}-bil.png`)); }

// ---------------- Gallensäuren ----------------
const acidHit = await partsCheck('acid', D.acids, 'Gallensäuren', 'ring');
await stepsCheck('acid', D.cycle, 'blc', acidHit, 'cycle', (x, r) => {
  const good = r.arc === x.key && (!x.amount || (r.text.includes(x.amount) && r.amt.length >= 1)) && r.at?.amount === x.amount;
  if (!good) bad(`cycle ${x.key}: ${J({ arc: r.arc, amt: r.amt, at: r.at, amount: x.amount })}`);
  return good;
});
{ // halkanın yayları
  let ok = 0;
  for (const x of D.cycle) {
    await stepOff();
    await tap(`#bl-ring .bl-arc[data-blc="${x.key}"]`); await sleep(300);
    if ((await st()).step === x.key) ok++; else bad(`halka yayı ${x.key} seçmedi (${(await st()).step})`);
  }
  await stepOff();
  out.steps.ring = `${ok}/${D.cycle.length}`;
}
if (W >= 700) { await tap(`#info .ch-steps li[data-blc="${D.cycle[4]?.key}"]`); await sleep(600); await c.shot(here(`bile-${W}-acid.png`)); await stepOff(); }

// ---------------- Einflüsse ----------------
await setView('mod');
{
  const listed = await ev(`[...document.querySelectorAll('#info .ch-mods [data-blm]')].map(e => e.dataset.blm)`);
  const want = [...['pre', 'intra', 'post'].flatMap(t => D.jaundice.filter(x => x.type === t).map(x => x.key)), ...D.bileacid.map(x => x.key)];
  if (J(listed) !== J(want)) bad(`etkiler: ${J(listed)}`);
  const heads = await ev(`document.querySelectorAll('#info .bl-tyh').length`);
  if (heads !== new Set(D.jaundice.map(x => x.type)).size) bad(`ikter tür başlıkları: ${heads}`);
  let okJ = 0, okA = 0; const marks = {};
  const common = `const i = document.getElementById('info'), card = [...i.querySelectorAll('.ch-card')].find(x => x.querySelector('.ch-sub')), subs = card ? [...card.querySelectorAll('.ch-sub')] : [];
      const list = t => { const s = subs.find(x => x.textContent.trim().toLowerCase() === t.toLowerCase()); return s?.nextElementSibling?.querySelectorAll('li').length || 0; };
      let rings = 0; ${P}.group.traverse(o => { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v && o.isMesh && o.userData.blMark && o.material?.color && (o.material.color.getHex() === 0xff5a4d || o.material.color.getHex() === 0x7dff8a)) rings++; });`;
  for (const M of D.jaundice) {
    await modOn(M.key);
    const r = await ev(`(() => { ${common}
      return { on: i.querySelector('[data-blm].on')?.dataset.blm || null, rows: [...i.querySelectorAll('#bl-lab [data-row]')].map(g => [g.dataset.row, g.dataset.v]), norm: i.querySelectorAll('#bl-lab .bl-norm').length,
        type: i.querySelector('.bl-type')?.className || '', labor: list('Labor'), klinik: list('Klinik'), card: (card?.innerText || '').length, chips: card ? card.querySelectorAll('.bl-chip').length : 0,
        marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length, rings, targets: Object.keys(${P}.info().marks).length, scene: ${P}.info().scene,
        lab: ${P}.model().lab, mtype: ${P}.model().type, sub: i.querySelectorAll('svg sub').length }; })()`);
    marks[M.key] = `${r.scene}:${r.marks}/${r.targets}`;
    const rowsOk = J(r.rows) === J(LAB_ROWS.map(f => [f, M.lab[f]])) && J(r.lab) === J(Object.fromEntries(LAB_ROWS.map(f => [f, M.lab[f]])));
    if (r.on === M.key && r.scene === 'bil' && rowsOk && r.norm >= 2 && r.type.includes(M.type) && r.mtype === M.type && r.labor === M.lab_de && r.klinik === M.clinic_de
      && r.card > 150 && r.chips === r.targets && r.marks >= 1 && r.rings >= 1 && r.targets >= 1 && !r.sub) okJ++;
    else bad(`ikter ${M.key}: ${J(r)}`);
  }
  for (const M of D.bileacid) {
    await modOn(M.key);
    const r = await ev(`(() => { ${common}
      return { on: i.querySelector('[data-blm].on')?.dataset.blm || null, ring: i.querySelectorAll('#bl-ring .bl-arc').length, hit: i.querySelectorAll('#bl-ring .tx, #bl-ring .tu').length,
        mech: list('Mechanismus und Folgen'), card: (card?.innerText || '').length, chips: card ? card.querySelectorAll('.bl-chip').length : 0, lab: i.querySelectorAll('#bl-lab').length,
        marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length, rings, targets: Object.keys(${P}.info().marks).length, scene: ${P}.info().scene, sub: i.querySelectorAll('svg sub').length }; })()`);
    marks[M.key] = `${r.scene}:${r.marks}/${r.targets}`;
    if (r.on === M.key && r.scene === 'acid' && r.ring === D.cycle.length && r.hit >= 1 && r.mech === M.effect_de && !r.lab && r.card > 150 && r.chips === r.targets
      && r.marks >= 1 && r.rings >= 1 && r.targets >= 1 && !r.sub) okA++;
    else bad(`safra asidi etkisi ${M.key}: ${J(r)}`);
  }
  out.mods = { jaundice: `${okJ}/${D.jaundice.length}`, bileacid: `${okA}/${D.bileacid.length}`, marks };
  // hedef çipi: parça kartı açılır, sahne değişmez
  { const M = D.jaundice[0], t = M?.target?.[0];
    if (t) {
      await modOn(M.key);
      await tap(`#info .ch-card .bl-chip[data-blp="${t}"]`); await sleep(400);
      const r = await ev(`({ part: ${P}.state.part, view: ${P}.state.view, mod: ${P}.state.mod, card: (document.querySelector('#info .bl-partcard .mk-item.on')?.innerText || '').length })`);
      if (r.part !== t || r.view !== 'mod' || r.mod !== M.key || r.card < 150) bad(`hedef çipi: ${J(r)}`);
      await tap(`#info .ch-card .bl-chip[data-blp="${t}"]`); await sleep(300);
    } }
  if (W >= 700) { await modOn(D.jaundice.find(x => x.type === 'post')?.key || D.jaundice[0].key); await sleep(400); await c.shot(here(`bile-${W}-mod.png`)); }
  await ev(`(() => { document.querySelector('#info [data-blm].on')?.click(); return 1; })()`); await sleep(600);
}

// ---------------- dar ekran: sahnenin etiketleri panelin üstünde mi ----------------
if (W && W < 700) {
  const r = await ev(`(() => { const p = document.getElementById('info').getBoundingClientRect(), L = [...document.querySelectorAll('#labels .lbl')].filter(l => l.offsetParent !== null).map(l => l.getBoundingClientRect());
    return { panelTop: Math.round(p.top), under: L.filter(b => b.top > p.top + 2 && b.bottom > 0).length, n: L.length }; })()`);
  out.narrow = r;
  if (!r.n || r.under) bad(`dar ekran: sahnenin etiketleri panelin altında ${J(r)}`);
  await c.shot(here(`bile-${W}-bil.png`));
}

// ---------------- derin bağlantılar ----------------
{
  const go = async (h, js) => { await ev(`location.hash = ${J(h)}; 1`); await sleep(1500); return ev(`({ s: ${js}, hash: decodeURIComponent(location.hash), tab: window.__anatomi.micro.tab() })`); };
  const pk = `${P}.state.view + ':' + ${P}.state.part`, sk = `${P}.state.view + ':' + ${P}.state.step`, mk = `${P}.state.view + ':' + ${P}.state.mod`;
  const L = [
    [`#m=micro:liver:bili:bil:${D.bilirubin[5]}`, pk, `bil:${D.bilirubin[5]}`],
    [`#m=micro:liver:bili:bil:${D.path[4].key}`, sk, `bil:${D.path[4].key}`],
    [`#m=micro:liver:bili:acid:${D.acids[7]}`, pk, `acid:${D.acids[7]}`],
    [`#m=micro:liver:bili:acid:${D.cycle[4].key}`, sk, `acid:${D.cycle[4].key}`],
    [`#m=micro:liver:bili:mod:${D.jaundice[2].key}`, mk, `mod:${D.jaundice[2].key}`],
    [`#m=micro:liver:bili:mod:${D.bileacid[0].key}`, mk, `mod:${D.bileacid[0].key}`],
  ];
  for (const [h, js, want] of L) { const r = await go(h, js); out.links[h] = r.s; if (r.s !== want || r.hash !== h || r.tab !== 'bili') bad(`derin bağlantı ${h}: ${J(r)}`); }
  for (const h of ['#m=micro:liver:bili:mod:%3Cimg%20src=x%3E', '#m=micro:liver:bili:%3Cimg%20src=x%3E', '#m=micro:liver:bili:bil:%3Csvg%20onload=alert(1)%3E']) {
    await ev(`location.hash = ${J(h)}; 1`); await sleep(1200);
    const x = await ev(`({ v: ${P}.state.view, p: ${P}.state.part, s: ${P}.state.step, m: ${P}.state.mod, img: document.querySelectorAll('#info img[src="x"], #labels img, #info svg[onload], #labels svg[onload]').length, tab: window.__anatomi.micro.tab() })`);
    out.links[h] = x;
    const keys = [...D.bilirubin, ...D.acids, ...D.path.map(q => q.key), ...D.cycle.map(q => q.key), ...D.jaundice.map(q => q.key), ...D.bileacid.map(q => q.key), null];
    if (x.img || x.tab !== 'bili' || ![x.p, x.s, x.m].every(q => keys.includes(q))) bad(`XSS sondası ${h}: ${J(x)}`);   // bilinmeyen anahtar yok sayılır
  }
  await ev(`location.hash = '#m=micro:liver:bili'; 1`); await sleep(1500);
  await ev(`${P}.seek(1.2)`);
}

// ---------------- panel taşması ----------------
{
  const note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad(`taşma ${where}: ${J(r)}`); };
  const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
  let n = 0;
  const measure = async where => { await openAll(); note(where, await ev(OVERFLOW)); n++; const s = await ev(`document.querySelectorAll('#info svg sub').length`); if (s) bad(`SVG içinde <sub> (${where})`); };
  const clipped = async where => { const cl = await ev(`[...document.querySelectorAll('#info .ch-views button, #info .ch-mods button, #info .htabs button, #info .hc-ctl button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`); if (cl.length) bad(`kırpılan düğme yazısı (${where}): ${cl.join(', ')}`); };
  const items = async (where, keys) => { for (const k of keys) { await ev(`(() => { const e = document.querySelector('#info .mk-item[data-blp="${k}"]'); if (e && !e.classList.contains('on')) e.click(); return 1; })()`); await sleep(110); await measure(`${where}.${k}`); } };
  const steps = async (where, list, attr) => { for (const x of list) { if ((await st()).step !== x.key) { await tap(`#info .ch-steps li[data-${attr}="${x.key}"]`); await sleep(120); } await measure(`${where} ${x.key}`); } await stepOff(); };
  await setView('bil'); await partOff(); await stepOff(); await measure('bil'); await clipped('bil');
  await items('bil', D.bilirubin); await partOff();
  await steps('bil', D.path, 'bls');
  await setView('acid'); await measure('acid'); await clipped('acid');
  await items('acid', D.acids); await partOff();
  await steps('acid', D.cycle, 'blc');
  await setView('mod'); await measure('mod'); await clipped('mod');
  for (const M of [...D.jaundice, ...D.bileacid]) {
    await ev(`(() => { const b = document.querySelector('#info [data-blm="${M.key}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(160); await measure(`mod ${M.key}`);
    const tg = await ev(`[...document.querySelectorAll('#info .ch-card .bl-chip[data-blp]')].map(b => b.dataset.blp)`);
    for (const t of tg) { await ev(`(() => { const b = document.querySelector('#info .ch-card .bl-chip[data-blp="${t}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(120); await measure(`mod ${M.key}.${t}`); }
  }
  await clipped('mod (etki)');
  out.overflow = { states: n };
}
}
