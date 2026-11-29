// Beyin modunun Mikro sekmesi (#m=brain:micro) ve organ histolojisi modu (#m=micro:prostate): kalbin heartmicro.mjs
// denetimlerinin aynısı (microlib.mjs): her basamakta bütün öğelerin etiketi var mı, etikete tıklamak öğeyi seçiyor mu,
// her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır), varsa gerçek preparat fotoğrafları.
// Ek olarak: ilk basamağın yerleşimi (geniş ekranda organ saydam ve büyüteçli, dar ekranda sahne tek başına), derin
// bağlantıyla basamak açma, Test (prostat: yalnız bilgi soruları; beyin: "Bilgi" havuzundaki Histologie kategorisi),
// sekme satırında kırpılan yazı, moddan çıkış; prostat için beden geçişi (kadın modelden girince erkeğe geçilir, modda
// kadına geçilince mod kapanır), bilgi kartındaki "Mikro" düğmesi, Araçlar'daki düğme ve arama hızlı görünümleri.
// Böbrek (#m=micro:kidney) için Mikro sekmesinde prostatla aynı denetimler, ek olarak: organ seçicinin düzeni (iki organ),
// yan seçimi (yalnız sol böbrek ve sol komşuları; geniş ekranda büyüteç böbreğin yan yüzünde, sahne yanında), organa özel
// ek sekme "Nefron" (sekme sırası, derin bağlantı #m=micro:kidney:nephron[:görünüm], `nephron` basamağıyla çakışmanın
// açık adresi #m=micro:kidney:micro:nephron, sekmeler arası geçiş, çıkışta sahnenin gizlenmesi: yalnız sözleşme düzeyinde;
// sekmenin içini swtest/nephroncheck.mjs dener), Test'te iki konu (Histologie | Nephron), beden değişince modun açık
// kalması, girişler (Araçlar düğmesi, sol ve sağ böbreğin kartı, iki arama hızlı görünümü).
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kaynak dosya düzenlenirken
// çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
// Kullanım: node microcheck.mjs [adres] [genişlik yükseklik] [brain | prostate | kidney]
import { connect } from './cdp.mjs';
import { start, tools, checkLevels } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0, ONLY = process.argv[5] || '';
const TARGETS = [
  { key: 'brain', name: 'beyin', hash: '#m=brain:micro', view: 'window.__anatomi.brain.micro', prim: 'brain', deep: ['#m=brain:micro:synapse', 'synapse'],
    tab: 'data-bt', exit: '#info [data-ba="exit"]' },
  { key: 'prostate', name: 'prostat', hash: '#m=micro:prostate', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:prostate:gland', 'gland'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]' },
  { key: 'kidney', name: 'böbrek', hash: '#m=micro:kidney', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:kidney:corpuscle', 'corpuscle'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]' },
].filter(t => !ONLY || t.key === ONLY);
const c = await connect();
const T = tools(c, W), { ev } = T;
const out = { size: W && H ? `${W}x${H}` : 'pencere', targets: {}, problems: [] };
const bad = m => out.problems.push(m);
const tap = sel => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`);
const toast = () => ev(`(() => { const t = document.getElementById('toast'); return t && !t.hidden ? t.textContent : ''; })()`);
const clipped = () => ev(`[...document.querySelectorAll('#info .htabs button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`);
const setHash = async (h, ms = 2500) => { await ev(`location.hash = ${JSON.stringify(h)}; 1`); await c.sleep(ms); };
const hashNow = () => ev(`decodeURIComponent(location.hash)`);

// --- böbrek: organ seçici, yan seçimi, ek sekme (Nefron), Test'te iki konu, beden değişimi, girişler ---
// Ek sekme yalnız sözleşme düzeyinde denenir (window.__anatomi.micro.physio: data, group, spec(); adres; etiket var mı):
// sekmenin içi (görünümler, parçalar, eğriler) nephroncheck.mjs'in işidir, burası sekme kodu değişince de geçmelidir.
async function kidneyChecks(t) {
  const k = {}, P = 'window.__anatomi.micro.physio', eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  await setHash('#m=micro:kidney:overview');   // ilk basamak (görünüm son açılan basamağı hatırlar)
  // sekme sırası, organ seçici (iki organ: panelin içinde, yazısı kırpılmadan, tek satırda), yan çipi
  k.panel = await ev(`(() => { const i = document.getElementById('info').getBoundingClientRect(), org = [...document.querySelectorAll('#info .mm-organs button')];
    return { tabs: [...document.querySelectorAll('#info .htabs button')].map(b => b.dataset.mmt), organs: org.map(b => b.dataset.mmo + (b.classList.contains('active') ? '*' : '')),
      fit: org.every(b => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= i.right + 1 && b.getBoundingClientRect().left >= i.left - 1),
      rows: new Set(org.map(b => Math.round(b.getBoundingClientRect().top))).size, side: document.querySelector('#info .chips .chip.side')?.textContent || null }; })()`);
  if (!eq(k.panel.tabs, ['micro', 'nephron', 'quiz'])) bad(`böbrek: sekme sırası ${JSON.stringify(k.panel.tabs)}`);
  if (!eq(k.panel.organs, ['prostate', 'kidney*']) || !k.panel.fit || k.panel.rows !== 1) bad(`böbrek: organ seçici ${JSON.stringify(k.panel)}`);
  if (k.panel.side !== 'Sol') bad(`böbrek: yan çipi ${k.panel.side}`);
  // yan seçimi: yalnız sol böbrek, sol renal pelvis, sol böbrek üstü bezi, sol üreter; izole görünümde sağ yan ve başka sistem yok
  k.side = await ev(`(() => { const A = window.__anatomi, S = A.micro.set, f = rs => rs.map(r => r.n + ':' + (r.sd || '-')).sort(), iso = [...A.state.isolate].map(id => A.model.items.get(id));
    return { parts: f(S.parts), core: f(S.core), ghost: f(S.ghost), isoRight: iso.filter(r => r.sd === 'r').length, iso: iso.length, sys: [...new Set(iso.map(r => r.s))] }; })()`);
  if (!eq(k.side.parts, ['Kidney:l']) || !eq(k.side.core, ['Kidney:l', 'Renal pelvis:l', 'Suprarenal gland:l']) || !eq(k.side.ghost, ['Kidney:l', 'Renal pelvis:l', 'Suprarenal gland:l', 'Ureter:l'])
    || k.side.isoRight || k.side.iso !== 4 || !eq(k.side.sys, ['organ'])) bad(`böbrek: yan seçimi ${JSON.stringify(k.side)}`);
  // geniş ekranda ilk basamak: büyüteç halkası böbreğin yan (lateral, +x) yarısında ve yüzeyinde, sahne böbreğin +x yanında
  k.lens = await ev(`(() => { const A = window.__anatomi, b = A.micro.set.parts[0].box; let ring = null, scene = null;
    A.stage.scene.traverse(o => { let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
      if (o.isMesh && o.geometry?.type === 'TorusGeometry' && o.renderOrder === 6) ring = o; if (o.name === 'micro-overview') scene = o; });
    let minX = Infinity; if (scene) scene.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); const p = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); minX = Math.min(minX, p.min.x); } });
    return { beside: A.micro.view.beside(), ring: ring ? [ring.position.x, ring.position.y, ring.position.z].map(v => +v.toFixed(1)) : null, box: [b.min.x, b.max.x, b.min.y, b.max.y].map(v => +v.toFixed(1)), sceneMinX: scene ? +minX.toFixed(1) : null }; })()`);
  if (k.lens.beside) {
    const [x0, x1, y0, y1] = k.lens.box, r = k.lens.ring;
    if (!r || r[0] < (x0 + x1) / 2 + (x1 - x0) * 0.2 || r[0] > x1 + 0.2 || r[1] < y0 || r[1] > y1) bad(`böbrek: büyüteç böbreğin yan yüzünde değil ${JSON.stringify(k.lens)}`);
    if (k.lens.sceneMinX === null || k.lens.sceneMinX < x1) bad(`böbrek: ilk basamağın sahnesi böbreğin yanında değil ${JSON.stringify(k.lens)}`);
  } else if (k.lens.ring) bad(`böbrek: dar ekranda büyüteç görünüyor ${JSON.stringify(k.lens)}`);
  // 'nephron' hem basamak hem sekme anahtarı: basamağın açık adresi ':micro:nephron', yalın adres sekmeyi açar
  await setHash('#m=micro:kidney:micro:nephron');
  k.clashStep = await ev(`(() => { const A = window.__anatomi, v = A.micro.view; return { tab: A.micro.tab(), level: v.data.levels[v.state.lv].key, hash: decodeURIComponent(location.hash) }; })()`);
  if (!eq(k.clashStep, { tab: 'micro', level: 'nephron', hash: '#m=micro:kidney:micro:nephron' })) bad(`böbrek: 'nephron' basamağının adresi ${JSON.stringify(k.clashStep)}`);
  await setHash('#m=micro:kidney:nephron', 500);
  for (let i = 0; i < 40; i++) { if (await ev(`!!${P}?.data && !!${P}.group`).catch(() => false)) break; await c.sleep(500); }
  await c.sleep(1500);
  const physio = () => ev(`(() => { const A = window.__anatomi, p = A.micro.physio; let micro = 0; A.stage.scene.traverse(o => { if (o.name && o.name.startsWith('micro-') && o.visible && o.parent?.visible) micro++; });
    const shown = g => { for (let q = g; q; q = q.parent) if (!q.visible) return false; return !!g; };
    return { tab: A.micro.tab(), hash: decodeURIComponent(location.hash), data: !!p?.data, group: shown(p?.group), spec: p?.spec() ?? null, labels: document.querySelectorAll('#labels .lbl').length, microScenes: micro,
      isolate: A.state.isolate ? A.state.isolate.size : 0, panel: (document.getElementById('info').textContent || '').includes('Yükleniyor') ? 'yükleniyor' : 'var', active: document.querySelector('#info .htabs button.active')?.dataset.mmt || null }; })()`);
  k.physio = await physio();
  if (k.physio.tab !== 'nephron' || k.physio.active !== 'nephron' || k.physio.hash !== '#m=micro:kidney:nephron' || !k.physio.data || !k.physio.group || !k.physio.labels || k.physio.microScenes || !k.physio.isolate || k.physio.panel !== 'var')
    bad(`böbrek: Nefron sekmesi derin bağlantıyla açılmadı ${JSON.stringify(k.physio)}`);
  const cl = await clipped(); if (cl.length) bad(`böbrek: Nefron sekmesinde sekme satırında kırpılan yazı: ${cl.join(', ')}`);
  // sekmenin alt adresi: görünüm (seg varsayılan: adres yalın kalabilir)
  k.views = {};
  for (const v of ['conc', 'mod', 'seg']) {
    await setHash('#m=micro:kidney:nephron:' + v, 1200);
    const s = k.views[v] = await ev(`({ spec: ${P}.spec(), hash: decodeURIComponent(location.hash), tab: window.__anatomi.micro.tab() })`);
    const want = '#m=micro:kidney:nephron' + (s.spec ? ':' + s.spec : '');
    if (s.tab !== 'nephron' || s.hash !== want || (v === 'seg' ? !['', 'seg'].includes(s.spec.split(':')[0]) : s.spec.split(':')[0] !== v)) bad(`böbrek: Nefron görünümü ${v} ${JSON.stringify(s)}`);
  }
  // sekme düğmeleriyle geçiş: Mikro'ya dönünce basamağın etiketleri, Nefron'a dönünce sekmenin sahnesi
  await tap('#info [data-mmt="micro"]'); await c.sleep(1500);
  k.toMicro = await ev(`({ tab: window.__anatomi.micro.tab(), labels: document.querySelectorAll('#labels .lbl [data-mk]').length, items: window.__anatomi.micro.view.data.levels[window.__anatomi.micro.view.state.lv].items.length, physio: !!${P}.group?.visible })`);
  if (k.toMicro.tab !== 'micro' || k.toMicro.labels !== k.toMicro.items || k.toMicro.physio) bad(`böbrek: Nefron'dan Mikro'ya geçiş ${JSON.stringify(k.toMicro)}`);
  await tap('#info [data-mmt="nephron"]'); await c.sleep(1500);
  k.toPhysio = await physio();
  if (k.toPhysio.tab !== 'nephron' || !k.toPhysio.group || k.toPhysio.microScenes || !k.toPhysio.labels) bad(`böbrek: Mikro'dan Nefron'a geçiş ${JSON.stringify(k.toPhysio)}`);
  // Test: iki soru havuzu tek testte, konu süzgeciyle
  await tap('#info [data-mmt="quiz"]'); await c.sleep(1500);
  k.test = { cats: await ev(`[...document.querySelectorAll('#info .qcat button')].map(b => b.dataset.zc + ':' + b.textContent.trim())`), hash: await hashNow(), labels: await ev(`document.querySelectorAll('#labels .lbl').length`), topics: {} };
  if (!eq(k.test.cats.map(x => x.split(':')[0]), ['all', 'micro', 'neph']) || k.test.cats.some(x => x.split(':')[1].startsWith('cat.') || !x.split(':')[1]) || k.test.hash !== '#m=micro:kidney:quiz' || k.test.labels) bad(`böbrek: Test sekmesinde iki konu olmalı ${JSON.stringify(k.test)}`);
  for (const cat of ['neph', 'micro']) {
    await tap(`#info [data-zc="${cat}"]`); await c.sleep(500);
    const a = await ev(`({ opts: document.querySelectorAll('#info .qopt:not([disabled])').length, cat: document.querySelector('#info .qcat .active')?.dataset.zc || null })`);
    await tap('#info .qopt'); await c.sleep(400);
    const b = await ev(`({ res: !!document.querySelector('#info .qres') })`);
    k.test.topics[cat] = { ...a, ...b };
    if (a.opts !== 4 || a.cat !== cat || !b.res) bad(`böbrek: Test konusu ${cat} ${JSON.stringify(k.test.topics[cat])}`);
  }
  // beden değişimi: böbrek iki bedende de var: mod açık kalır, üreter yeni bedenin kaydı olur
  const sex0 = await ev(`window.__anatomi.state.sex`), other = sex0 === 'm' ? 'f' : 'm';
  await tap('#info [data-mmt="micro"]'); await c.sleep(1200);
  await ev(`(() => { window.__anatomi.actions.setSex('${other}'); return 1; })()`); await c.sleep(1500);
  k.body = await ev(`(() => { const A = window.__anatomi; return { sex: A.state.sex, prim: A.state.primary?.type || null, organ: A.micro.organ(), ureter: A.micro.set.ghost.filter(r => r.n === 'Ureter').map(r => (r.x || '-') + (r.sd || '-')), iso: A.state.isolate ? A.state.isolate.size : 0, labels: document.querySelectorAll('#labels .lbl [data-mk]').length }; })()`);
  k.body.toast = await toast();
  if (k.body.sex !== other || k.body.prim !== 'micro' || k.body.organ !== 'kidney' || !eq(k.body.ureter, [other + 'l']) || k.body.iso !== 4 || !k.body.labels || k.body.toast.includes('modelde yok')) bad(`böbrek: beden değişince ${JSON.stringify(k.body)}`);
  await ev(`(() => { window.__anatomi.actions.setSex('${sex0}'); return 1; })()`); await c.sleep(1200);
  // Nefron sekmesinden çıkış: sekmenin sahnesi ve etiketleri de kalkar
  await tap('#info [data-mmt="nephron"]'); await c.sleep(1200);
  await tap(t.exit); await c.sleep(900);
  k.exit = await ev(`(() => { const A = window.__anatomi, g = A.micro.physio?.group; let vis = !!g; for (let q = g; q; q = q.parent) if (!q.visible) vis = false; return { prim: A.state.primary?.type || null, isolate: !!A.state.isolate, labels: document.querySelectorAll('#labels .lbl').length, physio: vis }; })()`);
  if (k.exit.prim || k.exit.isolate || k.exit.labels || k.exit.physio) bad(`böbrek: Nefron sekmesinden çıkınca kalanlar ${JSON.stringify(k.exit)}`);
  // girişler: Araçlar düğmesi, sol ve sağ böbreğin bilgi kartı (mod her ikisinde sol böbreği gösterir), arama
  const entry = k.entry = { grid: await ev(`document.getElementById('micro-kidney-mode')?.textContent || null`), card: {} };
  await tap('#micro-kidney-mode'); await c.sleep(2500);
  entry.gridOpens = await ev(`(window.__anatomi.state.primary?.type || '') + ':' + window.__anatomi.micro.organ() + ':' + window.__anatomi.micro.tab()`);
  if (entry.grid !== 'Böbrek (mikro)' || entry.gridOpens !== 'micro:kidney:micro') bad(`böbrek: Araçlar düğmesi ${JSON.stringify(entry)}`);
  await tap(t.exit); await c.sleep(600);
  for (const sd of ['l', 'r']) {
    await ev(`(() => { const A = window.__anatomi, r = A.model.list.find(x => x.n === 'Kidney' && x.sd === '${sd}'); A.actions.selectItem(r.id); return 1; })()`); await c.sleep(1200);
    const text = await ev(`document.querySelector('#info button[data-act="micro"]')?.textContent || null`);
    await tap('#info button[data-act="micro"]'); await c.sleep(2500);
    const opens = await ev(`(() => { const A = window.__anatomi; return { prim: A.state.primary?.type || null, organ: A.micro.organ(), shown: A.state.primary?.type === 'micro' ? A.micro.set.parts.map(r => r.sd).join('') : null }; })()`);
    entry.card[sd] = { text, ...opens };
    if (text !== 'Mikro (histoloji): Böbrek' || opens.prim !== 'micro' || opens.organ !== 'kidney' || opens.shown !== 'l') bad(`böbrek: ${sd === 'l' ? 'sol' : 'sağ'} böbreğin kartındaki Mikro düğmesi ${JSON.stringify(entry.card[sd])}`);
    await tap(t.exit); await c.sleep(600);
  }
  entry.search = await ev(`(async () => { const i = document.getElementById('search'), r = document.getElementById('results'); const type = async v => { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(z => setTimeout(z, 700)); return r.hidden ? '' : (r.children[0]?.textContent || '').trim().slice(0, 50); };
    const a = await type('böbrek histolojisi'), b = await type('nefron fizyolojisi'); r.children[0]?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); await new Promise(z => setTimeout(z, 2500)); const A = window.__anatomi;
    return { histo: a, nefron: b, opens: (A.state.primary?.type || '') + ':' + A.micro.organ() + ':' + A.micro.tab() }; })()`).catch(e => ({ err: String(e).slice(0, 160) }));
  if (!String(entry.search.histo).includes('Böbrek histolojisi (Mikro)') || !String(entry.search.nefron).includes('Nefron fizyolojisi (Böbrek)') || entry.search.opens !== 'micro:kidney:nephron') bad(`böbrek: arama hızlı görünümleri ${JSON.stringify(entry.search)}`);
  await tap(t.exit); await c.sleep(600);
  return k;
}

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
  if (t.prim === 'micro' && (q0.modes !== 0 || q0.hash !== t.hash + ':quiz')) bad(`${t.name}: Test sekmesi yalnız bilgi sorusu olmalı ${JSON.stringify(q0)}`);
  if (t.key === 'prostate' && q0.cat) bad(`${t.name}: Test sekmesinde konu süzgeci çıkmamalı (tek soru havuzu) ${JSON.stringify(q0)}`);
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

  if (t.key === 'kidney') { o.kidney = await kidneyChecks(t); continue; }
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
