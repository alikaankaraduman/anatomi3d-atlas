// Beyin modunun Mikro sekmesi (#m=brain:micro) ve organ histolojisi modu (#m=micro:prostate): kalbin heartmicro.mjs
// denetimlerinin aynısı (microlib.mjs): her basamakta bütün öğelerin etiketi var mı, etikete tıklamak öğeyi seçiyor mu,
// her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır), açılan kartın açıklaması ve basamağın giriş
// metni verideki metinle aynı mı (İngilizce arayüzde `en`, yoksa `tr`), varsa gerçek preparat fotoğrafları.
// Ek olarak: ilk basamağın yerleşimi (geniş ekranda organ saydam ve büyüteçli, dar ekranda sahne tek başına), derin
// bağlantıyla basamak açma, Test (prostat: yalnız bilgi soruları; beyin: "Bilgi" havuzundaki Histologie kategorisi),
// sekme satırında kırpılan yazı, moddan çıkış; prostat için beden geçişi (kadın modelden girince erkeğe geçilir, modda
// kadına geçilince mod kapanır), bilgi kartındaki "Mikro" düğmesi, Araçlar'daki düğme ve arama hızlı görünümleri.
// Böbrek (#m=micro:kidney), akciğer (#m=micro:lung), karaciğer (#m=micro:liver) ve sindirim kanalı (#m=micro:gut) için Mikro
// sekmesinde prostatla aynı denetimler, ek olarak (organChecks, organ başına ayar TARGETS[].x içinde): organ seçicinin
// düzeni (beş organ tek satırda), kayıt
// seçimi (yalnız sol böbrek / sol akciğer ve sol komşuları; karaciğerde yalnız "Liver", safra kesesi ve koledok, sekiz
// segment parçası izolasyonun dışında), büyütecin yeri (geniş ekranda böbrek ve akciğerde organın yan yüzünde, karaciğerde
// ön-alt yüzünde, sindirim kanalında midenin sol yüzünde; sahne organın +x yanında), basamağın açık adresi (böbrekte `nephron` basamağıyla sekmenin çakışması:
// #m=micro:kidney:micro:nephron; akciğerde ve karaciğerde çakışma yok: açık biçim yalın adrese döner), varsa organa özel
// ek sekme ("Nefron" / "Solunum" / "Safra" / "Sindirim": sekme sırası, derin bağlantı #m=micro:<organ>:<sekme>[:görünüm], sekmeler
// arası geçiş, çıkışta sahnenin gizlenmesi: yalnız sözleşme düzeyinde; sekmenin içini swtest/nephroncheck.mjs (böbrek),
// breathcheck.mjs (akciğer) ve bilecheck.mjs (karaciğer) dener; sindirim kanalınınki digestcheck.mjs), Test'te iki
// konu (Histologie | Nephron / Atmung / Galle und Bilirubin / Verdauung), beden değişince modun açık kalması, girişler
// (Araçlar düğmesi, organın iki yanının, akciğerin beş lobunun, karaciğerin, sekiz segmentinin ve safra kesesinin ya da
// sindirim kanalının on bölümünün kartı, arama hızlı görünümleri).
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Kaynak dosya düzenlenirken
// çalıştırma: geliştirme sunucusu sayfayı yeniler ve sınama yarıda düşer.
// Kullanım: node microcheck.mjs [adres] [genişlik yükseklik] [brain | prostate | kidney | lung | liver | gut]
import { connect } from './cdp.mjs';
import { start, tools, checkLevels } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0, ONLY = process.argv[5] || '';
const ORGAN_KEYS = ['prostate', 'kidney', 'lung', 'liver', 'gut'];   // micro-mode.js ORGANS sırası (organ seçici)
// sol akciğerin beklenen kayıtları (yakın komşular: sol ana bronş, sol lob bronşları ve modeldeki bütün sol segment bronşları)
const LUNG_SIDE = `(() => { const f = rs => rs.map(r => r.n + ':' + (r.sd || '-')).sort(), L = window.__anatomi.model.list;
  const parts = L.filter(r => ['Superior lobe of left lung', 'Inferior lobe of left lung'].includes(r.n)), segs = L.filter(r => /segmental bronchus of left lung/.test(r.n));
  const core = [...parts, ...L.filter(r => ['Left main bronchus', 'Left superior lobar bronchus', 'Left inferior lobar bronchus'].includes(r.n)), ...segs];
  return { parts: f(parts), core: f(core), ghost: f([...core, ...L.filter(r => r.n === 'Trachea')]), iso: core.length + 1, segs: segs.length }; })()`;
// karaciğerin beklenen kayıtları: bütün organ ("Liver"), yakın komşular safra kesesi ve koledok; segment parçaları sayılır
// (bilgi kartı düğmesi için) ama izolasyona girmez
const LIVER_SIDE = `(() => { const f = rs => rs.map(r => r.n + ':' + (r.sd || '-')).sort(), L = window.__anatomi.model.list;
  const parts = L.filter(r => r.n === 'Liver'), core = [...parts, ...L.filter(r => ['Gallbladder', 'Bile duct'].includes(r.n))];
  return { parts: f(parts), core: f(core), ghost: f(core), iso: core.length, segs: L.filter(r => / segment of liver \\(/.test(r.n)).length }; })()`;
// sindirim kanalının beklenen kayıtları: büyüteçli organ mide ("Stomach"); yakın komşular kanalın öbür bölümleri ve pankreas,
// uzak komşu özofagus (modelde "Oesophagus"); "Sigmoid colon" bedene göre ayrı kayıttır (yalnız o bedeninki sayılır)
const GUT_NEAR = ['Duodenum', 'Jejunum', 'Ascending colon', 'Transverse colon', 'Descending colon', 'Sigmoid colon', 'Vermiform appendix', 'Pancreas'];
const GUT_SIDE = `(() => { const A = window.__anatomi, f = rs => rs.map(r => r.n + ':' + (r.sd || '-')).sort(), L = A.model.list.filter(r => !r.x || r.x === A.state.sex);
  const parts = L.filter(r => r.n === 'Stomach'), core = [...parts, ...L.filter(r => ${JSON.stringify(GUT_NEAR)}.includes(r.n))];
  return { parts: f(parts), core: f(core), ghost: f([...core, ...L.filter(r => r.n === 'Oesophagus')]), iso: core.length + 1 }; })()`;
const LIVER_SEGMENTS = ['Posterior segment of liver (I)', 'Left posterior lateral segment of liver (II)', 'Left anterior lateral segment of liver (III)',
  'Left medial segment of liver (IV)', 'Anterior medial segment of liver (V)', 'Anterior lateral segment of liver (VI)', 'Posterior lateral segment of liver (VII)',
  'Posterior medial segment of liver (VIII)'];
// Arayüz dili (src/uilang.js; cdp.mjs UI_LANG): beklenen arayüz metinleri o dilde. EN: sekme, yan çipi, Araçlar düğmesi, kart
// düğmesi, bildirimler ve arama hızlı görünümleri İngilizce; kart düğmesinde ve arama sonucunda Türkçe harf kalmamalı.
const EN = process.env.UI_LANG === 'en';
const L = (tr, en) => (EN ? en : tr);
const TR_RE = /[ğışİçöüÇÖÜŞĞ]|Mikro/;
const TARGETS = [
  { key: 'brain', name: 'beyin', hash: '#m=brain:micro', view: 'window.__anatomi.brain.micro', prim: 'brain', deep: ['#m=brain:micro:synapse', 'synapse'],
    tab: 'data-bt', exit: '#info [data-ba="exit"]' },
  { key: 'prostate', name: 'prostat', hash: '#m=micro:prostate', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:prostate:gland', 'gland'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]' },
  // x: physio (ek sekme anahtarı ya da null), label, cat, views, def (varsayılan görünüm); first (ilk basamağın anahtarı;
  // verilmezse 'overview'); side (beklenen kayıtlar: sayfada
  // değerlendirilen ifade), chip (paneldeki yan çipi ya da null), segs (beklenen segment sayısı), lens ('lateral' | 'front'),
  // explicit ([açık adres, basamak, beklenen adres]), far ([uzak komşunun adı, beden -> beklenen kayıtlar] ya da null),
  // grid (Araçlar düğmesinin yazısı), cards ([model adı, yan, ad]), card (kart düğmesinin yazısı), search ([sorgu, ilk
  // sonucun yazısı]; sonuncusunun ilk sonucuna tıklanır ve `opens` sekmesi beklenir)
  { key: 'kidney', name: 'böbrek', hash: '#m=micro:kidney', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:kidney:corpuscle', 'corpuscle'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]',
    x: { physio: 'nephron', label: L('Nefron', 'Nephron'), cat: 'neph', views: ['conc', 'mod', 'seg'], def: 'seg',
      side: `({ parts: ['Kidney:l'], core: ['Kidney:l', 'Renal pelvis:l', 'Suprarenal gland:l'], ghost: ['Kidney:l', 'Renal pelvis:l', 'Suprarenal gland:l', 'Ureter:l'], iso: 4 })`,
      chip: L('Sol', 'Left'), lens: 'lateral',
      explicit: ['#m=micro:kidney:micro:nephron', 'nephron', '#m=micro:kidney:micro:nephron'],   // 'nephron' hem basamak hem sekme anahtarı
      far: ['Ureter', other => [other + 'l']],   // beden değişince uzak komşu yeni bedenin kaydı olur (üreter bedene göre ayrı parça)
      grid: L('Böbrek (mikro)', 'Kidney (micro)'), cards: [['Kidney', 'l', 'sol böbrek'], ['Kidney', 'r', 'sağ böbrek']], card: L('Mikro (histoloji): Böbrek', 'Micro (histology): Kidney'),
      search: EN ? [['kidney histology', 'Kidney histology (Micro)'], ['nephron physiology', 'Nephron physiology (Kidney)']]
        : [['böbrek histolojisi', 'Böbrek histolojisi (Mikro)'], ['nefron fizyolojisi', 'Nefron fizyolojisi (Böbrek)']], opens: 'nephron' } },
  { key: 'lung', name: 'akciğer', hash: '#m=micro:lung', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:lung:alveolus', 'alveolus'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]',
    x: { physio: 'resp', label: L('Solunum', 'Respiration'), cat: 'resp', views: ['gas', 'mod', 'mech'], def: 'mech',
      side: LUNG_SIDE, chip: L('Sol', 'Left'), segs: 10, lens: 'lateral',
      explicit: ['#m=micro:lung:micro:alveolus', 'alveolus', '#m=micro:lung:alveolus'],   // çakışma yok: açık biçim yalın adrese döner
      far: ['Trachea', () => ['--']],
      grid: L('Akciğer (mikro)', 'Lung (micro)'), card: L('Mikro (histoloji): Akciğer', 'Micro (histology): Lung'),
      cards: [['Superior lobe of left lung', null, 'sol üst lob'], ['Inferior lobe of left lung', null, 'sol alt lob'], ['Superior lobe of right lung', null, 'sağ üst lob'],
        ['Middle lobe of right lung', null, 'sağ orta lob'], ['Inferior lobe of right lung', null, 'sağ alt lob']],
      search: EN ? [['lung histology', 'Lung histology (Micro)'], ['respiratory physiology', 'Respiratory physiology (Lung)']]
        : [['akciğer histolojisi', 'Akciğer histolojisi (Mikro)'], ['solunum fizyolojisi', 'Solunum fizyolojisi (Akciğer)']], opens: 'resp' } },
  { key: 'liver', name: 'karaciğer', hash: '#m=micro:liver', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:liver:hepatocyte', 'hepatocyte'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]',
    x: { physio: 'bili', label: L('Safra', 'Bile'), cat: 'bili', views: ['acid', 'mod', 'bil'], def: 'bil',
      side: LIVER_SIDE, chip: null, segs: 8, lens: 'front',
      explicit: ['#m=micro:liver:micro:sinusoid', 'sinusoid', '#m=micro:liver:sinusoid'],   // çakışma yok (basamak 'bile', sekme 'bili'): açık biçim yalın adrese döner
      far: null,
      grid: L('Karaciğer (mikro)', 'Liver (micro)'), card: L('Mikro (histoloji): Karaciğer', 'Micro (histology): Liver'),
      cards: [['Liver', null, 'karaciğer'], ...LIVER_SEGMENTS.map(n => [n, null, n.replace(/^.* \((\w+)\)$/, 'segment $1')]), ['Gallbladder', null, 'safra kesesi']],
      search: EN ? [['liver histology', 'Liver histology (Micro)'], ['bile and bilirubin', 'Bile and bilirubin (Liver)']]
        : [['karaciğer histolojisi', 'Karaciğer histolojisi (Mikro)'], ['safra ve bilirubin', 'Safra ve bilirubin (Karaciğer)']], opens: 'bili' } },
  { key: 'gut', name: 'sindirim kanalı', hash: '#m=micro:gut', view: 'window.__anatomi.micro.view', prim: 'micro', deep: ['#m=micro:gut:pancreas', 'pancreas'],
    tab: 'data-mmt', exit: '#info [data-mmx="exit"]',
    x: { physio: 'digest', label: L('Sindirim', 'Digestion'), cat: 'dig', views: ['enz', 'abs', 'mod', 'acid'], def: 'acid', first: 'wall',
      side: GUT_SIDE, chip: null, lens: 'lateral',
      explicit: ['#m=micro:gut:micro:stomach', 'stomach', '#m=micro:gut:stomach'],   // çakışma yok (sekme 'digest'): açık biçim yalın adrese döner
      far: ['Sigmoid colon', other => [other + '-']],   // beden değişince sigmoid kolon yeni bedenin kaydı olur (bedene göre ayrı parça)
      grid: L('Sindirim (mikro)', 'Digestive tract (micro)'), card: L('Mikro (histoloji): Sindirim kanalı', 'Micro (histology): Digestive tract'),
      cards: [['Stomach', null, 'mide'], ['Oesophagus', null, 'özofagus'], ...GUT_NEAR.map(n => [n, null, n])],
      search: EN ? [['digestive tract histology', 'Digestive tract histology (Micro)'], ['stomach', 'Digestive tract histology (Micro)'], ['gastric acid', 'Digestion physiology'], ['digestion physiology', 'Digestion physiology']]
        : [['sindirim kanalı histolojisi', 'Sindirim kanalı histolojisi (Mikro)'], ['mide', 'Sindirim kanalı histolojisi (Mikro)'], ['magensäure', 'Sindirim fizyolojisi'], ['sindirim fizyolojisi', 'Sindirim fizyolojisi']], opens: 'digest' } },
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

// --- böbrek, akciğer ve karaciğer: organ seçici, kayıt seçimi, büyüteç, ek sekme (Nefron / Solunum / Safra),
// Test, beden değişimi, girişler ---
// Ek sekme yalnız sözleşme düzeyinde denenir (window.__anatomi.micro.physio: data, group, spec(); adres; etiket var mı):
// sekmenin içi (görünümler, parçalar, eğriler) nephroncheck.mjs'in, breathcheck.mjs'in ve bilecheck.mjs'in işidir, burası sekme kodu
// değişince de geçmelidir.
async function organChecks(t) {
  const k = {}, X = t.x, N = t.name, P = 'window.__anatomi.micro.physio', eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const base = '#m=micro:' + t.key, tabUrl = X.physio ? base + ':' + X.physio : null;
  const FIRST = X.first || 'overview';
  await setHash(base + ':' + FIRST);   // ilk basamak (görünüm son açılan basamağı hatırlar)
  // sekme sırası, organ seçici (beş organ: panelin içinde, yazısı kırpılmadan, tek satırda), yan çipi
  k.panel = await ev(`(() => { const i = document.getElementById('info').getBoundingClientRect(), org = [...document.querySelectorAll('#info .mm-organs button')];
    return { tabs: [...document.querySelectorAll('#info .htabs button')].map(b => b.dataset.mmt), organs: org.map(b => b.dataset.mmo + (b.classList.contains('active') ? '*' : '')),
      fit: org.every(b => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= i.right + 1 && b.getBoundingClientRect().left >= i.left - 1),
      rows: new Set(org.map(b => Math.round(b.getBoundingClientRect().top))).size, side: document.querySelector('#info .chips .chip.side')?.textContent || null }; })()`);
  if (!eq(k.panel.tabs, X.physio ? ['micro', X.physio, 'quiz'] : ['micro', 'quiz'])) bad(`${N}: sekme sırası ${JSON.stringify(k.panel.tabs)}`);
  if (!eq(k.panel.organs, ORGAN_KEYS.map(o => o + (o === t.key ? '*' : ''))) || !k.panel.fit || k.panel.rows !== 1) bad(`${N}: organ seçici ${JSON.stringify(k.panel)}`);
  if (k.panel.side !== X.chip) bad(`${N}: yan çipi ${k.panel.side} (beklenen ${X.chip})`);
  // kayıt seçimi: yalnız organ ve komşuları (çift organda sol yan); izole görünümde sağ yan ve başka sistem yok
  const want = await ev(X.side);
  k.side = await ev(`(() => { const A = window.__anatomi, S = A.micro.set, f = rs => rs.map(r => r.n + ':' + (r.sd || '-')).sort(), iso = [...A.state.isolate].map(id => A.model.items.get(id));
    return { parts: f(S.parts), core: f(S.core), ghost: f(S.ghost), isoRight: iso.filter(r => r.sd === 'r').length, iso: iso.length, sys: [...new Set(iso.map(r => r.s))] }; })()`);
  if (!eq(k.side.parts, want.parts) || !eq(k.side.core, want.core) || !eq(k.side.ghost, want.ghost)
    || k.side.isoRight || k.side.iso !== want.iso || !eq(k.side.sys, ['organ'])) bad(`${N}: kayıt seçimi ${JSON.stringify(k.side)} (beklenen ${JSON.stringify(want)})`);
  if (X.segs && want.segs !== X.segs) bad(`${N}: modelde ${want.segs} segment parçası (beklenen ${X.segs})`);
  // geniş ekranda ilk basamak: büyüteç halkası organın yüzeyinde (böbrek, akciğer: yan (lateral, +x) yarısında; karaciğer:
  // ön (+z) ve alt yarısında), sahne organın +x yanında
  k.lens = await ev(`(() => { const A = window.__anatomi, box = A.micro.set.parts.reduce((u, r) => u.union(r.box), A.micro.set.parts[0].box.clone()); let ring = null, scene = null;
    A.stage.scene.traverse(o => { let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
      if (o.isMesh && o.geometry?.type === 'TorusGeometry' && o.renderOrder === 6) ring = o; if (o.name === 'micro-${FIRST}') scene = o; });
    let minX = Infinity; if (scene) scene.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); const p = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); minX = Math.min(minX, p.min.x); } });
    return { beside: A.micro.view.beside(), ring: ring ? [ring.position.x, ring.position.y, ring.position.z].map(v => +v.toFixed(1)) : null, box: [box.min.x, box.max.x, box.min.y, box.max.y, box.min.z, box.max.z].map(v => +v.toFixed(1)), sceneMinX: scene ? +minX.toFixed(1) : null }; })()`);
  if (k.lens.beside) {
    const [x0, x1, y0, y1, z0, z1] = k.lens.box, r = k.lens.ring;
    const ok = !!r && (X.lens === 'front'
      ? r[0] >= x0 && r[0] <= x1 && r[1] >= y0 && r[1] <= (y0 + y1) / 2 && r[2] >= z0 + (z1 - z0) * 0.6 && r[2] <= z1 + 0.2
      : r[0] >= (x0 + x1) / 2 + (x1 - x0) * 0.2 && r[0] <= x1 + 0.2 && r[1] >= y0 && r[1] <= y1);
    if (!ok) bad(`${N}: büyüteç organın ${X.lens === 'front' ? 'ön-alt' : 'yan'} yüzünde değil ${JSON.stringify(k.lens)}`);
    if (k.lens.sceneMinX === null || k.lens.sceneMinX < x1) bad(`${N}: ilk basamağın sahnesi organın yanında değil ${JSON.stringify(k.lens)}`);
  } else if (k.lens.ring) bad(`${N}: dar ekranda büyüteç görünüyor ${JSON.stringify(k.lens)}`);
  // basamağın açık adresi ':micro:<basamak>' (böbrek: 'nephron' hem basamak hem sekme anahtarı, yalın adres sekmeyi açar)
  await setHash(X.explicit[0]);
  k.explicit = await ev(`(() => { const A = window.__anatomi, v = A.micro.view; return { tab: A.micro.tab(), level: v.data.levels[v.state.lv].key, hash: decodeURIComponent(location.hash) }; })()`);
  if (!eq(k.explicit, { tab: 'micro', level: X.explicit[1], hash: X.explicit[2] })) bad(`${N}: '${X.explicit[1]}' basamağının açık adresi ${JSON.stringify(k.explicit)}`);
  if (X.physio) {
    await setHash(tabUrl, 500);
    for (let i = 0; i < 40; i++) { if (await ev(`!!${P}?.data && !!${P}.group`).catch(() => false)) break; await c.sleep(500); }
    await c.sleep(1500);
    const physio = () => ev(`(() => { const A = window.__anatomi, p = A.micro.physio; let micro = 0; A.stage.scene.traverse(o => { if (o.name && o.name.startsWith('micro-') && o.visible && o.parent?.visible) micro++; });
      const shown = g => { for (let q = g; q; q = q.parent) if (!q.visible) return false; return !!g; };
      return { tab: A.micro.tab(), hash: decodeURIComponent(location.hash), data: !!p?.data, group: shown(p?.group), spec: p?.spec() ?? null, labels: document.querySelectorAll('#labels .lbl').length, microScenes: micro,
        isolate: A.state.isolate ? A.state.isolate.size : 0, panel: /Yükleniyor|Loading/.test(document.getElementById('info').textContent || '') ? 'yükleniyor' : 'var', active: document.querySelector('#info .htabs button.active')?.dataset.mmt || null }; })()`);
    k.physio = await physio();
    if (k.physio.tab !== X.physio || k.physio.active !== X.physio || k.physio.hash !== tabUrl || !k.physio.data || !k.physio.group || !k.physio.labels || k.physio.microScenes || !k.physio.isolate || k.physio.panel !== 'var')
      bad(`${N}: ${X.label} sekmesi derin bağlantıyla açılmadı ${JSON.stringify(k.physio)}`);
    const cl = await clipped(); if (cl.length) bad(`${N}: ${X.label} sekmesinde sekme satırında kırpılan yazı: ${cl.join(', ')}`);
    // sekmenin alt adresi: görünüm (varsayılan görünümde adres yalın kalabilir)
    k.views = {};
    for (const v of X.views) {
      await setHash(tabUrl + ':' + v, 1200);
      const s = k.views[v] = await ev(`({ spec: ${P}.spec(), hash: decodeURIComponent(location.hash), tab: window.__anatomi.micro.tab() })`);
      const wantHash = tabUrl + (s.spec ? ':' + s.spec : '');
      if (s.tab !== X.physio || s.hash !== wantHash || (v === X.def ? !['', X.def].includes(s.spec.split(':')[0]) : s.spec.split(':')[0] !== v)) bad(`${N}: ${X.label} görünümü ${v} ${JSON.stringify(s)}`);
    }
    // sekme düğmeleriyle geçiş: Mikro'ya dönünce basamağın etiketleri, ek sekmeye dönünce sekmenin sahnesi
    await tap('#info [data-mmt="micro"]'); await c.sleep(1500);
    k.toMicro = await ev(`({ tab: window.__anatomi.micro.tab(), labels: document.querySelectorAll('#labels .lbl [data-mk]').length, items: window.__anatomi.micro.view.data.levels[window.__anatomi.micro.view.state.lv].items.length, physio: !!${P}.group?.visible })`);
    if (k.toMicro.tab !== 'micro' || k.toMicro.labels !== k.toMicro.items || k.toMicro.physio) bad(`${N}: ${X.label} sekmesinden Mikro'ya geçiş ${JSON.stringify(k.toMicro)}`);
    await tap(`#info [data-mmt="${X.physio}"]`); await c.sleep(1500);
    k.toPhysio = await physio();
    if (k.toPhysio.tab !== X.physio || !k.toPhysio.group || k.toPhysio.microScenes || !k.toPhysio.labels) bad(`${N}: Mikro'dan ${X.label} sekmesine geçiş ${JSON.stringify(k.toPhysio)}`);
  } else {
    // ek sekme yok: Mikro sekmesinin adresi ek sekme gibi okunmaz, organın physio nesnesi yok
    k.nophysio = await ev(`({ physio: ${P}, tab: window.__anatomi.micro.tab() })`);
    if (k.nophysio.physio !== null || k.nophysio.tab !== 'micro') bad(`${N}: ek sekme olmamalı ${JSON.stringify(k.nophysio)}`);
  }
  // Test: ek sekmesi olan organda iki soru havuzu tek testte, konu süzgeciyle; yoksa tek havuz, süzgeç yok
  await tap('#info [data-mmt="quiz"]'); await c.sleep(1500);
  k.test = { cats: await ev(`[...document.querySelectorAll('#info .qcat button')].map(b => b.dataset.zc + ':' + b.textContent.trim())`), hash: await hashNow(), labels: await ev(`document.querySelectorAll('#labels .lbl').length`), topics: {} };
  if (k.test.hash !== base + ':quiz' || k.test.labels) bad(`${N}: Test sekmesi ${JSON.stringify(k.test)}`);
  if (X.physio) {
    if (!eq(k.test.cats.map(x => x.split(':')[0]), ['all', 'micro', X.cat]) || k.test.cats.some(x => x.split(':')[1].startsWith('cat.') || !x.split(':')[1])) bad(`${N}: Test sekmesinde iki konu olmalı ${JSON.stringify(k.test)}`);
    for (const cat of [X.cat, 'micro']) {
      await tap(`#info [data-zc="${cat}"]`); await c.sleep(500);
      const a = await ev(`({ opts: document.querySelectorAll('#info .qopt:not([disabled])').length, cat: document.querySelector('#info .qcat .active')?.dataset.zc || null })`);
      await tap('#info .qopt'); await c.sleep(400);
      const b = await ev(`({ res: !!document.querySelector('#info .qres') })`);
      k.test.topics[cat] = { ...a, ...b };
      if (a.opts !== 4 || a.cat !== cat || !b.res) bad(`${N}: Test konusu ${cat} ${JSON.stringify(k.test.topics[cat])}`);
    }
  } else if (k.test.cats.length) bad(`${N}: Test sekmesinde konu süzgeci çıkmamalı (tek soru havuzu) ${JSON.stringify(k.test)}`);
  // beden değişimi: organ iki bedende de var: mod açık kalır, kayıtlar yeni bedene göre kurulur (böbrekte üreter bedene
  // göre ayrı parçadır: uzak komşu yeni bedenin kaydı olur)
  const sex0 = await ev(`window.__anatomi.state.sex`), other = sex0 === 'm' ? 'f' : 'm';
  await tap('#info [data-mmt="micro"]'); await c.sleep(1200);
  await ev(`(() => { window.__anatomi.actions.setSex('${other}'); return 1; })()`); await c.sleep(1500);
  k.body = await ev(`(() => { const A = window.__anatomi; return { sex: A.state.sex, prim: A.state.primary?.type || null, organ: A.micro.organ(), parts: A.micro.set.parts.map(r => r.n + ':' + (r.sd || '-')).sort(),
    far: ${X.far ? `A.micro.set.ghost.filter(r => r.n === ${JSON.stringify(X.far[0])}).map(r => (r.x || '-') + (r.sd || '-'))` : 'null'}, iso: A.state.isolate ? A.state.isolate.size : 0, labels: document.querySelectorAll('#labels .lbl [data-mk]').length }; })()`);
  k.body.toast = await toast();
  if (k.body.sex !== other || k.body.prim !== 'micro' || k.body.organ !== t.key || !eq(k.body.parts, want.parts) || (X.far && !eq(k.body.far, X.far[1](other))) || k.body.iso !== want.iso || !k.body.labels || /modelde yok|is not in the/.test(k.body.toast)) bad(`${N}: beden değişince ${JSON.stringify(k.body)}`);
  await ev(`(() => { window.__anatomi.actions.setSex('${sex0}'); return 1; })()`); await c.sleep(1200);
  // çıkış (ek sekmeden; ek sekmesi olmayan organda Test'ten): sekmenin sahnesi ve etiketleri de kalkar
  await tap(`#info [data-mmt="${X.physio || 'quiz'}"]`); await c.sleep(1200);
  await tap(t.exit); await c.sleep(900);
  k.exit = await ev(`(() => { const A = window.__anatomi, g = A.micro.physio?.group; let vis = !!g; for (let q = g; q; q = q.parent) if (!q.visible) vis = false; return { prim: A.state.primary?.type || null, isolate: !!A.state.isolate, labels: document.querySelectorAll('#labels .lbl').length, physio: vis }; })()`);
  if (k.exit.prim || k.exit.isolate || k.exit.labels || k.exit.physio) bad(`${N}: ${X.label || 'Test'} sekmesinden çıkınca kalanlar ${JSON.stringify(k.exit)}`);
  // girişler: Araçlar düğmesi, kartlar (mod her birinde kendi organını, çift organda sol yanı gösterir), arama
  const entry = k.entry = { grid: await ev(`document.getElementById('micro-${t.key}-mode')?.textContent || null`), card: {} };
  await tap(`#micro-${t.key}-mode`); await c.sleep(2500);
  entry.gridOpens = await ev(`(window.__anatomi.state.primary?.type || '') + ':' + window.__anatomi.micro.organ() + ':' + window.__anatomi.micro.tab()`);
  if (entry.grid !== X.grid || entry.gridOpens !== `micro:${t.key}:micro`) bad(`${N}: Araçlar düğmesi ${JSON.stringify(entry)}`);
  await tap(t.exit); await c.sleep(600);
  for (const [name, sd, what] of X.cards) {
    const found = await ev(`(() => { const A = window.__anatomi, r = A.model.list.find(x => x.n === ${JSON.stringify(name)} && (!x.x || x.x === A.state.sex) && ${sd ? `x.sd === '${sd}'` : 'true'}); if (!r) return false; A.actions.selectItem(r.id); return true; })()`);
    if (!found) { bad(`${N}: modelde ${name} yok`); continue; }
    await c.sleep(1200);
    const text = await ev(`document.querySelector('#info button[data-act="micro"]')?.textContent || null`);
    await tap('#info button[data-act="micro"]'); await c.sleep(2500);
    const opens = await ev(`(() => { const A = window.__anatomi; return { prim: A.state.primary?.type || null, organ: A.micro.organ(), shown: A.state.primary?.type === 'micro' ? A.micro.set.parts.map(r => r.n + ':' + (r.sd || '-')).sort() : null }; })()`);
    entry.card[what] = { text, ...opens };
    if (text !== X.card || opens.prim !== 'micro' || opens.organ !== t.key || !eq(opens.shown, want.parts)) bad(`${N}: ${what} kartındaki Mikro düğmesi ${JSON.stringify(entry.card[what])}`);
    await tap(t.exit); await c.sleep(600);
  }
  entry.search = await ev(`(async () => { const i = document.getElementById('search'), r = document.getElementById('results'); const type = async v => { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(z => setTimeout(z, 700)); return r.hidden ? '' : (r.children[0]?.textContent || '').trim().slice(0, 50); };
    const got = []; for (const q of ${JSON.stringify(X.search.map(s => s[0]))}) got.push(await type(q));
    r.children[0]?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); await new Promise(z => setTimeout(z, 2500)); const A = window.__anatomi;
    return { got, opens: (A.state.primary?.type || '') + ':' + A.micro.organ() + ':' + A.micro.tab() }; })()`).catch(e => ({ err: String(e).slice(0, 160), got: [] }));
  if (X.search.some(([, l], i) => !String(entry.search.got[i]).includes(l)) || entry.search.opens !== `micro:${t.key}:${X.opens}`) bad(`${N}: arama hızlı görünümleri ${JSON.stringify(entry.search)}`);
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
  o.items = `${o.micro.reduce((a, l) => a + l.labelOk, 0)} / ${o.micro.reduce((a, l) => a + l.items, 0)} etiket, ${o.micro.reduce((a, l) => a + l.pickOk, 0)} / ${o.micro.reduce((a, l) => a + l.items, 0)} parça, ${o.micro.reduce((a, l) => a + l.textOk, 0)} / ${o.micro.reduce((a, l) => a + l.items, 0)} açıklama`;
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
  if ((t.key === 'prostate' || (t.x && !t.x.physio)) && q0.cat) bad(`${t.name}: Test sekmesinde konu süzgeci çıkmamalı (tek soru havuzu) ${JSON.stringify(q0)}`);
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

  if (t.x) { o[t.key] = await organChecks(t); continue; }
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
  if (entry.female.prim || !entry.female.toast.includes(L('modelde yok', 'Prostate is not in the female model'))) bad(`prostat: kadın bedene geçince ${JSON.stringify(entry.female)}`);
  // kadın modelden giriş: erkek modele geçilir ve bildirilir
  await c.sleep(2600);
  await ev(`location.hash = '#m=micro:prostate'; 1`); await c.sleep(1200);
  entry.switch = { sex: await ev(`window.__anatomi.state.sex`), toast: await toast(), prim: await ev(`window.__anatomi.state.primary?.type || null`) };
  if (entry.switch.sex !== 'm' || entry.switch.prim !== 'micro' || !entry.switch.toast.includes(L('Erkek modele geçildi', 'Switched to the male model'))) bad(`prostat: kadın modelden giriş ${JSON.stringify(entry.switch)}`);
  await c.sleep(1500); await tap(t.exit); await c.sleep(600);
  // arama: hızlı görünümler
  entry.search = await ev(`(async () => { const i = document.getElementById('search'), r = document.getElementById('results'); const type = async v => { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(z => setTimeout(z, 700)); return r.hidden ? '' : (r.children[0]?.textContent || '').trim().slice(0, 50); };
    const a = await type(${JSON.stringify(L('prostat histolojisi', 'prostate histology'))}), b = await type(${JSON.stringify(L('beyin histolojisi', 'brain histology'))}); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); return { prostat: a, beyin: b }; })()`).catch(e => ({ err: String(e).slice(0, 120) }));
  if (!String(entry.search.prostat).includes(L('Prostat histolojisi (Mikro)', 'Prostate histology (Micro)')) || !String(entry.search.beyin).includes(L('Beyin histolojisi (Mikro)', 'Brain histology (Micro)'))) bad(`arama hızlı görünümleri: ${JSON.stringify(entry.search)}`);
  o.entry = entry;
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 10);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
