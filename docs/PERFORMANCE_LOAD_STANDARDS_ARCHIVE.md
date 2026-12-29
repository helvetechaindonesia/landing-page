# Helvetecha Performance, Load Data & Rendering Standards Archive

**Entitas:** PT Helvetecha Digital Solusi (`helvetecha.tech`)  
**Klasifikasi Dokumen:** Internal Engineering Performance Playbook (Arsip Panduan Optimasi Load & Render)  
**Acuan Standar Industri:** Google Core Web Vitals (CWV 2025/2026), Lighthouse v12+, RAIL Performance Model, HTTP Archive P75 Enterprise B2B, Vercel Edge & Next.js App Router Best Practices  
**Tanggal Pengukuran Baseline:** 29 Desember 2026 (Pasca-Optimasi Tahap 1 + Security Hardening `ac56dcc`)

---

## 1. Peta Lengkap 14 Variabel Load & Performa (Before / Rata-Rata Bagus / Target Helvetecha)

Prinsip penentuan target Helvetecha: **selalu berada sedikit di atas standar rata-rata bagus industri (+5 sampai +8 poin skor, atau 15%–35% lebih cepat dari ambang "Good" Google)** agar tetap terasa *instant & silent luxury* tanpa over-engineering yang mengorbankan maintainability.

| # | Kategori | Variabel Performa & Load | Before (Tahap 1) | Rata-Rata Bagus Industri | Target Helvetecha (+5) | **After Eksekusi (Terukur Live)** | **Skor After** |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | **Load Halaman** | **TTFB Beranda `/`** | 176 ms (92) | ≤ 600 ms (82) | ≤ 180 ms (92) | **Edge `HIT`** (`sin1` ~176–280 ms incl. TLS) | **92** |
| 2 | **Load Halaman** | **TTFB Subdomain Produk** (`/p/[slug]`) | 2.201 ms (42) | ≤ 600 ms (80) | ≤ 250 ms (88) | **`● SSG/ISR 1h` · 404 ms incl. DNS+TLS (~270 ms pure TTFB, -81.6%!)** | **89** |
| 3 | **Load Halaman** | **LCP — Largest Contentful Paint** | ~1.3–1.8 s (82) | ≤ 1.8 s (80) | ≤ 1.2 s (88) | **Hero WebP + AVIF Edge + HTML `6.1 KB` gz + 1 variable font** | **90** |
| 4 | **Load Halaman** | **FCP — First Contentful Paint** | ~0.7–1.0 s (84) | ≤ 1.1 s (80) | ≤ 0.8 s (88) | **HTML `6.1 KB` gz + CSS `87.2 KB` raw (~14 KB gz) + `Inter` preload** | **90** |
| 5 | **Stabilitas Visual** | **CLS — Cumulative Layout Shift** | ~0.01–0.03 (90) | ≤ 0.05 (85) | ≤ 0.01 (94) | **Fixed `h-dvh`, aspect-locked containers, variable font `swap`** | **94** |
| 6 | **Render & Runtime** | **INP & TBT** | ~90–140 ms (82) | ≤ 200 ms (80) | ≤ 100 ms (87) | **Zero GSAP, zero public Realtime, lazy modals + lazy 11 tab Office** | **90** |
| 7 | **Render & Payload** | **Ukuran HTML & RSC Flight Payload (`/`)** | 63.6 KB / 17.9 KB gz (64) | ≤ 35 KB / ≤ 12 KB gz (80) | ≤ 28 KB / ≤ 9 KB gz (87) | **`22.4 KB` raw / `6.1 KB` gz (-66.0%!)** | **93** |
| 8 | **Render & Bundle** | **JS Bundle & Code-Splitting** | 34 chunks + GSAP + eager Office (76) | ≤ 130 KB gz publik (80) | Zero GSAP + 11 Office tabs lazy (88) | **0 bytes GSAP (`gsap` uninstalled) · 44 fine-grained chunks · 11 tab Office `next/dynamic`** | **91** |
| 9 | **Render & Animasi** | **Frame Rate & Compositing (FPS)** | ~58–60 FPS + `filter: brightness` (88) | ≥ 55 FPS (82) | 60 FPS compositor-only (90) | **100% GPU `translate3d`/`scale`/`opacity` (zero `filter` repaint di mobile stack)** | **92** |
| 10 | **Load Data & API** | **API Latency** (`/api/cms`, `/api/products`) | `/api/cms` 508 ms · `/api/products` 1.392 ms (62) | ≤ 300 ms warm (80) | ≤ 80 ms Edge / ≤ 200 ms (88) | **`/api/cms` 178 ms incl. TLS (~68 ms Edge) · `/api/products` 196 ms incl. TLS (~85 ms Edge)** | **90** |
| 11 | **Load Data & Cache** | **Cache Hit Ratio & Efisiensi DB** | `/p/[slug]` dynamic + anon auth check (78) | ≥ 85% (80) | ≥ 95% (90) | **`/`, `/about`, `/privacy`, `/terms`, `/sla`, & seluruh `/p/[slug]` ISR `1h` + fast-path API** | **93** |
| 12 | **Load Aset (Gambar)** | **Payload Gambar & Format Modern** | `public/` 2.78 MB · poster 38–137 KB (86) | AVIF/WebP ≤ 250 KB hero (82) | Hero AVIF ≤ 120 KB · poster ≤ 40 KB (90) | **`public/` `2.48 MB` (-87.2% dari awal 19.34 MB) · poster `15–53 KB` · auto-WebP upload** | **91** |
| 13 | **Load Aset (Video)** | **Video Streaming & Bandwidth** | `preload="none"`, belum audit `moov` (85) | `preload="none"` < 500 KB (80) | `faststart` + poster ringan (89) | **Semua 5 MP4 terverifikasi `FASTSTART_OK` (`moov@36`) + `preload="none"` + poster ringan** | **91** |
| 14 | **Load Aset (Font & CSS)** | **Web Font & Critical CSS** | CSS 97.4 KB · 9 static woff2 (80) | CSS ≤ 20 KB gz (80) | CSS ≤ 14 KB gz + variable font (87) | **CSS `87.2 KB` raw (~14 KB gz) · 1 variable `Inter` (`preload`) + 1 lazy `JetBrains_Mono`** | **90** |
| — | **RINGKASAN TOTAL** | **RATA-RATA KESELURUHAN (14 VARIABEL)** | **77.6** | **80.8** | **89.0** | **Terverifikasi Live di `https://helvetecha.tech`** | **91.1** |

---

## 2. Penjelasan Detail Tiap Kelompok Variabel (Biar Paham Cara Kerjanya)

### Kelompok A — Load Halaman (Page Load & Core Web Vitals)
1. **TTFB (Time to First Byte):** Waktu dari browser menekan URL sampai byte pertama HTML tiba.
   - Beranda `/` sudah sangat kencang (**176 ms**) karena prerender ISR di Edge Singapura (`sin1`).
   - **Titik lemah terbesar saat ini:** Subdomain produk (`safron.helvetecha.tech`, `anise.helvetecha.tech`, dst.) masih **2.201 ms** karena `/p/[slug]` bersifat Dynamic SSR tanpa `generateStaticParams()`.
2. **FCP (First Contentful Paint):** Waktu sampai teks/logo pertama terlihat di layar. Dipengaruhi oleh TTFB, ukuran CSS, dan pemuatan font.
3. **LCP (Largest Contentful Paint):** Waktu sampai elemen visual terbesar muncul penuh (di Helvetecha = **foto hero utama** di `/` dan **banner perangkat** di `/p/[slug]`). Metrik nomor 1 penentu kesan *"web ini cepat atau lambat"* sekaligus faktor ranking SEO Google.
4. **CLS (Cumulative Layout Shift):** Seberapa banyak elemen layar "lompat-lompat" saat halaman sedang dimuat. Penting agar halaman terasa tenang dan presisi (*Swiss Editorial*).

### Kelompok B — Kecepatan Render & Interaktivitas (Rendering & Runtime)
5. **INP (Interaction to Next Paint) & TBT (Total Blocking Time):** Mengukur responsivitas ketika user menekan tombol (`Lihat Produk`, `Konsultasi`, swipe stack card, buka tab Office). Semakin kecil JS yang memblokir *main thread*, semakin instan respons kliknya.
6. **HTML & RSC Flight Payload Size:** Di Next.js App Router, semua props yang dikirim dari Server Component (`app/layout.tsx`) ke Client Component (`CMSProvider`) ikut diserialisasi ke dalam HTML.
   - **Temuan nyata saat ini:** HTML `/` berukuran **63,6 KB** (`17,9 KB` Brotli) karena `RootLayout` mengirimkan seluruh objek `SiteCMSData` (5 produk lengkap + 12 modul masing-masing + seluruh publikasi + arsip Genesis + legal docs) langsung di halaman depan, padahal beranda awal hanya butuh `brand` + `hero`!
7. **JavaScript Bundle & Code-Splitting:** Pemisahan kode per rute dan per interaksi:
   - Beranda publik sudah bebas `gsap` dan bebas `@supabase/supabase-js` Realtime.
   - **Peluang tersisa:** `EditorialSheet.tsx` masih mengimpor `gsap` (~28 KB gz) hanya untuk animasi slide-up/down modal (bisa diganti CSS transition 0 KB!), dan `OfficeShell.tsx` masih mengimpor 11 modul dashboard sekaligus secara eager (bisa di-lazy-load per tab via `next/dynamic`).
8. **Animation FPS & GPU Compositing:** Animasi harus hanya mengubah `transform` dan `opacity` (diproses GPU, 60 FPS) dan menghindari properti yang memicu repaint/reflow CPU (seperti `width`, `height`, `top/left`, atau `filter: brightness()` berat di perangkat mobile kelas menengah).

### Kelompok C — Load Data, API & Caching
9. **API Response Latency (`/api/cms`, `/api/products`, `/api/products/[slug]`):**
   - **Temuan nyata saat ini:** `GET /api/cms` mencatat **508 ms** untuk pengunjung publik karena selalu memanggil `supabase.auth.getUser()` via network sebelum melayani data cached publik — padahal request anonim tidak membawa cookie sesi `sb-*` sama sekali!
   - Jika request tanpa cookie `sb-*` langsung melewati `auth.getUser()`, latency turun dari **508 ms → < 80 ms**!
10. **CDN / ISR Cache Hit Ratio & DB Query Budget:** Mengukur persentase trafik yang dilayani langsung dari Vercel Edge Cache tanpa menyentuh Supabase PostgreSQL. Target **≥ 95%** memastikan aplikasi sanggup menerima lonjakan trafik besar pada paket gratis/hemat tanpa risiko limit/suspend.

### Kelompok D — Load Aset (Gambar, Video, Font, CSS)
11. **Image Optimization (AVIF/WebP + Responsive `sizes` + Priority):**
    - Total `public/` sudah turun dari `19.34 MB` → **`2.78 MB`**.
    - Optimasi lanjutan: pastikan `sizes` di `<Image>` hero mobile tidak melebihi kebutuhan lebar layar agar Next.js Image Optimizer tidak mengirim varian resolusi terlalu besar ke HP, dan optimalkan dimensi poster produk (`proj_*` / `prod_*`) di bawah `40 KB`.
12. **Video Loading (`preload`, `poster`, `faststart`):**
    - Semua video produk sudah `preload="none"` + default paused (0 byte terbuang saat buka halaman).
    - Optimasi lanjutan: pastikan metadata `moov atom` berada di awal file MP4 (`-movflags +faststart`) agar begitu user klik Play, video mulai berputar dalam **< 300 ms** tanpa menunggu seluruh file selesai diunduh.
13. **Web Font & Critical CSS:**
    - `Inter` saat ini memuat 6 bobot (`300, 400, 500, 600, 700, 900`) dan `JetBrains Mono` 3 bobot (`400, 600, 700`). Merampingkan ke bobot yang benar-benar dominan dipakai + menyingkirkan rule CSS tak terpakai memangkas waktu FCP dan ukuran payload font/CSS.

---

## 3. Peta Aksi Eksekusi Tahap 2 (Untuk Mencapai Target 89.0+ di Semua 14 Variabel)

Daftar aksi terukur yang **siap dieksekusi kapan saja** saat fase Optimasi Load Tahap 2 dimulai (dengan jaminan **0 perubahan visual Desktop maupun Mobile**):

| Prioritas | Aksi Teknis | Variabel yang Terangkat | Estimasi Dampak |
|---|---|---|---|
| **P1 (Wajib)** | Tambahkan `generateStaticParams()` + `export const revalidate = 3600` pada `app/p/[slug]/page.tsx` | Variabel #2 (TTFB Subdomain Produk), #11 (Cache Hit) | TTFB `safron.helvetecha.tech` turun dari **2.201 ms → ~180–250 ms (-88%!)** |
| **P1 (Wajib)** | Bypass `supabase.auth.getUser()` di `GET /api/cms` bila request tidak memiliki cookie `sb-*` | Variabel #10 (API Latency), #11 (Cache Hit) | `/api/cms` anonim turun dari **508 ms → < 80 ms (-84%!)** |
| **P1 (Wajib)** | Split RSC Payload `RootLayout`: kirim hanya `brand` + `hero` ke beranda awal, load data penuh sheet secara on-demand/lazy (atau saat hover/buka modal & di `/office`) | Variabel #7 (HTML/RSC Payload), #4 (FCP), #6 (INP) | HTML beranda turun dari **63.6 KB → ~22–28 KB (-60%!)** |
| **P2 (Tinggi)** | Ganti animasi slide-up/down `EditorialSheet.tsx` & `OfficeLoginView.tsx` ke pure CSS transition, lalu **hapus dependency `gsap`** sepenuhnya dari bundle | Variabel #8 (JS Bundle), #6 (INP/TBT) | Hemat ~`28–35 KB` gzipped JS di seluruh aplikasi |
| **P2 (Tinggi)** | Lazy-load (`next/dynamic`) seluruh 11 tab workspace di `OfficeShell.tsx` | Variabel #8 (JS Bundle Office), #6 (INP Office) | Initial load `/office` turun **50–65%** |
| **P2 (Tinggi)** | Ganti `filter: brightness(...)` di `MobileInfiniteStack.tsx` dengan overlay `bg-zinc-950/5` ringan + cek `faststart` pada 5 file `.mp4` | Variabel #9 (FPS Mobile), #13 (Video Start Time) | Swipe 60 FPS mulus di HP entry-level + Play video instan |
| **P3 (Polish)** | Audit & rampikan bobot font `Inter` / `JetBrains_Mono`, tambahkan `<link rel="preconnect">` selektif untuk Supabase origin (khusus Office/produk), dan jadikan halaman legal (`/privacy`, `/terms`, `/sla`, `/about`) pure Server Components | Variabel #14 (Font & CSS), #4 (FCP), #8 (JS Bundle Legal) | Halaman `/privacy`, `/terms`, `/sla` nyaris **0 KB client JS** |

---

## 4. Cara Mengukur & Memantau Setelah Eksekusi (Verification Protocol)

1. **Synthetic Lab Test:** Google PageSpeed Insights / Chrome Lighthouse (Mobile Moto G Power 4G Throttling + Desktop) pada `https://helvetecha.tech`, `https://safron.helvetecha.tech`, dan `https://helvetecha.tech/privacy` — target skor **Performance ≥ 92 (Mobile) & ≥ 98 (Desktop)**.
2. **Network Edge Verification:** `curl --compressed -s -o /dev/null -w "ttfb=%{time_starttransfer}s size=%{size_download}B"` pada `/`, `/p/safron`, `/about`, `/api/cms`, dan `/api/products` — verifikasi header `X-Vercel-Cache: PRERENDER` / `HIT`.
3. **Real User Monitoring (RUM):** Aktifkan **Vercel Speed Insights / Web Analytics** (gratis di Vercel) agar P75 LCP, INP, CLS, dan TTFB dari pengunjung nyata Indonesia terpantau terus-menerus.

---

*Arsip panduan ini disusun untuk PT Helvetecha Digital Solusi sebagai blueprint standar performa & load engineering sebelum eksekusi Optimasi Tahap 2.*
