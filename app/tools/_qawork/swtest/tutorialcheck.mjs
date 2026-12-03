// İlk açılış rehberinin sınaması (src/tutorial.js; görev data/work/i18n/ARCH-EN-UI.md, D bölümü). Başsız Edge (README.md).
// Kullanım: CDP_PORT=<port> node tutorialcheck.mjs [adres] [genişlik yükseklik]   (ör. 1400 900 ve 375 812)
// Betik UI_LANG=auto ile çalışır (kendisi ayarlar): her senaryo sitenin depolamasını siler (Storage.clearDataForOrigin),
// yani temiz profil gibi açılır. Denetimler:
//  1. Temiz açılış: rehber kendiliğinden açılır, arayüz İngilizce, kayıt 'shown'; role="dialog", aria-live, odak baloncukta.
//  2. Her adım (gerçek fare tıklaması / telefonda dokunma ile Next): sayaç, başlık ve düğmeler İngilizce ve doğru; baloncuk
//     ekranın içinde ve kaymıyor; beklenen öğe vurgulu (halka öğenin üstünde) ve görünür (öğenin ortası başka bir şeyle
//     örtülmüyor), baloncuk vurguyu örtmüyor; sayfada yatay taşma yok; "Click a structure" adımında femur seçili ve
//     ikinci halka femurun üstünde; her adımın ekran görüntüsü (tut-<genişlik>-<dil>-<n>.png, bu klasörde).
//  3. Pencere boyutu değişince yeniden yerleşme; Back (gerçek tıklama), → / ← tuşları, Esc (kapanır, kayıt 'skipped'),
//     Skip düğmesi; Done: kayıt 'done', rehberin seçtiği femur bırakılır, telefonda çekmece kapanır; yeniden yüklemede
//     açılmaz.
//  4. Araçlar'daki Tutorial düğmesi (telefonda ≡ ile çekmece açılır) rehberi baştan açar.
//  5. İlk adımdaki "Türkçe": sayfa Türkçe yeniden yüklenir, rehber sürer; bütün adımlar Türkçe (başlıklar ve düğmeler).
//  6. Eski kaydı olan cihaz (anatomi3d.sex): kendiliğinden açılmaz (ve uilang kuralıyla Türkçe). Derin bağlantı (#s=…,
//     #m=heart:flow): açılmaz; bir kez "New here? Take the 1-minute tour" bildirimi (kayıt 'offered'), tıklanınca başlar
//     (açık mod kapanır). Kişisel bağlantı (#k=…): ne rehber ne bildirim.
//  7. Rehber açıkken bir çalışma modu (#m=heart:flow) ya da pencere (Hakkında) açılırsa rehber kapanır. Kullanıcının kendi
//     seçimi varken rehber femuru seçmez ve kapanınca seçime dokunmaz.
//  8. Varsa (A ajanının dosyaları): Hakkında'daki "Take the tour" bağlantısı ve aramada "tutorial" hızlı görünümü rehberi açar.
// Konsol hataları da toplanır. `problems` boş olmalı. Vite sayfayı sınama ortasında yenilerse betik baştan başlar (en çok 4).
process.env.UI_LANG = 'auto';
import { connect } from './cdp.mjs';
import { fileURLToPath } from 'node:url';
const here = f => fileURLToPath(new URL('./' + f, import.meta.url));
const ORIGIN = process.argv[2] || 'http://localhost:5173/';
const W = +(process.argv[3] || 1400), H = +(process.argv[4] || 900);
const mobile = W < 700;
const origin = new URL(ORIGIN).origin;

// adım kimliği -> vurgulanması beklenen öğe (zorunlu değilse opt)
const TARGETS = {
  welcome: { sel: '#lang-btn', opt: true }, move: { sel: '#views', opt: true }, systems: { sel: '#modes' }, layers: { sel: '#layers' },
  card: { sel: '#right' }, search: { sel: '#search-wrap' }, study: { sel: '.study-block' }, test: { sel: ['#exam-btn', '#testat-btn'] }, done: { sel: '#tutorial-btn' },
};
const TITLES = {
  en: ['Welcome to Anatomi 3D', 'Move the model', 'Pick a system', 'Layers', ['Click a structure', 'Tap a structure'], 'Search', 'Study modes', 'Test yourself', "You're all set"],
  tr: ["Anatomi 3D'ye hoş geldin", 'Modeli hareket ettir', 'Bir sistem seç', 'Katmanlar', ['Bir yapıya tıkla', 'Bir yapıya dokun'], 'Ara', 'Çalışma modları', 'Kendini sına', 'Hazırsın'],
};
const BTN = { en: { back: 'Back', next: 'Next', done: 'Done', skip: 'Skip' }, tr: { back: 'Geri', next: 'İleri', done: 'Bitti', skip: 'Atla' } };
const TR_CHARS = /[ğĞışŞİçÇöÖüÜ]/;

const c = await connect();
const problems = [], info = [];
const P = (where, msg) => problems.push(`${W}x${H} ${where}: ${msg}`);
const sleep = c.sleep;
await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile });
await c.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });

class Reload extends Error {}
const guard = async () => { if (!(await c.evalJs('window.__tutMark === 1').catch(() => false))) throw new Reload('page reloaded'); };
const mark = () => c.evalJs('(window.__tutMark = 1)');
async function waitFor(expr, ms = 15000, step = 200) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await c.evalJs(expr).catch(() => false)) return true; await sleep(step); }
  return false;
}
// sayfayı aç: clean = sitenin depolamasını sil; preset = açılıştan önce yazılacak kayıtlar
async function open(hash = '', { clean = true, preset = null } = {}) {
  await c.send('Page.navigate', { url: 'about:blank' }); await sleep(300);
  if (clean) await c.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
  let sid = null;
  if (preset) sid = (await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { if (location.origin === ${JSON.stringify(origin)}) { ${Object.entries(preset).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join(' ')} } } catch (e) {}` })).identifier;
  await c.send('Page.navigate', { url: ORIGIN + hash });
  const ok = await waitFor('!!(window.__anatomi && window.__anatomi.model.loaded.bone && window.__anatomi.tutorial)', 90000, 500);
  if (sid) await c.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: sid });
  if (!ok) throw new Error('app did not load: ' + hash);
  await mark();
}
const T = expr => c.evalJs(`(() => { const T = window.__anatomi.tutorial; return ${expr}; })()`);
const store = () => c.evalJs(`({ tut: localStorage.getItem('anatomi3d.tutorial.v1'), ui: localStorage.getItem('anatomi3d.uiLang.v1') })`);

async function clickAt(x, y) {
  if (mobile) {
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
}
async function click(sel) {
  const p = await c.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); if (b.width < 1) return null; return [b.left + b.width / 2, b.top + b.height / 2]; })()`);
  if (!p) return false;
  await clickAt(p[0], p[1]); await sleep(150);
  return true;
}
async function key(k, code, vk) {
  await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
  await sleep(250);
}

const INFO = `(() => {
  const A = window.__anatomi, T = A.tutorial, b = document.querySelector('.tut-bubble');
  if (!b || !T.active()) return { active: T.active(), idx: T.index() };
  const R = q => ({ l: q.left, t: q.top, r: q.right, b: q.bottom });
  const vis = e => { if (!e) return null; const q = e.getBoundingClientRect(); return q.width < 2 || q.height < 2 || getComputedStyle(e).display === 'none' ? null : R(q); };
  const tg = ${JSON.stringify(TARGETS)}[b.dataset.step];
  const sels = tg ? [].concat(tg.sel) : [], els = sels.map(q => document.querySelector(q)), vs = els.map(vis).filter(Boolean);
  const te = els[0], tv = vs.length ? { l: Math.min(...vs.map(v => v.l)), t: Math.min(...vs.map(v => v.t)), r: Math.max(...vs.map(v => v.r)), b: Math.max(...vs.map(v => v.b)) } : null;
  let hit = null;
  const tc = vis(te); if (tc) { const x = (Math.max(tc.l, 0) + Math.min(tc.r, innerWidth)) / 2, y = (Math.max(tc.t, 0) + Math.min(tc.b, innerHeight)) / 2; const h = document.elementFromPoint(x, y); hit = h ? (te === h || te.contains(h) ? 'ok' : (h.closest('.tut-bubble') ? 'bubble' : (h.id || h.className || h.tagName).toString().slice(0, 40))) : 'none'; }
  const btn = s => { const e = b.querySelector(s); return e && !e.hidden && getComputedStyle(e).display !== 'none' ? e.textContent.trim() : null; };
  const p = A.state.primary;
  return { active: true, idx: T.index(), step: b.dataset.step, bub: R(b.getBoundingClientRect()), scroll: b.scrollHeight - b.clientHeight,
    title: b.querySelector('#tut-title')?.textContent || '', body: b.querySelector('#tut-body')?.innerText || '', count: b.querySelector('.tut-count')?.textContent || '',
    rings: [...document.querySelectorAll('.tut-ring')].map(e => R(e.getBoundingClientRect())), tv, hit, opt: !!tg?.opt,
    back: btn('.tut-back'), next: btn('.tut-next'), skip: btn('.tut-skip'), focusIn: !!document.activeElement?.closest?.('.tut-bubble'),
    role: b.getAttribute('role'), live: !!b.querySelector('[aria-live]'), W: innerWidth, H: innerHeight, over: document.documentElement.scrollWidth - innerWidth,
    primT: p?.type || null, primN: p?.id ? A.model.items.get(p.id)?.n : null, coarse: matchMedia('(pointer: coarse)').matches, lang: document.documentElement.lang };
})()`;
const area = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

// bir adımın denetimi (lang: 'en' | 'tr')
async function checkStep(i, lang, shotName) {
  await guard();
  const s = await c.evalJs(INFO);
  const where = `${lang} step ${i + 1}${s.step ? ' (' + s.step + ')' : ''}`;
  if (!s.active || s.idx !== i) { P(where, `expected active at index ${i}, got ${JSON.stringify({ active: s.active, idx: s.idx })}`); return s; }
  const n = TITLES[lang].length;
  const want = TITLES[lang][i];
  if (Array.isArray(want) ? !want.includes(s.title) : s.title !== want) P(where, `title "${s.title}" (expected ${JSON.stringify(want)})`);
  if (s.count !== `${i + 1} / ${n}`) P(where, `counter "${s.count}"`);
  const B = BTN[lang];
  if (i === 0 ? s.back !== null : s.back !== B.back) P(where, `Back button "${s.back}"`);
  if (s.next !== (i === n - 1 ? B.done : B.next)) P(where, `Next button "${s.next}"`);
  if (i === n - 1 ? s.skip !== null : s.skip !== B.skip) P(where, `Skip button "${s.skip}"`);
  if (lang === 'en' && TR_CHARS.test(s.title + ' ' + s.body)) P(where, `Turkish letters in English text: ${(s.title + ' ' + s.body).slice(0, 120)}`);
  if (lang === 'tr' && /\b(the|and|your|you)\b/i.test(s.body)) P(where, `English words in Turkish text: ${s.body.slice(0, 120)}`);
  if (s.role !== 'dialog' || !s.live) P(where, 'role="dialog" or aria-live missing');
  if (!s.focusIn) P(where, 'focus is not in the bubble');
  const bb = s.bub;
  if (bb.l < -1 || bb.t < -1 || bb.r > s.W + 1 || bb.b > s.H + 1) P(where, `bubble outside the screen ${JSON.stringify(bb)}`);
  if (s.scroll > 1) P(where, `bubble content scrolls (${s.scroll}px)`);
  if (s.over > 1) P(where, `page overflows horizontally by ${s.over}px`);
  if (s.tv || !s.opt) {
    if (!s.tv) P(where, 'target not visible');
    else if (!s.rings.length) P(where, 'target visible but not highlighted');
    else {
      const r0 = s.rings[0], cover = area(r0, s.tv) / Math.max(1, (r0.r - r0.l) * (r0.b - r0.t));
      if (cover < 0.4) P(where, `highlight is not on the target (overlap ${cover.toFixed(2)})`);
      if (s.hit !== 'ok') P(where, `target centre is covered by ${s.hit}`);
      for (const r of s.rings) { const f = area(r, bb) / Math.max(1, (r.r - r.l) * (r.b - r.t)); if (f > 0.15) P(where, `bubble covers ${Math.round(f * 100)}% of a highlight`); }
    }
  }
  if (s.step === 'card') {
    if (s.primT !== 'item' || s.primN !== 'Femur') P(where, `femur not selected (${s.primT} ${s.primN})`);
    if (s.rings.length < 2) P(where, 'femur not highlighted');
  }
  if (shotName) await c.shot(here(shotName));
  return s;
}
// rehberi baştan sona gerçek tıklamalarla dolaş (ekran görüntüleriyle); Back ve tuşlar arada denenir
async function walk(lang) {
  for (let i = 0; i < 9; i++) {
    await sleep(i === 0 ? 300 : 700);
    const s = await checkStep(i, lang, `tut-${W}-${lang}-${i + 1}.png`);
    if (!s.active) return false;
    if (lang === 'en' && i === 2) {   // pencere boyutu değişince yeniden yerleşir
      await c.send('Emulation.setDeviceMetricsOverride', { width: W - 60, height: H - 120, deviceScaleFactor: 1, mobile });
      await sleep(900);
      const r = await c.evalJs(`(() => { const b = document.querySelector('.tut-bubble').getBoundingClientRect(), g = document.querySelector('.tut-ring')?.getBoundingClientRect(), m = document.querySelector('#modes').getBoundingClientRect();
        return { W: innerWidth, inside: b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, ring: !!g && Math.abs(g.left - m.left) < 12 && Math.abs(g.right - m.right) < 12 }; })()`);
      if (r.W !== W - 60 || !r.inside || !r.ring) P('resize', JSON.stringify(r));
      await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile });
      await sleep(900);
      await checkStep(2, lang, null);
    }
    if (lang === 'en' && i === 3) {   // Back (gerçek tıklama), sonra → ile geri gel; ← / → tuşları
      await click('.tut-back'); await sleep(500);
      if ((await T('T.index()')) !== 2) P('en Back', 'Back did not go to step 3');
      await key('ArrowRight', 'ArrowRight', 39); await sleep(400);
      if ((await T('T.index()')) !== 3) P('en ArrowRight', '→ did not go to step 4');
      await key('ArrowLeft', 'ArrowLeft', 37); await sleep(300);
      if ((await T('T.index()')) !== 2) P('en ArrowLeft', '← did not go back');
      await key('ArrowRight', 'ArrowRight', 39); await sleep(500);
      await checkStep(3, lang, null);
    }
    if (!(await click('.tut-next'))) { P(`${lang} step ${i + 1}`, 'Next button not clickable'); return false; }
  }
  await sleep(700);
  return true;
}

async function run() {
  // 1-3: temiz açılış, İngilizce dolaşma, Done
  await open('');
  if (!(await waitFor('window.__anatomi.tutorial.active()', 6000))) P('first open', 'tutorial did not start by itself');
  let st = await store();
  if (st.ui !== 'en') P('first open', `interface language ${st.ui} (expected en)`);
  if (st.tut !== 'shown') P('first open', `tutorial key ${st.tut} (expected shown)`);
  if (await walk('en')) {
    const r = await c.evalJs(`({ active: __anatomi.tutorial.active(), sel: __anatomi.state.selected.size, panel: document.body.classList.contains('panel-open'), root: !!document.querySelector('.tut-root') })`);
    st = await store();
    if (r.active || r.root) P('Done', 'tutorial still open after Done');
    if (st.tut !== 'done') P('Done', `key ${st.tut} (expected done)`);
    if (r.sel) P('Done', 'femur selection left behind');
    if (r.panel) P('Done', 'drawer left open');
  }
  // yeniden yükleme: açılmaz
  await open('', { clean: false });
  await sleep(2500);
  if (await T('T.active()')) P('reload after Done', 'tutorial started again');
  // Esc ve Skip
  await T('T.start(3)'); await sleep(600);
  await key('Escape', 'Escape', 27);
  if (await T('T.active()')) P('Esc', 'tutorial still open after Esc');
  if ((await store()).tut !== 'skipped') P('Esc', 'key is not skipped');
  await T('T.start(1)'); await sleep(600);
  await click('.tut-skip'); await sleep(300);
  if (await T('T.active()')) P('Skip', 'tutorial still open after Skip');
  // 4: Araçlar › Tutorial
  if (mobile) { await click('#panel-btn'); await sleep(400); }
  await c.evalJs(`document.getElementById('tutorial-btn')?.scrollIntoView({ block: 'center' })`); await sleep(300);
  if (!(await click('#tutorial-btn'))) P('Tools button', '#tutorial-btn not found');
  await sleep(600);
  if (!(await T('T.active() && T.index() === 0'))) P('Tools button', 'tutorial did not start at step 1');
  const tb = await c.evalJs(`(() => { const b = document.getElementById('tutorial-btn'), ex = document.getElementById('exam-btn'); return { text: b?.textContent, before: !!(b && ex && (b.compareDocumentPosition(ex) & Node.DOCUMENT_POSITION_FOLLOWING)), inTools: !!b?.closest('#tools') }; })()`);
  if (tb.text !== 'Tutorial' || !tb.before || !tb.inTools) P('Tools button', JSON.stringify(tb));
  if (mobile && (await c.evalJs(`document.body.classList.contains('panel-open')`))) P('Tools button', 'drawer still open over step 1');
  // 7: pencere ve mod açılınca kapanır
  await T('T.start(2)'); await sleep(500);
  await click('#about-btn'); await sleep(700);
  if (await T('T.active()')) P('dialog', 'tutorial still open while About is open');
  // Hakkında'daki "Take the tour" (A): varsa rehberi açar ve pencereyi kapatır
  const tour = await c.evalJs(`(() => { const d = document.getElementById('about'); const e = [...d.querySelectorAll('a, button')].find(x => /take the tour|tour|rehber/i.test(x.textContent) && !/tours?\\b.*mode/i.test(x.textContent)); if (!e) return null; e.setAttribute('data-tut-probe', '1'); return e.textContent.trim(); })()`);
  if (tour) {
    await click('#about [data-tut-probe]'); await sleep(800);
    const r = await c.evalJs(`({ a: __anatomi.tutorial.active(), open: document.getElementById('about').open })`);
    if (!r.a || r.open) P('About link', `"${tour}": ${JSON.stringify(r)}`);
    info.push(`About link "${tour}": ${r.a && !r.open ? 'opens the tour' : 'FAILED'}`);
  } else info.push('About link: not present (agent A)');
  await c.evalJs(`document.querySelectorAll('dialog[open]').forEach(d => d.close())`); await sleep(300);
  await T('T.start(2)'); await sleep(500);
  await c.evalJs(`(location.hash = '#m=heart:flow', 1)`); await sleep(1500);
  if (await T('T.active()')) P('mode', 'tutorial still open after a study mode opened');
  await c.evalJs(`(window.__anatomi.state.isolate = null, location.hash = '', 1)`); await sleep(800);
  // kullanıcının kendi seçimi
  await open('', { clean: false });
  await c.evalJs(`(() => { const A = window.__anatomi; const r = A.model.list.find(x => x.n === 'Femur' && x.sd === 'l'); A.actions.selectItem(r.id); return r.id; })()`);
  await sleep(300);
  await T('T.start(4)'); await sleep(700);
  let r = await c.evalJs(`({ n: __anatomi.model.items.get(__anatomi.state.primary?.id)?.sd, size: __anatomi.state.selected.size })`);
  if (r.n !== 'l' || r.size !== 1) P('own selection', `tutorial replaced the user's selection: ${JSON.stringify(r)}`);
  await key('Escape', 'Escape', 27);
  r = await c.evalJs(`({ n: __anatomi.model.items.get(__anatomi.state.primary?.id)?.sd, size: __anatomi.state.selected.size })`);
  if (r.n !== 'l' || r.size !== 1) P('own selection', `selection changed after closing: ${JSON.stringify(r)}`);
  // 8: aramada "tutorial" (A)
  await c.evalJs(`(__anatomi.actions.clearSelection(), 1)`);
  await click('#search'); await c.send('Input.insertText', { text: 'tutorial' }); await sleep(600);
  const q = await c.evalJs(`(() => { const e = [...document.querySelectorAll('#results .res')].find(x => /tutorial|tour|rehber/i.test(x.textContent)); if (!e) return null; e.setAttribute('data-tut-probe', '2'); return e.textContent.trim().slice(0, 60); })()`);
  if (q) {
    await click('#results [data-tut-probe="2"]'); await sleep(800);
    const ok = await T('T.active() && T.index() === 0');
    if (!ok) P('search', `quick view "${q}" did not start the tour`);
    info.push(`search "tutorial": "${q}" ${ok ? 'opens the tour' : 'FAILED'}`);
    await T('T.stop()');
  } else info.push('search "tutorial": no quick view (agent A)');
  await c.evalJs(`(() => { const s = document.getElementById('search'); s.value = ''; s.dispatchEvent(new Event('input')); s.blur(); return 1; })()`);

  // 5: Türkçe (ilk adımdaki dil düğmesi; sayfa yeniden yüklenir, rehber sürer)
  await T('T.start(0)'); await sleep(500);
  if (!(await click('.tut-lang [data-lang="tr"]'))) P('language', 'Türkçe button missing in step 1');
  await sleep(1500);
  if (!(await waitFor('!!(window.__anatomi && window.__anatomi.tutorial && window.__anatomi.tutorial.active())', 60000, 500))) P('language', 'tutorial did not resume after switching to Turkish');
  else {
    await mark();
    st = await store();
    if (st.ui !== 'tr') P('language', `interface language ${st.ui} after Türkçe`);
    await walk('tr');
  }
  // 6: eski kullanıcı, derin bağlantı, kişisel bağlantı
  await open('', { preset: { 'anatomi3d.sex': 'm' } });
  await sleep(2500);
  st = await store();
  if (await T('T.active()')) P('old device', 'tutorial started on a device with old records');
  if (st.ui !== 'tr') P('old device', `interface language ${st.ui} (uilang rule: tr)`);
  await open('#s=b65');
  await sleep(1500);
  if (await T('T.active()')) P('deep link', 'tutorial started on a deep link');
  if (!(await waitFor(`!!document.querySelector('.tut-offer')`, 9000))) { await guard(); P('deep link', 'no "New here?" offer'); }
  else {
    const t = await c.evalJs(`document.querySelector('.tut-offer-go').textContent`);
    if (t !== 'New here? Take the 1-minute tour') P('deep link', `offer text "${t}"`);
    if ((await store()).tut !== 'offered') P('deep link', 'key is not offered');
    const ob = await c.evalJs(`(() => { const b = document.querySelector('.tut-offer').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; })()`);
    if (!ob) P('deep link', 'offer outside the screen');
    await sleep(600); await c.shot(here(`tut-${W}-offer.png`));
    await click('.tut-offer-go'); await sleep(700);
    if (!(await T('T.active() && T.index() === 0'))) P('deep link', 'offer did not start the tour');
    await T('T.stop()');
  }
  await open('', { clean: false });   // aynı cihaz, derin bağlantısız: bildirim bir kez, rehber artık görülmüş
  await sleep(2500);
  if (await T('T.active()')) P('deep link', 'tutorial started after the offer');
  await open('#m=heart:flow');
  if (!(await waitFor(`!!document.querySelector('.tut-offer')`, 9000))) { await guard(); P('deep link mode', 'no offer'); }
  else {
    await click('.tut-offer-go'); await sleep(1500);
    const r2 = await c.evalJs(`({ a: __anatomi.tutorial.active(), p: __anatomi.state.primary?.type || null })`);
    if (!r2.a || r2.p === 'heart') P('deep link mode', `offer click: ${JSON.stringify(r2)}`);
    await T('T.stop()');
  }
  await open('#k=AAAA.BBBB');
  await sleep(6000);
  if (await T('T.active()')) P('personal link', 'tutorial started');
  if (await c.evalJs(`!!document.querySelector('.tut-offer')`)) P('personal link', 'offer shown');
}

for (let attempt = 1; ; attempt++) {
  problems.length = 0; info.length = 0;
  try { await run(); break; } catch (e) {
    const reloaded = e instanceof Reload || !(await c.evalJs('window.__tutMark === 1').catch(() => false));
    if (reloaded && attempt < 4) { console.error(`page reloaded (Vite), restarting (${attempt})`); await sleep(3000); continue; }
    problems.push('run aborted: ' + (e?.message || e));
    break;
  }
}
const errors = c.errors().filter(e => !/setPointerCapture|favicon|ERR_ABORTED|net::ERR_FILE_NOT_FOUND/.test(e));
console.log(JSON.stringify({ size: `${W}x${H}`, problems, info, errors: errors.slice(0, 10) }, null, 1));
await c.send('Emulation.setTouchEmulationEnabled', { enabled: false });
await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
process.exitCode = problems.length ? 1 : 0;
