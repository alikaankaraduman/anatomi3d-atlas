// Arayüz dili sınaması (src/uilang.js, 2026-12-03; görev data/work/i18n/ARCH-EN-UI.md, A bölümü).
// Kullanım: node langcheck.mjs [adres] [genişlik yükseklik]   (ör. http://localhost:5180/ 375 812; CDP_PORT=9334)
// UI_LANG bu betikte her zaman 'auto' sayılır (cdp.mjs dil kaydına dokunmaz); her senaryo o kökenin yerel ve oturum
// depolamasını silerek temiz bir profille başlar.
//  1. temiz profil: sayfa İngilizce açılır (<html lang="en">), kayıt 'anatomi3d.uiLang.v1' = 'en'
//  2. İngilizce arayüzde Türkçe metin kalmamış mı: ana ekran (üst çubuk, sol panel: kullanıcı, katmanlar, araçlar, yapı
//     ağacı; boş bilgi kartı, kısayol satırı), arama sonuçları (yapılar ve hızlı görünümler), bilgi kartı (kemik, kas,
//     grup, çoklu seçim, izole görünüm), Hakkında, Kullanıcılar penceresi (liste, Yeni kullanıcı, İçe aktar). Görünen
//     metin ve görünen öğelerin title / aria-label / placeholder öznitelikleri. Hariç: içerik alanları ([data-content],
//     lang="tr" / "de" / "la" işaretli öğeler: yapı kartının Türkçe satırı, Almanca ve Latince adlar, kas kartı) ve ad
//     listelerinin title'ı (diğer dillerdeki adlar). Türkçe sayılan: ğ ı ş İ ç içeren sözcükler; ö / ü içeren ve Almanca
//     olmayan sözcükler (ä ß w x q, ch ck tz ei ie eu ph th içermeyen, izin listesinde olmayan).
//  3. dil düğmesi (#lang-btn) -> Türkçe: sayfa yeniden yüklenir, kayıt 'tr', metinler Türkçe, düğmede "EN"; Hakkında'daki
//     "Language / Dil" satırından İngilizceye dönüş
//  4. cihazda uygulamanın başka bir kaydı varken (dil kaydı yok) açılış -> Türkçe
//  5. #k= (kişisel bağlantı) ile temiz açılış -> Türkçe
// Ek: üst çubuk taşmıyor (öğeler çubuğun içinde, sayfa yatay kaymıyor), Hakkında'nın başında İngilizce içerik notu,
// arama "tutorial" / "help" / "rehber" ile Rehber hızlı görünümünü bulur. Çıktı: { ok, problems, info, errors }; problems
// boş olmalı. Ekran görüntüleri: lang-<genişlik>-*.png (bu klasörde).
process.env.UI_LANG = 'auto';
const { connect } = await import('./cdp.mjs');
const { fileURLToPath } = await import('node:url');
const here = f => fileURLToPath(new URL('./' + f, import.meta.url));
const ORIGIN = process.argv[2] || 'http://localhost:5180/';
const W = +process.argv[3] || 1400, H = +process.argv[4] || 900;
const ORG = new URL(ORIGIN).origin;
const c = await connect();
const problems = [], info = {};
const bad = (where, what) => problems.push({ where, ...what });
await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: W < 700 });
if (W < 700) await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

const READY = `(() => { const A = window.__anatomi; const l = document.getElementById('loading'); return !!A && !!A.model.loaded.bone && !!l && l.hidden && !!A.tutorial; })()`;
async function waitReady() {
  for (let i = 0; i < 120; i++) { await c.sleep(1000); if (await c.evalJs(READY).catch(() => false)) { await c.sleep(1200); return true; } }
  return false;
}
// temiz profil (yerel ve oturum depolaması silinir); pre: yeni belgeden önce çalışacak betik (bir kez)
async function fresh(url, pre) {
  await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(400);
  await c.send('Storage.clearDataForOrigin', { origin: ORG, storageTypes: 'local_storage,session_storage' });
  let id = null;
  if (pre) id = (await c.send('Page.addScriptToEvaluateOnNewDocument', { source: pre })).identifier;
  await c.send('Page.navigate', { url });
  const ok = await waitReady();
  if (id) await c.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: id });
  return ok;
}
const ev = (js, fallback = null) => c.evalJs(js).catch(e => { info.evalErrors = (info.evalErrors || 0) + 1; info.lastEvalError = String(e).slice(0, 300); return fallback; });
// rehber kendiliğinden açıldıysa kapat (D ajanının tutorial.js'i; bu sınamanın konusu değil)
const stopTour = () => ev(`(() => { const t = window.__anatomi.tutorial; const was = !!t?.active?.(); t?.stop?.(); return was; })()`);
const langState = () => ev(`({ html: document.documentElement.lang, key: localStorage.getItem('anatomi3d.uiLang.v1'), btn: document.getElementById('lang-btn')?.textContent, mode0: document.querySelector('#modes button')?.textContent, layersH: document.querySelector('#left section h2')?.textContent, ph: document.getElementById('search')?.placeholder })`);

// sayfada çalışan tarayıcı: kapsamdaki görünür metinler ve öznitelikler
const SCAN = `((sels) => {
  const TR = /[ğĞışŞİçÇ]/, OU = /[öüÖÜ]/, DE = /[äÄßwWxXqQ]|ch|ck|tz|ei|ie|eu|ph|th/i;
  const ALLOW = new Set(['für', 'über', 'grün', 'früh', 'müde', 'hören', 'öffnen', 'zurück', 'führt', 'führen', 'würde', 'häufig', 'glück', 'düsseldorf', 'münster', 'göttingen', 'köln', 'lübeck', 'würzburg', 'tübingen', 'zürich', 'mühle', 'gefäß']);
  const isTr = w => TR.test(w) || (OU.test(w) && !DE.test(w) && !ALLOW.has(w.toLowerCase()));
  // <html lang> sayılmaz (Türkçe arayüzde her şey lang="tr" altındadır; öz sınama onu tarar)
  const skip = el => { const c = el.closest('[data-content],[lang="tr"],[lang="de"],[lang="la"],.tut-root'); return !!c && c !== document.documentElement; };
  const vis = el => { if (!el.checkVisibility || !el.checkVisibility({ visibilityProperty: true, opacityProperty: false })) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const path = el => { const p = []; for (let e = el; e && e !== document.body && p.length < 4; e = e.parentElement) { if (e.id) { p.unshift('#' + e.id); break; } const cl = [...e.classList].slice(0, 2).join('.'); p.unshift(e.tagName.toLowerCase() + (cl ? '.' + cl : '')); } return p.join(' > '); };
  const words = s => String(s || '').split(/[^\\p{L}]+/u).filter(Boolean);
  const out = [], seen = new Set(); let n = 0;
  const add = (el, kind, text) => { n++; const bw = words(text).filter(isTr); if (!bw.length) return; const k = path(el) + '|' + kind + '|' + text; if (seen.has(k)) return; seen.add(k); out.push({ sel: path(el), kind, text: String(text).trim().slice(0, 140), words: bw.slice(0, 4) }); };
  const NAMES = '.label, .res, .crumb:not(.pcase), .member, .row.topic, .name';
  for (const sel of sels) for (const root of document.querySelectorAll(sel)) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      const el = t.parentElement; if (!el || !t.nodeValue.trim() || el.closest('script,style')) continue;
      if (skip(el) || !vis(el)) continue;
      add(el, 'text', t.nodeValue);
    }
    for (const el of [root, ...root.querySelectorAll('[title],[aria-label],[ placeholder]')]) {
      if (skip(el) || !vis(el)) continue;
      for (const a of ['title', 'aria-label', 'placeholder']) { const v = el.getAttribute(a); if (!v) continue; if (a === 'title' && el.matches(NAMES)) continue; add(el, a, v); }
    }
  }
  return { out, n };
})`;
const scan = async (where, sels) => { const r = await ev(`${SCAN}(${JSON.stringify(sels)})`, null); for (const p of r?.out || []) bad(where, p); info.scanned = (info.scanned || 0) + (r?.n || 0); info.scans = (info.scans || 0) + 1; return r?.out?.length || 0; };
// üst çubuk: öğeler çubuğun içinde mi, sayfa yatay kayıyor mu
const topbarFit = async where => {
  const r = await ev(`(() => { const tb = document.getElementById('topbar').getBoundingClientRect();
    const out = [...document.querySelectorAll('#topbar > *')].filter(e => getComputedStyle(e).display !== 'none' && !e.hidden && e.id !== 'results').map(e => [e.id || e.className, e.getBoundingClientRect()])
      .filter(([, r]) => r.width && (r.right > tb.right + 1 || r.left < tb.left - 1 || r.bottom > tb.bottom + 1)).map(([n, r]) => n + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' / ' + Math.round(tb.left) + '-' + Math.round(tb.right));
    const modes = document.getElementById('modes'); const clipped = modes && modes.scrollWidth > modes.clientWidth + 1 && getComputedStyle(modes).overflowX !== 'auto';
    return { out, page: document.documentElement.scrollWidth - innerWidth, clipped, h: Math.round(tb.height) }; })()`, {});
  if (r?.out?.length) bad(where, { kind: 'layout', text: 'üst çubuktan taşan öğe: ' + r.out.join('; ') });
  if (r?.page > 1) bad(where, { kind: 'layout', text: 'sayfa yatay kayıyor: ' + r.page + ' px' });
  if (r?.clipped) bad(where, { kind: 'layout', text: 'mod düğmeleri kırpılıyor' });
  info[where + 'TopbarH'] = r?.h;
};
const shot = name => c.shot(here(`lang-${W}-${name}.png`)).catch(() => {});
const setSearch = q => ev(`(() => { const s = document.getElementById('search'); s.focus(); s.value = ${JSON.stringify(q)}; s.dispatchEvent(new Event('input')); return document.getElementById('results').hidden ? null : [...document.querySelectorAll('#results .res')].map(b => b.querySelector('.t')?.textContent); })()`);
const narrow = W <= 760;
const openPanel = () => ev(`(() => { if (getComputedStyle(document.getElementById('left')).display === 'none') document.getElementById('panel-btn').click(); return getComputedStyle(document.getElementById('left')).display; })()`);
const closeAll = () => ev(`(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.getElementById('results').hidden = true; document.getElementById('search').blur(); document.body.classList.remove('panel-open'); window.__anatomi.actions.clearSelection(); window.__anatomi.actions.exitIsolate(); return 1; })()`);

// ---------- 1. temiz profil: İngilizce ----------
info.ready1 = await fresh(ORIGIN);
info.tourAuto = await stopTour();
let L = await langState();
info.first = L;
if (L?.html !== 'en' || L?.key !== 'en') bad('first-open', { kind: 'lang', text: `temiz profil İngilizce açılmadı: html=${L?.html} kayıt=${L?.key}` });
if (L?.btn !== 'TR') bad('first-open', { kind: 'lang', text: 'dil düğmesinin yazısı TR değil: ' + L?.btn });

// ---------- 2. İngilizce arayüzde Türkçe metin ----------
await topbarFit('en');
await shot('en-start');
// ana ekran (dar ekranda sol panel çekmecedir: aç)
if (narrow) await openPanel();
await c.sleep(300);
// yapı ağacı: iskelet dalı ve ilk alt grubu açık
await ev(`(() => { const n = document.querySelector('#tree .node.sys[data-sys="bone"]'); n?.querySelector(':scope > .row .tw')?.click(); n?.querySelector('.kids .node > .row .tw')?.click(); return 1; })()`);
await scan('main', ['#topbar', '#left', '#right', '#hints']);
await shot('en-panel');
info.toolsText = await ev(`[...document.querySelectorAll('#tools .study-grid button')].map(b => b.textContent).join(' | ')`);
await closeAll();
// arama: yapılar ve hızlı görünümler (İngilizce ve Türkçe sorgular); Rehber hızlı görünümü
for (const q of ['femur', 'heart', 'histology', 'kalp', 'biceps', 'cranial', 'liver']) {
  const r = await setSearch(q); await c.sleep(150);
  if (!r?.length) bad('search', { kind: 'search', text: `"${q}" sonuç vermedi` });
  await scan('search:' + q, ['#results']);
  if (q === 'histology') await shot('en-search');
}
info.tutorialHits = {};
for (const q of ['tutorial', 'help', 'tour', 'rehber']) {
  const r = await setSearch(q); await c.sleep(100);
  info.tutorialHits[q] = r?.[0];
  if (r?.[0] !== 'Tutorial') bad('search', { kind: 'search', text: `"${q}" ilk sonuç Tutorial değil: ${r?.[0]}` });
}
await ev(`(() => { const s = document.getElementById('search'); s.value = ''; s.dispatchEvent(new Event('input')); s.blur(); return 1; })()`);
// bilgi kartı: kemik (sağ femur), kas (biceps: kas kartı ve kas katmanı), grup, çoklu seçim, izole görünüm
const pick = (re, sys) => ev(`(() => { const A = window.__anatomi; const r = A.model.list.find(x => x.s === '${sys}' && ${re}.test(x.n) && (!x.sd || x.sd === 'r')); if (!r) return null; A.actions.selectItem(r.id); return r.n; })()`);
const waitSys = async sys => { for (let i = 0; i < 60; i++) { if (await ev(`!!window.__anatomi.model.loaded.${sys}`)) return true; await c.sleep(1000); } return false; };
info.cardBone = await pick('/^Femur$/', 'bone'); await c.sleep(500);
await scan('card:bone', ['#right', '#isolate-bar']);
info.cardHead = await ev(`document.querySelector('#info h1')?.textContent + ' | ' + (document.querySelector('#info .name-de')?.textContent || '')`);
await shot('en-card');
await ev(`(() => { window.__anatomi.actions.toggleIsolate(); return 1; })()`); await c.sleep(500);
await scan('card:isolate', ['#right', '#isolate-bar']);
await closeAll();
await ev(`(() => { window.__anatomi.actions.setMode('muscle'); return 1; })()`);
info.muscleLoaded = await waitSys('muscle'); await c.sleep(800);
await scan('card:empty-muscle', ['#right', '#left']);
info.cardMuscle = await pick('/^Long head of biceps brachii$/', 'muscle'); await c.sleep(1500);
await scan('card:muscle', ['#right']);
await shot('en-muscle');
// kas grubu (Biceps brachii: kas kartı)
info.cardMuscleGroup = await ev(`(() => { const A = window.__anatomi; const g = A.model.groups.findIndex(g => g.s === 'muscle' && g.n === 'Biceps brachii muscle'); if (g >= 0) A.actions.selectGroup(g); return g; })()`); await c.sleep(800);
await scan('card:muscle-group', ['#right']);
await ev(`(() => { const A = window.__anatomi; const g = A.model.groups.findIndex(g => g.s === 'bone' && g.items.length > 2); if (g >= 0) A.actions.selectGroup(g); return g; })()`); await c.sleep(500);
await scan('card:group', ['#right']);
await ev(`(() => { const A = window.__anatomi; const ids = A.model.list.filter(r => r.s === 'bone' && /^Femur$|^Tibia$/.test(r.n) && r.sd === 'r').map(r => r.id); A.actions.selectItem(ids[0]); A.actions.selectItem(ids[1], { additive: true }); return ids.length; })()`); await c.sleep(500);
await scan('card:multi', ['#right']);
await closeAll();
// Hakkında
await ev(`(() => { document.getElementById('about-btn').click(); return 1; })()`); await c.sleep(800);
await scan('about', ['#about']);
const about = await ev(`({ note: !document.getElementById('about-en-note').hidden && document.getElementById('about-en-note').textContent.slice(0, 40), langRow: [...document.querySelectorAll('#about [data-uilang]')].map(b => b.textContent + (b.classList.contains('active') ? '*' : '')).join(' | '), tour: document.getElementById('about-tour')?.textContent })`);
info.about = about;
if (!about?.note) bad('about', { kind: 'lang', text: 'İngilizce içerik notu Hakkında başında görünmüyor' });
if (about?.langRow !== 'English* | Türkçe') bad('about', { kind: 'lang', text: 'dil satırı: ' + about?.langRow });
if (about?.tour !== 'Take the tour') bad('about', { kind: 'lang', text: 'rehber bağlantısı: ' + about?.tour });
await shot('en-about');
await closeAll();
// Kullanıcılar: liste, Yeni kullanıcı, İçe aktar
await ev(`(() => { if (getComputedStyle(document.getElementById('left')).display === 'none') document.getElementById('panel-btn').click(); document.getElementById('user-btn').click(); return 1; })()`); await c.sleep(600);
await scan('users:main', ['#users']);
await shot('en-users');
for (const v of ['create', 'import']) {
  await ev(`(() => { document.querySelector('#users [data-a="${v}"]')?.click(); return 1; })()`); await c.sleep(400);
  await scan('users:' + v, ['#users']);
  await ev(`(() => { document.querySelector('#users [data-a="main"]')?.click(); return 1; })()`); await c.sleep(300);
}
// şifreler aynı değil hatası (Yeni kullanıcı; kayıt oluşmaz)
await ev(`(() => { document.querySelector('#users [data-a="create"]')?.click(); const f = document.querySelector('#users form[data-f="create"]'); f.elements.name.value = 'Test'; f.elements.pw.value = 'abcd1'; f.elements.pw2.value = 'abcd2'; f.requestSubmit(); return 1; })()`); await c.sleep(400);
info.usersErr = await ev(`document.querySelector('#users .us-msg')?.textContent`);
await scan('users:error', ['#users']);
await closeAll();
// Rehber düğmesi (Hakkında) rehberi başlatır; sonra kapatılır
await ev(`(() => { document.getElementById('about-btn').click(); document.getElementById('about-tour').click(); return 1; })()`); await c.sleep(800);
info.aboutTourStarts = await ev(`({ about: document.getElementById('about').open, active: !!window.__anatomi.tutorial?.active?.() })`);
if (info.aboutTourStarts?.about) bad('about', { kind: 'tour', text: 'Take the tour Hakkında penceresini kapatmadı' });
if (!info.aboutTourStarts?.active) bad('about', { kind: 'tour', text: 'Take the tour rehberi başlatmadı (tutorial.active() false)' });
await stopTour();
// arama hızlı görünümü de rehberi başlatır
await setSearch('tutorial'); await c.sleep(150);
await ev(`(() => { const b = document.querySelector('#results .res'); b?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); return 1; })()`); await c.sleep(800);
info.searchTourStarts = await ev(`!!window.__anatomi.tutorial?.active?.()`);
if (!info.searchTourStarts) bad('search', { kind: 'tour', text: 'Tutorial hızlı görünümü rehberi başlatmadı' });
await stopTour();
await closeAll();

// ---------- 3. dil düğmesi -> Türkçe; Hakkında'daki satırdan İngilizceye dönüş ----------
await ev(`(() => { document.getElementById('lang-btn').click(); return 1; })()`);
await waitReady(); await stopTour();
L = await langState(); info.afterBtn = L;
if (L?.html !== 'tr' || L?.key !== 'tr' || L?.btn !== 'EN' || L?.mode0 !== 'Kemik' || L?.layersH !== 'Katmanlar' || !/Yapı ara/.test(L?.ph || '')) bad('switch-tr', { kind: 'lang', text: 'dil düğmesinden sonra Türkçe değil: ' + JSON.stringify(L) });
await topbarFit('tr');
await shot('tr-start');
// denetleyicinin kendisi: Türkçe arayüzde aynı tarama Türkçe metin bulmalı (bulmazsa tarama bozuk demektir)
info.trSelfTest = (await ev(`${SCAN}(["#topbar", "#left", "#right"])`, null))?.out?.length;
if (!(info.trSelfTest > 10)) bad('self-test', { kind: 'scan', text: 'Türkçe arayüzde tarama Türkçe metin bulmadı: ' + info.trSelfTest });
await ev(`(() => { document.getElementById('about-btn').click(); document.querySelector('#about [data-uilang="en"]').click(); return 1; })()`);
await waitReady(); await stopTour();
L = await langState(); info.afterRow = L;
if (L?.html !== 'en' || L?.key !== 'en' || L?.mode0 !== 'Bone') bad('switch-en', { kind: 'lang', text: 'Hakkında dil satırından sonra İngilizce değil: ' + JSON.stringify(L) });

// ---------- 4. uygulamanın başka bir kaydı varken (dil kaydı yok) -> Türkçe ----------
info.ready4 = await fresh(ORIGIN, `try { if (!localStorage.getItem('anatomi3d.uiLang.v1')) localStorage.setItem('anatomi3d.sex', 'm'); } catch (e) {}`);
await stopTour();
L = await langState(); info.oldDevice = L;
if (L?.html !== 'tr' || L?.key !== 'tr') bad('old-device', { kind: 'lang', text: 'eski kaydı olan cihaz Türkçe açılmadı: ' + JSON.stringify(L) });

// ---------- 5. #k= ile temiz açılış -> Türkçe ----------
info.ready5 = await fresh(ORIGIN + '#k=langcheck');
L = await langState(); info.giftLink = L;
if (L?.html !== 'tr' || L?.key !== 'tr') bad('personal-link', { kind: 'lang', text: '#k= ile açılış Türkçe değil: ' + JSON.stringify(L) });
await stopTour();

// temizlik: bu kökenin depolaması (sonraki sınamalar kendi dilini yazar)
await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(300);
await c.send('Storage.clearDataForOrigin', { origin: ORG, storageTypes: 'local_storage,session_storage' });
await c.send('Emulation.clearDeviceMetricsOverride', {});
if (W < 700) await c.send('Emulation.setTouchEmulationEnabled', { enabled: false });
const errors = c.errors().filter(e => !/setPointerCapture|favicon|ERR_ABORTED|net::ERR_FAILED/.test(e)).slice(0, 12);
console.log(JSON.stringify({ size: `${W}x${H}`, ok: !problems.length, problems, info, errors }, null, 1));
c.close();
