---
title: SPF, DKIM ve DMARC Nedir? Kurumsal E-posta Rehberi
description: SPF, DKIM ve DMARC nedir, nasıl birlikte çalışır? Kurumsal e-postanızın spam'e düşmemesi ve taklit edilmemesi için adım adım kurulum rehberi.
date: 2026-12-17
service: private-mail
keywords: SPF DKIM DMARC, e-posta kimlik doğrulama, DMARC kaydı, kurumsal e-posta güvenliği
---
Gönderdiğiniz teklifler müşterinizin spam klasörüne düşüyorsa ya da biri şirketinizin adını kullanarak sahte fatura e-postaları yolluyorsa, sorunun kaynağı çoğu zaman aynıdır: alan adınızın e-posta kimlik doğrulama kayıtları eksik ya da hatalıdır. Alıcı sunucu, gelen iletinin gerçekten sizden gelip gelmediğini anlayamaz.

Bu boşluğu kapatan üç standart var: SPF, DKIM ve DMARC. Bu yazıda SPF, DKIM ve DMARC'ın ne olduğunu, birbirini nasıl tamamladığını ve bir KOBİ'nin bunları hangi sırayla, hangi hatalara düşmeden kurabileceğini teknik olmayan bir dille anlatıyoruz.

## E-posta kimlik doğrulama neden gerekli?

E-posta protokolü onlarca yıl önce, gönderenin kimliğini doğrulamak düşünülmeden tasarlandı. Bu yüzden teknik olarak herkes "Kimden" alanına sizin adresinizi yazarak ileti gönderebilir. Kimlik doğrulama kayıtları, alan adınızın DNS'ine eklenen ve alıcı sunuculara "bu alan adı adına kimin e-posta gönderebileceğini" söyleyen kurallardır.

Doğru yapılandırılmış kayıtların işletmenize üç faydası olur:

- **Teslim edilebilirlik:** Büyük e-posta sağlayıcıları kimliği doğrulanamayan iletilere daha şüpheyle bakar.
- **Marka koruması:** Dolandırıcıların alan adınızla sahte e-posta göndermesi zorlaşır.
- **Görünürlük:** DMARC raporları sayesinde alan adınız adına kimlerin e-posta gönderdiğini görürsünüz.

Bu artık yalnızca "iyi uygulama" da değil. Google'ın [e-posta gönderen yönergelerine](https://support.google.com/mail/answer/81126?hl=en) göre kişisel Gmail hesaplarına e-posta gönderen herkesin SPF veya DKIM kurması gerekiyor. Günde 5.000'den fazla ileti gönderenler için ise SPF, DKIM ve DMARC'ın üçü de isteniyor; DMARC politikası "none" olarak ayarlanabiliyor.

## SPF nedir?

SPF (Sender Policy Framework), alan adınız adına e-posta göndermeye yetkili sunucuların listesidir. Standardı [RFC 7208](https://www.rfc-editor.org/rfc/rfc7208.html) ile tanımlanmıştır. DNS'e bir TXT kaydı olarak eklenir. Örnek:

`v=spf1 include:_spf.posta-saglayiciniz.com ip4:203.0.113.10 -all`

Bu kayıt, "posta sağlayıcımın sunucuları ve şu IP adresi benim adıma gönderebilir, diğerlerini reddet" anlamına gelir. Sondaki `-all` kesin reddi, `~all` ise "şüpheli say" anlamını taşır.

SPF'te en sık karşılaşılan iki sorun şunlardır:

1. **Birden fazla SPF kaydı:** Bir alan adında yalnızca tek bir SPF kaydı olmalıdır. Yeni bir hizmet eklerken ikinci bir kayıt açmak yerine mevcut kayda ekleme yapılmalıdır.
2. **DNS sorgu sınırı:** RFC 7208'e göre bir SPF değerlendirmesinde DNS sorgusu gerektiren terimlerin (include, a, mx, ptr, exists ve redirect) toplamı 10'u geçemez; geçerse sonuç "permerror" olur. CRM, bülten aracı, muhasebe yazılımı gibi her yeni gönderim servisi için bir `include` eklemek bu sınırı hızla doldurur.

SPF'in bir zayıf noktası da vardır: İleti başka bir sunucu üzerinden yönlendirildiğinde (forward) SPF kontrolü bozulabilir. DKIM bu yüzden önemlidir.

## DKIM nedir?

DKIM (DomainKeys Identified Mail), giden her iletiye kriptografik bir imza ekler. Standardı [RFC 6376](https://www.rfc-editor.org/info/rfc6376/) ile tanımlanmıştır. Gönderen sunucu iletiyi gizli bir anahtarla imzalar; alıcı sunucu da DNS'te yayımlanan açık anahtarla bu imzayı doğrular.

Açık anahtar, bir "seçici" (selector) adıyla DNS'e eklenir:

`secici1._domainkey.sirketiniz.com TXT "v=DKIM1; k=rsa; p=MIIBIjANBg..."`

DKIM'in iki önemli faydası vardır: İletinin yolda değiştirilmediğini kanıtlar ve yönlendirme sonrasında da genellikle geçerliliğini korur. Google'ın yönergelerine göre kişisel Gmail hesaplarına gönderim için DKIM anahtarı en az 1024 bit olmalıdır.

Pratik öneriler:

- E-posta gönderen **her** servis için (posta sunucunuz, CRM'iniz, bülten aracınız) ayrı DKIM imzası etkinleştirin.
- Anahtarları belirli aralıklarla yenileyin; seçici kullanmak bunu kesintisiz yapmanızı sağlar.

## DMARC nedir ve neden en önemli halkadır?

DMARC, SPF ve DKIM sonuçlarını "Kimden" adresindeki alan adıyla ilişkilendirir ve doğrulama başarısız olursa ne yapılacağını alıcı sunucuya söyler. Mayıs 2026'da yayımlanan [RFC 9989](https://www.rfc-editor.org/info/rfc9989/) ile standart hale gelmiştir (eski tanım RFC 7489'du).

DMARC'ın kritik kavramı **hizalamadır (alignment)**: Bir iletinin DMARC'tan geçmesi için SPF veya DKIM'den en az biri geçmeli ve doğrulanan alan adı, okurun gördüğü "Kimden" alan adıyla uyumlu olmalıdır. Böylece dolandırıcının kendi alan adıyla SPF'ten geçip "Kimden" alanına sizin adınızı yazması işe yaramaz.

Örnek bir DMARC kaydı:

`_dmarc.sirketiniz.com TXT "v=DMARC1; p=none; rua=mailto:dmarc@sirketiniz.com"`

`p` etiketi politikayı belirler, `rua` ise toplu raporların gönderileceği adrestir.

| Politika | Anlamı | Ne zaman kullanılır? |
|---|---|---|
| `p=none` | Sadece izle, iletilere dokunma | Başlangıç; raporları toplama dönemi |
| `p=quarantine` | Doğrulanamayanları şüpheli say (genellikle spam klasörü) | Meşru tüm kaynaklar doğrulandıktan sonra |
| `p=reject` | Doğrulanamayanları reddet | Hedef durum; en güçlü koruma |

## Adım adım kurulum sırası

Üç kaydı aynı gün sıkı politikayla açmak, kendi meşru e-postalarınızı engellemenize yol açabilir. Güvenli bir geçiş için şu sırayı öneriyoruz:

1. **Envanter çıkarın:** Alan adınız adına e-posta gönderen her şeyi listeleyin: posta sunucusu, CRM, web sitesi formları, fatura sistemi, bülten aracı.
2. **SPF'i düzenleyin:** Tüm meşru kaynakları tek bir kayıtta toplayın ve DNS sorgu sınırını kontrol edin.
3. **DKIM'i etkinleştirin:** Her gönderim servisi için imzayı açın ve DNS'e açık anahtarları ekleyin.
4. **DMARC'ı `p=none` ile başlatın:** Raporların geleceği bir adres tanımlayın.
5. **Raporları inceleyin:** Birkaç hafta boyunca hangi kaynakların doğrulamadan geçemediğine bakın ve eksikleri giderin.
6. **Politikayı kademeli sıkılaştırın:** Önce `quarantine`, ardından `reject` seviyesine geçin.

DMARC raporları XML formatında gelir ve elle okumak zordur. Bu yüzden raporları özetleyen bir araç kullanmak ya da bu takibi altyapı sağlayıcınıza bırakmak işinizi kolaylaştırır.

## Sık yapılan hatalar

- **DMARC'ı yıllarca `p=none` bırakmak:** İzleme modu raporlama sağlar ama sahte e-postaları durdurmaz.
- **Kullanılmayan alan adlarını unutmak:** E-posta göndermediğiniz alan adlarınız da taklit edilebilir. Bunlar için tüm gönderimi reddeden bir SPF (`v=spf1 -all`) ve `p=reject` DMARC kaydı eklemek yaygın bir uygulamadır.
- **Yeni servisi kayda eklememek:** Yeni bir pazarlama aracı veya CRM devreye alındığında SPF ve DKIM güncellenmezse o servisten giden e-postalar doğrulamadan geçemez.
- **Tek bir kayda güvenmek:** Yalnızca SPF ya da yalnızca DKIM, DMARC hizalaması olmadan taklide karşı tam koruma sağlamaz.

## Sık sorulan sorular

### SPF, DKIM ve DMARC kurmak e-postalarımın kesinlikle gelen kutusuna düşmesini sağlar mı?

Hayır. Bu kayıtlar teslim edilebilirliğin temelidir ama tek belirleyici değildir. İçerik, gönderim hacmi, şikâyet oranı ve alan adınızın geçmişi de etkilidir.

### Bu kayıtları kim ekler?

Kayıtlar alan adınızın DNS yönetim panelinden eklenir. Değerlerin bir kısmını (DKIM anahtarı, SPF include adresi) e-posta sağlayıcınız verir. DNS'e erişimi olan BT sorumlunuz ya da altyapı sağlayıcınız bu işlemi yapabilir.

### DMARC'ı doğrudan `p=reject` ile açabilir miyim?

Teknik olarak mümkün, ancak önerilmez. Tüm meşru gönderim kaynaklarınızı doğrulamadan reddetme politikasına geçerseniz kendi faturalarınız ya da form bildirimleriniz alıcıya ulaşmayabilir.

### Küçük bir işletme için de gerekli mi?

Evet. Dolandırıcılar küçük işletmelerin alan adlarını da taklit edebilir ve Gmail gibi sağlayıcıların temel kimlik doğrulama beklentisi gönderim hacminden bağımsız olarak herkes için geçerlidir.

SPF, DKIM ve DMARC'ı doğru kurmak birkaç DNS kaydından ibaret görünse de envanter çıkarmak, raporları izlemek ve politikayı güvenle sıkılaştırmak düzenli takip ister. [Private Mail hizmetimiz](/services/private-mail/) kapsamında alan adınıza özel posta altyapısını kuruyor; spam ve kimlik avı filtrelemesiyle birlikte SPF, DKIM ve DMARC yapılandırmasını da yapıyoruz. Mevcut durumunuzu birlikte değerlendirmek isterseniz [bizimle iletişime geçin](/contact/).
