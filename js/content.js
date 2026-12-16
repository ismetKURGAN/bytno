export const SERVICES = [
  {
    slug: 'crm',
    color: '#b88a2e',
    tr: {
      // Rich detail view (screenshots from the Bytno CRM deck). Without `slides` a service shows its four points.
      slides: [
        { type: 'intro', img: 'crm/login.jpg', alt: 'Bytno CRM giriş ekranı' },
        { type: 'stats', kicker: 'Öne çıkanlar', h: 'Tek sistemde uçtan uca kontrol', items: [
          { k: '12', l: 'Entegre modül', p: 'Tüm süreç tek ekranda.' },
          { k: '↑', l: 'Yüksek dönüşüm', p: 'Yerleşik takip ile hiçbir müşteri kaçmaz.' },
          { k: 'WA', l: 'Entegre WhatsApp', p: 'Ücretsiz WhatsApp entegrasyonuyla kârlı dönüşüm.' },
          { k: 'AI', l: 'Asistan', p: 'CRM ile ilgili her şeyi tek bir sohbetten öğrenin.' }
        ] },
        { type: 'shot', img: 'crm/dashboard.jpg', alt: 'Canlı kontrol paneli', kicker: 'Canlı kontrol paneli', h: 'Her şey bir bakışta', bullets: [
          'Canlı veri: anlık müşteri ve satış akışı', 'Huni özeti: en yoğun 8 aşamanın dağılımı', '12 aylık trend: teklif dönüşüm grafiği', 'Son kayıtlar: kaynak bazlı liste'
        ] },
        { type: 'shot', img: 'crm/assistant.jpg', alt: 'Bytno AI asistan', kicker: 'AI asistan', h: 'Verilerinizle sohbet edin', bullets: [
          'Doğal dilde sorun: “Bu ay kaç yeni müşteri geldi?”', 'Danışman bazlı performans analizi', 'Dönüşüm içgörüleri ve öneriler'
        ] },
        { type: 'shot', img: 'crm/kanban.jpg', alt: 'Kanban süreç ekranı', kicker: 'Kanban', h: 'Süreci sürükle, bırak, takip et', bullets: [
          'Çift görünüm: kanban ve liste', 'Zengin kartlar: kaynak, talep ve danışman bilgisi', 'Akıllı filtreler: eksik bilgili ve kampanya bazlı kayıtlar', 'Sıfır kayıp: atanmamış müşterileri anında görün'
        ] },
        { type: 'steps', kicker: 'Uçtan uca yolculuk', h: 'İlk formdan satışa kadar', steps: [
          { h: 'Yeni form', p: 'Reklamlardan gelen talepler otomatik karşılanır.' },
          { h: 'Ön bilgi', p: 'Her aşamanın kendi istatistiği tutulur.' },
          { h: 'Fotoğraf / belge', p: 'Satışa yakın aşamalar ayrıca değerlendirilir.' },
          { h: 'Teklif', p: 'Teklif kurgusu tamamen size göre ayarlanır.' },
          { h: 'Rezervasyon', p: 'Randevu sistemine otomatik işlenir.' },
          { h: 'Satış', p: 'Randevu ve seyahat için otomatik hatırlatıcılar.' }
        ] },
        { type: 'shot', img: 'crm/sources.jpg', alt: 'Kaynak bazlı istatistik tablosu', kicker: 'Kaynak bazlı istatistik', h: 'Hangi kanal ne getiriyor?', p: 'Kampanyalardan otomatik veri çeken, çok kırılımlı istatistiklerle insan hatasını azaltıyoruz.' },
        { type: 'shot', img: 'crm/settings.jpg', img2: 'crm/form.jpg', alt: 'Ayarlar ve form ekranları', kicker: 'Modern kullanım', h: 'Sade görünüm, derin ayarlar', p: 'Akıcı bir arayüz ve ihtiyacınıza göre şekillenen detaylı ayarlar.' }
      ],
      name: 'CRM',
      tag: 'Müşteri ilişkileri',
      short: 'Müşteri ilişkilerini tek yerde toplayan, işinize göre şekillenen sistem.',
      lead: 'Bytno CRM: yeni nesil operasyon ve satış yönetimi. Müşterilerinizi, görüşmelerinizi ve satışlarınızı uçtan uca tek ekrandan yönetin.',
      points: [
        { h: 'Müşteri ve fırsat takibi', p: 'Her görüşme ve her fırsat, ekibin ortak hafızasında durur.' },
        { h: 'Satış akışları', p: 'Satış sürecinizin aşamalarını kendi çalışma biçiminize göre tasarlarız.' },
        { h: 'Anlaşılır raporlar', p: 'Neyin işlediğini ve neyin takıldığını net biçimde görün.' },
        { h: 'İşinize özel', p: 'Hazır kalıplara sığmak yerine sistem sizin sürecinize uyar.' }
      ]
    },
    en: {
      slides: [
        { type: 'intro', img: 'crm/login.jpg', alt: 'Bytno CRM sign-in screen' },
        { type: 'stats', kicker: 'Highlights', h: 'End-to-end control in one system', items: [
          { k: '12', l: 'Integrated modules', p: 'Your whole process on one screen.' },
          { k: '↑', l: 'Higher conversion', p: 'Built-in follow-up means no customer slips away.' },
          { k: 'WA', l: 'WhatsApp built in', p: 'Free WhatsApp integration for profitable conversions.' },
          { k: 'AI', l: 'Assistant', p: 'Ask anything about your CRM in one chat.' }
        ] },
        { type: 'shot', img: 'crm/dashboard.jpg', alt: 'Live dashboard', kicker: 'Live dashboard', h: 'Everything at a glance', bullets: [
          'Live data: customers and sales as they happen', 'Funnel summary: the 8 busiest stages', '12-month trend: quote conversion chart', 'Latest records: listed by source'
        ] },
        { type: 'shot', img: 'crm/assistant.jpg', alt: 'Bytno AI assistant', kicker: 'AI assistant', h: 'Talk to your data', bullets: [
          'Ask in plain language: “How many new customers this month?”', 'Performance analysis per consultant', 'Conversion insights and suggestions'
        ] },
        { type: 'shot', img: 'crm/kanban.jpg', alt: 'Kanban pipeline', kicker: 'Kanban', h: 'Drag, drop, follow through', bullets: [
          'Two views: kanban and list', 'Rich cards: source, request and consultant', 'Smart filters: incomplete records, campaign lists', 'Zero loss: spot unassigned customers instantly'
        ] },
        { type: 'steps', kicker: 'End-to-end journey', h: 'From first form to sale', steps: [
          { h: 'New form', p: 'Leads from your ads are picked up automatically.' },
          { h: 'Pre-qualification', p: 'Every stage keeps its own statistics.' },
          { h: 'Photos / documents', p: 'Stages close to a sale are tracked separately.' },
          { h: 'Quote', p: 'The quoting flow is configured around you.' },
          { h: 'Booking', p: 'Feeds straight into the appointment system.' },
          { h: 'Sale', p: 'Automatic reminders for appointments and travel.' }
        ] },
        { type: 'shot', img: 'crm/sources.jpg', alt: 'Statistics by source', kicker: 'Statistics by source', h: 'Which channel brings what?', p: 'Multi-level statistics pulled automatically from your campaigns, so fewer human errors.' },
        { type: 'shot', img: 'crm/settings.jpg', img2: 'crm/form.jpg', alt: 'Settings and form screens', kicker: 'Modern to use', h: 'Simple on top, deep underneath', p: 'A fluid interface with detailed settings that shape around your needs.' }
      ],
      name: 'CRM',
      tag: 'Customer relationships',
      short: 'A system that gathers customer relationships in one place, shaped around your business.',
      lead: 'Bytno CRM: next-generation operations and sales management. Run customers, conversations and sales end to end from one screen.',
      points: [
        { h: 'Customers and opportunities', p: 'Every conversation and every opportunity lives in the team’s shared memory.' },
        { h: 'Sales flows', p: 'We design the stages of your sales process around how you actually work.' },
        { h: 'Clear reports', p: 'See plainly what is working and what is getting stuck.' },
        { h: 'Made for your business', p: 'The system adapts to your process instead of forcing you into a template.' }
      ]
    }
  },
  {
    slug: 'tunnel-vpn',
    color: '#2d4a36',
    tr: {
      name: 'Tunnel VPN',
      tag: 'Şifreli özel hat',
      short: 'Ekibiniz nerede olursa olsun şirket ağınıza şifreli, özel bir hat.',
      lead: 'Dağınık ekipleri ve ofisleri tek bir güvenli ağda buluşturan Tunnel VPN çözümleri kuruyor ve işletiyoruz.',
      points: [
        { h: 'Uçtan uca şifreleme', p: 'Trafik, cihazınızdan şirket ağına kadar şifreli bir tünelden geçer.' },
        { h: 'Kontrollü erişim', p: 'Kimin hangi sisteme ulaşacağını rol ve cihaz bazında siz belirlersiniz.' },
        { h: 'Uzaktan çalışmaya hazır', p: 'Ofiste, evde ya da yolda aynı güvenli bağlantıyı kullanın.' },
        { h: 'Kurulumdan işletmeye', p: 'Planlama, kurulum, izleme ve destek tek elden yürütülür.' }
      ]
    },
    en: {
      name: 'Tunnel VPN',
      tag: 'Encrypted private line',
      short: 'An encrypted, private line to your company network, wherever your team is.',
      lead: 'We build and run Tunnel VPN solutions that bring scattered teams and offices into one secure network.',
      points: [
        { h: 'End-to-end encryption', p: 'Traffic travels through an encrypted tunnel from the device to your network.' },
        { h: 'Controlled access', p: 'You decide who reaches which system, by role and by device.' },
        { h: 'Ready for remote work', p: 'Use the same secure connection in the office, at home or on the road.' },
        { h: 'From setup to operation', p: 'Planning, installation, monitoring and support handled in one place.' }
      ]
    }
  },
  {
    slug: 'private-mail',
    color: '#7a2430',
    tr: {
      name: 'Private Mail',
      tag: 'Size ait posta altyapısı',
      short: 'Alan adınıza özel, verisini sizin kontrol ettiğiniz kurumsal posta.',
      lead: 'Kurumsal yazışmalarınız için alan adınıza özel, güvenli ve yönetilebilir bir posta altyapısı kuruyoruz.',
      points: [
        { h: 'Kendi alan adınız', p: 'ad@sirketiniz.com adresleriyle kurumsal ve tutarlı bir görünüm.' },
        { h: 'Verinizin kontrolü', p: 'Saklama ve yedekleme kuralları ihtiyaçlarınıza göre belirlenir.' },
        { h: 'Güvenlik katmanları', p: 'Spam ve kimlik avı filtreleme, SPF, DKIM ve DMARC yapılandırması.' },
        { h: 'Taşıma desteği', p: 'Mevcut posta kutularınız kesintiyi en aza indirerek taşınır.' }
      ]
    },
    en: {
      name: 'Private Mail',
      tag: 'Mail infrastructure you own',
      short: 'Business email on your own domain, with data you control.',
      lead: 'We set up a secure, manageable mail infrastructure on your own domain for your business correspondence.',
      points: [
        { h: 'Your own domain', p: 'A consistent, professional look with addresses like name@yourcompany.com.' },
        { h: 'Control of your data', p: 'Retention and backup rules are set around your needs.' },
        { h: 'Security layers', p: 'Spam and phishing filtering, plus SPF, DKIM and DMARC configuration.' },
        { h: 'Migration support', p: 'Existing mailboxes are moved with as little disruption as possible.' }
      ]
    }
  },
  {
    slug: 'erp',
    color: '#35495c',
    tr: {
      name: 'ERP',
      tag: 'Kurumsal kaynak planlama',
      short: 'Stok, finans ve operasyonu birbirine bağlayan platform.',
      lead: 'Şirketin dağınık süreçlerini tek bir platformda birleştiren ERP sistemleri tasarlıyor ve devreye alıyoruz.',
      points: [
        { h: 'Tek doğruluk kaynağı', p: 'Departmanlar aynı veriyle çalışır, tekrar eden girişler ortadan kalkar.' },
        { h: 'Stok ve sipariş', p: 'Stok hareketlerinden siparişlere kadar akış tek ekranda izlenir.' },
        { h: 'Finans ve raporlama', p: 'Mali tablolar ve operasyon raporları güncel veriden üretilir.' },
        { h: 'Aşamalı geçiş', p: 'Mevcut işleyişinizi bozmadan modül modül devreye alınır.' }
      ]
    },
    en: {
      name: 'ERP',
      tag: 'Enterprise resource planning',
      short: 'A platform that connects inventory, finance and operations.',
      lead: 'We design and launch ERP systems that bring a company’s scattered processes into one platform.',
      points: [
        { h: 'One source of truth', p: 'Departments work from the same data and duplicate entry disappears.' },
        { h: 'Inventory and orders', p: 'Follow the flow from stock movements to orders on a single screen.' },
        { h: 'Finance and reporting', p: 'Financial statements and operational reports are built from live data.' },
        { h: 'Phased rollout', p: 'Modules go live one by one without disrupting how you work today.' }
      ]
    }
  },
  {
    slug: 'web',
    color: '#a64b25',
    tr: {
      name: 'Web Geliştirme',
      tag: 'Web siteleri ve uygulamalar',
      short: 'Hızlı, her ekrana uyumlu web siteleri ve web uygulamaları.',
      lead: 'Markanızı doğru anlatan, hızlı açılan ve kolay yönetilen web siteleri ile web uygulamaları geliştiriyoruz.',
      points: [
        { h: 'Tasarım ve geliştirme', p: 'Fikirden yayına kadar tasarım ve kodlama aynı ekipte ilerler.' },
        { h: 'Her ekranda tutarlı', p: 'Telefon, tablet ve masaüstünde sorunsuz çalışan duyarlı arayüzler.' },
        { h: 'Yönetilebilir içerik', p: 'İçeriği kendiniz güncelleyebilmeniz için uygun yönetim araçları.' },
        { h: 'Yayında da yanınızda', p: 'Yayına aldıktan sonra bakım ve geliştirme desteği sürer.' }
      ]
    },
    en: {
      name: 'Web Development',
      tag: 'Websites and applications',
      short: 'Fast websites and web applications that work on every screen.',
      lead: 'We build websites and web applications that tell your brand’s story well, load quickly and are easy to manage.',
      points: [
        { h: 'Design and development', p: 'From idea to launch, design and code move forward in one team.' },
        { h: 'Consistent on every screen', p: 'Responsive interfaces that work smoothly on phone, tablet and desktop.' },
        { h: 'Manageable content', p: 'Suitable admin tools so you can keep your content up to date yourself.' },
        { h: 'Beside you after launch', p: 'Maintenance and further development continue once you are live.' }
      ]
    }
  },
  {
    slug: 'infrastructure',
    color: '#4b4a2f',
    tr: {
      name: 'BT Altyapısı',
      tag: 'Ağ, sunucu ve bulut',
      short: 'Ağ, sunucu ve bulut altyapınızı sağlam bir zemine oturtuyoruz.',
      lead: 'Günlük işlerinizin dayandığı ağ, sunucu ve bulut altyapısını planlıyor, kuruyor ve ayakta tutuyoruz.',
      points: [
        { h: 'Ağ ve sunucu', p: 'Ofis ağından sunucu odasına kadar sağlam ve düzenli bir yapı.' },
        { h: 'Bulut ve yedekleme', p: 'Verileriniz düzenli yedeklenir, ihtiyaç anında geri alınabilir.' },
        { h: 'İzleme ve bakım', p: 'Sorunlar büyümeden fark edilir ve müdahale edilir.' },
        { h: 'Süreklilik planı', p: 'Beklenmedik durumlarda işin durmaması için önceden hazırlık yapılır.' }
      ]
    },
    en: {
      name: 'IT Infrastructure',
      tag: 'Network, servers and cloud',
      short: 'We put your network, server and cloud infrastructure on solid ground.',
      lead: 'We plan, build and maintain the network, server and cloud infrastructure your daily work depends on.',
      points: [
        { h: 'Network and servers', p: 'A sturdy, orderly setup from the office network to the server room.' },
        { h: 'Cloud and backup', p: 'Your data is backed up regularly and can be restored when needed.' },
        { h: 'Monitoring and care', p: 'Problems are spotted and handled before they grow.' },
        { h: 'Continuity planning', p: 'We prepare ahead so work keeps going when the unexpected happens.' }
      ]
    }
  }
];

export const UI = {
  tr: {
    htmlLang: 'tr',
    skip: 'İçeriğe geç',
    navLines: 'Hizmetler',
    navContact: 'İletişim',
    langLabel: 'Dil',
    homeTitle: 'Bytno — Güvenli teknoloji çözümleri',
    homeDesc: 'Bytno; Tunnel VPN, Private Mail, CRM, ERP, web geliştirme ve BT altyapısı ile işletmeler için güvenli teknoloji çözümleri sunar.',
    kicker: 'Bytno · Bilgi teknolojileri',
    heroA: 'Güvenli',
    heroB: 'teknoloji çözümleri',
    scrollCue: 'Hatta çıkmak için kaydırın',
    ch2Kicker: 'Kalkış',
    ch2Title: 'Hat açıldı.',
    ch2Text: 'İşletmenizi bir noktadan diğerine güvenle taşıyan teknoloji hattı.',
    ch3Kicker: 'Sefer listesi',
    ch3Title: 'Her vagon bir çözüm taşıyor.',
    ch3Text: 'İlgilendiğiniz vagona tıklayın, hattan ayrılıp detaylarına gidelim.',
    wagonCta: 'Detayları gör',
    timetable: 'Hizmet vagonları',
    endKicker: 'Son istasyon',
    endTitle: 'Hattınıza yeni bir vagon ekleyelim.',
    endText: 'İhtiyacınızı anlatın, birlikte doğru hizmeti seçip hatta alalım.',
    endCta: 'İletişime geçin',
    emailLabel: 'E-posta',
    footer: '© 2026 Bytno. Tüm hakları saklıdır.',
    fallbackTitle: 'Hizmetlerimiz',
    loading: 'Hat hazırlanıyor',
    back: 'Ana hatta dön',
    detailKicker: 'Hizmet hattı',
    detailScroll: 'İlerlemek için kaydırın',
    detailEndTitle: 'Bu hatta ilerlemek ister misiniz?',
    detailEndText: 'İhtiyacınızı birkaç cümleyle anlatın, size en doğru çözümle dönelim.',
    otherLines: 'Diğer hizmetler',
    contactTitle: 'Bytno — İletişim',
    contactDesc: 'Bytno ile iletişime geçin.',
    contactKicker: 'Son istasyon',
    contactH1: 'Birlikte doğru hatta ilerleyelim.',
    contactLead: 'İhtiyacınızı anlatın; en kısa sürede size dönelim.',
    contactNote: 'Genellikle 1–2 iş günü içinde yanıt veririz.',
    contactForm: 'Bytno iletişim formu',
    contactDirect: 'Doğrudan yazın',
    formName: 'Adınız *',
    formPhone: 'Telefon *',
    formEmail: 'E-posta',
    formService: 'İlgilendiğiniz hizmet',
    formServiceAny: 'Genel / emin değilim',
    formMessage: 'Mesajınız',
    formSend: 'Gönder',
    formSending: 'Gönderiliyor…',
    formSuccess: 'Talebiniz alındı. En kısa sürede döneceğiz.',
    formError: 'Gönderilemedi. Lütfen tekrar deneyin veya bize yazın.',
    formRequired: 'Lütfen adınızı ve telefonunuzu yazın.',
    redirecting: 'Yönlendiriliyorsunuz…'
  },
  en: {
    htmlLang: 'en',
    skip: 'Skip to content',
    navLines: 'Services',
    navContact: 'Contact',
    langLabel: 'Language',
    homeTitle: 'Bytno — Secure technology solutions',
    homeDesc: 'Bytno delivers secure technology solutions for businesses: Tunnel VPN, Private Mail, CRM, ERP, web development and IT infrastructure.',
    kicker: 'Bytno · Information technology',
    heroA: 'Secure',
    heroB: 'technology solutions',
    scrollCue: 'Scroll to board the line',
    ch2Kicker: 'Departure',
    ch2Title: 'The line is open.',
    ch2Text: 'A technology line that carries your business safely from one point to the next.',
    ch3Kicker: 'Timetable',
    ch3Title: 'Every wagon carries a solution.',
    ch3Text: 'Click the wagon you are interested in and we will branch off to its details.',
    wagonCta: 'See details',
    timetable: 'Service wagons',
    endKicker: 'Final station',
    endTitle: 'Let’s add a new wagon to your line.',
    endText: 'Tell us what you need and we will pick the right service together.',
    endCta: 'Get in touch',
    emailLabel: 'Email',
    footer: '© 2026 Bytno. All rights reserved.',
    fallbackTitle: 'Our services',
    loading: 'Preparing the line',
    back: 'Back to the main line',
    detailKicker: 'Service line',
    detailScroll: 'Scroll to move on',
    detailEndTitle: 'Ready to travel this line?',
    detailEndText: 'Describe what you need in a few sentences and we will come back with the right solution.',
    otherLines: 'Other services',
    contactTitle: 'Bytno — Contact',
    contactDesc: 'Get in touch with Bytno.',
    contactKicker: 'Final station',
    contactH1: 'Let’s travel the right line together.',
    contactLead: 'Tell us what you need and we will get back to you shortly.',
    contactNote: 'We usually reply within 1–2 business days.',
    contactForm: 'Bytno contact form',
    contactDirect: 'Write directly',
    formName: 'Your name *',
    formPhone: 'Phone *',
    formEmail: 'Email',
    formService: 'Service you are interested in',
    formServiceAny: 'General / not sure yet',
    formMessage: 'Your message',
    formSend: 'Send',
    formSending: 'Sending…',
    formSuccess: 'Request received. We will get back to you shortly.',
    formError: 'Could not send. Please try again or email us.',
    formRequired: 'Please fill in your name and phone.',
    redirecting: 'Redirecting…'
  }
};
