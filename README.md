# Hired

**If you get tired, you'll be hired.**

Yazılım mülakatına hazırlık uygulaması. JavaScript, React, Java, SQL, Node.js, HTML/CSS, Git/GitHub ve davranışsal mülakat soruları, süreli mülakat provası ve kod alıştırmaları içerir. Üyelik gerektirmez; tarayıcıda açılır, istenirse bilgisayara ve telefona uygulama olarak yüklenir, temel özellikleri internetsiz de çalışır.

**Uygulama:** https://aylinmercan-web.github.io/hired/

## Özellikler

- **Çalış:** 325 soru, "Mutlaka çıkar / Sık çıkar / Ara sıra" diye üç sıklık grubuna ayrılmış. Bilmediğin sorular daha sık, bildiklerin daha seyrek karşına çıkar (aralıklı tekrar).
- **Prova:** Süreli mülakat provası. Sonunda cevaplarını örnek cevaplarla karşılaştırıp kendini değerlendirirsin.
- **Kod yazma:** JavaScript çözümlerin testlerle, SQL sorguların örnek bir veritabanında çalıştırılıp kontrol edilir. Java sorularında örnek çözümle karşılaştırma yapılır.
- **Sorular:** Arama ve filtreleme, kendi sorunu ekleme, "Bu soru bana mülakatta soruldu" işareti.
- **Sesli cevap:** Destekleyen tarayıcılarda (Chrome, Edge, Safari) cevabını Türkçe söyleyebilirsin, yazıya çevrilir. Firefox desteklemiyor.
- **İlerleme:** Konuya ve sıklık grubuna göre hakimiyet, zayıf noktalar, mülakatta sorulan sorular.

İlerleme her kullanıcının kendi tarayıcısında saklanır; sunucu veya hesap yoktur.

## Teknolojiler

- Framework kullanılmadan HTML, CSS ve JavaScript (ES modules)
- Web Worker ile kullanıcı kodunun ayrı iş parçacığında, zaman sınırıyla çalıştırılması
- [sql.js](https://github.com/sql-js/sql.js) ile tarayıcıda SQLite
- Web Speech API ile Türkçe ses tanıma
- Service worker ve web app manifest ile PWA (kurulabilir, çevrimdışı)

## Proje yapısı

```
index.html               Sayfa iskeleti
css/style.css            Tasarım
data/
  questions.json         Teorik sorular
  code.json              Kod alıştırmaları ve testleri
  seed.json              SQL alıştırmalarının örnek veritabanı
js/
  main.js                Başlangıç: veriyi yükler, modülleri başlatır
  router.js              Sekmeler arası geçiş
  data.js                JSON dosyalarını yükler
  store.js               Kullanıcı ilerlemesi (localStorage)
  srs.js                 Aralıklı tekrar ve soru seçimi
  format.js              HTML üretme ve güvenli metin (XSS önleme)
  speech.js              Sesli cevap
  pwa.js                 Kurulum ve service worker kaydı
  runners/
    js-runner.js         JavaScript kodunu Web Worker'da çalıştırır
    sql-runner.js        SQL sorgusunu SQLite'ta çalıştırıp karşılaştırır
  views/
    calis.js             Çalış ekranı ve filtreler
    prova.js             Mülakat provası
    kod.js               Kod alıştırmaları
    sorular.js           Soru listesi, ekleme ve silme
    ilerleme.js          İlerleme ekranı
    meters.js            Hakimiyet çubukları
lib/sql-asm.js           SQLite motoru (dış kütüphane)
sw.js                    Service worker (çevrimdışı çalışma)
manifest.webmanifest     Uygulama adı, rengi ve simgeleri
icons/                   Uygulama simgeleri
```

Veri koddan ayrı tutulur: yeni soru eklemek için yalnızca `data/questions.json` dosyası değişir.

## Yerelde çalıştırma

Uygulama ES modules ve `fetch` kullandığı için dosyayı çift tıklayarak değil, bir yerel sunucu ile açmak gerekir:

```
npx serve .
```

## Uygulama olarak yükleme

- **Bilgisayar (Chrome veya Edge):** Sayfayı aç, adres çubuğundaki yükleme simgesine ya da sayfadaki "Uygulama olarak yükle" butonuna bas.
- **Android (Chrome):** Menü → "Uygulamayı yükle" veya "Ana ekrana ekle".
- **iPhone (Safari):** Paylaş → "Ana Ekrana Ekle".

## Notlar

- Sıklık etiketleri yaygın mülakat kaynaklarına dayanan bir tahmindir ve derslerde eğitmenlerin vurguladığı konular dikkate alınarak derlenmiştir. Resmi bir istatistiğe dayanmaz.
- "Ders notumda var" etiketli sorular Workintech Java ders notlarından ve JavaScript Notion notlarından derlenmiştir.

