// Beyin modunun Mikro sekmesinde ve organ histolojisi modunda (prostat, böbrek, akciğer, karaciğer, sindirim kanalı; böbreğin
// "Nefron", akciğerin "Solunum", karaciğerin "Safra" ve sindirim kanalının "Sindirim" ek sekmesi ve iki konulu testleri dahil)
// telefon genişliğinde (375x812) panel taşması:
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
  { name: 'böbrek', hash: '#m=micro:kidney', view: 'window.__anatomi.micro.view', prim: 'micro', tab: 'data-mmt', cats: ['neph', 'micro'], physio: '#m=micro:kidney:nephron', views: ['', ':conc', ':mod'] },
  { name: 'akciğer', hash: '#m=micro:lung', view: 'window.__anatomi.micro.view', prim: 'micro', tab: 'data-mmt', cats: ['resp', 'micro'], physio: '#m=micro:lung:resp', views: ['', ':gas', ':mod'] },
  { name: 'karaciğer', hash: '#m=micro:liver', view: 'window.__anatomi.micro.view', prim: 'micro', tab: 'data-mmt', cats: ['bili', 'micro'], physio: '#m=micro:liver:bili', views: [':bil', ':acid', ':mod'] },
  { name: 'sindirim kanalı', hash: '#m=micro:gut', view: 'window.__anatomi.micro.view', prim: 'micro', tab: 'data-mmt', cats: ['dig', 'micro'], physio: '#m=micro:gut:digest', views: [':acid', ':enz', ':abs', ':mod'] },
];
const c = await connect();
const T = tools(c, 375), { ev } = T;
const bad = [], note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad.push({ where, ...r }); };
const checked = {};
for (const t of TARGETS) {
  const ok = await start(c, ORIGIN + t.hash, `window.__anatomi?.state?.primary?.type === '${t.prim}' && !!${t.view}.data`, 375, 812, { settle: 2000 });
  if (!ok) { bad.push({ where: t.name, error: 'açılmadı' }); continue; }
  let n = await checkOverflow(c, T, t.view, t.name, note);
  const clipped = await ev(`[...document.querySelectorAll('#info .htabs button, #info .mm-organs button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`);
  if (clipped.length) bad.push({ where: `${t.name} sekme satırı / organ seçici`, clipped });
  // Test sekmesi: soru, cevaplanmış soru (açıklama kutusuyla)
  await ev(`(() => { document.querySelector('#info [${t.tab}="quiz"]')?.click(); return 1; })()`); await c.sleep(1200);
  if (t.prim === 'brain') { await ev(`(() => { document.querySelector('#info [data-zm="facts"]')?.click(); return 1; })()`); await c.sleep(300); await ev(`(() => { document.querySelector('#info [data-zc="micro"]')?.click(); return 1; })()`); await c.sleep(400); }
  note(`${t.name} test`, await ev(OVERFLOW)); n++;
  await ev(`(() => { document.querySelector('#info .qopt')?.click(); return 1; })()`); await c.sleep(300);
  note(`${t.name} test (cevaplı)`, await ev(OVERFLOW)); n++;
  // iki soru havuzlu test (böbrek, akciğer): her konu süzgeciyle soru ve cevaplanmış soru
  for (const cat of t.cats || []) {
    await ev(`(() => { document.querySelector('#info [data-zc="${cat}"]')?.click(); return 1; })()`); await c.sleep(400);
    note(`${t.name} test ${cat}`, await ev(OVERFLOW)); n++;
    await ev(`(() => { document.querySelector('#info .qopt')?.click(); return 1; })()`); await c.sleep(300);
    note(`${t.name} test ${cat} (cevaplı)`, await ev(OVERFLOW)); n++;
  }
  // organa özel ek sekme (böbrek: Nefron, akciğer: Solunum, karaciğer: Safra, sindirim kanalı: Sindirim): her görünüm (derin bağlantıyla; ilki varsayılan görünüm),
  // açılır kutular açık; sonra görünümdeki liste öğeleri tek tek açılır (sınıf adları heart-channels.js, kidney-nephron.js
  // ve yer tutucu lung-breath.js ile ortak: .mk-item, içindeki .ch-chip düğmeleri, .ch-steps li, .ch-mods button). Sekmenin
  // gerçek hâli başka sınıflar kullanırsa yalnız görünümlerin ilk durumu ölçülür; ayrıntılı ölçüm o zaman nephroncheck.mjs'in
  // (akciğerde breathcheck.mjs'in, karaciğerde bilecheck.mjs'in) işidir.
  if (t.physio) {
    const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
    const each = async (sel, where, inner) => {
      const k = await ev(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
      for (let i = 0; i < k; i++) {
        await ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (e && !e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(120);
        await openAll(); note(`${where} ${i + 1}`, await ev(OVERFLOW)); n++;
        if (inner) await inner(`${where} ${i + 1}`);
      }
    };
    for (const v of t.views) {
      await ev(`location.hash = ${JSON.stringify(t.physio + v)}; 1`);
      for (let i = 0; i < 40; i++) { await c.sleep(500); if (await ev(`!!window.__anatomi.micro.physio?.data && window.__anatomi.micro.tab() !== 'micro'`).catch(() => false)) break; }
      await c.sleep(700); await openAll();
      const where = `${t.name} ek sekme${v || ':varsayılan'}`;
      note(where, await ev(OVERFLOW)); n++;
      await each('#info .mk-list > .mk-item', where, w => each('#info .mk-item.on button.ch-chip', w + ' parça'));
      await each('#info .ch-steps li', where + ' adım');
      await each('#info .ch-mods button', where + ' etki');
    }
    const cl = await ev(`[...document.querySelectorAll('#info .htabs button, #info .mm-organs button, #info .ch-views button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`);
    if (cl.length) bad.push({ where: `${t.name} ek sekme: kırpılan düğme yazısı`, clipped: cl });
  }
  checked[t.name] = n;
}
console.log(JSON.stringify({ checked, bad, errors: c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 8) }, null, 1));
await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
