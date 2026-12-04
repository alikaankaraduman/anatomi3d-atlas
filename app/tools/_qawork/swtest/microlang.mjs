// Mikro görünümlerinin arayüz dili (2026-12-03, İngilizce arayüz): organ histolojisi modu (prostat, böbrek, akciğer,
// karaciğer, sindirim kanalı: her basamak, öğe kartı, preparat fotoğrafı, işaret ve "Adları gizle", Test sekmesi), ek sekmeler
// (Nefron, Solunum, Safra: üç görünüm; Sindirim: dört görünüm; liste öğesi, adım, etki, oynat / durdur) ve kalbin ve beynin
// Mikro sekmesi (aynı micro-view.js). Sindirim kanalının içeriği iki dillidir: İngilizce arayüzde açıklamalar da İngilizce
// gelir ([data-content] taşıdıkları için taranmazlar; içeriğin dilini micro-build.mjs / digest-build.mjs denetler).
// Her durumda #info panelinin görünen metninde ve title / aria-label özniteliklerinde Türkçe arayüz metni aranır
// (Türkçeye özgü harfler ğ ı ş İ ç ya da sık Türkçe arayüz sözcükleri). Çalışma içeriği hariç: [data-content] (verideki
// Türkçe açıklamalar, çizim notları) ve lang="de" / "la" / "tr" taşıyan öğeler. Ek olarak bildirimler (#toast).
// UI_LANG=en ile çalıştır (cdp.mjs); UI_LANG=tr ile beklenen: her durumda Türkçe metin bulunur (sınamanın kendisinin
// sınaması, `trHits` durumların en az %90'ı). Ekran görüntüleri: microlang-<genişlik>-<ad>.png. `problems` boş olmalı.
// Kullanım: CDP_PORT=… UI_LANG=en node microlang.mjs [adres] [genişlik yükseklik]
import { connect } from './cdp.mjs';
import { start, tools } from './microlib.mjs';
const ORIGIN = process.argv[2] || 'http://localhost:5173/', W = +process.argv[3] || 1400, H = +process.argv[4] || 900;
const EN = process.env.UI_LANG === 'en';
const c = await connect();
const T = tools(c, W), { ev } = T;
const out = { size: `${W}x${H}`, lang: null, states: 0, trHits: 0, problems: [], perTarget: {} };
const SCAN = `(() => {
  const root = document.getElementById('info'), res = [];
  const STRONG = /[ğışİĞŞçÇ]/, WORDS = /(^|[^\\p{L}])(ve|bir|ya da|ile|için|Kapat|Oynat|Durdur|Önceki|Sonraki|Yükleniyor|Basamak|Şema|Gerçek|Adları|gizle|Mikro|Nefron|Solunum|Safra|Sindirim|Emilim|Sol|Sağ|Erkek|Kadın|Kaynak|Foto|seç|tıkla|yok|var)(?=$|[^\\p{L}])/u;
  const tr = t => STRONG.test(t) || WORDS.test(t);
  // yalnız panelin içindeki işaret sayılır (Türkçe arayüzde <html lang="tr"> her şeyi atlatırdı)
  const skip = el => { const x = el.closest('[data-content],[lang="de"],[lang="la"],[lang="tr"]'); return !!x && root.contains(x); };
  const path = el => { const p = []; for (let e = el; e && e !== root && p.length < 3; e = e.parentElement) p.unshift(e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '')); return p.join('>'); };
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; };
  if (!root) return res;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.replace(/\\s+/g, ' ').trim(), el = n.parentElement;
    if (!t || !el || skip(el) || !vis(el)) continue;
    if (tr(t)) res.push(path(el) + ': ' + t.slice(0, 90));
  }
  for (const el of root.querySelectorAll('[title],[aria-label]')) for (const a of ['title', 'aria-label']) {
    const v = el.getAttribute(a); if (v && !skip(el) && tr(v)) res.push(path(el) + ' @' + a + ': ' + v.slice(0, 90));
  }
  const toast = document.getElementById('toast'); if (toast && !toast.hidden && tr(toast.textContent || '')) res.push('#toast: ' + toast.textContent.slice(0, 90));
  return [...new Set(res)];
})()`;
let cur = '';
// aynı metin bir kez yazılır (sorun satırı: '<durum> | <yol>: <metin>')
const seen = () => new Set(out.problems.map(p => p.slice(p.indexOf(' | ') + 3).replace(/^[^:]*: /, '')));
async function scan(where) {
  // sayfa açılışta işaretlenir (mark): işaret yoksa Vite sayfayı yeniledi, hedef baştan denenir
  if (!(await ev(`!!window.__mlMark`).catch(() => false))) throw new Error('sayfa yenilendi');
  out.states++;
  const r = await ev(SCAN);
  out.perTarget[cur] = (out.perTarget[cur] || 0) + 1;
  if (r.length) out.trHits++;
  if (EN) for (const x of r) { const k = x.replace(/^[^:]*: /, ''); if (seen().has(k)) continue; out.problems.push(`${where} | ${x}`); }
}
const tap = sel => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`);
const tapAt = (sel, i) => ev(`(() => { const e = document.querySelectorAll(${JSON.stringify(sel)})[${i}]; if (e) e.click(); return !!e; })()`);
const count = sel => ev(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const sleep = ms => c.sleep(ms);
const shot = name => c.shot(`microlang-${W}-${name}.png`);

// Mikro görünümü (micro-view.js): her basamak, ilk öğe açık, preparatlar (her basamağın ilki), işaret, adları gizle
async function microView(name, view, tabSel) {
  const n = await ev(`${view}.data.levels.length`);
  for (let i = 0; i < n; i++) {
    await tap(`#info [data-ml="${i}"]`); await sleep(500);
    await scan(`${name} basamak ${i + 1}`);
    if (await tap('#info .mk-list .mk-item')) { await sleep(300); await scan(`${name} basamak ${i + 1} öğe`); await tap('#info .mk-list .mk-item.on'); await sleep(200); }
    if (await count('#info .sl-switch button[data-slv]:not([data-slv=""])')) {
      await tap('#info .sl-switch button[data-slv]:not([data-slv=""])');
      for (let k = 0; k < 20; k++) { await sleep(400); if ((await ev(`${view}.slides.state.state`)) === '') break; }
      await scan(`${name} basamak ${i + 1} preparat`);
      if (i === 0) await shot(`${name}-slide`);
      await tap('#info .sl-marks li'); await sleep(300); await scan(`${name} basamak ${i + 1} işaret`);
      await tap('#info [data-slh]'); await sleep(300); await scan(`${name} basamak ${i + 1} adları gizli`);
      await tap('#info [data-slh]'); await sleep(200);
      await tap('#info .sl-switch button[data-slv=""]'); await sleep(400);
    }
    if (i === 0) await shot(`${name}-l1`);
  }
  await tap('#info [data-ml="0"]'); await sleep(400);
  if (tabSel) { await tap(tabSel); await sleep(1200); await scan(`${name} Test`); await tap('#info .qopt'); await sleep(300); await scan(`${name} Test cevaplı`); }
}

// ek sekme: görünüm başına varsayılan, liste öğesi, adım, etki, oynat / durdur
async function physio(name, base, views, pfx) {
  for (const v of views) {
    await ev(`location.hash = ${JSON.stringify(base + ':' + v)}; 1`); await sleep(1800);
    const where = `${name} ${v}`;
    await scan(where);
    await shot(`${name}-${v}`);
    // oynat / durdur düğmesi iki durumda
    if (await tap(`#info [data-${pfx}a="play"]`)) { await sleep(300); await scan(where + ' oynat'); await tap(`#info [data-${pfx}a="play"]`); await sleep(200); }
    // liste öğesi (segment / hacim / öğe), içindeki ilk çip
    if (await tap('#info .mk-list .mk-item')) { await sleep(500); await scan(where + ' öğe'); if (await tap('#info .mk-item.on .ch-chip')) { await sleep(400); await scan(where + ' çip'); } }
    // adım
    if (await tap('#info .ch-steps li')) { await sleep(500); await scan(where + ' adım'); await tap(`#info [data-${pfx}a="next"]`); await sleep(400); await scan(where + ' sonraki adım'); }
    // etki: her gruptan ilki
    const nm = await count('#info .ch-mods button');
    for (const i of [0, Math.floor(nm / 2), nm - 1].filter((x, j, a) => x >= 0 && a.indexOf(x) === j)) {
      await tapAt('#info .ch-mods button', i); await sleep(600); await scan(`${where} etki ${i}`);
      if (await tap('#info .ch-card .ch-chip')) { await sleep(400); await scan(`${where} etki ${i} hedef`); }
    }
  }
}

const ORG = [
  { key: 'prostate' }, { key: 'kidney', base: '#m=micro:kidney:nephron', views: ['seg', 'conc', 'mod'], pfx: 'kn' },
  { key: 'lung', base: '#m=micro:lung:resp', views: ['mech', 'gas', 'mod'], pfx: 'br' }, { key: 'liver', base: '#m=micro:liver:bili', views: ['bil', 'acid', 'mod'], pfx: 'bl' },
  { key: 'gut', base: '#m=micro:gut:digest', views: ['acid', 'enz', 'abs', 'mod'], pfx: 'dg' },
];
async function organ(o) {
  cur = o.key;
  const ok = await start(c, ORIGIN + '#m=micro:' + o.key, `window.__anatomi?.state?.primary?.type === 'micro' && !!window.__anatomi.micro.view.data`, W, H, { settle: 1500 });
  if (!ok) { out.problems.push(`${o.key}: açılmadı`); return; }
  await ev(`window.__mlMark = 1`);
  out.lang ||= await ev(`document.documentElement.lang`);
  await microView(o.key, 'window.__anatomi.micro.view', '#info [data-mmt="quiz"]');
  await tap('#info [data-mmt="micro"]'); await sleep(800);
  if (o.base) await physio(o.key, o.base, o.views, o.pfx);
  // beden değişimi bildirimi (prostat: kadın bedene geçince mod kapanır) ve moddan çıkış
  if (o.key === 'prostate') { await ev(`(() => { window.__anatomi.actions.setSex('f'); return 1; })()`); await sleep(500); await scan('prostat kadın beden bildirimi'); await ev(`(() => { window.__anatomi.actions.setSex('m'); return 1; })()`); await sleep(800); }
}
// kalbin ve beynin Mikro sekmesi (micro-view.js ortak; panelin kendi düğmeleri B ajanının dosyalarındadır)
async function other([key, hash, view, prim]) {
  cur = key;
  const ok = await start(c, ORIGIN + hash, `window.__anatomi?.state?.primary?.type === '${prim}' && !!${view}?.data`, W, H, { settle: 1500 });
  if (!ok) { out.problems.push(`${key}: açılmadı`); return; }
  await ev(`window.__mlMark = 1`);
  await microView(key + ' mikro', view, null);
}
// Vite sayfayı yenilerse (başka bir kaynak dosya değişti) o hedef baştan denenir (en çok 4 kez)
const ONLY = process.env.ONLY || '';
const JOBS = [...ORG.map(o => [o.key, () => organ(o)]),
  ...[['heart', '#m=heart:micro', 'window.__anatomi.heart.micro', 'heart'], ['brain', '#m=brain:micro', 'window.__anatomi.brain.micro', 'brain']].map(x => [x[0], () => other(x)])]
  .filter(([k]) => !ONLY || ONLY.split(',').includes(k));
for (const [key, job] of JOBS) {
  for (let attempt = 1; ; attempt++) {
    const before = { p: out.problems.length, s: out.states, h: out.trHits, n: out.perTarget[key] || 0 };
    try { await job(); break; } catch (e) {
      out.problems.length = before.p; out.states = before.s; out.trHits = before.h; out.perTarget[key] = before.n;
      if (attempt >= 4) { out.problems.push(`${key}: sınama tamamlanamadı: ${String(e.message).slice(0, 160)}`); break; }
      console.error(`${key} deneme ${attempt}: ${String(e.message).slice(0, 120)} -> yeniden`);
    }
  }
}
out.errors = c.errors().filter(e => !/setPointerCapture/.test(e)).slice(0, 10);
// Türkçe arayüzde hemen her durumda Türkçe arayüz metni görünür (ör. "Mikro modundan çık", "Basamak", çipler)
if (!EN && out.trHits < out.states * 0.9) out.problems.push(`Türkçe arayüzde Türkçe metin az bulundu (${out.trHits} / ${out.states} durum): sınama çalışmıyor`);
console.log(JSON.stringify(out, null, 1));
await c.send('Emulation.clearDeviceMetricsOverride', {});
c.close();
