// Beyin modunun Mikro sekmesi (#m=brain:micro) ve organ histolojisi modu (#m=micro:prostate): kalbin heartmicro.mjs
// denetimlerinin aynısı (microlib.mjs): her basamakta bütün öğelerin etiketi var mı, etikete tıklamak öğeyi seçiyor mu,
// her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır), varsa gerçek preparat fotoğrafları.
// Ek olarak: ilk basamağın yerleşimi (geniş ekranda organ saydam ve büyüteçli, dar ekranda sahne tek başına), derin
// bağlantıyla basamak açma, Test (prostat: yalnız bilgi soruları; beyin: "Bilgi" havuzundaki Histologie kategorisi),
// sekme satırında kırpılan yazı, moddan çıkış; prostat için beden geçişi (kadın modelden girince erkeğe geçilir, modda
// kadına geçilince mod kapanır), bilgi kartındaki "Mikro" düğmesi, Araçlar'daki düğme ve arama hızlı görünümleri.
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kaynak dosya düzenlenirken
// çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
// Kullanım: node microcheck.mjs [adres] [genişlik yükseklik] [brain | prostate]
import { connect } from './cdp.mjs';
import { start, tools, checkLevels } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0, ONLY = process.argv[5] || '';
const TARGETS = [
  { key: 'brain', name: 'beyin', hash: '#m=brain:micro', view: 'window.__anatomi.brain.micro', prim: 'brain', deep: ['#m=brain:micro:synapse', 'synapse'],
    tab: 'data-bt', exit: '#info [data-ba="exit"]' },
  { key: 'prostate', name: 'prostat', hash: '#m=micro:prostate', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:prostate:gland', 'gland'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]' },
].filter(t => !ONLY || t.key === ONLY);
const c = await connect();
const T = tools(c, W), { ev } = T;
const out = { size: W && H ? `${W}x${H}` : 'pencere', targets: {}, problems: [] };
const bad = m => out.problems.push(m);
const tap = sel => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`);
const toast = () => ev(`(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.textContent : ''; })()`);
const clipped = () => ev(`[...document.querySelectorAll('#info .htabs button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`);

for (const t of TARGETS) {
  const o = out.targets[t.key] = { micro: [] };
  const ready = `window.__anatomi?.state?.primary?.type === '${t.prim}' && !!${t.view}.data`;
  if (!(await start(c, ORIGIN + t.hash, ready, W, H))) { bad(`${t.name}: ${t.hash} açılmadı (veri ya da mod yok)`); continue; }
  // ilk basamak: adres, yerleşim (geniş ekranda organ saydam ve büyüteç), sekme satırı
  const first = await ev(`(() => { const A = window.__anatomi, v = ${t.view}; return { hash: decodeURIComponent(location.hash), level: v.data.levels[v.state.lv].key, beside: v.beside(), wide: A.stage.canvas.clientWidth >= 760,
    isolate: A.state.isolate ? A.state.isolate.size : 0, labels: document.querySelectorAll('#labels .lbl').length, placeholder: !!v.data.placeholder, tabs: [...document.querySelectorAll('#info .htabs button')].map(b => b.textContent) }; })()`);
  o.first = first;
  if (first.hash !== t.hash + ':' + first.level) bad(`${t.name}: adres ${first.hash}`);
  if (first.beside !== first.wide) bad(`${t.name}: ilk basamağın yerleşimi ekran genişliğine uymuyor (${JSON.stringify(first)})`);
  if (!first.isolate) bad(`${t.name}: izole görünüm boş`);
  const cl = await clipped(); if (cl.length) bad(`${t.name}: sekme satırında kırpılan yazı: ${cl.join(', ')}`);
  // basamaklar (ve varsa preparatlar)
  await checkLevels(c, T, t.view, t.name, o, bad);
  o.items = `${o.micro.reduce((a, l) => a + l.labelOk, 0)} / ${o.micro.reduce((a, l) => a + l.items, 0)} etiket, ${o.micro.reduce((a, l) => a + l.pickOk, 0)} / ${o.micro.reduce((a, l) => a + l.items, 0)} parça`;
  // derin bağlantıyla basamak
  await ev(`location.hash = ${JSON.stringify(t.deep[0])}; 1`); await c.sleep(2500);
  const deep = await ev(`(() => { const v = ${t.view}; return { level: v.data.levels[v.state.lv].key, hash: decodeURIComponent(location.hash), prim: window.__anatomi.state.primary?.type || null }; })()`);
  o.deep = deep;
  if (deep.level !== t.deep[1] || deep.prim !== t.prim) bad(`${t.name}: derin bağlantı ${t.deep[0]} -> ${JSON.stringify(deep)}`);
  // Test
  await tap(`#info [${t.tab}="quiz"]`); await c.sleep(1500);
  if (t.key === 'brain') { await tap('#info [data-zm="facts"]'); await c.sleep(400); await tap('#info [data-zc="micro"]'); await c.sleep(600); }
  const q0 = await ev(`({ opts: document.querySelectorAll('#info .qopt').length, modes: document.querySelectorAll('#info .qmode button').length, cat: document.querySelector('#info .qcat .active')?.dataset.zc || null, text: (document.querySelector('#info .qtext')?.textContent || '').slice(0, 60), hash: decodeURIComponent(location.hash), labels: document.querySelectorAll('#labels .lbl').length })`);
  await tap('#info .qopt'); await c.sleep(400);
  const q1 = await ev(`({ res: !!document.querySelector('#info .qres'), next: !!document.querySelector('#info [data-za="next"]') })`);
  await tap('#info [data-za="next"]'); await c.sleep(400);
  const q2 = await ev(`({ opts: document.querySelectorAll('#info .qopt:not([disabled])').length })`);
  o.test = { ...q0, ...q1, again: q2.opts };
  if (q0.opts !== 4 || !q1.res || !q1.next || q2.opts !== 4) bad(`${t.name}: Test çalışmadı ${JSON.stringify(o.test)}`);
  if (t.key === 'prostate' && (q0.modes !== 0 || q0.hash !== '#m=micro:prostate:quiz')) bad(`${t.name}: Test sekmesi yalnız bilgi sorusu olmalı ${JSON.stringify(q0)}`);
  if (t.key === 'brain' && q0.cat !== 'micro') bad(`${t.name}: Bilgi havuzunda Histologie kategorisi seçilemedi ${JSON.stringify(q0)}`);
  if (q0.labels) bad(`${t.name}: Test sekmesinde sahne etiketi kaldı (${q0.labels})`);
  // Mikro sekmesine dönüş ve çıkış
  await tap(`#info [${t.tab}="micro"]`); await c.sleep(1500);
  const back = await ev(`document.querySelectorAll('#labels .lbl [data-mk]').length`);
  if (!back) bad(`${t.name}: Test'ten Mikro'ya dönünce etiketler gelmedi`);
  await tap(t.exit); await c.sleep(900);
  const gone = await ev(`(() => { const A = window.__anatomi; let vis = 0; A.stage.scene.traverse(o => { if (o.name && o.name.startsWith('micro-') && o.visible && o.parent?.visible) vis++; }); return { prim: A.state.primary?.type || null, isolate: !!A.state.isolate, labels: document.querySelectorAll('#labels .lbl').length, scenes: vis, hash: location.hash }; })()`);
  o.exit = gone;
  if (gone.prim || gone.isolate || gone.labels || gone.scenes) bad(`${t.name}: moddan çıkınca kalanlar ${JSON.stringify(gone)}`);

  if (t.key !== 'prostate') continue;
  // --- prostat: girişler ve beden ---
  const entry = { grid: await ev(`!!document.getElementById('micro-prostate-mode')`) };
  if (!entry.grid) bad('prostat: Araçlar > Çalışma modları düğmesi yok');
  // bilgi kartındaki düğme
  await ev(`(() => { const A = window.__anatomi, r = A.model.list.find(x => x.n === 'Prostate'); A.actions.selectItem(r.id); return 1; })()`); await c.sleep(1200);
  entry.card = await ev(`document.querySelector('#info button[data-act="micro"]')?.textContent || null`);
  await tap('#info button[data-act="micro"]'); await c.sleep(2500);
  entry.cardOpens = await ev(`window.__anatomi.state.primary?.type || null`);
  if (!entry.card || entry.cardOpens !== 'micro') bad(`prostat: bilgi kartındaki Mikro düğmesi ${JSON.stringify(entry)}`);
  await tap(t.exit); await c.sleep(600);
  // Araçlar düğmesi
  await tap('#micro-prostate-mode'); await c.sleep(2500);
  entry.gridOpens = await ev(`window.__anatomi.state.primary?.type || null`);
  if (entry.gridOpens !== 'micro') bad('prostat: Araçlar düğmesi modu açmadı');
  // modda kadın bedene geçiş: mod kapanır ve bildirilir
  await ev(`(() => { window.__anatomi.actions.setSex('f'); return 1; })()`); await c.sleep(900);
  entry.female = { prim: await ev(`window.__anatomi.state.primary?.type || null`), toast: await toast() };
  if (entry.female.prim || !entry.female.toast.includes('modelde yok')) bad(`prostat: kadın bedene geçince ${JSON.stringify(entry.female)}`);
  // kadın modelden giriş: erkek modele geçilir ve bildirilir
  await c.sleep(2600);
  await ev(`location.hash = '#m=micro:prostate'; 1`); await c.sleep(1200);
  entry.switch = { sex: await ev(`window.__anatomi.state.sex`), toast: await toast(), prim: await ev(`window.__anatomi.state.primary?.type || null`) };
  if (entry.switch.sex !== 'm' || entry.switch.prim !== 'micro' || !entry.switch.toast.includes('Erkek modele geçildi')) bad(`prostat: kadın modelden giriş ${JSON.stringify(entry.switch)}`);
  await c.sleep(1500); await tap(t.exit); await c.sleep(600);
  // arama: hızlı görünümler
  entry.search = await ev(`(async () => { const i = document.getElementById('search'), r = document.getElementById('results'); const type = async v => { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(z => setTimeout(z, 700)); return r.hidden ? '' : (r.children[0]?.textContent || '').trim().slice(0, 50); };
    const a = await type('prostat histolojisi'), b = await type('beyin histolojisi'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); return { prostat: a, beyin: b }; })()`).catch(e => ({ err: String(e).slice(0, 120) }));
  if (!String(entry.search.prostat).includes('Prostat histolojisi (Mikro)') || !String(entry.search.beyin).includes('Beyin histolojisi (Mikro)')) bad(`arama hızlı görünümleri: ${JSON.stringify(entry.search)}`);
  o.entry = entry;
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 10);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
