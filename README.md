<div align="center">
  <img src="public/favicon.svg" width="76" height="76" alt="Mizan logosu" />

  # Mizan

  **Paranın net görünümü.**

  Gelir, gider, bütçe ve birikim takibi — hesap açmadan, sunucuya veri göndermeden.

  [![Sürüm](https://img.shields.io/badge/s%C3%BCr%C3%BCm-V1-34D399?style=flat-square)](#s%C3%BCr%C3%BCmler-ve-yol-haritas%C4%B1)
  [![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0B0F16)](https://react.dev)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
  [![Local first](https://img.shields.io/badge/yerel--first-100%25-34D399?style=flat-square)](#gizlilik-ve-veri-saklama)
  [![Testler](https://img.shields.io/badge/testler-105%2F105-34D399?style=flat-square)](#test-ve-kalite)
  [![Dil](https://img.shields.io/badge/dil-T%C3%BCrk%C3%A7e-22D3EE?style=flat-square)](#teknoloji-y%C4%B1%C4%9F%C4%B1n%C4%B1)
</div>

<div align="center">

> **Depo:** `<repo-url>`  ·  **V2:** `<v2-repo-url>`

</div>

---

**Mizan**, Arapçada “terazi” ve “denge” anlamına gelir. Proje de aynı hedefi taşır: dağınık harcamaları, bütçe limitlerini ve aylık trendleri tek bir dengeli görünümde toplamak.

Hesap yok, sunucu yok, takip yok. Tüm kayıtlar yalnızca tarayıcının `localStorage` alanında tutulur ve uygulama tamamen istemci tarafında çalışır.

<p align="center">
  <img src="docs/screenshots/cover.jpg" alt="Mizan masaüstü panel görünümü" />
</p>

## Hızlı Başlangıç

**Gereksinimler:** Node.js 18+ (Node 24 ile test edildi) ve npm 9+

```bash
git clone <repo-url>
cd expense-tracker
npm ci
npm start
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde açılır. İlk açılışta üç aylık demo verisi oluşturulur; kendi kayıtlarını eklemeye hemen başlayabilirsin.

| Komut | Ne yapar |
| --- | --- |
| `npm start` | Geliştirme sunucusunu açar |
| `npm test` | Testleri izleme modunda başlatır |
| `npm test -- --watchAll=false` | Testleri tek seferlik çalıştırır |
| `npm run build` | Optimize üretim çıktısını `build/` altına üretir |

## İçindekiler

- **Ürün**
  - [Öne çıkanlar](#öne-çıkanlar)
  - [Ekranlar](#ekranlar)
  - [Özellikler](#özellikler)
  - [Tasarım ve deneyim](#tasarım-ve-deneyim)
- **Teknik**
  - [Teknoloji yığını](#teknoloji-yığını)
  - [Mimari](#mimari)
  - [Veri modeli](#veri-modeli)
  - [Analitik katman](#analitik-katman)
  - [Test ve kalite](#test-ve-kalite)
  - [Yayınlama](#yayınlama)
- **Proje**
  - [Gizlilik ve veri saklama](#gizlilik-ve-veri-saklama)
  - [Sürümler ve yol haritası](#sürümler-ve-yol-haritası)
  - [Lisans](#lisans)
  - [Geliştirme notu](#geliştirme-notu)

## Öne Çıkanlar

- **Tek panelde tam resim** — bakiye, gelir, gider, tasarruf oranı, nakit akışı, kategori dağılımı ve bütçe durumu.
- **Kuruş hassasiyeti** — tutarlar tam sayı kuruş olarak saklanır, yuvarlama hatası oluşmaz.
- **Türkçe ve TRY öncelikli** — arayüz `tr-TR`, varsayılan para birimi `TRY`.
- **Ay bazlı düşünme** — panel, işlemler, bütçeler ve analiz aynı ay seçicisini kullanır.
- **Anlamlı analiz** — ay karşılaştırması, tasarruf trendi, kategori sıralaması, haftanın günleri ve otomatik içgörüler.
- **Yerel-first gizlilik** — backend, hesap, analytics veya bulut yok; veri tarayıcıdan çıkmaz.
- **Veri taşınabilirliği** — JSON yedeği, CSV dışa aktarma ve içe aktarma, örnek veriye dönüş, iki aşamalı sıfırlama.
- **Test edilmiş çekirdek** — 12 test paketinde 105 test; analitik, depolama, form, yedekleme ve uygulama akışları doğrulanıyor.

## Ekranlar

| Panel | İşlemler |
|:---:|:---:|
| <a href="docs/screenshots/dashboard.jpg"><img src="docs/screenshots/dashboard.jpg" alt="Mizan panel ekranı" width="440" /></a> | <a href="docs/screenshots/transactions.jpg"><img src="docs/screenshots/transactions.jpg" alt="Mizan işlemler ekranı" width="440" /></a> |
| **Bütçeler** | **Analiz** |
| <a href="docs/screenshots/budgets.jpg"><img src="docs/screenshots/budgets.jpg" alt="Mizan bütçeler ekranı" width="440" /></a> | <a href="docs/screenshots/insights.jpg"><img src="docs/screenshots/insights.jpg" alt="Mizan analiz ekranı" width="440" /></a> |

<p align="center">
  <img src="docs/screenshots/mobile-dashboard.jpg" width="280" alt="Mizan mobil panel görünümü" /><br />
  <sub>Mobil görünüm · aynı tasarım dili, tek elle kullanım</sub>
</p>

> Ekran görüntüleri demo verisiyle alınmıştır; gerçek kullanıcı verisi içermez.

## Özellikler

### Panel

- Seçili ayın net bakiyesi, geçen ayla farkı, işlem sayısı ve 6 aylık seyri.
- **KPI kartları:** gelir, gider, tasarruf oranı ve günlük ortalama; mini sparkline ve değişim rozetleriyle.
- **Nakit akışı grafiği:** son 6 ayın gelir/gider alanları, cam tooltip ve tutar bazlı eksen.
- **Kategori dağılımı:** interaktif donut, kategori ikonları, tutar ve pay listesi.
- **Son işlemler** ve **bütçe özeti** ile hızlı çıkış noktaları.

### İşlemler

- Gelir/gider ekleme, düzenleme ve silme.
- Alan bazlı doğrulama: tutar, tür, kategori, tarih ve not.
- Görsel kategori seçici; gelir ve gider kategorileri ayrı sunulur.
- Güne göre gruplanmış liste, saat bilgisi ve işaretli tutarlar.
- Arama, tür, kategori, ay ve sıralama filtreleri; kademeli listeleme.
- Silmede onay ve geri alma; boş ay ve eşleşmeyen arama durumları.
- Filtrelenmiş sonucu **CSV** olarak dışa aktarma.

### Bütçeler

- Kategori bazlı aylık limitler ve genel bütçe sağlığı için ilerleme halkası.
- Toplam limit, harcanan ve kalan tutarlar; “aşıldı / sınıra yakın / kontrol altında” eşikleri.
- Yeni bütçe eklerken son 3 ayın ortalamasından önerilen limit.
- Modal içinde düzenleme, silmede onay ve geri alma; seçili aya göre otomatik yeniden hesaplama.

### Analiz

- **Ay karşılaştırması:** bu ay vs geçen ay, yüzde fark ve yorum cümlesi.
- **6 aylık tasarruf trendi:** gelir − gider dengesi, pozitif ve negatif bölgeler ayrı.
- **Kategori sıralaması:** en çok harcanan kategoriler, tutar ve toplam gider içindeki pay.
- **Haftanın günleri:** Pazartesi–Pazar dağılımı, en yoğun gün ve işlem sayısı.
- **Otomatik içgörüler:** en büyük harcama, en pahalı gün, en çok artan kategori, günlük ortalama.

### Ayarlar ve veri

- **Profil:** görünen ad ve para birimi (`TRY`, `USD`, `EUR`) düzenlenebilir.
- **Kategori yönetimi:** gelir/gider sekmeleri, kullanım sayıları, ikon ve renk seçimi.
- **Korunan kategoriler:** “Diğer” ve “Diğer Gelir” silinemez; kullanımdaki kategori silinirse işlemleri ilgili “Diğer” kategorisine taşınır.
- **JSON yedeği:** sarmalayıcı veya ham state biçimini kabul eden içe aktarma; Zod şema doğrulaması ve önizleme.
- **CSV içe aktarma:** Türkçe/İngilizce başlık algılama, eksik sütun eşleme, satır bazlı hata ve uyarı önizlemesi.
- **Örnek veriyi geri yükle** ve **“SİL” yazılarak** verilen iki aşamalı tam sıfırlama.
- **Yerel depolama kartı:** şema sürümü, işlem/kategori/bütçe sayıları ve `mizan:v1` anahtarının durumu.

## Tasarım ve Deneyim

- **Zemin:** `#06080C` gece siyahı, `#0B0F16` yükseltilmiş yüzey.
- **Ana gradyan:** mint `#34D399` → cyan `#22D3EE`; mor, pembe, sarı ve mercan vurgular.
- **Yüzeyler:** 20 px köşe yarıçapı, ince kenarlıklar, cam katmanlar, yumuşak gölgeler.
- **Atmosfer:** aurora ışıkları, grid ve noise dokusu.
- **Tipografi:** Plus Jakarta Sans; sayılarda tabular figürler.
- **Hareket:** `cubic-bezier(0.22, 1, 0.36, 1)`, yalnızca anlamlı geçişler ve `prefers-reduced-motion` desteği.

Token’lar `tailwind.config.js`, global katmanlar ve animasyonlar `src/index.css` içinde tanımlıdır.

## Teknoloji Yığını

| Katman | Teknoloji |
| --- | --- |
| UI | React 19 |
| Build | Create React App 5 (`react-scripts`) |
| Stil | Tailwind CSS 3.4, PostCSS, Autoprefixer |
| Yönlendirme | React Router 7, lazy route’lar |
| Durum | React Context + `useReducer` |
| Form ve doğrulama | React Hook Form 7 + Zod 4 |
| Grafikler | Recharts 3 |
| Animasyon | Motion 14 |
| UI primitifleri | Radix Dialog & Dropdown Menu |
| İkonlar | Lucide React |
| Bildirimler | Sonner |
| CSV | PapaParse |
| Tarih | date-fns |
| Test | Jest (CRA) + Testing Library |

## Mimari

Uygulamanın tek doğruluk kaynağı `ExpenseProvider` içindeki reducer’dır. Tüm ekranlar aynı state’i okur; her değişiklik önce reducer’a, ardından doğrulanarak `localStorage`’a yazılır.

```text
React arayüzü (5 lazy sayfa)
        │
        ▼
ExpenseProvider · useReducer ──► Zod şema doğrulaması
        │                                   │
        ├────────────► localStorage (mizan:v1)
        │
        ▼
Analitik yardımcılar (src/lib/analytics.js)
```

- **Reducer aksiyonları:** işlem CRUD, geri alma, toplu içe aktarma, kategori CRUD, bütçe upsert/delete, ayarlar, state içe aktarma ve sıfırlama.
- **Kalıcılık:** her state değişimi `appStateSchema` ile doğrulanır; bozuk kayıtlar uygulamayı kilitlemez, güvenli şekilde raporlanır.
- **İlk açılış:** kayıt yoksa üç aylık demo verisi üretilir; uygulama boş ekranla karşılamaz.
- **Kod bölme:** beş sayfa `React.lazy` ile ayrı chunk’lara bölünür.
- **Tarih güvenliği:** tarihler yerel `YYYY-MM-DD` string’i olarak tutulur; timezone kayması oluşmaz.

```text
src/
├── components/
│   ├── brand/          # logo ve marka öğeleri
│   ├── budgets/        # bütçe kartı, form ve dialog
│   ├── dashboard/      # bakiye, KPI, grafikler, son işlemler
│   ├── insights/       # karşılaştırma, trend, sıralama, içgörüler
│   ├── layout/         # AppShell, sidebar, topbar, mobil navigasyon
│   ├── settings/       # profil, kategori, veri taşıma ve sıfırlama
│   ├── transactions/   # form, filtre, liste, kategori seçici
│   └── ui/             # Card, Button, Badge, EmptyState, dialog...
├── context/            # ExpenseProvider ve reducer
├── data/               # varsayılan kategoriler ve navigasyon
├── hooks/              # useExpenses, useSelectedMonth, useCountUp
├── lib/                # analytics, storage, dates, format, csv, backup, csvImport
├── pages/              # Panel, İşlemler, Bütçeler, Analiz, Ayarlar
├── App.jsx             # router, lazy sayfalar, MotionConfig
└── index.css           # tema, aurora, cam yüzeyler, animasyonlar
```

## Veri Modeli

Tüm tutarlar **tam sayı kuruş** olarak saklanır. Bu, `0.1 + 0.2` tarzı kayan nokta hatalarını ortadan kaldırır.

| Görünen | Saklanan |
| --- | --- |
| ₺1.249,50 | `124950` |
| ₺25.000,00 | `2500000` |
| ₺414.179,90 | `41417990` |

Örnek state:

```json
{
  "version": 1,
  "transactions": [
    {
      "id": "tx-64f830e2",
      "type": "expense",
      "amount": 2500000,
      "categoryId": "kira",
      "date": "2026-12-01",
      "note": "Kira ödemesi",
      "createdAt": "2026-12-01T09:00:00.000Z",
      "updatedAt": "2026-12-01T09:00:00.000Z"
    }
  ],
  "categories": [
    {
      "id": "kira",
      "name": "Kira",
      "icon": "Home",
      "color": "#A78BFA",
      "type": "expense",
      "isSystem": true
    }
  ],
  "budgets": [{ "id": "budget-kira", "categoryId": "kira", "limit": 2500000 }],
  "settings": { "displayName": "Esen", "currency": "TRY", "locale": "tr-TR" }
}
```

- **15 varsayılan kategori:** 11 gider, 4 gelir.
- **6 varsayılan bütçe:** market, yemek, ulaşım, eğlence, alışveriş, faturalar.
- **Anahtar:** `mizan:v1`; şema sürümü state içindeki `version` alanında.
- **Para birimi:** varsayılan `TRY`, formatlama `Intl.NumberFormat('tr-TR')` ile.
- **Tarihler:** yerel `YYYY-MM-DD`; `createdAt` ve `updatedAt` ISO 8601.

## Analitik Katman

`src/lib/analytics.js` içindeki saf yardımcılar hesaplamayı UI’dan bağımsız tutar.

| Alan | Yardımcılar |
| --- | --- |
| Özet | `filterByMonth`, `summarize`, `getDailyAverage` |
| Seriler | `getDailySeries`, `getMonthlySeries` |
| Kategoriler | `getCategoryBreakdown`, `getCategoryDonutData`, `getCategoryChanges` |
| Bütçeler | `getBudgetProgress`, `summarizeBudgetProgress`, `getSuggestedBudgetLimit` |
| Karşılaştırma | `getMonthComparison`, `getWeekdayDistribution` |
| İçgörüler | `getPriciestDay`, `getFastestGrowingCategory`, `getInsights` |

Öne çıkan kararlar:

- `getMonthlySeries` seçili ayı referans alır; “son 6 ay” penceresi bugüne göre kaymaz.
- Haftanın günleri **Pazartesi = 0** indeksiyle hesaplanır.
- Ay karşılaştırmasında ay devam ediyorsa “Ay devam ediyor · N günlük veri” notu gösterilir.
- İçgörü önceliği: en büyük harcama → en pahalı gün → en çok artan kategori → günlük ortalama.
- Tasarruf trendinde pozitif ve negatif alanlar `baseValue={0}` ile ayrılır.

## Test ve Kalite

Mevcut durumda **12 test paketi, 105 test** var.

- **Analitik:** ay filtreleme, özetler, seriler, kategori kırılımı, bütçe durumları, ay karşılaştırması, haftanın günleri, içgörüler.
- **Depolama:** ilk açılış, geçerli/bozuk JSON, şema doğrulaması, kaydetme, temizleme.
- **Tarih ve format:** timezone kaymaları, ay anahtarları, Türkçe para ve yüzde formatları.
- **CSV:** dışa aktarma başlıkları/kaçış karakterleri; içe aktarmada eşleme, normalizasyon, hatalı satır yönetimi ve gidiş–dönüş testi.
- **JSON yedeği:** sarmalayıcı ve ham state biçimleri, bozuk/şema dışı dosyalar, özet ve tarih aralığı.
- **Reducer:** toplu işlem ekleme, kategori silme ve işlem taşıma, korumalı kategoriler, ayarlar.
- **Form:** doğrulama mesajları, tutar ayrıştırma, kategori seçimi, gönderim.
- **Uygulama akışı:** sayfa geçişleri, işlem ekleme, bütçe CRUD, boş durumlar, analiz, profil, kategori CRUD, iki aşamalı veri silme.

Son doğrulanan üretim derlemesi:

| Çıktı | Boyut (gzip) |
| --- | ---: |
| Ana uygulama | 226,55 kB |
| Grafik chunk’ı (Recharts) | 128,61 kB |
| CSS | 8,88 kB |

Üretim build’i üzerinde yapılan kontroller:

- **Smoke test:** beş rota doğrudan URL ile açıldı; SPA fallback çalıştı, konsol hatası yok.
- **Lighthouse:** beş sayfada erişilebilirlik, en iyi uygulamalar ve SEO **100/100**.
- **Responsive:** 360, 390, 768, 1024, 1440 ve 1920 px × beş sayfa = 30 kontrol; yatay taşma yok.

Ayrıntılı teslim kaydı: [`docs/TESLIM-KONTROL-LISTESI.md`](docs/TESLIM-KONTROL-LISTESI.md).

## Gizlilik ve Veri Saklama

- **Backend yok.** Finansal veri hiçbir sunucuya gönderilmez.
- **Hesap yok.** Profil yalnızca görünen ad ve para biriminden oluşur.
- **Takip yok.** Analytics, reklam veya üçüncü taraf izleme betiği bulunmaz.
- Veriler `localStorage` alanında, `mizan:v1` anahtarında tutulur.
- Tarayıcı site verilerini temizlersen kayıtlar da silinir; cihazlar arası senkronizasyon yoktur.
- Uygulama yalnızca yazı tipi için Google Fonts’a bağlanır.
- **JSON yedeği** ve **CSV** dosyaları tamamen tarayıcıda üretilir; içe aktarma da dosyayı sunucuya göndermeden doğrulanır.

## Yayınlama

```bash
npm ci
npm run build
```

`build/` klasörü statik dosyalardan oluşur ve doğrudan yayınlanabilir. Uygulama `BrowserRouter` kullandığı için **SPA fallback zorunludur**: bilinmeyen yollar `index.html`’e yönlendirilmelidir.

- **Netlify / Vercel:** build komutu `npm run build`, yayın klasörü `build`, rewrite kuralı `index.html`’e.
- **GitHub Pages:** alt rotalar 404 verebilir; `404.html` fallback’i eklenmeli veya uygulama `HashRouter`’a taşınmalı.
- **Statik sunucu:** uzantısız bilinmeyen yolların `index.html`’e düşmesi sağlanmalı.

## Sürümler ve Yol Haritası

| Sürüm | Durum | Kapsam | Bağlantı |
| --- | --- | --- | --- |
| **V1** | Bu depo | React 19 + CRA, Tailwind, `localStorage` tabanlı tam finans paneli | `<repo-url>` |
| **V2** | Planlanıyor | Vite geçişi, daha küçük bundle, gelişmiş veri taşıma deneyimi | `<v2-repo-url>` |

<details>
<summary><strong>V1 geliştirme fazları</strong></summary>

- [x] **Faz 1 — Temeller:** tasarım sistemi, veri modeli, localStorage, doğrulama.
- [x] **Faz 2 — Uygulama iskeleti:** router, responsive kabuk, lazy sayfalar, ortak UI.
- [x] **Faz 3 — İşlemler:** CRUD, filtreler, CSV dışa aktarma, geri alınabilir silme.
- [x] **Faz 4 — Panel:** bakiye, KPI’lar, nakit akışı, donut, son işlemler, bütçe özeti.
- [x] **Faz 5 — Bütçeler:** limitler, öneriler, eşikler, düzenleme ve silme akışı.
- [x] **Faz 6 — Analiz:** ay karşılaştırması, tasarruf trendi, sıralama, haftalık dağılım, içgörüler.
- [x] **Faz 7 — Ayarlar ve veri taşıma:** profil, para birimi, kategori yönetimi, JSON yedekleme, CSV içe aktarma, örnek veri, sıfırlama.
- [x] **Faz 8 — Cila ve kalite:** 360–1920 px QA, erişilebilirlik, performans, Türkçe metin son okuması.
- [x] **Faz 9 — Teslim:** dokümantasyon, son testler, üretim doğrulaması ve yayın kontrol listesi.

</details>

## Lisans

Bu proje kişisel bir çalışmadır. Şu an için açık kaynak lisansı belirlenmemiştir; tüm hakları saklıdır.

## Geliştirme Notu

Bu projenin geliştirilmesinde OpenCode üzerinde birden fazla yapay zekâ aracından yararlanıldı. **DeepSeek V4.1 Flash Free** ilk mimari kurulumda, bileşenlerde ve test yazımında; **Kimi K3.1 Pro (Moonshot AI)** ise son erişilebilirlik düzeltmelerinde, üretim doğrulamasında ve dokümantasyon çalışmalarında destek oldu.

Ürün kararları, tasarım yönü, kapsam ve son kontrol proje sahibine aittir. Uygulamanın çalışma zamanında herhangi bir yapay zekâ servisi bulunmaz.

---

<div align="center">
  <sub><strong>Mizan V1</strong> — Paranın net görünümü.</sub><br />
  <sub>Veriler yalnızca tarayıcında saklanır.</sub>
</div>
