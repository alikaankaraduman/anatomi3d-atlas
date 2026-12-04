// Sindirim kanalının "Sindirim" sekmesi (src/gut-digest.js; #m=micro:gut:digest): bilecheck.mjs'in karşılığı. Denetlenenler:
//  - Magensäure, Verdauung, Resorption: her `acid` / `enz` / `abs` öğesinin sahnede parçası ve etiketi var mı, etikete
//    tıklamak öğeyi seçiyor mu (liste kartı açık, etiket parlıyor, parıltı var), kartın açıklaması verideki metinle aynı mı
//    (İngilizce arayüzde `en`, yoksa `tr`), panel çizimi var mı (faz çubuğu dört parça, besin tablosu sekiz sütun, su
//    bilançosu), 3B parçası gerçek fareyle tıklanınca seçiliyor mu (ekran ızgarası taranır; iç nokta, etiketle örtülmeyen).
//  - `phases` (4) ve `meal` (8) adımları: liste sırası, seçili adım, kart (açıklama verideki metinle aynı; fazda pay, yemekte
//    yer ve besin tablosu), panel çiziminde seçili parça / sütun, parıltı, model().at (adım, pay / yer, besinlerin biçimi) ve
//    sahnedeki üç besinin biçimi (FORM), Önceki / Sonraki, çizimin parçalarına / sütunlarına tıklama, sahnedeki adım
//    nesnelerinin 3B tıklaması, canlandırma bütün adımları sırayla dolaşıyor mu (seek).
//  - Einflüsse: düğme sırası (acidmod, malabs); her acidmod etkisi (Magensäure sahnesi, laboratuvar tablosunun üç satırı
//    verideki `lab` değerleri, normal kesik halka, model laboratuvarı = veri) ve her malabs etkisi (ilk hedefin sahnesi,
//    bilanço tablosunun sekiz satırı verideki `loss` / `gain`, dışkı türü, model = veri); ikisinde de kartın açıklaması,
//    `effect_de` listesi (verideki kadar), hedef çipleri (hedef sayısı kadar), sahnede ✕ / ↑ etiket işareti ve görünür hedef
//    halkası, nokta sayıları etkisiz sahneden farklı (model().flows / normalFlows); hedef çipi parça kartını açar.
//  - Panel çipi (şematik çizim, ölçüm değil), dört görünüm çipi tek satırda ve kırpılmamış (375 px).
//  - Derin bağlantılar (öğe, adım, etki; XSS sondası).
//  - Panel taşması (her boyutta ölçülür; asıl ölçüt 375x812): dört görünümün bütün durumları (her öğe kartı açık, her
//    adım, her etki ve her hedef çipi), kırpılan düğme yazısı; SVG içinde <sub> yok; konsol hatası yok. UI_LANG=en ile her
//    durumda panelde Türkçe arayüz metni aranır (microlang.mjs ile aynı ölçüt; içerik [data-content] ve lang="de" hariç).
//    Dar ekranda sahnenin etiketleri panelin altında kalmıyor mu.
//  - Ekran görüntüleri: digest-<genişlik>[-en]-acid.png, -enz.png, -abs.png, -mod.png (bu klasöre).
// `problems` boş olmalı. Önce geliştirme sunucusu ya da yayın adresi ve başsız Edge (README.md). Sınama bölüm bölüm çalışır: geliştirme
// sunucusu sayfayı yenilerse (başka bir ajan kaynak dosya düzenliyor) yalnız o bölüm baştan alınır (bölüm başına en çok 5 deneme;
// `reloads`: kaç kez yenilendi).
// Kullanım: [CDP_PORT=9333] [UI_LANG=en] node digestcheck.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools, OVERFLOW } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 0, H = +process.argv[4] || 0;
// arayüz dili sayfadan okunur (<html lang>): UI_LANG verilmezse profilde kayıtlı dil geçerlidir (cdp.mjs yalnız kayıt yoksa 'tr' yazar)
let EN = process.env.UI_LANG === 'en';
const P = 'window.__anatomi.micro.physio';
const here = f => new URL('./' + f, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const c = await connect();
const T = tools(c, W), { ev, click } = T;
const PROBE = `((x, y) => ${P}.probe(x, y))`;
const LAB_ROWS = ['acid', 'gastrin', 'b12'];
const NORMAL = { acid: 'n', gastrin: 'n', b12: 'n' };
const BAL = ['carb', 'protein', 'fat', 'fatvit', 'b12', 'iron', 'bile', 'water'];
const chipText = () => (EN ? 'Schematic drawing and table, not a measurement' : 'Şematik çizim ve tablo: ölçüm değil');
// besinlerin adıma göre biçimi (gut-digest.js FORM ile aynı; sahne ve panel tablosu bunu göstermeli)
const FORM = {
  mouth: { carb: 'chain4', protein: 'ball', fat: 'drop' }, stomach: { carb: 'chain4', protein: 'chain4', fat: 'drop' },
  duodenum: { carb: 'chain4', protein: 'chain4', fat: 'emul' }, lumen: { carb: 'chain3', protein: 'chain3', fat: 'micelle' },
  brushb: { carb: 'one', protein: 'chain2', fat: 'micelle' }, uptake: { carb: 'one', protein: 'one', fat: 'tag' },
  export: { carb: 'one', protein: 'one', fat: 'chylo' }, colon: { carb: 'fiber', protein: 'trace', fat: 'trace' },
};
// Türkçe arayüz metni (microlang.mjs SCAN ile aynı ölçüt)
const TRSCAN = `(() => {
  const root = document.getElementById('info'), res = [];
  const STRONG = /[ğışİĞŞçÇ]/, WORDS = /(^|[^\\p{L}])(ve|bir|ya da|ile|için|Kapat|Oynat|Durdur|Önceki|Sonraki|Yükleniyor|Basamak|Şema|Gerçek|Adları|gizle|Mikro|Nefron|Solunum|Safra|Sindirim|Emilim|Sol|Sağ|Erkek|Kadın|Kaynak|Foto|seç|tıkla|yok|var)(?=$|[^\\p{L}])/u;
  const tr = t => STRONG.test(t) || WORDS.test(t);
  const skip = el => { const x = el.closest('[data-content],[lang="de"],[lang="la"],[lang="tr"]'); return !!x && root.contains(x); };
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.nodeValue.replace(/\\s+/g, ' ').trim(), el = n.parentElement; if (t && el && !skip(el) && vis(el) && tr(t)) res.push(el.tagName.toLowerCase() + ': ' + t.slice(0, 80)); }
  for (const el of root.querySelectorAll('[title],[aria-label]')) for (const a of ['title', 'aria-label']) { const v = el.getAttribute(a); if (v && !skip(el) && tr(v)) res.push(el.tagName.toLowerCase() + ' @' + a + ': ' + v.slice(0, 80)); }
  return [...new Set(res)];
})()`;
const out = { size: W ? `${W}x${H}` : 'pencere', lang: EN ? 'en' : 'tr', reloads: 0, parts: {}, steps: {}, anim: {}, mods: {}, links: {}, overflow: {}, problems: [] };
const bad = m => out.problems.push(m);
const sleep = ms => c.sleep(ms);
const J = JSON.stringify;
const tap = sel => ev(`(() => { const e = document.querySelector(${J(sel)}); e?.dispatchEvent(new MouseEvent('click', { bubbles: true })); return !!e; })()`);
const st = () => ev(`(() => { const s = ${P}.state; return { view: s.view, part: s.part, step: s.step, mod: s.mod }; })()`);
const labelKeys = () => ev(`[...document.querySelectorAll('#labels .lbl [data-mk]')].map(e => e.dataset.mk)`);
const clickLabel = k => ev(`(() => { const l = [...document.querySelectorAll('#labels .lbl')].find(x => x.querySelector('[data-mk="${k}"]')); l?.click(); return !!l; })()`);
const setView = async v => { if ((await st()).view !== v) { await tap(`#info [data-dgv="${v}"]`); await sleep(1200); } };
const partOff = async () => { if ((await st()).part) { await tap('#info .mk-item.on .mk-h[data-dga="close"]'); await sleep(300); } if ((await st()).part) { await tap(`#info .ch-card .bl-chip.on`); await sleep(300); } };
const stepOff = async () => { if ((await st()).step) { await tap('#info .ch-steps li.on'); await sleep(300); } };
const modOn = async k => { await ev(`(() => { const b = document.querySelector('#info [data-dgm="${k}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(700); };
// içerik metni: İngilizce arayüzde `en` (varsa), yoksa `tr` (uilang.js pick)
const want = (x, f = 'tr') => (EN && x[f === 'tr' ? 'en' : f + '_en']) || x[f] || '';
const sceneOf = k => ['acid', 'enz', 'abs'].find(g => D[g].some(x => x.key === k)) || null;
let D = null, mark = 0;
const errs = [];
// Sayfa hazır mı (bu sınamanın işareti duruyor mu); değilse (ilk açılış ya da Vite sayfayı yeniledi) sayfayı baştan aç
async function ensure() {
  if (mark && await ev(`window.__digestMark === ${mark}`).catch(() => false)) return;
  if (mark) out.reloads++;
  mark++;
  const ready = await start(c, ORIGIN + '#m=micro:gut:digest', `window.__anatomi?.state?.primary?.type === 'micro' && window.__anatomi.micro.tab() === 'digest' && !!${P}?.data && !!${P}.group`, W, H);
  if (!ready) throw new Error('Sindirim sekmesi açılmadı');
  await ev(`window.__digestMark = ${mark}; 1`);
  EN = (await ev('document.documentElement.lang')) === 'en'; out.lang = EN ? 'en' : 'tr';
  if (process.env.UI_LANG && process.env.UI_LANG !== 'auto' && process.env.UI_LANG !== out.lang) bad(`arayüz dili ${out.lang}, istenen ${process.env.UI_LANG}`);
  c.events.length = 0;   // yenilenen sayfanın konsol kayıtları sayılmasın
  if (!D) {
    D = await ev(`(() => { const d = ${P}.data, it = x => ({ key: x.key, tr: x.tr || '', en: x.en || '' });
      return { placeholder: !!d.placeholder, acid: d.acid.map(it), enz: d.enz.map(it), abs: d.abs.map(it),
        phases: d.phases.map(x => ({ ...it(x), share: x.share || '' })), meal: d.meal.map(x => ({ ...it(x), where: x.where || '', carb: x.carb || '', protein: x.protein || '', fat: x.fat || '' })),
        acidmod: d.acidmod.map(x => ({ ...it(x), lab: x.lab || {}, target: x.target || [], effect_de: (x.effect_de || []).length })),
        malabs: d.malabs.map(x => ({ ...it(x), stool: x.stool, loss: x.loss || [], gain: x.gain || [], target: x.target || [], effect_de: (x.effect_de || []).length })) }; })()`);
    out.placeholder = D.placeholder;
    out.data = { acid: D.acid.length, enz: D.enz.length, abs: D.abs.length, phases: D.phases.length, meal: D.meal.length, acidmod: D.acidmod.length, malabs: D.malabs.length };
  }
  await ev(`${P}.seek(1.2)`);   // canlandırma durur (etiketler ve parçalar sabit)
}

// panel çipi ve görünüm çipleri (tek satır, kırpılmamış)
async function secViews() {
  const r = await ev(`(() => { const i = document.getElementById('info'), b = [...i.querySelectorAll('.dg-views button')];
    return { chip: [...i.querySelectorAll('.chips .chip')].some(x => x.textContent.trim() === ${J(chipText())}), views: b.map(x => x.dataset.dgv), rows: new Set(b.map(x => Math.round(x.getBoundingClientRect().top))).size,
      clipped: b.filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent) }; })()`);
  out.views = r;
  if (!r.chip) bad(`panel çipi yok (${chipText()})`);
  if (J(r.views) !== J(['acid', 'enz', 'abs', 'mod']) || r.rows !== 1 || r.clipped.length) bad(`görünüm çipleri: ${J(r)}`);
}

// her öğe: etiket, etiket tıklaması, kart (verideki metin), panel çizimi, parıltı, gerçek fareyle 3B tıklama
async function partsCheck(view, items, name) {
  await setView(view); await partOff(); await stepOff();
  const keys = items.map(x => x.key);
  const info = await ev(`${P}.info()`);
  if (info.scene !== view) bad(`${name}: sahne ${info.scene}`);
  const missP = keys.filter(k => !info.parts.includes(k)); if (missP.length) bad(`${name}: sahnede parçası yok: ${missP.join(', ')}`);
  const lk = await labelKeys();
  const missL = keys.filter(k => !lk.includes(k)); if (missL.length) bad(`${name}: etiketi yok: ${missL.join(', ')}`);
  let labelOk = 0, cardOk = 0, textOk = 0, plotOk = 0;
  for (const x of items) {
    const k = x.key;
    await partOff();
    await clickLabel(k); await sleep(320);
    const r = await ev(`(() => { const i = document.getElementById('info'), on = i.querySelector('.mk-item.on');
      return { part: ${P}.state.part, view: ${P}.state.view, on: on?.dataset.dgp || null, card: (on?.innerText || '').length, text: on?.querySelector('p[data-content]')?.textContent || '',
        label: !!document.querySelector('#labels .lbl.on [data-mk="${k}"]'), seg: i.querySelectorAll('#dg-phase .dg-seg').length, col: i.querySelectorAll('#dg-meal .dg-col').length,
        water: i.querySelectorAll('#dg-water .dg-wbar').length, glow: window.__anatomi.micro.highlight?.().length ?? -1, sub: i.querySelectorAll('svg sub').length }; })()`);
    if (r.part === k && r.on === k && r.view === view && r.label) labelOk++; else bad(`${name}: etiket ${k} seçmedi ${J({ ...r, text: r.text.slice(0, 40) })}`);
    if (r.card > 120) cardOk++; else bad(`${name}: ${k} kartı boş (${r.card})`);
    if (r.text && r.text === want(x)) textOk++; else bad(`${name}: ${k} kartının açıklaması verideki metinle aynı değil: ${J(r.text.slice(0, 60))}`);
    const plot = view === 'acid' ? r.seg === D.phases.length : view === 'enz' ? r.col === D.meal.length : r.water === 4;
    if (plot && !r.sub && r.glow > 0) plotOk++; else bad(`${name}: ${k} çizim / parıltı ${J({ ...r, text: undefined })}`);
  }
  await partOff();
  const hit = await T.scan(PROBE);
  const missH = keys.filter(k => !hit[k]); if (missH.length) bad(`${name}: 3B parçası tıklanamıyor: ${missH.join(', ')}`);
  let pickOk = 0;
  for (const k of keys.filter(k => hit[k])) {
    await partOff();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`${name}: ${k} için açıkta nokta kalmadı`); continue; }
    await click(p[0], p[1]); await sleep(420);
    const s = await st();
    if (s.part === k && s.view === view) pickOk++; else bad(`${name}: 3B tıklama ${k} yerine ${s.view}/${s.part}`);
  }
  await partOff();
  out.parts[name] = { items: keys.length, labels: keys.filter(k => lk.includes(k)).length, labelOk, cardOk, textOk, plotOk, pickable: keys.filter(k => hit[k]).length, pickOk };
  return hit;
}
// adımlar: sırası, seçili, kart, çizim, parıltı, model; Önceki / Sonraki; çizimin parçaları; sahnedeki adım nesneleri; canlandırma
async function stepsCheck(view, steps, hit, name, svg, extra) {
  await setView(view); await partOff(); await stepOff();
  const keys = steps.map(x => x.key);
  const listed = await ev(`[...document.querySelectorAll('#info .ch-steps li[data-dgs]')].map(e => e.dataset.dgs)`);
  if (J(listed) !== J(keys)) bad(`${name} adımları: ${J(listed)}`);
  let ok = 0;
  for (const [i, x] of steps.entries()) {
    const k = x.key;
    if ((await st()).step === k) { await tap(`#info .ch-steps li[data-dgs="${k}"]`); await sleep(300); }
    await tap(`#info .ch-steps li[data-dgs="${k}"]`); await sleep(450);
    await ev(`${P}.seek(1.5)`); await sleep(150);   // adımın ortası
    const r = await ev(`(() => { const i = document.getElementById('info'), card = i.querySelector('.ch-card.dg-stepcard'), m = ${P}.model();
      return { on: i.querySelector('.ch-steps li.on')?.dataset.dgs || null, step: ${P}.state.step, card: (card?.innerText || '').length, text: card?.innerText || '',
        desc: card?.querySelector('p[data-content]')?.textContent || '', svg: i.querySelector('${svg} .on')?.dataset.dgs || null, glow: window.__anatomi.micro.highlight?.().length ?? -1,
        labels: document.querySelectorAll('#labels .lbl').length, at: m.at, active: m.active, tracers: m.tracers, food: card ? card.querySelectorAll('.dg-food tr').length : 0,
        forms: [...i.querySelectorAll('${svg} .dg-col.on [data-form]')].map(g => g.dataset.form) }; })()`);
    const okx = extra(x, r, i);
    const good = r.on === k && r.step === k && r.card > 60 && r.desc === want(x) && r.svg === k && r.glow > 0 && r.labels > 0 && r.at?.step === k && r.active?.includes(k) === STEPOBJ_HAS(view, k);
    if (good && okx) ok++; else bad(`${name} adım ${k}: ${J({ ...r, text: r.text.slice(0, 60), desc: r.desc.slice(0, 40) })}`);
  }
  // Önceki / Sonraki
  await stepOff(); await tap(`#info .ch-steps li[data-dgs="${keys[0]}"]`); await sleep(300);
  await tap('#info [data-dga="next"]'); await sleep(300); const s1 = (await st()).step;
  await tap('#info [data-dga="prev"]'); await sleep(300); const s0 = (await st()).step;
  if (s1 !== keys[1] || s0 !== keys[0]) bad(`${name} Önceki / Sonraki: ${s1} / ${s0}`);
  await stepOff();
  // çizimin parçaları / sütunları: tıklama adımı seçer
  let svgOk = 0;
  for (const k of keys) {
    await stepOff();
    await tap(`${svg} [data-dgs="${k}"]`); await sleep(300);
    if ((await st()).step === k) svgOk++; else bad(`${name}: çizimde ${k} tıklaması ${(await st()).step} seçti`);
  }
  await stepOff();
  // sahnedeki adım nesneleri: 3B tıklama adımı seçer
  const objs = (await ev(`${P}.info().steps`)) || [];
  let pick = 0;
  for (const k of objs) {
    if (!hit[k]) { bad(`${name} adım nesnesi 3B tıklanamıyor: ${k}`); continue; }
    await stepOff();
    const p = await T.best(PROBE, k, hit[k]); if (!p) { bad(`${name} adım nesnesi ${k}: açıkta nokta yok`); continue; }
    await click(p[0], p[1]); await sleep(400);
    if ((await st()).step === k) pick++; else bad(`${name} adım nesnesi ${k} tıklaması ${(await st()).step} seçti`);
  }
  await stepOff();
  // canlandırma: adım seçili değilken adımlar sırayla oynar (adım başına 3 s); Verdauung'da besinlerin biçimi adımınki
  const seq = [];
  for (let i = 0; i < keys.length; i++) {
    await ev(`${P}.seek(${i * 3 + 1.5})`);
    const m = await ev(`${P}.model()`); seq.push(m.at?.step || null);
    if (view === 'enz' && J(m.tracers) !== J(FORM[keys[i]])) bad(`${name} canlandırma ${keys[i]}: besin biçimi ${J(m.tracers)}`);
  }
  if (J(seq) !== J(keys)) bad(`${name} canlandırma sırası: ${J(seq)}`);
  out.anim[name] = seq.length;
  await ev(`${P}.seek(1.2)`);
  out.steps[name] = { ok: `${ok}/${keys.length}`, svg: `${svgOk}/${keys.length}`, objects: `${pick}/${objs.length}` };
}
// adım nesnesi olan adım (sahnede tıklanır, model().active onu da içerir); öbürlerinde active yalnız parçalar
const STEPOBJ = { acid: ['cephalic', 'gastric', 'intestinal'], enz: ['mouth', 'stomach', 'duodenum', 'lumen', 'uptake', 'export', 'colon'] };
function STEPOBJ_HAS(view, k) { return STEPOBJ[view].includes(k); }

// ---------------- Magensäure ----------------
async function secAcid() {
  const acidHit = await partsCheck('acid', D.acid, 'Magensäure');
  await stepsCheck('acid', D.phases, acidHit, 'phases', '#dg-phase', (x, r) => {
    const good = r.at?.share === x.share && (!x.share || r.text.includes(x.share));
    if (!good) bad(`phases ${x.key}: pay ${J({ at: r.at, share: x.share })}`);
    return good;
  });
  if (W) { await setView('acid'); await ev(`${P}.seek(4.5)`); await sleep(600); await c.shot(here(`digest-${W}${EN ? '-en' : ''}-acid.png`)); }
}

// ---------------- Verdauung ----------------
async function secEnz() {
  const enzHit = await partsCheck('enz', D.enz, 'Verdauung');
  await stepsCheck('enz', D.meal, enzHit, 'meal', '#dg-meal', (x, r) => {
    const rows = ['carb', 'protein', 'fat'].filter(f => x[f]).length;
    const good = r.at?.where === x.where && (!x.where || r.text.includes(x.where)) && r.food === rows && J(r.at?.form) === J(FORM[x.key]) && J(r.tracers) === J(FORM[x.key])
      && J(r.forms) === J(['carb', 'protein', 'fat'].map(f => FORM[x.key][f]));
    if (!good) bad(`meal ${x.key}: ${J({ at: r.at?.where, where: x.where, food: r.food, rows, form: r.at?.form, tracers: r.tracers, forms: r.forms })}`);
    return good;
  });
  if (W) { await setView('enz'); await tap(`#info .ch-steps li[data-dgs="${D.meal[3]?.key}"]`); await sleep(400); await ev(`${P}.seek(1.5)`); await sleep(500); await c.shot(here(`digest-${W}${EN ? '-en' : ''}-enz.png`)); await stepOff(); }
}

// ---------------- Resorption ----------------
async function secAbs() {
  await partsCheck('abs', D.abs, 'Resorption');
  { // su bilançosu tıklanınca su öğesi açılır; seçili öğenin akışı kalır
    await setView('abs'); await partOff();
    const all = await ev(`${P}.model().shown`);
    await tap('#dg-water'); await sleep(400);
    const r = await ev(`({ part: ${P}.state.part, shown: ${P}.model().shown })`);
    if (r.part !== 'water' || !(r.shown > 0 && r.shown < all)) bad(`su bilançosu tıklaması: ${J({ ...r, all })}`);
    out.steps.water = { all, shown: r.shown };
    await partOff();
    const steps = await ev(`${P}.info().steps.length`); if (steps) bad(`Resorption: adım nesnesi olmamalı (${steps})`);
  }
  if (W) { await setView('abs'); await clickLabel('sglt1'); await sleep(600); await c.shot(here(`digest-${W}${EN ? '-en' : ''}-abs.png`)); await partOff(); }
}

// ---------------- Einflüsse ----------------
async function secMod() {
  await setView('mod');
  const listed = await ev(`[...document.querySelectorAll('#info .ch-mods [data-dgm]')].map(e => e.dataset.dgm)`);
  const wantL = [...D.acidmod.map(x => x.key), ...D.malabs.map(x => x.key)];
  if (J(listed) !== J(wantL)) bad(`etkiler: ${J(listed)}`);
  let okA = 0, okM = 0; const marks = {};
  const common = `const i = document.getElementById('info'), card = [...i.querySelectorAll('.ch-card')].find(x => x.querySelector('.ch-sub')), subs = card ? [...card.querySelectorAll('.ch-sub')] : [];
      const list = t => { const s = subs.find(x => x.textContent.trim().toLowerCase() === t.toLowerCase()); return s?.nextElementSibling?.querySelectorAll('li').length || 0; };
      let rings = 0; ${P}.group.traverse(o => { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v && o.isMesh && o.userData.dgMark && o.material?.color && (o.material.color.getHex() === 0xff5a4d || o.material.color.getHex() === 0x7dff8a)) rings++; });
      const m = ${P}.model(), info = ${P}.info(), diff = Object.keys(m.normalFlows).filter(f => m.flows[f] !== m.normalFlows[f]);`;
  const base = `on: i.querySelector('[data-dgm].on')?.dataset.dgm || null, desc: card?.querySelector('p[data-content]')?.textContent || '', effects: list('Mechanismus, Folgen, Klinik'),
        card: (card?.innerText || '').length, chips: card ? card.querySelectorAll('.bl-chip').length : 0, marks: document.querySelectorAll('#labels .lbl .ch-x, #labels .lbl .ch-up').length,
        rings, targets: Object.keys(info.marks).length, scene: info.scene, diff: diff.length, flags: Object.keys(m.flags).length, sub: i.querySelectorAll('svg sub').length`;
  for (const M of D.acidmod) {
    await modOn(M.key);
    const r = await ev(`(() => { ${common}
      return { ${base}, rows: [...i.querySelectorAll('#dg-lab [data-row]')].map(g => [g.dataset.row, g.dataset.v, g.dataset.n]), norm: i.querySelectorAll('#dg-lab .bl-norm').length,
        bal: i.querySelectorAll('#dg-bal').length, lab: m.lab, group: m.group }; })()`);
    marks[M.key] = `${r.scene}:${r.marks}/${r.targets}`;
    const lab = Object.fromEntries(LAB_ROWS.map(f => [f, M.lab[f] || 'n']));
    const rowsOk = J(r.rows) === J(LAB_ROWS.map(f => [f, lab[f], NORMAL[f]])) && J(r.lab) === J(lab);
    if (r.on === M.key && r.scene === 'acid' && r.group === 'acidmod' && rowsOk && r.norm >= 3 && !r.bal && r.desc === want(M) && r.effects === M.effect_de && r.card > 150
      && r.chips === M.target.length && r.targets === M.target.length && r.marks === r.targets && r.rings === r.targets && r.diff >= 1 && r.flags >= 1 && !r.sub) okA++;
    else bad(`asit etkisi ${M.key}: ${J({ ...r, desc: r.desc.slice(0, 40) })}`);
  }
  for (const M of D.malabs) {
    await modOn(M.key);
    const r = await ev(`(() => { ${common}
      return { ${base}, bal: [...i.querySelectorAll('#dg-bal tr[data-bal]')].map(t => [t.dataset.bal, t.dataset.v]), stoolChip: i.querySelector('#dg-bal .dg-stool')?.textContent || '',
        lab: i.querySelectorAll('#dg-lab').length, stool: m.stool, loss: m.loss, gain: m.gain, group: m.group }; })()`);
    marks[M.key] = `${r.scene}:${r.marks}/${r.targets}`;
    const v = k => (M.loss.includes(k) && M.gain.includes(k) ? 'both' : M.loss.includes(k) ? 'loss' : M.gain.includes(k) ? 'gain' : 'n');
    const balOk = J(r.bal) === J([...BAL.map(k => [k, v(k)]), ['stool', M.stool]]) && r.stool === M.stool && J(r.loss) === J(M.loss) && J(r.gain) === J(M.gain) && (M.stool === 'normal' || r.stoolChip.length > 4);
    const scene = sceneOf(M.target[0]);
    if (r.on === M.key && r.scene === scene && r.group === 'malabs' && balOk && !r.lab && r.desc === want(M) && r.effects === M.effect_de && r.card > 150
      && r.chips === M.target.length && r.targets === M.target.length && r.marks === r.targets && r.rings === r.targets && r.diff >= 1 && r.flags >= 1 && !r.sub) okM++;
    else bad(`bozukluk ${M.key}: ${J({ ...r, desc: r.desc.slice(0, 40), want: scene })}`);
  }
  out.mods = { acidmod: `${okA}/${D.acidmod.length}`, malabs: `${okM}/${D.malabs.length}`, marks };
  // hedef çipi: parça kartı açılır, sahne ve etki değişmez
  for (const M of [D.acidmod[0], D.malabs[1]]) {
    const t = M?.target?.[0]; if (!t) continue;
    await modOn(M.key);
    await tap(`#info .ch-card .bl-chip[data-dgp="${t}"]`); await sleep(400);
    const r = await ev(`({ part: ${P}.state.part, view: ${P}.state.view, mod: ${P}.state.mod, card: (document.querySelector('#info .dg-partcard .mk-item.on')?.innerText || '').length, glow: window.__anatomi.micro.highlight?.().length ?? -1 })`);
    if (r.part !== t || r.view !== 'mod' || r.mod !== M.key || r.card < 120 || !(r.glow > 0)) bad(`hedef çipi ${M.key}/${t}: ${J(r)}`);
    await tap(`#info .ch-card .bl-chip[data-dgp="${t}"]`); await sleep(300);
  }
  if (W) { await modOn(D.acidmod.find(x => x.key === 'hpylori')?.key || D.acidmod[0].key); await sleep(400); await c.shot(here(`digest-${W}${EN ? '-en' : ''}-mod.png`)); }
  await ev(`(() => { document.querySelector('#info [data-dgm].on')?.click(); return 1; })()`); await sleep(600);
}

// ---------------- dar ekran: sahnenin etiketleri panelin üstünde mi (her sahne) ----------------
async function secNarrow() {
  if (!W || W >= 700) return;
  out.narrow = {};
  for (const v of ['acid', 'enz', 'abs']) {
    await setView(v); await sleep(500);
    const r = await ev(`(() => { const p = document.getElementById('info').getBoundingClientRect(), L = [...document.querySelectorAll('#labels .lbl')].filter(l => l.offsetParent !== null).map(l => l.getBoundingClientRect());
      const over = L.filter((a, i) => L.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length;
      return { panelTop: Math.round(p.top), under: L.filter(b => b.top > p.top + 2 && b.bottom > 0).length, n: L.length, over, narrow: ${P}.info().narrow }; })()`);
    out.narrow[v] = r;
    if (!r.n || r.under || !r.narrow) bad(`dar ekran ${v}: sahnenin etiketleri ${J(r)}`);
  }
}

// ---------------- derin bağlantılar ----------------
async function secLinks() {
  const go = async (h, js) => { await ev(`location.hash = ${J(h)}; 1`); await sleep(1500); return ev(`({ s: ${js}, hash: decodeURIComponent(location.hash), tab: window.__anatomi.micro.tab() })`); };
  const pk = `${P}.state.view + ':' + ${P}.state.part`, sk = `${P}.state.view + ':' + ${P}.state.step`, mk = `${P}.state.view + ':' + ${P}.state.mod`;
  const L = [
    [`#m=micro:gut:digest:acid:${D.acid[3].key}`, pk, `acid:${D.acid[3].key}`],
    [`#m=micro:gut:digest:acid:${D.phases[1].key}`, sk, `acid:${D.phases[1].key}`],
    [`#m=micro:gut:digest:enz:${D.enz[6].key}`, pk, `enz:${D.enz[6].key}`],
    [`#m=micro:gut:digest:enz:${D.meal[3].key}`, sk, `enz:${D.meal[3].key}`],
    [`#m=micro:gut:digest:abs:${D.abs[2].key}`, pk, `abs:${D.abs[2].key}`],
    [`#m=micro:gut:digest:mod:${D.acidmod[3].key}`, mk, `mod:${D.acidmod[3].key}`],
    [`#m=micro:gut:digest:mod:${D.malabs[4].key}`, mk, `mod:${D.malabs[4].key}`],
  ];
  for (const [h, js, w] of L) { const r = await go(h, js); out.links[h] = r.s; if (r.s !== w || r.hash !== h || r.tab !== 'digest') bad(`derin bağlantı ${h}: ${J(r)}`); }
  const keys = [...['acid', 'enz', 'abs', 'phases', 'meal', 'acidmod', 'malabs'].flatMap(g => D[g].map(q => q.key)), null];
  for (const h of ['#m=micro:gut:digest:mod:%3Cimg%20src=x%3E', '#m=micro:gut:digest:%3Cimg%20src=x%3E', '#m=micro:gut:digest:enz:%3Csvg%20onload=alert(1)%3E', '#m=micro:gut:digest:acid:pepsin%22%3E%3Cb%3E']) {
    await ev(`location.hash = ${J(h)}; 1`); await sleep(1200);
    const x = await ev(`({ v: ${P}.state.view, p: ${P}.state.part, s: ${P}.state.step, m: ${P}.state.mod, img: document.querySelectorAll('#info img[src="x"], #labels img, #info svg[onload], #labels svg[onload], #info b b').length, tab: window.__anatomi.micro.tab() })`);
    out.links[h] = x;
    if (x.img || x.tab !== 'digest' || ![x.p, x.s, x.m].every(q => keys.includes(q))) bad(`XSS sondası ${h}: ${J(x)}`);   // bilinmeyen anahtar yok sayılır
  }
  await ev(`location.hash = '#m=micro:gut:digest'; 1`); await sleep(1500);
  await ev(`(() => { document.querySelector('#info [data-dgv="acid"]')?.click(); return 1; })()`); await sleep(800);
  await partOff(); await stepOff();
  await ev(`${P}.seek(1.2)`);
}

// ---------------- panel taşması (ve İngilizce arayüzde Türkçe metin) ----------------
const OV = { n: 0, trHits: 0, trSeen: new Set() };
const note = (where, r) => { if (r.info > 0 || r.page > 0 || r.wide.length) bad(`taşma ${where}: ${J(r)}`); };
const openAll = () => ev(`(() => { document.querySelectorAll('#info details').forEach(d => { d.open = true; }); return 1; })()`);
async function measure(where) {
  await openAll(); note(where, await ev(OVERFLOW)); OV.n++;
  const s = await ev(`document.querySelectorAll('#info svg sub').length`); if (s) bad(`SVG içinde <sub> (${where})`);
  if (EN) { const t = await ev(TRSCAN); if (t.length) OV.trHits++; for (const x of t) if (!OV.trSeen.has(x)) { OV.trSeen.add(x); bad(`Türkçe arayüz metni (${where}): ${x}`); } }
}
const clipped = async where => { const cl = await ev(`[...document.querySelectorAll('#info .ch-views button, #info .ch-mods button, #info .htabs button, #info .hc-ctl button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent)`); if (cl.length) bad(`kırpılan düğme yazısı (${where}): ${cl.join(', ')}`); };
const itemsOv = async (where, keys) => { for (const k of keys) { await ev(`(() => { const e = document.querySelector('#info .mk-item[data-dgp="${k}"]'); if (e && !e.classList.contains('on')) e.click(); return 1; })()`); await sleep(110); await measure(`${where}.${k}`); } };
const stepsOv = async (where, list) => { for (const x of list) { if ((await st()).step !== x.key) { await tap(`#info .ch-steps li[data-dgs="${x.key}"]`); await sleep(120); } await measure(`${where} ${x.key}`); } await stepOff(); };
async function secOverflow(v) {
  const n0 = OV.n;
  await setView(v); await partOff(); await stepOff(); await measure(v); await clipped(v);
  if (v === 'mod') {
    for (const M of [...D.acidmod, ...D.malabs]) {
      await ev(`(() => { const b = document.querySelector('#info [data-dgm="${M.key}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(160); await measure(`mod ${M.key}`);
      const tg = await ev(`[...document.querySelectorAll('#info .ch-card .bl-chip[data-dgp]')].map(b => b.dataset.dgp)`);
      for (const t of tg) { await ev(`(() => { const b = document.querySelector('#info .ch-card .bl-chip[data-dgp="${t}"]'); if (b && !b.classList.contains('on')) b.click(); return 1; })()`); await sleep(120); await measure(`mod ${M.key}.${t}`); }
    }
    await clipped('mod (etki)');
    // oynat / durdur düğmesinin iki durumu
    await tap('#info [data-dga="play"]'); await sleep(200); await measure('mod oynat'); await tap('#info [data-dga="play"]'); await sleep(200);
    await ev(`(() => { document.querySelector('#info [data-dgm].on')?.click(); return 1; })()`); await sleep(300);
  } else {
    await itemsOv(v, D[v].map(x => x.key)); await partOff();
    if (v === 'acid') await stepsOv(v, D.phases);
    if (v === 'enz') await stepsOv(v, D.meal);
  }
  out.overflow[v] = OV.n - n0;
}

// ---------------- çalıştırma: bölüm bölüm; Vite sayfayı yenilerse (başka bir kaynak dosya değişti) yalnız o bölüm baştan ----------------
const SECTIONS = [['görünümler', secViews], ['Magensäure', secAcid], ['Verdauung', secEnz], ['Resorption', secAbs], ['Einflüsse', secMod], ['dar ekran', secNarrow],
  ['derin bağlantılar', secLinks], ['taşma acid', () => secOverflow('acid')], ['taşma enz', () => secOverflow('enz')], ['taşma abs', () => secOverflow('abs')], ['taşma mod', () => secOverflow('mod')]];
for (const [name, fn] of SECTIONS) {
  for (let attempt = 1; ; attempt++) {
    const keep = out.problems.length, trKeep = new Set(OV.trSeen), nKeep = OV.n, hKeep = OV.trHits;
    try {
      await ensure(); await fn();
      if (!(await ev(`window.__digestMark === ${mark}`).catch(() => false))) throw new Error('sayfa yenilendi');
      errs.push(...c.errors()); c.events.length = 0;
      break;
    } catch (e) {
      out.problems.length = keep; OV.trSeen = trKeep; OV.n = nKeep; OV.trHits = hKeep;   // yarım kalan denemenin bulguları sayılmaz
      if (attempt >= 5) { bad(`${name}: sınama tamamlanamadı: ${String(e.message).slice(0, 200)}`); break; }
      console.error(`${name} deneme ${attempt}: ${String(e.message).slice(0, 300)} -> yeniden`);
    }
  }
}
if (EN) out.overflow.trStates = OV.trHits;
out.overflow.states = OV.n;
out.errors = errs.filter(e => !/setPointerCapture/.test(e) && !/\[vite\]|WebSocket|Failed to fetch dynamically/.test(e)).slice(0, 10);
if (out.errors.length) bad(`konsol hatası: ${out.errors.length}`);
console.log(JSON.stringify(out, null, 1));
if (W && H) await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
