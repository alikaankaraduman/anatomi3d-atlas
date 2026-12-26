// Anatomi 3D service worker (kütüphanesiz). Yalnız derlenmiş uygulamada kaydedilir (src/pwa.js, import.meta.env.PROD).
//
// Dosya listesi ve sürüm derlemede yazılır (vite.config.js, anatomiSW): her dosya için içerik özeti ve boyut.
// Önbellek anahtarı dosya yolu + "?v=<özet>"tir; böylece yeni bir derleme hiçbir zaman eski veriyi sunmaz, değişmeyen
// dosyalar ise yeniden indirilmez (önceki sürümün önbelleğinden kopyalanır).
//  - Uygulama kabuğu (index.html, assets/*, data/*.json, simgeler, manifest): kurulumda önbelleğe alınır,
//    sürüme bağlı önbellekte durur (anatomi3d-shell-<sürüm>); eski sürümlerinki etkinleşmede silinir.
//  - Modeller (models/*.glb): önce önbellek; ilk kullanımda ya da "Hepsini indir" ile gelir. Tek bir kalıcı önbellekte
//    durur (anatomi3d-models); listede artık olmayan özetler etkinleşmede silinir.
//  - Sayfa açılışı (navigate; yalnız uygulama adresi, doğrudan açılan .json/.glb değil): önbellekteki index.html;
//    yoksa ağdan alınıp yeniden önbelleğe konur; ağ da yoksa kısa bir çevrimdışı sayfası.
//  - Ağdan gelen her dosya sürümlü adresten istenir ve içerik özeti denetlenir (fetchAndPut). Tek istisna index.html:
//    barındırıcı sayfaya ek yapmışsa özet yerine sürümün giriş dosyalarına başvurup başvurmadığına bakılır.
//  - Yeni sürüm bekler (waiting): sayfa "Yeni sürüm hazır" gösterir, "Yenile" ile skip-waiting mesajı gelir.
//  - Site kilidi (yalnız GitHub Pages derlemesi, 2026-12-07; tools/site-lock-lib.mjs): B.lock = { kid, shell }. Listede
//    şifreli işaretli dosyalar (B.files[p][2] === 1: app.html, assets/*, kendi veri dosyaları) önbellekte de şifreli
//    durur; sayfaya verilirken cihazdaki içerik anahtarıyla açılır (AES-GCM). Anahtarı kilit sayfası (index.html,
//    lock-*.js) şifreden türetip IndexedDB'ye yazar (anatomi3d-lock / keys / <kid>). Anahtar varsa uygulama adresi
//    (kapsam kökü, index.html, app.html) açılmış app.html'i alır; yoksa ya da açılamazsa kilit sayfasını. Anahtarsız
//    bir şifreli dosya isteği 403 alır. Etkinleşmede başka kid'lerin anahtarları silinir (new-key sonrası).
self.__BUILD__ = {"version":"bfecb603b1","files":{"access.json":["a3c6f42607d2",161],"app.html":["21af92de1840",70724,1],"assets/esm-CCaaGlgb.js":["bedd204e8393",7932,1],"assets/index-B_CfY9Wh.js":["2202fb60a551",2571602,1],"assets/index-eae7fImq.css":["44694db0fced",120549,1],"assets/web-Bs_xM6C_.js":["d4c15238549c",874,1],"data/aanki.json":["b9e909eb66ba",130298,1],"data/brain-slides.json":["666bd84d1a19",50763,1],"data/brain.json":["efce3744961e",317618,1],"data/conduction.json":["2491caa86e74",85267,1],"data/gut-digest.json":["626edb2e25c4",249286,1],"data/gut-slides.json":["c581329fd40f",126080,1],"data/head.json":["b8d726886785",440274,1],"data/heart-channels.json":["e26b2437e11d",155453,1],"data/heart-micro.json":["3e8e0941b671",155802,1],"data/heart-slides.json":["848208d5c6cc",43615,1],"data/holes.json":["ba79bfb808ae",528278],"data/kidney-nephron.json":["937c2b109a33",273644,1],"data/kidney-slides.json":["645d032bd039",55408,1],"data/liver-bile.json":["664230dade51",200746,1],"data/liver-slides.json":["806b76da8d4f",83521,1],"data/locomotor.json":["1d12a2aa8c5c",529415,1],"data/lung-breath.json":["979ae2c79279",228349,1],"data/lung-slides.json":["88e79d9befb2",60002,1],"data/lymph-slides.json":["61172fc62a14",114994,1],"data/lymph.json":["00b5f8685580",357962,1],"data/meta.json":["45222c4b6d5e",814189],"data/micro-brain.json":["e33f3ce7af2f",187860,1],"data/micro-gut.json":["18bdf484966a",259563,1],"data/micro-kidney.json":["9056f6154144",230337,1],"data/micro-liver.json":["e01625a81068",240890,1],"data/micro-lung.json":["cd32ed7f8f63",248083,1],"data/micro-lymph.json":["21f19886db4b",235997,1],"data/micro-prostate.json":["777b30442509",135969,1],"data/motion-leg.json":["fc9e39e1d23a",65983,1],"data/motion-spine.json":["829d5819540b",181913,1],"data/motion.json":["e25eeb05a00c",92279,1],"data/muscle-depth.json":["5242e5b81bdb",4469,1],"data/muscles.json":["7682ab7864e0",339665,1],"data/patho-index.json":["aad09f9c01e9",31456,1],"data/patho.json":["4ac16b53abe0",999332,1],"data/prostate-slides.json":["d331a74f1c9e",34216,1],"data/quiz-de.json":["cba5729cb259",484542,1],"data/quiz-en.json":["2e2a25828eac",477594,1],"data/reflexes.json":["8a83979f23c2",13311,1],"data/sections.json":["7fc64c7049a3",389872,1],"data/situs.json":["49e51309772a",295593,1],"data/thorax.json":["bf5e2d5d0580",371155,1],"data/uro.json":["d1fb204b9710",393977,1],"data/vessels.json":["f3d02d7200e7",354604,1],"favicon.svg":["b8e713400d94",357],"gizlilik.html":["c9318371e95d",20267],"icons/apple-touch-icon.png":["21781c26865a",1585],"icons/icon-192.png":["eaaa1e9e378d",2055],"icons/icon-512.png":["ef3ba805bd2f",6771],"icons/maskable-512.png":["6f8dbe2f2461",4746],"index.html":["cc7ce4748377",2835],"lisanslar.txt":["e2612d868b48",58779],"lock-3d65da6a.css":["3d65da6a3673",3706],"lock-cd797688.js":["cd7976886dd9",19455],"manifest.webmanifest":["244bdfa2a3fa",842],"models/attach.glb":["15a2c89ec092",1515816],"models/attachf.glb":["e3e2b09b1885",295700],"models/attachm.glb":["0afd3bfea938",203376],"models/bartholin.glb":["249d8f1a7bcc",14000],"models/bones.glb":["87f097e73fc6",2869980],"models/breasts.glb":["291236fdd421",869748],"models/female.glb":["43d1bf96370d",237528],"models/femalejoints.glb":["61ac10267e52",133312],"models/femalepelvis.glb":["e61a73cfa262",174916],"models/histo/br-astro.jpg":["5b92b0afcfaa",378793],"models/histo/br-cerebellum.jpg":["61ba8f2d1cbc",436989],"models/histo/br-choroid.jpg":["dcaee9539b2c",180745],"models/histo/br-cortex.jpg":["835c38dc0abd",608606],"models/histo/br-microglia.jpg":["ce43d63653b6",319644],"models/histo/br-myelin.jpg":["e79efbecf118",472215],"models/histo/br-purkinje.jpg":["ea002b6cde1a",325806],"models/histo/br-pyramidal.jpg":["c2aae4f0b8cb",196334],"models/histo/br-synapse.jpg":["05c9e60f1e60",287415],"models/histo/gb-ras.jpg":["72370a0d24f0",310409],"models/histo/gb-wall.jpg":["cc76592d45a2",250634],"models/histo/glanzstreifen.jpg":["1711b7f6a893",262937],"models/histo/gut-acinus.jpg":["a212724350bc",634386],"models/histo/gut-adenoma.jpg":["98aa6448822b",313823],"models/histo/gut-anal.jpg":["96c23d6672b5",456187],"models/histo/gut-barrett.jpg":["5f26d3b0bc39",262909],"models/histo/gut-brunner.jpg":["9a6999823b5e",218885],"models/histo/gut-celiac.jpg":["6ab57aaa71bc",302517],"models/histo/gut-colitis.jpg":["c58b599f021d",644242],"models/histo/gut-colon.jpg":["684214ca18e8",251515],"models/histo/gut-crohn.jpg":["53e5c6b456ff",378100],"models/histo/gut-esophagus.jpg":["39756bd8cc2e",477097],"models/histo/gut-fundus.jpg":["56df4ea15810",520963],"models/histo/gut-gastritis.jpg":["9bd3adb35220",472751],"models/histo/gut-islet.jpg":["a988b0780e08",454378],"models/histo/gut-pancreatitis.jpg":["9c563669004a",307488],"models/histo/gut-paneth.jpg":["4c585b42d415",267161],"models/histo/gut-parietal.jpg":["ec5ddbdd002b",112506],"models/histo/gut-peyer.jpg":["e320772e819f",433848],"models/histo/gut-pylorus.jpg":["e79f6503d706",482054],"models/histo/gut-ulcer.jpg":["45337f200f8d",341811],"models/histo/gut-villus.jpg":["108d860e2488",587921],"models/histo/kid-cortex.jpg":["b5b6547a58ac",497455],"models/histo/kid-crescent.jpg":["5ed94f1a4185",482556],"models/histo/kid-efface.jpg":["5e4581ed3631",141472],"models/histo/kid-jga.jpg":["a91dec67f273",151480],"models/histo/kid-medulla.jpg":["765614ec9c6b",506911],"models/histo/kid-nierenrinde.jpg":["7d758fb33e70",536645],"models/histo/kid-papilla.jpg":["e7c948b7132c",212998],"models/histo/kid-pas.jpg":["79954d8e50cd",511844],"models/histo/kid-sem.jpg":["134108d701c3",236318],"models/histo/kid-tem.jpg":["0ccab0750383",253102],"models/histo/kid-tubules.jpg":["a828820f9cd9",440033],"models/histo/lipofuscin.jpg":["78f41e43dbbf",504566],"models/histo/liv-central.jpg":["2f6feef80305",322718],"models/histo/liv-cholestasis.jpg":["c610b998770a",351676],"models/histo/liv-cirrhosis.jpg":["597a22a9b6ea",447081],"models/histo/liv-congestion.jpg":["df7a623fc83f",543114],"models/histo/liv-hcc.jpg":["64f72175c9aa",277709],"models/histo/liv-hepatitis.jpg":["8a51d795ddfa",349817],"models/histo/liv-hepatocyte.jpg":["b1bbddbeee33",192885],"models/histo/liv-lobule.jpg":["9ecffe3913fa",216872],"models/histo/liv-sinusoid.jpg":["7f7dfb2131cd",245254],"models/histo/liv-steatohep.jpg":["aa3ae2c43968",338639],"models/histo/liv-steatosis.jpg":["7c22b1e84578",401752],"models/histo/liv-triad.jpg":["fc2acef9c5ed",687423],"models/histo/lung-acinus.jpg":["12ece17ce683",258459],"models/histo/lung-alveoli.jpg":["97b622fd4b68",68676],"models/histo/lung-asthma.jpg":["22b024a7b5a0",141312],"models/histo/lung-bronchiole.jpg":["4ce51946bd34",305551],"models/histo/lung-bronchus.jpg":["f7a56b321620",215371],"models/histo/lung-emphysema.jpg":["9d6e188ac23e",124043],"models/histo/lung-epithel.jpg":["c56ea2bb1510",448524],"models/histo/lung-fibrosis.jpg":["d5e4c49525c6",379202],"models/histo/lung-overview.jpg":["c7c1b431aafb",365916],"models/histo/lung-pneumonia.jpg":["9f996ebbe226",492695],"models/histo/lung-tem.jpg":["b64d753955f3",331008],"models/histo/lung-trachea.jpg":["819aefbecb7d",150874],"models/histo/lym-adenoid.jpg":["a636bd90bb0e",443392],"models/histo/lym-dlbcl.jpg":["ed227579afd9",657319],"models/histo/lym-follicular.jpg":["aec52fb5df98",622421],"models/histo/lym-gc.jpg":["14bb7dfaa883",493430],"models/histo/lym-granuloma.jpg":["4bee5aa0ac54",224571],"models/histo/lym-hassall.jpg":["6d6189cda1eb",343698],"models/histo/lym-hodgkin.jpg":["7fdacc79da1a",466197],"models/histo/lym-howelljolly.jpg":["4b2ff7fe8bcf",55098],"models/histo/lym-hyperplasia.jpg":["f2a6c0562881",452073],"models/histo/lym-metastasis.jpg":["63956167f021",356159],"models/histo/lym-node.jpg":["6eb93c82c7da",492241],"models/histo/lym-redpulp.jpg":["eab30c786f95",135643],"models/histo/lym-reticular.jpg":["b37db0f153a7",651352],"models/histo/lym-sinus.jpg":["eb1cd05e6a93",710008],"models/histo/lym-spleen.jpg":["233a30197c37",231623],"models/histo/lym-thymoma.jpg":["3b6718f589dd",553823],"models/histo/lym-thymus.jpg":["db329ede2a52",278440],"models/histo/lym-tonsil.jpg":["b7501d88e9f2",522962],"models/histo/lym-whitepulp.jpg":["1acfd937ec2f",422187],"models/histo/mi-granulation.jpg":["d6dee16e1039",120858],"models/histo/mi-necrosis.jpg":["9a91fa36c26a",143906],"models/histo/mi-neutrophils.jpg":["525854e18579",188678],"models/histo/mi-scar.jpg":["b8257e9ffb67",113681],"models/histo/myo-eh.jpg":["49f931b66a51",373072],"models/histo/myo-he.jpg":["a0c27351a2bc",271848],"models/histo/pro-amylacea.jpg":["06e39fef63a4",241133],"models/histo/pro-bph.jpg":["5d9f1be31869",470705],"models/histo/pro-ca.jpg":["6e64cd70790e",358498],"models/histo/pro-epithel.jpg":["f848c1c519cf",162984],"models/histo/pro-ihc.jpg":["052e8b37d90b",114923],"models/histo/pro-normal.jpg":["f9a4a5376bc5",356639],"models/histo/purkinje.jpg":["94b9587d9eb9",130126],"models/histo/sa-node.jpg":["cbffa9ed511a",361949],"models/histo/sarcomere-tem.jpg":["ede9774d87f3",403203],"models/histo/skeletal.jpg":["3c791a7fe6bc",267839],"models/histo/smooth.jpg":["263051febdb9",365234],"models/joints.glb":["cc11f0df79ab",2015404],"models/kidneys.glb":["812dee363531",281592],"models/lymph.glb":["1ba44fc5ef1c",863272],"models/motion-arm.bin":["e04ab8cd125c",757305],"models/motion-leg.bin":["4da7b4b8dc93",840699],"models/motion-spine.bin":["862a8798fffe",2319174],"models/muscles.glb":["aa80edd792dc",10402792],"models/nerves.glb":["7d920839ff23",4791184],"models/organs.glb":["a02fdf1eeea8",1565504],"models/urethra.glb":["a67055387816",14792],"models/vessels.glb":["f6fe3bd356de",4380508],"models/vulva.glb":["78e6b54574f5",37536]},"entry":["lock-3d65da6a.css","lock-cd797688.js"],"lock":{"kid":"5860b7207c450722","shell":"app.html"}};
const B = self.__BUILD__ || { version: 'dev', files: {} };
const PREFIX = 'anatomi3d-';
const SHELL = PREFIX + 'shell-' + B.version;
const MODELS = PREFIX + 'models';
const scope = new URL(self.registration.scope);

// kapsam içindeki göreli yol (ör. 'models/bones.glb'); kapsam dışı ya da başka köken: null
function relPath(url) {
  const u = new URL(url);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return null;
  try { return decodeURIComponent(u.pathname.slice(scope.pathname.length)); } catch { return null; }
}
const isModel = p => p.startsWith('models/');
const keyOf = p => new URL(p + '?v=' + B.files[p][0], scope).href;
const cacheFor = p => (isModel(p) ? MODELS : SHELL);
const PRECACHE = Object.keys(B.files).filter(p => !isModel(p));

// ---------- site kilidi ----------
const LOCK = B.lock || null;
const isEnc = p => !!(B.files[p] && B.files[p][2]);
const KDB = 'anatomi3d-lock', KSTORE = 'keys';
const MAGIC = [0x41, 0x33, 0x45, 0x31];   // "A3E1" | IV (12) | şifreli metin + GCM etiketi
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8' };
// keyWhy: anahtar neden yüklenemedi (kayıt yok, kayıtta kullanılabilir anahtar yok, depo hatası); kilit sayfası sorar
let KEY = null, keyP = null, lockError = '', keyWhy = '';
function keyStore(mode, fn) {
  return new Promise((res, rej) => {
    const o = indexedDB.open(KDB, 1);
    o.onupgradeneeded = () => o.result.createObjectStore(KSTORE);
    o.onerror = () => rej(o.error);
    o.onsuccess = () => {
      const db = o.result, tr = db.transaction(KSTORE, mode), req = fn(tr.objectStore(KSTORE));
      let out;
      if (req) req.onsuccess = () => { out = req.result; };
      tr.oncomplete = () => { db.close(); res(out); };
      tr.onerror = tr.onabort = () => { db.close(); rej(tr.error || new Error('IndexedDB')); };
    };
  });
}
// Cihazdaki içerik anahtarı (yoksa null). Bulunan anahtar bu service worker'ın ömrü boyunca bellekte tutulur.
function contentKey() {
  if (KEY || !LOCK) return Promise.resolve(KEY);
  keyP ||= keyStore('readonly', s => s.get(LOCK.kid))
    .then(async rec => {
      if (!rec) { keyWhy = 'no record'; return null; }
      KEY = rec.key || (rec.raw ? await crypto.subtle.importKey('raw', rec.raw, 'AES-GCM', false, ['decrypt']) : null);
      keyWhy = KEY ? '' : 'record without a usable key';
      return KEY;
    })
    .catch(err => { keyWhy = 'key store: ' + String((err && (err.name || err.message)) || err); throw err; })
    .finally(() => { keyP = null; });
  return keyP;
}
// Kilit sayfası anahtarı kendisi verdi (lock-set): bu service worker depodaki kaydı kullanamıyorsa (Mobile Safari'de
// görüldü, 23.12.2026: sayfa kaydı okuyor, service worker "anahtar yok" diyor) anahtar bellekte tutulur ve service
// worker'ın kendi eliyle ham olarak depoya yazılır; yazılamazsa yalnız bu service worker'ın ömrü boyunca geçerlidir.
async function takeKey(raw) {
  const k = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  KEY = k; lockError = ''; keyWhy = '';
  let stored = true;
  try { await keyStore('readwrite', s => s.put({ raw }, LOCK.kid)); } catch { stored = false; }
  return stored;
}
const forgetOtherKeys = () => keyStore('readwrite', s => { const r = s.getAllKeys(); r.onsuccess = () => { for (const k of r.result) if (k !== LOCK.kid) s.delete(k); }; });
// Şifreli yanıt -> açık yanıt; anahtar yoksa ya da açılamazsa null (neden lock-status mesajıyla okunur)
async function opened(p, res) {
  const key = await contentKey().catch(() => null);
  if (!key) return null;
  try {
    const b = new Uint8Array(await res.arrayBuffer());
    if (b.length < 32 || MAGIC.some((m, i) => b[i] !== m)) throw new Error('not encrypted');
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(4, 16) }, key, b.subarray(16));
    lockError = '';
    return new Response(plain, { status: 200, headers: { 'Content-Type': TYPES[p.slice(p.lastIndexOf('.') + 1)] || 'application/octet-stream' } });
  } catch (err) {
    lockError = p + ': ' + (err && err.name === 'OperationError' ? 'decryption failed' : String((err && err.message) || err));
    KEY = null;   // bir sonraki istekte anahtar yeniden okunur
    return null;
  }
}
const lockedResponse = () => new Response('', { status: 403, statusText: 'Locked' });

// Dosyayı önbelleğe koy ve yanıtı döndür. Aynı özetle başka bir önbellekte (önceki sürüm) varsa oradan kopyalanır.
// İstek sürümlü adrese gider ("?v=<özet>"): statik sunucular sorguyu yok sayar, CDN önbellekleri ise onu ayrı bir
// adres sayar, böylece kenar sunucudaki eski bir kopya yeni sürüm diye gelmez. Gövdenin özeti yine de denetlenir;
// tutmazsa (yayın sırasında karışık sürüm) önbelleğe yazılmaz. Yanıt gövdeden yeniden kurulur: yönlendirilmiş bir
// yanıt (ör. /index.html -> /) sayfa açılışına (navigate) verilemez.
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
// index.html için ikinci bir ölçüt: bazı barındırıcılar HTML'e yolda kendi öğelerini ekler (Netlify ücretsiz planda bir
// yorum satırı ve rozet betiği), o zaman bayt özeti tutmaz ve bütün kurulum düşerdi. Sayfa bu sürümün adında özet
// taşıyan giriş dosyalarına (B.entry: assets/index-<özet>.js/.css) başvuruyorsa bu sürüme aittir ve kabul edilir;
// başka bir sürümün sayfası (yayın sırasında karışık sürüm) başka adlara başvurur ve yine reddedilir.
// Öteki HTML belgeleri (gizlilik.html) için de bayt özeti aranmaz: barındırıcı ekini her HTML sayfasına yapar, bu
// belgeler de hiçbir giriş dosyasına başvurmaz; eski bir kopyaları zararsızdır (düz metin sayfası).
// Şifreli belgeler (app.html) bu istisnayı almaz: yalnız bayt özetiyle kabul edilir.
const sameBuildPage = (p, body) => p.endsWith('.html') && !isEnc(p) && (p !== 'index.html' || (Array.isArray(B.entry) && B.entry.length > 0
  && (html => B.entry.every(a => html.includes(a)))(new TextDecoder().decode(body))));
async function fetchAndPut(p) {
  const key = keyOf(p), c = await caches.open(cacheFor(p));
  const old = await caches.match(key);
  if (old) { await c.put(key, old.clone()); return old; }
  // 'no-cache': tarayıcının HTTP önbelleği sunucuya sormadan eski bir kopya vermesin
  const res = await fetch(new Request(key, { cache: 'no-cache' }));
  if (!res.ok) throw new Error(`${p}: HTTP ${res.status}`);
  const body = await res.arrayBuffer();
  if (hex(await crypto.subtle.digest('SHA-256', body)).slice(0, 12) !== B.files[p][0] && !sameBuildPage(p, body)) throw new Error(`${p}: sunucudaki dosya bu sürümle eşleşmiyor`);
  const clean = new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  await c.put(key, clean.clone());
  return clean;
}
async function cached(p) { return !!(await caches.match(keyOf(p))); }

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // altışar altışar: kabuk ve veri yaklaşık 2,5 MB
    const list = [...PRECACHE];
    await Promise.all(Array.from({ length: 6 }, async () => { while (list.length) await fetchAndPut(list.shift()); }));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIX + 'shell-') && k !== SHELL) await caches.delete(k);
    const want = new Set(Object.keys(B.files).filter(isModel).map(keyOf));
    const mc = await caches.open(MODELS);
    for (const req of await mc.keys()) if (!want.has(req.url)) await mc.delete(req);
    if (LOCK) await forgetOtherKeys().catch(() => {});
    await self.clients.claim();
  })());
});

// Çevrimdışı sayfası. Service worker arayüz dili kaydını (localStorage) okuyamaz: tarayıcının dili Almanca ya da Türkçeyse
// o dilde, değilse İngilizce.
const OFFLINE_TEXT = {
  en: 'You are offline and the app has not been saved on this device yet.<br>Open it once while you are online.',
  de: 'Du bist offline und die App ist noch nicht auf diesem Gerät gespeichert.<br>Öffne sie einmal, wenn du online bist.',
  tr: 'Çevrimdışısınız ve uygulama henüz bu cihaza kaydedilmedi.<br>İnternete bağlanınca bir kez açın.',
};
function offline() {
  let l = 'en';
  try { const p = String((self.navigator.languages || [])[0] || self.navigator.language || '').toLowerCase().slice(0, 2); if (OFFLINE_TEXT[p]) l = p; } catch { /* dil bilinmiyor */ }
  const html = '<!doctype html><html lang="' + l + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>Anatomi 3D</title><body style="margin:0;display:grid;place-items:center;height:100vh;background:#26282d;color:#dfe2e8;font:15px system-ui,sans-serif;text-align:center">'
    + '<div><h1 style="font-size:20px">Anatomi 3D</h1><p>' + OFFLINE_TEXT[l] + '</p></div>';
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

async function navigate(req) {
  if (!B.files['index.html']) return fetch(req);
  // kilitli site: anahtar varsa açılmış uygulama sayfası; yoksa (ya da açılamazsa) aşağıdaki index.html, yani kilit sayfası
  if (LOCK && B.files[LOCK.shell] && await contentKey().catch(() => null)) {
    const app = await cacheFirst(LOCK.shell).then(res => opened(LOCK.shell, res))
      .catch(err => { lockError = LOCK.shell + ': ' + String((err && err.message) || err); return null; });   // ör. çevrimdışı ve önbellekte yok
    if (app) return app;
  }
  const hit = await caches.match(keyOf('index.html'));
  if (hit) return hit;
  // önbellekte yok (kurulum yarım kaldı ya da "Önbelleği temizle"): ağdan alınıp yeniden önbelleğe konur
  try { return await fetchAndPut('index.html'); } catch { /* ağ yok ya da sunucudaki sürüm tutmuyor */ }
  try { return await fetch(req); }
  catch { return offline(); }
}
async function cacheFirst(p) {
  const hit = await caches.match(keyOf(p));
  if (hit) return hit;
  try { return await fetchAndPut(p); }
  catch { return fetch(new URL(p, scope).href); }   // önbelleğe yazılamadıysa (ör. depolama dolu) yalnız ağdan
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const p = relPath(req.url); if (p === null) return;
  if (req.mode === 'navigate') {
    // yalnız uygulamanın kendi adresi (kapsam kökü ya da index.html) uygulama kabuğunu alır. Başka bir yol
    // (ör. yanlış yazılmış /foo/bar) kabuğu almaz: kabuk oradan göreli dosyalarını bulamaz ve sayfa boş kalırdı.
    // Listedeki belgeler (lisanslar.txt, gizlilik.html) önbellekten açılır ki çevrimdışıyken de okunabilsin; doğrudan
    // açılan bir model ya da veri dosyası olduğu gibi ağdan gelir.
    if (p === '' || p === 'index.html' || (LOCK && p === LOCK.shell)) e.respondWith(navigate(req));
    else if (B.files[p] && (p.endsWith('.txt') || p.endsWith('.html'))) e.respondWith(cacheFirst(p).catch(() => offline()));
    return;
  }
  if (!B.files[p]) return;   // listede olmayan istekler (ör. geliştirme dosyaları) doğrudan ağa gider
  if (isEnc(p)) { e.respondWith(cacheFirst(p).then(res => opened(p, res)).then(r => r || lockedResponse(), lockedResponse)); return; }
  e.respondWith(cacheFirst(p));
});

// Sayfadan gelen mesajlar; yanıt MessageChannel portundan döner.
self.addEventListener('message', e => {
  const d = e.data || {}, reply = v => e.ports[0]?.postMessage(v);
  if (d.type === 'skip-waiting') { self.skipWaiting(); return; }
  e.waitUntil((async () => {
    try {
      if (d.type === 'status') {
        const files = await Promise.all(Object.entries(B.files).map(async ([p, [, size]]) => ({ p, size, cached: await cached(p) })));
        reply({ ok: true, version: B.version, files });
      } else if (d.type === 'cache') {
        // verilen yolları (yalnız listedekiler) önbelleğe al; zaten varsa dokunma
        let n = 0;
        for (const p of d.paths || []) if (B.files[p] && !(await cached(p))) { await fetchAndPut(p); n++; }
        reply({ ok: true, n });
      } else if (d.type === 'lock-status') {
        // kilit sayfası sorar: bu service worker uygulamayı neden vermedi
        const has = !!(LOCK && await contentKey().catch(() => null));
        reply({ ok: true, lock: !!LOCK, kid: LOCK ? LOCK.kid : null, key: has, error: lockError, why: has ? '' : keyWhy });
      } else if (d.type === 'lock-set') {
        // kilit sayfası içerik anahtarını ham olarak verir (yalnız aynı kökenin sayfaları mesaj atabilir)
        if (!LOCK || d.kid !== LOCK.kid || !(d.raw instanceof ArrayBuffer) || d.raw.byteLength !== 32) reply({ ok: false, key: false, error: 'bad key message' });
        else reply({ ok: true, key: true, stored: await takeKey(d.raw) });
      } else if (d.type === 'clear') {
        for (const k of await caches.keys()) if (k.startsWith(PREFIX)) await caches.delete(k);
        reply({ ok: true });
      } else reply({ ok: false, error: 'bilinmeyen mesaj' });
    } catch (err) { reply({ ok: false, error: String(err?.message || err) }); }
  })());
});
