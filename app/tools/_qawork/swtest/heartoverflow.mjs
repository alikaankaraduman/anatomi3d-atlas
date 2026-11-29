// Kalp modunun Mikro ve Kanallar sekmelerinde telefon genişliğinde (375x812) panel taşması: her basamakta her öğe
// açıkken, açılır tablolar açıkken, Kanallar'da her kanal ve her etki seçiliyken panelin yatay taşması ölçülür.
// Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kullanım: node heartoverflow.mjs [adres]
import { connect } from './cdp.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/';
const c = await connect();
await c.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(400);
await c.send('Page.navigate', { url: ORIGIN + '#m=heart:micro' });
const ev = js => c.evalJs(js);
for (let i = 0; i < 120; i++) { await c.sleep(1000); if (await ev(`!!window.__anatomi?.heart?.micro?.data && window.__anatomi.state.primary?.type === 'heart'`).catch(() => false)) break; }
await c.sleep(2000);
const OV = `(() => { const i = document.getElementById('info'); const w = [...i.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.mk-scroll')).slice(0, 2).map(e => e.tagName + '.' + String(e.className).slice(0, 24)); return { info: i.scrollWidth - i.clientWidth, page: document.documentElement.scrollWidth - innerWidth, wide: w }; })()`;
const bad = [], note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad.push({ where, ...r }); };
let n = 0;
const levels = await ev(`window.__anatomi.heart.micro.data.levels.map(l => ({ key: l.key, items: l.items.map(i => i.key) }))`);
for (const [i, L] of levels.entries()) {
  await ev(`(() => { document.querySelector('#info [data-ml="${i}"]')?.click(); return 1; })()`); await c.sleep(900);
  await ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
  note(`mikro ${L.key}`, await ev(OV)); n++;
  for (const k of L.items) {
    await ev(`(() => { const e = document.querySelector('#info .mk-item[data-mi="${k}"]'); if (!e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(120);
    note(`mikro ${L.key}.${k}`, await ev(OV)); n++;
  }
  // preparat fotoğrafları: her biri açık, her işaret seçili, tanıma ölçütleri açık
  for (const sk of await ev(`[...document.querySelectorAll('#info .sl-switch [data-slv]')].map(b => b.dataset.slv).filter(Boolean)`)) {
    await ev(`(() => { document.querySelector('#info .sl-switch [data-slv="${sk}"]')?.click(); return 1; })()`); await c.sleep(700);
    await ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
    note(`preparat ${L.key}.${sk}`, await ev(OV)); n++;
    for (const i of await ev(`[...document.querySelectorAll('#info .sl-marks li')].map(e => e.dataset.slm)`)) {
      await ev(`(() => { const e = document.querySelector('#info .sl-marks li[data-slm="${i}"]'); if (!e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(100);
      note(`preparat ${L.key}.${sk}.${i}`, await ev(OV)); n++;
    }
  }
  await ev(`(() => { document.querySelector('#info .sl-switch [data-slv=""]')?.click(); return 1; })()`); await c.sleep(300);
}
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
