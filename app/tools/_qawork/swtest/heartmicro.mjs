// Kalp modunun Mikro ve Kanallar sekmeleri (şematik sahneler): her basamakta / hücrede bütün öğelerin etiketi var mı,
// etikete tıklamak öğeyi seçiyor mu, her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır),
// Kanallar'da üç görünüm, iki hücre ve bütün etkiler hatasız açılıyor mu. Önce geliştirme sunucusu ya da yayın adresi
// ve başsız Edge (README.md). Kullanım: node heartmicro.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const c = await connect();
if (W && H) await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(400);
await c.send('Page.navigate', { url: ORIGIN + '#m=heart:micro' });
const ev = js => c.evalJs(js);
for (let i = 0; i < 120; i++) { await c.sleep(1000); if (await ev(`!!window.__anatomi?.heart?.micro?.data && window.__anatomi.state.primary?.type === 'heart'`).catch(() => false)) break; }
await c.sleep(2500);
const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
// tuvalde panellerin ve etiketlerin örtmediği noktaları tara: her öğe anahtarı için isabet eden bütün noktalar
const SCAN = sub => `(() => { const A = window.__anatomi, r = A.stage.canvas.getBoundingClientRect(), hit = {}, STEP = ${W && W < 700 ? 4 : 8};
  for (let y = r.top + 6; y < r.bottom - 6; y += STEP) for (let x = r.left + 6; x < r.right - 6; x += STEP) {
    const el = document.elementFromPoint(x, y); if (el !== A.stage.canvas) continue;
    const k = A.heart.${sub}.probe(x, y); if (k) (hit[k] ||= []).push([x, y]); }
  return hit; })()`;
// tıklanacak nokta: o an hâlâ açıkta olan (etiket seçimle yer değiştirmiş olabilir) ve mümkünse dört komşusu da aynı
// parçaya düşen (kenar değil) noktaların ortancası
const BEST = (sub, k, pts) => `(() => { const A = window.__anatomi, pts = ${JSON.stringify(pts)}, S = new Set(pts.map(p => p.join(','))), STEP = ${W && W < 700 ? 4 : 8};
  const ok = pts.filter(([x, y]) => document.elementFromPoint(x, y) === A.stage.canvas && A.heart.${sub}.probe(x, y) === '${k}');
  const inner = ok.filter(([x, y]) => [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]].every(([dx, dy]) => S.has((x + dx) + ',' + (y + dy))));
  const L = inner.length ? inner : ok; return L.length ? L[Math.floor(L.length / 2)] : null; })()`;
const deselect = async () => { await ev(`(() => { document.querySelector('#info .mk-item.on')?.click(); return 1; })()`); await c.sleep(200); };
const out = { micro: [], channels: [], problems: [] };
const bad = m => out.problems.push(m);

// --- Mikro ---
const levels = await ev(`window.__anatomi.heart.micro.data.levels.map(l => ({ key: l.key, items: l.items.map(i => i.key) }))`);
for (const [i, L] of levels.entries()) {
  await ev(`(() => { document.querySelector('#info [data-ml="${i}"]')?.click(); return 1; })()`);
  await c.sleep(2600);
  const labels = await ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
  const missL = L.items.filter(k => !labels.includes(k)); if (missL.length) bad(`mikro ${L.key}: etiketi yok: ${missL.join(', ')}`);
  let labelOk = 0;
  for (const k of L.items) {
    await deselect();
    const on = await ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); return document.querySelector('#info .mk-item.on')?.dataset.mi || null; })()`);
    if (on === k) labelOk++; else bad(`mikro ${L.key}: etiket ${k} seçmedi (${on})`);
  }
  const hit = await ev(SCAN('micro'));
  const missP = L.items.filter(k => !hit[k]); if (missP.length) bad(`mikro ${L.key}: 3B parçası tıklanamıyor: ${missP.join(', ')}`);
  let pickOk = 0;
  for (const k of L.items.filter(k => hit[k])) {
    await deselect();
    const p = await ev(BEST('micro', k, hit[k])); if (!p) { bad(`mikro ${L.key}: ${k} için açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await c.sleep(350);
    const on = await ev(`document.querySelector('#info .mk-item.on')?.dataset.mi || null`);
    if (on === k) pickOk++; else bad(`mikro ${L.key}: 3B tıklama ${k} yerine ${on}`);
  }
  out.micro.push({ level: L.key, items: L.items.length, labels: labels.length, labelOk, pickable: Object.keys(hit).filter(k => L.items.includes(k)).length, pickOk });
  // gerçek preparat fotoğrafları (heart-slides.js): her fotoğraf yükleniyor mu, işaret sayısı kadar etiket var mı, etikete ve
  // fotoğraftaki işarete (gerçek fare) tıklamak o işareti seçiyor mu, "Adları gizle" adları saklayıp tıklanınca açıyor mu
  const slideKeys = await ev(`[...document.querySelectorAll('#info .sl-switch [data-slv]')].map(b => b.dataset.slv).filter(Boolean)`);
  for (const sk of slideKeys) {
    await ev(`(() => { document.querySelector('#info .sl-switch [data-slv="${sk}"]')?.click(); return 1; })()`);
    let st = null;
    for (let t = 0; t < 40; t++) { await c.sleep(500); st = await ev(`(() => { const S = window.__anatomi.heart.micro.slides; return { key: S.key(), state: S.state.state, n: S.cur()?.marks.length || 0 }; })()`); if (st.key === sk && st.state === '') break; }
    if (st.key !== sk || st.state !== '') { bad(`preparat ${sk}: açılmadı ya da fotoğraf yüklenmedi (${JSON.stringify(st)})`); continue; }
    await c.sleep(1800);
    const nLab = await ev(`document.querySelectorAll('#labels .lbl [data-slm]').length`);
    if (nLab !== st.n) bad(`preparat ${sk}: ${st.n} işaret, ${nLab} etiket`);
    let lOk = 0, pOk = 0;
    for (let i = 0; i < st.n; i++) {
      await ev(`(() => { window.__anatomi.heart.micro.slides.state.sel = null; return 1; })()`);
      const a = await ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-slm="${i}"]')); l?.click(); return document.querySelector('#info .sl-marks li.on')?.dataset.slm ?? null; })()`);
      if (a === String(i)) lOk++; else bad(`preparat ${sk}: etiket ${i + 1} seçmedi (${a})`);
      await ev(`(() => { const S = window.__anatomi.heart.micro.slides; S.state.sel = null; S.setLabels(); return 1; })()`); await c.sleep(120);
      const p = await ev(`(() => { const A = window.__anatomi, p = A.heart.micro.slides.markScreen(${i}); return p && document.elementFromPoint(p[0], p[1]) === A.stage.canvas ? p : null; })()`);
      if (!p) { pOk++; continue; }   // işaretin üstünde bir etiket var (dar ekranda numara etiketi işaretin üstündedir): etiket sınaması yeter
      await click(p[0], p[1]); await c.sleep(300);
      const b = await ev(`document.querySelector('#info .sl-marks li.on')?.dataset.slm ?? null`);
      if (b === String(i)) pOk++; else bad(`preparat ${sk}: işaret ${i + 1} tıklaması ${b} seçti`);
    }
    // adları gizle
    await ev(`(() => { const cb = document.querySelector('#info [data-slh]'); if (!cb.checked) cb.click(); return 1; })()`); await c.sleep(300);
    const hid = await ev(`({ names: [...document.querySelectorAll('#labels .lbl [data-slm]')].filter(e => e.textContent.trim().length > 2).length, q: document.querySelectorAll('#info .sl-marks li .dim').length })`);
    await ev(`(() => { [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-slm="0"]'))?.click(); return 1; })()`); await c.sleep(200);
    const rev = await ev(`!!document.querySelector('#info .sl-marks li.on b')`);
    if (hid.names !== 0 || hid.q !== st.n || !rev) bad(`preparat ${sk}: adları gizle çalışmadı ${JSON.stringify(hid)} açıldı=${rev}`);
    await ev(`(() => { const cb = document.querySelector('#info [data-slh]'); if (cb.checked) cb.click(); return 1; })()`); await c.sleep(150);
    (out.slides ||= []).push({ level: L.key, slide: sk, marks: st.n, labelOk: lOk, clickOk: pOk, credit: await ev(`!!document.querySelector('#info .sl-credit a[href^="https://commons.wikimedia.org/"]')`) });
  }
  if (slideKeys.length) { await ev(`(() => { document.querySelector('#info .sl-switch [data-slv=""]')?.click(); return 1; })()`); await c.sleep(800); }
}

// --- Kanallar ---
await ev(`(() => { document.querySelector('#info [data-ht="channels"]')?.click(); return 1; })()`);
for (let i = 0; i < 60; i++) { await c.sleep(500); if (await ev(`!!window.__anatomi.heart.channels.data && !!window.__anatomi.heart.channels.group`).catch(() => false)) break; }
await c.sleep(2500);
for (const cell of ['myo', 'sa']) {
  await ev(`(() => { document.querySelector('#info [data-chv="ap"]')?.click(); return 1; })()`); await c.sleep(300);
  await ev(`(() => { document.querySelector('#info [data-chc="${cell}"]')?.click(); return 1; })()`); await c.sleep(2400);
  const keys = await ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
  const listed = await ev(`[...document.querySelectorAll('#info .mk-item[data-chk]')].map(e => e.dataset.chk)`);
  const noLabel = listed.filter(k => !keys.includes(k)); if (noLabel.length) bad(`kanallar ${cell}: listede olup sahnede etiketi olmayan: ${noLabel.join(', ')}`);
  const hit = await ev(SCAN('channels'));
  const missP = keys.filter(k => !hit[k]); if (missP.length) bad(`kanallar ${cell}: 3B parçası tıklanamıyor: ${missP.join(', ')}`);
  let pickOk = 0; const pickable = listed.filter(k => hit[k]);
  for (const k of pickable) {
    await deselect();
    const p = await ev(BEST('channels', k, hit[k])); if (!p) { bad(`kanallar ${cell}: ${k} için açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await c.sleep(400);
    const on = await ev(`document.querySelector('#info .mk-item.on')?.dataset.chk || null`);
    if (on === k) pickOk++; else bad(`kanallar ${cell}: 3B tıklama ${k} yerine ${on}`);
  }
  const plot = await ev(`({ bars: document.querySelectorAll('#ch-plot .ch-bar').length, phases: document.querySelectorAll('#ch-plot .ch-ph').length, live: (document.getElementById('ch-live')?.innerText || '').length })`);
  if (!plot.bars || !plot.phases || plot.live < 40) bad(`kanallar ${cell}: eğri ya da faz kartı eksik ${JSON.stringify(plot)}`);
  out.channels.push({ cell, labels: keys.length, listed: listed.length, pickOk: `${pickOk}/${pickable.length}`, ...plot });
}
// Kopplung: her adım
await ev(`(() => { document.querySelector('#info [data-chv="ecc"]')?.click(); return 1; })()`); await c.sleep(2200);
const steps = await ev(`[...document.querySelectorAll('#info .ch-steps li')].map(e => e.dataset.chs)`);
let stepOk = 0;
for (const k of steps) {
  await ev(`(() => { document.querySelector('#info .ch-steps li[data-chs="${k}"]')?.click(); return 1; })()`); await c.sleep(450);
  const r = await ev(`({ on: document.querySelector('#info .ch-steps li.on')?.dataset.chs || null, txt: (document.getElementById('ch-live')?.innerText || '').length, curves: document.querySelectorAll('#ch-plot .ch-ca, #ch-plot .ch-force').length })`);
  if (r.on === k && r.txt > 40 && r.curves === 2) stepOk++; else bad(`eşleşme adımı ${k}: ${JSON.stringify(r)}`);
}
out.ecc = `${stepOk}/${steps.length}`;
// Einflüsse: her etki
await ev(`(() => { document.querySelector('#info [data-chv="mod"]')?.click(); return 1; })()`); await c.sleep(1200);
const mods = await ev(`[...document.querySelectorAll('#info [data-chm]')].map(e => e.dataset.chm)`);
let modOk = 0;
for (const k of mods) {
  await ev(`(() => { const b = document.querySelector('#info [data-chm="${k}"]'); if (!b.classList.contains('on')) b.click(); return 1; })()`); await c.sleep(700);
  const r = await ev(`({ on: document.querySelector('#info [data-chm].on')?.dataset.chm || null, norm: !!document.querySelector('#ch-plot .ch-norm'), card: (document.querySelector('#info .ch-card')?.innerText || '').length, marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length })`);
  if (r.on === k && r.norm && r.card > 60) modOk++; else bad(`etki ${k}: ${JSON.stringify(r)}`);
}
out.mods = `${modOk}/${mods.length}`;
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 10);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
