# Tek sayfa + macOS dock — tasarım notu

**Tarih:** 2026-11-29 · **Branch:** `design/macos-dock`

## Amaç
Mevcut kart tabanlı açılış sayfasının yerine, yevtam.com'dan ilham alan sade, tek ekranlık bir sayfa. Ziyaretçi Kaan'ı görür ve dock'tan ilgili linke tek tıkla gider.

## Hedefler
- Ortada: yuvarlak profil fotoğrafı, **Kaan Şimşek**, **Software Developer**.
- Altta macOS tarzı dock: **LinkedIn · GitHub · App Store │ CV**. Her ikon yeni sekmede açılır.
- Açık/koyu tema: ilk açılışta sistem temasını izler, kullanıcının seçimi `localStorage`'da saklanır. Düğme sağ üstte.

## Kapsam dışı
- Detay sayfaları ya da overlay'ler (referanstaki proje ekranları yok).
- Medium, Mail, müzik, "about".
- Canlı saat (kaldırılıyor).

## Kaçınılacaklar
- Yeni bağımlılık, framework ya da build adımı.
- Masaüstü ve mobil için iki ayrı HTML yerleşimi (şu anki yapı). Tek yerleşim, responsive.

## Yaklaşımlar
- **A) JS ile mesafeye bağlı büyüme (seçildi):** İkonlar imlece olan uzaklığa göre akıcı biçimde büyür, gerçek macOS hissi verir. Yaklaşık 20 satır JS.
- **B) Sadece CSS ile hover + komşu ikonlar:** Daha basit ama büyüme kademeli sıçrar. Kaan A'yı seçti.

## Kararlaştırılanlar
- Yığın: düz `index.html` / `style.css` / `script.js`.
- Büyüme mobilde (dokunmatik) ve `prefers-reduced-motion` açıkken kapalı.
- Hover'da ikonun üstünde küçük bir isim etiketi çıkar.

## Geliştiriciye bırakılanlar (benim kararlarım)
- Fotoğraf: git geçmişindeki `images/kaan.jpeg` geri getirilir (14 KB, bulanıksa Kaan yenisini verecek).
- İkonlar: renkli, yuvarlak köşeli uygulama ikonu karelerinde inline SVG marka logoları (LinkedIn mavi, GitHub siyah, App Store mavi gradyan, CV için nötr bir belge ikonu).
- Arka plan referanstaki gibi yumuşak açık gri / koyu antrasit. Yazı tipi sistem fontu (`-apple-system, Inter` fallback).
- Erişilebilirlik: her linkte `aria-label`, klavye ile odaklanınca da büyüme ve etiket görünür.
- Favicon, CNAME ve CV dosyası olduğu gibi kalır.
