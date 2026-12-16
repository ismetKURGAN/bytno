# Bytno blog — yazım rehberi (otomatik SEO asistanı için)

Bu rehber, zamanlanmış görevin her çalışmada izlediği kurallardır. Her çalışma **1 yazı** üretir (hafta içi her gün).

## Kitle ve amaç
- Okur: Türkiye'deki KOBİ sahipleri, yöneticiler, BT sorumluları. Teknik olmayan karar vericiler de okuyacak.
- Amaç: Google'da Bytno hizmetleriyle ilgili aramalarda görünmek ve okuru ilgili hizmet sayfasına / iletişime yönlendirmek.
- Dil: **Türkçe**. Sade, net, profesyonel; "siz" hitabı. Abartı, boş pazarlama dili ve emoji yok.

## Hizmetler (her yazı birine bağlanır, `service:` alanı)
| slug | Hizmet | Konu örnekleri |
|---|---|---|
| crm | CRM (Bytno CRM) | müşteri takibi, satış hunisi, kanban, WhatsApp entegrasyonu, lead yönetimi, raporlama, AI asistan |
| tunnel-vpn | Tunnel VPN | uzaktan çalışma güvenliği, şirket ağına güvenli erişim, VPN türleri, sıfır güven |
| private-mail | Private Mail | kurumsal e-posta, alan adlı e-posta, SPF/DKIM/DMARC, oltalama, e-posta taşıma |
| erp | ERP | stok, satın alma, finans entegrasyonu, ERP'ye geçiş, süreç dijitalleşmesi |
| web | Web Geliştirme | kurumsal site, hız, SEO temelleri, mobil uyum, web uygulaması, bakım |
| infrastructure | BT Altyapısı | sunucu, yedekleme, ağ, siber güvenlik temelleri, felaket kurtarma, bulut/şirket içi |

**Rotasyon:** Son 5 yazının `service:` alanına bak; en az kullanılan hizmeti seç. Aynı hizmete art arda iki yazı yazma.

## Konu seçimi
1. `content/blog/` içindeki tüm başlıkları ve slug'ları oku. **Aynı ya da çok benzer konuyu tekrar yazma** (aynı ana anahtar kelime = tekrar).
2. Seçilen hizmet için gerçek bir arama niyetine cevap veren bir konu bul: "nasıl", "nedir", "neden", "seçerken", "karşılaştırma", "kontrol listesi", "hatalar".
3. Tek bir ana anahtar kelime belirle (ör. "küçük işletmeler için CRM"); başlıkta, ilk paragrafta ve en az bir H2'de doğal biçimde geçsin. Anahtar kelime doldurma yapma.

## Yapı
- Ön bilgi (front matter) zorunlu:
  ```
  ---
  title: (en fazla ~60 karakter, ana anahtar kelime içerir)
  description: (140–160 karakter, tıklatan ama dürüst özet)
  date: YYYY-MM-DD   (çalışmanın günü, Europe/Istanbul)
  service: crm | tunnel-vpn | private-mail | erp | web | infrastructure
  keywords: ana kelime, 2–4 yan kelime
  ---
  ```
- Dosya adı = slug: `content/blog/<slug>.md`, yalnızca a-z, 0-9, tire; Türkçe karakterleri sadeleştir (ş→s, ı→i …). 3–7 kelime.
- Gövde: **900–1400 kelime**.
  - Giriş: 2–3 kısa paragraf, sorunu ve yazının ne vereceğini söyler. H1 yazma (başlık otomatik).
  - 4–7 adet `##` bölüm; gerekirse `###` alt başlık.
  - En az bir liste; uygun yerde bir tablo (karşılaştırma / kontrol listesi).
  - Sonda `## Sık sorulan sorular` bölümü: 3–4 soru `###` başlık olarak, kısa cevaplar.
  - Kapanış paragrafı: doğal bir dille Bytno'nun ilgili hizmetine bağla.
- İç bağlantılar (her zaman kök yoluyla, `.html` yok): ilgili hizmet sayfasına bir bağlantı (`[CRM hizmetimiz](/services/crm/)`) ve varsa konuyla ilgili **bir** eski yazıya bağlantı (`[başlık](/blog/<slug>/)`). İletişim: `/contact/`.

## Doğruluk (en önemli kural)
- **Uydurma istatistik, oran, araştırma, alıntı, müşteri adı, referans, sertifika, fiyat veya garanti yazma.**
- Bir rakam ya da yasal/teknik bir bilgi kullanacaksan web'de **resmî/birincil kaynaktan** doğrula (ör. KVKK için kvkk.gov.tr, standartlar için ilgili kurum) ve metinde kaynağı bağlantıyla ver. Doğrulayamadığın bilgiyi yazma; genel ifade kullan.
- Bytno hakkında sadece `js/content.js`'teki hizmet metinlerinde yazanları söyle. Bytno CRM özellikleri: 12 entegre modül, canlı kontrol paneli, AI asistan, kanban + liste görünümü, entegre WhatsApp, kaynak bazlı istatistik, uçtan uca aşama takibi.
- Hukuki/mali konularda kesin tavsiye verme; "uzmanınıza danışın" uyarısı ekle.
- Rakip firmaları kötüleme, isim vererek karşılaştırma yapma.

## Yayın adımları
1. Yazıyı `content/blog/<slug>.md` olarak kaydet.
2. `node tools/build-blog.mjs` çalıştır (hata vermemeli).
3. Kontrol: `blog/<slug>/index.html` oluştu mu, `blog/index.html` ve `sitemap.xml` güncellendi mi; kelime sayısı aralıkta mı; front matter alanları tam mı.
4. Commit: `Blog: <başlık>` ve `main`'e push.
