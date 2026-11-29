// Kalp modunun Mikro ve Kanallar sekmeleri (şematik sahneler): her basamakta / hücrede bütün öğelerin etiketi var mı,
// etikete tıklamak öğeyi seçiyor mu, her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır),
// Kanallar'da üç görünüm, iki hücre ve bütün etkiler hatasız açılıyor mu. Mikro bölümünün mantığı microlib.mjs'tedir
// (beyin ve prostat için microcheck.mjs aynı denetimleri yapar). Önce geliştirme sunucusu ya da yayın adresi ve başsız
// Edge (README.md). Kullanım: node heartmicro.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools, checkLevels } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const c = await connect();
await start(c, ORIGIN + '#m=heart:micro', `!!window.__anatomi?.heart?.micro?.data && window.__anatomi.state.primary?.type === 'heart'`, W, H);
const T = tools(c, W), { ev, click, deselect } = T;
const CHAN = '((x, y) => window.__anatomi.heart.channels.probe(x, y))';
const out = { micro: [], channels: [], problems: [] };
const bad = m => out.problems.push(m);

// --- Mikro (basamaklar ve gerçek preparat fotoğrafları) ---
await checkLevels(c, T, 'window.__anatomi.heart.micro', 'mikro', out, bad);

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
  const hit = await T.scan(CHAN);
  const missP = keys.filter(k => !hit[k]); if (missP.length) bad(`kanallar ${cell}: 3B parçası tıklanamıyor: ${missP.join(', ')}`);
  let pickOk = 0; const pickable = listed.filter(k => hit[k]);
  for (const k of pickable) {
    await deselect();
    const p = await T.best(CHAN, k, hit[k]); if (!p) { bad(`kanallar ${cell}: ${k} için açıkta nokta kalmadı`); continue; }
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
