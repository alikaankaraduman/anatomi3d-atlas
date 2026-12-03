// Karaciğerin "Safra" (fizyoloji) sekmesinin SABİT anahtarları: data/work/micro/SPEC-LIVER-BILE.md ile aynı anahtarlar,
// aynı sıra. Sahne kodu (src/liver-bile.js) ve veri derleyicisi (bile-build.mjs) bu anahtarlara göre çalışır.
// Adlar, değerler, yerler, biçimler (`form`), laboratuvar değerleri ve hedefler YALNIZ yer tutucu veri içindir
// (bile-build.mjs --placeholder; içerik dosyası henüz yokken): gerçek metinler ve değerler içerik dosyasından
// (data/work/micro/liver/bile.json) gelir.
// Anahtar alanları çakışmaz: bir anahtar ya bilirubin öğesi (bilirubin), ya safra asidi öğesi (acids), ya ikter (jaundice)
// ya da safra asidi bozukluğudur (bileacid); derin bağlantı #m=micro:liver:bili:<görünüm>:<anahtar> ve soruların `show`
// alanı buna dayanır. `path` ve `cycle` adımları kendi alanlarındadır (sorular onları topluca "path" / "cycle" diye gösterir).

// bilirubin metabolizmasının öğeleri: [anahtar, Almanca ad, yer tutucu değer]
export const BILIRUBIN = [
  ['rbc', 'Abbau gealterter Erythrozyten', 'ca. 120 Tage'], ['heme', 'Häm-Oxygenase', 'Häm → Biliverdin + CO + Fe²⁺'],
  ['biliverdin', 'Biliverdin und Biliverdinreduktase', 'grün; NADPH'], ['ucb', 'Unkonjugiertes (indirektes) Bilirubin', 'an Albumin'],
  ['uptake', 'Aufnahme in den Hepatozyten', 'OATP1B1 / 1B3'], ['ugt', 'Glucuronidierung', 'UGT1A1'],
  ['mrp2', 'Kanalikuläre Sekretion', 'MRP2 (ABCC2)'], ['cb', 'Konjugiertes (direktes) Bilirubin', 'wasserlöslich'],
  ['gut', 'Darm: Dekonjugation und Reduktion', 'β-Glucuronidasen'], ['stercobilin', 'Sterkobilin', 'braune Stuhlfarbe'],
  ['ubg', 'Urobilinogen', 'enterohepatisch und renal'],
];
// bilirubinin yolu, sırayla: [anahtar, Almanca ad, yer, biçim] (biçim: FORMS)
export const PATH = [
  ['spleen', 'Abbau der Erythrozyten in Makrophagen', 'Milz', 'heme'], ['split', 'Häm → Biliverdin → Bilirubin', 'Makrophage', 'biliverdin'],
  ['transport', 'Transport im Blut an Albumin', 'Blut', 'ucb'], ['enter', 'Aufnahme in den Hepatozyten', 'Leber', 'ucb'],
  ['conjugate', 'Glucuronidierung im ER', 'Hepatozyt', 'cb'], ['secrete', 'Sekretion in die Galle', 'Gallenwege', 'cb'],
  ['bacteria', 'Darm: Dekonjugation, Urobilinogen', 'Kolon', 'ubg'], ['excrete', 'Sterkobilin im Stuhl; Urobilinogen enterohepatisch und renal', 'Stuhl, Urin', 'stercobilin'],
];
// safra asitleri ve safra: [anahtar, Almanca ad, yer tutucu değer]
export const ACIDS = [
  ['synthesis', 'Synthese aus Cholesterin', 'CYP7A1'], ['primary', 'Primäre Gallensäuren', 'Cholsäure, Chenodesoxycholsäure'],
  ['conjugation', 'Konjugation mit Glycin oder Taurin', 'Gallensalze'], ['bsep', 'Kanalikuläre Sekretion', 'BSEP (ABCB11)'],
  ['bile', 'Galle', 'ca. 600 ml / Tag'], ['gallbladder', 'Gallenblase', 'ca. 30-50 ml, 5-10-fach eingedickt'],
  ['micelle', 'Mizellen', 'Fettverdauung'], ['ileum', 'Rückresorption im terminalen Ileum', 'ASBT, ca. 95 %'],
  ['ntcp', 'Pfortader und Aufnahme über NTCP', 'Na⁺-abhängig'], ['secondary', 'Sekundäre Gallensäuren', 'Desoxy-, Lithocholsäure'],
  ['fxr', 'Regulation über FXR und FGF19', 'negative Rückkopplung'],
];
// safra asitlerinin enterohepatik dolaşımı, sırayla: [anahtar, Almanca ad, yer, miktar]
export const CYCLE = [
  ['make', 'Synthese und Sekretion in der Leber', 'Leber', 'ca. 0,2-0,6 g / Tag neu'], ['store', 'Speicherung und Eindickung in der Gallenblase', 'Gallenblase', 'ca. 5-10-fach'],
  ['meal', 'Mahlzeit: CCK, Kontraktion, Galle ins Duodenum', 'Duodenum', ''], ['digest', 'Mizellen im Dünndarm: Fettverdauung', 'Dünndarm', ''],
  ['reabsorb', 'Rückresorption im terminalen Ileum', 'Ileum', 'ca. 95 % rückresorbiert'], ['return', 'Über die Pfortader zurück zur Leber', 'Pfortader', 'Pool ca. 2-4 g, ca. 4-12 Zyklen / Tag'],
];
// ikter (hiperbilirubinemi): [anahtar, Almanca ad, hedefler, tür, laboratuvar] (yalnız yer tutucu veri için; gerçek değerler
// içerik dosyasından)
const L = (ucb, cb, urine_bili, urine_ubg, stool) => ({ ucb, cb, urine_bili, urine_ubg, stool });
export const JAUNDICE = [
  ['hemolysis', 'Hämolytische Anämie (prähepatischer Ikterus)', ['rbc', 'ucb'], 'pre', L('up', 'n', 'neg', 'up', 'dark')],
  ['neonatal', 'Neugeborenenikterus', ['ugt', 'ucb'], 'pre', L('up', 'n', 'neg', 'down', 'normal')],
  ['gilbert', 'Morbus Meulengracht (Gilbert-Syndrom)', ['ugt'], 'intra', L('up', 'n', 'neg', 'n', 'normal')],
  ['crigler1', 'Crigler-Najjar-Syndrom Typ I', ['ugt'], 'intra', L('up2', 'n', 'neg', 'down', 'pale')],
  ['crigler2', 'Crigler-Najjar-Syndrom Typ II', ['ugt'], 'intra', L('up', 'n', 'neg', 'n', 'normal')],
  ['hepatitis', 'Akute Virushepatitis', ['uptake', 'ugt', 'mrp2'], 'intra', L('up', 'up', 'pos', 'var', 'normal')],
  ['dubin', 'Dubin-Johnson-Syndrom', ['mrp2'], 'intra', L('n', 'up', 'pos', 'n', 'normal')],
  ['rotor', 'Rotor-Syndrom', ['uptake'], 'intra', L('n', 'up', 'pos', 'n', 'normal')],
  ['stone', 'Choledocholithiasis', ['cb', 'stercobilin'], 'post', L('n', 'up2', 'pos', 'none', 'pale')],
  ['tumor', 'Pankreaskopfkarzinom', ['cb', 'stercobilin'], 'post', L('n', 'up2', 'pos', 'none', 'pale')],
];
// safra asidi bozuklukları ve ilaçlar: [anahtar, Almanca ad, hedefler]
export const BILEACID = [
  ['resection', 'Ileumresektion, M. Crohn (Gallensäureverlust)', ['ileum', 'synthesis']], ['gallstone', 'Cholesterin-Gallensteine', ['gallbladder', 'bile']],
  ['cholestasis', 'Cholestase', ['bsep', 'bile']], ['colestyramine', 'Colestyramin', ['micelle', 'synthesis']],
  ['udca', 'Ursodesoxycholsäure', ['bile', 'gallbladder']],
];
// değer tablosunun satır adları (yalnız yer tutucu veri için; gerçek dosyada 8-10 satır, anahtarsız)
export const VALUES = ['Gesamtbilirubin im Serum', 'Direktes Bilirubin', 'Sklerenikterus ab', 'Bilirubinbildung pro Tag', 'Lebensdauer der Erythrozyten',
  'Gallenmenge pro Tag', 'Gallensäurepool', 'Zyklen pro Tag', 'Rückresorption im Ileum', 'Gallenblase: Volumen und Eindickung'];
export const TITLE = { de: 'Leber: Bilirubin, Gallensäuren und Ikterus', tr: 'Karaciğer: bilirubin, safra asitleri ve sarılık' };

// izinli değerler: `path[].form`, `jaundice[].type`, `jaundice[].lab` (sahnedeki laboratuvar tablosu bunları çizer)
export const FORMS = ['heme', 'biliverdin', 'ucb', 'cb', 'ubg', 'stercobilin'];
export const TYPES = ['pre', 'intra', 'post'];
export const LAB = { ucb: ['n', 'up', 'up2'], cb: ['n', 'up', 'up2'], urine_bili: ['neg', 'pos'], urine_ubg: ['n', 'up', 'down', 'none', 'var'], stool: ['normal', 'dark', 'pale'] };

export const keysOf = list => list.map(x => x[0]);
// parça grupları (veri alanı adlarıyla; sahnede tıklanabilir öğeler), etki grupları, bir `target` ya da `show` değerinin
// gösterebileceği anahtar kümeleri
export const PARTS = { bilirubin: BILIRUBIN, acids: ACIDS };
export const EFFECTS = { jaundice: JAUNDICE, bileacid: BILEACID };
export const targetKeys = () => new Set(Object.values(PARTS).flatMap(keysOf));
export const refKeys = () => new Set([...targetKeys(), ...Object.values(EFFECTS).flatMap(keysOf), 'path', 'cycle']);
