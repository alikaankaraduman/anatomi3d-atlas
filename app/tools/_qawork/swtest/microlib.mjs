// "Mikro" (histoloji) görünümlerinin ortak sınama parçaları (src/micro-view.js: kalp modunun Mikro sekmesi, beyin modunun
// Mikro sekmesi, organ histolojisi modu). heartmicro.mjs, microcheck.mjs, heartoverflow.mjs ve microoverflow.mjs kullanır.
// Görünüm, sayfada bir JS ifadesiyle verilir (view): 'window.__anatomi.heart.micro', 'window.__anatomi.brain.micro',
// 'window.__anatomi.micro.view'. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md).

// Sayfayı aç: ekran boyutu (W, H verilirse), boş sayfa, adres; ready ifadesi doğru olana kadar bekle. Dönen: hazır mı
export async function start(c, url, ready, W = 0, H = 0, { scale = 1, settle = 2500 } = {}) {
  if (W && H) await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: W < 700 });
  await c.send('Page.navigate', { url: 'about:blank' }); await c.sleep(400);   // yeni belge: aynı adreste yalnız karma değişirse sayfa yenilenmez
  await c.send('Page.navigate', { url });
  let ok = false;
  for (let i = 0; i < 120 && !ok; i++) { await c.sleep(1000); ok = !!(await c.evalJs(ready).catch(() => false)); }
  await c.sleep(settle);
  return ok;
}

// Sayfa araçları. W: taklit edilen genişlik (dar ekranda ızgara adımı 4 px, yoksa 8 px)
export function tools(c, W = 0) {
  const STEP = W && W < 700 ? 4 : 8;
  const ev = js => c.evalJs(js);
  const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  // tuvalde panellerin ve etiketlerin örtmediği noktaları tara: her öğe anahtarı için isabet eden bütün noktalar
  // probe: sayfada '(x, y) => anahtar | null' işlevi veren ifade (probeOf)
  const scan = probe => ev(`(() => { const A = window.__anatomi, f = ${probe}, r = A.stage.canvas.getBoundingClientRect(), hit = {};
    for (let y = r.top + 6; y < r.bottom - 6; y += ${STEP}) for (let x = r.left + 6; x < r.right - 6; x += ${STEP}) {
      const el = document.elementFromPoint(x, y); if (el !== A.stage.canvas) continue;
      const k = f(x, y); if (k) (hit[k] ||= []).push([x, y]); }
    return hit; })()`);
  // tıklanacak nokta: o an hâlâ açıkta olan (etiket seçimle yer değiştirmiş olabilir) ve mümkünse dört komşusu da aynı
  // parçaya düşen (kenar değil) noktaların ortancası
  const best = (probe, k, pts) => ev(`(() => { const A = window.__anatomi, f = ${probe}, pts = ${JSON.stringify(pts)}, S = new Set(pts.map(p => p.join(',')));
    const ok = pts.filter(([x, y]) => document.elementFromPoint(x, y) === A.stage.canvas && f(x, y) === ${JSON.stringify(k)});
    const inner = ok.filter(([x, y]) => [[${STEP}, 0], [-${STEP}, 0], [0, ${STEP}], [0, -${STEP}]].every(([dx, dy]) => S.has((x + dx) + ',' + (y + dy))));
    const L = inner.length ? inner : ok; return L.length ? L[Math.floor(L.length / 2)] : null; })()`);
  const deselect = async () => { await ev(`(() => { document.querySelector('#info .mk-item.on')?.click(); return 1; })()`); await c.sleep(200); };
  return { ev, click, scan, best, deselect, STEP };
}
// probe ifadesi: micro-view örneğinin probe yöntemi (this bağlı kalsın diye sarılır)
export const probeOf = view => `((x, y) => ${view}.probe(x, y))`;

// Bir Mikro görünümünün bütün basamakları: her öğenin etiketi var mı, etikete tıklamak öğeyi seçiyor mu, her öğenin 3B
// parçası gerçek fareyle tıklanabiliyor mu (ekran ızgarası taranır; parçanın iç noktasına ve etiketle örtülmeyen bir yere
// tıklanır); varsa gerçek preparat fotoğrafları (her fotoğraf yükleniyor mu, işaret sayısı kadar etiket var mı, etikete
// ve fotoğraftaki işarete tıklamak o işareti seçiyor mu, "Adları gizle" adları saklayıp tıklanınca açıyor mu).
// name: sorun satırlarının başındaki ad ('mikro', 'beyin mikro', ...); out.micro ve out.slides doldurulur, sorunlar bad(metin) ile.
export async function checkLevels(c, T, view, name, out, bad) {
  const { ev, click, scan, best, deselect } = T, probe = probeOf(view);
  const levels = await ev(`${view}.data.levels.map(l => ({ key: l.key, items: l.items.map(i => i.key) }))`);
  for (const [i, L] of levels.entries()) {
    await ev(`(() => { document.querySelector('#info [data-ml="${i}"]')?.click(); return 1; })()`);
    await c.sleep(2600);
    const at = await ev(`${view}.data.levels[${view}.state.lv].key`);
    if (at !== L.key) { bad(`${name} ${L.key}: basamak açılmadı (açık: ${at})`); continue; }
    const labels = await ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
    const missL = L.items.filter(k => !labels.includes(k)); if (missL.length) bad(`${name} ${L.key}: etiketi yok: ${missL.join(', ')}`);
    // basamağın giriş metni ve açılan öğe kartının açıklaması verideki metinle aynı mı (boş kart kalmasın): İngilizce
    // arayüzde `en` / `intro_en` (varsa), yoksa ve Türkçe arayüzde `tr` / `intro_tr` (uilang.js pick; iki dilli içerik)
    const intro = await ev(`(() => { const L = ${view}.data.levels[${i}], en = document.documentElement.lang === 'en', want = (en && L.intro_en) || L.intro_tr || '';
      return { want: want.length, same: !want || [...document.querySelectorAll('#info p.htext[data-content]')].some(p => p.textContent === want) }; })()`);
    if (!intro.same) bad(`${name} ${L.key}: basamağın giriş metni panelde yok ya da verideki metinle aynı değil`);
    let labelOk = 0, textOk = 0;
    for (const k of L.items) {
      await deselect();
      const r = await ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); const e = document.querySelector('#info .mk-item.on');
        const it = ${view}.data.levels[${i}].items.find(x => x.key === ${JSON.stringify(k)}) || {}, en = document.documentElement.lang === 'en', want = (en && it.en) || it.tr || '', got = e?.querySelector('p[data-content]')?.textContent || '';
        return { on: e?.dataset.mi || null, text: got === want, got: got.length, want: want.length }; })()`);
      const on = r.on;
      if (on === k) labelOk++; else bad(`${name} ${L.key}: etiket ${k} seçmedi (${on})`);
      if (on === k && r.text) textOk++; else if (on === k) bad(`${name} ${L.key}: ${k} kartının açıklaması verideki metinle aynı değil (${r.got} / ${r.want} karakter)`);
    }
    const hit = await scan(probe);
    const missP = L.items.filter(k => !hit[k]); if (missP.length) bad(`${name} ${L.key}: 3B parçası tıklanamıyor: ${missP.join(', ')}`);
    let pickOk = 0;
    for (const k of L.items.filter(k => hit[k])) {
      await deselect();
      const p = await best(probe, k, hit[k]); if (!p) { bad(`${name} ${L.key}: ${k} için açıkta nokta kalmadı`); continue; }
      await click(p[0], p[1]); await c.sleep(350);
      const on = await ev(`document.querySelector('#info .mk-item.on')?.dataset.mi || null`);
      if (on === k) pickOk++; else bad(`${name} ${L.key}: 3B tıklama ${k} yerine ${on}`);
    }
    await deselect();
    out.micro.push({ level: L.key, items: L.items.length, labels: labels.length, labelOk, textOk, pickable: Object.keys(hit).filter(k => L.items.includes(k)).length, pickOk });
    // gerçek preparat fotoğrafları (micro-slides.js)
    const slideKeys = await ev(`[...document.querySelectorAll('#info .sl-switch [data-slv]')].map(b => b.dataset.slv).filter(Boolean)`);
    for (const sk of slideKeys) {
      await ev(`(() => { document.querySelector('#info .sl-switch [data-slv="${sk}"]')?.click(); return 1; })()`);
      let st = null;
      for (let t = 0; t < 40; t++) { await c.sleep(500); st = await ev(`(() => { const S = ${view}.slides; return { key: S.key(), state: S.state.state, n: S.cur()?.marks.length || 0 }; })()`); if (st.key === sk && st.state === '') break; }
      if (st.key !== sk || st.state !== '') { bad(`preparat ${sk}: açılmadı ya da fotoğraf yüklenmedi (${JSON.stringify(st)})`); continue; }
      await c.sleep(1800);
      const nLab = await ev(`document.querySelectorAll('#labels .lbl [data-slm]').length`);
      if (nLab !== st.n) bad(`preparat ${sk}: ${st.n} işaret, ${nLab} etiket`);
      let lOk = 0, pOk = 0;
      for (let j = 0; j < st.n; j++) {
        await ev(`(() => { ${view}.slides.state.sel = null; return 1; })()`);
        const a = await ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-slm="${j}"]')); l?.click(); return document.querySelector('#info .sl-marks li.on')?.dataset.slm ?? null; })()`);
        if (a === String(j)) lOk++; else bad(`preparat ${sk}: etiket ${j + 1} seçmedi (${a})`);
        await ev(`(() => { const S = ${view}.slides; S.state.sel = null; S.setLabels(); return 1; })()`); await c.sleep(120);
        const p = await ev(`(() => { const A = window.__anatomi, p = ${view}.slides.markScreen(${j}); return p && document.elementFromPoint(p[0], p[1]) === A.stage.canvas ? p : null; })()`);
        if (!p) { pOk++; continue; }   // işaretin üstünde bir etiket var (dar ekranda numara etiketi işaretin üstündedir): etiket sınaması yeter
        await click(p[0], p[1]); await c.sleep(300);
        const b = await ev(`document.querySelector('#info .sl-marks li.on')?.dataset.slm ?? null`);
        if (b === String(j)) pOk++; else bad(`preparat ${sk}: işaret ${j + 1} tıklaması ${b} seçti`);
      }
      // adları gizle
      await ev(`(() => { const cb = document.querySelector('#info [data-slh]'); if (!cb.checked) cb.click(); return 1; })()`); await c.sleep(300);
      const hid = await ev(`({ names: [...document.querySelectorAll('#labels .lbl [data-slm]')].filter(e => e.textContent.trim().length > 2).length, q: document.querySelectorAll('#info .sl-marks li .dim').length })`);
      await ev(`(() => { [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-slm="0"]'))?.click(); return 1; })()`); await c.sleep(200);
      const rev = await ev(`!!document.querySelector('#info .sl-marks li.on b')`);
      if (hid.names !== 0 || hid.q !== st.n || !rev) bad(`preparat ${sk}: adları gizle çalışmadı ${JSON.stringify(hid)} açıldı=${rev}`);
      await ev(`(() => { const cb = document.querySelector('#info [data-slh]'); if (cb.checked) cb.click(); return 1; })()`); await c.sleep(150);
      (out.slides ||= []).push({ level: L.key, slide: sk, marks: st.n, labelOk: lOk, clickOk: pOk, credit: await ev(`!!document.querySelector('#info .sl-credit a[href^="https://commons.wikimedia.org/"]')`) });
    }
    if (slideKeys.length) { await ev(`(() => { document.querySelector('#info .sl-switch [data-slv=""]')?.click(); return 1; })()`); await c.sleep(800); }
  }
  return levels;
}

// Panel taşması (dar ekran): sayfadaki ölçüm ifadesi ve bir Mikro görünümünün bütün panel durumları (her basamak, her öğe
// kartı açık, açılır tablolar açık; varsa her preparat ve her işareti). note(yer, ölçüm) çağrılır; dönen: ölçülen durum sayısı
export const OVERFLOW = `(() => { const i = document.getElementById('info'); const w = [...i.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.mk-scroll')).slice(0, 2).map(e => e.tagName + '.' + String(e.className).slice(0, 24)); return { info: i.scrollWidth - i.clientWidth, page: document.documentElement.scrollWidth - innerWidth, wide: w }; })()`;
export async function checkOverflow(c, T, view, name, note) {
  const { ev } = T;
  let n = 0;
  const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
  const levels = await ev(`${view}.data.levels.map(l => ({ key: l.key, items: l.items.map(i => i.key) }))`);
  for (const [i, L] of levels.entries()) {
    await ev(`(() => { document.querySelector('#info [data-ml="${i}"]')?.click(); return 1; })()`); await c.sleep(900);
    await openAll();
    note(`${name} ${L.key}`, await ev(OVERFLOW)); n++;
    for (const k of L.items) {
      await ev(`(() => { const e = document.querySelector('#info .mk-item[data-mi="${k}"]'); if (e && !e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(120);
      await openAll();
      note(`${name} ${L.key}.${k}`, await ev(OVERFLOW)); n++;
    }
    // preparat fotoğrafları: her biri açık, her işaret seçili, tanıma ölçütleri açık
    const slides = await ev(`[...document.querySelectorAll('#info .sl-switch [data-slv]')].map(b => b.dataset.slv).filter(Boolean)`);
    for (const sk of slides) {
      await ev(`(() => { document.querySelector('#info .sl-switch [data-slv="${sk}"]')?.click(); return 1; })()`); await c.sleep(700);
      await openAll();
      note(`preparat ${L.key}.${sk}`, await ev(OVERFLOW)); n++;
      for (const j of await ev(`[...document.querySelectorAll('#info .sl-marks li')].map(e => e.dataset.slm)`)) {
        await ev(`(() => { const e = document.querySelector('#info .sl-marks li[data-slm="${j}"]'); if (!e.classList.contains('on')) e.click(); return 1; })()`); await c.sleep(100);
        note(`preparat ${L.key}.${sk}.${j}`, await ev(OVERFLOW)); n++;
      }
    }
    if (slides.length) { await ev(`(() => { document.querySelector('#info .sl-switch [data-slv=""]')?.click(); return 1; })()`); await c.sleep(300); }
  }
  return n;
}
