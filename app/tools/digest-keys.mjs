// Sindirim kanalının "Sindirim" (fizyoloji) sekmesinin SABİT anahtarları: data/work/micro/SPEC-GUT.md "Dosya 2" ile aynı
// anahtarlar, aynı sıra. Sahne kodu (src/gut-digest.js) ve veri derleyicisi (digest-build.mjs) bu anahtarlara göre çalışır.
// Adlar, değerler, yerler, paylar, laboratuvar değerleri, dışkı türü, bilanço simgeleri ve hedefler YALNIZ yer tutucu
// veri içindir (digest-build.mjs --placeholder; içerik dosyası henüz yokken): gerçek metinler ve değerler içerik
// dosyasından (data/work/micro/gut/digest.json) gelir.
// Anahtar alanları çakışmaz: bir anahtar ya mide asidi öğesi (acid), ya salgı / enzim öğesi (enz), ya emilim öğesi (abs),
// ya asit etkisi (acidmod) ya da emilim bozukluğudur (malabs); derin bağlantı #m=micro:gut:digest:<görünüm>:<anahtar> ve
// soruların `show` alanı buna dayanır. `phases` ve `meal` adımları kendi alanlarındadır (sorular onları topluca "phases" /
// "meal" diye gösterir); bugünkü adım anahtarları öğe ve etki anahtarlarının hiçbiriyle de çakışmaz (`brushb` ≠ `brush`),
// digest-build.mjs bunu da denetler: bağlantıdaki anahtar tek başına neyi gösterdiğini söyler.

// mide asidi: Belegzelle ve düzenlenmesi: [anahtar, Almanca ad, yer tutucu değer]
export const ACID = [
  ['hkatpase', 'H⁺/K⁺-ATPase (Protonenpumpe)', 'apikal; Tubulovesikel → Canaliculi'], ['ca', 'Carboanhydrase', 'CO₂ + H₂O → H⁺ + HCO₃⁻'],
  ['ae', 'Basolateraler Cl⁻/HCO₃⁻-Austauscher', 'alkalische Flut'], ['clk', 'Apikale Cl⁻- und K⁺-Kanäle', 'K⁺-Recycling'],
  ['m3', 'Acetylcholin über M3-Rezeptor', 'Gq, Ca²⁺'], ['cck2', 'Gastrin über CCK2-Rezeptor', 'v. a. über die ECL-Zelle'],
  ['h2', 'Histamin über H2-Rezeptor', 'Gs, cAMP'], ['sst', 'Somatostatin der D-Zelle', 'hemmt G-, ECL- und Belegzelle'],
  ['pg', 'Prostaglandin E₂', 'Gi; mehr Schleim und HCO₃⁻'], ['if', 'Intrinsic Factor', 'Belegzelle; für Vitamin B₁₂'],
  ['pepsin', 'Pepsinogen → Pepsin', 'pH < ca. 4, Autokatalyse'],
];
// mide salgısının fazları, sırayla: [anahtar, Almanca ad, pay]
export const PHASES = [
  ['cephalic', 'Kephale Phase: N. vagus', 'ca. 30 %'], ['gastric', 'Gastrale Phase: Dehnung, Peptide, Gastrin', 'ca. 60 %'],
  ['intestinal', 'Intestinale Phase: Sekretin, CCK, GIP hemmen', 'ca. 10 %'], ['inter', 'Interdigestiv: basale Sekretion, MMC', ''],
];
// sindirim salgıları ve enzimler: [anahtar, Almanca ad, yer tutucu değer]
export const ENZ = [
  ['acinar', 'Azinuszelle: Enzymsekretion', 'CCK, ACh'], ['ductal', 'Gangzelle: HCO₃⁻-reiches Sekret', 'Sekretin; CFTR; bis ca. 140 mmol/l'],
  ['secretin', 'Sekretin (S-Zellen)', 'Reiz: pH < ca. 4,5 im Duodenum'], ['cck', 'Cholezystokinin (I-Zellen)', 'Reiz: Fettsäuren, Aminosäuren, Peptide'],
  ['zymogen', 'Zymogene und Selbstschutz', 'Trypsinogen …; SPINK1'], ['enteropeptidase', 'Enteropeptidase', 'Trypsinogen → Trypsin'],
  ['amylase', 'α-Amylase', 'Stärke → Maltose, Maltotriose, α-Grenzdextrine'], ['lipase', 'Pankreaslipase mit Colipase', 'TAG → 2-MAG + 2 Fettsäuren'],
  ['protease', 'Endo- und Exopeptidasen', 'Trypsin, Chymotrypsin, Elastase; Carboxypeptidasen'], ['brush', 'Bürstensaumenzyme', 'Lactase, Saccharase-Isomaltase, Peptidasen'],
];
// bir öğünün yolu, sırayla: [anahtar, Almanca ad, yer, karbonhidrat, protein, yağ] (son üçü çok kısa Almanca; yoksa "")
export const MEAL = [
  ['mouth', 'Mund: Speichel, α-Amylase', 'Mund', 'Stärke → Maltose (beginnt)', '', ''],
  ['stomach', 'Magen: Säure, Pepsin, Magenlipase, Chymus', 'Magen', '', 'Protein → Peptide (Pepsin)', 'wenig (Magenlipase)'],
  ['duodenum', 'Duodenum: Neutralisation, Sekretin, CCK, Pankreassaft, Galle', 'Duodenum', '', '', 'Emulgierung durch Galle'],
  ['lumen', 'Luminale Verdauung', 'Dünndarmlumen', 'Stärke → Maltose, α-Grenzdextrine', 'Peptide → Oligopeptide, Aminosäuren', 'TAG → 2-MAG + 2 Fettsäuren'],
  ['brushb', 'Verdauung am Bürstensaum', 'Bürstensaum', 'Disaccharide → Monosaccharide', 'Oligopeptide → Di-, Tripeptide, Aminosäuren', ''],
  ['uptake', 'Aufnahme in den Enterozyten', 'Enterozyt', 'SGLT1, GLUT5', 'PEPT1, Aminosäuretransporter', 'aus Mizellen'],
  ['export', 'Abtransport: Pfortaderblut vs. Lymphe', 'Pfortader, Lymphe', 'GLUT2 → Pfortader', 'Aminosäuren → Pfortader', 'Chylomikronen → Lymphe'],
  ['colon', 'Kolon: Wasser, Fermentation, Stuhl', 'Kolon', 'Fermentation → kurzkettige Fettsäuren', '', ''],
];
// emilim: [anahtar, Almanca ad, yer tutucu değer]
export const ABS = [
  ['sglt1', 'SGLT1', 'Glucose, Galactose mit 2 Na⁺'], ['glut5', 'GLUT5', 'Fructose, erleichterte Diffusion'], ['glut2', 'GLUT2', 'basolateral'],
  ['pept1', 'PEPT1', 'Di- und Tripeptide mit H⁺'], ['aa', 'Aminosäuretransporter', 'Na⁺-gekoppelt'], ['fat', 'Fettresorption', 'Mizellen → Chylomikronen → Lymphe'],
  ['iron', 'Eisen', 'DMT1, Ferroportin, Hepcidin; Duodenum'], ['b12', 'Vitamin B₁₂', 'Intrinsic Factor; terminales Ileum'], ['calcium', 'Calcium', 'TRPV6, Calbindin; Calcitriol'],
  ['water', 'Wasser und Elektrolyte', 'ca. 9 l / Tag im Darm'], ['crypt', 'Cl⁻-Sekretion der Kryptenzelle', 'NKCC1, CFTR, cAMP'], ['sites', 'Resorptionsorte', 'Duodenum, Jejunum, Ileum, Kolon'],
];
// mide asidini değiştiren etkiler: [anahtar, Almanca ad, hedefler, laboratuvar] (yalnız yer tutucu veri için; gerçek değerler
// içerik dosyasından)
const L = (acid, gastrin, b12) => ({ acid, gastrin, b12 });
export const ACIDMOD = [
  ['ppi', 'Protonenpumpenhemmer', ['hkatpase'], L('down2', 'up', 'n')], ['h2block', 'H2-Blocker', ['h2'], L('down', 'n', 'n')],
  ['nsaid', 'NSAR', ['pg'], L('n', 'n', 'n')], ['hpylori', 'Helicobacter pylori', ['sst', 'cck2'], L('up', 'up', 'n')],
  ['zes', 'Zollinger-Ellison-Syndrom', ['cck2', 'hkatpase'], L('up2', 'up2', 'n')], ['atrophic', 'Autoimmungastritis Typ A', ['hkatpase', 'if'], L('down2', 'up2', 'down')],
];
// sindirim ve emilim bozuklukları: [anahtar, Almanca ad, hedefler, dışkı türü, kayıp, kazanç (isteğe bağlı)]
export const MALABS = [
  ['lactase', 'Laktoseintoleranz', ['brush'], 'osmotic', ['carb']], ['celiac', 'Zöliakie', ['brush', 'sglt1', 'iron'], 'fatty', ['carb', 'fat', 'fatvit', 'iron']],
  ['pei', 'Exokrine Pankreasinsuffizienz', ['lipase', 'protease', 'amylase'], 'fatty', ['fat', 'fatvit', 'protein']],
  ['cf', 'Mukoviszidose', ['ductal', 'acinar'], 'fatty', ['fat', 'fatvit', 'protein']], ['cholera', 'Cholera', ['crypt', 'sglt1'], 'secretory', ['water']],
  ['ileum', 'Ileumresektion', ['b12', 'sites'], 'secretory', ['b12', 'bile', 'fat', 'fatvit']], ['orlistat', 'Orlistat (Lipasehemmer)', ['lipase'], 'fatty', ['fat', 'fatvit']],
  ['hepcidin', 'Hepcidin: Entzündung und Hämochromatose', ['iron'], 'normal', ['iron'], ['iron']],
];
// değer tablosunun satır adları (yalnız yer tutucu veri için; gerçek dosyada 8-10 satır, anahtarsız)
export const VALUES = ['Speichel', 'Magensaft', 'Pankreassaft', 'Galle', 'Flüssigkeit im Darm pro Tag', 'Stuhlwasser', 'Oberfläche des Dünndarms', 'Passagezeiten',
  'Zellerneuerung des Epithels'];
export const TITLE = { de: 'Verdauung: Magensäure, Enzyme und Resorption', tr: 'Sindirim: mide asidi, enzimler ve emilim', en: 'Digestion: gastric acid, enzymes and absorption' };

// izinli değerler (panel tabloları bunları çizer): `acidmod[].lab` (asit salgısı, serum gastrini, B₁₂), `malabs[].stool`
// (dışkı türü), `malabs[].loss` / `gain` (bilanço simgeleri)
export const LAB = { acid: ['n', 'up', 'up2', 'down', 'down2'], gastrin: ['n', 'up', 'up2', 'down'], b12: ['n', 'down'] };
export const STOOL = ['normal', 'osmotic', 'secretory', 'fatty'];
export const LOSS = ['carb', 'protein', 'fat', 'fatvit', 'b12', 'iron', 'bile', 'water'];

export const keysOf = list => list.map(x => x[0]);
// parça grupları (veri alanı adlarıyla; sahnede tıklanabilir öğeler), adım dizileri, etki grupları; bir `target` ya da
// `show` değerinin gösterebileceği anahtar kümeleri
export const PARTS = { acid: ACID, enz: ENZ, abs: ABS };
export const STEPS = { phases: PHASES, meal: MEAL };
export const EFFECTS = { acidmod: ACIDMOD, malabs: MALABS };
export const targetKeys = () => new Set(Object.values(PARTS).flatMap(keysOf));
export const refKeys = () => new Set([...targetKeys(), ...Object.values(EFFECTS).flatMap(keysOf), ...Object.keys(STEPS)]);
