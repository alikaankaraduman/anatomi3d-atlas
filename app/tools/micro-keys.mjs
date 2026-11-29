// "Mikro" (histoloji) içeriklerinin SABİT anahtarları: organ -> basamaklar -> öğeler (data/work/micro/SPEC.md ile aynı
// sıra). Sahne kodu (src/micro-scenes-<organ>.js) ve veri derleyicileri (micro-build.mjs, micro-slides-build.mjs) bu
// anahtarlara göre çalışır. Adlar (ikinci alan) yalnız yer tutucu veri içindir (micro-build.mjs, içerik dosyası henüz
// yokken); gerçek metinler içerik dosyasından gelir.
// Yeni bir organ: buraya bir kayıt, src/micro-scenes-<organ>.js, src/micro-mode.js ORGANS tablosuna bir satır (ya da
// kendi modu olan organda o moda bir Mikro sekmesi), exam.js'e bir banka, vite.config.js BOOKKEEPING'e iki ad.
export const ORGANS = {
  prostate: {
    title_de: 'Prostata: mikroskopische Anatomie', title_tr: 'Prostat: mikroskobik anatomi',
    extras: ['zones', 'disease'],   // SPEC'te ek tablosu olan basamaklar (yer tutucu veri için)
    levels: [
      ['zones', 'Zonengliederung nach McNeal', 'Bölgeler (McNeal)', 'ca. 4 cm', [
        ['capsule', 'Capsula prostatica'], ['peripheral', 'Periphere Zone'], ['central', 'Zentrale Zone'], ['transition', 'Transitionalzone'],
        ['afms', 'Anteriores fibromuskuläres Stroma'], ['urethra', 'Pars prostatica urethrae'], ['colliculus', 'Colliculus seminalis'], ['ejaculatory', 'Ductus ejaculatorii']]],
      ['gland', 'Drüsen und Stroma', 'Bezler ve stroma', 'ca. 500 µm', [
        ['acinus', 'Tubuloalveoläre Drüsenendstücke'], ['duct', 'Ausführungsgänge'], ['stroma', 'Fibromuskuläres Stroma'], ['smooth', 'Glatte Muskelzellen'],
        ['amylacea', 'Corpora amylacea'], ['vessel', 'Blutgefäße'], ['nerve', 'Vegetative Nerven']]],
      ['epithel', 'Drüsenepithel', 'Bez epiteli', 'ca. 20 µm', [
        ['secretory', 'Sekretorische Zellen'], ['basal', 'Basalzellen'], ['neuroendocrine', 'Neuroendokrine Zellen'], ['membrane', 'Basalmembran'],
        ['granule', 'Sekretgranula'], ['lumen', 'Lumen mit Sekret'], ['androgen', 'Androgenrezeptor, 5α-Reduktase']]],
      ['disease', 'BPH und Karzinom im Vergleich', 'BPH ve karsinom karşılaştırması', 'ca. 1 mm', [
        ['bph', 'Benigne Prostatahyperplasie'], ['bphzone', 'Lage der BPH: Transitionalzone'], ['carcinoma', 'Adenokarzinom'], ['nobasal', 'Verlust der Basalzellschicht'],
        ['cazone', 'Lage des Karzinoms: periphere Zone'], ['gleason', 'Gleason-Muster'], ['psa', 'PSA als Marker']]],
    ],
  },
  brain: {
    title_de: 'Gehirn: mikroskopische Anatomie', title_tr: 'Beyin: mikroskobik anatomi',
    extras: ['cortex', 'glia'],
    levels: [
      ['cortex', 'Isocortex, sechs Schichten', 'İzokorteks, altı tabaka', 'ca. 3 mm', [
        ['l1', 'Lamina molecularis (I)'], ['l2', 'Lamina granularis externa (II)'], ['l3', 'Lamina pyramidalis externa (III)'], ['l4', 'Lamina granularis interna (IV)'],
        ['l5', 'Lamina pyramidalis interna (V)'], ['l6', 'Lamina multiformis (VI)'], ['white', 'Weiße Substanz'], ['pia', 'Pia mater, Glia limitans']]],
      ['neuron', 'Nervenzelle', 'Sinir hücresi', 'ca. 50 µm', [
        ['soma', 'Perikaryon'], ['nucleus', 'Zellkern mit Nukleolus'], ['nissl', 'Nissl-Schollen'], ['dendrite', 'Dendriten'], ['hillock', 'Axonhügel'],
        ['axon', 'Axon'], ['myelin', 'Markscheide'], ['ranvier', 'Ranvier-Schnürring'], ['bouton', 'Endknöpfchen']]],
      ['glia', 'Gliazellen und Blut-Hirn-Schranke', 'Glia hücreleri ve kan-beyin bariyeri', 'ca. 30 µm', [
        ['astrocyte', 'Astrozyt'], ['endfeet', 'Astrozytenendfüße'], ['oligo', 'Oligodendrozyt'], ['microglia', 'Mikroglia'],
        ['ependym', 'Ependymzellen'], ['endothel', 'Kapillarendothel'], ['pericyte', 'Perizyt']]],
      ['synapse', 'Chemische Synapse', 'Kimyasal sinaps', 'ca. 1 µm', [
        ['terminal', 'Präsynaptische Endigung'], ['vesicle', 'Synaptische Vesikel'], ['zone', 'Aktive Zone'], ['calcium', 'Ca²⁺-Kanäle'],
        ['cleft', 'Synaptischer Spalt'], ['receptor', 'Postsynaptische Rezeptoren'], ['psd', 'Postsynaptische Dichte'], ['reuptake', 'Wiederaufnahme']]],
      ['cerebellum', 'Kleinhirnrinde, drei Schichten', 'Beyincik korteksi, üç tabaka', 'ca. 1 mm', [
        ['molecular', 'Stratum moleculare'], ['purkinje', 'Stratum purkinjense'], ['granular', 'Stratum granulosum'], ['parallel', 'Parallelfasern'],
        ['climbing', 'Kletterfasern'], ['mossy', 'Moosfasern'], ['medulla', 'Kleinhirnmark']]],
      ['meninges', 'Hirnhäute und Liquorräume', 'Beyin zarları ve BOS aralıkları', 'ca. 5 mm', [
        ['skull', 'Schädelknochen'], ['dura', 'Dura mater'], ['arachnoid', 'Arachnoidea mater'], ['sas', 'Subarachnoidalraum'],
        ['piam', 'Pia mater'], ['villi', 'Granulationes arachnoideae'], ['bridging', 'Brückenvenen'], ['meningea', 'A. meningea media']]],
    ],
  },
};
// basamak anahtarları (sırayla) ve basamağın öğe anahtarları
export const levelKeys = organ => ORGANS[organ].levels.map(l => l[0]);
export const itemKeys = (organ, level) => ORGANS[organ].levels.find(l => l[0] === level)[4].map(i => i[0]);
// kalbin basamakları (yalnız preparat derleyicisi için; kalbin metinleri heart-micro-build.mjs ile derlenir)
export const HEART_LEVELS = ['wall', 'tissue', 'disc', 'cell', 'conduct', 'valve'];
