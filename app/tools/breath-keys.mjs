// Akciğerin "Solunum" (fizyoloji) sekmesinin SABİT anahtarları: data/work/micro/SPEC-LUNG.md "Dosya 2" ile aynı anahtarlar,
// aynı sıra. Sahne kodu (src/lung-breath.js) ve veri derleyicisi (breath-build.mjs) bu anahtarlara göre çalışır.
// Adlar, değerler, kısmi basınçlar ve hedefler YALNIZ yer tutucu veri içindir (breath-build.mjs --placeholder; içerik
// dosyası henüz yokken): gerçek metinler ve hedefler içerik dosyasından (data/work/micro/lung/breath.json) gelir.
// Anahtar alanları çakışmaz: bir anahtar ya hacim (volumes), ya mekanik öğesi (mechanics), ya gaz öğesi (gas), ya da
// etkidir (clinic, shifts, conditions); derin bağlantı #m=micro:lung:resp:<görünüm>:<anahtar> ve soruların `show` alanı
// buna dayanır. Yalnız `path` adımları kendi alanındadır (sorular adımları topluca "path" diye gösterir).

// akciğer hacimleri ve kapasiteler: [anahtar, Almanca ad, yer tutucu değer]
export const VOLUMES = [
  ['vt', 'Atemzugvolumen (AZV)', 'ca. 0,5 l'], ['irv', 'Inspiratorisches Reservevolumen', 'ca. 3 l'], ['erv', 'Exspiratorisches Reservevolumen', 'ca. 1,2 l'],
  ['rv', 'Residualvolumen', 'ca. 1,3 l'], ['vc', 'Vitalkapazität', 'ca. 4,7 l'], ['frc', 'Funktionelle Residualkapazität', 'ca. 2,5 l'],
  ['tlc', 'Totalkapazität', 'ca. 6 l'], ['fev1', 'Einsekundenkapazität und Tiffeneau-Index', 'FEV1 / FVC ca. 80 %'],
];
// solunum mekaniği: [anahtar, Almanca ad, yer tutucu değer]
export const MECHANICS = [
  ['inspiration', 'Inspiration', 'aktiv'], ['expiration', 'Exspiration', 'in Ruhe passiv'], ['ppl', 'Intrapleuraler Druck', 'ca. -5 → -8 cmH₂O'],
  ['palv', 'Alveolärer Druck', 'ca. -1 / +1 cmH₂O'], ['compliance', 'Compliance und Ruhedehnungskurve', 'Platzhalter'], ['surface', 'Oberflächenspannung und Surfactant', 'Platzhalter'],
  ['resistance', 'Atemwegswiderstand', 'Platzhalter'], ['deadspace', 'Totraum und alveoläre Ventilation', 'ca. 150 ml'],
];
// gaz değişimi ve taşınması, solunumun düzenlenmesi: [anahtar, Almanca ad, yer tutucu değer]
export const GAS = [
  ['pp', 'Partialdrücke', 'PAO₂ ca. 100 mmHg'], ['diffusion', 'Diffusion und Kontaktzeit', 'ca. 0,75 s'], ['vq', 'Ventilations-Perfusions-Verhältnis', 'ca. 0,8'],
  ['hpv', 'Hypoxische pulmonale Vasokonstriktion', 'Platzhalter'], ['odc', 'O₂-Bindungskurve', 'P50 ca. 26-27 mmHg'], ['bohr', 'Bohr-Effekt', 'Platzhalter'],
  ['co2', 'CO₂-Transport', 'Platzhalter'], ['haldane', 'Haldane-Effekt', 'Platzhalter'], ['control', 'Atemregulation', 'Platzhalter'],
];
// oksijenin ve karbondioksitin yolu, sırayla: [anahtar, Almanca ad, PO₂, PCO₂] (yer tutucu değerler SPEC'teki sayılar)
export const PATH = [
  ['inspire', 'Einatemluft, befeuchtet', 'ca. 150 mmHg', 'ca. 0 mmHg'], ['mix', 'Alveolarluft', 'ca. 100 mmHg', 'ca. 40 mmHg'],
  ['diffuse', 'Diffusion in die Kapillare', 'ca. 40 → 100 mmHg', 'ca. 46 → 40 mmHg'], ['bind', 'Bindung an Hämoglobin', 'ca. 100 mmHg', 'ca. 40 mmHg'],
  ['arterial', 'Arterielles Blut', 'ca. 90-95 mmHg', 'ca. 40 mmHg'], ['tissue', 'O₂-Abgabe im Gewebe', 'ca. 40 mmHg', 'ca. 46 mmHg'],
  ['co2pick', 'CO₂-Aufnahme im Gewebe', 'ca. 40 mmHg', 'ca. 46 mmHg'], ['exhale', 'CO₂-Abgabe in der Lunge, Ausatmung', 'ca. 100 mmHg', 'ca. 40 mmHg'],
];
// etkiler: [anahtar, Almanca ad, hedefler (yalnız yer tutucu veri için; gerçek hedefler içerik dosyasından)]
export const CLINIC = [
  ['asthma', 'Asthma bronchiale', ['resistance', 'fev1']], ['copd', 'COPD (chronisch obstruktive Bronchitis)', ['resistance', 'fev1']],
  ['emphysema', 'Lungenemphysem', ['compliance', 'rv']], ['fibrosis', 'Lungenfibrose', ['compliance', 'vc', 'diffusion']],
  ['pneumothorax', 'Pneumothorax', ['ppl']], ['embolism', 'Lungenembolie', ['deadspace', 'vq']], ['edema', 'Lungenödem', ['diffusion']],
  ['irds', 'Atemnotsyndrom des Frühgeborenen', ['surface']],
];
export const SHIFTS = [
  ['right', 'Rechtsverschiebung', ['odc', 'bohr']], ['left', 'Linksverschiebung', ['odc']], ['hbf', 'Fetales Hämoglobin', ['odc']],
  ['co', 'CO-Vergiftung', ['odc']], ['anemia', 'Anämie', ['odc']], ['methb', 'Methämoglobinämie', ['odc']],
];
export const CONDITIONS = [
  ['altitude', 'Höhenaufenthalt', ['pp', 'control']], ['hypervent', 'Hyperventilation', ['control']], ['hypovent', 'Hypoventilation', ['co2', 'control']],
  ['exercise', 'Körperliche Arbeit', ['diffusion', 'vq']], ['shunt', 'Rechts-links-Shunt', ['vq']],
];
// değer tablosunun satır adları (yalnız yer tutucu veri için; gerçek dosyada 8-10 satır, anahtarsız)
export const VALUES = ['Atemfrequenz', 'Atemminutenvolumen', 'Alveoläre Ventilation', 'Totraum', 'Vitalkapazität', 'Totalkapazität', 'Tiffeneau-Index',
  'PaO₂ / PaCO₂', 'SaO₂', 'O₂-Gehalt arteriell'];
export const TITLE = { de: 'Atmung: Mechanik, Gasaustausch und Gastransport', tr: 'Solunum: mekanik, gaz değişimi ve gaz taşınması' };

export const keysOf = list => list.map(x => x[0]);
// parça grupları (veri alanı adlarıyla; sahnede tıklanabilir öğeler), etki grupları, bir `target` ya da `show` değerinin
// gösterebileceği anahtar kümeleri
export const PARTS = { volumes: VOLUMES, mechanics: MECHANICS, gas: GAS };
export const EFFECTS = { clinic: CLINIC, shifts: SHIFTS, conditions: CONDITIONS };
export const targetKeys = () => new Set(Object.values(PARTS).flatMap(keysOf));
export const refKeys = () => new Set([...targetKeys(), ...Object.values(EFFECTS).flatMap(keysOf), 'path']);
