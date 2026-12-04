// Arayüz: mod düğmeleri, katmanlar, yapı ağacı, bilgi paneli, arama, ipucu balonu.
import { cardHTML } from './muscles.js';
import { SYSTEMS, SYS_ORDER, SUBS, SUB_LABEL, SIDE, SEX, LAYER_STATES, titleName, subtitleName, headName, headIsLa, headOthers, compareNames, sortLength, fold, esc } from './text.js';
import { tx, isEn } from './uilang.js';
import { BLOCKS, BLOCK_SHORT } from './aanki.js';
import { known, structId, onChange as onProgress } from './progress.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
// Yapılar Latince adlarına göre doğal anatomik sırayla dizilir (Costa II, Costa X'dan önce); aynı adda sol önce.
const byName = (a, b) => compareNames(titleName(a), titleName(b)) || (a.sd || '').localeCompare(b.sd || '');
// Bir grubun içi: grubun kendi adını taşıyan yapı (ör. Nervus trigeminus grubunda sinirin gövdesi) en başta, sonra doğal sıra.
const ownFirst = own => (a, b) => (titleName(b) === own) - (titleName(a) === own) || byName(a, b);
// Fareyle üzerine gelince: tam ad (uzun adlar kesilebilir) ve diğer diller, alt alta.
const namesTip = o => esc([headName(o), ...headOthers(o)].join('\n'));
// Ad etiketi: Latince ise lang="la" (ekran okuyucular doğru okusun). İngilizce arayüzde İngilizce ad (sıra yine Latince).
const labelHTML = o => `<span class="label"${headIsLa(o) ? ' lang="la"' : ''} title="${namesTip(o)}">${esc(headName(o))}</span>`;
// "n yapı" (İngilizcede tekil / çoğul)
const nStruct = k => tx(`${k} yapı`, `${k} ${k === 1 ? 'structure' : 'structures'}`);

export function createUI({ state, model, actions }) {
  const el = {
    modes: $('#modes'), views: $('#views'), sex: $('#sex'), layers: $('#layers'), tree: $('#tree'), info: $('#info'),
    aanki: $('#aanki-tree'), treeView: $('#tree-view'),
    search: $('#search'), results: $('#results'), tooltip: $('#tooltip'),
    isolateBar: $('#isolate-bar'), peelTool: $('#peel-tool'), toast: $('#toast'), loading: $('#loading'), loadText: $('#load-text'), loadBar: $('#load-bar'),
  };

  // ---------- beden (kadın / erkek) ----------
  // Seçici yalnızca veride iki cinsiyetin de kendine özgü parçaları varsa görünür; işaretler (♂/♀) de öyle.
  const bothSexes = () => model.sexes?.has('m') && model.sexes?.has('f');
  el.sex.addEventListener('click', e => { const b = e.target.closest('button[data-sex]'); if (b) actions.setSex(b.dataset.sex); });
  const sexMark = x => (x && bothSexes() ? `<span class="sexmark" title="${tx(`${SEX[x].label} anatomisi`, `${SEX[x].label} anatomy`)}">${SEX[x].sign}</span>` : '');
  const sexAttr = x => (x && bothSexes() ? ` data-x="${x}"` : '');
  const sexCls = x => (x && bothSexes() && x !== state.sex ? ' othersex' : '');
  // Bir grubun bütün yapıları aynı cinsiyete özgüyse grup da o cinsiyetindir (ör. erkek üreme sistemi).
  const groupSex = new Map();
  const sexOfGroup = gi => {
    if (!groupSex.has(gi)) { const xs = new Set(model.groupItems(gi).map(r => r.x || '')); groupSex.set(gi, xs.size === 1 ? [...xs][0] : ''); }
    return groupSex.get(gi);
  };
  let toastTimer = 0;

  // ---------- mod ve görünüm ----------
  const modeTip = (s, i) => tx(`${SYSTEMS[s].label} seç (${i + 1})`, `Select ${SYSTEMS[s].label.toLowerCase()}s (${i + 1})`);
  el.modes.innerHTML = SYS_ORDER.map((s, i) => `<button data-mode="${s}" role="tab" title="${modeTip(s, i)}" data-title="${modeTip(s, i)}"><i class="dot ${s}"></i>${SYSTEMS[s].label}</button>`).join('');
  el.modes.addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) actions.setMode(b.dataset.mode); });
  const onView = e => { const b = e.target.closest('button[data-view]'); if (b) actions.setView(b.dataset.view); };
  el.views.addEventListener('click', onView);
  $('#views-tool')?.addEventListener('click', onView);   // dar ekranda Araçlar'daki kopya
  $('#exit-isolate').addEventListener('click', () => actions.exitIsolate());

  // ---------- katmanlar ----------
  function buildLayers() {
    const counts = {}; const subCounts = {};
    for (const r of model.list) { counts[r.s] = (counts[r.s] || 0) + 1; subCounts[r.sub] = (subCounts[r.sub] || 0) + 1; }
    el.layers.innerHTML = SYS_ORDER.map(s => `
      <div class="layer" data-sys="${s}">
        <div class="layer-head">
          <i class="dot ${s}"></i><span class="layer-name">${SYSTEMS[s].label}</span><span class="count">${counts[s] || 0}</span>
          <div class="seg tiny" data-layer="${s}">
            ${LAYER_STATES.map(([k, label]) => `<button data-st="${k}">${label}</button>`).join('')}
          </div>
        </div>
        <div class="subs">
          ${SUBS[s].map(([k, label]) => `<label><input type="checkbox" data-sub="${k}"><span>${label}</span><em>${subCounts[k] || 0}</em></label>`).join('')}
        </div>
      </div>`).join('');
    el.layers.addEventListener('click', e => {
      const b = e.target.closest('button[data-st]'); if (!b) return;
      actions.setLayer(b.parentElement.dataset.layer, b.dataset.st);
    });
    el.layers.addEventListener('change', e => { const c = e.target.closest('input[data-sub]'); if (c) actions.setSub(c.dataset.sub, c.checked); });
  }

  // ---------- yapı ağacı ----------
  const groupCount = new Map();
  const countOf = gi => { if (!groupCount.has(gi)) groupCount.set(gi, model.groupItems(gi).length); return groupCount.get(gi); };
  // Satırlar sonradan (dal açılınca) üretildiğinde de seçim vurgusu doğru olsun: markTree() ile aynı koşullar.
  const isSelLeaf = id => state.selected.size <= 400 && state.selected.has(id);
  const isSelGroup = gi => state.primary?.type === 'group' && state.primary.gi === gi;
  const leafHTML = r => `<div class="row leaf${isSelLeaf(r.id) ? ' sel' : ''}${sexCls(r.x)}" data-id="${r.id}"${sexAttr(r.x)}><span class="tw"></span>${labelHTML(r)}${sexMark(r.x)}${r.sd ? `<span class="side ${r.sd}">${SIDE[r.sd]}</span>` : ''}</div>`;
  const groupHTML = g => {
    const x = sexOfGroup(g.i);
    return `<div class="node" data-g="${g.i}"><div class="row group${isSelGroup(g.i) ? ' sel' : ''}${sexCls(x)}"${sexAttr(x)}><button class="tw" aria-label="${tx('Aç/kapat', 'Expand/collapse')}">▸</button>${labelHTML(g)}${sexMark(x)}<span class="count">${countOf(g.i)}</span></div><div class="kids" hidden></div></div>`;
  };

  function fillKids(node) {
    const kids = $(':scope > .kids', node); if (kids.dataset.done) return kids;
    let groups, items, own = null;
    if (node.dataset.sys) { groups = model.roots[node.dataset.sys].map(i => model.groups[i]); items = model.rootItems[node.dataset.sys]; }
    else { const g = model.groups[+node.dataset.g]; groups = g.kids.map(i => model.groups[i]); items = g.items; own = titleName(g); }
    // Alt gruplar ve yapılar tek listede doğal sırayla: Nervi craniales I–XII (V, VII, VIII alt grup), Costae spuriae
    // içinde Costa octava, nona, decima ve ardından Costae fluctuantes. Aynı adda önce grup.
    const cmp = ownFirst(own);
    const rows = [...groups, ...items].sort((a, b) => cmp(a, b) || ('id' in a) - ('id' in b));
    kids.innerHTML = rows.map(o => ('id' in o ? leafHTML(o) : groupHTML(o))).join('');
    kids.dataset.done = '1';
    return kids;
  }
  function setOpen(node, open) {
    const kids = fillKids(node); kids.hidden = !open;
    node.classList.toggle('open', open);
  }
  function buildTree() {
    el.tree.innerHTML = SYS_ORDER.map(s => `
      <div class="node sys" data-sys="${s}"><div class="row group"><button class="tw" aria-label="${tx('Aç/kapat', 'Expand/collapse')}">▸</button><i class="dot ${s}"></i><span class="label">${SYSTEMS[s].title}</span></div><div class="kids" hidden></div></div>`).join('');
    el.tree.addEventListener('click', e => {
      const row = e.target.closest('.row'); if (!row) return;
      if (row.classList.contains('leaf')) { actions.selectItem(row.dataset.id, { focus: true, additive: e.ctrlKey || e.shiftKey }); return; }
      const node = row.parentElement;
      if (e.target.closest('.tw') || node.dataset.sys) { setOpen(node, !node.classList.contains('open')); return; }
      setOpen(node, true);
      actions.selectGroup(+node.dataset.g, { focus: true });
    });
    el.tree.addEventListener('mouseover', e => { const row = e.target.closest('.row.leaf'); actions.hoverFromUI(row ? row.dataset.id : null); });
    el.tree.addEventListener('mouseleave', () => actions.hoverFromUI(null));
  }
  // Seçili parçayı ağaçta görünür kıl.
  function reveal(rec) {
    const sysNode = $(`.node.sys[data-sys="${rec.s}"]`, el.tree); if (!sysNode) return;
    setOpen(sysNode, true);
    if (rec.g >= 0) for (const g of model.groupPath(rec.g)) { const n = $(`.node[data-g="${g.i}"]`, el.tree); if (n) setOpen(n, true); }
    const leaf = $(`.leaf[data-id="${rec.id}"]`, el.tree);
    if (leaf) leaf.scrollIntoView({ block: 'nearest' });
  }
  function markTree() {
    for (const n of $$('.row.sel', el.tree)) n.classList.remove('sel');
    for (const n of $$('.row[data-x]', el.tree)) n.classList.toggle('othersex', n.dataset.x !== state.sex);   // karşı cinsiyetin yapıları soluk
    if (state.primary?.type === 'group') { const n = $(`.node[data-g="${state.primary.gi}"] > .row`, el.tree); n?.classList.add('sel'); }
    if (state.selected.size <= 400) for (const id of state.selected) $(`.leaf[data-id="${id}"]`, el.tree)?.classList.add('sel');
  }

  // ---------- Aanki görünümü ----------
  // Yapı ağacının ikinci görünümü: Aanki destesinin (Fachschaft Medizin Aachen) ÄBP öğrenme planındaki anatomi günleri
  // ve dönemlerin anatomi dersleri. Bir konuya tıklamak o konunun yapılarını izole eder (actions.selectTopic).
  let aanki = null, aankiSex = null;
  let muscles = null;   // kas kartları (muscles.js); yüklenince kas yapılarının kartında görünür
  const panels = {};   // başka modüllerin sağ panel içeriği (ör. kalp modu): tür -> { html(), click(e) }
  const TREE_KEY = 'anatomi3d.treeview';
  function setTreeView(v) {
    if (v === 'aanki' && !aanki) v = 'sys';
    el.tree.hidden = v !== 'sys'; el.aanki.hidden = v !== 'aanki';
    for (const b of $$('button[data-tv]', el.treeView)) { const on = b.dataset.tv === v; b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); }
    try { localStorage.setItem(TREE_KEY, v); } catch { /* özel pencere: yalnızca bu oturum */ }
  }
  el.treeView.addEventListener('click', e => { const b = e.target.closest('button[data-tv]'); if (b) { setTreeView(b.dataset.tv); b.blur(); } });
  const sexOkRec = r => !r.x || r.x === state.sex;
  // kalp konularında kalp modunun hangi bölümüyle açılacağı (koroner dersi koronerlerle, topografi kapak noktalarıyla)
  // Herzinnervation: ileti sistemi ve kalbin sinirleri (İleti sekmesi); Herzinnenräume odacıklar ve kapaklarla kanın yolunda kalır
  const HEART_TAB = { 's3-hkl-5': 'coronary', 's3-hkl-3': 'valves', 's3-hkl-6': 'conduction' };
  // kesit ve görüntüleme anatomisi konuları: kesit atlası hangi bölgeyle açılır (ÄBP Schnittbildtrainer, nöro görüntüleme,
  // IPO "Bildgebende Verfahren" dersleri)
  const SECT_REGION = { 'abp-23': 'head', 's4-neu-2c': 'head', 's4-neu-p1': 'head', 's2-hkl': 'thorax', 's2-git': 'abdomen', 's2-harn': 'abdomen' };
  // nöro konularında beyin modunun bölümü (Liquor dersleri BOS yoluyla, Hirnnerven dersleri ve kafatası osteolojisi kranial
  // sinirlerle, Blutversorgung dersleri arterlerle); listede olmayan nöro konuları BOS yoluyla açılır
  // değer: 'bölüm[:görünüm[:sinir]]'
  // hareket sistemi modunun bölümü: BWA ve eklem derslerinde (değer: 'bölüm[:anahtar]')
  const LOCO_TAB = {
    'abp-01': 'nerves:arm', 'abp-02': 'nerves:leg', 's3-bwa': 'nerves', 's2-bwa-4': 'joints', 's2-bwa-6': 'muscles:upper', 's2-bwa-8': 'joints:huefte',
    's7-knie': 'joints:knie', 's7-schulter': 'joints:schulter', 's7-hand': 'joints:hand', 's7-fuss': 'joints:fuss', 's7-osg': 'joints:sprunggelenke',
    's5-git-m1': 'muscles:headneck',
  };
  // çalışma turlarının (tour.js) konu kartındaki düğmesi: konu -> [tur, sekme] (sekme 'sekme[:madde]' biçiminde de olabilir)
  // Tur başına yazılır (tur -> sekme -> konular); bir konu birden çok turda olabilir (Rektum: Situs ve Ürogenital), o zaman
  // kartta her turun düğmesi çıkar. Başka bir çalışma modunun düğmesi olan konular (kalp, beyin) onu da korur.
  const TOUR_TOPICS = {
    situs: {
      peritoneum: ['abp-34', 's5-git-5', 's5-git-p1', 's5-git-6', 's5-git-p10', 's5-git-7', 's5-git-8', 's5-git-p11', 's5-hugo-p1'],
      arteries: ['s5-git-p7', 's5-git-p4'],
      portal: ['s5-git-9', 's5-git-p13'],
      liver: ['abp-35', 's5-git-10', 's5-git-p9', 's5-git-11', 's5-git-p12'],
    },
    thorax: {
      lung: ['s4-atm-2', 'abp-16'],
      pleura: ['s4-atm-3'],
      larynx: ['s4-atm-5', 's4-atm-6', 's6-sok-k'],
      mediastinum: ['s3-hkl-2'],
    },
    uro: {
      kidney: ['abp-40', 's5-hugo-1', 's5-hugo-p1'],
      male: ['abp-42', 's5-hugo-2'],
      female: ['abp-41', 's5-hugo-6', 's5-hugo-vulva', 's5-hugo-mamma', 's5-hugo-3'],
      pelvis: ['s5-hugo-blase', 's5-git-9', 's5-git-p13'],
    },
    head: {
      orbita: ['s6-sok-8', 's6-sok-p3', 's6-sok-p4'],
      ear: ['s6-sok-4', 's6-sok-6', 's6-sok-p2'],
      mouth: ['abp-33', 's5-git-1', 's5-git-2', 's5-git-3', 's5-git-p2'],
      neck: ['s5-git-p8', 's6-endo-5'],
    },
    vessels: {
      armart: ['abp-01', 's2-hkl'],
      legart: ['abp-02'],
    },
    lymph: {
      organs: ['s4-bua-1', 'abp-12', 's2-bua', 's5-git-p10'],
    },
  };
  // konu -> [[tur, sekme], ...]
  const TOUR_TAB = {};
  for (const [tour, tabs] of Object.entries(TOUR_TOPICS)) for (const [tab, ids] of Object.entries(tabs)) for (const id of ids) (TOUR_TAB[id] ||= []).push([tour, tab]);
  let tours = [];   // main.js TOURS: { key, title, hint }
  const tourBtn = t => (TOUR_TAB[t.id] || []).map(([k, tab]) => {
    const T = tours.find(o => o.key === k);
    return T ? `<button data-act="tour" data-tour="${T.key}" data-tab="${esc(tab)}" title="${esc(T.hint || '')}">${esc(T.title)}</button>` : '';
  }).join('');
  // kas yapısının kartı: Ursprung, Ansatz, Innervation, Funktion
  const muscleField = r => {
    const c = r.s === 'muscle' && muscles?.muscles[r.n]; if (!c) return '';
    return `<div class="field"><div class="k">${tx('Kas kartı', 'Muscle card')}${c.whole_la && c.part_la ? ` · <span lang="la">${esc(c.whole_la)}</span>` : ''}</div><div data-content>${cardHTML([c])}</div>
      <div class="btns"><button data-act="loco" data-tab="muscles:${esc(r.n)}" title="${tx('Bu kası origo ve insersiyo yamaları, siniri ve grubuyla göster', 'Show this muscle with its origin and insertion areas, its nerve and its group')}">${tx('Hareket sistemi modunda aç', 'Open in Movement mode')}</button></div></div>`;
  };
  // ---------- kas katmanı soyma (Araçlar, boş kart, kas kartı) ----------
  // Katmanlar data/muscle-depth.json'dan; düğmeler data-peel taşır (tıklamalar belge düzeyinde tek dinleyicide).
  const studyOn = () => !!(state.primary && (panels[state.primary.type] || state.primary.type === 'quiz'));
  // katman sırasının kaba adı: 1 yüzeyel, son üçte bir derin, arası orta
  const depthWord = (k, max) => (k <= 1 ? tx('yüzeyel', 'superficial') : k > Math.ceil((2 * max) / 3) ? tx('derin', 'deep') : tx('orta', 'middle'));
  function peelHTML(r) {
    const D = model.depth; if (!D) return '';
    const n = state.peel.n, max = D.max, off = studyOn() || model.failed?.has('muscle');
    const dis = c => (off || c ? ' disabled' : '');
    const state_ = !n ? tx('Bütün kaslar görünüyor', 'All muscles visible') : tx(`${n} katman kaldırıldı · görünen: ${n + 1}.–${max}. katman (${depthWord(n + 1, max)})`, `${n} ${n === 1 ? 'layer' : 'layers'} removed · visible: layers ${n + 1}–${max} (${depthWord(n + 1, max)})`);
    const mine = r && D.d[r.id];
    return `<div class="peel${off ? ' off' : ''}">
      <div class="peel-btns">
        <button data-peel="up"${dis(n >= max - 1)} title="${tx('Dıştaki kas katmanını kaldır: altındaki derin kaslar görünür ve tıklanabilir', 'Remove the outermost muscle layer: the deeper muscles below become visible and clickable')}">${tx('Üst katmanı kaldır', 'Remove outer layer')}</button>
        <button data-peel="down"${dis(!n)} title="${tx('Son kaldırılan kas katmanını geri getir', 'Bring back the last removed muscle layer')}">${tx('Geri getir', 'Restore')}</button>
        ${n > 1 ? `<button data-peel="reset"${dis(false)} title="${tx('Bütün kas katmanlarını geri getir', 'Bring back all muscle layers')}">${tx('Hepsi', 'All')}</button>` : ''}
      </div>
      <div class="peel-state"><span class="hint">${state_}</span>
        <div class="seg tiny" role="group" aria-label="${tx('Kaldırılan kaslar', 'Removed muscles')}"><button data-peel="hide" class="${state.peel.ghost ? '' : 'active'}" title="${tx('Kaldırılan kaslar gizlensin', 'Hide removed muscles')}">${tx('Gizle', 'Hide')}</button><button data-peel="ghost" class="${state.peel.ghost ? 'active' : ''}" title="${tx('Kaldırılan kaslar saydam kalsın (yer bulmak için)', 'Keep removed muscles transparent (for orientation)')}">${tx('Saydam', 'Transparent')}</button></div>
      </div>
      ${mine ? `<div class="peel-own"><span class="hint">${tx(`Bu kas: ${mine}. katman / ${max} (${depthWord(mine, max)})`, `This muscle: layer ${mine} of ${max} (${depthWord(mine, max)})`)}</span>${mine > 1 && n !== mine - 1 ? `<button data-peel="to:${mine - 1}"${dis(false)} title="${tx('Bu kasın üstündeki bütün katmanları kaldır', 'Remove all layers above this muscle')}">${tx('Üstündekileri kaldır', 'Remove layers above')}</button>` : ''}</div>` : ''}
      ${off && studyOn() ? `<div class="hint">${tx('Çalışma modunda kullanılmaz.', 'Not available in study modes.')}</div>` : ''}
    </div>`;
  }
  const peelField = r => (model.depth && r.s === 'muscle' && r.sub === 'muscle' ? `<div class="field"><div class="k">${tx('Kas katmanı', 'Muscle layers')}</div>${peelHTML(r)}</div>` : '');
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-peel]'); if (!b || b.disabled) return;
    const v = b.dataset.peel;
    actions.peel(v === 'up' ? 1 : v === 'down' ? -1 : v === 'reset' ? 0 : v.startsWith('to:') ? { to: +v.slice(3) } : v);
  });
  // Kraniyal sinir mi: adı ya da üst gruplarından biri "<…> nerve (Roma rakamı)" (dalları ve kökleri de sayılır)
  const CN_RE = /^(Olfactory|Optic|Oculomotor|Trochlear|Trigeminal|Abducens|Facial|Vestibulocochlear|Glossopharyngeal|Vagus|Accessory|Hypoglossal) nerve \(([IVX]+)\)$/;
  function cranialOf(r) {
    if (r.s !== 'nerve') return null;
    for (const o of [r, ...(r.g >= 0 ? model.groupPath(r.g).slice().reverse() : [])]) { const m = CN_RE.exec(o.n); if (m) return m[2]; if (o.n === 'Cranial nerves') return ''; }
    return null;
  }
  const cranialBtn = num => (num === null ? '' : `<div class="btns"><button data-act="cn" data-tab="${num}" title="${tx('Beyin çalışma modu, Sinirler: I–XII beyin sapından çıkış yerleriyle renkli ve etiketli; beyin ve kafatası saydam', 'Brain study mode, Nerves: I–XII colored and labeled at their exits from the brainstem; brain and skull transparent')}">${tx('Kraniyal sinirler görünümü', 'Cranial nerves view')}${num ? ` (${num})` : ''}</button></div>`);
  // organın mikroskobik anatomisi (micro-mode.js ORGANS: prostat, böbrek, akciğer, karaciğer): kartta "Mikro (histoloji)"
  // düğmesi (çift organda iki yanın kartında da çıkar, akciğerde beş lobun kartında, karaciğerde segmentlerin ve safra
  // kesesinin kartında da; mod kendi yanını gösterir)
  const microBtn = r => { const m = actions.microFor?.(r); return m ? `<div class="btns"><button data-act="micro" data-tab="${esc(m.key)}" title="${esc(m.hint || '')}">${tx('Mikro (histoloji)', 'Micro (histology)')}: ${esc(m.title)}</button></div>` : ''; };

  const BRAIN_TAB = {
    's4-neu-3': 'csf', 's4-neu-p6': 'csf',
    's4-neu-7': 'nerves:exit', 's4-neu-8': 'nerves:exit', 's4-neu-p2': 'nerves:exit', 's4-neu-p3': 'nerves:exit', 's4-neu-p1b': 'nerves:exit', 's4-neu-0': 'nerves:nuclei',
    's6-sok-p1': 'nerves:skull', 's6-sok-8': 'nerves:skull:III', 's6-sok-p3': 'nerves:skull:III', 's6-sok-p4': 'nerves:exit:II', 's6-sok-9': 'nerves:exit:II',
    's6-sok-4': 'nerves:exit:VIII', 's6-sok-6': 'nerves:exit:VIII', 's6-sok-p2': 'nerves:exit:VIII', 's6-sok-7': 'nerves:nuclei:VIII', 's6-sok-5': 'nerves:exit:I',
    's4-neu-2': 'arteries', 's4-neu-p5': 'arteries', 's4-neu-4': 'arteries:lateral', 's4-neu-11b': 'arteries:lateral',
  };
  let topicSexOf = () => null;
  let topicAskable = (t, rs) => rs;   // konu testinin sorabileceği yapılar (main.js: kılıf bağlamı ve saydam kemik hariç)
  let topicViewOf = (t, rs) => ({ core: rs, env: [] });   // konunun izole görünümü (main.js topicView: izole yapılar ve saydam kılıf bağlamı)
  // ağaçtaki sayı kartla aynı: izole görünümün yapıları (saydam kılıf bağlamı hariç)
  const topicCount = t => { const rs = aanki.recsOf(t), x = topicSexOf(rs) || state.sex; return topicViewOf(t, rs.filter(r => !r.x || r.x === x)).core.length; };
  // Konunun ilerlemesi: bilinen yapı adları / konu testinin sorabileceği yapı adları (konu tek cinsiyete özgüyse o beden,
  // yoksa seçili beden; iki taraf tek ad; saydam bağlam olan kılıflar ve saydam başlayan kemikler sayılmaz). Ağaçta
  // satırın arkasında ince bir dolgu (--p), kartta "Bilinen X / Y".
  const namesCache = new Map();
  const topicNames = t => {
    const k = t.id + '|' + state.sex;
    if (!namesCache.has(k)) { const rs = aanki.recsOf(t), x = topicSexOf(rs) || state.sex; namesCache.set(k, [...new Set(topicAskable(t, rs.filter(r => !r.x || r.x === x)).map(r => r.n))]); }
    return namesCache.get(k);
  };
  const topicProgress = t => { const ns = topicNames(t); return [ns.filter(n => known(structId(n))).length, ns.length]; };
  const fillOf = t => { const [k, n] = topicProgress(t); return { k, n, p: n ? Math.round(1000 * k / n) / 10 : 0 }; };
  const rowTitle = (t, f) => `${t.place}\n${t.title}${f.k ? `\n${tx('Bilinen', 'Known')} ${f.k} / ${f.n}` : ''}`;
  // ilerleme değişince satırlar yerinde güncellenir (ağaç yeniden kurulmaz: açık dallar açık kalır)
  function fillAanki() {
    if (!aanki) return;
    for (const row of $$('.row.topic', el.aanki)) {
      const t = aanki.byId.get(row.dataset.t); if (!t) continue;
      const f = fillOf(t);
      row.style.setProperty('--p', f.p + '%'); row.title = rowTitle(t, f);
    }
  }
  let fillTimer = null;
  onProgress(() => {
    clearTimeout(fillTimer);
    fillTimer = setTimeout(() => { fillAanki(); if (state.primary?.type === 'topic') renderInfo(); }, 250);
  });
  const isSelTopic = id => state.primary?.type === 'topic' && state.primary.id === id;
  const topicRow = t => { const f = fillOf(t); return `<div class="row leaf topic${isSelTopic(t.id) ? ' sel' : ''}" data-t="${t.id}" style="--p:${f.p}%" title="${esc(rowTitle(t, f))}"><span class="tw"></span><span class="label" lang="de">${esc(t.label)}</span><span class="count">${topicCount(t)}</span></div>`; };
  const branch = (label, rows, n, open = false) => `<div class="node${open ? ' open' : ''}"><div class="row group"><button class="tw" aria-label="${tx('Aç/kapat', 'Expand/collapse')}">▸</button><span class="label" lang="de">${esc(label)}</span><span class="count">${n}</span></div><div class="kids"${open ? '' : ' hidden'}>${rows}</div></div>`;
  function buildAanki() {
    const days = aanki.topics.filter(t => t.kind === 'abp').sort((a, b) => parseInt(a.day, 10) - parseInt(b.day, 10));
    const lect = aanki.topics.filter(t => t.kind !== 'abp');
    let html = branch('ÄBP-Lernplan · Anatomie-Tage', days.map(topicRow).join(''), days.length, true);
    for (const sem of [...new Set(lect.map(t => t.sem))].sort((a, b) => a - b)) {
      const inSem = lect.filter(t => t.sem === sem);
      const blocks = [...new Set(inSem.map(t => t.block))];
      html += branch(`${sem}. Semester`, blocks.map(b => {
        const ts = inSem.filter(t => t.block === b);
        return branch(BLOCKS[b] || b, ts.map(topicRow).join(''), ts.length);
      }).join(''), inSem.length);
    }
    el.aanki.innerHTML = html + `<p class="hint">${tx('Kaynak: Aanki Wiki ve Aanki Arbeitsübersicht (Fachschaft Medizin Aachen). Yapılar ders ve öğrenme günü başlıklarına göre seçildi. Bu görünüm resmî değildir; uygulamanın Aanki ve Fachschaft Medizin Aachen ile bağlantısı yoktur.', 'Source: Aanki Wiki and Aanki Arbeitsübersicht (Fachschaft Medizin Aachen). Structures were chosen by the titles of the lectures and study days. This view is unofficial; the app has no connection with Aanki or Fachschaft Medizin Aachen.')}</p>`;
    aankiSex = state.sex;
  }
  el.aanki.addEventListener('click', e => {
    const row = e.target.closest('.row'); if (!row) return;
    if (row.dataset.t) { actions.selectTopic(row.dataset.t); return; }
    const node = row.parentElement, open = !node.classList.contains('open');
    node.classList.toggle('open', open); $(':scope > .kids', node).hidden = !open;
  });
  function markAanki() {
    if (!aanki) return;
    if (aankiSex !== state.sex) {   // beden değişince konu başına yapı sayıları da değişir
      aankiSex = state.sex;
      for (const row of $$('.row.topic', el.aanki)) $('.count', row).textContent = topicCount(aanki.byId.get(row.dataset.t));
      fillAanki();
    }
    for (const n of $$('.row.topic.sel', el.aanki)) n.classList.remove('sel');
    if (state.primary?.type === 'topic') $(`.row.topic[data-t="${state.primary.id}"]`, el.aanki)?.classList.add('sel');
  }
  // Konunun yeri ve Aanki'deki etiket yolu (wiki'deki düzen: #Aanki_x_Ankizin → !Studienabschnitt_… → SB → Fach → Thema;
  // ÄBP: → !Ärztliche_Basisprüfung → ÄBP-60-Tage-Lernplan → Lerntag). Tam etiket adları destede; yol yaklaşık gösterilir.
  const tagPath = t => (t.kind === 'abp'
    ? ['#Aanki_x_Ankizin', '!Ärztliche_Basisprüfung', 'ÄBP-60-Tage-Lernplan', `Lerntag ${String(t.day).replace('-', '–')}`]
    : ['#Aanki_x_Ankizin', '!Studienabschnitt', BLOCKS[t.block] || t.block, t.block === 'IPO' ? t.fach : 'Anatomie', t.title]);
  const topicChip = t => (t.kind === 'abp' ? `ÄBP Tag ${String(t.day).replace('-', '–')} · ${BLOCK_SHORT[t.block] || t.block}` : `${t.sem}. Sem · ${t.title.length > 30 ? t.title.slice(0, 29) + '…' : t.title}`);
  // Yapı kartında: bu yapının geçtiği Aanki konuları (tıklanınca konu açılır)
  const aankiField = r => {
    const ts = aanki ? aanki.topicsOf(r.id) : [];
    if (!ts.length) return '';
    const shown = ts.slice(0, 14);
    return `<div class="field"><div class="k">Aanki</div><div class="crumbs">${shown.map(t => `<button class="crumb topic" lang="de" data-t="${t.id}" title="${esc(`${t.place}\n${t.title}`)}">${esc(topicChip(t))}</button>`).join('')}${ts.length > shown.length ? `<span class="more">+${ts.length - shown.length}</span>` : ''}</div></div>`;
  };

  // Yapı kartında: bu yapının rol aldığı patoloji vakaları (sinir, lezyon yeri, felçli kas, etkilenen alan); tıklanınca vaka açılır
  const pathoField = r => {
    const cs = actions.pathoFor?.(r.n) || [];
    if (!cs.length) return '';
    const shown = cs.slice(0, 8);
    return `<div class="field"><div class="k">${tx('Patoloji vakaları', 'Pathology cases')}</div><div class="crumbs">${shown.map(([k, t]) => `<button class="crumb pcase" lang="de" data-k="${esc(k)}" title="${tx('Bu vakayı Patoloji modunda aç', 'Open this case in Pathology mode')}">${esc(t)}</button>`).join('')}${cs.length > shown.length ? `<span class="more">+${cs.length - shown.length}</span>` : ''}</div></div>`;
  };

  // ---------- bilgi paneli ----------
  const pathHTML = gi => {
    const p = gi >= 0 ? model.groupPath(gi) : [];
    if (!p.length) return '';
    return `<div class="field"><div class="k">${tx('Bölüm', 'Part of')}</div><div class="crumbs">${p.map(g => `<button class="crumb" data-g="${g.i}"${headIsLa(g) ? ' lang="la"' : ''} title="${esc([...headOthers(g), tx('Bu grubun tamamını seç', 'Select this whole group')].join('\n'))}">${esc(headName(g))}</button>`).join('<span class="sep">›</span>')}</div></div>`;
  };
  // Kısayolların ekrandaki karşılıkları (dokunmatik ekranda klavye yok): F, H, I, Esc ve Alt+H
  const showAllBtn = () => (state.hidden.size ? `<button data-act="showall" title="${tx('Gizlenen yapıların hepsini geri getir (Alt+H)', 'Bring back all hidden structures (Alt+H)')}">${tx('Gizlenenleri göster', 'Show hidden')} (${state.hidden.size})</button>` : '');
  const actionsHTML = extra => `
    <div class="btns">
      <button data-act="focus" title="${tx('Odaklan (F)', 'Focus (F)')}">${tx('Odaklan', 'Focus')}</button>
      <button data-act="hide" title="${tx('Gizle (H)', 'Hide (H)')}">${tx('Gizle', 'Hide')}</button>
      <button data-act="isolate" title="${tx('İzole et (I)', 'Isolate (I)')}">${state.isolate ? tx('İzolasyondan çık', 'Exit isolation') : tx('İzole et', 'Isolate')}</button>
      ${extra || ''}
      <button data-act="clear" title="${tx('Seçimi bırak (Esc)', 'Clear selection (Esc)')}">${tx('Bırak', 'Deselect')}</button>
      ${showAllBtn()}
    </div>`;
  // Kartın içindeki listeler de ağaçla aynı: Latince ad, aynı sıra; fareyle üzerine gelince diğer adlar görünür.
  const memberList = (recs, own = null) => {
    const sorted = [...recs].sort(ownFirst(own));
    const shown = sorted.slice(0, 300);
    return `<div class="members">${shown.map(r => `<button class="member" data-id="${r.id}">${labelHTML(r)}${r.sd ? `<span class="side ${r.sd}">${SIDE[r.sd]}</span>` : ''}</button>`).join('')}${sorted.length > shown.length ? `<div class="more">+${sorted.length - shown.length} ${tx('yapı daha', 'more')}</div>` : ''}</div>`;
  };
  // Başlık (Latince, kalın) + altında Almanca + diğer diller.
  const namesHTML = o => {
    if (isEn()) {
      const title = headName(o), subs = [[o.la, 'la'], [o.de, 'de']].filter(([v], i, a) => v && v !== title && a.findIndex(([w]) => w === v) === i);
      return `<h1 class="name"${headIsLa(o) ? ' lang="la"' : ''}>${esc(title)}</h1>
        ${subs.length ? `<div class="name-de">${subs.map(([v, l]) => `<span lang="${l}">${esc(v)}</span>`).join(' · ')}</div>` : ''}
        ${o.tr && o.tr !== title ? `<div class="field"><div class="k">Turkish</div><div class="v" lang="tr" data-content>${esc(o.tr)}</div></div>` : ''}`;
    }
    const title = titleName(o), sub = subtitleName(o);
    const rows = [];
    if (o.tr && o.tr !== title) rows.push(['Türkçe', o.tr]);
    if (o.n && o.n !== title && o.n !== o.tr) rows.push(['İngilizce', o.n]);
    return `<h1 class="name"${o.la && title === o.la ? ' lang="la"' : ''}>${esc(title)}</h1>
      ${sub ? `<div class="name-de" lang="de">${esc(sub)}</div>` : ''}
      ${rows.map(([k, v]) => `<div class="field"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join('')}`;
  };

  // başka bir kart ya da çalışma paneli açılınca #info başa döner (aynı kartın yeniden çizimi kaydırmayı korur)
  let infoKey = '';
  const infoTop = p => {
    const key = !p ? '' : panels[p.type] ? `panel:${p.type}` : `${p.type}:${p.id ?? p.gi ?? ''}`;
    if (key !== infoKey) { infoKey = key; el.info.scrollTop = 0; }
  };
  // Konu kartındaki sayı: izole edilen yapılar (konu görünümünün çekirdeği); saydam bağlam olarak gösterilen kılıflar
  // (fasyalar, kapsüller, zarlar, bursalar) ayrı bir çipte. Kümeler selectTopic ile aynı kuraldan gelir (topicView).
  function topicCountChips(t, recs) {
    const v = topicViewOf(t, recs), n = v.core.length, env = v.env.length;
    return `<span class="chip" title="${tx('Konunun izole görünümündeki yapılar', 'Structures in the isolated view of this topic')}">${nStruct(n)}</span>${env ? `<span class="chip dim" title="${tx('İçlerindeki yapıları örtmesin diye saydam bağlam olarak gösterilen kılıflar (fasya, kapsül, zar, bursa); yapı sayısına dahil değil', 'Sheaths shown as transparent context so they do not cover the structures inside (fascia, capsule, membrane, bursa); not counted as structures')}">+${env} ${tx('saydam kılıf', 'transparent sheaths')}</span>` : ''}`;
  }
  function renderInfo() {
    const p = state.primary; let html;
    if (p && panels[p.type]) { el.info.innerHTML = panels[p.type].html(); infoTop(p); return; }
    if (p?.type === 'topic' && aanki?.byId.has(p.id)) {
      // Aanki konusu: konunun yapıları izole görünümde; kartta yer, etiket yolu ve sisteme göre yapı listeleri
      const t = aanki.byId.get(p.id);
      const recs = aanki.recsOf(t).filter(r => r.mesh && sexOkRec(r));
      const bySys = SYS_ORDER.map(s => [s, recs.filter(r => r.s === s)]).filter(([, l]) => l.length);
      html = `
        <div class="chips">
          <span class="chip aanki">Aanki</span>
          <span class="chip">${esc(t.kind === 'abp' ? `ÄBP · Lerntag ${String(t.day).replace('-', '–')}` : `${t.sem}. Semester`)}</span>
          ${topicCountChips(t, recs)}${t.cards ? `<span class="chip">${t.cards} ${tx('kart', 'cards')}</span>` : ''}
        </div>
        <h1 class="name" lang="de">${esc(t.title)}</h1>
        <div class="name-de" lang="de">${esc(t.place)}${t.kind !== 'abp' && t.nr ? ` · ${t.fach === 'Präparierkurs' ? '' : t.kind === 'pr' ? 'Praktikum ' : 'Vorlesung '}${esc(t.nr)}` : ''}</div>
        ${(([k, n]) => `<div class="field"><div class="k">${tx('İlerleme', 'Progress')}</div><div class="v topicprog" title="${tx('Konu testinin sorduğu yapı adlarından (iki taraf tek ad) son cevabı doğru olan ve yanlış listesinde olmayanlar', 'Structure names asked in the topic test (both sides count as one) whose last answer was right and that are not on the mistakes list')}"><i style="--p:${n ? (100 * k / n).toFixed(1) : 0}%"></i><span>${tx('Bilinen', 'Known')} ${k} / ${n}</span></div></div>`)(topicProgress(t))}
        ${t.hint ? `<div class="field"><div class="k">${tx('İpucu', 'Hint')}</div><div class="v">${esc(t.hint)}</div></div>` : ''}
        <div class="field"><div class="k">${tx('Anki\'de etiket yolu (yaklaşık)', 'Anki tag path (approximate)')}</div><div class="v tagpath" lang="de">${tagPath(t).map(esc).join(' <span class="sep">›</span> ')}</div></div>
        <div class="btns">
          <button data-act="focus" title="${tx('Odaklan (F)', 'Focus (F)')}">${tx('Odaklan', 'Focus')}</button>
          <button data-act="quiz" title="${tx('Bu konunun yapılarıyla test: adını seç ya da 3B görünümde bul', 'Test with the structures of this topic: pick the name or find it in 3D')}">Test</button>
          <button data-act="exit-topic" title="${tx('İzole görünümden çık (Esc)', 'Exit isolated view (Esc)')}">${tx('Konudan çık', 'Exit topic')}</button>
          ${/HKL/.test(t.block) || t.fach === 'Herz-Kreislauf-Organe' ? `<button data-act="heart" data-tab="${HEART_TAB[t.id] || 'flow'}" title="${tx('Kanın yolu, kapaklar, koronerler, ileti sistemi, test', 'Blood flow, valves, coronary arteries, conduction system, test')}">♥ ${tx('Kalp çalışma modu', 'Heart study mode')}</button>` : ''}
          ${t.block === 'NEU' || t.fach === 'Nervensystem' || BRAIN_TAB[t.id] ? `<button data-act="brain" data-tab="${BRAIN_TAB[t.id] || 'csf'}" title="${tx('BOS yolu, kranial sinirler, beyin arterleri, test', 'CSF pathway, cranial nerves, brain arteries, test')}">${tx('Beyin çalışma modu', 'Brain study mode')}</button>` : ''}
          ${t.block === 'BWA' || t.block === 'Gelenke' || t.fach === 'Bewegungsapparat' || LOCO_TAB[t.id] ? `<button data-act="loco" data-tab="${LOCO_TAB[t.id] || 'nerves'}" title="${tx('Sinir lezyonları, geçitler, kas kartları, eklemler, test', 'Nerve lesions, passages, muscle cards, joints, test')}">${tx('Hareket sistemi modu', 'Movement mode')}</button>` : ''}
          ${tourBtn(t)}
          ${SECT_REGION[t.id] ? `<button data-act="sect" data-tab="${SECT_REGION[t.id]}" title="${tx('Kanonik kesit seviyeleri (BT / MR atlası gibi), kesit yüzünde tanınacak yapılar, kesit testi', 'Standard section levels (like a CT / MRI atlas), structures to recognize on the cut surface, section test')}">${tx('Kesit atlası', 'Section atlas')}</button>` : ''}
        </div>
        ${bySys.map(([s, l]) => `<div class="field"><div class="k"><i class="dot ${s}"></i> ${SYSTEMS[s].title} · ${l.length}</div>${memberList(l)}</div>`).join('')}`;
    } else if (!p || state.selected.size === 0) {
      const sys = SYSTEMS[state.mode];
      html = `
        <div class="empty">
          <div class="chips"><span class="chip sys ${state.mode}"><i class="dot ${state.mode}"></i>${tx(`${sys.label} modu`, `${sys.label} mode`)}</span></div>
          <h1>${tx('Bir yapıya tıklayın', 'Click a structure')}</h1>
          <p>${tx(`Şu anda <b>${sys.label.toLowerCase()}</b> seçebilirsiniz. Tıkladığınız yapı parlar ve adı burada görünür.`, `You can select <b>${sys.label.toLowerCase()}s</b> now. The structure you click glows and its name appears here.`)}</p>
          <p class="dim mouse-only">${tx('Başka bir sistemi seçmek için üstteki mod düğmelerini kullanın. Ctrl ile tıklayarak birden fazla yapı seçebilirsiniz. Derindeki bir yapıya ulaşmak için üstündekini seçip <b>H</b> (ya da karttaki Gizle) ile gizleyin; derin kaslar için aşağıdaki <b>Kas katmanı</b> ile dıştaki katmanları kaldırın (kas modunda).', 'To select another system, use the mode buttons at the top. Ctrl+click selects several structures. To reach a deep structure, select the one in front and hide it with <b>H</b> (or Hide on the card); for deep muscles, remove the outer layers with <b>Muscle layers</b> below (in Muscle mode).')}</p>
          <p class="dim touch-only">${tx('Başka bir sistem için üstteki mod düğmelerine dokunun. Bir parmakla döndürün, iki parmakla yakınlaştırıp kaydırın, dokunarak seçin, çift dokunuşla odaklanın. Derindeki bir yapı için üstündekini seçip karttaki Gizle ile gizleyin; derin kaslar için: Kas katmanı.', 'For another system, tap the mode buttons at the top. Rotate with one finger, zoom and pan with two, tap to select, double-tap to focus. To reach a deep structure, select the one in front and tap Hide on the card; for deep muscles: Muscle layers.')}</p>
          ${state.mode === 'muscle' && model.depth ? `<div class="field"><div class="k">${tx('Kas katmanı: derindeki kaslara ulaşmak için', 'Muscle layers: to reach deeper muscles')}</div>${peelHTML(null)}</div>` : ''}
          ${state.hidden.size || state.isolate ? `<div class="btns">${state.isolate ? `<button data-act="isolate" title="${tx('İzole görünümden çık (I)', 'Exit isolated view (I)')}">${tx('İzolasyondan çık', 'Exit isolation')}</button>` : ''}${showAllBtn()}</div>` : ''}
        </div>`;
    } else if (p.type === 'item') {
      const r = model.items.get(p.id);
      const twin = r.twin && r.twin.mesh ? `<button data-act="twin">${tx('Karşı tarafı da seç', 'Select other side too')}</button>` : '';
      html = `
        <div class="chips">
          <span class="chip sys ${r.s}"><i class="dot ${r.s}"></i>${SYSTEMS[r.s].title}</span>
          <span class="chip">${SUB_LABEL[r.sub]}</span>
          ${r.sd ? `<span class="chip side ${r.sd}">${SIDE[r.sd]}</span>` : ''}
          ${r.x && bothSexes() ? `<span class="chip">${SEX[r.x].sign} ${SEX[r.x].label}</span>` : ''}
        </div>
        ${namesHTML(r)}
        ${pathHTML(r.g)}
        ${muscleField(r)}
        ${peelField(r)}
        ${cranialBtn(cranialOf(r))}
        ${pathoField(r)}
        ${microBtn(r)}
        ${aankiField(r)}
        ${actionsHTML(twin)}`;
    } else if (p.type === 'group') {
      const g = model.groups[p.gi]; const recs = model.groupItems(p.gi).filter(r => r.mesh && (!r.x || r.x === state.sex));
      html = `
        <div class="chips">
          <span class="chip sys ${g.s}"><i class="dot ${g.s}"></i>${SYSTEMS[g.s].title}</span>
          <span class="chip">${tx('Grup', 'Group')}</span><span class="chip">${nStruct(recs.length)}</span>
        </div>
        ${namesHTML(g)}
        ${pathHTML(g.p)}
        ${cranialBtn(cranialOf({ s: g.s, n: g.n, g: g.p }))}
        ${actionsHTML()}
        <div class="field"><div class="k">${tx('Bu gruptaki yapılar', 'Structures in this group')}</div>${memberList(recs, titleName(g))}</div>`;
    } else {
      const recs = [...state.selected].map(id => model.items.get(id));
      html = `
        <div class="chips"><span class="chip">${tx('Çoklu seçim', 'Multiple selection')}</span></div>
        <h1>${tx(`${recs.length} yapı seçili`, `${nStruct(recs.length)} selected`)}</h1>
        ${actionsHTML()}
        <div class="field"><div class="k">${tx('Seçili yapılar', 'Selected structures')}</div>${memberList(recs)}</div>`;
    }
    el.info.innerHTML = html;
    infoTop(p);
  }
  el.info.addEventListener('click', e => {
    if (state.primary && panels[state.primary.type]) return panels[state.primary.type].click(e);
    const topic = e.target.closest('.crumb.topic'); if (topic) return actions.selectTopic(topic.dataset.t);
    const pcase = e.target.closest('.crumb.pcase'); if (pcase) return actions.pathoMode(pcase.dataset.k);   // yapının patoloji vakası
    const crumb = e.target.closest('.crumb'); if (crumb) return actions.selectGroup(+crumb.dataset.g, { focus: true });
    const member = e.target.closest('.member'); if (member) return actions.selectItem(member.dataset.id, { focus: true });
    const act = e.target.closest('button[data-act]')?.dataset.act;
    if (act === 'focus') actions.focusSelection();
    else if (act === 'hide') actions.hideSelected();
    else if (act === 'isolate') actions.toggleIsolate();
    else if (act === 'twin') actions.selectTwin();
    else if (act === 'exit-topic') actions.exitIsolate();
    else if (act === 'clear') actions.clearSelection();
    else if (act === 'showall') actions.showAll();
    else if (act === 'quiz' && state.primary?.type === 'topic') actions.topicQuiz(state.primary.id);
    else if (act === 'heart') actions.heartMode(e.target.closest('button[data-act]').dataset.tab || 'flow');
    else if (act === 'cn') actions.cranialNerves(e.target.closest('button[data-act]').dataset.tab || '');
    else if (act === 'brain') actions.brainMode(e.target.closest('button[data-act]').dataset.tab || 'csf');
    else if (act === 'micro') actions.microMode(e.target.closest('button[data-act]').dataset.tab || '');
    else if (act === 'loco') actions.locoMode(e.target.closest('button[data-act]').dataset.tab || 'nerves');
    else if (act === 'sect') actions.sectMode(e.target.closest('button[data-act]').dataset.tab || '');
    else if (act === 'tour') { const b = e.target.closest('button[data-act]'); actions.tour(b.dataset.tour, b.dataset.tab || ''); }
  });
  el.info.addEventListener('mouseover', e => { const m = e.target.closest('.member'); actions.hoverFromUI(m ? m.dataset.id : null); });
  el.info.addEventListener('mouseleave', () => actions.hoverFromUI(null));

  // ---------- arama ----------
  let index = []; let active = -1; let shown = [];
  function buildIndex() {
    index = [];
    // Arama tüm dillerde yapılır (Türkçe, İngilizce, Latince, Almanca); taraf sözcükleri de eklenir ("sağ femur").
    const sideWords = sd => (sd === 'r' ? 'sağ right dexter rechts' : sd === 'l' ? 'sol left sinister links' : '');
    // Baştaki sıra numarası yok sayılır: "1. kaburga", "1. Rippe" de "kaburga", "Rippe" aramasında tam eşleşme sayılır.
    const namesOf = o => [o.tr, o.n, o.la, o.de].filter(Boolean).map(s => fold(s).replace(/^\d+ /, ''));
    for (const r of model.list) index.push({ kind: 'item', o: r, key: fold(`${r.tr || ''} ${r.n} ${r.la || ''} ${r.de || ''} ${sideWords(r.sd)}`), name: fold(titleName(r)), names: namesOf(r) });
    // hızlı görünümler: aramada yapılardan önce gelir (anahtar sözcüklerin hepsi dört dilde ve yaygın yazımlarıyla)
    for (const v of QUICK) index.push({ kind: 'view', o: v, key: fold(`${v.label} ${v.words}`), name: fold(v.label), names: [v.label, ...v.words.split(',')].map(x => fold(x.trim())).filter(Boolean) });
    for (const g of model.groups) index.push({ kind: 'group', o: g, key: fold(`${g.tr || ''} ${g.n} ${g.la || ''} ${g.de || ''}`), name: fold(titleName(g)), names: namesOf(g) });
  }
  const QUICK = [
    { key: 'cn', label: tx('Kraniyal sinirler (I–XII)', 'Cranial nerves (I–XII)'), sub: tx('Hızlı görünüm: beyin modu › Sinirler, çıkış yerleri', 'Quick view: Brain mode › Nerves, exit points'), run: () => actions.cranialNerves(''),
      words: 'kraniyal sinirler, kranial sinirler, kafa çiftleri, beyin sinirleri, cranial nerves, nervi craniales, hirnnerven, kraniyal, kranial, cranial, hirnnerv' },
    { key: 'peel', label: tx('Derin kaslar: üst kas katmanını kaldır', 'Deep muscles: remove outer muscle layer'), sub: tx('Hızlı görünüm: Araçlar › Kas katmanı', 'Quick view: Tools › Muscle layers'), run: () => actions.peel(1),
      words: 'derin kaslar, kas katmanı, katman, deep muscles, tiefe muskeln, muskelschicht, soy, yüzeyel kaslar, oberflächliche, muscle layers, remove outer layer, superficial muscles, peel' },
    { key: 'hmicro', label: tx('Kalp histolojisi (Mikro)', 'Heart histology (Micro)'), sub: tx('Kalp modu › Mikro: duvar katmanları, Glanzstreifen, sarkomer, kapak', 'Heart mode › Micro: wall layers, intercalated discs, sarcomere, valve'), run: () => actions.heartMode('micro'),
      words: 'kalp histolojisi, histoloji, mikro, mikroskobik, kalp kası, glanzstreifen, sarkomer, purkinje, herzmuskel, histologie, herzmuskelgewebe, nexus, gap junction, kardiyomiyosit, kardiomyozyt, endokard, myokard, epikard, perikard, heart histology, histology, micro, microscopic, cardiac muscle, intercalated disc, sarcomere, cardiomyocyte, endocardium, myocardium, epicardium, pericardium' },
    { key: 'hchan', label: tx('Kalp: iyon kanalları ve aksiyon potansiyeli', 'Heart: ion channels and action potential'), sub: tx('Kalp modu › Kanallar: akımlar, eşleşme, ilaçlar', 'Heart mode › Channels: currents, coupling, drugs'), run: () => actions.heartMode('channels'),
      words: 'iyon kanalı, iyon kanalları, kanallar, aksiyon potansiyeli, aktionspotenzial, ionenkanal, ionenkanäle, fizyoloji, physiologie, elektrofizyoloji, antiaritmik, antiarrhythmika, vaughan williams, long qt, lqt, herg, sinusknoten, plato, plateau, kalsiyum, calcium, serca, ryanodin, elektromechanische kopplung, ion channel, ion channels, channels, action potential, physiology, electrophysiology, antiarrhythmic, antiarrhythmics, sinus node, calcium, excitation-contraction coupling' },
    { key: 'pmicro', label: tx('Prostat histolojisi (Mikro)', 'Prostate histology (Micro)'), sub: tx('Mikro modu › Prostat: McNeal bölgeleri, bezler ve stroma, epitel, BPH ve karsinom', 'Micro mode › Prostate: McNeal zones, glands and stroma, epithelium, BPH and carcinoma'), run: () => actions.microMode('prostate'),
      words: 'prostat histolojisi, prostat, prostata, prostate, histoloji, histologie, mikro, mikroskobik, mcneal, periphere zone, transitionalzone, bph, prostatahyperplasie, prostatakarzinom, gleason, psa, corpora amylacea, drüsenepithel, basalzellen, prostate histology, micro, microscopic, mcneal zones, peripheral zone, transition zone, benign prostatic hyperplasia, prostate cancer, basal cells' },
    { key: 'kmicro', label: tx('Böbrek histolojisi (Mikro)', 'Kidney histology (Micro)'), sub: tx('Mikro modu › Böbrek: korteks ve medulla, nefron, böbrek cisimciği, filtrasyon bariyeri, tübüller, jukstaglomerüler aygıt', 'Micro mode › Kidney: cortex and medulla, nephron, renal corpuscle, filtration barrier, tubules, juxtaglomerular apparatus'), run: () => actions.microMode('kidney'),
      words: 'böbrek histolojisi, böbrek, niere, kidney, histoloji, histologie, mikro, mikroskobik, nierenkörperchen, glomerulus, glomerül, podozyt, podosit, bowman-kapsel, blut-harn-schranke, filtrasyon bariyeri, proximaler tubulus, bürstensaum, sammelrohr, macula densa, juxtaglomerulärer apparat, nierenrinde, nierenmark, harnorgane, kidney histology, renal histology, micro, microscopic, renal corpuscle, podocyte, bowman capsule, filtration barrier, proximal tubule, brush border, collecting duct, juxtaglomerular apparatus, renal cortex, renal medulla' },
    { key: 'kneph', label: tx('Nefron fizyolojisi (Böbrek)', 'Nephron physiology (Kidney)'), sub: tx('Mikro modu › Böbrek › Nefron: taşıyıcılar, idrarın yoğunlaştırılması, diüretikler, hormonlar', 'Micro mode › Kidney › Nephron: transporters, urine concentration, diuretics, hormones'), run: () => actions.microMode('kidney:nephron'),
      words: 'nefron fizyolojisi, nefron, nephron, böbrek fizyolojisi, nierenphysiologie, fizyoloji, physiologie, tübül, tubulus, taşıyıcı, transporter, henle-schleife, gegenstromprinzip, karşı akım, harnkonzentrierung, diüretik, diuretika, furosemid, thiazid, adh, aldosteron, gfr, filtration, nkcc2, sglt2, enac, aquaporin, bartter, gitelman, diabetes insipidus, nephron physiology, kidney physiology, renal physiology, physiology, tubule, transporter, loop of henle, countercurrent, urine concentration, diuretic, diuretics, furosemide, thiazide, aldosterone' },
    { key: 'lmicro', label: tx('Akciğer histolojisi (Mikro)', 'Lung histology (Micro)'), sub: tx('Mikro modu › Akciğer: bronş ağacı, trakea ve bronş duvarı, bronşiyol ve asinus, alveol, kan-hava bariyeri, hastalıklar', 'Micro mode › Lung: bronchial tree, tracheal and bronchial wall, bronchiole and acinus, alveolus, blood-air barrier, diseases'), run: () => actions.microMode('lung'),
      words: 'akciğer histolojisi, akciğer, akciger, lunge, lung, pulmo, histoloji, histologie, mikro, mikroskobik, atmungsorgane, respiratorisches epithel, flimmerepithel, becherzellen, bronchus, bronş, bronchiolus, bronşiyol, club-zellen, clara-zellen, alveole, alveol, pneumozyt, pnömosit, surfactant, sürfaktan, alveolarmakrophage, blut-luft-schranke, kan-hava bariyeri, emphysem, amfizem, lung histology, micro, microscopic, respiratory epithelium, ciliated epithelium, goblet cells, bronchiole, club cells, alveolus, alveoli, pneumocyte, alveolar macrophage, blood-air barrier, emphysema' },
    { key: 'lresp', label: tx('Solunum fizyolojisi (Akciğer)', 'Respiratory physiology (Lung)'), sub: tx('Mikro modu › Akciğer › Solunum: solunum mekaniği ve akciğer hacimleri, gaz değişimi ve taşınması, klinik tablolar', 'Micro mode › Lung › Respiration: breathing mechanics and lung volumes, gas exchange and transport, clinical pictures'), run: () => actions.microMode('lung:resp'),
      words: 'solunum fizyolojisi, solunum, atmung, respiration, akciğer fizyolojisi, lungenphysiologie, fizyoloji, physiologie, atemmechanik, solunum mekaniği, akciğer hacimleri, lungenvolumina, spirometrie, spirometri, vitalkapazität, vital kapasite, fev1, tiffeneau, compliance, kompliyans, gasaustausch, gaz değişimi, o2-bindungskurve, oksijen bağlanma eğrisi, bohr, haldane, partialdruck, kısmi basınç, obstruktiv, restriktiv, hipoksi, hypoxie, respiratory physiology, breathing, lung physiology, physiology, breathing mechanics, lung volumes, spirometry, vital capacity, gas exchange, oxygen dissociation curve, partial pressure, obstructive, restrictive, hypoxia' },
    { key: 'hpmicro', label: tx('Karaciğer histolojisi (Mikro)', 'Liver histology (Micro)'), sub: tx('Mikro modu › Karaciğer: lobül ve asinus, sinüzoid ve Disse aralığı, hepatosit, safra yolları ve safra kesesi, hastalıklar', 'Micro mode › Liver: lobule and acinus, sinusoid and space of Disse, hepatocyte, bile ducts and gallbladder, diseases'), run: () => actions.microMode('liver'),
      words: 'karaciğer histolojisi, karaciğer, karaciger, leber, liver, hepar, histoloji, histologie, mikro, mikroskobik, verdauungsorgane, leberläppchen, karaciğer lobülü, lobulus, zentralvene, vena centralis, periportalfeld, glisson-trias, portal triad, leberazinus, azinus, rappaport, hepatozyt, hepatosit, hepatocyte, sinusoid, sinüzoid, kupffer-zellen, kupffer, ito-zellen, ito, sternzellen, disse-raum, disse, gallenkanälchen, safra kanalikülü, gallenblase, safra kesesi, gallenwege, safra yolları, cholangiozyten, steatose, zirrhose, siroz, hepatitis, cholestase, liver histology, micro, microscopic, liver lobule, central vein, portal triad, portal tract, liver acinus, hepatocyte, sinusoid, kupffer cells, stellate cells, space of disse, bile canaliculus, gallbladder, bile ducts, cholangiocytes, steatosis, cirrhosis' },
    { key: 'hpbili', label: tx('Safra ve bilirubin (Karaciğer)', 'Bile and bilirubin (Liver)'), sub: tx('Mikro modu › Karaciğer › Safra: bilirubin metabolizması, safra asitleri ve enterohepatik dolaşım, ikter türleri', 'Micro mode › Liver › Bile: bilirubin metabolism, bile acids and enterohepatic circulation, types of jaundice'), run: () => actions.microMode('liver:bili'),
      words: 'safra ve bilirubin, safra, bilirubin, galle, bile, gallensäuren, gallensäure, safra asitleri, safra tuzları, gallensalze, enterohepatisch, enterohepatischer kreislauf, enterohepatik dolaşım, ikterus, gelbsucht, sarılık, ikter, hiperbilirubinemi, hyperbilirubinämie, gilbert, meulengracht, crigler-najjar, dubin-johnson, rotor, cholestase, kolestaz, urobilinogen, ürobilinojen, sterkobilin, stercobilin, biliverdin, hämolyse, hemoliz, ugt1a1, glucuronidierung, glukuronidasyon, mrp2, bsep, ntcp, asbt, cyp7a1, fxr, fgf19, cck, gallenstein, safra taşı, colestyramin, ursodesoxycholsäure, udca, karaciğer fizyolojisi, leberphysiologie, fizyoloji, physiologie, bile and bilirubin, bile acids, bile salts, enterohepatic circulation, jaundice, icterus, hyperbilirubinemia, gilbert syndrome, cholestasis, glucuronidation, gallstone, liver physiology, physiology' },
    // sindirim kanalı (Mikro modu): histoloji ve "Sindirim" sekmesi. Sözcükler öteki organların sınanan sorgularıyla çakışmaz
    // (histoloji girişinde "fizyoloji" / "physiology", iki girişte de karaciğer / safra sözcükleri yok); eşitlikte listedeki sıra kalır.
    { key: 'gmicro', label: tx('Sindirim kanalı histolojisi (Mikro)', 'Digestive tract histology (Micro)'), sub: tx('Mikro modu › Sindirim: duvar katmanları, mide, ince bağırsak, kolon, pankreas, hastalıklar', 'Micro mode › Digestive tract: wall layers, stomach, small intestine, colon, pancreas, diseases'), run: () => actions.microMode('gut'),
      words: 'sindirim kanalı histolojisi, sindirim kanalı, sindirim sistemi, mide histolojisi, bağırsak histolojisi, pankreas histolojisi, mide, ince bağırsak, kalın bağırsak, bağırsak, bagirsak, kolon, pankreas, özofagus, yemek borusu, histoloji, histologie, mikro, mikroskobik, magen-darm-trakt, verdauungstrakt, verdauungskanal, magen, dünndarm, dickdarm, darm, duodenum, jejunum, ileum, speiseröhre, ösophagus, bauchspeicheldrüse, magenschleimhaut, magendrüsen, belegzelle, belegzellen, hauptzelle, hauptzellen, nebenzellen, foveolae, zotten, krypten, lieberkühn, becherzellen, paneth-zellen, paneth, enterozyt, bürstensaum, brunner-drüsen, peyer-plaques, kerckring-falten, plexus myentericus, auerbach, meissner, taenien, appendix, langerhans-inseln, inselzellen, barrett, gastritis, ulkus, zöliakie, çölyak, morbus crohn, crohn, colitis ulcerosa, kolitis, adenom, pankreatitis, digestive tract histology, digestive tract, gastrointestinal tract, gi tract, gut histology, gut, stomach, small intestine, large intestine, intestine, bowel, colon, pancreas, oesophagus, esophagus, gastric mucosa, gastric glands, parietal cell, parietal cells, chief cell, chief cells, villi, villus, crypts, goblet cells, paneth cells, enterocyte, brush border, brunner glands, peyer patches, myenteric plexus, islets of langerhans, celiac disease, coeliac disease, crohn disease, ulcerative colitis, adenoma, pancreatitis, micro, microscopic, histology' },
    { key: 'gdig', label: tx('Sindirim fizyolojisi', 'Digestion physiology'), sub: tx('Mikro modu › Sindirim › Sindirim: mide asidi, sindirim salgıları ve enzimler, emilim, etkiler', 'Micro mode › Digestive tract › Digestion: gastric acid, digestive secretions and enzymes, absorption, influences'), run: () => actions.microMode('gut:digest'),
      words: 'sindirim fizyolojisi, sindirim, mide asidi, mide salgısı, asit salgısı, proton pompası, proton pompa inhibitörü, gastrin, sekretin, kolesistokinin, sindirim enzimleri, pankreas enzimleri, pankreas salgısı, emilim, malabsorpsiyon, ishal, yağlı dışkı, laktoz intoleransı, çölyak hastalığı, kolera, b12 vitamini, demir emilimi, verdauung, verdauungsphysiologie, magensäure, magensaft, magensaftsekretion, salzsäure, protonenpumpe, protonenpumpenhemmer, ppi, h2-blocker, histamin, somatostatin, intrinsic factor, pepsin, pepsinogen, cholezystokinin, cck, pankreassaft, pankreasenzyme, trypsin, trypsinogen, enteropeptidase, amylase, lipase, bürstensaumenzyme, lactase, resorption, sglt1, glut5, glut2, pept1, chylomikronen, eisenresorption, hepcidin, vitamin b12, malabsorption, maldigestion, diarrhö, steatorrhö, laktoseintoleranz, pankreasinsuffizienz, mukoviszidose, cholera, zollinger-ellison, helicobacter pylori, helicobacter, nsar, fizyoloji, physiologie, digestion physiology, digestion, digestive physiology, gastric acid, acid secretion, gastric juice, proton pump, proton pump inhibitor, h2 blocker, histamine, secretin, cholecystokinin, pancreatic juice, pancreatic enzymes, brush border enzymes, absorption, diarrhea, diarrhoea, steatorrhea, lactose intolerance, pancreatic insufficiency, cystic fibrosis, iron absorption, physiology' },
    { key: 'bmicro', label: tx('Beyin histolojisi (Mikro)', 'Brain histology (Micro)'), sub: tx('Beyin modu › Mikro: korteks tabakaları, nöron, glia, sinaps, beyincik, beyin zarları', 'Brain mode › Micro: cortical layers, neuron, glia, synapse, cerebellum, meninges'), run: () => actions.brainMode('micro'),
      words: 'beyin histolojisi, sinir dokusu, nervengewebe, histoloji, histologie, mikro, mikroskobik, korteks, isocortex, nöron, neuron, nervenzelle, glia, gliazellen, astrozyt, oligodendrozyt, mikroglia, sinaps, synapse, purkinje, kleinhirnrinde, blut-hirn-schranke, kan beyin bariyeri, markscheide, miyelin, ranvier, nissl, meningen, hirnhäute, brain histology, nervous tissue, micro, microscopic, cortex, neuron, nerve cell, glia, glial cells, astrocyte, oligodendrocyte, microglia, synapse, cerebellar cortex, blood-brain barrier, myelin sheath, myelin, meninges' },
    { key: 'testat', label: tx('Präparat-Testat (histoloji fotoğrafları)', 'Präparat-Testat (histology photos)'), sub: tx('Araçlar › gerçek preparat fotoğraflarında işaretli yapıyı ve preparatı tanıma: kalp, prostat, beyin, böbrek, akciğer, karaciğer, sindirim kanalı', 'Tools › recognize the marked structure and the slide on real slide photos: heart, prostate, brain, kidney, lung, liver, digestive tract'), run: () => actions.slideTest(),
      words: 'präparat, preparat, präparate, testat, histo testat, histologie testat, histoloji testi, histoloji sınavı, mikroskop, mikroskop fotoğrafı, fotoğraf, präparat erkennen, preparat tanıma, spotter, slide, histologie, histoloji, slide test, histology test, histology quiz, histology exam, microscope, micrograph, photo, slide recognition, practical exam' },
    { key: 'patho', label: tx('Patoloji vakaları', 'Pathology cases'), sub: tx('Çalışma modu: klinik tablo, soru, 3B görevi, Tekrar ve Testat', 'Study mode: clinical picture, question, 3D task, review and Testat'), run: () => actions.pathoMode(''),
      words: 'patoloji, vaka, vakalar, klinik vaka, lezyon, felç, pathologie, fall, fälle, läsion, lähmung, testat, pathology, case, cases, lesion, palsy' },
    { key: 'move', label: tx('Hareket modu (kol, bacak, gövde)', 'Joint movement (arm, leg, trunk)'), sub: tx('Çalışma modu: eklem hareketleri ve kasların boy değişimi', 'Study mode: joint movements and muscle length changes'), run: () => actions.moveMode(''),
      words: 'hareket, kol hareketi, bacak hareketi, gövde hareketi, abduksiyon, fleksiyon, bewegung, gelenk, beweglichkeit, movement, motion, range of motion, arm movement, leg movement, trunk movement, joint movement, abduction, flexion, joint' },
    // ilk açılış rehberi (tutorial.js): nesne boot sonunda hazır olur; yoksa sessizce hiçbir şey yapılmaz
    { key: 'tutorial', label: tx('Rehber', 'Tutorial'), sub: tx('Uygulamayı 1 dakikada tanı: döndürme, sistemler, katmanlar, arama, çalışma modları, testler', 'Get to know the app in 1 minute: rotating, systems, layers, search, study modes, tests'), run: () => window.__anatomi?.tutorial?.start?.(),
      words: 'tutorial, tour, help, guide, rehber, yardım, kılavuz, introduction, nasıl kullanılır, anleitung, hilfe' },
  ];
  const SIDE_TOKENS = new Set(['sag', 'sol', 'right', 'left', 'dexter', 'sinister', 'rechts', 'links']);
  // Sonuç satırı kartla aynı düzende: Latince ad, altında Almanca. Arama yalnızca Türkçe ya da İngilizce adla
  // eşleştiyse Almanca yerine eşleşen ad gösterilir; böylece sonucun neden çıktığı görülür.
  const hintFor = (o, core) => {
    const has = s => s && core.every(t => fold(s).includes(t));
    if (isEn()) {
      const head = headName(o);
      if (core.length && !has(head) && !has(o.la)) for (const s of [o.tr, o.de]) if (s && s !== head && has(s)) return s;
      return o.la && o.la !== head ? o.la : o.de && o.de !== head ? o.de : '';
    }
    if (core.length && !has(o.la) && !has(o.de)) for (const s of [o.tr, o.n]) if (s !== titleName(o) && has(s)) return s;
    return subtitleName(o) || (o.tr && o.tr !== titleName(o) ? o.tr : '');
  };
  function runSearch(q) {
    const toks = fold(q).split(' ').filter(Boolean);
    if (!toks.length) { shown = []; el.results.hidden = true; return; }
    // Sıralama: herhangi bir dildeki adı aramayla tam aynı olanlar önce (taraf sözcükleri hariç: "sol femur" -> Femur),
    // sonra herhangi bir dildeki adı arama sözcüğüyle başlayanlar, sonra bir sözcüğü öyle başlayanlar; eşitlikte kısa ad önce.
    const core = toks.filter(t => !SIDE_TOKENS.has(t)); const coreQ = core.join(' ');
    const out = [];
    for (const e of index) {
      if (!toks.every(t => e.key.includes(t))) continue;
      const starts = e.names.filter(n => core.some(t => n.startsWith(t)));
      let score = coreQ && e.names.includes(coreQ) ? -1 : starts.length ? 0 : (' ' + e.key).includes(' ' + (core[0] || toks[0])) ? 1 : 2;
      if (e.kind === 'view') score = -2;
      else if (e.kind === 'group') score += 0.5;
      // kas yapışma yerleri (İskelet sistemi > Kas yapışmaları: origo / insertio yamaları) aynı eşleşme düzeyinde kasın
      // kendisinden, başlarından ve kas grubundan sonra gelir; gizlenmez ("biceps brachii" önce kası getirir)
      else if (e.o.sub === 'attach') score += 0.6;
      if (e.kind === 'topic') score += 0.7;   // Aanki konuları yapı ve gruplardan sonra
      // gosterilmeyen bedene ozgu yapilar en sona: kadin bedeninde "Harnröhre" once kadin uretrasini getirir
      if (bothSexes()) { const x = e.kind === 'group' ? sexOfGroup(e.o.i) : e.o.x; if (x && x !== state.sex) score += 4; }
      const len = starts.length ? Math.min(...starts.map(sortLength)) : sortLength(e.name);
      out.push({ e, score: score * 1000 + len });
    }
    // eşitlikte ağaçtaki sıra: Costa prima, secunda…; görünüm ve Aanki konularının adı yok, eşitlikte listedeki sıra kalır
    const named = e => e.kind !== 'view' && e.kind !== 'topic';
    out.sort((a, b) => a.score - b.score || (named(a.e) && named(b.e) ? byName(a.e.o, b.e.o) : 0));
    shown = out.slice(0, 40).map(o => o.e); active = shown.length ? 0 : -1;
    el.results.innerHTML = shown.length ? shown.map((e, i) => {
      if (e.kind === 'view') return `<button class="res${i === active ? ' on' : ''}" data-i="${i}"><i class="dot view"></i><span class="label"><span class="t">${esc(e.o.label)}</span><small>${esc(e.o.sub)}</small></span><span class="tag">${tx('görünüm', 'view')}</span></button>`;
      if (e.kind === 'topic') return `<button class="res${i === active ? ' on' : ''}" data-i="${i}" title="${esc(`${e.o.place}\n${e.o.title}`)}"><i class="dot aanki"></i><span class="label"><span class="t" lang="de">${esc(e.o.label)}</span><small>${esc(e.o.place)}</small></span><span class="tag">Aanki</span></button>`;
      const o = e.o, hint = hintFor(o, core);
      // alt satırın dili (ekran okuyucu; içerik dili arayüz dilinden ayrı)
      const hl = !hint ? '' : hint === o.la ? ' lang="la"' : hint === o.de ? ' lang="de"' : hint === o.tr && hint !== o.n ? ' lang="tr"' : '';
      const end = e.kind === 'group' ? sexMark(sexOfGroup(o.i)) + `<span class="tag">${tx('grup', 'group')}</span>` : sexMark(o.x) + (o.sd ? `<span class="side ${o.sd}">${SIDE[o.sd]}</span>` : '');
      return `<button class="res${i === active ? ' on' : ''}" data-i="${i}" title="${namesTip(o)}"><i class="dot ${o.s}"></i><span class="label"><span class="t"${headIsLa(o) ? ' lang="la"' : ''}>${esc(headName(o))}</span>${hint ? `<small${hl}>${esc(hint)}</small>` : ''}</span>${end}</button>`;
    }).join('') : `<div class="nores">${tx('Sonuç yok', 'No results')}</div>`;
    el.results.hidden = false;
  }
  function choose(i) {
    const e = shown[i]; if (!e) return;
    el.results.hidden = true; el.search.blur();
    if (e.kind === 'view') e.o.run();
    else if (e.kind === 'topic') actions.selectTopic(e.o.id);
    else if (e.kind === 'group') actions.selectGroup(e.o.i, { focus: true }); else actions.selectItem(e.o.id, { focus: true });
  }
  el.search.addEventListener('input', () => runSearch(el.search.value));
  el.search.addEventListener('focus', () => { if (el.search.value) runSearch(el.search.value); });
  el.search.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!shown.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length;
      $$('.res', el.results).forEach((b, i) => b.classList.toggle('on', i === active));
      $('.res.on', el.results)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { el.results.hidden = true; el.search.blur(); }
    e.stopPropagation();
  });
  el.results.addEventListener('mousedown', e => { const b = e.target.closest('.res'); if (b) { e.preventDefault(); choose(+b.dataset.i); } });
  document.addEventListener('mousedown', e => { if (!e.target.closest('#search-wrap')) el.results.hidden = true; });

  // ---------- ipucu balonu ----------
  function tooltip(rec, x, y) {
    if (!rec) { el.tooltip.hidden = true; return; }
    // Kartla aynı düzen: kalın Latince, altında Almanca (Almanca yoksa Türkçe).
    const title = headName(rec), sub = isEn() ? (rec.la && rec.la !== title ? rec.la : rec.de && rec.de !== title ? rec.de : '') : subtitleName(rec) || (rec.tr && rec.tr !== title ? rec.tr : '');
    el.tooltip.innerHTML = `<b>${esc(title)}</b>${rec.sd ? `<span class="side ${rec.sd}">${SIDE[rec.sd]}</span>` : ''}${sub ? `<small>${esc(sub)}</small>` : ''}`;
    el.tooltip.hidden = false;
    const w = el.tooltip.offsetWidth, h = el.tooltip.offsetHeight;
    el.tooltip.style.left = Math.min(x + 16, window.innerWidth - w - 8) + 'px';
    el.tooltip.style.top = Math.min(y + 18, window.innerHeight - h - 8) + 'px';
  }

  // ---------- genel güncelleme ----------
  function update({ reveal: doReveal } = {}) {
    for (const b of $$('button[data-mode]', el.modes)) b.classList.toggle('active', b.dataset.mode === state.mode);
    for (const seg of $$('.seg[data-layer]', el.layers)) for (const b of $$('button', seg)) b.classList.toggle('active', state.layer[seg.dataset.layer] === b.dataset.st);
    for (const c of $$('input[data-sub]', el.layers)) c.checked = state.sub[c.dataset.sub] !== false;
    for (const l of $$('.layer', el.layers)) {
      l.classList.toggle('current', l.dataset.sys === state.mode);
      l.classList.toggle('off', state.layer[l.dataset.sys] === 'hide');   // gizli katmanın alt katmanları yer kaplamasın
    }
    el.isolateBar.hidden = !state.isolate;
    if (el.peelTool) { const h = peelHTML(null); el.peelTool.hidden = !h; if (h) el.peelTool.querySelector('.peel-slot').innerHTML = h; }
    el.sex.hidden = !bothSexes();
    for (const b of $$('button[data-sex]', el.sex)) { const on = b.dataset.sex === state.sex; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
    renderInfo();
    if (doReveal && state.primary?.type === 'item') reveal(model.items.get(state.primary.id));
    markTree();
    markAanki();
  }

  // Aanki konuları yüklenince: ağacın ikinci görünümü ve aramadaki konular
  function setAanki(a, sexOf, askable, view) {
    aanki = a; if (sexOf) topicSexOf = sexOf; if (askable) topicAskable = askable; if (view) topicViewOf = view;
    el.treeView.hidden = false;
    buildAanki();
    for (const t of aanki.topics) {
      const names = [t.title, t.label].map(fold);
      index.push({ kind: 'topic', o: t, key: fold(`${t.label} ${t.place} ${t.fach || ''} aanki${t.kind === 'abp' ? ' abp lerntag' : ''}`), name: fold(t.title), names });
    }
    let v = 'sys'; try { v = localStorage.getItem(TREE_KEY) || 'sys'; } catch { /* varsayılan */ }
    setTreeView(v);
  }

  return {
    buildLayers, buildTree, buildIndex, update, tooltip, setAanki,
    setMuscles(mu) { muscles = mu; update(); },
    setTours(list) { tours = list || []; },
    registerPanel(type, p) { panels[type] = p; },
    setPending(sys, on, failed = false) {
      const b = $(`button[data-mode="${sys}"]`, el.modes); if (!b) return;
      b.classList.toggle('pending', on); b.classList.toggle('failed', failed);
      if (failed) b.title = tx(`${SYSTEMS[sys].label}: model yüklenemedi`, `${SYSTEMS[sys].label}: model failed to load`);
    },
    // "Sistemleri gerektiğinde yükle" açıkken henüz istenmemiş sistem: soluk, ilk dokunuşta yüklenir
    setIdle(sys, on) {
      const b = $(`button[data-mode="${sys}"]`, el.modes); if (!b || b.classList.contains('failed')) return;
      b.classList.toggle('idle', on);
      b.title = on ? tx(`${b.dataset.title}: seçince yüklenir`, `${b.dataset.title}: loads when selected`) : b.dataset.title;
    },
    // Seçilen yapının sistemi hâlâ yükleniyorsa kısa bir bilgi göster (sys = null: gizle).
    setLoadingHint(sys) { clearTimeout(toastTimer); el.toast.hidden = !sys; if (sys) el.toast.textContent = tx(`${SYSTEMS[sys].title} yükleniyor…`, `Loading ${SYSTEMS[sys].title.toLowerCase()}…`); },
    // Kısa bilgi (ör. "Kadın anatomisine geçildi"), birkaç saniye sonra kaybolur.
    notify(text) { clearTimeout(toastTimer); el.toast.textContent = text; el.toast.hidden = false; toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2500); },
    setLoading(text, frac) { el.loadText.textContent = text; el.loadBar.style.width = Math.round(frac * 100) + '%'; },
    hideLoading() { el.loading.classList.add('done'); setTimeout(() => { el.loading.hidden = true; }, 400); },
    fail(msg) { el.loadText.textContent = msg; el.loading.classList.add('error'); },
  };
}
