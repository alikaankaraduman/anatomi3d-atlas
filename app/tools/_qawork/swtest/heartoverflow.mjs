// Kalp modunun Mikro ve Kanallar sekmelerinde telefon genişliğinde (375x812) panel taşması: her basamakta her öğe
// açıkken, açılır tablolar açıkken, Kanallar'da her kanal ve her etki seçiliyken panelin yatay taşması ölçülür. Mikro
// bölümünün mantığı microlib.mjs'tedir (beyin ve prostat için microoverflow.mjs).
// Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kullanım: node heartoverflow.mjs [adres]
import { connect } from './cdp.mjs';
import { start, tools, checkOverflow, OVERFLOW as OV } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/';
const c = await connect();
await start(c, ORIGIN + '#m=heart:micro', `!!window.__anatomi?.heart?.micro?.data && window.__anatomi.state.primary?.type === 'heart'`, 375, 812, { settle: 2000 });
const T = tools(c, 375), ev = T.ev;
const bad = [], note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad.push({ where, ...r }); };
let n = await checkOverflow(c, T, 'window.__anatomi.heart.micro', 'mikro', note);
await ev(`(() => { document.querySelector('#info [data-ht="channels"]')?.click(); return 1; })()`);
for (let i = 0; i < 60; i++) { await c.sleep(500); if (await ev(`!!window.__anatomi.heart.channels.data && !!window.__anatomi.heart.channels.group`).catch(() => false)) break; }
await c.sleep(1500);
for (const cell of ['myo', 'sa']) {
  await ev(`(() => { document.querySelector('#info [data-chv="ap"]')?.click(); return 1; })()`); await c.sleep(200);
  await ev(`(() => { document.querySelector('#info [data-chc="${cell}"]')?.click(); return 1; })()`); await c.sleep(900);
  const keys = await ev(`[...document.querySelectorAll('#info .mk-item[data-chk]')].map(e => e.dataset.chk)`);
  for (const k of keys) {
    await ev(`(() => { const e = document.querySelector('#info .mk-item[data-chk="${k}"]'); if (!e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(150);
    await ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
    note(`kanallar ${cell}.${k}`, await ev(OV)); n++;
  }
}
await ev(`(() => { document.querySelector('#info [data-chv="ecc"]')?.click(); return 1; })()`); await c.sleep(900);
for (const k of await ev(`[...document.querySelectorAll('#info .ch-steps li')].map(e => e.dataset.chs)`)) {
  await ev(`(() => { document.querySelector('#info .ch-steps li[data-chs="${k}"]')?.click(); return 1; })()`); await c.sleep(150);
  note(`eşleşme ${k}`, await ev(OV)); n++;
}
await ev(`(() => { document.querySelector('#info [data-chv="mod"]')?.click(); return 1; })()`); await c.sleep(700);
for (const k of await ev(`[...document.querySelectorAll('#info [data-chm]')].map(e => e.dataset.chm)`)) {
  await ev(`(() => { const b = document.querySelector('#info [data-chm="${k}"]'); if (!b.classList.contains('on')) b.click(); return 1; })()`); await c.sleep(350);
  note(`etki ${k}`, await ev(OV)); n++;
}
console.log(JSON.stringify({ checked: n, bad, errors: c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 8) }, null, 1));
await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
