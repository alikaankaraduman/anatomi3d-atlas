// Präparat-Testat: Mikro modlarının gerçek preparat fotoğraflarından (kalp, prostat, beyin, böbrek, akciğer, karaciğer, sindirim kanalı;
// public/data/<organ>-slides.json) karışık tanıma testi, Histoloji Testat'ı gibi. Soru havuzu
// src/testat-pool.js: 's' işaretli yapı ("Welche Struktur ist markiert?"), 'p' preparatın kendisi ("Welches Präparat ist das?").
//  - Pencere deneme sınavı gibi 3B görünümün üstünde modal bir <dialog> (id testat); biçimleri sınavın .ex-* sınıflarıdır
//    (style.css ':is(#exam, #testat)'), fotoğraf ve halka .tt-*. Araçlar düğmesi #testat-btn, arama, #m=testat.
//  - Çalışma biçimi: her cevap hemen açıklanır (doğru şık, işaretin Türkçe açıklaması ya da preparatın tanıma ölçütleri),
//    progress.js'e kaydedilir (kimlikler 'p:…', testat-pool.js). Süre yok. "Fehler und neue" önce zayıf, sonra hiç
//    sorulmamış soruları alır. Ayarlar ve son 20 sonuç kullanıcı başına localStorage'da; süren test yalnız bellekte
//    (pencere kapanıp açılınca kaldığı yerden sürer, sayfa yenilenince biter: her cevap zaten kaydedildi).
//  - Fotoğraflar models/histo/ altındadır (service worker onları isteğe bağlı varlık sayar); yazar ve lisans satırı her
//    fotoğrafın altında. "Im Atlas öffnen" fotoğrafı bütün işaretleriyle kendi modunda açar (onLink, main.js).
//  - Dil: test dili (testlang.js; varsayılan Almanca). Arayüz metinleri bu dosyadaki iki dilli tabloda; yapı adları ve
//    preparat başlıkları veride yalnız Almanca, işaret açıklamaları yalnız Türkçe (lang="tr" ile gösterilir).
import { esc } from './text.js';
import { getLang, setLang, langSwitch } from './testlang.js';
import { record, weak, seen } from './progress.js';
import { shuffle } from './study.js';
import { ukey } from './users.js';
import { buildPool, distractors } from './testat-pool.js';

// organlar: veri dosyası ve fotoğrafın atlas bağlantısı (#m=…; basamak = fotoğrafın ilk basamağı). Havuzda sorusu olmayan
// organın (fotoğrafı henüz yok: veri dosyası boş liste; ya da dosyası yüklenemedi) başlangıç ekranında
// çipi çıkmaz; ayarlardaki organ listesi (S.org) bundan etkilenmez: fotoğrafları gelen organ kendiliğinden seçimdedir.
export const ORGANS = [
  { key: 'heart', url: 'data/heart-slides.json', de: 'Herz', tr: 'Kalp', link: (lv, k) => `heart:micro:${lv}:${k}` },
  { key: 'prostate', url: 'data/prostate-slides.json', de: 'Prostata', tr: 'Prostat', link: (lv, k) => `micro:prostate:${lv}:${k}` },
  { key: 'brain', url: 'data/brain-slides.json', de: 'Gehirn', tr: 'Beyin', link: (lv, k) => `brain:micro:${lv}:${k}` },
  { key: 'kidney', url: 'data/kidney-slides.json', de: 'Niere', tr: 'Böbrek', link: (lv, k) => `micro:kidney:${lv}:${k}` },
  { key: 'lung', url: 'data/lung-slides.json', de: 'Lunge', tr: 'Akciğer', link: (lv, k) => `micro:lung:${lv}:${k}` },
  { key: 'liver', url: 'data/liver-slides.json', de: 'Leber', tr: 'Karaciğer', link: (lv, k) => `micro:liver:${lv}:${k}` },
  { key: 'gut', url: 'data/gut-slides.json', de: 'Verdauungstrakt', tr: 'Sindirim', link: (lv, k) => `micro:gut:${lv}:${k}` },
];
const SET_KEY = ukey('anatomi3d.testat.v1');
const HIST_KEY = ukey('anatomi3d.testatHistory.v1');
const HIST_MAX = 20;
const COUNTS = [10, 20, 40, 0];   // 0: hepsi
const TYPES = ['s', 'p', 'mix'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const STR = {
  de: {
    title: 'Präparat-Testat', close: 'Schließen', closeEsc: 'Schließen (Esc)', loading: 'Präparate werden geladen…',
    intro: 'Echte histologische Fotos aus den Mikro-Modi (Herz, Prostata, Gehirn, Niere, Lunge, Leber, Verdauungstrakt): markierte Strukturen und ganze Präparate erkennen, wie im Histologie-Testat. Jede Antwort wird sofort aufgelöst und fließt in die Lernstatistik ein.',
    failed: 'Nicht geladen: {0}', organs: 'Organe', all: 'alle', none: 'keine', type: 'Fragetyp',
    't.s': 'Strukturen', 't.p': 'Präparate', 't.mix': 'Gemischt',
    'n.s': 'Ein Punkt auf dem Foto ist markiert: Welche Struktur ist das?', 'n.p': 'Foto ohne Markierung: Welches Präparat ist das?', 'n.mix': 'Beide Fragetypen gemischt.',
    count: 'Anzahl', countAll: 'Alle', src: 'Fragen', 'src.all': 'Alle', 'src.weak': 'Fehler und neue',
    'note.weak': '{0} falsch beantwortet und noch nicht sicher, {1} noch nie gefragt', 'note.all': '{0} Fragen in der Auswahl',
    sum: '{0} Fragen', sumNone: 'Keine Fragen in der Auswahl', start: 'Start', hist: 'Letzte Ergebnisse',
    resume: 'Laufender Test: Frage {0} von {1}', 'continue': 'Fortsetzen',
    'q.s': 'Welche Struktur ist markiert?', 'q.p': 'Welches Präparat ist das?', 'chip.s': 'Struktur', 'chip.p': 'Präparat',
    zoom: 'Lupe', 'zoom.title': 'Um die Markierung vergrößern (L)', stain: 'Färbung',
    ok: 'Richtig', bad: 'Falsch', right: 'Richtig ist: {0}', expl: 'Erläuterung (Türkisch)', feat: 'Erkennungsmerkmale', desc: 'Beschreibung des Fotos (Türkisch)',
    atlas: 'Im Atlas öffnen', 'atlas.title': 'Dieses Foto mit allen Markierungen im Mikro-Modus öffnen',
    next: 'Weiter', finish: 'Auswertung', quit: 'Beenden', 'quit.title': 'Test beenden und auswerten (nur beantwortete Fragen)',
    result: 'Ergebnis', score: '{0} von {1} richtig', wrong: 'Falsch beantwortet', given: 'Deine Antwort: {0}', allRight: 'Alles richtig.',
    retry: 'Fehler wiederholen', 'new': 'Neuer Test', keys: 'Tasten: 1–4 oder A–D antworten · Enter weiter · L Lupe · Esc schließen',
    photoAlt: 'Histologisches Foto', photoAltMark: 'Histologisches Foto mit markierter Stelle', photo: 'Foto',
  },
  tr: {
    title: 'Präparat-Testat', close: 'Kapat', closeEsc: 'Kapat (Esc)', loading: 'Preparatlar yükleniyor…',
    intro: 'Mikro modlarındaki gerçek histoloji fotoğrafları (kalp, prostat, beyin, böbrek, akciğer, karaciğer, sindirim kanalı): Histoloji Testat\'ındaki gibi işaretli yapıları ve preparatın kendisini tanı. Her cevap hemen açıklanır ve ilerleme kaydına girer.',
    failed: 'Yüklenemedi: {0}', organs: 'Organlar', all: 'hepsi', none: 'hiçbiri', type: 'Soru türü',
    't.s': 'Yapılar', 't.p': 'Preparatlar', 't.mix': 'Karışık',
    'n.s': 'Fotoğrafta bir nokta işaretli: bu hangi yapı?', 'n.p': 'İşaretsiz fotoğraf: bu hangi preparat?', 'n.mix': 'İki soru türü karışık.',
    count: 'Soru sayısı', countAll: 'Tümü', src: 'Sorular', 'src.all': 'Tümü', 'src.weak': 'Yanlışlar ve yeniler',
    'note.weak': '{0} yanlış cevaplanmış ve henüz oturmamış, {1} hiç sorulmamış', 'note.all': 'Seçimde {0} soru',
    sum: '{0} soru', sumNone: 'Seçimde soru yok', start: 'Başla', hist: 'Son sonuçlar',
    resume: 'Süren test: {1} sorudan {0}. soru', 'continue': 'Devam et',
    'q.s': 'İşaretli yapı hangisi?', 'q.p': 'Bu hangi preparat?', 'chip.s': 'Yapı', 'chip.p': 'Preparat',
    zoom: 'Büyüteç', 'zoom.title': 'İşaretin çevresini büyüt (L)', stain: 'Boyama',
    ok: 'Doğru', bad: 'Yanlış', right: 'Doğrusu: {0}', expl: 'Açıklama', feat: 'Tanıma ölçütleri (Almanca)', desc: 'Fotoğrafın açıklaması',
    atlas: 'Atlasta aç', 'atlas.title': 'Bu fotoğrafı bütün işaretleriyle Mikro modunda aç',
    next: 'Sonraki', finish: 'Sonuç', quit: 'Bitir', 'quit.title': 'Testi bitir ve sonucu göster (yalnız cevaplanan sorular)',
    result: 'Sonuç', score: '{1} sorudan {0} doğru', wrong: 'Yanlış cevaplananlar', given: 'Senin cevabın: {0}', allRight: 'Hepsi doğru.',
    retry: 'Yanlışları tekrarla', 'new': 'Yeni test', keys: 'Tuşlar: 1–4 ya da A–D cevap · Enter sonraki · L büyüteç · Esc kapat',
    photoAlt: 'Histoloji fotoğrafı', photoAltMark: 'İşaretli bir nokta olan histoloji fotoğrafı', photo: 'Fotoğraf',
  },
};
// arayüz metni o anki test dilinde ({0}, {1}: değerler; değerler HTML olarak eklenir, veri metnine esc uygulanır)
const L = (k, ...v) => String(STR[getLang()]?.[k] ?? STR.de[k] ?? k).replace(/\{(\d)\}/g, (_, i) => v[+i] ?? '');
const orgName = k => { const o = ORGANS.find(x => x.key === k); return o ? (getLang() === 'tr' ? o.tr : o.de) : k; };
const load = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch { return def; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yalnız bu oturum */ } };
const pc = (r, n) => (n ? Math.round((100 * r) / n) : 0);

// onToggle(): pencere açıldı ya da kapandı (adres #m=testat); onLink(m): fotoğrafı atlasta aç (#m=<m>)
export function createTestat({ onToggle, onLink } = {}) {
  let pool = null;            // buildPool sonucu (veri gelince)
  const failed = new Set();   // yüklenemeyen organlar
  let loading = null;
  function fetchAll() {
    if (pool && !failed.size) return Promise.resolve();
    return loading ||= Promise.all(ORGANS.map(o => fetch(o.url)
      .then(r => { if (r.status === 404) return { slides: [] }; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => { failed.delete(o.key); return { key: o.key, slides: Array.isArray(d?.slides) ? d.slides : [] }; })
      .catch(e => { console.warn('Preparat verisi yüklenemedi:', o.url, e); failed.add(o.key); return { key: o.key, slides: [] }; })))
      .then(list => { pool = buildPool(list); loading = null; });
  }

  // ayarlar
  const saved = load(SET_KEY, {});
  const S = {
    org: Array.isArray(saved.org) ? saved.org.filter(k => ORGANS.some(o => o.key === k)) : null,   // null: hepsi
    type: TYPES.includes(saved.type) ? saved.type : 'mix',
    n: COUNTS.includes(saved.n) ? saved.n : 20,
    src: saved.src === 'weak' ? 'weak' : 'all',
  };
  const saveSettings = () => store(SET_KEY, S);
  const history = () => { const h = load(HIST_KEY, []); return Array.isArray(h) ? h.filter(x => x && Number.isFinite(x.r) && Number.isFinite(x.n) && x.n > 0) : []; };

  // ---------- pencere ----------
  const dlg = document.createElement('dialog');
  dlg.id = 'testat'; dlg.tabIndex = -1;
  document.body.appendChild(dlg);
  let view = 'start';   // 'loading' | 'start' | 'run' | 'result'
  let run = null;       // { qs: [{ q, opts, ok, ans }], cur }
  let last = null;      // son biten test
  let zoom = false;
  let closing = false;

  function show() {
    render();
    if (!dlg.open) { dlg.showModal(); onToggle?.(); }
    dlg.focus({ preventScroll: true });
  }
  function hide() { if (dlg.open) { closing = true; dlg.close(); } onToggle?.(); }
  dlg.addEventListener('close', () => { if (closing) { closing = false; return; } onToggle?.(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); hide(); });

  async function open() {
    if (run && view === 'run') { show(); return; }   // süren teste dön
    if (view !== 'result') view = 'loading';
    show();
    await fetchAll();
    if (!dlg.open) return;
    if (view === 'loading') { view = 'start'; render(); }
  }

  // ---------- soru seçimi ----------
  const chosenOrg = () => new Set(S.org || ORGANS.map(o => o.key));
  // başlangıç ekranında çipi çıkan organlar: havuzda en az bir sorusu olanlar (soru türünden bağımsız)
  const shownOrg = () => ORGANS.filter(o => pool.some(q => q.organ === o.key));
  const inPool = (q, org = chosenOrg()) => org.has(q.organ) && (S.type === 'mix' || q.type === S.type);
  function draw() {
    const org = chosenOrg(), list = pool.filter(q => inPool(q, org));
    const qs = S.src === 'weak'
      ? [...shuffle(list.filter(q => weak(q.id))), ...shuffle(list.filter(q => !weak(q.id) && !seen(q.id)))]
      : shuffle([...list]);
    return S.n ? qs.slice(0, S.n) : qs;
  }
  function begin(qs) {
    if (!qs.length) return;
    run = { qs: qs.map(q => { const opts = shuffle([q.answer, ...distractors(q, pool, shuffle)]); return { q, opts, ok: opts.indexOf(q.answer), ans: null }; }), cur: 0 };
    view = 'run'; zoom = false; render();
  }
  const curQ = () => run.qs[run.cur];
  function answer(pos) {
    const x = curQ(); if (!x || x.ans != null || pos >= x.opts.length) return;
    x.ans = pos;
    record(x.q.id, pos === x.ok);
    render();
    reveal();
  }
  // geri bildirim alçak ekranda görünür alanın altında kalmasın
  function reveal() {
    const b = dlg.querySelector('.ex-body'), res = b?.querySelector('.qres'); if (!res) return;
    const br = b.getBoundingClientRect(), over = res.getBoundingClientRect().bottom + 60 - br.bottom;
    if (over > 0) b.scrollTop += over;
  }
  function next() {
    if (!run) return;
    if (run.cur < run.qs.length - 1) { run.cur++; zoom = false; render(); dlg.querySelector('.ex-body')?.scrollTo(0, 0); }
    else finish();
  }
  function finish() {
    if (!run) return;
    const done = run.qs.filter(x => x.ans != null);
    run = null;
    if (!done.length) { view = 'start'; render(); return; }
    const right = done.filter(x => x.ans === x.ok).length;
    last = { qs: done, right };
    const h = history(); h.push({ d: Date.now(), r: right, n: done.length, t: S.type });
    store(HIST_KEY, h.slice(-HIST_MAX));
    view = 'result'; render();
    dlg.querySelector('.ex-body')?.scrollTo(0, 0);
  }

  // ---------- çizim ----------
  const seg = (key, list, cur) => `<div class="seg ex-seg">${list.map(([v, t]) => `<button data-set="${key}" data-v="${v}" class="${String(v) === String(cur) ? 'active' : ''}">${t}</button>`).join('')}</div>`;
  const closeX = () => `<button class="ex-x" data-a="close" aria-label="${L('close')}" title="${L('closeEsc')}">×</button>`;
  const head = title => `<header class="ex-head"><h2>${title}</h2>${langSwitch('ex-lang')}${closeX()}</header>`;
  function startHTML() {
    const org = chosenOrg();
    const byType = q => S.type === 'mix' || q.type === S.type;
    const list = pool.filter(q => inPool(q, org));
    const nWeak = list.filter(q => weak(q.id)).length, nNew = list.filter(q => !weak(q.id) && !seen(q.id)).length;
    const avail = S.src === 'weak' ? nWeak + nNew : list.length;
    const n = S.n ? Math.min(S.n, avail) : avail;
    const h = history();
    const fail = [...failed].map(orgName);
    return `${head(L('title'))}
      <div class="ex-body">
        <p class="ex-intro">${L('intro')}</p>
        ${run ? `<div class="ex-resume" role="status"><span>${L('resume', run.cur + 1, run.qs.length)}</span><button class="ex-primary" data-a="resume">${L('continue')}</button></div>` : ''}
        ${fail.length ? `<div class="ex-err" role="alert">${L('failed', esc(fail.join(', ')))}</div>` : ''}
        <section><div class="ex-lbl">${L('organs')} <span class="ex-links"><button data-a="all">${L('all')}</button> / <button data-a="none">${L('none')}</button></span></div>
          <div class="ex-chips">${shownOrg().map(o => `<button class="ex-chip${org.has(o.key) ? ' on' : ''}" data-org="${o.key}" aria-pressed="${org.has(o.key)}">${esc(orgName(o.key))} <small>${pool.filter(q => q.organ === o.key && byType(q)).length}</small></button>`).join('')}</div></section>
        <section><div class="ex-lbl">${L('type')}</div>${seg('type', TYPES.map(t => [t, L('t.' + t)]), S.type)}<div class="ex-note">${L('n.' + S.type)}</div></section>
        <section><div class="ex-lbl">${L('count')}</div>${seg('n', COUNTS.map(c => [c, c || L('countAll')]), S.n)}</section>
        <section><div class="ex-lbl">${L('src')}</div>${seg('src', [['all', L('src.all')], ['weak', L('src.weak')]], S.src)}
          <div class="ex-note">${S.src === 'weak' ? L('note.weak', nWeak, nNew) : L('note.all', list.length)}</div></section>
        ${h.length ? `<section class="ex-hist"><div class="ex-lbl">${L('hist')}</div><ul>${h.slice(-5).reverse().map(x => `<li><span>${esc(dt(x.d))}</span><span class="ex-hs">${L('t.' + (TYPES.includes(x.t) ? x.t : 'mix'))}</span><b>${x.r}/${x.n} · ${pc(x.r, x.n)} %</b><span></span></li>`).join('')}</ul></section>` : ''}
      </div>
      <footer class="ex-foot">
        <span class="ex-sum">${n ? L('sum', n) : L('sumNone')}</span>
        <button class="ex-primary" data-a="start"${n ? '' : ' disabled'}>${L('start')}</button>
      </footer>`;
  }
  function dt(t) {
    const loc = getLang() === 'de' ? 'de-DE' : 'tr-TR';
    try { return new Date(t).toLocaleDateString(loc, { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
  }
  const pct = v => (Math.round(v * 10000) / 100) + '%';
  function photoHTML(q, small = false) {
    const s = q.slide, m = q.type === 's' ? s.marks[q.mark] : null;
    const ar = s.w > 0 && s.h > 0 ? s.w / s.h : 1.5;
    const origin = m ? `${pct(m.x)} ${pct(m.y)}` : '50% 50%';
    return `<figure class="tt-fig${small ? ' small' : ''}">
      <div class="tt-photo${zoom && m && !small ? ' zoom' : ''}" style="--arn:${ar.toFixed(4)}"${m && !small ? ` title="${L('zoom.title')}"` : ''}>
        <div class="tt-pan" style="transform-origin:${origin}"><img src="${esc(s.file)}" alt="${m ? L('photoAltMark') : L('photoAlt')}" width="${s.w | 0}" height="${s.h | 0}" decoding="async" draggable="false"></div>
        ${m ? `<span class="tt-ring" style="left:${pct(m.x)};top:${pct(m.y)}" aria-hidden="true"></span>` : ''}
      </div>
      ${small ? '' : `<figcaption class="sl-credit">${L('photo')}: ${esc(s.credit || '')} · <a href="${esc(s.license_url || '#')}" target="_blank" rel="noopener noreferrer">${esc(s.license || '')}</a>${s.source ? ` · <a href="${esc(s.source)}" target="_blank" rel="noopener noreferrer">${/commons\.wikimedia\.org/.test(s.source) ? 'Wikimedia Commons' : 'Quelle'}</a>` : ''}${s.changed ? ` · ${esc(s.changed)}` : ''}</figcaption>`}
    </figure>`;
  }
  function feedbackHTML(x) {
    const q = x.q, s = q.slide, good = x.ans === x.ok;
    const res = `<div class="qres ${good ? 'ok' : 'bad'}">${good ? L('ok') : L('bad')}${good ? '' : ` · <span lang="de">${L('right', esc(q.full))}</span>`}${good && q.full !== q.answer ? ` · <span lang="de">${esc(q.full)}</span>` : ''}</div>`;
    const info = `<div class="tt-info" lang="de"><b>${esc(s.title_de || '')}</b>${[s.stain_de && `${L('stain')}: ${esc(s.stain_de)}`, s.mag && esc(s.mag)].filter(Boolean).map(t => ` · ${t}`).join('')} · ${esc(orgName(q.organ))}</div>`;
    let body = '';
    if (q.type === 's') {
      const m = s.marks[q.mark];
      if (m?.tr) body += `<div class="tip" lang="tr"><b>${L('expl')}:</b> ${esc(m.tr)}</div>`;
    } else {
      if (Array.isArray(s.diag_de) && s.diag_de.length) body += `<div class="tt-feat"><div class="ex-lbl">${L('feat')}</div><ul lang="de">${s.diag_de.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
      if (s.tr) body += `<details class="tt-desc"><summary>${L('desc')}</summary><p lang="tr">${esc(s.tr)}</p></details>`;
    }
    const org = ORGANS.find(o => o.key === q.organ), lv = Array.isArray(s.level) ? s.level[0] : s.level;
    const link = org && lv ? `<button class="ex-show tt-atlas" data-a="atlas" title="${L('atlas.title')}">${L('atlas')}</button>` : '';
    return res + info + body + link;
  }
  function runHTML() {
    const R = run, x = curQ(), q = x.q, n = R.qs.length, done = x.ans != null;
    const answered = R.qs.filter(z => z.ans != null), right = answered.filter(z => z.ans === z.ok).length;
    const opts = x.opts.map((t, i) => {
      const cls = done ? (i === x.ok ? ' ok' : i === x.ans ? ' bad' : ' dimmed') : '';
      return `<button class="ex-opt${cls}" data-opt="${i}"${done ? ' disabled' : ''}><b class="ex-key">${LETTERS[i]}</b><span lang="de">${esc(t)}</span></button>`;
    }).join('');
    const stain = q.type === 's' && q.slide.stain_de ? `<small lang="de">${L('stain')}: ${esc(q.slide.stain_de)}</small>` : '';
    const lastQ = R.cur === n - 1;
    return `
      <header class="ex-head ex-runhead">
        <span class="ex-count">${R.cur + 1} / ${n}</span>
        <span class="ex-time off" title="${L('ok')}">${right} / ${answered.length}</span>
        ${langSwitch('ex-lang')}
        <button class="ex-finish" data-a="quit" title="${L('quit.title')}">${L('quit')}</button>
        ${closeX()}
      </header>
      <div class="ex-bar" aria-hidden="true"><i style="width:${(100 * answered.length) / n}%"></i></div>
      <div class="ex-body tt-run">
        <div class="tt-left">
          <div class="ex-qchip"><span class="chip">${L('chip.' + q.type)}</span>${q.type === 's' ? `<span class="chip">${esc(orgName(q.organ))}</span>` : ''}${stain}
            ${q.type === 's' ? `<button class="tt-zoom${zoom ? ' on' : ''}" data-a="zoom" aria-pressed="${zoom}" title="${L('zoom.title')}">${L('zoom')}</button>` : ''}</div>
          ${photoHTML(q)}
        </div>
        <div class="tt-right">
          <p class="ex-q">${L('q.' + q.type)}</p>
          <div class="ex-opts">${opts}</div>
          ${done ? feedbackHTML(x) : ''}
        </div>
      </div>
      <footer class="ex-foot ex-runfoot">
        <div class="ex-navbtns"><button data-a="next" class="${done ? 'ex-primary' : ''}"${done ? '' : ' disabled'}>${lastQ ? L('finish') : L('next')}</button></div>
        <div class="ex-keys">${L('keys')}</div>
      </footer>`;
  }
  function resultHTML() {
    const R = last, n = R.qs.length, p = pc(R.right, n);
    const by = new Map();
    for (const x of R.qs) { const b = by.get(x.q.organ) || { r: 0, n: 0 }; b.n++; if (x.ans === x.ok) b.r++; by.set(x.q.organ, b); }
    const bars = ORGANS.filter(o => by.has(o.key)).map(o => { const b = by.get(o.key); return `<div class="ex-sbar"><div class="ex-sname"><span>${esc(orgName(o.key))}</span><b>${b.r} / ${b.n}</b></div><div class="ex-track"><i style="width:${(100 * b.r) / b.n}%"></i></div></div>`; }).join('');
    const wrong = R.qs.filter(x => x.ans !== x.ok);
    const items = wrong.map(x => `<li class="ex-ri bad tt-ri">${photoHTML(x.q, true)}<div><div class="ex-rih"><span class="chip">${L('chip.' + x.q.type)}</span><small>${esc(orgName(x.q.organ))}</small></div>
      <div class="ex-right" lang="de">${L('right', esc(x.q.full))}</div><div class="ex-given" lang="de">${L('given', esc(x.opts[x.ans]))}</div></div></li>`).join('');
    return `${head(L('result'))}
      <div class="ex-body">
        <div class="ex-score ${p >= 60 ? 'ok' : 'bad'}"><b>${L('score', R.right, n)}</b><span>${p} %</span></div>
        <div class="ex-sbars">${bars}</div>
        ${wrong.length ? `<div class="ex-lbl">${L('wrong')} (${wrong.length})</div><ul class="ex-list">${items}</ul>` : `<p class="ex-intro">${L('allRight')}</p>`}
      </div>
      <footer class="ex-foot">
        <span class="ex-sum"></span>
        ${wrong.length ? `<button data-a="retry">${L('retry')}</button>` : ''}
        <button class="ex-primary" data-a="new">${L('new')}</button>
      </footer>`;
  }
  function render() {
    dlg.lang = getLang();
    dlg.setAttribute('aria-label', L('title'));
    const keep = view === 'start' || view === 'result';
    const scroll = keep ? dlg.querySelector('.ex-body')?.scrollTop || 0 : 0;
    dlg.innerHTML = view === 'loading' || !pool
      ? `${head(L('title'))}<div class="ex-body ex-loading"><span class="spin"></span> ${L('loading')}</div>`
      : view === 'start' ? startHTML() : view === 'run' && run ? runHTML() : view === 'result' && last ? resultHTML() : startHTML();
    if (keep) { const b = dlg.querySelector('.ex-body'); if (b) b.scrollTop = scroll; }
    if (dlg.open && !dlg.contains(document.activeElement)) dlg.focus({ preventScroll: true });
  }
  function relang() { if (dlg.open) { const b = dlg.querySelector('.ex-body'), s = b?.scrollTop || 0; render(); const nb = dlg.querySelector('.ex-body'); if (nb) nb.scrollTop = s; } }

  // ---------- olaylar ----------
  dlg.addEventListener('click', e => {
    const ph = e.target.closest('.tt-photo');
    if (ph && view === 'run' && run && curQ().q.type === 's' && !ph.closest('.small')) { zoom = !zoom; render(); return; }
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.tlang) { const l = t.dataset.tlang; setLang(l); dlg.querySelector(`[data-tlang="${l}"]`)?.focus({ preventScroll: true }); return; }
    const d = t.dataset;
    if (d.set) { S[d.set] = d.set === 'n' ? +d.v : d.v; saveSettings(); render(); return; }
    if (d.org) {
      const cur = chosenOrg();
      if (cur.has(d.org)) cur.delete(d.org); else cur.add(d.org);
      // çipi görünen bütün organlar seçiliyse "hepsi" (null): çipi gizli organ (fotoğrafı henüz yok) listeden düşmez
      S.org = shownOrg().every(o => cur.has(o.key)) ? null : [...cur]; saveSettings(); render(); return;
    }
    if (d.opt != null) { answer(+d.opt); return; }
    switch (d.a) {
      case 'close': hide(); break;
      case 'all': S.org = null; saveSettings(); render(); break;
      case 'none': S.org = []; saveSettings(); render(); break;
      case 'start': begin(draw()); break;
      case 'resume': if (run) { view = 'run'; render(); } break;
      case 'zoom': zoom = !zoom; render(); break;
      case 'next': next(); break;
      case 'quit': finish(); break;
      case 'retry': if (last) begin(shuffle(last.qs.filter(x => x.ans !== x.ok).map(x => x.q))); break;
      case 'new': view = 'start'; render(); break;
      case 'atlas': {
        const q = curQ()?.q, org = q && ORGANS.find(o => o.key === q.organ), lv = q && (Array.isArray(q.slide.level) ? q.slide.level[0] : q.slide.level);
        if (!org || !lv) break;
        hide(); onLink?.(org.link(lv, q.slide.key));
        break;
      }
    }
  });
  // Klavye: pencere açıkken (yakalama evresinde); uygulamanın kısayolları açık bir dialog varken zaten susar
  document.addEventListener('keydown', e => {
    if (!dlg.open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(); return; }
    if (view !== 'run' || !run || e.ctrlKey || e.metaKey || e.altKey) return;
    const x = curQ(), k = e.key.toLowerCase();
    const pos = /^[1-9]$/.test(e.key) ? +e.key - 1 : ['a', 'b', 'c', 'd', 'e'].indexOf(k);
    if (pos >= 0 && pos < x.opts.length && x.ans == null) { e.preventDefault(); answer(pos); return; }
    if (k === 'l' && x.q.type === 's') { e.preventDefault(); zoom = !zoom; render(); return; }
    if ((e.key === 'Enter' || e.key === 'ArrowRight') && x.ans != null) {
      if (e.key === 'Enter' && e.target.closest?.('button:not([data-a="next"]), summary, a')) return;
      e.preventDefault(); next();
    }
  }, true);

  return {
    open, close: hide, isOpen: () => dlg.open, relang,
    // test API (tools/_qawork/swtest/testatcheck.mjs)
    get pool() { return pool; }, get run() { return run; }, get last() { return last; }, get view() { return view; }, settings: S,
    answer, next, finish, begin, draw, fetchAll, render,
  };
}
