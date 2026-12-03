// İlk açılış rehberi (tutorial, 2026-12-03; görev: data/work/i18n/ARCH-EN-UI.md, D bölümü). Profili gezen yabancı bir
// ziyaretçi siteyi ilk açtığında uygulamayı bir dakikada anlasın: koyu yarı saydam örtü, vurgulanan öğenin çevresinde
// boşluk (spotlight) ve yanında baloncuk (başlık, 1-3 kısa cümle, Back / Next / Done, Skip, adım sayacı).
// Sözleşme:
//  - initTutorial({ ui, actions, state, model, hadHash }) main.js'in boot() sonunda bir kez çağrılır (iskelet yüklendikten,
//    başlangıç bağlantısı uygulanmaya başladıktan sonra). Dönen nesne: { start(step = 0), stop(), active(), steps, seen() }
//    ve ek olarak index(), next(), back() (window.__anatomi.tutorial; testler bunu kullanır). steps: adım kimlikleri.
//  - Metinler uilang.js tx(tr, en) ile iki dilde; adlar ARCH-EN-UI.md sözlüğünden.
// Kurallar:
//  - Kendiliğinden yalnız şu durumda başlar: rehber bu cihazda hiç görülmedi ('anatomi3d.tutorial.v1'), cihazda uygulamanın
//    başka bir kaydı yok (uilang.js'deki kural; uilang'in ve rehberin kendi kaydı sayılmaz: eski kullanıcılar rahatsız
//    edilmez) ve açılış adresi derin bağlantı değil (hadHash false ve modül değerlendirilirken adreste # yoktu: kişisel
//    bağlantıyı welcome-ui.js boot bitmeden adresten siler). Cihaz kaydı ve adres bu modül değerlendirilirken okunur:
//    main.js onu uilang.js'den hemen sonra içe aktarır, yani öteki modüller depolamaya yazmadan önce.
//    Derin bağlantıyla gelen yeni ziyaretçiye bir kez küçük bir bildirim ("New here? Take the 1-minute tour"); kişisel
//    bağlantıda (#g= / #k=) yok (karşılama akışı kendi kartını gösterir).
//  - Kayıt değerleri: 'shown' (başladı), 'done' (sonuna kadar), 'skipped' (Skip / Esc), 'offered' (yalnız bildirim
//    gösterildi; görülmüş sayılmaz). Dil değişince (ilk adımdaki English | Türkçe) sayfa yeniden yüklenir ve rehber
//    aynı adımdan sürer (sessionStorage 'anatomi3d.tutorial.resume').
//  - Elle başlatma: Araçlar'daki "Tutorial" düğmesi (burada eklenir, Deneme sınavı satırının üstüne), Hakkında'daki
//    bağlantı ve aramanın hızlı görünümü (ui.js; ikisi de window.__anatomi.tutorial.start() çağırır). start() açık
//    Hakkında penceresini ve arama listesini kapatır, açık çalışma modundan çıkar, yüklemeyi bekleyen isteği iptal eder.
//  - Sınıf adları 'tut-' ile başlar ('tt-' Präparat-Testat'ındır: testat.js).
//  - Sayfa altta kullanılabilir kalır (örtü tıklamaları geçirir: model döndürülebilir). Bir çalışma modu ya da bir pencere
//    (dialog) açılırsa rehber kapanır. Vurgulanan öğe görünmüyorsa adım paneli açar (dar ekranda sol çekmece) ya da
//    baloncuğu ortada gösterir; görünmeyen bir öğe vurgulanmaz. Pencere boyutu ve panel kaydırması değişince yeniden yerleşir.
//  - Klavye: → ileri, ← geri, Esc kapatır (Skip gibi), baloncukta Enter ileri; odak baloncukta (role="dialog", aria-live).
//  - "Click a structure" adımı sağ femuru gerçekten seçer (kamera oynamaz); adımdan çıkınca ve rehber kapanınca seçim
//    kullanıcı başka bir şey seçmediyse bırakılır, kapanışta kamera başa alınır (açık mod ya da kullanıcının seçimi varsa
//    dokunulmaz).
import './tutorial.css';
import { tx, uiLang, setUiLang, UI_KEY } from './uilang.js';

export const TUT_KEY = 'anatomi3d.tutorial.v1';
const RESUME_KEY = 'anatomi3d.tutorial.resume';
const SEEN = new Set(['shown', 'done', 'skipped']);

// Cihazın ilk açılış durumu (modül değerlendirilirken bir kez)
// hash: açılış adresinin parçası; kişisel bağlantı (#g= / #k=) welcome-ui.js tarafından boot bitmeden adresten silinir,
// main.js'in hadHash'i onu göremez: burada (modül değerlendirilirken) okunur.
const boot = (() => {
  const o = { store: false, fresh: false, val: null, hash: '' };
  try { o.hash = String(location.hash || ''); } catch { /* adres yok */ }
  try {
    o.val = localStorage.getItem(TUT_KEY);
    o.fresh = true;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('anatomi3d.') && k !== UI_KEY && k !== TUT_KEY) { o.fresh = false; break; }
    }
    // depolama yazılabilir mi (yazılamıyorsa her açılış "ilk" olurdu: o zaman kendiliğinden başlamaz)
    localStorage.setItem('__a3d_probe', '1'); localStorage.removeItem('__a3d_probe');
    o.store = true;
  } catch { /* depolama yok: rehber yalnız elle */ }
  return o;
})();
const readVal = () => { try { return localStorage.getItem(TUT_KEY); } catch { return boot.val; } };
const writeVal = v => { try { localStorage.setItem(TUT_KEY, v); } catch { /* yalnız bu oturum */ } };

// main.js'teki çekmece sorgusu (dar ekran ya da yatay telefon: sol panel geçici bir çekmecedir)
const DRAWER_MQ = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 520px) and (min-width: 600px)');
const COARSE_MQ = matchMedia('(pointer: coarse)');
const drawer = () => DRAWER_MQ.matches;
const touch = () => COARSE_MQ.matches;
const $ = s => document.querySelector(s);
const panelOpen = () => document.body.classList.contains('panel-open');
const dialogOpen = () => !!document.querySelector('dialog[open]');

// Bir öğenin ekranda görünen dikdörtgeni (kaydırılan ve kırpan atalarıyla kesişim); görünmüyorsa null
function visRect(el) {
  if (!el || !el.isConnected) return null;
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  let L = r.left, T = r.top, R = r.right, B = r.bottom;
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const ps = getComputedStyle(p);
    if (ps.display === 'none') return null;
    if (ps.overflowX !== 'visible' || ps.overflowY !== 'visible') {
      const q = p.getBoundingClientRect();
      L = Math.max(L, q.left); T = Math.max(T, q.top); R = Math.min(R, q.right); B = Math.min(B, q.bottom);
    }
  }
  L = Math.max(L, 0); T = Math.max(T, 0); R = Math.min(R, innerWidth); B = Math.min(B, innerHeight);
  return R - L >= 4 && B - T >= 4 ? { left: L, top: T, right: R, bottom: B } : null;
}
const union = rs => rs.length ? { left: Math.min(...rs.map(r => r.left)), top: Math.min(...rs.map(r => r.top)), right: Math.max(...rs.map(r => r.right)), bottom: Math.max(...rs.map(r => r.bottom)) } : null;
const pad = (r, p) => ({ left: Math.max(0, r.left - p), top: Math.max(0, r.top - p), right: Math.min(innerWidth, r.right + p), bottom: Math.min(innerHeight, r.bottom + p) });
const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

// ---------- adımlar ----------
// targets(ctx): vurgulanacaklar; her biri seçici, seçici dizisi (birleşik dikdörtgen) ya da dikdörtgen döndüren işlev.
// İlki baloncuğun yerleştiği hedeftir. panel: hedef sol paneldedir (dar ekranda çekmece açılır, hedef görünür kaydırılır).
// at: 'center' baloncuk hedeften bağımsız ortada; hedef yoksa where ('center' | 'bottom') geçerli. dim: örtünün koyuluğu.
const b = s => `<b>${s}</b>`;
const STEPS = [
  {
    id: 'welcome', at: 'center',
    targets: () => ['#lang-btn'],
    title: () => tx("Anatomi 3D'ye hoş geldin", 'Welcome to Anatomi 3D'),
    body: () => [
      tx('Tıp öğrencileri için ücretsiz bir 3B anatomi atlası. Bu kısa tanıtım yaklaşık bir dakika sürer.', 'A free 3D anatomy atlas for medical students. This short tour takes about a minute.'),
      { note: tx('Çalışma içeriği Almanca okuyan bir tıp öğrencisi için yazıldı: Almanca ve Latince terimler, Türkçe açıklamalar.', 'Study content is written for a German-speaking medical student: German and Latin terms with Turkish explanations. English explanations are being added step by step.') },
    ],
    lang: true,
  },
  {
    id: 'move', where: 'bottom', dim: 0.3,
    targets: () => ['#views'],
    title: () => tx('Modeli hareket ettir', 'Move the model'),
    body: () => [
      touch() ? tx('Tek parmakla sürükleyerek döndür; iki parmakla yakınlaştır ve kaydır.', 'Drag with one finger to rotate; pinch to zoom and drag with two fingers to pan.')
        : tx('Döndürmek için sürükle, yakınlaştırmak için tekerleği çevir, kaydırmak için sağ tuşla sürükle.', 'Drag to rotate, scroll to zoom, right-drag to pan.'),
      visRect($('#views')) ? tx(`${b('Ön')}, ${b('Arka')} ve ${b('Tümü')} hazır görünümlere götürür.`, `${b('Front')}, ${b('Back')} and ${b('All')} jump to standard views.`)
        : drawer() ? tx(`Hazır görünümler (${b('Ön')}, ${b('Arka')}, ${b('Tümü')}) ≡ menüsünde, Araçlar altında.`, `Standard views (${b('Front')}, ${b('Back')}, ${b('All')}) are in the ≡ menu under Tools.`)
          : tx(`Hazır görünümler (${b('Ön')}, ${b('Arka')}, ${b('Tümü')}) Araçlar altında.`, `Standard views (${b('Front')}, ${b('Back')}, ${b('All')}) are under Tools.`),
    ],
  },
  {
    id: 'systems',
    targets: () => ['#modes'],
    title: () => tx('Bir sistem seç', 'Pick a system'),
    body: () => [
      tx(`Tıklamanın neyi seçeceğini buradan belirle: ${b('Kemik')}, ${b('Kas')}, ${b('Sinir')}, ${b('Damar')}, ${b('Organ')} ya da ${b('Eklem')}.`,
        `Choose what a click selects: ${b('Bone')}, ${b('Muscle')}, ${b('Nerve')}, ${b('Vessel')}, ${b('Organ')} or ${b('Joint')}.`),
      touch() ? tx('Seçilen sistem görünür olur.', 'The chosen system is shown.')
        : tx(`Seçilen sistem görünür olur; ${b('1–6')} tuşları da aynı işi yapar.`, `The chosen system is shown; keys ${b('1–6')} do the same.`),
    ],
  },
  {
    id: 'layers', panel: true,
    targets: () => (drawer() ? ['#layers', '#panel-btn'] : ['#layers']),
    title: () => tx('Katmanlar', 'Layers'),
    body: () => [
      tx(`Her sistemi ${b('Göster')}, ${b('Saydam')} ya da ${b('Gizle')} yap; alt katmanları kutucuklarla aç ya da kapat.`,
        `Set each system to ${b('Show')}, ${b('Transparent')} or ${b('Hide')}, and tick the boxes to toggle sub-layers.`),
      ...(drawer() ? [tx(`Dar ekranda katmanlar ${b('≡')} menüsünde.`, `On small screens, layers live in the ${b('≡')} menu.`)] : []),
    ],
  },
  {
    id: 'card',
    targets: ctx => ['#right', () => ctx.femurRect()],
    enter: ctx => ctx.selectFemur(),
    leave: ctx => ctx.releaseFemur(),
    title: () => (touch() ? tx('Bir yapıya dokun', 'Tap a structure') : tx('Bir yapıya tıkla', 'Click a structure')),
    body: ctx => [
      (touch() ? tx('Dokunduğun yapı seçilir ve kartı açılır: Latince, Almanca ve Türkçe adları.', 'Tapping a part selects it and opens its card with English, Latin and German names.')
        : tx('Tıkladığın yapı seçilir ve kartı açılır: Latince, Almanca ve Türkçe adları.', 'Clicking a part selects it and opens its card with English, Latin and German names.'))
        + (ctx.ours() ? ' ' + tx('Örnek: femur.', 'Here: the femur.') : ''),
      touch() ? tx(`Karttaki ${b('Gizle')} onu gizler, ${b('İzole et')} yalnız onu gösterir.`, `On the card, ${b('Hide')} hides it and ${b('Isolate')} shows it alone.`)
        : tx(`${b('H')} onu gizler, ${b('I')} yalnız onu gösterir (izole görünüm).`, `${b('H')} hides it, ${b('I')} isolates it (shows it alone).`),
    ],
  },
  {
    id: 'search',
    targets: () => ['#search-wrap'],
    title: () => tx('Ara', 'Search'),
    body: () => [
      tx('Her yapıyı Türkçe, Latince, Almanca ya da İngilizce adıyla bul; çalışma modları da burada çıkar.', 'Find any structure by its English, Latin, German or Turkish name. Study modes show up here too.'),
      ...(touch() ? [] : [tx(`Kısayol: ${b('S')}.`, `Shortcut: ${b('S')}.`)]),
    ],
  },
  {
    id: 'study', panel: true, scroll: 'start',
    targets: () => ['.study-block'],
    title: () => tx('Çalışma modları', 'Study modes'),
    body: () => [
      tx(`${b('Araçlar › Çalışma modları')} rehberli dersler açar: Kalp, Beyin, Hareket, Patoloji, Mikro (histoloji) ve dahası.`,
        `${b('Tools › Study modes')} opens guided lessons: Heart, Brain, Movement, Pathology cases, Micro (histology) and more.`),
    ],
  },
  {
    id: 'test', panel: true,
    targets: () => [['#exam-btn', '#testat-btn']],
    title: () => tx('Kendini sına', 'Test yourself'),
    body: () => [
      tx(`${b('Deneme sınavı')} ve ${b('Präparat-Testat')} seni konular arasında sınar; her çalışma modunun da bir ${b('Test')} sekmesi var.`,
        `${b('Mock exam')} and ${b('Präparat-Testat')} quiz you across topics, and every study mode has a ${b('Test')} tab. Questions are in German or Turkish.`),
      tx('İlerleme yalnız bu cihazda saklanır; hesap gerekmez.', 'Progress is saved on this device only; no account needed.'),
    ],
  },
  {
    id: 'done', panel: true,
    targets: () => ['#tutorial-btn'],
    title: () => tx('Hazırsın', "You're all set"),
    body: () => [
      drawer() ? tx(`Bu tanıtımı istediğin zaman ${b('≡ › Araçlar › Rehber')} ile yeniden açabilirsin. İyi çalışmalar!`, `Reopen this tour anytime from ${b('≡ › Tools › Tutorial')}. Enjoy exploring!`)
        : tx(`Bu tanıtımı istediğin zaman ${b('Araçlar › Rehber')} ile yeniden açabilirsin. İyi çalışmalar!`, `Reopen this tour anytime from ${b('Tools › Tutorial')}. Enjoy exploring!`),
    ],
  },
];

export function initTutorial({ actions, state, model, hadHash = false } = {}) {
  let idx = -1, root = null, bubble = null, svgHoles = null, rings = null;
  let timer = null, raf = 0, openedPanel = false, prevFocus = null, lastSig = '';
  let femurId = null, femurOurs = false, offerEl = null;
  const modeOpen = () => { const t = state?.primary?.type; return !!t && !['item', 'group', 'multi'].includes(t); };

  // ---------- "Click a structure": sağ femur ----------
  const femurRec = () => {
    const l = model?.list || [];
    return l.find(r => r.s === 'bone' && r.n === 'Femur' && r.sd === 'r' && !r.x) || l.find(r => r.s === 'bone' && r.n === 'Femur') || null;
  };
  const ownsSelection = () => !!femurId && state?.primary?.type === 'item' && state.primary.id === femurId && state.selected?.size === 1;
  const ctx = {
    selectFemur() {
      femurOurs = false;
      if (state?.selected?.size) return;   // kullanıcının kendi seçimi varsa onun kartı gösterilir
      const r = femurRec(); if (!r) return;
      femurId = r.id;
      try { actions.selectItem(r.id, { focus: false }); femurOurs = ownsSelection() || !r.mesh; } catch (err) { console.warn('tutorial: femur', err); }
    },
    releaseFemur() {
      if (femurOurs && ownsSelection()) { try { actions.clearSelection(); } catch { /* yok */ } }
      femurOurs = false;
    },
    ours: () => femurOurs,
    // femurun ekrandaki dikdörtgeni (sınır kutusunun köşeleri kameraya izdüşürülür)
    femurRect() {
      const r = femurId && femurOurs ? model.items.get(femurId) : null;
      const cam = model?.stage?.camera;
      if (!r?.mesh || !r.vis || !cam) return null;
      const box = model.boundsOf([r]);
      if (!box || box.isEmpty?.()) return null;
      const cr = ($('#view') || document.body).getBoundingClientRect();
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let k = 0; k < 8; k++) {
        const v = box.min.clone().set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).project(cam);
        if (v.z > 1 || v.z < -1) return null;   // kameranın arkasında ya da kırpma düzleminin dışında
        const sx = cr.left + (v.x + 1) / 2 * cr.width, sy = cr.top + (1 - v.y) / 2 * cr.height;
        x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
      }
      const r2 = { left: Math.max(0, x0), top: Math.max(0, y0), right: Math.min(innerWidth, x1), bottom: Math.min(innerHeight, y1) };
      return r2.right - r2.left > 4 && r2.bottom - r2.top > 4 ? r2 : null;
    },
  };

  // ---------- Araçlar'daki düğme ----------
  (function addButton() {
    const tools = $('#tools');
    if (!tools || $('#tutorial-btn')) return;
    const row = document.createElement('div'); row.className = 'tool';
    const btn = document.createElement('button');
    btn.id = 'tutorial-btn'; btn.type = 'button'; btn.className = 'wide';
    btn.textContent = tx('Rehber', 'Tutorial');
    btn.title = tx('Uygulamanın 1 dakikalık tanıtımı', 'A 1-minute tour of the app');
    btn.addEventListener('click', e => { e.currentTarget.blur(); start(0); });
    row.appendChild(btn);
    const before = $('#exam-btn')?.closest('.tool');
    if (before && before.parentElement === tools) tools.insertBefore(row, before); else tools.appendChild(row);
  })();

  // ---------- DOM ----------
  function build() {
    root = document.createElement('div');
    root.className = 'tut-root';
    root.innerHTML = `<svg class="tut-dim" aria-hidden="true" focusable="false"><defs><mask id="tut-mask" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="100%" height="100%" fill="#fff"/><g class="tut-holes"></g></mask></defs><rect class="tut-shade" x="0" y="0" width="100%" height="100%" mask="url(#tut-mask)"/></svg><div class="tut-rings"></div>
      <div class="tut-bubble" role="dialog" aria-modal="false" aria-labelledby="tut-title" aria-describedby="tut-body" tabindex="-1">
        <div class="tut-live" aria-live="polite"><div class="tut-count"></div><h2 id="tut-title"></h2><div id="tut-body" class="tut-body"></div></div>
        <div class="tut-lang" hidden></div>
        <div class="tut-nav"><button type="button" class="tut-skip" data-tut="skip"></button><span class="tut-sp"></span><button type="button" class="tut-back" data-tut="back"></button><button type="button" class="tut-next" data-tut="next"></button></div>
      </div>`;
    document.body.appendChild(root);
    bubble = root.querySelector('.tut-bubble');
    svgHoles = root.querySelector('.tut-holes');
    rings = root.querySelector('.tut-rings');
    bubble.addEventListener('click', e => {
      const a = e.target.closest('[data-tut]')?.dataset.tut;
      if (a === 'next') next();
      else if (a === 'back') back();
      else if (a === 'skip') stop('skipped');
      const l = e.target.closest('[data-lang]')?.dataset.lang;
      if (l && l !== uiLang()) { try { sessionStorage.setItem(RESUME_KEY, String(Math.max(0, idx))); } catch { /* yalnız dil */ } setUiLang(l); }
    });
  }

  function render(s) {
    const n = STEPS.length, last = idx === n - 1;
    const count = bubble.querySelector('.tut-count');
    count.textContent = `${idx + 1} / ${n}`;
    count.setAttribute('aria-label', tx(`Adım ${idx + 1} / ${n}`, `Step ${idx + 1} of ${n}`));
    bubble.setAttribute('aria-label', tx('Rehber', 'Tutorial'));
    bubble.dataset.step = s.id;
    bubble.querySelector('#tut-title').textContent = s.title(ctx);
    bubble.querySelector('#tut-body').innerHTML = s.body(ctx).map(p => (typeof p === 'string' ? `<p>${p}</p>` : `<p class="tut-note">${p.note}</p>`)).join('');
    const lang = bubble.querySelector('.tut-lang');
    lang.hidden = !s.lang;
    if (s.lang) {
      const cur = uiLang();
      lang.innerHTML = `<span>${tx('Arayüz dili', 'Interface language')}</span><span class="tut-seg" role="group" aria-label="${tx('Arayüz dili', 'Interface language')}"><button type="button" data-lang="en" lang="en" aria-pressed="${cur === 'en'}">English</button><button type="button" data-lang="tr" lang="tr" aria-pressed="${cur === 'tr'}">Türkçe</button></span>`
        + ($('#lang-btn') ? `<small>${tx('Üstteki dil düğmesiyle de değiştirebilirsin.', 'You can also switch with the language button at the top.')}</small>` : '');
    }
    const skip = bubble.querySelector('.tut-skip'), bk = bubble.querySelector('.tut-back'), nx = bubble.querySelector('.tut-next');
    skip.textContent = tx('Atla', 'Skip'); skip.title = tx('Rehberi kapat (Esc)', 'Close the tour (Esc)'); skip.hidden = last;
    bk.textContent = tx('Geri', 'Back'); bk.hidden = idx === 0;
    nx.textContent = last ? tx('Bitti', 'Done') : tx('İleri', 'Next');
    root.style.setProperty('--tut-dim', String(s.dim ?? 0.62));
    bubble.style.visibility = 'hidden';   // ilk yerleşimden önce yanlış yerde görünmesin
  }

  // Adımın hedefleri (dikdörtgenler): ilk eleman yerleşim hedefi
  function holesOf(s) {
    const out = [];
    for (const t of s.targets(ctx) || []) {
      let r = null;
      if (typeof t === 'function') r = t();
      else if (Array.isArray(t)) r = union(t.map(q => visRect($(q))).filter(Boolean));
      else r = visRect($(t));
      if (r) out.push(pad(r, typeof t === 'function' ? 10 : 6));
    }
    return out;
  }

  // Panel adımı: dar ekranda çekmece açılır, hedef sol panelde görünür kaydırılır; panel adımı değilse rehberin açtığı
  // çekmece kapanır
  function ensurePanel(s) {
    const pb = $('#panel-btn');
    if (s.panel && drawer()) {
      if (!panelOpen() && pb) { pb.click(); openedPanel = true; }
    } else if (openedPanel && panelOpen() && drawer() && pb) { pb.click(); openedPanel = false; }
    if (s.panel) {
      for (const t of s.targets(ctx) || []) {
        const qs = Array.isArray(t) ? [...t].reverse() : typeof t === 'string' ? [t] : [];
        for (const q of qs) {
          const el = $(q); if (!el || !el.closest('#left')) continue;
          const tool = el.closest('.tool') && !el.classList.contains('study-block') ? el.closest('.tool') : el;
          try { tool.scrollIntoView({ block: s.scroll || 'nearest', inline: 'nearest' }); } catch { /* eski tarayıcı */ }
        }
      }
    }
  }

  function layout() {
    if (idx < 0 || !root) return;
    const s = STEPS[idx];
    const holes = holesOf(s);
    const W = innerWidth, H = innerHeight, m = 10, gap = 12;
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    const cx = x => Math.max(m, Math.min(W - bw - m, x)), cy = y => Math.max(m, Math.min(H - bh - m, y));
    let pos;
    const prim = s.at === 'center' ? null : holes[0];
    if (!prim) {
      const where = s.at || s.where || 'center';
      pos = where === 'bottom' ? { x: cx((W - bw) / 2), y: cy(H - bh - m - 6) } : { x: cx((W - bw) / 2), y: cy((H - bh) / 2) };
    } else {
      // aday yerler: hedefin altı, üstü, sağı, solu (ortalanmış ve kenara hizalı), birleşik hedefin çevresi, ekranın
      // altı / üstü / ortası. En az örten seçilir (hedefler tam, üst çubuk az ağırlıkla); eşitlikte sıradaki ilk.
      // sol paneldeki hedefte (çekmece değilken) baloncuk panelin sağına, 3B alana: panelin geri kalanı görünür kalsın
      const side = s.panel && !drawer() ? visRect($('#left')) : null;
      const soft = [visRect($('#topbar')), side].filter(Boolean);
      const cands = [];
      const add = (x, y) => cands.push({ x: cx(x), y: cy(y) });
      if (side) { add(side.right + gap, prim.top); add(side.right + gap, (prim.top + prim.bottom - bh) / 2); add(side.right + gap, prim.bottom - bh); }
      for (const T of [prim, union(holes)]) {
        const mx = (T.left + T.right) / 2, my = (T.top + T.bottom) / 2;
        add(mx - bw / 2, T.bottom + gap); add(mx - bw / 2, T.top - gap - bh); add(T.right + gap, my - bh / 2); add(T.left - gap - bw, my - bh / 2);
        add(T.left, T.bottom + gap); add(T.right - bw, T.bottom + gap); add(T.left, T.top - gap - bh); add(T.right - bw, T.top - gap - bh);
        add(T.right + gap, T.top); add(T.left - gap - bw, T.top); add(T.right + gap, T.bottom - bh); add(T.left - gap - bw, T.bottom - bh);
      }
      add((W - bw) / 2, H - bh - m); add((W - bw) / 2, m); add((W - bw) / 2, (H - bh) / 2);
      let best = null;
      for (const [i, c] of cands.entries()) {
        const box = { left: c.x, top: c.y, right: c.x + bw, bottom: c.y + bh };
        // hedeflerin örtülen payı (küçük bir hedefin tamamı, büyüğünün bir kenarından kötüdür), üst çubuğun örtülen alanı
        const hard = holes.reduce((a, h) => a + area(box, h) / Math.max(1, area(h, h)), 0), sft = soft.reduce((a, h) => a + area(box, h), 0);
        const score = Math.round(hard * 100) * 1e6 + Math.round(sft / 50) * 1e2 + i;
        if (!best || score < best.score) best = { ...c, score };
      }
      pos = best;
    }
    const sig = JSON.stringify([holes.map(h => [h.left, h.top, h.right, h.bottom].map(Math.round)), Math.round(pos.x), Math.round(pos.y), W, H]);
    if (sig === lastSig) return;
    lastSig = sig;
    svgHoles.innerHTML = holes.map(h => `<rect x="${h.left.toFixed(1)}" y="${h.top.toFixed(1)}" width="${(h.right - h.left).toFixed(1)}" height="${(h.bottom - h.top).toFixed(1)}" rx="10" ry="10" fill="#000"/>`).join('');
    rings.innerHTML = holes.map(h => `<div class="tut-ring" style="left:${h.left.toFixed(1)}px;top:${h.top.toFixed(1)}px;width:${(h.right - h.left).toFixed(1)}px;height:${(h.bottom - h.top).toFixed(1)}px"></div>`).join('');
    bubble.style.left = `${Math.round(pos.x)}px`;
    bubble.style.top = `${Math.round(pos.y)}px`;
    bubble.style.visibility = '';
    root.dataset.holes = String(holes.length);
  }
  // düzen değişince (çekmece açıldı, kart çizildi) iki kare sonra yeniden ölç
  const layoutSoon = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { layout(); raf = requestAnimationFrame(layout); }); };

  function go(i) {
    if (!root || i < 0 || i >= STEPS.length) return;
    const prev = STEPS[idx];
    if (prev && i !== idx) prev.leave?.(ctx);
    idx = i;
    const s = STEPS[i];
    s.enter?.(ctx);
    ensurePanel(s);
    render(s);
    lastSig = '';
    layout();
    layoutSoon();
    try { bubble.querySelector('.tut-next').focus({ preventScroll: true }); } catch { /* odak yok */ }
  }
  function next() { if (idx < 0) return; if (idx >= STEPS.length - 1) stop('done'); else go(idx + 1); }
  function back() { if (idx > 0) go(idx - 1); }

  // ---------- olaylar ----------
  function onKey(e) {
    if (idx < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t?.isContentEditable
      || (t instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'range'].includes(t.type))) return;
    if (t instanceof HTMLInputElement && t.type === 'range' && /^Arrow/.test(e.key)) return;
    let act = null;
    if (e.key === 'ArrowRight') act = next;
    else if (e.key === 'ArrowLeft') act = back;
    else if (e.key === 'Escape') act = () => stop('skipped');
    else if (e.key === 'Enter' && bubble?.contains(t) && !(t instanceof HTMLButtonElement)) act = next;
    if (!act) return;
    e.preventDefault(); e.stopPropagation();
    act();
  }
  const onResize = () => { if (idx >= 0) { ensurePanel(STEPS[idx]); render(STEPS[idx]); lastSig = ''; layout(); layoutSoon(); } };
  const onScroll = () => { if (idx >= 0) layoutSoon(); };
  function tick() {
    if (idx < 0) return;
    if (dialogOpen() || modeOpen()) { stop('closed'); return; }   // bir pencere ya da çalışma modu açıldı
    layout();
  }

  // ---------- başlat / kapat ----------
  function start(step = 0) {
    hideOffer();
    // Hakkında'daki bağlantıdan: pencere kapanır (öteki pencereler açıksa rehber başlamaz)
    for (const d of document.querySelectorAll('dialog[open]')) if (d.id === 'about' || d.id === 'doc') { try { d.close(); } catch { /* yok */ } }
    if (dialogOpen()) return false;
    const res = $('#results'); if (res && !res.hidden) res.hidden = true;
    if (document.activeElement?.id === 'search') document.activeElement.blur();
    if (modeOpen()) { try { actions.exitIsolate(); } catch { /* yok */ } if (modeOpen()) return false; }
    // yüklemeyi bekleyen bir istek (derin bağlantının çalışma modu, aramadan seçilen yapı) rehberin üstünde açılmasın:
    // setMode bekleyen isteği iptal eder (katmanlar ve seçim değişmez)
    try { if (state.layer?.[state.mode] !== 'hide') actions.setMode(state.mode, { keepLayers: true }); } catch { /* yok */ }
    if (drawer() && panelOpen()) $('#panel-btn')?.click();   // Araçlar'daki düğmeden: çekmece kapanır, adımlar kendisi açar
    const v = readVal(); if (v !== 'done' && v !== 'skipped') writeVal('shown');
    if (idx < 0) {
      prevFocus = document.activeElement;
      if (!root) build();
      window.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onResize);
      DRAWER_MQ.addEventListener?.('change', onResize);
      document.addEventListener('scroll', onScroll, true);
      timer = setInterval(tick, 250);
    }
    go(Math.max(0, Math.min(STEPS.length - 1, step | 0)));
    return true;
  }
  function stop(how = 'closed') {
    if (idx < 0) return;
    const s = STEPS[idx];
    idx = -1;
    try { s.leave?.(ctx); } catch { /* yok */ }
    clearInterval(timer); timer = null; cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    DRAWER_MQ.removeEventListener?.('change', onResize);
    document.removeEventListener('scroll', onScroll, true);
    root?.remove(); root = bubble = svgHoles = rings = null; lastSig = '';
    if (how === 'done' || how === 'skipped') writeVal(how);
    if (openedPanel && drawer() && panelOpen()) $('#panel-btn')?.click();
    openedPanel = false;
    // kamera başa (açık mod ya da kullanıcının kendi seçimi varsa dokunulmaz)
    if (how !== 'closed' && !modeOpen() && !state?.selected?.size) { try { actions.setView('home'); } catch { /* yok */ } }
    const pf = prevFocus; prevFocus = null;
    if (how !== 'closed' && pf?.isConnected && pf !== document.body && pf.id !== 'search' && pf.id !== 'tutorial-btn') { try { pf.focus({ preventScroll: true }); } catch { /* yok */ } }
    else if (how !== 'closed') { try { $('#view')?.focus({ preventScroll: true }); } catch { /* yok */ } }
  }

  // ---------- derin bağlantıyla gelen yeni ziyaretçiye bir kez: "New here? Take the 1-minute tour" ----------
  function hideOffer() { offerEl?.remove(); offerEl = null; }
  function showOffer() {
    hideOffer();
    offerEl = document.createElement('div');
    offerEl.className = 'tut-offer'; offerEl.setAttribute('role', 'status');
    offerEl.innerHTML = `<button type="button" class="tut-offer-go">${tx('Yeni misin? 1 dakikalık tanıtıma göz at', 'New here? Take the 1-minute tour')}</button><button type="button" class="tut-offer-x" aria-label="${tx('Kapat', 'Close')}" title="${tx('Kapat', 'Close')}">×</button>`;
    offerEl.querySelector('.tut-offer-go').addEventListener('click', () => start(0));
    offerEl.querySelector('.tut-offer-x').addEventListener('click', hideOffer);
    document.body.appendChild(offerEl);
    const el = offerEl; setTimeout(() => { if (offerEl === el) hideOffer(); }, 15000);
  }
  function offer() {
    if (!boot.store || !boot.fresh || SEEN.has(boot.val) || boot.val === 'offered') return;
    if (/(^#|&)(g|k)=/.test(boot.hash)) return;
    let tries = 0;
    const t = setInterval(() => {
      if (idx >= 0 || ++tries > 30) { clearInterval(t); return; }
      if (dialogOpen()) return;   // açılışta açılan pencere (ör. #m=exam) kapanınca
      clearInterval(t);
      writeVal('offered');
      showOffer();
    }, 2500);
  }

  // ---------- açılış ----------
  const later = (fn, ms) => {
    const run = () => setTimeout(fn, ms);
    if (document.visibilityState === 'hidden') document.addEventListener('visibilitychange', function once() { if (document.visibilityState !== 'hidden') { document.removeEventListener('visibilitychange', once); run(); } });
    else run();
  };
  const resume = (() => { try { const v = sessionStorage.getItem(RESUME_KEY); if (v != null) sessionStorage.removeItem(RESUME_KEY); return v; } catch { return null; } })();
  const deep = hadHash || boot.hash.length > 1;   // derin bağlantı ya da kişisel bağlantı
  if (resume != null) later(() => { if (!dialogOpen()) start(+resume || 0); }, 500);
  else if (!deep && boot.store && boot.fresh && !SEEN.has(boot.val)) later(() => { if (!dialogOpen() && !modeOpen() && idx < 0) start(0); }, 700);
  else if (deep) offer();

  return {
    start, stop: () => stop('skipped'), active: () => idx >= 0, steps: STEPS.map(s => s.id), seen: () => SEEN.has(readVal()),
    index: () => idx, next, back,
  };
}
