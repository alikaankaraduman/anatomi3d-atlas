# Service worker ve yayın sınamaları (başsız Edge, kurulum gerektirmez)

Uygulama içi tarayıcı service worker kaydını reddettiği için çevrimdışı açılış, güncelleme bildirimi ve yayın
başlıkları bilgisayardaki Edge ile sınanır. Hiçbir şey indirilmez; geçici bir profil klasörü kullanılır.

## Hazırlık

1. `app/` içinde `npm run build`.
2. Yerel sınama için derlemeyi yayın başlıklarıyla sun (ayrı bir kabukta): `node tools/_qawork/swtest/serve.mjs 4190`.
   `dist/_headers` kurallarını (Content-Security-Policy, noindex, önbellek) Netlify gibi uygular; `_headers` dosyasının
   kendisini sunmaz. Yayındaki siteyi sınarken bu adım gerekmez.
3. Edge'i başlat (profil klasörünü kendin seç; aynı profil = aynı kurulu service worker):
   `"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --remote-debugging-port=9333 --user-data-dir=<profil klasörü> --no-first-run --disable-extensions --enable-unsafe-swiftshader --window-size=1280,800 about:blank`

## Betikler (bu klasörde, `<adres>` sonunda `/` ile; ör. `http://localhost:4190/` ya da yayındaki adres)

- `node verify-deploy.mjs <adres>`: Edge gerekmez. Listedeki her dosyayı indirir, içerik özetini yerel derlemeyle
  karşılaştırır, başlıkları ve sunulmaması gereken dosyaları (`_headers`, kaynak dosyalar) yazar. Çıkış kodu 0 = aynı.
- `node sweep.mjs <adres> [all]`: bütün çalışma modlarını derin bağlantılarla dolaşır, arama ve Hakkında penceresini
  dener; Content-Security-Policy ihlallerini, konsol hatalarını, başarısız ve başka adrese giden istekleri toplar.
  `all`: "Hepsini indir" ile bütün modelleri önbelleğe alır (33 MB indirir).
- `node pwa.mjs [adres]`: tarayıcının uygulama bildirimini okuyup okuyamadığını ve kurulabilirlik hatalarını yazar.
- `node update.mjs <adres>`: eski sürümü kurulu bir profilde "Yeni sürüm hazır" çubuğunu, Yenile'yi ve yeni sürüme
  geçişi sınar (önce eski derlemeyle bir kez aç, sonra yeni derlemeyi sun ya da yayınla).
- `node offline.mjs <adres> pre`: yanlış bir alt yolun (`/foo/bar`) uygulama kabuğunu almadığını denetler.
- `node offline.mjs <adres> post`: çevrimdışı açılış. Yerelde: sunucuyu durdur, sonra çalıştır. Yayındaki sitede:
  Edge'i kapat ve aynı profille, sitenin adını ulaşılmaz kılan şu ek seçenekle yeniden başlat:
  `--host-resolver-rules="MAP <site adı> 127.0.0.1"`; uygulama, bir çalışma modu ve `lisanslar.txt` önbellekten açılmalı.
- `node run.mjs first|reload|state|eval [adres] [...]`: tek tek adımlar (ilk açılış, yeniden yükleme, durum, sayfada JS).
- `node locsweep.mjs [adres]` (`SEX=f`: kadın model): patoloji vakalarının hepsinde 3B lezyon bulma görevini
  (`../patho-loc-sweep.js`) çalıştırır; doğru noktaya tıklamanın doğru sayılmasını ve vakanın açılmasını denetler.
- `node mobilecheck.mjs [adres]`: 375x812 dokunmatik görünümde 51 modu açar; yatay taşma ve konsol hatası arar,
  her mod için `mobile-<n>.png` yazar.
- `node quizflow.mjs [adres]`: modların ve turların testlerinde çoktan seçmeli soruları cevaplar (her birinde 6 soru);
  ilerlemenin kaydedildiğini ve konsol hatası olmadığını denetler.
- `node heartfind.mjs [adres] [mod:sekme]` (varsayılan `heart:quiz`; `brain:quiz`, `loco:quiz` da olur): testte
  "Yapıyı bul": sorulan yapıya, önünde yalnız saydam parçalar olan bir noktadan gerçek fare tıklaması; doğru sayılmalı.
  Nokta tam pikseldir ve dört komşusu aynı sonucu verir (ince sinirlerin kenarında yuvarlama ışını ıskalatır). Ön
  görünümde görünmeyen yapılar (ör. M. infraspinatus) ve modelde tek parça olarak bulunmayan adlar atlanır.
- `node sectfind.mjs [adres] [n]` (`SEX=f`; `FLIP=1`: her 4 soruda bir beden değiştirir): kesit testinde "Yapıyı bul":
  sorulan yapının kesit yüzündeki noktasına gerçek tıklama.
- `node brainlp.mjs [adres]`: düşük bellekli telefon taklidiyle (sistemler gerektiğinde yüklenir) beyin modunun lomber
  ponksiyon adımı; kas ve eklem sistemi istenmeli, iğne noktaları yüklemeden sonra yeniden hesaplanmalı.
- `node loadfail.mjs [adres]`: kas modeli engellenir, hareket sistemi moduna girilir; "… yüklenemedi" bildirimi beklenir.
- `node heartmicro.mjs [adres] [genişlik yükseklik]`: kalp modunun Mikro ve Kanallar sekmeleri. Her basamakta bütün
  öğelerin etiketi var mı, etiket öğeyi seçiyor mu, her öğenin 3B parçası gerçek fareyle tıklanabiliyor mu (tuval
  ızgarayla taranır; parçanın iç noktasına ve etiketle örtülmeyen bir yere tıklanır); Kanallar'da iki hücre, sekiz
  eşleşme adımı ve bütün etkiler. `problems` boş olmalı. Kaynak dosya düzenlenirken çalıştırma: geliştirme sunucusu
  sayfayı yeniler ve test yarıda düşer.
- `node heartoverflow.mjs [adres]`: aynı iki sekmede 375 px genişlikte panel taşması; her öğe, kanal, adım ve etki
  kartı açıkken ölçer (`bad` boş olmalı).
- `node microcheck.mjs [adres] [genişlik yükseklik] [brain | prostate | kidney | lung | liver | gut]`: beyin modunun Mikro sekmesi
  (`#m=brain:micro`) ve organ histolojisi modu (`#m=micro:prostate`, `#m=micro:kidney`, `#m=micro:lung`, `#m=micro:liver`). `heartmicro.mjs`in Mikro denetimlerinin aynısı (ortak mantık
  `microlib.mjs`): her basamakta bütün öğelerin etiketi, etiketin seçmesi, 3B parçanın gerçek fareyle tıklanması, varsa
  preparat fotoğrafları. Ek olarak ilk basamağın yerleşimi, derin bağlantıyla basamak, Test, sekme satırında kırpılan
  yazı, moddan çıkış; prostatta beden geçişi, bilgi kartındaki düğme, Araçlar düğmesi ve arama hızlı görünümleri.
  Böbrekte ek olarak: organ seçicinin düzeni, yan seçimi (yalnız sol böbrek; büyütecin yeri), `nephron` basamağının açık
  adresi (`#m=micro:kidney:micro:nephron`), organa özel ek sekme "Nefron" YALNIZ sözleşme düzeyinde (derin bağlantı
  `#m=micro:kidney:nephron[:görünüm]`, `__anatomi.micro.physio` `data` / `group` / `spec()`, sekme geçişleri, çıkış;
  sekmenin içi `nephroncheck.mjs`in işidir), Test'te iki konu, beden değişince modun açık kalması, girişler (Araçlar
  düğmesi, sol ve sağ böbreğin kartı, iki arama hızlı görünümü).
  Akciğerde aynı denetimler (`organChecks`, organ başına ayar `TARGETS[].x`): yalnız sol akciğer (iki lob, sol ana / lob /
  segment bronşları yakın, trakea uzak komşu; 16 kayıt), büyütecin yeri, basamağın açık adresi
  (`#m=micro:lung:micro:alveolus` yalın adrese döner), ek sekme "Solunum" sözleşme düzeyinde (`#m=micro:lung:resp[:mech |
  gas | mod]`), Test'te iki konu (Histologie | Atmung), beden değişimi, girişler (Araçlar düğmesi, beş lobun kartı, iki
  arama hızlı görünümü). Karaciğerde aynı denetimler: kayıtlar yalnız "Liver", safra kesesi ve koledok (sekiz segment parçası
  izolasyona girmez), yan çipi yok, büyüteç karaciğerin ön-alt yüzünde (`x.lens: 'front'`), açık adres
  `#m=micro:liver:micro:sinusoid` yalın adrese döner, ek sekme "Safra" sözleşme düzeyinde (`#m=micro:liver:bili[:bil |
  acid | mod]`; içi `bilecheck.mjs`in işidir), Test'te iki konu (Histologie | Galle und Bilirubin), beden değişimi,
  girişler (Araçlar düğmesi, "Liver", sekiz segment ve safra kesesinin kartı, iki arama hızlı görünümü). Sindirim kanalında
  (`gut`, 2026-12-03) aynı denetimler: ilk basamak `wall` (`x.first`), kayıtlar "Stomach" (büyüteçli organ; `x.lens:
  'lateral'`: midenin sol yüzü), sekiz yakın komşu (duodenum, jejunum, kolonun dört bölümü, apendiks, pankreas) ve uzak komşu
  "Oesophagus"; yan çipi yok; beden değişince "Sigmoid colon" yeni bedenin kaydı olur; açık adres
  `#m=micro:gut:micro:stomach` yalın adrese döner; ek sekme "Sindirim" sözleşme düzeyinde (`#m=micro:gut:digest[:acid | enz |
  abs | mod]`; içi `digestcheck.mjs`in işidir), Test'te iki konu (Histologie | Verdauung), girişler (Araçlar
  düğmesi, on bölümün kartı, dört arama sorgusu). Organ seçicide beş organ beklenir (tek satırda, kırpılmadan).
  `problems` boş olmalı. Masaüstü (ör. `1400 900`) ve telefon (`375 812`) boyutunda çalıştır.
- `node nephroncheck.mjs [adres] [genişlik yükseklik]`: böbreğin "Nefron" sekmesi (`kidney-nephron.js`): üç görünüm;
  her segment ve her segmentin her taşıyıcısı / filtrasyon öğesi için etiket, etikete tıklama, kart ve gerçek fareyle 3B
  tıklama; Konzentrierung'un sekiz adımı ve iki durumu; Einflüsse'nin 25 etkisi (hedef işareti, eğri, kart); 375 px'te
  panel taşması. Vite sayfayı yenilerse kendini yeniden başlatır (en çok 6 deneme); bir boyut yaklaşık 7 dakika sürer.
  `problems` boş olmalı.
- `node breathcheck.mjs [adres] [genişlik yükseklik]`: akciğerin "Solunum" sekmesi (`lung-breath.js`): üç görünüm; her
  hacim, mekanik ve gaz öğesi için etiket, etikete tıklama, kart, eğriler ve gerçek fareyle 3B tıklama; spirogramın
  ayraçları; O₂ / CO₂ yolunun sekiz adımı; Einflüsse'nin 19 etkisi; derin bağlantılar (XSS sondası dahil); canlı değerler
  ve model sayıları; 375 px'te panel taşması. Vite sayfayı yenilerse kendini yeniden başlatır. `problems` boş olmalı.
- `node bilecheck.mjs [adres] [genişlik yükseklik]`: karaciğerin "Safra" sekmesi (`liver-bile.js`): üç görünüm; her
  bilirubin ve safra asidi öğesi için etiket, etikete tıklama, kart, laboratuvar tablosu / halka ve gerçek fareyle 3B tıklama;
  bilirubinin sekiz adımı (molekülün yeri ve rengi) ve enterohepatik dolaşımın altı adımı (miktar, halkanın yayları),
  canlandırmanın sırası; Einflüsse'nin 10 ikteri (laboratuvar tablosu normalle karşılaştırmalı, tür rozeti, Labor / Klinik)
  ve 5 safra asidi etkisi (halkada işaret); derin bağlantılar (XSS sondaları dahil); 375 px'te panel taşması; ekran
  görüntüleri `bile-<genişlik>-*.png`. Vite sayfayı yenilerse kendini yeniden başlatır. `problems` boş olmalı.
- `node digestcheck.mjs [adres] [genişlik yükseklik]`: sindirim kanalının "Sindirim" sekmesi (`gut-digest.js`): dört görünüm
  (Magensäure, Verdauung, Resorption, Einflüsse); her acid / enz / abs öğesi için etiket, etikete tıklama, kart (verideki
  metin), panel çizimi ve gerçek fareyle 3B tıklama; `phases` (4) ve `meal` (8) adımları (kart, çizim, besin biçimi, adım
  nesnesi, canlandırma sırası); 6 asit etkisi (laboratuvar tablosu) ve 8 sindirim / emilim bozukluğu (bilanço tablosu, dışkı
  türü): işaret, halka, kart, akış; derin bağlantılar (XSS sondaları); 375 px'te panel taşması; `UI_LANG=en` ile panelde
  Türkçe arayüz metni; ekran görüntüleri `digest-<genişlik>[-en]-*.png`. Vite sayfayı yenilerse kendini yeniden başlatır.
  `problems` boş olmalı.
- `node testatcheck.mjs [adres] [genişlik yükseklik]`: Präparat-Testat (`testat.js`, `#m=testat`): havuzdaki bütün sorular
  (275) tek tek açılır; fotoğraf yüklendi mi (boyutu veriyle aynı), dört şık, yapı sorusunda halka işaretin yerinde (2,5 px),
  yatay taşma, doğru şıka gerçek fare tıklaması ("Richtig" ve ilerleme kaydı; her 7. soruda yanlış şık ve doğru adın
  gösterilmesi), ilk 12 yapı sorusunda büyüteç. Ek olarak başlangıç ekranı (yalnız fotoğrafı olan organların çipi: karaciğerin
  fotoğrafı yokken çipi çıkmaz; bir çipi kapatıp açınca kayıtlı seçim yine "hepsi"), sonuç ve "Fehler wiederholen", dil
  düğmesi, sorusu olan her organdan bir "Im Atlas öffnen" (pencere kapanır, fotoğraf kendi modunda açılır), Araçlar
  düğmesi, Esc, adres ve arama.
  2026-12-02: 1400x900 ve 375x812 üzerinde 275 / 275, `problems` boş. Soru havuzunun Node testi: `node tools/_qawork/testat-test.mjs`.
  2026-12-04: `ORGS` listesine `gut` eklendi (sindirim kanalının fotoğrafları geldi; yeni bir organın fotoğrafları gelince
  oraya da bir satır); havuz 467 soru (389 yapı, 78 preparat; `STRUCT_ONLY` üç sindirim fotoğrafı yalnız yapı sorusunda), yedi organ çipi, yedi atlas bağlantısı.
  2026-12-04 (sindirimde iki yedek fotoğraf: `gut-appendix`, `gut-ulcer`): Node havuzu 477 soru (398 yapı, 79 preparat; `STRUCT_ONLY` dört
  sindirim fotoğrafı, `gut-appendix` eklendi); bağımsız denetimden sonra `gut-ulcer` de `STRUCT_ONLY`'de: 476 soru (398 yapı,
  78 preparat; `STRUCT_ONLY` beş sindirim fotoğrafı). Sonra `gut-appendix` çıkarıldı (bulanık): 472 soru (394 yapı, 78 preparat;
  `STRUCT_ONLY` dört sindirim fotoğrafı).
- `node microoverflow.mjs [adres]`: aynı görünümlerde (beyin, prostat, böbrek, akciğer, karaciğer, sindirim kanalı) 375 px genişlikte panel taşması
  (`heartoverflow.mjs`in genel hâli): her öğe kartı ve açılır tablo açıkken, Test sekmesinde (böbrekte, akciğerde ve
  karaciğerde iki konuyla) ve ek sekmede (Nefron, Solunum, Safra: üç görünüm; Sindirim: dört görünüm; listedeki her öğe, adım
  ve etki); `bad` boş olmalı.
- `node langcheck.mjs [adres] [genişlik yükseklik]` (`CDP_PORT`; UI_LANG kendisi `auto` yapar): arayüz dili (2026-12-03,
  src/uilang.js). Temiz profil İngilizce açılır (kayıt `en`); üst çubuk, sol panel, araçlar, yapı ağacı, arama (yapılar,
  hızlı görünümler, "tutorial" / "help" / "rehber" -> Tutorial), bilgi kartı (kemik, kas, grup, çoklu seçim, izole),
  Hakkında ve Kullanıcılar penceresinde (Yeni kullanıcı, İçe aktar, hata) görünen metinde ve title / aria-label /
  placeholder'da Türkçe arayüz metni aranır; içerik (`[data-content]`, `lang="tr|de|la"`) hariç. Dil düğmesi ve Hakkında'daki
  "Language / Dil" satırı dili değiştirir; eski kaydı olan cihaz ve `#k=` Türkçe açılır; üst çubuk taşmaz; rehber
  bağlantıları rehberi başlatır. `problems` boş olmalı (öz sınama: Türkçe arayüzde aynı tarama Türkçe bulmalı). Ekran
  görüntüleri `lang-<genişlik>-*.png`. 2026-12-03: 1400x900 ve 375x812 üzerinde 0 sorun.
- `node tutorialcheck.mjs [adres] [genişlik yükseklik]` (`CDP_PORT`; UI_LANG kendisi `auto` yapar): ilk açılış rehberi
  (`src/tutorial.js`). Her senaryo sitenin depolamasını siler; temiz profilde rehber kendiliğinden açılır, dokuz adım iki
  dilde gerçek tıklamayla dolaşılır (hedef görünür, baloncuk ekranın içinde), Back / Next / Esc / Skip / Done, yeniden
  yüklemede açılmaz, Araçlar düğmesi yeniden başlatır; eski kayıtlı cihazda, derin bağlantıda ve kişisel bağlantıda
  kendiliğinden açılmaz. Adım başına ekran görüntüsü `tut-<genişlik>-<dil>-<n>.png`; `problems` boş olmalı. Öteki
  sınamalarda `cdp.mjs` rehberi görülmüş sayar (`anatomi3d.tutorial.v1` = `done`), bildirimi tıklamaları yakalamasın.
- `UI_LANG=en node microlang.mjs [adres] [genişlik yükseklik]`: Mikro görünümlerinin arayüz dili (İngilizce arayüz,
  2026-12-03): organ histolojisi modunda (prostat, böbrek, akciğer, karaciğer, sindirim kanalı) her basamak, öğe kartı,
  preparat, işaret, "Adları gizle", Test; ek sekmelerde (Nefron, Solunum, Safra: üç; Sindirim: dört görünüm) liste öğesi, çip,
  adım, etki, oynat; kalbin ve
  beynin Mikro sekmesi. `#info` panelinin görünen metninde, `title` / `aria-label`'da ve bildirimde Türkçe arayüz metni
  aranır; çalışma içeriği (`[data-content]`, `lang="de" | "la" | "tr"`) hariç. `problems` boş olmalı; `UI_LANG=tr` ile
  `trHits` durumların en az %90'ı olmalı (sınamanın kendi sınaması). `microcheck.mjs` de `UI_LANG=en` ile İngilizce metinleri bekler.
- `microlib.mjs`: Mikro görünümlerinin ortak sınama parçaları (`start`, `tools`, `checkLevels`, `checkOverflow`);
  `checkLevels` (2026-12-03) her basamağın giriş metnini ve etiketle açılan her öğe kartının açıklamasını verideki metinle
  de karşılaştırır (İngilizce arayüzde `en` / `intro_en`, yoksa `tr` / `intro_tr`; çıktıda `textOk`, microcheck özetinde
  "açıklama"): boş ya da yanlış dilde kart hata sayılır.
  `heartmicro.mjs`, `heartoverflow.mjs`, `microcheck.mjs` ve `microoverflow.mjs` kullanır. Yeni bir organ: `microcheck.mjs`
  (`ORGAN_KEYS` ve `TARGETS`), `microoverflow.mjs` (`TARGETS`) ve `microlang.mjs` (`ORG`) listelerine bir satır; `sweep.mjs`
  ve `mobilecheck.mjs` içine bağlantıları.
- `node shot.mjs <adres#karma> <çıktı.png> [bekleme sn] [genişlik] [yükseklik] [sayfada JS]`: bir derin bağlantının
  ekran görüntüsü, panel metni ve konsol hataları (sahneleri gözle denetlemek için).

Bu betikler sayfayı önce `about:blank` ile boşaltır: aynı adreste yalnız karma değişirse sayfa yenilenmez ve önceki
sınamanın durumu (engellenen dosya, taklit edilen bellek) sürer.

`cdp.mjs` küçük bir Chrome DevTools Protocol istemcisidir (Node 22+ yerleşik WebSocket). Bitince o profilin Edge
süreçlerini ve yerel sunucuyu kapat. `NO_HMR=1` (2026-12-04, isteğe bağlı): geliştirme sunucusunda başka bir ajan kaynak
dosyası düzenlerken Vite sayfayı yeniler ve uzun sınamalar (microcheck, testatcheck …) yarıda düşer; bu seçenek sınanan
sayfada Vite'ın HMR WebSocket'ini açılmayan bir taklitle değiştirir. Sayfa her açılışta dosyaların o anki hâlini yükler,
sınama sürerken yenilenmez (sınamanın kendi yeniden başlatma mantığı o zaman hiç tetiklenmez).
