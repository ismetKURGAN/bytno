---
title: "Felaket Kurtarma Planı Nasıl Hazırlanır? KOBİ Rehberi"
description: "Felaket kurtarma planı nedir, KOBİ'de nasıl hazırlanır? RTO ve RPO hedefleri, iş etkisi analizi, kurtarma adımları, test ve güncelleme için adım adım rehber."
date: 2026-12-29
service: infrastructure
keywords: felaket kurtarma planı, RTO ve RPO, iş sürekliliği, iş etkisi analizi, BT altyapısı
---
Sunucu odasında bir su borusu patlıyor, ana sunucunun diski arızalanıyor ya da fidye yazılımı dosya sunucusunu şifreliyor. Böyle bir anda ekibin ilk sorusu genellikle "Şimdi ne yapacağız?" olur. Bu sorunun cevabını kriz anında aramak yerine önceden yazılı hâle getiren belgeye felaket kurtarma planı denir.

Pek çok KOBİ'de bu bilgi tek bir BT sorumlusunun aklında durur. O kişi izindeyse ya da şirketten ayrılmışsa, birkaç saatte çözülebilecek bir arıza günlerce sürebilir. Yazılı ve denenmiş bir plan, bu bağımlılığı ortadan kaldırır.

Bu yazıda felaket kurtarma planının ne olduğunu, RTO ve RPO gibi temel kavramları ve küçük ya da orta ölçekli bir işletmenin bu planı adım adım nasıl hazırlayabileceğini teknik olmayan bir dille anlatıyoruz.

## Felaket kurtarma planı nedir?

Felaket kurtarma planı, BT sistemlerinizin ciddi bir kesintiden sonra hangi sırayla, kimler tarafından ve hangi yöntemlerle yeniden çalışır hâle getirileceğini anlatan yazılı bir belgedir. Kapsamı yalnızca sunucular değildir; e-posta, muhasebe yazılımı, müşteri kayıtları, internet bağlantısı ve uzaktan erişim gibi işin dayandığı her sistem bu planın konusudur.

İki kavram sık karıştırılır:

- **İş sürekliliği planı:** Kesinti sırasında işin bütünüyle nasıl devam edeceğini ele alır; personel, tedarik, müşteri iletişimi ve ofis gibi konuları da kapsar.
- **Felaket kurtarma planı:** Bu bütünün BT ayağıdır; sistemlerin ve verilerin geri getirilmesine odaklanır.

Küçük bir işletmede bu iki belge tek bir dokümanda birleşebilir. Önemli olan, kriz anında herkesin aynı belgeye bakabilmesidir.

## RTO ve RPO: planın iki temel ölçüsü

Felaket kurtarma planı hazırlarken iki soruya cevap vermeniz gerekir: "Bu sistem en fazla ne kadar süre çalışmadan kalabilir?" ve "En fazla ne kadarlık veri kaybını göze alabiliriz?"

ABD Ulusal Standartlar ve Teknoloji Enstitüsü (NIST), bilgi sistemleri için hazırladığı [SP 800-34 Rev. 1 acil durum planlama rehberinde](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final) bu soruları şu kavramlarla tanımlar:

| Kavram | Açılımı | Cevapladığı soru |
|---|---|---|
| RTO | Recovery Time Objective (kurtarma süresi hedefi) | Sistem, işe kabul edilemez zarar vermeden en fazla ne kadar süre kullanılamaz kalabilir? |
| RPO | Recovery Point Objective (kurtarma noktası hedefi) | Kesintiden sonra veriler hangi zaman noktasına geri getirilmeli; yani ne kadarlık veri kaybı tolere edilebilir? |
| MTD | Maximum Tolerable Downtime (kabul edilebilir en uzun kesinti) | Bir iş süreci için toplamda kabul edilebilecek en uzun duruş süresi nedir? |

NIST'in [RTO tanımına](https://csrc.nist.gov/glossary/term/recovery%5Ftime%5Fobjective) ve [RPO tanımına](https://csrc.nist.gov/glossary/term/recovery_point_objective) sözlüğünden de ulaşabilirsiniz. Rehbere göre RTO normalde MTD'den kısa olmalıdır; RPO ise duruş süresiyle değil, kabul edilebilir veri kaybıyla ilgilidir.

Pratik bir örnekle düşünelim: Gece yedek alan bir işletmenin sistemi öğleden sonra çökerse, o günün sabahından itibaren girilen veriler kaybolabilir. Bu kayıp kabul edilemiyorsa yedekleme sıklığı artırılmalıdır. RPO, yedekleme sıklığını; RTO ise ne kadar hızlı geri dönüş sağlayan bir çözüme ihtiyacınız olduğunu belirler.

## Felaket kurtarma planı adım adım nasıl hazırlanır?

NIST rehberi acil durum planlamasını yedi adımlık bir süreç olarak tarif eder: politika belirleme, iş etkisi analizi, önleyici kontroller, kurtarma stratejileri, planın yazılması, test ve eğitim, planın güncel tutulması. Aşağıda bu adımları bir KOBİ'nin ölçeğine uyarlayarak anlatıyoruz.

### 1. Sorumluluğu ve kapsamı belirleyin

Planın sahibi kim olacak, hangi sistemleri ve lokasyonları kapsayacak? Yönetimin desteği olmadan hazırlanan planlar çoğu zaman bir klasörde unutulur. Bir sorumlu ve bir yedek sorumlu atayın.

### 2. İş etkisi analizi yapın

Her departmanla kısa bir görüşme yaparak kullandıkları sistemleri listeleyin ve her biri için şu soruları sorun: Bu sistem bir gün çalışmazsa ne olur? Bir hafta çalışmazsa ne olur? Hangi veriler kaybolursa geri üretilemez? Bu analiz, her sistem için RTO ve RPO hedeflerini belirlemenizi ve sistemleri önem sırasına koymanızı sağlar. NIST, rehberin yayın sayfasında iş etkisi analizi için bir şablon da sunar.

### 3. Önleyici önlemleri gözden geçirin

Bazı kesintiler hiç yaşanmadan önlenebilir. Kesintisiz güç kaynağı, sunucu odasının sıcaklık takibi, disklerde yedekli yapı, güncel yamalar ve düzenli izleme bu önlemlerin başında gelir.

### 4. Kurtarma stratejisini seçin

RTO ve RPO hedeflerinize göre her sistem için bir kurtarma yöntemi belirleyin: yedekten geri yükleme, ikinci bir sunucuya geçiş ya da bulut ortamında yeniden kurulum gibi. Yedeklerin nasıl tutulacağı bu stratejinin temelidir; bu konuyu [3-2-1 yedekleme kuralı rehberimizde](/blog/3-2-1-yedekleme-kurali/) ayrıntılı olarak ele aldık.

### 5. Planı yazın

Plan, gece yarısı stres altındaki birinin okuyup uygulayabileceği kadar açık olmalıdır. Uzun teorik metinler yerine kontrol listeleri ve numaralı adımlar kullanın.

### 6. Test edin ve ekibi eğitin

Denenmemiş bir plan, ancak ihtiyaç anında eksikleriyle ortaya çıkar. Masa başı senaryo çalışmalarıyla başlayın, ardından gerçek bir geri yükleme testi yapın ve geçen süreyi RTO hedefinizle karşılaştırın.

### 7. Planı güncel tutun

Yeni bir yazılım, değişen bir tedarikçi ya da ayrılan bir çalışan planı eskitebilir. Planı düzenli aralıklarla ve her büyük değişiklikten sonra gözden geçirin.

## Planda mutlaka bulunması gerekenler

İyi bir felaket kurtarma planı kısa olabilir ama şu bölümleri eksik bırakmamalıdır:

- **Kişi listesi:** Kriz ekibi, yedek kişiler, yöneticiler ve kritik tedarikçilerin (internet sağlayıcısı, yazılım firması, BT hizmet sağlayıcısı) telefon numaraları.
- **Sistem envanteri:** Sunucular, yazılımlar, lisans bilgileri ve hangi sistemin hangisine bağlı olduğu.
- **Öncelik sırası:** Hangi sistem önce ayağa kaldırılacak? Örneğin kullanıcı hesapları ve ağ olmadan diğer sistemler çalışmayabilir.
- **Kurtarma adımları:** Her kritik sistem için numaralı, uygulanabilir talimatlar.
- **İletişim planı:** Çalışanlara, müşterilere ve gerekirse iş ortaklarına ne zaman, kim tarafından ve hangi kanaldan bilgi verileceği.
- **Erişim bilgilerinin yeri:** Parolalar plana yazılmamalı; ancak kriz anında güvenli biçimde nereden ve kim tarafından erişileceği belli olmalı.

Planın bir kopyasını, etkilenebilecek sistemlerin dışında saklayın. Yalnızca dosya sunucusunda duran bir plan, dosya sunucusu çöktüğünde işe yaramaz.

## Sık yapılan hatalar

- **Planı tek kişiye emanet etmek:** Bilgi tek bir kişide kalırsa, o kişiye ulaşılamadığında süreç durur.
- **Yalnızca donanım arızasını düşünmek:** Fidye yazılımı, yanlışlıkla silme, internet kesintisi ve ofise erişilememesi de senaryolara dahil edilmeli.
- **Hedefleri gerçeklikle karşılaştırmamak:** Kâğıt üzerinde birkaç saatlik RTO yazmak kolaydır; test edilmediyse bu yalnızca bir tahmindir.
- **Bulut hizmetlerini unutmak:** E-posta ve iş uygulamaları bulutta olsa bile hesap ele geçirme veya yanlış silme gibi riskler için de bir kurtarma yolu düşünülmeli.
- **Yasal yükümlülükleri atlamak:** Kişisel veri içeren sistemlerde bir veri ihlali yaşanırsa bildirim yükümlülükleri doğabilir. Bu konuda hukuk danışmanınızın görüşünü alarak planınıza ekleyin.

## Sık sorulan sorular

### Küçük bir işletmenin felaket kurtarma planına ihtiyacı var mı?

Evet. Planın uzunluğu işletmenin büyüklüğüyle orantılı olabilir; birkaç sayfalık, net bir belge bile kriz anında büyük fark yaratır.

### RTO ve RPO değerlerini kim belirlemeli?

Bu değerler teknik ekip tarafından tek başına değil, iş birimleri ve yönetimle birlikte belirlenmelidir. Bir sistemin ne kadar süre durabileceğine işi en iyi bilenler karar verir; teknik ekip ise bunun nasıl sağlanacağını planlar.

### Plan ne sıklıkla test edilmeli?

Tek bir doğru sıklık yoktur. Yılda en az bir kez kapsamlı bir test yapmak ve önemli altyapı değişikliklerinden sonra planı yeniden denemek iyi bir başlangıçtır.

### Yedeklerimiz varsa ayrıca plana gerek var mı?

Yedek, planın en önemli parçasıdır ama tek başına yeterli değildir. Hangi yedeğin, hangi sırayla, kim tarafından ve nereye geri yükleneceği yazılı değilse, kriz anında değerli zaman kaybedilir.

## Sonuç

Felaket kurtarma planı, beklenmedik bir olayı işinizi durduran bir krizden yönetilebilir bir aksaklığa dönüştürür. RTO ve RPO hedeflerini belirlemek, sistemleri önem sırasına koymak, adımları yazmak ve düzenli test etmek bu dönüşümün temelidir.

Bytno olarak [BT altyapısı hizmetimiz](/services/infrastructure/) kapsamında ağ, sunucu ve bulut altyapınızı planlıyor, verilerinizin düzenli yedeklenmesini sağlıyor ve beklenmedik durumlarda işin durmaması için süreklilik planı hazırlıyoruz. Mevcut durumunuzu birlikte değerlendirmek isterseniz [bizimle iletişime geçin](/contact/).
