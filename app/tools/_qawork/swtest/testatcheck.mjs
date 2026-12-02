// Präparat-Testat (src/testat.js, #m=testat): havuzdaki BÜTÜN sorular tek tek açılır. Her soruda: fotoğraf yüklendi mi,
// dört şık var mı, yapı sorusunda halka işaretin yerinde ve fotoğrafın içinde mi, pencerede yatay taşma var mı, doğru şıka
// gerçek fareyle tıklayınca "Richtig" ve ilerleme kaydı geliyor mu. Her 7. soruda yanlış şık (Falsch + doğru adın
// gösterilmesi), ilk 12 yapı sorusunda büyüteç (fotoğrafa tıklama: halka büyütülmüş fotoğrafta yerinde kalır).
// Ek olarak: başlangıç ekranı (organ çipleri: yalnız fotoğrafı, yani sorusu olan organlar; karaciğerin fotoğrafı henüz yok,
// liver-slides.json boş liste: çipi çıkmaz, fotoğraflar gelince kendiliğinden girer; bir çipi kapatıp açınca kayıtlı
// organ seçimi yeniden "hepsi" olur ve kapalıyken çipi gizli organı da içerir), sonuç ekranı ve "Fehler wiederholen", dil
// düğmesi, sorusu olan her organdan bir fotoğrafın "Im Atlas öffnen" bağlantısı (pencere kapanır, fotoğraf kendi modunda
// açılır), Araçlar düğmesi, Esc ve adres (#m=testat), arama hızlı görünümü. `problems` boş olmalı.
// Kullanım: node testatcheck.mjs [adres] [genişlik yükseklik]   (önce geliştirme sunucusu ve başsız Edge, README.md)
import { connect } from './cdp.mjs';
import { start, tools } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
const c = await connect();
const { ev, click } = tools(c, W);
const out = { size: W && H ? `${W}x${H}` : 'pencere', start: null, questions: { total: 0, ok: 0, wrongShown: 0, zoom: 0 }, result: null, lang: null, atlas: {}, entry: null, problems: [], errors: [] };
const bad = m => { if (out.problems.length < 60) out.problems.push(m); };
const ok = await start(c, ORIGIN + '#m=testat', 'window.__anatomi?.testat?.pool?.length > 0 && window.__anatomi.testat.view === "start"', W, H);
if (!ok) { bad('Testat açılmadı'); console.log(JSON.stringify(out, null, 1)); process.exit(1); }
const TT = 'window.__anatomi.testat';
// src/testat.js ORGANS sırası; fotoğrafı olan (veri dosyasındaki liste boş olmayan) organların çipi çıkar
const ORGS = ['heart', 'prostate', 'brain', 'kidney', 'lung', 'liver'];
out.start = await ev(`(async () => { const d = document.getElementById('testat'), T = ${TT};
  const withPhotos = []; for (const k of ${JSON.stringify(ORGS)}) { const r = await fetch('data/' + k + '-slides.json'); const j = r.ok ? await r.json() : null; if (j?.slides?.length) withPhotos.push(k); }
  return { open: d.open, hash: location.hash, chips: [...d.querySelectorAll('[data-org]')].map(b => b.dataset.org), names: [...d.querySelectorAll('[data-org]')].map(b => b.textContent.trim()), withPhotos,
    withQ: ${JSON.stringify(ORGS)}.filter(k => T.pool.some(q => q.organ === k)), sum: d.querySelector('.ex-sum')?.textContent, pool: T.pool.length }; })()`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
if (!out.start.open || out.start.hash !== '#m=testat' || !same(out.start.chips, out.start.withQ) || !same(out.start.withQ, out.start.withPhotos) || out.start.chips.length < 5) bad('başlangıç: ' + JSON.stringify(out.start));
// çipi gizli organ (fotoğrafı yok) kayıtlı seçimi bozmasın: bir çipi kapatınca liste gizli organı da içerir, yeniden
// açınca seçim "hepsi" (null) olur
out.start.toggle = await ev(`(async () => { const T = ${TT}, d = document.getElementById('testat'), w = ms => new Promise(r => setTimeout(r, ms)), s0 = T.settings.org;
  T.settings.org = null; T.render(); await w(50); const k = d.querySelector('[data-org]').dataset.org;
  d.querySelector('[data-org="' + k + '"]').click(); await w(50); const off = T.settings.org ? [...T.settings.org] : null;
  d.querySelector('[data-org="' + k + '"]').click(); await w(50); const on = T.settings.org;
  T.settings.org = s0; T.render(); return { k, off, on }; })()`);
const hidden = ORGS.filter(k => !out.start.chips.includes(k));
if (!out.start.toggle.off || out.start.toggle.off.includes(out.start.toggle.k) || hidden.some(k => !out.start.toggle.off.includes(k)) || out.start.toggle.on !== null) bad('organ seçimi: ' + JSON.stringify(out.start.toggle));

// soruyu ekrana getir ve ölç
const OPEN = i => `(async () => { const T = ${TT}; T.begin([T.pool[${i}]]); const d = document.getElementById('testat');
  const img = d.querySelector('.tt-photo img'); for (let k = 0; k < 100 && img && !(img.complete && img.naturalWidth); k++) await new Promise(r => setTimeout(r, 50));
  const ph = d.querySelector('.tt-photo').getBoundingClientRect(), ring = d.querySelector('.tt-ring')?.getBoundingClientRect(), q = T.run.qs[0].q;
  const m = q.type === 's' ? q.slide.marks[q.mark] : null, body = d.querySelector('.ex-body');
  const over = [...d.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > d.getBoundingClientRect().right + 1 && !e.closest('.tt-pan')).slice(0, 2).map(e => e.tagName + '.' + String(e.className).slice(0, 20));
  return { id: q.id, type: q.type, img: !!(img && img.naturalWidth), nat: img ? [img.naturalWidth, img.naturalHeight] : null, wh: [q.slide.w, q.slide.h], opts: d.querySelectorAll('.ex-opt').length, ok: T.run.qs[0].ok,
    ph: [ph.left, ph.top, ph.width, ph.height], ring: ring ? [ring.left + ring.width / 2, ring.top + ring.height / 2] : null, want: m ? [ph.left + m.x * ph.width, ph.top + m.y * ph.height] : null,
    vis: ph.width > 40 && ph.height > 40 && ph.left >= -1 && ph.right <= innerWidth + 1, hscroll: body.scrollWidth - body.clientWidth, over }; })()`;
const optCenter = pos => ev(`(() => { const b = document.querySelectorAll('#testat .ex-opt')[${pos}]; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
const n = await ev(`${TT}.pool.length`);
let structs = 0;
for (let i = 0; i < n; i++) {
  const s = await ev(OPEN(i));
  out.questions.total++;
  const tag = `${s.id}`;
  if (!s.img) bad(`${tag}: fotoğraf yüklenmedi`);
  else if (s.nat[0] !== s.wh[0] || s.nat[1] !== s.wh[1]) bad(`${tag}: fotoğraf boyutu ${s.nat} veri ${s.wh}`);
  if (s.opts !== 4) bad(`${tag}: ${s.opts} şık`);
  if (!s.vis) bad(`${tag}: fotoğraf görünmüyor ${JSON.stringify(s.ph)}`);
  if (s.hscroll > 1 || s.over.length) bad(`${tag}: yatay taşma ${s.hscroll} ${s.over}`);
  if (s.type === 's') {
    if (!s.ring) bad(`${tag}: halka yok`);
    else if (Math.hypot(s.ring[0] - s.want[0], s.ring[1] - s.want[1]) > 2.5) bad(`${tag}: halka yerinde değil ${s.ring} / ${s.want}`);
    if (structs < 12 && s.ring) {   // büyüteç: fotoğrafa tıkla
      const [x, y] = [s.ph[0] + s.ph[2] * 0.5, s.ph[1] + s.ph[3] * 0.5];
      await ev(`document.querySelector('#testat .tt-photo').scrollIntoView({ block: 'center' }); 1`);
      const ph2 = await ev(`(() => { const r = document.querySelector('#testat .tt-photo').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`);
      await click(ph2[0] + ph2[2] * 0.5, ph2[1] + ph2[3] * 0.5);
      await c.sleep(350);
      const z = await ev(`(() => { const d = document.getElementById('testat'), p = d.querySelector('.tt-photo'), r = p.getBoundingClientRect(), g = d.querySelector('.tt-ring').getBoundingClientRect(), q = ${TT}.run.qs[0].q, m = q.slide.marks[q.mark];
        return { zoom: p.classList.contains('zoom'), d: Math.hypot(g.left + g.width / 2 - (r.left + m.x * r.width), g.top + g.height / 2 - (r.top + m.y * r.height)) }; })()`);
      if (!z.zoom || z.d > 2.5) bad(`${tag}: büyüteç ${JSON.stringify(z)}`); else out.questions.zoom++;
      void x; void y;
    }
    structs++;
  }
  // cevap: gerçek fare tıklaması (her 7. soruda yanlış şık)
  const wrong = i % 7 === 3, pos = wrong ? (s.ok + 1) % 4 : s.ok;
  const [cx, cy] = await optCenter(pos);
  await click(cx, cy);
  await c.sleep(60);
  const r = await ev(`(() => { const d = document.getElementById('testat'), q = ${TT}.run.qs[0]; return { ans: q.ans, res: d.querySelector('.qres')?.className || '', text: d.querySelector('.qres')?.textContent || '', next: !d.querySelector('[data-a="next"]').disabled, seen: (() => { try { return Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.endsWith('progress.v1')) || '{}') || '{}')).length; } catch { return -1; } })(), hscroll: (() => { const b = d.querySelector('.ex-body'); return b.scrollWidth - b.clientWidth; })() }; })()`);
  if (r.ans !== pos) bad(`${tag}: tıklama cevap vermedi (${r.ans})`);
  else if (wrong ? !/bad/.test(r.res) || !/Richtig ist|Doğrusu/.test(r.text) : !/ok/.test(r.res)) bad(`${tag}: geri bildirim ${r.res} ${r.text.slice(0, 60)}`);
  else if (wrong) out.questions.wrongShown++; else out.questions.ok++;
  if (!r.next) bad(`${tag}: Weiter kapalı`);
  if (r.hscroll > 1) bad(`${tag}: cevaptan sonra yatay taşma`);
}
await c.sleep(600);   // progress.js yazma gecikmesi
out.questions.recorded = await ev(`(() => { const k = Object.keys(localStorage).find(k => k.endsWith('progress.v1')); const d = JSON.parse(localStorage.getItem(k) || '{}'); const ids = new Set(window.__anatomi.testat.pool.map(q => q.id)); return Object.keys(d).filter(x => ids.has(x)).length; })()`);   // havuzun soruları (profilde eski kayıtlar olabilir)
if (out.questions.recorded !== n) bad(`ilerleme kaydı ${out.questions.recorded} / ${n}`);

// sonuç ekranı: 5 soru, 2 yanlış; "Fehler wiederholen"
out.result = await ev(`(async () => { const T = ${TT}, d = document.getElementById('testat'), w = ms => new Promise(r => setTimeout(r, ms));
  T.begin(T.pool.slice(0, 5));
  for (let i = 0; i < 5; i++) { const q = T.run.qs[T.run.cur]; T.answer(i < 2 ? (q.ok + 1) % 4 : q.ok); await w(30); T.next(); await w(30); }
  const res = { view: T.view, score: d.querySelector('.ex-score b')?.textContent, items: d.querySelectorAll('.tt-ri').length, thumbs: d.querySelectorAll('.tt-ri .tt-photo img').length, rings: d.querySelectorAll('.tt-ri .tt-ring').length };
  d.querySelector('[data-a="retry"]')?.click(); await w(50);
  res.retry = T.view === 'run' ? T.run.qs.length : 0;
  T.finish(); await w(30);
  return res; })()`);
if (out.result.view !== 'result' || out.result.items !== 2 || out.result.thumbs !== 2 || out.result.retry !== 2) bad('sonuç: ' + JSON.stringify(out.result));

// dil
out.lang = await ev(`(async () => { const T = ${TT}, d = document.getElementById('testat'), w = ms => new Promise(r => setTimeout(r, ms));
  T.begin([T.pool.find(q => q.type === 's')]); d.querySelector('[data-tlang="tr"]').click(); await w(80);
  const tr = d.querySelector('.ex-q').textContent; d.querySelector('[data-tlang="de"]').click(); await w(80);
  return { tr, de: d.querySelector('.ex-q').textContent, lang: d.lang }; })()`);
if (out.lang.tr !== 'İşaretli yapı hangisi?' || out.lang.de !== 'Welche Struktur ist markiert?' || out.lang.lang !== 'de') bad('dil: ' + JSON.stringify(out.lang));

// "Im Atlas öffnen": sorusu olan her organdan ilk fotoğraf
for (const org of out.start.withQ) {
  await ev(`location.hash = '#m=testat'; 1`); await c.sleep(1500);
  const a = await ev(`(async () => { const T = ${TT}, d = document.getElementById('testat'), w = ms => new Promise(r => setTimeout(r, ms));
    if (!T.isOpen()) await T.open(); const q = T.pool.find(x => x.organ === '${org}' && x.type === 's'); T.begin([q]); T.answer(T.run.qs[0].ok); await w(50);
    const b = d.querySelector('[data-a="atlas"]'); if (!b) return { err: 'düğme yok' }; b.click(); return { key: q.slide.key }; })()`);
  await c.sleep(org === 'heart' || org === 'brain' ? 6000 : 4000);
  const st = await ev(`(() => { const A = window.__anatomi, p = A.state.primary?.type; return { open: A.testat.isOpen(), hash: location.hash, prim: p,
    spec: p === 'heart' ? A.heart.spec() : p === 'brain' ? A.brain.spec() : p === 'micro' ? A.micro.spec() : '' }; })()`);
  out.atlas[org] = { ...a, ...st };
  if (a.err || st.open || !String(st.spec).endsWith(':' + a.key) || !st.hash.endsWith(':' + a.key)) bad(`atlas ${org}: ${JSON.stringify(out.atlas[org])}`);
}

// girişler: Araçlar düğmesi, Esc, adres; arama
out.entry = await ev(`(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), A = window.__anatomi;
  document.getElementById('info')?.querySelector('[data-mmx="exit"]')?.click(); await w(400);
  const before = location.hash; document.getElementById('testat-btn').click(); await w(400);
  const r = { btn: A.testat.isOpen(), hash: location.hash };
  document.getElementById('testat').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(400);
  r.esc = !A.testat.isOpen(); r.after = location.hash; r.before = before;
  const i = document.getElementById('search'), res = document.getElementById('results');
  i.focus(); i.value = 'präparat testat'; i.dispatchEvent(new Event('input', { bubbles: true })); await w(700);
  const first = res.hidden ? null : res.children[0]; r.search = (first?.textContent || '').trim().slice(0, 60);
  first?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); await w(1200); r.searchOpens = A.testat.isOpen(); r.searchHash = location.hash; A.testat.close(); await w(300);
  return r; })()`);
if (!out.entry.btn || out.entry.hash !== '#m=testat' || !out.entry.esc || out.entry.after === '#m=testat' || !out.entry.search.includes('Präparat-Testat') || !out.entry.searchOpens) bad('girişler: ' + JSON.stringify(out.entry));

out.errors = c.errors().filter(e => !/favicon/.test(e)).slice(0, 10);
if (out.errors.length) bad('konsol hataları: ' + out.errors.length);
console.log(JSON.stringify(out, null, 1));
c.close();
process.exit(0);
