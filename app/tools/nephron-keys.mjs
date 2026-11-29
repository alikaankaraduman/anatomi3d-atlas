// Böbreğin "Nefron" (fizyoloji) sekmesinin SABİT anahtarları: data/work/micro/SPEC-KIDNEY.md "Dosya 2" ile aynı anahtarlar,
// aynı sıra. Sahne kodu (src/kidney-nephron.js) ve veri derleyicisi (nephron-build.mjs) bu anahtarlara göre çalışır.
// Adlar, proteinler, yanlar, örnekler ve hedefler YALNIZ yer tutucu veri içindir (nephron-build.mjs --placeholder; içerik
// dosyası henüz yokken): gerçek metinler ve hedefler içerik dosyasından (data/work/micro/kidney/nephron.json) gelir.
// Anahtar alanları çakışmaz: bir anahtar ya segment, ya filtrasyon öğesi, ya taşıyıcı, ya da etkidir (derin bağlantı
// #m=micro:kidney:nephron:<görünüm>:<anahtar> ve soruların `show` alanı buna dayanır); yalnız `conc` adımları kendi
// alanındadır (`adh`, `vasa` gibi adlar orada yeniden geçer; sorular adımları topluca "conc" diye gösterir).

// segmentler: [anahtar, Almanca ad, taşıyıcı anahtarları (SPEC'teki dağılım; sırası da sabit)]
export const SEGMENTS = [
  ['glom', 'Glomerulus: Filtration', []],
  ['pt', 'Proximaler Tubulus', ['nhe3', 'sglt2', 'napi', 'megalin', 'aqp1', 'para', 'ca', 'nka', 'nbc', 'glut2', 'oat']],
  ['tdl', 'Dünner Schenkel der Henle-Schleife', ['aqp1', 'ut']],
  ['tal', 'Dicker aufsteigender Schenkel', ['nkcc2', 'romk', 'paracell', 'nka', 'clckb']],
  ['dct', 'Distales Konvolut', ['ncc', 'trpv5', 'nka', 'ncx1']],
  ['cd', 'Verbindungstubulus und Sammelrohr', ['enac', 'romk', 'aqp2', 'v2', 'mr', 'uta1', 'nka', 'hatp', 'ae1', 'pendrin']],
];
// filtrasyon (glomerulus segmentinde taşıyıcıların yerine gösterilir): [anahtar, Almanca ad]
export const FILTRATION = [
  ['pgc', 'Hydrostatischer Druck in den Glomeruluskapillaren'], ['pbow', 'Druck im Kapselraum'], ['ponc', 'Kolloidosmotischer Druck im Plasma'],
  ['peff', 'Effektiver Filtrationsdruck'], ['gfr', 'GFR, Filtrationsfraktion, renaler Plasmafluss'], ['auto', 'Autoregulation'],
  ['aff', 'Vas afferens'], ['eff', 'Vas efferens'],
];
// taşıyıcılar, kanallar, reseptörler: [anahtar, Almanca ad, protein, yan]
export const SIDES = ['apical', 'basolateral', 'paracellular', 'receptor'];
export const TRANSPORTERS = [
  ['nka', 'Na⁺/K⁺-ATPase', 'Na⁺/K⁺-ATPase', 'basolateral'], ['nhe3', 'Na⁺/H⁺-Austauscher', 'NHE3', 'apical'], ['sglt2', 'Na⁺-Glukose-Cotransporter', 'SGLT2', 'apical'],
  ['glut2', 'Glukosetransporter', 'GLUT2', 'basolateral'], ['napi', 'Na⁺-Phosphat-Cotransporter', 'NaPi-IIa', 'apical'], ['ca', 'Carboanhydrase', 'CA II / IV', 'apical'],
  ['nbc', 'Na⁺-HCO₃⁻-Cotransporter', 'NBCe1', 'basolateral'], ['aqp1', 'Aquaporin-1', 'AQP1', 'apical'], ['megalin', 'Megalin / Cubilin', 'Megalin', 'apical'],
  ['oat', 'Organische Anionen- und Kationentransporter', 'OAT / OCT', 'basolateral'], ['para', 'Parazellulärer Weg (proximaler Tubulus)', '', 'paracellular'],
  ['ut', 'Harnstofftransporter (dünner absteigender Schenkel)', 'UT-A2', 'apical'], ['nkcc2', 'Na⁺-K⁺-2Cl⁻-Cotransporter', 'NKCC2', 'apical'],
  ['romk', 'K⁺-Kanal ROMK', 'ROMK (Kir1.1)', 'apical'], ['clckb', 'Cl⁻-Kanal ClC-Kb mit Barttin', 'ClC-Kb', 'basolateral'],
  ['paracell', 'Parazellulärer Weg (dicker aufsteigender Schenkel)', 'Claudin-16 / -19', 'paracellular'], ['ncc', 'Na⁺-Cl⁻-Cotransporter', 'NCC', 'apical'],
  ['trpv5', 'Apikaler Ca²⁺-Kanal', 'TRPV5', 'apical'], ['ncx1', 'Na⁺/Ca²⁺-Austauscher', 'NCX1', 'basolateral'], ['enac', 'Epithelialer Na⁺-Kanal', 'ENaC', 'apical'],
  ['aqp2', 'Aquaporin-2', 'AQP2', 'apical'], ['v2', 'V2-Rezeptor', 'V2R', 'receptor'], ['mr', 'Mineralokortikoidrezeptor', 'MR', 'receptor'],
  ['uta1', 'Harnstofftransporter (inneres Mark)', 'UT-A1 / UT-A3', 'apical'], ['hatp', 'H⁺-ATPase', 'H⁺-ATPase', 'apical'],
  ['ae1', 'Cl⁻/HCO₃⁻-Austauscher', 'AE1', 'basolateral'], ['pendrin', 'Pendrin', 'Pendrin', 'apical'],
];
// idrarın yoğunlaştırılması, adım adım: [anahtar, Almanca ad]
export const CONC = [
  ['gradient', 'Kortikomedullärer Osmolalitätsgradient'], ['single', 'Einzeleffekt im dicken aufsteigenden Schenkel'], ['multiply', 'Gegenstrommultiplikation'],
  ['tdlwater', 'Absteigender Schenkel: wasserdurchlässig'], ['urea', 'Harnstoff-Recycling'], ['vasa', 'Vasa recta als Gegenstromaustauscher'],
  ['adh', 'Antidiurese (mit ADH)'], ['water', 'Wasserdiurese (ohne ADH)'],
];
// etkiler: [anahtar, Almanca ad, hedefler (yalnız yer tutucu veri için; SPEC'teki örneklerden), örnekler]
export const DIURETICS = [
  ['cai', 'Carboanhydrasehemmer', ['ca'], 'Acetazolamid'], ['sglt2i', 'SGLT2-Hemmer', ['sglt2'], 'Gliflozine'], ['osmotic', 'Osmodiuretika', ['pt'], 'Mannitol'],
  ['loop', 'Schleifendiuretika', ['nkcc2'], 'Furosemid, Torasemid'], ['thiazide', 'Thiazide', ['ncc'], ''], ['amilorid', 'ENaC-Blocker', ['enac'], 'Amilorid, Triamteren'],
  ['mra', 'Aldosteronantagonisten', ['mr'], 'Spironolacton, Eplerenon'], ['vaptan', 'V2-Antagonisten', ['v2'], 'Tolvaptan'], ['nsaid', 'NSAR', ['aff'], ''],
  ['acei', 'ACE-Hemmer / Sartane', ['eff'], ''],
];
export const HORMONES = [
  ['adh', 'ADH (Vasopressin)', ['v2', 'aqp2']], ['aldosteron', 'Aldosteron', ['mr', 'enac']], ['anp', 'ANP', ['cd']], ['ang2', 'Angiotensin II', ['eff']], ['pth', 'Parathormon (PTH)', ['napi', 'trpv5']],
];
export const CLINIC = [
  ['dicentral', 'Zentraler Diabetes insipidus', ['aqp2']], ['direnal', 'Renaler Diabetes insipidus', ['v2', 'aqp2']], ['siadh', 'SIADH', ['aqp2']],
  ['bartter', 'Bartter-Syndrom', ['nkcc2']], ['gitelman', 'Gitelman-Syndrom', ['ncc']], ['liddle', 'Liddle-Syndrom', ['enac']],
  ['conn', 'Primärer Hyperaldosteronismus (Conn-Syndrom)', ['mr']], ['fanconi', 'Fanconi-Syndrom', ['pt']], ['rta1', 'Distale renal-tubuläre Azidose (Typ 1)', ['hatp']],
  ['glucosuria', 'Glukosurie bei Hyperglykämie', ['sglt2']],
];
// değer tablosunun satır adları (yalnız yer tutucu veri için; gerçek dosyada 8-10 satır, anahtarsız)
export const VALUES = ['GFR', 'Renaler Plasmafluss', 'Filtrationsfraktion', 'Primärharn / Endharn pro Tag', 'Nierenschwelle der Glukose', 'Osmolalität: Plasma / Endharn',
  'Renaler Blutfluss (Anteil am HZV)', 'Fraktionelle Na⁺-Ausscheidung'];
export const TITLE = { de: 'Nephron: Transport und Harnkonzentrierung', tr: 'Nefron: taşıma ve idrarın yoğunlaştırılması' };

export const keysOf = list => list.map(x => x[0]);
// etki grupları (veri alanı adlarıyla) ve bir `target` ya da `show` değerinin gösterebileceği anahtar kümeleri
export const EFFECTS = { diuretics: DIURETICS, hormones: HORMONES, clinic: CLINIC };
export const targetKeys = () => new Set([...keysOf(SEGMENTS), ...keysOf(FILTRATION), ...keysOf(TRANSPORTERS)]);
export const refKeys = () => new Set([...targetKeys(), ...Object.values(EFFECTS).flatMap(keysOf), 'conc']);
