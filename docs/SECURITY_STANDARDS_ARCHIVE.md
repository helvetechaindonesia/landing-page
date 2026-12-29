# Helvetecha International Enterprise Security Standards Archive

**Entitas:** PT Helvetecha Digital Solusi (`helvetecha.tech`)  
**Klasifikasi Dokumen:** Internal Engineering & Architecture Reference (Arsip Standar Keamanan)  
**Target Tingkat Kematangan:** Enterprise / Financial-Grade Web & SaaS Security (**OWASP ASVS Level 2–3**, **ISO/IEC 27001:2022**, **SOC 2 Type II**, **NIST CSF 2.0**, **UU PDP No. 27/2022**)  
**Stack Target:** Next.js App Router · Vercel Edge/Fluid · Cloudflare DNS/WAF/Workers · Supabase PostgreSQL/Auth/Storage · Resend/Cloudflare Mail

---

## 1. Peta Standar & Regulasi Internasional Acuan

| Standar / Regulasi | Cakupan Utama | Target Kepatuhan Helvetecha |
|---|---|---|
| **OWASP ASVS v4.0.3 / v5.0** | Standar verifikasi keamanan aplikasi web & API (14 bab kontrol) | **Level 2 (Standard Enterprise)** penuh + kontrol terpilih **Level 3 (High Assurance)** pada autentikasi, sesi, kriptografi, & multi-tenant |
| **OWASP Top 10 (Web) & API Top 10** | Mitigasi risiko paling kritis (Broken Access Control, Injection, SSRF, BOLA, BFLA, Mass Assignment) | Zero critical/high findings pada seluruh endpoint `/api/*` & middleware |
| **NIST SP 800-63B (Digital Identity)** | Standar autentikasi digital, manajemen kata sandi, MFA/2FA, & manajemen sesi | **AAL2** wajib untuk Office/Admin; jalur siap **AAL3** (WebAuthn/Passkeys / FIDO2 hardware-backed) |
| **NIST CSF 2.0 & SP 800-53 Rev. 5** | Tata kelola risiko siber: Govern, Identify, Protect, Detect, Respond, Recover | Siklus audit triwulanan, kontrol preventif + detektif + respons insiden |
| **ISO/IEC 27001:2022 & 27002** | Information Security Management System (ISMS) & 93 kontrol Annex A | Fondasi dokumentasi kebijakan, kontrol akses, kriptografi, & supplier security |
| **SOC 2 Type II (AICPA TSC)** | Security, Availability, Processing Integrity, Confidentiality, Privacy | Kesiapan audit B2B enterprise klien lini **Safron / Kardamom / Anise / Clove** |
| **CIS Benchmarks** | Hardening konfigurasi PostgreSQL, Node.js, Cloudflare, GitHub, & Cloud | Baseline otomatis sebelum produksi |
| **UU PDP No. 27 Tahun 2022 & GDPR** | Pelindungan data pribadi, minimisasi data, enkripsi, hak subjek data, notifikasi insiden ≤ 3×24 jam | Wajib di seluruh produk & portal PT Helvetecha Digital Solusi |

---

## 2. Arsitektur Pertahanan Berlapis (12 Domain Kontrol Super Tinggi)

### Domain 1 — HTTP Security Headers & Browser Hardening
Wajib diterapkan pada semua respons publik, subdomain produk, dan `office.helvetecha.tech` (via `next.config.ts` / `proxy.ts`):

1. **Strict Content-Security-Policy (CSP) berbasis Nonce (Per-Request Cryptographic Nonce)**
   - Tidak menggunakan `'unsafe-eval'`; hindari `'unsafe-inline'` untuk skrip dengan nonce dinamis per request.
   - `default-src 'self'`; allowlist eksplisit hanya untuk origin tepercaya (`*.helvetecha.tech`, Supabase project URL, fonts/media resmi).
   - `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests;`.
   - Aktifkan `report-to` / `report-uri` untuk menangkap pelanggaran CSP di produksi.
2. **HTTP Strict Transport Security (HSTS Preload)**
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (2 tahun penuh, mencakup seluruh wildcard `*.helvetecha.tech`).
3. **Clickjacking, MIME-Sniffing & Cross-Origin Isolation**
   - `X-Frame-Options: DENY` (pendamping `frame-ancestors 'none'`).
   - `X-Content-Type-Options: nosniff`.
   - `Referrer-Policy: strict-origin-when-cross-origin` (atau `no-referrer` pada `office.helvetecha.tech`).
   - `Cross-Origin-Opener-Policy: same-origin` (COOP).
   - `Cross-Origin-Resource-Policy: same-site` (CORP).
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`.
   - Hapus header informasi teknologi (`X-Powered-By: false` di `next.config.ts`).

---

### Domain 2 — Edge Security, Network, WAF & Anti-DDoS (Cloudflare + Vercel)
1. **TLS 1.3 Minimum & Modern Cipher Suites**
   - Paksa `TLS 1.2+` (rekomendasi `TLS 1.3` only di Cloudflare Edge), aktifkan **Always Use HTTPS**, **Automatic HTTPS Rewrites**, dan **DNSSEC** pada zona `helvetecha.tech`.
   - Aktifkan **CAA DNS Records** agar hanya CA resmi (Let's Encrypt / Google Trust Services / DigiCert) yang boleh menerbitkan sertifikat `helvetecha.tech`.
2. **Web Application Firewall (WAF) & OWASP Core Rule Set**
   - Aktifkan Cloudflare Managed Ruleset + OWASP Core Ruleset (SQLi, XSS, LFI/RFI, RCE, Protocol Violation).
   - Aktifkan **Vercel Firewall / Attack Challenge Mode** sebagai lapisan sekunder.
3. **Multi-Layer Rate Limiting & Anti-Brute-Force**
   - **Edge Rate Limit (IP + JA3/JA4 fingerprint + ASN):**
     - `/api/auth/login`, `/api/auth/verify-2fa`, `/api/auth/forgot-password`, `/api/auth/reset-password`: maks `5–10 req / 15 menit` per IP + per email target.
     - `/api/emails/send`, `/api/users/verify-email`: maks `10 req / 10 menit` per user.
     - `/api/cms/upload`: maks `20 req / 10 menit` per user.
     - `/api/emails/inbound`: wajib verifikasi shared secret / HMAC + IP/Worker allowlist.
   - **Bot Protection:** Cloudflare Turnstile (invisible/managed) pada form publik & login sensitif saat terdeteksi anomali.
4. **Host Header & Wildcard Subdomain Hardening**
   - Validasi ketat `Host` header terhadap allowlist domain resmi (`helvetecha.tech`, `office.helvetecha.tech`, dan slug produk valid di database) untuk mencegah **Host Header Injection** & **Cache Poisoning**.

---

### Domain 3 — Authentication, MFA & Session Management (NIST SP 800-63B AAL2/AAL3)
1. **Password Security**
   - Minimum panjang 12 karakter (rekomendasi passphrase hingga 64 karakter), cek terhadap daftar kata sandi bocor (*Have I Been Pwned k-anonymity API*).
   - Hashing menggunakan **Argon2id** atau **bcrypt** cost >= 12 (dikelola Supabase Auth GoTrue).
   - Tidak membatasi karakter khusus atau memotong panjang password secara diam-diam.
2. **Multi-Factor Authentication (MFA / 2FA)**
   - Saat ini aktif: **Email 6-digit OTP** dengan SHA-256 hash terisolasi per `(email, purpose)` + expiry singkat (5–10 menit) + single-use invalidation + batas percobaan salah (maks 5 kali sebelum hangus).
   - Upgrade target AAL3: **TOTP Authenticator App (RFC 6238)** & **Passkeys / WebAuthn (FIDO2)** dengan backup recovery codes terenkripsi sekali pakai.
   - Wajib gunakan **constant-time comparison** (`crypto.timingSafeEqual`) saat memverifikasi kode OTP / token / signature untuk mencegah timing attacks.
3. **Hardened Session & Cookie Architecture**
   - Cookie sesi wajib: `HttpOnly`, `Secure`, `SameSite=Lax` (atau `Strict` untuk aksi sensitif), `Path=/`, prefix `__Host-` di produksi HTTPS.
   - **Single-Device Active Session Enforcement** (sudah diterapkan): login baru membatalkan token sesi perangkat lama + memicu auto-logout dengan peringatan.
   - **Session Rotation:** Regenerasi session ID setiap kali login, verifikasi 2FA, perubahan hak akses, atau perubahan kata sandi.
   - **Idle Timeout + Absolute Timeout:** Misal idle 30–60 menit untuk admin, absolute 24 jam (non-remember) / 7–14 hari (remember me) dengan revocation list server-side.
   - **Mandatory Re-Authentication** sebelum aksi destruktif (ganti password, nonaktifkan 2FA, hapus user Owner, ekspor data massal).
4. **Anti-Account Enumeration**
   - Endpoint `forgot-password` dan `login` harus mengembalikan pesan respons & waktu respons yang seragam agar penyerang tidak dapat memetakan email terdaftar.

---

### Domain 4 — Authorization, RBAC/ABAC & Zero-Trust Access Control
1. **Server-Side Enforcement di Setiap Route (Zero Client Trust)**
   - Setiap route API (`GET/POST/PUT/PATCH/DELETE`) wajib memverifikasi sesi terautentikasi dan role (`Owner`, `Product`, `Market`, `Finance`) di sisi server sebelum mengakses data.
   - Terapkan **Principle of Least Privilege (PoLP)**: pisahkan matriks izin tiap role (misal `Finance` tidak bisa mengubah `team_members` atau `site_settings`; hanya `Owner` yang dapat mengelola user, role, & domain).
2. **PostgreSQL Row Level Security (RLS) Ketat (Supabase)**
   - **WAJIB aktifkan `ENABLE ROW LEVEL SECURITY`** pada **100% tabel** di schema `public`.
   - Tidak boleh ada policy `USING (true)` untuk operasi `INSERT/UPDATE/DELETE` pada tabel internal (`team_members`, `office_emails`, `verification_codes`, `activity_logs`, `site_settings`, dll.).
   - Tabel publik (katalog produk, dokumen publik) hanya boleh `SELECT` publik untuk kolom non-sensitif; seluruh mutasi wajib melalui pengguna terautentikasi dengan klaim role terverifikasi.
   - `SUPABASE_SERVICE_ROLE_KEY` hanya boleh berada di server/Edge Function yang terisolasi ketat, tidak pernah diekspos ke client atau `NEXT_PUBLIC_*`.
3. **Anti-IDOR (BOLA) & Anti-Mass Assignment**
   - Selalu validasi kepemilikan resource pada ID yang diminta (hindari sequential integer ID yang mudah ditebak — gunakan UUIDv4/ULID untuk entitas privat).
   - Gunakan explicit field allowlist (DTO/schema) saat menerima JSON body — jangan pernah meneruskan `await req.json()` mentah ke `.insert()` / `.update()`.
4. **CSRF Protection**
   - Verifikasi header `Origin` / `Referer` terhadap allowlist domain resmi pada semua mutasi `POST/PUT/PATCH/DELETE` berbasis cookie, dikombinasikan dengan `SameSite=Lax/Strict` dan custom header / CSRF token.

---

### Domain 5 — Input Validation, Output Encoding & Injection Prevention
1. **Schema-First Validation (Server & Client)**
   - Validasi ketat tipe, panjang, pola, enum, dan batas array di seluruh API route (rekomendasi: `zod` / `valibot` strict mode yang menolak properti tak dikenal).
2. **SQL Injection Prevention**
   - 100% query melalui parameterized query builder Supabase / RPC dengan parameter terikat; nol string interpolation pada SQL mentah.
3. **XSS & HTML/SVG Sanitization**
   - Hindari `dangerouslySetInnerHTML`. Jika mutlak diperlukan (misal preview HTML email atau logo SVG):
     - Untuk **HTML Email** (`office_emails.body_html`): render dalam `<iframe sandbox="" srcDoc={...}>` tanpa `allow-scripts` + sanitasi server-side (DOMPurify / allowlist tag ketat).
     - Untuk **SVG Brand Logo**: wajib sanitasi ketat (tolak `<script>`, `<foreignObject>`, `on*=` event handlers, `javascript:`, `<image>`, external `url()`, dan verifikasi ulang di server saat `writeSiteCMS`).
4. **SSRF (Server-Side Request Forgery) Prevention**
   - Setiap request keluar dari server (webhook, Vercel API, Mail Gateway, Resend) wajib menggunakan URL host konstan dari environment/allowlist; jangan pernah `fetch()` ke URL yang diinput user mentah tanpa pemblokiran IP privat (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`).

---

### Domain 6 — File Upload & Media Security
1. **Strict Allowlist + Magic-Byte Inspection**
   - Jangan percaya `file.type` (header HTTP mudah dipalsukan). Validasi **ekstensi allowlist + magic bytes (file signature header)** di server (misal PNG `89 50 4E 47`, JPEG `FF D8 FF`, PDF `%PDF-`, WEBP `RIFF....WEBP`, MP4 `ftyp`).
   - Tolak file executable, script, archive berbahaya, dan polyglot files.
   - Pisahkan jalur `.svg` khusus logo brand dengan sanitizer vektor ketat (tidak boleh melalui uploader media umum).
2. **Storage Isolation & Safe Delivery**
   - Rename file menjadi nama aman + random entropy / timestamp, hilangkan path traversal (`../`).
   - Batasi ukuran ketat per tipe (gambar ≤ 8 MB, SVG ≤ 256 KB, dokumen ≤ 25 MB, video ≤ 40 MB) dan kuota total storage.
   - Sajikan dokumen unduhan dengan `Content-Disposition: attachment` dan `X-Content-Type-Options: nosniff`.
   - Untuk skala enterprise: tambahkan pemindaian antivirus/malware asinkron (ClamAV / Cloudflare R2 + scanner) sebelum file dipublikasikan.

---

### Domain 7 — Cryptography & Secrets Management
1. **Data in Transit & at Rest**
   - In-transit: TLS 1.3 penuh (client ↔ Cloudflare ↔ Vercel ↔ Supabase ↔ Resend).
   - At-rest: AES-256 pada Supabase PostgreSQL & Storage; pertimbangkan enkripsi kolom sensitif tambahan (PII / token) via Supabase Vault / KMS (`AES-256-GCM`).
2. **Cryptographic Randomness & Signatures**
   - Selalu gunakan CSPRNG (`crypto.randomInt`, `crypto.randomBytes`, `crypto.getRandomValues`) — dilarang keras memakai `Math.random()` untuk OTP, token, atau session ID.
   - Webhook inbound (`Cloudflare Mail Gateway -> /api/emails/inbound`) gunakan **HMAC-SHA256 signature** atas `timestamp + rawBody` dengan replay-window ≤ 5 menit + `timingSafeEqual`.
3. **Zero-Secrets Hygiene & Rotation**
   - `.env.local` wajib di `.gitignore`, tidak pernah di-commit, tidak pernah dicetak di log/error response.
   - Aktifkan **GitHub Secret Scanning + Push Protection** (mencegah commit kunci API secara tak sengaja).
   - Jadwal rotasi kunci berkala setiap **90 hari** (atau instan jika staf keluar / dicurigai bocor): `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `VERCEL_API_TOKEN`, `CLOUDFLARE_MAIL_GATEWAY_SECRET`, `EMAIL_INBOUND_SECRET`.
   - Gunakan token scoped (least-privilege) dengan tanggal kedaluwarsa (bukan token global permanen).

---

### Domain 8 — Email Security & Anti-Spoofing (`helvetecha.tech`)
1. **SPF (Sender Policy Framework):** Hanya izinkan pengirim resmi (Resend / Cloudflare) dan akhiri dengan **`-all`** (hard fail), bukan `~all` saat sudah stabil.
2. **DKIM (DomainKeys Identified Mail):** Kunci RSA 2048-bit (atau Ed25519) aktif untuk setiap penyedia pengirim, rotasi berkala.
3. **DMARC:** Tingkatkan bertahap dari `p=none` → `p=quarantine` → **`p=reject; pct=100; adkim=s; aspf=s`** dengan alamat pelaporan `rua=` & `ruf=` terpantau.
4. **MTA-STS & TLS-RPT:** Publikasikan kebijakan MTA-STS (`https://mta-sts.helvetecha.tech/.well-known/mta-sts.txt`) untuk memaksa enkripsi TLS pada pengiriman email masuk dan mencegah downgrade attack.
5. **BIMI (Opsional Brand Trust):** Pasang logo SVG Tiny PS + VMC setelah DMARC `p=reject` aktif agar logo Helvetecha muncul terverifikasi di kotak masuk klien B2B.

---

### Domain 9 — Database, Privacy (UU PDP) & Business Continuity
1. **Database Hardening (Supabase PostgreSQL)**
   - Audit Supabase Security Advisors (`get_advisors` security & performance) rutin setiap rilis.
   - Pastikan fungsi SQL (`SECURITY DEFINER`) selalu menyetel `SET search_path = public, pg_temp` untuk mencegah search-path hijacking.
   - Pisahkan lingkungan **Development / Staging / Production** pada project Supabase berbeda (jangan pernah uji coba destruktif di DB produksi).
2. **Backup, PITR & Disaster Recovery**
   - Aktifkan **Point-in-Time Recovery (PITR)** dan backup terenkripsi harian lintas zona.
   - Lakukan uji restore (*DR Drill*) minimal 1× setiap 6 bulan dengan target **RPO ≤ 15 menit** dan **RTO ≤ 2 jam**.
3. **Kepatuhan UU PDP No. 27/2022**
   - Minimisasi pengumpulan PII, kebijakan retensi & penghapusan data otomatis (misal kode OTP kadaluarsa dihapus berkala, log audit disimpan sesuai retensi hukum).
   - Mekanisme layanan hak subjek data (akses, perbaikan, penghapusan, penarikan persetujuan) terdokumentasi di halaman `/privacy`.

---

### Domain 10 — Software Supply Chain & CI/CD Security (SLSA)
1. **Dependency & SBOM Management**
   - Selalu gunakan `package-lock.json` dengan `npm ci` di CI/CD.
   - Aktifkan **GitHub Dependabot Security Alerts + Automated PR**, serta audit rutin (`npm audit --audit-level=high`, `Socket.dev` / `OSSF Scorecard` untuk mendeteksi typo-squatting & maintainer takeover).
   - Hasilkan **SBOM (CycloneDX / SPDX)** pada setiap rilis produksi besar untuk transparansi klien enterprise.
2. **Repository & Build Integrity**
   - Aktifkan **Branch Protection** pada `main`: wajib PR review, wajib CI lulus (`test`, `tsc`, `lint`, `build`), larang force-push & penghapusan branch.
   - Wajibkan **2FA pada akun GitHub, Vercel, Cloudflare, Supabase, & Resend** milik seluruh engineer/owner.
   - Gunakan **Signed Commits (GPG / SSH signing)** dan pin seluruh GitHub Actions ke full commit SHA (bukan tag mutable `@v4`).

---

### Domain 11 — Observability, Audit Trail & Incident Response
1. **Tamper-Evident Security Audit Logging**
   - Catat seluruh peristiwa keamanan penting (append-only, tidak bisa dihapus user biasa):
     - Login berhasil/gagal, 2FA berhasil/gagal, reset password, perubahan password, auto-logout single-device.
     - Pembuatan/perubahan/penghapusan user & perubahan role.
     - Perubahan konten CMS, legal docs, domain, dan pengiriman email keluar.
   - **Larangan Mutlak di Log:** Jangan pernah mencatat password, hash password, OTP mentah, token sesi, cookie, atau API key ke stdout/Sentry/DB log.
2. **Real-Time Alerting & Anomali**
   - Peringatan otomatis (email/Slack/Telegram) jika terjadi: lonjakan HTTP `401/403/429/5xx`, kegagalan login berulang ke akun `Owner`, perubahan DNS/domain tak terduga, atau error webhook inbound.
3. **Incident Response Playbook (NIST SP 800-61)**
   - **P1 (Critical — Kebocoran Data / Takeover Akun / RCE):** Respons < 15 menit → Isolasi & revoke seluruh sesi + rotasi semua secrets → Investigasi forensik log → Patch & verifikasi → Notifikasi wajib ke pihak terdampak & otoritas maksimal **3×24 jam (72 jam)** sesuai UU PDP → Post-mortem tanpa menyalahkan (*blameless RCA*).
   - **P2 (High — Kerentanan Tanpa Eksploitasi Aktif / Downtime Parsial):** Mitigasi < 4 jam, patch < 24 jam.
   - **P3 (Medium/Low — Hardening / Misconfig Minor):** Jadwalkan dalam sprint berjalan (< 7 hari).

---

### Domain 12 — Security Testing & Roadmap Penerapan Helvetecha

#### A. Siklus Pengujian Keamanan Wajib
1. **SAST (Static Application Security Testing):** ESLint security rules, TypeScript strict, Semgrep / CodeQL di setiap Pull Request.
2. **SCA (Software Composition Analysis):** Pemindaian CVE dependensi otomatis (`npm audit` / Dependabot / Snyk).
3. **DAST (Dynamic Testing):** OWASP ZAP / Nuclei pada staging URL sebelum rilis mayor.
4. **Manual Penetration Testing & Red-Team:** Uji penetrasi independen 1× setahun (atau sebelum peluncuran lini produk enterprise baru) mencakup auth bypass, IDOR, RLS escape, SSRF, XSS, & business logic abuse.
5. **Security.txt (RFC 9116):** Publikasikan `/.well-known/security.txt` untuk jalur pelaporan kerentanan bertanggung jawab (*Responsible Disclosure / VDP*).

#### B. Matriks Kesiapan Arsitektur Helvetecha (Baseline Saat Ini vs Target Hardening)

| Kontrol Keamanan | Status Saat Ini | Target Peningkatan Berikutnya |
|---|---|---|
| Clean Architecture Layer Isolation + Automated Boundary Tests | Aktif (`31+ unit tests`) | Tambahkan security regression tests (auth, RBAC, CSRF, header) |
| Email 2FA OTP + Pemisahan Forgot Password + Single-Device Session | Aktif | Tambah Rate Limit per IP/email (Upstash Redis / Cloudflare WAF) & opsi Passkey/TOTP |
| Custom Domain HTTPS + Wildcard Subdomain + Cloudflare Mail Gateway | Aktif | Aktifkan HSTS Preload, CAA DNS, DNSSEC, DMARC `p=reject`, & HMAC timestamp replay protection |
| SVG Brand Logo Strict XSS Sanitizer & Transparent Enforcer | Aktif (`brand-logo.service.ts`) | Pertahankan zero-SVG pada general uploader + tambahkan magic-byte inspection untuk PNG/PDF/MP4 |
| HTTP Security Headers (`CSP`, `HSTS`, `COOP`, `Permissions-Policy`, `X-Powered-By: false`) | Siap diterapkan | Terapkan di `next.config.ts` & `proxy.ts` pada fase Security Hardening |
| Role Enforcement (`Owner`, `Product`, `Market`, `Finance`) | Role terdaftar | Terapkan matriks RBAC granular per endpoint API + verifikasi ulang seluruh Supabase RLS policies |
| HTML Email Viewer Sandboxing | Aktif di Office Email | Pastikan render `bodyHtml` di `<iframe sandbox="">` + sanitasi server-side |
| Responsible Disclosure (`/.well-known/security.txt`) | Belum | Tambahkan saat fase Security Hardening |

---

*Arsip ini disusun sebagai referensi induk keamanan PT Helvetecha Digital Solusi dan siap dieksekusi bertahap pada fase Hardening setelah optimasi performa/load selesai.*
