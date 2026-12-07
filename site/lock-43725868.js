// Anatomi 3D kilit sayfası (site kilidi, 2026-12-07; ayrıntı: tools/site-lock-lib.mjs).
// Sunucudaki index.html bu sayfadır. Uygulamanın kendisi (app.html, assets/, kendi verileri) şifrelidir; service worker
// (sw.js) onları bu cihazda saklanan içerik anahtarıyla açar ve sayfaya verir.
//  1. Açılışta service worker kaydedilir: ilk ziyarette kurulumu (yaklaşık 10 MB) şifre yazılırken başlar.
//  2. Cihazda bu sürümün anahtarı zaten varsa sayfa service worker'ı atlayarak açılmıştır (Ctrl+Shift+R ya da ilk kayıt):
//     bir kez yeniden yüklenir. Service worker'ın kendisi bu sayfayı verdiyse anahtar kullanılamamıştır: nedeni
//     (lock-status mesajı) gösterilir ve şifre yeniden istenir. Kendiliğinden yeniden yükleme 10 sn içinde en çok üç kez
//     yapılır (döngü olmasın); şifre girilince sayaç sıfırlanır.
//  3. Şifre küçük harfe çevrilir, harf ve rakam dışı her şey (tire, boşluk) atılır (norm, tools/site-lock-lib.mjs
//     normPassword ile aynı); PBKDF2-SHA256 (access.json'daki tuz ve tekrar sayısı) ile türetilen anahtarla içerik
//     anahtarı AES-KW'den açılır. Yanlış şifrede açma başarısız olur.
//  4. Anahtar dışa aktarılamaz bir CryptoKey olarak IndexedDB'ye yazılır (anatomi3d-lock / keys / <kid>); tarayıcı
//     CryptoKey saklayamazsa (DataCloneError) ham baytlar yazılır. Bekleyen yeni bir service worker varsa (bu sayfa
//     yeni sürüme aittir) hemen devreye alınır; sonra sayfa yeniden yüklenir ve service worker uygulamayı verir.
// localStorage'a yalnız kullanıcı dil seçerse ya da kilidi açınca yazılır: uygulamanın arayüz dili (anatomi3d.uiLang.v1:
// en ya da tr; Almanca seçilince en; kilit açılınca yalnız henüz seçilmemişse) ve bu sayfanın kendi dili (a3dLock.lang). 'anatomi3d.' ile başlayan başka bir anahtar yazılmaz:
// uygulama onları "bu cihazda daha önce kullanılmış" sayar (src/uilang.js, src/tutorial.js).
const UI_KEY = 'anatomi3d.uiLang.v1', OWN_KEY = 'a3dLock.lang', RELOAD_KEY = 'a3dLock.reload';
const DB = 'anatomi3d-lock', STORE = 'keys';
const $ = id => document.getElementById(id);

const T = {
  en: {
    intro: 'This 3D anatomy atlas is in a closed test. Enter the password you received to open it.',
    label: 'Password', show: 'Show', hide: 'Hide', open: 'Open',
    once: 'You only need to enter it once on this device. After that the app also works offline.',
    note: 'The 3D models and the microscope photos keep their free licences and are not locked.',
    licences: 'Licences', privacy: 'Privacy', langs: 'Language',
    checking: 'Checking the password…',
    wrong: 'Wrong password. Please check it and try again.',
    empty: 'Please enter the password.',
    preparing: 'Password accepted. Preparing the app; the first time this downloads about 10 MB…',
    opening: 'Opening the app…',
    unsupported: 'This browser cannot open the app: it needs service workers, which private windows of some browsers and some in-app browsers do not offer. Please open the link in a normal window of Chrome, Edge, Firefox or Safari.',
    swfail: 'The app could not be set up in this browser ({0}). Please try a normal window of Chrome, Edge, Firefox or Safari.',
    offline: 'You are offline and the app has not been saved on this device yet. Please connect to the internet once.',
    failed: 'Something went wrong ({0}). Please try again.',
    broken: 'The app could not be opened on this device ({0}). Please enter the password again.',
    stuck: 'The app did not open automatically. Please enter the password again.',
  },
  de: {
    intro: 'Dieser 3D-Anatomieatlas befindet sich in einem geschlossenen Test. Geben Sie zum Öffnen das Passwort ein, das Sie erhalten haben.',
    label: 'Passwort', show: 'Anzeigen', hide: 'Verbergen', open: 'Öffnen',
    once: 'Das ist auf diesem Gerät nur einmal nötig. Danach funktioniert die App auch offline.',
    note: 'Die 3D-Modelle und die Mikroskopfotos behalten ihre freien Lizenzen und sind nicht gesperrt.',
    licences: 'Lizenzen', privacy: 'Datenschutz', langs: 'Sprache',
    checking: 'Passwort wird geprüft …',
    wrong: 'Falsches Passwort. Bitte prüfen Sie es und versuchen Sie es erneut.',
    empty: 'Bitte geben Sie das Passwort ein.',
    preparing: 'Passwort korrekt. Die App wird vorbereitet; beim ersten Mal werden etwa 10 MB geladen …',
    opening: 'Die App wird geöffnet …',
    unsupported: 'Dieser Browser kann die App nicht öffnen: Sie benötigt Service Worker, die private Fenster mancher Browser und manche In-App-Browser nicht bieten. Bitte öffnen Sie den Link in einem normalen Fenster von Chrome, Edge, Firefox oder Safari.',
    swfail: 'Die App konnte in diesem Browser nicht eingerichtet werden ({0}). Bitte versuchen Sie es in einem normalen Fenster von Chrome, Edge, Firefox oder Safari.',
    offline: 'Sie sind offline, und die App ist auf diesem Gerät noch nicht gespeichert. Bitte verbinden Sie sich einmal mit dem Internet.',
    failed: 'Etwas ist schiefgegangen ({0}). Bitte versuchen Sie es erneut.',
    broken: 'Die App konnte auf diesem Gerät nicht geöffnet werden ({0}). Bitte geben Sie das Passwort erneut ein.',
    stuck: 'Die App hat sich nicht automatisch geöffnet. Bitte geben Sie das Passwort erneut ein.',
  },
  tr: {
    intro: 'Bu 3B anatomi atlası kapalı testte. Açmak için sana verilen şifreyi gir.',
    label: 'Şifre', show: 'Göster', hide: 'Gizle', open: 'Aç',
    once: 'Bu cihazda yalnız bir kez gerekir. Sonra uygulama çevrimdışı da çalışır.',
    note: '3B modeller ve mikroskop fotoğrafları özgür lisanslarını korur, kilitli değildir.',
    licences: 'Lisanslar', privacy: 'Gizlilik', langs: 'Dil',
    checking: 'Şifre denetleniyor…',
    wrong: 'Şifre yanlış. Denetleyip yeniden dene.',
    empty: 'Şifreyi gir.',
    preparing: 'Şifre doğru. Uygulama hazırlanıyor; ilk seferde yaklaşık 10 MB iner…',
    opening: 'Uygulama açılıyor…',
    unsupported: 'Bu tarayıcı uygulamayı açamıyor: service worker gerekiyor; bazı tarayıcıların gizli pencerelerinde ve bazı uygulama içi tarayıcılarda bu yok. Bağlantıyı Chrome, Edge, Firefox ya da Safari\'nin normal bir penceresinde aç.',
    swfail: 'Uygulama bu tarayıcıda kurulamadı ({0}). Chrome, Edge, Firefox ya da Safari\'nin normal bir penceresinde dene.',
    offline: 'Çevrimdışısın ve uygulama bu cihaza henüz kaydedilmedi. Bir kez internete bağlan.',
    failed: 'Bir şeyler ters gitti ({0}). Yeniden dene.',
    broken: 'Uygulama bu cihazda açılamadı ({0}). Şifreyi yeniden gir.',
    stuck: 'Uygulama kendiliğinden açılmadı. Şifreyi yeniden gir.',
  },
};

const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
function firstLang() {
  const own = read(OWN_KEY);
  if (T[own]) return own;
  if (/(^#|&)(g|k)=/.test(location.hash)) return 'tr';   // kişisel bağlantı: uygulama da Türkçe açılır (src/uilang.js)
  if (read(UI_KEY) === 'tr') return 'tr';
  for (const l of navigator.languages || [navigator.language || '']) {
    const p = String(l).slice(0, 2).toLowerCase();
    if (T[p]) return p;
  }
  return 'en';
}
let lang = firstLang();
const msg = { key: '', arg: '', bad: false };
const t = (k, a = '') => (T[lang][k] ?? T.en[k]).replace('{0}', a);
function render() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of document.querySelectorAll('[data-t-aria]')) el.setAttribute('aria-label', t(el.dataset.tAria));
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  $('show').textContent = t($('pw').type === 'password' ? 'show' : 'hide');
  $('msg').textContent = msg.key ? t(msg.key, msg.arg) : '';
  $('msg').classList.toggle('bad', msg.bad);
}
function say(key, arg = '', bad = false) { Object.assign(msg, { key, arg: String(arg).slice(0, 160), bad }); render(); }
function busy(on) { for (const id of ['pw', 'go', 'show']) $(id).disabled = on; }

// ---------- IndexedDB (service worker aynı veritabanını okur: public/sw.js) ----------
function idb() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('IndexedDB blocked'));
  });
}
async function inStore(mode, fn) {
  const db = await idb();
  try {
    return await new Promise((res, rej) => {
      const tr = db.transaction(STORE, mode), req = fn(tr.objectStore(STORE));
      let out;
      if (req) req.onsuccess = () => { out = req.result; };
      tr.oncomplete = () => res(out);
      tr.onerror = () => rej(tr.error);
      tr.onabort = () => rej(tr.error || new Error('IndexedDB aborted'));
    });
  } finally { db.close(); }
}
const getRec = kid => inStore('readonly', s => s.get(kid));
const putRec = (kid, v) => inStore('readwrite', s => s.put(v, kid));
const keepOnly = kid => inStore('readwrite', s => { const r = s.getAllKeys(); r.onsuccess = () => { for (const k of r.result) if (k !== kid) s.delete(k); }; });

// ---------- erişim belgesi ve şifre ----------
let accessP = null;
function access() {
  accessP ||= fetch('access.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error('access.json: HTTP ' + r.status); return r.json(); })
    .then(a => { if (!a || a.v !== 1 || !a.kid || !Number.isInteger(a.iter) || !Array.isArray(a.slots)) throw new Error('access.json'); return a; })
    .catch(e => { accessP = null; throw e; });
  return accessP;
}
export const norm = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function unwrap(pw, a, extractable) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm(pw)), 'PBKDF2', false, ['deriveKey']);
  for (const s of a.slots) {
    const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(s.salt), iterations: a.iter, hash: 'SHA-256' }, base, { name: 'AES-KW', length: 256 }, false, ['unwrapKey']);
    try { return await crypto.subtle.unwrapKey('raw', bytes(s.wrapped), kek, 'AES-KW', { name: 'AES-GCM', length: 256 }, extractable, ['decrypt']); }
    catch { /* bu yuvanın şifresi değil */ }
  }
  return null;
}

// ---------- service worker ----------
const supported = () => 'serviceWorker' in navigator && window.isSecureContext && !!(window.crypto && crypto.subtle) && 'indexedDB' in window;
let regP = null;
function reached(w, states) {
  return new Promise((res, rej) => {
    const check = () => {
      if (states.includes(w.state)) { w.removeEventListener('statechange', check); res(); }
      else if (w.state === 'redundant') { w.removeEventListener('statechange', check); rej(new Error('service worker install failed')); }
    };
    w.addEventListener('statechange', check); check();
  });
}
function ask(sw, m, ms = 8000) {
  return new Promise((res, rej) => {
    const ch = new MessageChannel(), timer = setTimeout(() => rej(new Error('service worker timeout')), ms);
    ch.port1.onmessage = e => { clearTimeout(timer); res(e.data || {}); };
    sw.postMessage(m, [ch.port2]);
  });
}
// Döngü koruması: kendiliğinden yeniden yükleme 10 sn içinde en çok üç kez (ör. kilidi açınca bir kez, hemen ardından
// iki kez Ctrl+Shift+R). Gerçek bir döngü (service worker sayfayı hiç denetlemiyor) üç yüklemeden sonra durur ve şifre
// yeniden istenir. Kullanıcı şifre girdiyse sayaç baştan başlar.
function mayReload(userAction) {
  let r = { t: 0, n: 0 };
  if (!userAction) { try { r = JSON.parse(sessionStorage.getItem(RELOAD_KEY)) || r; } catch { /* yok ya da bozuk */ } }
  const n = Date.now() - r.t < 10000 ? r.n + 1 : 1;
  if (n > 3) return false;
  try { sessionStorage.setItem(RELOAD_KEY, JSON.stringify({ t: Date.now(), n })); } catch { /* yalnız döngü koruması */ }
  return true;
}
async function openApp(userAction) {
  const reg = await regP;
  if (reg.installing) await reached(reg.installing, ['installed', 'activating', 'activated']);
  // bekleyen yeni sürüm: bu sayfa ona aittir, hemen devreye alınır (eski sürümün sekmeleri kendiliğinden yenilenir)
  const w = reg.waiting;
  if (w) { w.postMessage({ type: 'skip-waiting' }); await reached(w, ['activated']); }
  else await navigator.serviceWorker.ready;
  if (!mayReload(userAction)) { busy(false); say('stuck', '', true); return; }
  location.reload();
}

async function submit(e) {
  e.preventDefault();
  if ($('go').disabled) return;
  const pw = $('pw').value;
  if (!norm(pw)) { say('empty', '', true); $('pw').focus(); return; }
  busy(true); say('checking');
  try {
    const a = await access();
    const key = await unwrap(pw, a, false);
    if (!key) { busy(false); say('wrong', '', true); $('pw').focus(); $('pw').select(); return; }
    try { await putRec(a.kid, { key }); }
    catch (err) {
      if (err?.name !== 'DataCloneError') throw err;
      const ex = await unwrap(pw, a, true);   // bu tarayıcı CryptoKey saklayamıyor: ham anahtar
      await putRec(a.kid, { raw: await crypto.subtle.exportKey('raw', ex) });
    }
    keepOnly(a.kid).catch(() => {});        // eski anahtarlar (new-key sonrası) silinir
    // uygulamanın arayüz dili henüz seçilmemişse bu sayfanınki geçer (Türkçe ya da İngilizce; Almanca arayüz yok)
    try { if (!localStorage.getItem(UI_KEY)) localStorage.setItem(UI_KEY, lang === 'tr' ? 'tr' : 'en'); } catch { /* depolama yok */ }
    try { await navigator.storage?.persist?.(); } catch { /* izin verilmezse tarayıcı yer darlığında silebilir */ }
    say('preparing');
    await openApp(true);
  } catch (err) {
    busy(false);
    say(navigator.onLine === false ? 'offline' : 'failed', err?.message || err, true);
  }
}

async function boot() {
  render();
  document.documentElement.classList.remove('pending');
  for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try { localStorage.setItem(OWN_KEY, lang); localStorage.setItem(UI_KEY, lang === 'tr' ? 'tr' : 'en'); } catch { /* yalnız bu sayfa */ }
    render();
  });
  $('show').addEventListener('click', () => {
    const shown = $('pw').type === 'password';
    $('pw').type = shown ? 'text' : 'password';
    $('show').setAttribute('aria-pressed', String(shown));
    render();
  });
  $('lock-form').addEventListener('submit', submit);
  if (!supported()) { busy(true); say('unsupported', '', true); return; }
  regP = navigator.serviceWorker.register('sw.js', { scope: './' });
  regP.catch(err => { busy(true); say('swfail', err?.message || err, true); });
  if (matchMedia('(pointer: fine)').matches) $('pw').focus();

  // bu cihazda zaten açılmış mı?
  let a, rec;
  try { a = await access(); }
  catch { if (navigator.onLine === false && !navigator.serviceWorker.controller) say('offline', '', true); return; }
  try { rec = await getRec(a.kid); } catch { return; }
  if (!rec) return;
  const ctl = navigator.serviceWorker.controller;
  if (ctl) {
    // bu sayfayı service worker verdi, yani anahtarı kullanamadı: nedenini sor
    const st = await ask(ctl, { type: 'lock-status' }).catch(err => ({ error: String(err?.message || err) }));
    if (!(st.key && !st.error)) { say(navigator.onLine === false ? 'offline' : 'broken', st.error || 'no key', true); return; }
  }
  try { say('opening'); busy(true); await openApp(false); }
  catch (err) { busy(false); say('swfail', err?.message || err, true); }
}
boot();
