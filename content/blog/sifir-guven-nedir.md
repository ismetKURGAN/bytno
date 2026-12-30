---
title: "Sıfır Güven (Zero Trust) Nedir? KOBİ'ler İçin Rehber"
description: Sıfır güven nedir, VPN'in yerini alır mı? Temel ilkeleri, KOBİ'ler için ilk adımları ve sık yapılan hataları resmî kaynaklarla sade bir dille anlatıyoruz.
date: 2026-12-30
service: tunnel-vpn
keywords: sıfır güven, zero trust, sıfır güven güvenlik modeli, en az yetki ilkesi, şirket ağına güvenli erişim
---
Pek çok şirket ağı uzun yıllar aynı mantıkla kuruldu: Dışarısı tehlikelidir, içerisi güvenlidir. Ofise giren ya da şirket ağına bağlanan kişi ve cihaz, büyük ölçüde güvenilir sayılırdı. Bugün ise çalışanlar evden, sahadan ve yoldan bağlanıyor; uygulamaların bir kısmı ofiste, bir kısmı bulutta duruyor. "İçerisi" ile "dışarısı" arasındaki çizgi eskisi kadar net değil.

Sıfır güven (zero trust) yaklaşımı tam da bu duruma cevap verir. Bu yazıda sıfır güvenin ne olduğunu, ne olmadığını, VPN ile ilişkisini ve bir KOBİ'nin bu yaklaşıma hangi küçük adımlarla başlayabileceğini teknik olmayan bir dille anlatıyoruz.

## Sıfır güven nedir?

Sıfır güven, ağın içinde bulunmayı tek başına güven nedeni saymayan bir güvenlik yaklaşımıdır. Her erişim isteği; kimin, hangi cihazdan, hangi kaynağa ulaşmak istediğine bakılarak ayrıca değerlendirilir. Kısaca özetlemek gerekirse: "Hiçbir şeye varsayılan olarak güvenme, her seferinde doğrula."

ABD Ulusal Standartlar ve Teknoloji Enstitüsü (NIST), Ağustos 2020'de yayımladığı [SP 800-207 Sıfır Güven Mimarisi](https://csrc.nist.gov/Pubs/sp/800/207/Final) belgesinde sıfır güveni, ağın ele geçirilmiş olabileceği varsayımıyla her istekte en az yetkiye dayalı erişim kararları vermeyi amaçlayan kavramlar bütünü olarak tanımlar. Aynı belge, sıfır güvenin tek bir mimari değil, iş akışı, sistem tasarımı ve işletme için yol gösterici ilkeler olduğunu vurgular.

Bu ayrım önemlidir: Sıfır güven satın alınıp kurulan tek bir ürün değildir. Mevcut sistemlerinize zamanla uyguladığınız bir düşünme biçimidir.

## Sıfır güvenin temel ilkeleri

NIST belgesinde sıralanan ilkeler, KOBİ ölçeğinde şu şekilde özetlenebilir:

- **Konum güven sağlamaz:** Ofis ağından gelen bir bağlantı, kafeden gelenden daha güvenilir sayılmaz. Tüm iletişim, nereden gelirse gelsin korunmalıdır.
- **Erişim oturum bazında verilir:** Bir sisteme girebilmek, başka bir sisteme de girebilmek anlamına gelmez.
- **En az yetki:** Kullanıcı yalnızca işini yapmak için gerçekten ihtiyaç duyduğu kaynaklara ulaşır.
- **Cihazın durumu da önemlidir:** Güncellenmemiş, bilinen açıkları olan ya da yönetilmeyen bir cihazın erişimi kısıtlanabilir veya engellenebilir.
- **Doğrulama sürekli ve sıkıdır:** Kimlik doğrulama ve yetkilendirme erişimden önce yapılır, güven sonradan da yeniden değerlendirilir. NIST, bazı ya da tüm kaynaklar için çok faktörlü kimlik doğrulama beklendiğini belirtir.
- **İzleme ve iyileştirme:** Cihazlar, ağ ve bağlantılar hakkında toplanan bilgiler güvenlik durumunu iyileştirmek için kullanılır.

Birleşik Krallık Ulusal Siber Güvenlik Merkezi'nin (NCSC) [sıfır güven mimarisi tasarım ilkeleri](https://www.ncsc.gov.uk/collection/zero-trust-architecture) de benzer bir çizgidedir. Bu ilkelerin sonuncusu oldukça açıktır: Kendi ağınız da dahil olmak üzere hiçbir ağa güvenmeyin.

## Geleneksel ağ güvenliği ile sıfır güven karşılaştırması

| Konu | Geleneksel yaklaşım | Sıfır güven yaklaşımı |
|---|---|---|
| Güvenin kaynağı | Ağın içinde olmak | Kimlik, cihaz durumu ve bağlam |
| Erişim kapsamı | Bağlanan çoğu sisteme ulaşabilir | Yalnızca gerekli kaynağa erişim |
| Kimlik doğrulama | Genellikle girişte bir kez | Her erişimde ve gerektiğinde yeniden |
| Cihaz kontrolü | Çoğu zaman yapılmaz | Erişim kararına dahil edilir |
| Bir hesabın ele geçirilmesi | Geniş bir alanı riske atar | Etkisi sınırlı kalır |

Tablodaki son satır, yaklaşımın asıl faydasını gösterir. Sıfır güven saldırıyı tamamen önleyeceğini iddia etmez. Amaç, bir parola çalındığında ya da bir cihaz ele geçirildiğinde zararın küçük bir alanda kalmasıdır.

## Sıfır güven VPN'in yerini alır mı?

Bu, en sık sorulan sorudur ve cevabı "duruma göre"dir. NCSC, [sıfır güvenin her kurum için uygun olup olmadığını tartıştığı yazısında](https://www.ncsc.gov.uk/blog-post/zero-trust-is-it-right-for-me) sıfır güvenin VPN'i kaldırmayı gerektirmediğini, ikisinin bir arada kullanılabileceğini belirtiyor. Aynı yazıya göre:

1. VPN'i kaldırmadan önce sağladığı güvenlik önlemleri listelenmeli ve bunların yerine yenileri konmalıdır.
2. Mevcut önlemler, sıfır güven yapısı aynı seviyeye ulaşana kadar korunmalıdır; aceleci bir geçiş açık bırakabilir.
3. VPN kullanılmaya devam ediliyorsa, VPN'den gelen trafiğe de varsayılan olarak güvenilmemelidir.

Pratikte bu, VPN'in sıfır güven ilkeleriyle birlikte kullanılabileceği anlamına gelir. Rol bazlı yetkiler, çok faktörlü doğrulama ve cihaz koşulları eklenmiş bir VPN, "bağlanan her şeye her yeri açan" bir VPN'den çok farklıdır. VPN kurulumunu planlarken dikkat edilecek adımlar için [uzaktan çalışma için VPN rehberimize](/blog/uzaktan-calisma-icin-vpn/) göz atabilirsiniz.

## KOBİ'ler için sıfır güvene geçişte ilk adımlar

NIST, sıfır güvene geçişi bir anda yapılan teknoloji değişikliği olarak değil, bir yolculuk olarak tarif eder ve çoğu kurumun bir süre eski yapı ile sıfır güven yapısını birlikte işleteceğini belirtir. ABD Siber Güvenlik ve Altyapı Güvenliği Ajansı (CISA) da [Sıfır Güven Olgunluk Modeli'nde](https://www.cisa.gov/zero-trust-maturity-model) beş temel alan ve "geleneksel"den "optimal"e uzanan dört olgunluk aşaması tanımlayarak aynı kademeli bakışı paylaşır.

Bir KOBİ için makul bir başlangıç sırası şöyle olabilir:

### 1. Neyi koruduğunuzu yazın

Hangi sistemleriniz var, hangi veriler nerede duruyor, kim hangi cihazla bağlanıyor? Muhasebe programı, dosya sunucusu, CRM, e-posta ve bulut uygulamaları bu listede yer almalıdır. Bilmediğiniz bir sistemi koruyamazsınız.

### 2. Kimlikleri sağlamlaştırın

Ortak hesapları kaldırın; herkesin kendi hesabı olsun. Çok faktörlü doğrulamayı önce uzaktan erişim ve yönetici hesaplarında, ardından diğer kritik sistemlerde zorunlu hale getirin.

### 3. Yetkileri daraltın

Her rol için hangi sistemlerin gerekli olduğunu belirleyin. Satış ekibinin muhasebe sunucusuna, dış destek firmasının tüm ağa erişmesine gerek yoktur. İşten ayrılan kişinin hesabını gecikmeden kapatın.

### 4. Cihazlar için asgari koşullar koyun

Güncel işletim sistemi, ekran kilidi, disk şifreleme ve zararlı yazılım koruması gibi koşulları yazılı hale getirin. Bu koşulları karşılamayan cihazların erişimini sınırlayın.

### 5. Kayıtları izleyin

Kim, ne zaman, nereden bağlandı? Alışılmadık saatlerdeki girişleri ve tekrar eden başarısız denemeleri düzenli olarak inceleyin.

Müşteri veya personel verisi işliyorsanız erişim kısıtlaması, yasal yükümlülükleriniz açısından da önem taşıyabilir. Kapsamı netleştirmek için hukuk danışmanınıza başvurun.

## Sık yapılan hatalar

- **Sıfır güveni tek bir ürün sanmak:** "Sıfır güven" etiketli bir ürün almak, yetkiler ve süreçler düzenlenmeden bir şey değiştirmez.
- **Hedef belirlemeden başlamak:** NCSC, net tehdit senaryoları ve hedefler olmadan yapılan geçişlerin emek israfına yol açabileceği, hatta güvenliği zayıflatabileceği konusunda uyarıyor.
- **Mevcut önlemleri erken kaldırmak:** Yeni yapı hazır olmadan eski korumaları kapatmak arada bir boşluk bırakır.
- **Kullanıcıyı unutmak:** Her adımda gereksiz zorluk çıkaran bir yapı, çalışanları güvensiz kestirme yollara iter. Değişiklikleri anlatın ve küçük bir grupla deneyin.

## Sık sorulan sorular

### Sıfır güven yalnızca büyük şirketler için mi?

Hayır. Tam bir sıfır güven mimarisi büyük ve uzun soluklu bir çalışma olabilir; ancak en az yetki, çok faktörlü doğrulama ve cihaz koşulları gibi ilkeler küçük bir ofiste de uygulanabilir.

### Sıfır güvene geçmek için tüm sistemleri değiştirmek gerekir mi?

Gerekmez. NIST de çoğu kurumun bir süre karma bir yapıyla çalışacağını belirtiyor. Mevcut sistemlerinizi koruyarak ilkeleri adım adım uygulayabilirsiniz.

### Sıfır güven ile en az yetki ilkesi aynı şey mi?

Aynı şey değildir, ancak en az yetki ilkesi sıfır güvenin temel parçalarından biridir. Sıfır güven buna ek olarak kimlik, cihaz durumu ve sürekli doğrulamayı da kapsar.

### Ofisimizde sunucu varsa VPN'den vazgeçmeli miyiz?

Genellikle hayır. Şirket içindeki sistemlere uzaktan erişim için iyi yapılandırılmış bir VPN hâlâ yaygın ve uygun bir çözümdür. Önemli olan, VPN'i sıfır güven ilkeleriyle birlikte kullanmaktır.

## Sonuç

Sıfır güven bir ürün değil, "her erişimi doğrula, gerekenden fazlasını açma" diye özetlenebilecek bir yaklaşımdır. Bir KOBİ için başlangıç noktası büyük bir dönüşüm projesi değil; sistem listesini çıkarmak, kimlikleri sağlamlaştırmak ve yetkileri daraltmaktır.

Bytno olarak [Tunnel VPN hizmetimizle](/services/tunnel-vpn/) dağınık ekipleri ve ofisleri tek bir güvenli ağda buluşturuyoruz. Trafik cihazdan şirket ağına kadar şifreli bir tünelden geçer; kimin hangi sisteme ulaşacağını rol ve cihaz bazında siz belirlersiniz. Planlama, kurulum, izleme ve desteği tek elden yürütüyoruz. Erişim yapınızı birlikte gözden geçirmek için [bizimle iletişime geçin](/contact/).
