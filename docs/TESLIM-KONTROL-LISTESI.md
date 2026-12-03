# Mizan — Faz 9 Teslim ve Yayın Kontrol Listesi

**Tarih:** 3 Aralık 2026  
**Sürüm:** 0.1.0  
**Durum:** Teknik teslim doğrulaması tamamlandı. GitHub yayını için repo adresi ve lisans kararı bekleniyor.

> Bu belge, dondurulmuş `README.md` dosyasından ayrı tutulur. README’deki `<repo-url>` yer tutucusu ve lisans bölümü proje sahibinin kararıyla değiştirilmemiştir.

## 1. Kapsam

Faz 9’un teknik kapsamı:

- Son test ve üretim derlemesi doğrulaması.
- Üretim çıktısını SPA fallback ile statik olarak sunma.
- Beş rotada smoke test, derin bağlantı ve 404 davranışı.
- Üretim build’inde Lighthouse ve responsive kontrol.
- Manifest, favicon, robots ve asset bütünlüğü.
- Mevcut kullanıcı verisinin korunduğunu doğrulama.
- Yayın öncesi kontrol listesi ve açık kararların kaydı.

Kapsam dışı: GitHub deposu oluşturma, uzak sunucuya push, canlı alan adı ve hosting hesabı işlemleri. Bunlar aşağıdaki kararlar netleştikten sonra yapılacaktır.

## 2. Son Doğrulama Sonuçları

| Kontrol | Komut / Yöntem | Sonuç |
| --- | --- | --- |
| Testler | `CI=true npm test -- --watchAll=false --runInBand` | **12/12 test paketi, 105/105 test geçti** |
| Üretim derlemesi | `CI=true npm run build` | **Derleme başarılı** |
| Ana uygulama bundle | `build/static/js/main.b86cc455.js` | **226,55 kB gzip** |
| Grafik chunk’ı (Recharts) | `build/static/js/416.e5d2ace4.chunk.js` | **128,61 kB gzip** |
| CSS | `build/static/css/main.d9fe8a7f.css` | **8,88 kB gzip** |
| Asset manifest | `build/asset-manifest.json` | **22 kayıt, 0 eksik** |
| Manifest / favicon / robots | HTTP isteği | **200, doğru içerik türü** |
| Bilinmeyen asset | `/missing.js` | **404** |
| Bilinmeyen rota | `/does-not-exist` | **200, `index.html` fallback** |

Derleme çıktısı `build/` altındadır ve `.gitignore` kapsamındadır; depoya eklenmez.

## 3. Üretim Smoke Testi

Üretim çıktısı, SPA fallback uygulayan geçici bir Node statik sunucusuyla `http://127.0.0.1:4173` adresinde sunuldu. Her rota doğrudan URL ile açıldı; sayfa yenileme ve derin bağlantı davranışı kontrol edildi.

| Rota | Sayfa başlığı | Ana başlık | HTTP | Konsol hatası | Yatay taşma |
| --- | --- | --- | ---: | --- | --- |
| `/` | Genel Bakış · Mizan | Finansal özet | 200 | Yok | Yok |
| `/transactions` | İşlemler · Mizan | Tüm işlemler | 200 | Yok | Yok |
| `/budgets` | Bütçeler · Mizan | Aylık bütçeler | 200 | Yok | Yok |
| `/insights` | Analiz · Mizan | Paranın hikâyesi | 200 | Yok | Yok |
| `/settings` | Ayarlar · Mizan | Profil ve veri | 200 | Yok | Yok |

- Her rotada tam olarak bir `h1` bulundu.
- `link[rel="manifest"]` ve `link[rel="icon"]` doğru yolları gösterdi.
- Statik dosyalar ve lazy chunk’lar yüklendi; sayfa geçişlerinde konsol hatası oluşmadı.
- `/settings` gibi alt rotalar doğrudan açıldığında sunucu `index.html` döndürdü; `BrowserRouter` fallback’i çalıştı.

## 4. Lighthouse (Üretim Build’i)

Üretim build’i üzerinde beş rota ayrı ayrı denetlendi.

| Rota | Erişilebilirlik | En iyi uygulamalar | SEO | Başarısız denetim |
| --- | ---: | ---: | ---: | --- |
| `/` | 100 | 100 | 100 | Yok |
| `/transactions` | 100 | 100 | 100 | Yok |
| `/budgets` | 100 | 100 | 100 | Yok |
| `/insights` | 100 | 100 | 100 | Yok |
| `/settings` | 100 | 100 | 100 | Yok |

## 5. Responsive Kontrol (Üretim Build’i)

Üretim çıktısı headless Chrome ile altı genişlikte ve beş rotada denetlendi:

- **Genişlikler:** 360, 390, 768, 1024, 1440, 1920 px
- **Toplam kontrol:** 30
- **Yatay taşma:** 0
- **Konsol hatası:** Smoke testte 0; responsive matriste ayrıca hata gözlenmedi.

Mobil yüzen “Yeni işlem” butonu:

- `/` , `/budgets` ve `/insights` sayfalarında görünür.
- `/transactions` ve `/settings` sayfalarında gizli; böylece liste ve form alanlarıyla çakışmaz.

## 6. Veri Güvenliği

- Uygulama yalnızca `localStorage` kullanır; anahtar `mizan:v1`’dir.
- Mevcut tarayıcı profilinizdeki **75 işlem, 6 bütçe, 15 kategori, `Esen` / `TRY`** verisi yerinde ve testler bu profile yazmadı.
- Üretim smoke testi ve Lighthouse ayrı bir origin’de (`127.0.0.1:4173`) çalıştı; mevcut kullanıcı verisine dokunmadı.
- Test/QA origin’lerinde uygulamanın kendi örnek verisi kullanıldı.
- Yayın öncesi yedek için: **Ayarlar → Veri yönetimi → JSON indir**.
- Tarayıcı site verileri temizlenirse kayıtlar silinir; cihazlar arası senkronizasyon yoktur.

## 7. Yayın Öncesi Kontrol Listesi

### Tamamlananlar

- [x] Testler: 12/12 paket, 105/105 test.
- [x] Üretim derlemesi: hatasız, uyarısız.
- [x] Üretim çıktısı SPA fallback ile sunuldu.
- [x] Beş rota doğrudan URL ile açıldı.
- [x] Derin bağlantı ve bilinmeyen rota fallback’i doğrulandı.
- [x] Bilinmeyen asset için 404 doğrulandı.
- [x] Manifest, favicon ve robots dosyaları doğrulandı.
- [x] Asset manifest bütünlüğü doğrulandı.
- [x] Üretim build’inde Lighthouse: tüm sayfalarda 100/100/100.
- [x] Üretim build’inde 360–1920 px responsive matris: 30/30 temiz.
- [x] Mevcut kullanıcı verisinin korunduğu doğrulandı.
- [x] README donduruldu; teslim kaydı ayrı belgeye yazıldı.

### Proje sahibinin kararını bekleyenler

- [ ] **GitHub repo adresi:** README’deki `<repo-url>` yer tutucusu doldurulacak.
- [ ] **Lisans:** MIT, Apache-2.0 veya “tüm hakları saklı” seçeneklerinden biri seçilecek.
- [ ] **Hosting:** Netlify, Vercel veya SPA fallback destekli başka bir statik sunucu.
- [ ] **Git remote ve ilk push:** repo oluşturulduktan sonra yapılacak.
- [ ] **Canlı yayın:** `build/` çıktısı seçilen hostinge yüklenecek.
- [ ] **Yayın sonrası smoke test:** HTTPS, beş rota, derin bağlantı, cache ve 404 fallback.
- [ ] **GitHub Pages seçilirse:** `404.html` fallback’i eklenmeli veya `HashRouter`’a geçilmeli.

## 8. Yayın Komutları

Temiz bir makinede veya CI ortamında:

```bash
npm ci
npm test -- --watchAll=false
npm run build
```

`build/` klasörü statik olarak yayınlanır. Sunucu, uzantısız bilinmeyen yolları `index.html`’e yönlendirmelidir.

### Netlify / Vercel

- Build komutu: `npm run build`
- Yayın klasörü: `build`
- SPA yönlendirmesi: tüm bilinmeyen yollar `index.html`’e.

Netlify için örnek `_redirects`:

```text
/*  /index.html  200
```

### GitHub Pages

`BrowserRouter` doğrudan kullanıldığı için alt rotalar 404 verebilir. Yayınlanacaksa:

- `404.html` ile `index.html` fallback’i eklenmeli, veya
- uygulama `HashRouter`’a taşınmalı.

## 9. Geri Alma ve Yedekleme

- Yayın öncesi mevcut veriyi JSON olarak indirin.
- Önceki `build/` çıktısını veya hosting sürümünü geri alınabilir tutun.
- Statik dosya geri alma, `localStorage` verisini etkilemez.
- Şema sürümü `1`; içe aktarma sırasında dosya doğrulanır.
- Yeni bir sürümde şema değişirse eski yedeklerin uyumluluğu ayrıca test edilmelidir.

## 10. Onay

| Alan | Durum |
| --- | --- |
| Teknik teslim doğrulaması | Tamamlandı |
| Test / build / smoke / Lighthouse | Tamamlandı |
| Responsive üretim kontrolü | Tamamlandı |
| Veri güvenliği kontrolü | Tamamlandı |
| GitHub repo adresi | Bekliyor |
| Lisans seçimi | Bekliyor |
| Canlı yayın | Bekliyor |

**Teknik teslim tamamlandı.** Yayın adımları, repo adresi ve lisans kararı verildikten sonra bu belgedeki işaretlemeler güncellenerek ilerlenebilir.
