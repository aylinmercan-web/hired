# Hired

**If you get tired, you'll be hired.**

Yazılım mülakatına hazırlık uygulaması. JavaScript, React, Java ve SQL soruları, süreli mülakat provası ve kod alıştırmaları içerir. Üyelik gerektirmez; tarayıcıda açılır, istenirse bilgisayara ve telefona uygulama olarak yüklenir, internetsiz de çalışır.

## Özellikler

- **Çalış:** 250 soru, "Mutlaka çıkar / Sık çıkar / Ara sıra" diye üç sıklık grubuna ayrılmış. Bilmediğin sorular daha sık, bildiklerin daha seyrek karşına çıkar (aralıklı tekrar).
- **Prova:** Süreli mülakat provası. Sonunda cevaplarını örnek cevaplarla karşılaştırıp kendini değerlendirirsin.
- **Kod yazma:** JavaScript çözümlerin testlerle, SQL sorguların örnek bir veritabanında çalıştırılıp kontrol edilir. Java sorularında örnek çözümle karşılaştırma yapılır.
- **Sorular:** Arama ve filtreleme, kendi sorunu ekleme, "Bu soru bana mülakatta soruldu" işareti.
- **Sesle cevaplama:** Chrome ve Edge'de cevabını Türkçe söyleyebilirsin, yazıya çevrilir. Firefox desteklemiyor.
- **İlerleme:** Konuya ve sıklık grubuna göre hakimiyet, zayıf noktalar, mülakatta sorulan sorular.

İlerleme her kullanıcının kendi tarayıcısında saklanır; sunucu veya hesap yoktur.

## Uygulama olarak yükleme

- **Bilgisayar (Chrome veya Edge):** Sayfayı aç, adres çubuğundaki yükleme simgesine ya da sayfadaki "Uygulama olarak yükle" butonuna bas.
- **Android (Chrome):** Menü → "Uygulamayı yükle" veya "Ana ekrana ekle".
- **iPhone (Safari):** Paylaş → "Ana Ekrana Ekle".

## Notlar

- Sıklık etiketleri yaygın mülakat derlemelerine dayanan bir tahmindir, resmî bir istatistik değildir.
- "Ders notumda var" etiketli sorular WorkinTech Java ders notlarından ve JavaScript Notion notlarından derlenmiştir.
- SQL alıştırmaları [sql.js](https://github.com/sql-js/sql.js) (MIT lisansı) ile tarayıcıda çalışır.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `index.html` | Uygulamanın kendisi |
| `sql-asm.js` | Tarayıcıda çalışan SQLite motoru |
| `manifest.webmanifest` | Uygulama adı, rengi ve simgeleri |
| `sw.js` | İnternetsiz çalışma desteği |
| `icons/` | Uygulama simgeleri |
