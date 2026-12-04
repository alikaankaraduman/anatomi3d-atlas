// "Mikro" (histoloji) içeriklerinin SABİT anahtarları: organ -> basamaklar -> öğeler (data/work/micro/SPEC.md, böbrek
// için SPEC-KIDNEY.md, akciğer için SPEC-LUNG.md, karaciğer için SPEC-LIVER.md ile aynı sıra). Sahne kodu (src/micro-scenes-<organ>.js) ve veri derleyicileri (micro-build.mjs, micro-slides-build.mjs) bu
// anahtarlara göre çalışır. Adlar (ikinci alan) yalnız yer tutucu veri içindir (micro-build.mjs, içerik dosyası henüz
// yokken); gerçek metinler içerik dosyasından gelir.
// Yeni bir organ: buraya bir kayıt, src/micro-scenes-<organ>.js, src/micro-mode.js ORGANS tablosuna bir satır (ya da
// kendi modu olan organda o moda bir Mikro sekmesi), exam.js'e bir banka, vite.config.js BOOKKEEPING'e iki ad, Präparat-
// Testat için src/testat.js ORGANS'a bir satır.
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
  // Böbrek (data/work/micro/SPEC-KIDNEY.md "Dosya 1"). Fizyoloji sekmesinin ("Nefron") anahtarları ayrı dosyada:
  // tools/nephron-keys.mjs (nephron-build.mjs).
  kidney: {
    title_de: 'Niere: mikroskopische Anatomie', title_tr: 'Böbrek: mikroskobik anatomi',
    extras: ['tubule', 'overview'],
    quiz: [26, 30],   // SPEC'teki soru sayısı aralığı (verilmezse 24-28)
    levels: [
      ['overview', 'Rinde und Mark', 'Korteks ve medulla', 'ca. 5 cm', [
        ['capsule', 'Capsula fibrosa'], ['cortex', 'Cortex renalis'], ['ray', 'Markstrahlen'], ['column', 'Columnae renales'],
        ['pyramid', 'Markpyramide'], ['papilla', 'Papilla renalis mit Area cribrosa'], ['calyx', 'Nierenkelch und Nierenbecken'], ['arteries', 'Arterien: A. interlobaris bis Vas afferens']]],
      ['nephron', 'Nephron und Sammelrohr', 'Nefron ve toplayıcı kanal', 'ca. 3-4 cm Länge', [
        ['corpuscle', 'Nierenkörperchen'], ['pct', 'Proximaler Tubulus, Pars convoluta'], ['pst', 'Proximaler Tubulus, Pars recta'], ['thin', 'Intermediärtubulus (dünner Schenkel)'],
        ['tal', 'Distaler Tubulus, Pars recta (dicker aufsteigender Schenkel)'], ['dct', 'Distaler Tubulus, Pars convoluta'], ['cnt', 'Verbindungstubulus'], ['cd', 'Sammelrohr'],
        ['juxta', 'Juxtamedulläre und kortikale Nephrone'], ['vasa', 'Peritubuläre Kapillaren und Vasa recta']]],
      ['corpuscle', 'Nierenkörperchen', 'Böbrek cisimciği', 'ca. 200 µm', [
        ['afferent', 'Vas afferens'], ['efferent', 'Vas efferens'], ['capillary', 'Glomeruluskapillaren'], ['mesangium', 'Intraglomeruläres Mesangium'],
        ['podocyte', 'Podozyten (viszerales Blatt)'], ['parietal', 'Parietales Blatt der Bowman-Kapsel'], ['space', 'Kapselraum (Harnraum)'], ['urinary', 'Harnpol'], ['vascular', 'Gefäßpol']]],
      ['filter', 'Blut-Harn-Schranke', 'Kan-idrar bariyeri (filtrasyon bariyeri)', 'ca. 300 nm', [
        ['endothel', 'Fenestriertes Endothel'], ['gbm', 'Glomeruläre Basalmembran'], ['pedicel', 'Podozytenfußfortsätze'], ['slit', 'Schlitzmembran'],
        ['size', 'Größenselektivität'], ['charge', 'Ladungsselektivität'], ['filtrate', 'Primärharn']]],
      ['tubule', 'Tubulus-Querschnitte im Vergleich', 'Tübül kesitlerinin karşılaştırması', 'ca. 50 µm', [
        ['proximal', 'Proximaler Tubulus'], ['brush', 'Bürstensaum'], ['labyrinth', 'Basales Labyrinth'], ['thinlimb', 'Dünner Schenkel'], ['distal', 'Distaler Tubulus'],
        ['collecting', 'Sammelrohr'], ['principal', 'Hauptzellen'], ['intercalated', 'Schaltzellen Typ A / Typ B'], ['interstitium', 'Peritubuläre Kapillaren und Interstitium']]],
      ['jga', 'Juxtaglomerulärer Apparat', 'Jukstaglomerüler aygıt', 'ca. 100 µm', [
        ['macula', 'Macula densa'], ['granular', 'Granulierte (juxtaglomeruläre) Zellen'], ['lacis', 'Extraglomeruläres Mesangium'], ['jafferent', 'Vas afferens'],
        ['jefferent', 'Vas efferens'], ['sympathetic', 'Sympathische Nervenendigungen'], ['tgf', 'Tubuloglomeruläres Feedback'], ['raas', 'Renin-Angiotensin-Aldosteron-System']]],
    ],
  },
  // Akciğer (data/work/micro/SPEC-LUNG.md "Dosya 1"). Fizyoloji sekmesinin ("Solunum") anahtarları ayrı dosyada:
  // tools/breath-keys.mjs (breath-build.mjs).
  lung: {
    title_de: 'Lunge: mikroskopische Anatomie', title_tr: 'Akciğer: mikroskobik anatomi',
    extras: ['airway', 'alveolus'],
    quiz: [26, 30],
    levels: [
      ['overview', 'Lappen, Segmente, Bronchialbaum', 'Loblar, segmentler, bronş ağacı', 'ca. 25 cm', [
        ['trachea', 'Trachea, Bifurcatio, Carina'], ['main', 'Hauptbronchien'], ['lobar', 'Lappenbronchien'], ['segment', 'Segmentbronchien und bronchopulmonale Segmente'],
        ['lobule', 'Lobulus pulmonis'], ['pleura', 'Pleura visceralis und parietalis'], ['publica', 'Vasa publica'], ['privata', 'Vasa privata']]],
      ['airway', 'Wandbau von Trachea und Bronchus', 'Trakea ve bronş duvarı', 'ca. 2 mm', [
        ['respepi', 'Respiratorisches Epithel'], ['goblet', 'Becherzellen'], ['basal', 'Basalzellen'], ['cilia', 'Kinozilien und mukoziliäre Clearance'],
        ['lamina', 'Lamina propria mit BALT'], ['glands', 'Glandulae tracheales und bronchiales'], ['cartilage', 'Hyaliner Knorpel'], ['smooth', 'Glatte Muskulatur']]],
      ['bronchiole', 'Bronchiolus und Azinus', 'Bronşiyol ve asinus', 'ca. 1 mm', [
        ['terminal', 'Bronchiolus terminalis'], ['club', 'Club-Zellen'], ['muscle', 'Glatte Muskulatur des Bronchiolus'], ['resp', 'Bronchiolus respiratorius'], ['duct', 'Ductus alveolaris'],
        ['sac', 'Sacculus alveolaris'], ['artery', 'Ast der A. pulmonalis'], ['septum', 'Interlobuläres Septum'], ['zones', 'Konduktive und respiratorische Zone']]],
      ['alveolus', 'Alveole', 'Alveol', 'ca. 250 µm', [
        ['type1', 'Typ-I-Pneumozyt'], ['type2', 'Typ-II-Pneumozyt'], ['surfactant', 'Surfactant'], ['macrophage', 'Alveolarmakrophage'],
        ['capillary', 'Kapillarnetz im Alveolarseptum'], ['interstitium', 'Septuminterstitium'], ['kohn', 'Kohn-Poren']]],
      ['barrier', 'Blut-Luft-Schranke', 'Kan-hava bariyeri', 'ca. 1 µm', [
        ['film', 'Flüssigkeitsfilm mit Surfactant'], ['epi', 'Zytoplasma des Typ-I-Pneumozyten'], ['bm', 'Verschmolzene Basalmembran'], ['endo', 'Kontinuierliches Kapillarendothel'],
        ['ery', 'Erythrozyt im Kapillarlumen'], ['thin', 'Dünne und dicke Seite'], ['diffusion', 'Diffusion nach Fick']]],
      ['disease', 'Lungenerkrankungen im Vergleich', 'Akciğer hastalıklarının karşılaştırması', 'ca. 1 mm', [
        ['emphysema', 'Lungenemphysem'], ['asthma', 'Asthma bronchiale'], ['bronchitis', 'Chronische Bronchitis / COPD'], ['fibrosis', 'Lungenfibrose'],
        ['pneumonia', 'Lobärpneumonie'], ['edema', 'Lungenödem'], ['irds', 'Atemnotsyndrom des Frühgeborenen']]],
    ],
  },
  // Karaciğer (data/work/micro/SPEC-LIVER.md). Şimdilik yalnız histoloji; ileride gelecek fizyoloji sekmesinin anahtarı
  // `bili` (hiçbir basamak anahtarıyla çakışmaz). Öğe anahtarları `lobule` (overview) ve `hepatocyte` (sinusoid) basamak
  // anahtarlarıyla aynı yazılır: ayrı alanlardır (böbrekteki `corpuscle` gibi).
  liver: {
    title_de: 'Leber: mikroskopische Anatomie', title_tr: 'Karaciğer: mikroskobik anatomi',
    extras: ['lobule', 'sinusoid'],
    extrasMax: 3,      // SPEC-LIVER: toplam en çok 3 ek tablo, basamak başına en çok 2 (verilmezse 2)
    quiz: [26, 30],
    minPerLevel: 3,    // SPEC-LIVER: her basamaktan en az 3 soru
    levels: [
      ['overview', 'Leber: Aufbau, Gefäße und Gallenwege', 'Karaciğer: yapı, damarlar ve safra yolları', 'ca. 15 cm', [
        ['capsule', 'Glisson-Kapsel (Capsula fibrosa)'], ['segments', 'Leberlappen und Segmente nach Couinaud'], ['portal', 'V. portae hepatis'], ['artery', 'A. hepatica propria'],
        ['hepvein', 'Vv. hepaticae'], ['duct', 'Extrahepatische Gallenwege'], ['gallbladder', 'Gallenblase (Vesica biliaris)'], ['lobule', 'Leberläppchen als Baueinheit']]],
      ['lobule', 'Leberläppchen', 'Karaciğer lobülü', 'ca. 1,5 mm', [
        ['central', 'V. centralis'], ['portalfield', 'Periportalfeld (Glisson-Dreieck)'], ['vint', 'V. interlobularis'], ['aint', 'A. interlobularis'], ['dint', 'Ductus interlobularis'],
        ['plates', 'Leberzellbalken'], ['classic', 'Klassisches Leberläppchen'], ['portallob', 'Portalläppchen'], ['acinus', 'Leberazinus nach Rappaport']]],
      ['sinusoid', 'Sinusoid und Disse-Raum', 'Sinüzoid ve Disse aralığı', 'ca. 30 µm', [
        ['endo', 'Fenestriertes Sinusendothel'], ['kupffer', 'Kupffer-Zellen'], ['ito', 'Ito-Zellen (hepatische Sternzellen)'], ['pit', 'Pit-Zellen'],
        ['disse', 'Disse-Raum'], ['microvilli', 'Mikrovilli der Hepatozyten'], ['hepatocyte', 'Hepatozyt an der Sinusoidseite'], ['blood', 'Mischblut im Sinusoid']]],
      ['hepatocyte', 'Hepatozyt', 'Hepatosit', 'ca. 25 µm', [
        ['nucleus', 'Zellkern'], ['canaliculus', 'Gallenkanälchen'], ['tight', 'Tight Junctions (Blut-Galle-Schranke)'], ['sinusoidal', 'Sinusoidale Membran'],
        ['rer', 'Raues ER'], ['ser', 'Glattes ER'], ['glycogen', 'Glykogen'], ['mito', 'Mitochondrien']]],
      ['bile', 'Gallenwege und Gallenblase', 'Safra yolları ve safra kesesi', 'ca. 2 mm', [
        ['hering', 'Hering-Kanälchen'], ['cholangio', 'Cholangiozyten'], ['hepduct', 'Größere Gallengänge'], ['gbmucosa', 'Schleimhaut der Gallenblase'],
        ['gbmuscle', 'Tunica muscularis der Gallenblase'], ['rokitansky', 'Rokitansky-Aschoff-Sinus'], ['cck', 'Cholezystokinin'], ['oddi', 'Sphincter Oddi']]],
      ['disease', 'Lebererkrankungen im Vergleich', 'Karaciğer hastalıklarının karşılaştırması', 'ca. 1 mm', [
        ['steatosis', 'Steatosis hepatis'], ['steatohep', 'Steatohepatitis'], ['hepatitis', 'Virushepatitis'], ['cirrhosis', 'Leberzirrhose'],
        ['cholestasis', 'Cholestase'], ['congestion', 'Stauungsleber'], ['hcc', 'Hepatozelluläres Karzinom']]],
    ],
  },
  // Sindirim kanalı ve pankreas (data/work/micro/SPEC-GUT.md "Dosya 1"; 6 basamak, 50 öğe). Fizyoloji sekmesinin
  // ("Sindirim") anahtarları ayrı dosyada: tools/digest-keys.mjs (digest-build.mjs); sekme anahtarı `digest` hiçbir basamak
  // anahtarıyla çakışmaz. İLK İKİ DİLLİ ORGAN (`bilingual: true`): içerik dosyasında her `tr` alanının yanında `en`, her
  // `…_tr` alanının yanında `…_en`, `tip` yanında `tip_en`, her soruda `en: { q, options, explain }` zorunlu
  // (micro-build.mjs; tools/bilingual.mjs). Basamak satırının altıncı alanı yer tutucu veri için İngilizce başlıktır.
  gut: {
    title_de: 'Magen-Darm-Trakt und Pankreas: mikroskopische Anatomie', title_tr: 'Sindirim kanalı ve pankreas: mikroskobik anatomi',
    title_en: 'Digestive tract and pancreas: microscopic anatomy',
    bilingual: true,
    extras: ['stomach', 'small', 'disease'],
    extrasMax: 3,      // SPEC-GUT: üç ek tablo (stomach, small, disease)
    quiz: [28, 32],
    levels: [
      ['wall', 'Allgemeiner Wandbau des Rumpfdarms und Ösophagus', 'Sindirim kanalının genel duvar yapısı ve özofagus', 'ca. 5 mm', [
        ['mucosa', 'Tunica mucosa'], ['submucosa', 'Tela submucosa'], ['meissner', 'Plexus submucosus (Meissner)'], ['muscularis', 'Tunica muscularis'],
        ['auerbach', 'Plexus myentericus (Auerbach)'], ['serosa', 'Tunica serosa / Adventitia'], ['esophagus', 'Ösophagus'], ['galt', 'GALT (darmassoziiertes lymphatisches Gewebe)']],
        'General wall structure of the gut tube and esophagus'],
      ['stomach', 'Magenschleimhaut', 'Mide mukozası', 'ca. 1 mm', [
        ['foveola', 'Foveolae gastricae und Oberflächenepithel'], ['neck', 'Nebenzellen (muköse Halszellen)'], ['parietal', 'Belegzellen (Parietalzellen)'], ['chief', 'Hauptzellen'],
        ['ecl', 'ECL-Zellen'], ['gcell', 'G-Zellen'], ['dcell', 'D-Zellen'], ['regions', 'Kardia, Fundus / Korpus, Pylorus'], ['barrier', 'Schleimhautbarriere']],
        'Gastric mucosa'],
      ['small', 'Dünndarm', 'İnce bağırsak', 'ca. 1 mm', [
        ['plica', 'Plicae circulares (Kerckring-Falten)'], ['villus', 'Zotten (Villi intestinales)'], ['crypt', 'Lieberkühn-Krypten'], ['enterocyte', 'Enterozyten mit Bürstensaum'],
        ['goblet', 'Becherzellen'], ['paneth', 'Paneth-Zellen'], ['eec', 'Enteroendokrine Zellen'], ['brunner', 'Brunner-Drüsen'], ['peyer', 'Peyer-Plaques'],
        ['segments', 'Duodenum, Jejunum, Ileum im Vergleich']],
        'Small intestine'],
      ['colon', 'Dickdarm und Analkanal', 'Kalın bağırsak ve anal kanal', 'ca. 1 mm', [
        ['crypts', 'Krypten ohne Zotten'], ['gobletc', 'Becherzellen des Kolons'], ['colonocyte', 'Kolonozyten'], ['taenia', 'Tänien, Haustren'],
        ['appendix', 'Appendix vermiformis'], ['rectum', 'Rektum'], ['anal', 'Analkanal']],
        'Large intestine and anal canal'],
      ['pancreas', 'Pankreas', 'Pankreas', 'ca. 0,5 mm', [
        ['acinus', 'Seröse Azini'], ['centro', 'Zentroazinäre Zellen'], ['duct', 'Schaltstücke und Ausführungsgänge'], ['islet', 'Langerhans-Inseln'],
        ['beta', 'B-Zellen'], ['alpha', 'A-, D- und PP-Zellen'], ['septa', 'Läppchen, Septen, Gefäße'], ['compare', 'Abgrenzung zur Glandula parotidea']],
        'Pancreas'],
      ['disease', 'Erkrankungen im Vergleich', 'Hastalıkların karşılaştırması', 'ca. 1 mm', [
        ['barrett', 'Barrett-Ösophagus'], ['gastritis', 'Chronische Gastritis Typ A, B, C'], ['ulcer', 'Ulkus und Erosion'], ['celiac', 'Zöliakie'],
        ['crohn', 'Morbus Crohn'], ['colitis', 'Colitis ulcerosa'], ['adenoma', 'Adenom-Karzinom-Sequenz'], ['pancreatitis', 'Akute und chronische Pankreatitis']],
        'Diseases compared'],
    ],
  },
};
// basamak anahtarları (sırayla) ve basamağın öğe anahtarları
export const levelKeys = organ => ORGANS[organ].levels.map(l => l[0]);
export const itemKeys = (organ, level) => ORGANS[organ].levels.find(l => l[0] === level)[4].map(i => i[0]);
// kalbin basamakları (yalnız preparat derleyicisi için; kalbin metinleri heart-micro-build.mjs ile derlenir)
export const HEART_LEVELS = ['wall', 'tissue', 'disc', 'cell', 'conduct', 'valve'];
