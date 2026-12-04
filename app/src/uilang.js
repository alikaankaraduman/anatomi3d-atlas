// Arayüz dili (2026-12-03, sahibin isteği: "sayfanın ilk kullanım dilini İngilizce yap; profilime yabancılar giriyor"):
// menüler, düğmeler, panel başlıkları, ipuçları, bildirimler, Hakkında ve ilk açılış rehberi İngilizce ('en') ya da
// Türkçe ('tr'). Test dili (testlang.js: DE | TR) ve çalışma içeriği (verideki Almanca terimler ve Türkçe açıklamalar)
// bundan bağımsızdır; içerik ileride parça parça İngilizceye çevrilir (veride `en` alanı: pick()).
//  - Seçim CİHAZ başınadır ('anatomi3d.uiLang.v1'; kullanıcı profilinden önce, ilk açılışta gerekir).
//  - İlk açılış: kayıt yoksa ve cihazda uygulamanın başka bir kaydı varsa ('anatomi3d.' ile başlayan herhangi bir anahtar:
//    eski kullanıcı, sahip ve kişisel bağlantının alıcısı) Türkçe; adres kişisel bağlantıysa (#g= / #k=) Türkçe; yoksa İngilizce.
//    Karar hemen kaydedilir (sonraki açılışlarda aynı dil). Bu modül main.js'de İLK içe aktarılan modüllerden biridir:
//    başka modüller depolamaya yazmadan önce değerlendirilmelidir.
//  - tx(tr, en): o anki dilde metin (en yoksa ya da boşsa tr). Modül düzeyindeki sabit tablolarda da kullanılabilir:
//    dil değişince sayfa yeniden yüklenir (setUiLang), yani her metin açılışta bir kez hesaplanır.
//  - pick(obj, field): dil İngilizceyse ve veride İngilizce karşılığı varsa onu, yoksa Türkçe alanı döndürür. Karşılık:
//    `tr` -> `en`, `<ad>_tr` -> `<ad>_en` (title_tr, intro_tr …), öbür alanlar `<alan>_en` (tip -> tip_en).
//  - applyStatic(root): index.html'deki durağan metinler. Türkçe metin HTML'de kalır; İngilizcesi data-en (textContent),
//    data-en-html (innerHTML; yalnız kendi yazdığımız sabit metin), data-en-title, data-en-aria-label,
//    data-en-placeholder özniteliklerinde. Dil İngilizceyse açılışta bir kez uygulanır.
// İçe aktarılırken DOM'a yalnız <html lang> için dokunur; depolama yoksa (gizli pencere vb.) yalnız bellekte İngilizce.

export const UI_LANGS = ['en', 'tr'];
export const UI_KEY = 'anatomi3d.uiLang.v1';

function firstLang() {
  try {
    const h = String(location.hash || '');
    if (/(^#|&)(g|k)=/.test(h)) return 'tr';   // kişisel bağlantı: alıcı Türkçe okur
  } catch { /* adres yok (Node testi) */ }
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('anatomi3d.') && k !== UI_KEY) return 'tr';   // bu cihazda uygulama önceden kullanılmış
    }
  } catch { /* depolama yok */ }
  return 'en';
}

let lang = 'en';
try {
  const v = localStorage.getItem(UI_KEY);
  if (UI_LANGS.includes(v)) lang = v;
  else { lang = firstLang(); localStorage.setItem(UI_KEY, lang); }
} catch { lang = firstLang(); }
try { document.documentElement.lang = lang; } catch { /* DOM yok */ }

export const uiLang = () => lang;
export const isEn = () => lang === 'en';
export const tx = (tr, en) => (lang === 'en' && en != null && en !== '' ? en : tr);
export function pick(obj, field = 'tr') {
  if (!obj) return '';
  if (lang === 'en') {
    const en = field === 'tr' ? obj.en : obj[field.endsWith('_tr') ? `${field.slice(0, -3)}_en` : `${field}_en`];
    if (en != null && en !== '') return en;
  }
  return obj[field] ?? '';
}

// Dil değişince sayfa yeniden yüklenir (adres parçası korunur): her modül metnini yeni dilde baştan kurar.
export function setUiLang(l) {
  if (!UI_LANGS.includes(l) || l === lang) return;
  try { localStorage.setItem(UI_KEY, l); } catch { /* yalnız bu oturum: yeniden yüklemede ilk açılış kuralı */ }
  location.reload();
}

const ATTRS = [['data-en-title', 'title'], ['data-en-aria-label', 'aria-label'], ['data-en-placeholder', 'placeholder']];
export function applyStatic(root = document) {
  if (lang !== 'en') return;
  for (const el of root.querySelectorAll('[data-en]')) el.textContent = el.getAttribute('data-en');
  for (const el of root.querySelectorAll('[data-en-html]')) el.innerHTML = el.getAttribute('data-en-html');
  for (const [src, dst] of ATTRS) for (const el of root.querySelectorAll(`[${src}]`)) el.setAttribute(dst, el.getAttribute(src));
}
