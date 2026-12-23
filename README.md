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

- React 18 ve React Router, Vite ile derleme
- Uygulama durumu için React Context (ilerleme localStorage'da saklanır)
- Web Worker ile kullanıcı kodunun ayrı iş parçacığında, zaman sınırıyla çalıştırılması
- [sql.js](https://github.com/sql-js/sql.js) ile tarayıcıda SQLite
- Web Speech API ile Türkçe ses tanıma
- Service worker ve web app manifest ile PWA (kurulabilir, çevrimdışı)
- GitHub Actions ile GitHub Pages'e otomatik yayın

## Proje yapısı

```
index.html                 Vite giriş sayfası
src/
  main.jsx                 Uygulamayı başlatır
  App.jsx                  Sayfa yönlendirmeleri
  styles.css               Tasarım (renkler, yazı tipleri, bileşenler)
  context/AppContext.jsx   Veriyi yükler, ilerlemeyi tutar ve kaydeder
  components/
    Layout.jsx             Üst menü, telefon alt menüsü, seri
    Tour.jsx               Hoş geldin kartı ve tanıtım turu
    Charts.jsx             Çalışma takvimi ve konu çubukları
    ui.jsx                 Yıldızlar, ikonlar, cevap kutusu gibi küçük parçalar
  pages/
    Home.jsx               Ana sayfa ve bugünün kartları
    Practice.jsx           Kart çalışma
    Interview.jsx          Mülakat provası (odak modu, STAR kontrolü)
    Prep.jsx               İlana göre mülakata özel hazırlık
    Coding.jsx             Kod alıştırmaları
    Bank.jsx               Soru bankası, kendi sorunu ekleme
    Progress.jsx           İlerleme
  lib/
    srs.js                 Aralıklı tekrar ve soru seçimi
    data.js                JSON dosyalarını yükler
    skills.js              İlan ve CV'deki teknolojileri bulur
    speech.js              Sesli cevap
    format.js              Tarih, seri ve benzer soru hesapları
    runners/               JavaScript ve SQL çalıştırıcıları
public/
  data/                    Sorular, kod alıştırmaları, SQL örnek veritabanı
  lib/sql-asm.js           SQLite motoru (dış kütüphane)
  sw.js                    Service worker
  manifest.webmanifest     Uygulama adı, rengi ve simgeleri
  icons/                   Uygulama simgeleri
```

Veri koddan ayrı tutulur: yeni soru eklemek için yalnızca `public/data/questions.json` dosyası değişir.

## Yerelde çalıştırma

```
npm install
npm run dev
```

Yayın sürümünü denemek için `npm run build` ve `npm run preview`. `main` dalına her push'ta GitHub Actions uygulamayı derleyip GitHub Pages'e yayınlar.

## Uygulama olarak yükleme

- **Bilgisayar (Chrome veya Edge):** Sayfayı aç, adres çubuğundaki yükleme simgesine ya da sayfanın üstündeki "Uygulama olarak yükle" butonuna bas.
- **Android (Chrome):** Menü → "Uygulamayı yükle" veya "Ana ekrana ekle".
- **iPhone (Safari):** Paylaş → "Ana Ekrana Ekle".

## Notlar

- Sıklık etiketleri yaygın mülakat kaynaklarına dayanan bir tahmindir ve derslerde eğitmenlerin vurguladığı konular dikkate alınarak derlenmiştir. Resmi bir istatistiğe dayanmaz.
- "Ders notumda var" etiketli sorular Workintech Java ders notlarından ve JavaScript Notion notlarından derlenmiştir.

