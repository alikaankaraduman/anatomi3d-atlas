// Beyin modunun Mikro sekmesinde ve organ histolojisi modunda (prostat) telefon genişliğinde (375x812) panel taşması:
// heartoverflow.mjs'in genel hâli (microlib.mjs checkOverflow). Her basamakta her öğe kartı açıkken, açılır tablolar
// açıkken, varsa her preparat ve her işareti seçiliyken, Test sekmesinde (soru ve cevaplanmış soru) panelin yatay taşması
// ölçülür; sekme satırında kırpılan yazı da aranır. `bad` boş olmalı.
// Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kullanım: node microoverflow.mjs [adres]
import { connect } from './cdp.mjs';
import { start, tools, checkOverflow, OVERFLOW } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/';
const TARGETS = [
  { name: 'beyin', hash: '#m=brain:micro', view: 'window.__anatomi.brain.micro', prim: 'brain', tab: 'data-bt' },
  { name: 'prostat', hash: '#m=micro:prostate', view: 'window.__anatomi.micro.view', prim: 'micro', tab: 'data-mmt' },
];
const c = await connect();
const T = tools(c, 375), { ev } = T;
const bad = [], note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad.push({ where, ...r }); };
const checked = {};
for (const t of TARGETS) {
  const ok = await start(c, ORIGIN + t.hash, `window.__anatomi?.state?.primary?.type === '${t.prim}' && !!${t.view}.data`, 375, 812, { settle: 2000 });
  if (!ok) { bad.push({ where: t.name, error: 'açılmadı' }); continue; }
  let n = await checkOverflow(c, T, t.view, t.name, note);
  const clipped = await ev(`[...document.querySelectorAll('#info .htabs button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`);
  if (clipped.length) bad.push({ where: `${t.name} sekme satırı`, clipped });
  // Test sekmesi: soru, cevaplanmış soru (açıklama kutusuyla)
  await ev(`(() => { document.querySelector('#info [${t.tab}="quiz"]')?.click(); return 1; })()`); await c.sleep(1200);
  if (t.prim === 'brain') { await ev(`(() => { document.querySelector('#info [data-zm="facts"]')?.click(); return 1; })()`); await c.sleep(300); await ev(`(() => { document.querySelector('#info [data-zc="micro"]')?.click(); return 1; })()`); await c.sleep(400); }
  note(`${t.name} test`, await ev(OVERFLOW)); n++;
  await ev(`(() => { document.querySelector('#info .qopt')?.click(); return 1; })()`); await c.sleep(300);
  note(`${t.name} test (cevaplı)`, await ev(OVERFLOW)); n++;
  checked[t.name] = n;
}
console.log(JSON.stringify({ checked, bad, errors: c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 8) }, null, 1));
await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
