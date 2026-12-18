---
title: 3-2-1 Yedekleme Kuralı: KOBİ'ler İçin Yedekleme Rehberi
description: 3-2-1 yedekleme kuralı nedir, KOBİ'de nasıl uygulanır? Kopya sayısı, depolama türü, ofis dışı yedek, fidye yazılımı ve geri yükleme testi için rehber.
date: 2026-12-18
service: infrastructure
keywords: 3-2-1 yedekleme kuralı, veri yedekleme, KOBİ yedekleme stratejisi, fidye yazılımı, felaket kurtarma
---
Bir sabah muhasebe bilgisayarı açılmıyor, dosya sunucusundaki klasörler okunamıyor ya da ekranda fidye notu duruyor. O anda sorulacak tek soru şudur: "Son sağlam yedeğimiz nerede ve ne kadar sürede geri dönebiliriz?" Bu soruya net cevap veremeyen işletmeler, birkaç saatlik bir arızayı günlerce süren bir krize çevirebilir.

Pek çok KOBİ yedek aldığını düşünür; ama çoğu zaman bu yedek, aynı ofiste duran tek bir harici diskten ibarettir. Disk bozulduğunda, çalındığında ya da ağdaki diğer cihazlarla birlikte şifrelendiğinde yedek de kaybolur.

Bu yazıda 3-2-1 yedekleme kuralının ne olduğunu, küçük ve orta ölçekli bir işletmede nasıl uygulanacağını ve en sık yapılan hataları teknik olmayan bir dille anlatıyoruz. Sonda kendi durumunuzu kontrol edebileceğiniz kısa bir liste de bulacaksınız.

## 3-2-1 yedekleme kuralı nedir?

3-2-1 yedekleme kuralı, verilerinizi tek bir arızaya ya da tek bir olaya karşı savunmasız bırakmamak için kullanılan basit bir ölçüttür. ABD Siber Güvenlik ve Altyapı Güvenliği Ajansı (CISA), [işletmeler için yedekleme sayfasında](https://www.cisa.gov/back-business-data) bu kuralı güvenilir bir yönerge olarak şöyle özetler:

- **3 kopya:** Önemli dosyalarınızın toplam üç kopyası olsun (çalışan veri dahil).
- **2 farklı depolama türü:** Kopyalar en az iki farklı ortamda dursun; örneğin bir disk ve bulut.
- **1 ofis dışı kopya:** Kopyalardan biri iş yerinizden uzakta saklansın.

Mantığı basittir: Aynı anda üç kopyanın, iki farklı ortamda ve iki farklı yerde birden kaybolma ihtimali, tek bir kopyanın kaybolma ihtimalinden çok daha düşüktür. Yangın, su baskını, hırsızlık, donanım arızası ya da yanlışlıkla silme gibi olayların çoğu tek bir yeri veya tek bir cihazı etkiler.

## Kuralın her parçası pratikte ne anlama gelir?

### Üç kopya

Çalıştığınız asıl veri birinci kopyadır. Buna ek olarak iki yedek tutarsınız. Tek bir yedek, yedeğin kendisi bozulduğunda ya da tam ihtiyaç anında okunamadığında sizi çaresiz bırakır. İkinci yedek, bu riski karşılayan sigortadır.

### İki farklı depolama türü

Aynı marka ve modeldeki iki diske aynı gün yedek almak, iki farklı depolama türü sayılmaz; ikisi de benzer nedenlerle aynı dönemde arızalanabilir. KOBİ'lerde yaygın kombinasyonlar şunlardır:

- Ofisteki bir ağ depolama cihazı (NAS) + bulut yedekleme hizmeti
- Sunucu üzerindeki yerel yedek + dönüşümlü kullanılan harici diskler
- Bulutta çalışan sistemler için, farklı bir sağlayıcıda ya da farklı bir hesapta tutulan ikinci kopya

### Bir ofis dışı kopya

Ofis dışı kopya, iş yerinizi etkileyen fiziksel olaylara karşı korur. Bu kopya bulutta olabileceği gibi, şifrelenmiş bir diskin düzenli olarak başka bir adrese götürülmesiyle de sağlanabilir. Önemli olan, ofiste ne olursa olsun bu kopyanın etkilenmemesidir.

## Fidye yazılımına karşı 3-2-1 yeterli mi?

Fidye yazılımı, ağa bağlı her şeyi şifrelemeye çalışır. Yedekleme diskiniz sürekli bağlıysa ya da bulut yedeğinize ofis bilgisayarlarındaki aynı yetkiyle erişilebiliyorsa, saldırı yedekleri de etkileyebilir. CISA aynı sayfada yedeklerin fidye yazılımı saldırısından kurtulmak için en iyi umut olduğunu belirtir ve yedekler için fiziksel güvenlik, şifreleme ve **çevrim dışı kopyalar** gibi korumaları önerir.

Bu yüzden 3-2-1 kuralını uygularken şu noktaları da ekleyin:

1. **En az bir kopya çevrim dışı ya da değiştirilemez olsun.** Yedek alındıktan sonra bağlantısı kesilen bir disk veya silinmeye karşı korumalı bir bulut deposu bu işi görür.
2. **Yedek hesaplarını ayırın.** Yedekleme sistemine, günlük kullanılan kullanıcı hesaplarından farklı ve güçlü kimlik doğrulamalı bir hesapla erişin.
3. **Geçmişe dönük sürümler tutun.** Yalnızca son yedeği saklamak, şifrelenmiş dosyaların da yedeğe yazılmasıyla sonuçlanabilir. CISA, verilerin en az yedi gün geriye alınabilmesini öneriyor.

Fidye yazılımları çoğu zaman oltalama e-postalarıyla içeri girer. E-posta tarafındaki korumaları güçlendirmek için [SPF, DKIM ve DMARC rehberimize](/blog/spf-dkim-dmarc-nedir/) de göz atabilirsiniz.

## Yedek almak yetmez: geri yükleme testi

Yedeklemenin asıl amacı geri yüklemedir. Hiç denenmemiş bir yedek, ancak ihtiyaç anında bozuk, eksik ya da çok yavaş çıktığında fark edilir. CISA da ekiplerin verileri hem tamamen hem kısmen hızla geri yükleyebildiğinden emin olmak için yedekleme prosedürünün test edilmesini öneriyor.

Basit bir test planı şöyle olabilir:

- **Ayda bir:** Rastgele birkaç dosyayı ve bir klasörü yedekten geri yükleyin, açılıp açılmadığını kontrol edin.
- **Üç ayda bir:** Kritik bir sistemi (örneğin muhasebe veritabanı ya da dosya sunucusu) test ortamına geri yükleyin ve ne kadar sürdüğünü not edin.
- **Yılda bir:** "Ofise hiç giremiyoruz" senaryosuyla ofis dışı kopyadan geri dönüşü deneyin.

Bu testler size iki önemli bilgi verir: işinizin en fazla ne kadar süre durabileceği ve en fazla ne kadarlık veri kaybını göze alabileceğiniz. Bu iki değer, yedekleme sıklığını ve kullanacağınız çözümü belirlemenin en sağlıklı yoludur.

## KOBİ'ler için 3-2-1 kontrol listesi

Aşağıdaki tabloyu kendi işletmeniz için doldurarak mevcut durumunuzu hızlıca görebilirsiniz:

| Kontrol | Evet / Hayır |
|---|---|
| Hangi verilerin kritik olduğunu (muhasebe, müşteri kayıtları, sözleşmeler, e-posta) listeledik | |
| Kritik verilerin çalışan kopya dahil en az üç kopyası var | |
| Kopyalar en az iki farklı depolama türünde duruyor | |
| En az bir kopya ofis dışında saklanıyor | |
| En az bir kopya çevrim dışı ya da silinmeye karşı korumalı | |
| Yedekler şifreleniyor ve yedek hesapları ayrı | |
| Yedeklemeler otomatik çalışıyor ve hata olduğunda bildirim geliyor | |
| Son üç ay içinde bir geri yükleme testi yaptık | |
| Yedeklerden kimin sorumlu olduğu belli ve yazılı | |

"Hayır" cevabı verdiğiniz her satır, öncelikli olarak ele alınması gereken bir açıktır.

## Sık yapılan hatalar

- **Senkronizasyonu yedek sanmak:** Bulut klasör eşitleme hizmetleri, bir dosya silindiğinde ya da şifrelendiğinde bu değişikliği diğer cihazlara da taşıyabilir. Sürüm geçmişi ve ayrı saklama olmadan eşitleme tek başına yedek değildir.
- **Yalnızca sunucuyu yedeklemek:** Çalışanların bilgisayarlarında, e-posta kutularında veya bulut uygulamalarında duran veriler çoğu zaman unutulur.
- **Bildirimleri okumamak:** Haftalardır başarısız olan bir yedekleme işi, ancak kriz anında fark edilir.
- **Tek kişiye bağımlılık:** Yedeklerin nasıl geri yükleneceğini yalnızca bir kişi biliyorsa, o kişi ulaşılamaz olduğunda süreç durur.
- **Yasal saklama gerekliliklerini atlamak:** Kişisel veriler ve mali kayıtlar için saklama ve imha kuralları olabilir. Bu konularda hukuk ve mali müşavirinize danışarak yedekleme politikanızı netleştirin.

## Sık sorulan sorular

### 3-2-1 yedekleme kuralı küçük bir ofis için fazla mı?

Hayır. Birkaç kişilik bir ofiste bile bir ağ depolama cihazı ve bir bulut yedekleme hizmetiyle kural uygulanabilir. Önemli olan kopya sayısı, ortam çeşitliliği ve ofis dışı kopyadır; altyapının büyüklüğü değil.

### Bulut yedekleme tek başına yeterli mi?

Bulut, ofis dışı kopya için iyi bir seçenektir; ancak tek kopya olarak kullanıldığında hesap ele geçirme, yanlışlıkla silme veya erişim sorunlarına karşı sizi tek bir noktaya bağımlı bırakır. Yerel bir kopya, hızlı geri dönüş için de avantaj sağlar.

### Ne sıklıkla yedek almalıyız?

Bu, ne kadarlık veri kaybını göze alabileceğinize bağlıdır. Gün içinde yoğun değişen veriler (sipariş, muhasebe) için günlük ya da daha sık yedek uygun olabilirken, nadiren değişen arşivler için haftalık yedek yeterli olabilir.

### Yedekleri kim yönetmeli?

İç ekibinizde bir sorumlu belirleyebilir ya da bu işi bir hizmet sağlayıcıya devredebilirsiniz. Her iki durumda da sorumluluk, test takvimi ve geri yükleme adımları yazılı olmalıdır.

## Sonuç

3-2-1 yedekleme kuralı, karmaşık bir teknoloji değil, disiplinli bir alışkanlıktır: üç kopya, iki farklı ortam, bir ofis dışı kopya; buna çevrim dışı koruma ve düzenli geri yükleme testi eklendiğinde, beklenmedik bir olay işinizi durdurmak yerine kısa bir aksaklığa dönüşür.

Bytno olarak [BT altyapısı hizmetimiz](/services/infrastructure/) kapsamında verilerinizin düzenli yedeklenmesini, ihtiyaç anında geri alınabilmesini ve beklenmedik durumlar için süreklilik planı hazırlanmasını sağlıyoruz. Mevcut yedekleme düzeninizi birlikte gözden geçirmek isterseniz [bizimle iletişime geçin](/contact/).
