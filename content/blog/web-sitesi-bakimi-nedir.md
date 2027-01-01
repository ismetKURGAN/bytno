---
title: "Web Sitesi Bakımı Nedir? KOBİ'ler İçin Kontrol Listesi"
description: Web sitesi bakımı nedir, neden gerekir? Güncelleme, yedekleme, SSL, hız, içerik ve güvenlik için KOBİ'lere aylık ve yıllık pratik kontrol listesi.
date: 2027-01-01
service: web
keywords: web sitesi bakımı, site bakımı, web sitesi güncelleme, SSL sertifikası yenileme, web sitesi güvenliği
---
Bir web sitesi yayına girdiğinde çoğu işletme işin bittiğini düşünür. Oysa site, yazılımları, eklentileri, sertifikası ve içeriğiyle yaşayan bir sistemdir. Kimse ilgilenmediğinde yavaş yavaş eskir: formlar bir gün sessizce çalışmayı bırakır, sertifika süresi dolar, tarayıcı ziyaretçiye "güvenli değil" uyarısı gösterir.

Web sitesi bakımı, sitenin güvenli, hızlı ve güncel kalması için düzenli aralıklarla yapılan işlerin toplamıdır. Çoğu görünmez olduğu için ihmal edilir; fark edildiğinde ise genellikle bir sorun çoktan yaşanmıştır.

Bu yazıda web sitesi bakımının neleri kapsadığını, hangi işin hangi sıklıkla yapılması gerektiğini ve bakımı kendiniz mi yapacağınıza yoksa dışarıdan mı alacağınıza nasıl karar verebileceğinizi bulacaksınız.

## Web sitesi bakımı neden gerekli?

Sitenizin çalıştığı yazılımlar sürekli değişir. İçerik yönetim sistemi, eklentiler, sunucudaki programlama dili ve veritabanı için düzenli olarak yeni sürümler çıkar. Bu sürümlerin bir kısmı yeni özellik getirir, önemli bir kısmı ise bilinen güvenlik açıklarını kapatır. Güncellenmeyen bir site, açığı herkesçe bilinen bir kapıyı açık bırakmak gibidir.

Bakımın bir diğer nedeni de işletmenin kendisidir. Adresiniz, telefon numaranız, ürün yelpazeniz ve fiyat politikanız değişir. Sitedeki bilgi eskidiğinde ziyaretçi yanlış numarayı arar ya da artık sunmadığınız bir hizmet için teklif ister. Bu, küçük ama sürekli bir güven kaybıdır.

Kısacası düzenli bakım üç şeyi korur:

- **Güvenlik:** Sitenin ele geçirilmesi, zararlı kod barındırması ya da veri sızdırması riskini azaltır.
- **Erişilebilirlik:** Sitenin açık, formların ve bağlantıların çalışır durumda olmasını sağlar.
- **İtibar:** Ziyaretçinin gördüğü bilginin doğru ve güncel olmasını sağlar.

## Web sitesi bakımının kapsamı

Bakım tek bir iş değil, birbirini tamamlayan birkaç alanın toplamıdır.

### Yazılım ve eklenti güncellemeleri

İçerik yönetim sistemi, tema ve eklentiler düzenli olarak güncellenmelidir. Güncellemeyi doğrudan canlı sitede yapmak yerine önce bir test ortamında denemek, olası uyumsuzlukları ziyaretçiler görmeden yakalamanızı sağlar. Kullanılmayan eklenti ve temaları tamamen kaldırmak da saldırı yüzeyini küçültür.

### Yedekleme ve geri yükleme

Site dosyaları ve veritabanı düzenli olarak, siteyle aynı sunucuda olmayan bir yere yedeklenmelidir. Asıl önemli olan yedeğin alınması değil, geri yüklenebilmesidir. Yılda en az birkaç kez bir yedeği test ortamına geri yükleyip sitenin çalıştığını doğrulayın.

### SSL/TLS sertifikası

Adres çubuğundaki kilit simgesi, sitenin HTTPS ile çalıştığını gösteren sertifikaya dayanır. Sertifikaların belirli bir geçerlilik süresi vardır ve bu süre giderek kısalıyor. Tarayıcı ve sertifika sağlayıcılarının oluşturduğu CA/Browser Forum'un [SC-081 oylamasında](https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/) kabul edilen takvime göre, herkese açık TLS sertifikalarının azami geçerlilik süresi Mart 2026'dan Mart 2029'a kadar kademeli olarak 398 günden 47 güne iniyor.

Bu, sertifika yenilemenin artık yılda bir hatırlanacak bir iş olmaktan çıktığı anlamına gelir. Yenilemenin otomatik yapıldığından ve otomasyonun gerçekten çalıştığından emin olmak bakımın parçasıdır.

### Hız ve performans takibi

Site yayına girdiğinde hızlı olabilir, ancak zamanla eklenen büyük görseller, yeni eklentiler ve dış kodlar onu yavaşlatır. Hız ölçümlerini belirli aralıklarla tekrarlamak, yavaşlamayı küçükken yakalamanızı sağlar. Hangi ölçütlere bakılacağı için [kurumsal web sitesi yaptırırken dikkat edilecekler yazımızdaki](/blog/kurumsal-web-sitesi-yaptirirken-dikkat-edilecekler/) hız bölümüne göz atabilirsiniz.

### İçerik ve bağlantı kontrolü

Kırık bağlantılar, artık var olmayan sayfalara giden menü öğeleri, eski kampanya duyuruları ve güncelliğini yitirmiş iletişim bilgileri düzenli olarak taranmalıdır. İletişim ve teklif formlarını ara sıra gerçekten doldurup mesajın doğru adrese ulaştığını kontrol etmek, basit ama çok işe yarayan bir alışkanlıktır.

### Güvenlik izleme

Yönetim paneline kimlerin erişebildiğini gözden geçirin. Ayrılan çalışanların ya da işi biten dış hizmet sağlayıcıların hesaplarını kapatın, güçlü parolalar ve mümkünse iki adımlı doğrulama kullanın. Sunucu kayıtlarında olağan dışı giriş denemelerini izlemek de erken uyarı sağlar.

## Web sitesi bakımı kontrol listesi

Aşağıdaki tablo, bir KOBİ sitesi için makul bir başlangıç takvimi sunar. Sıklıkları sitenizin büyüklüğüne ve ne kadar sık değiştiğine göre uyarlayın.

| Sıklık | Yapılacak iş |
|---|---|
| Her hafta | Sitenin açıldığını ve formların çalıştığını kontrol etmek, otomatik yedeklerin alındığını doğrulamak |
| Her ay | Yazılım, tema ve eklenti güncellemelerini test edip uygulamak; kırık bağlantıları taramak; hız ölçümünü tekrarlamak |
| Her üç ayda bir | Bir yedeği test ortamına geri yüklemek; yönetim paneli kullanıcılarını ve yetkilerini gözden geçirmek |
| Her yıl | Alan adı ve barındırma sürelerini kontrol etmek; tüm sayfaların içeriğini gözden geçirmek; kullanılmayan eklentileri kaldırmak |
| Sürekli (otomatik) | SSL sertifikası yenilemesi, çalışma süresi (uptime) izleme, güvenlik uyarıları |

Alan adı süresinin dolması ayrıca dikkat gerektirir. Süresi dolan bir alan adı yalnızca siteyi değil, aynı alan adını kullanan kurumsal e-postanızı da durdurabilir. Otomatik yenilemeyi açık tutun ve yenileme bildirimlerinin hâlâ kullanılan bir e-posta adresine gittiğinden emin olun.

## Bakımı kendiniz mi yapmalısınız, dışarıdan mı almalısınız?

Birkaç sayfalık, nadiren değişen bir sitede bazı işleri ekibinizden biri üstlenebilir. Ancak bakımın aksamaması için görevin bir kişiye açıkça verilmesi gerekir; "herkesin işi" olan bakım genellikle kimsenin işi olmaz.

Karar verirken şu sorular yardımcı olur:

- Ekibinizde güncellemeleri test edip bir sorun çıktığında geri alabilecek biri var mı?
- Site bir gece çöktüğünde kime ulaşılacağı belli mi?
- Site satış, teklif ya da sipariş için kritik mi? Birkaç saatlik kesinti ne kaybettirir?
- Yedeklerin nerede olduğunu ve nasıl geri yükleneceğini bilen biri var mı?

Bu sorulara net cevap veremiyorsanız bakım için bir hizmet sağlayıcıyla çalışmak daha güvenli olabilir. Teklif alırken hangi işlerin kapsamda olduğunu, güncellemelerin nasıl test edildiğini, yedeklerin nerede tutulduğunu ve bir sorunda ne kadar sürede dönüş yapılacağını yazılı olarak isteyin.

## Bakım yapılmadığında sık görülen sorunlar

Bakımsız sitelerde genellikle benzer tablolarla karşılaşılır:

1. **Süresi dolmuş sertifika:** Tarayıcı güvenlik uyarısı gösterir, ziyaretçinin büyük kısmı siteden çıkar.
2. **Çalışmayan form:** Sunucu ya da e-posta ayarı değişmiştir, gelen talepler haftalarca kimseye ulaşmaz.
3. **Ele geçirilmiş site:** Eski bir eklentideki açık üzerinden siteye zararlı kod ya da istenmeyen sayfalar eklenir.
4. **Geri yüklenemeyen yedek:** Yedek alınmıştır ama eksik ya da bozuktur; sorun yalnızca ihtiyaç anında ortaya çıkar.
5. **Güncelliğini yitirmiş içerik:** Eski fiyatlar, kapanmış şubeler ya da ayrılmış çalışanların iletişim bilgileri yayında kalır.

Bu sorunların ortak noktası, hepsinin önceden fark edilebilir olmasıdır. Düzenli bakım, onları ziyaretçi fark etmeden yakalamanın en ucuz yoludur.

## Sık sorulan sorular

### Web sitesi bakımı ne sıklıkla yapılmalı?

Tek bir doğru sıklık yoktur. Pratik bir başlangıç, haftalık kısa kontroller, aylık güncellemeler ve yıllık kapsamlı bir gözden geçirmedir. Sık içerik eklenen ya da sipariş alan sitelerde kontroller daha sık yapılmalıdır.

### Statik bir site de bakım ister mi?

Evet, ancak daha az. Eklentisi ve veritabanı olmayan statik sitelerde güncelleme yükü düşüktür. Yine de sertifika, alan adı, barındırma, içerik güncelliği ve yedekleme takip edilmelidir.

### Güncelleme sonrası site bozulursa ne yapılmalı?

Bu yüzden güncellemeden hemen önce yedek alınmalı ve güncellemeler mümkünse önce test ortamında denenmelidir. Canlı sitede sorun çıkarsa son sağlam yedeğe dönmek, sorunu sakin bir şekilde incelemek için zaman kazandırır.

### Bakım, SEO'yu etkiler mi?

Dolaylı olarak evet. Hızlı açılan, kırık bağlantısı olmayan, güvenli ve güncel içerikli bir site hem ziyaretçi hem arama motorları için daha iyi bir deneyim sunar. Bakım tek başına sıralama getirmez, ancak sitenin teknik olarak sağlıklı kalmasını sağlar.

## Sonuç

Web sitesi bakımı; güncellemeler, yedekleme, sertifika, hız, içerik ve güvenlik kontrollerinden oluşan düzenli bir iştir. Yukarıdaki kontrol listesini sitenize göre uyarlayın, her işin bir sorumlusu olsun ve en azından yedekleri geri yüklemeyi bir kez deneyin.

Bytno olarak [Web Geliştirme hizmetimizle](/services/web/) yalnızca siteyi tasarlayıp kodlamakla kalmıyor, yayına aldıktan sonra da bakım ve geliştirme desteğini sürdürüyoruz. Sitenizin bakımını konuşmak için [bizimle iletişime geçin](/contact/).
