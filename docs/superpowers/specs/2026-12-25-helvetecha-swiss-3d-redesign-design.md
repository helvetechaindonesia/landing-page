# Design Spec: Helvetecha Light Swiss Editorial & Minimalist 3D Redesign

**Date:** 2026-12-25  
**Project:** Helvetecha (`f:/projek/helvetecha/helvetecha`)  
**Status:** Draft — Pending User Approval

---

## 1. Intent & Why

Helvetecha needs to communicate immediately—within the first 5 seconds—that it is a mature, grounded **boutique business consultancy and systems engineering studio** (*konsultan bisnis + software house spesialis sistem*), rather than a mysterious dark-mode tech agency, crypto project, or noisy SaaS startup.

The overhaul aligns the visual interface with Helvetecha's **Born Perfected** DNA:
- **Light Mode / Swiss Editorial:** Warm off-white surfaces, architectural hairline grids, generous whitespace, and crisp typography communicate openness, honesty, precision, and *silent luxury* that build immediate trust with B2B decision makers.
- **Ultra-Minimalist 3D:** Helvetecha's core strength is simplifying complex systems. Any 3D treatment must act purely as a subtle tactile/spatial accent—depth, soft studio lighting, micro-tilt, and refined geometric clarity—never cartoonish dioramas, AI/robot clichés, or architectural/construction imagery.
- **Zero-Friction Navigation (3 Menus Only):** Decision makers do not have time to hunt through deep menus or click past splash gates. Three confident card buttons (**Produk**, **Pemesanan**, **Dokumentasi**) inside a single scroll-free desktop canvas guide visitors straight to clarity and dialogue.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
1. **Light Visual Atmosphere:** Transition the entire public landing experience and linked legal/public views to a refined Light Swiss Editorial palette while keeping the exact brand identity (`helvetecha.`, emerald/teal brand accents, and existing copywriting).
2. **True One-Page Desktop Experience:** On desktop (`>= 1024px`), `/` fits strictly inside `100dvh` with **zero vertical scrolling** across standard business screens (`1280×720`, `1366×768`, `1440×900`, `1920×1080`).
3. **Exactly 3 Card Button Menus:** Replace the legacy 3 menus (*Layanan*, *Kapasitas Proyek*, *Sistem Pemesanan*) with **Produk**, **Pemesanan**, and **Dokumentasi**, mapped cleanly to existing repository content.
4. **Modern Minimalist 3D & GSAP Micro-Interactions:** Implement tactile CSS 3D surface cards (subtle cursor-reactive tilt, layered studio shadows, specular border sheen) plus a refined minimalist 3D geometric prism centerpiece in the hero, orchestrated with GSAP animations.
5. **Frictionless Content Exploration:** Clicking any of the 3 cards opens a spacious **Light Editorial Sheet Overlay** (with GSAP entrance/exit, `ESC` dismiss, and direct cross-tab switching between the 3 pillars) without leaving the one-page shell.
6. **Responsive Mobile Continuity:** On mobile and tablet (`< 1024px`), maintain the exact Light Swiss Editorial + Tactile 3D visual language with comfortable natural vertical flow (no cramped micro-fonts or clipped elements).

### Non-Goals
- Modifying `/dashboard` CMS pages, Supabase tables, or database seed scripts.
- Rewriting core brand copywriting from scratch.
- Introducing WebGL/Three.js scenes or custom 3D model pipelines.
- Adding backend booking forms, authentication, or e-commerce checkout flows (WhatsApp remains the consultation channel).

### Anti-Goals (Failure Conditions)
- Any remaining dark-mode backdrop or `prefers-color-scheme: dark` override forcing dark surfaces on `/`.
- Vertical scrollbars appearing on `/` at standard desktop resolutions (`>= 1280×720`).
- Keeping the legacy "Jelajahi Portal" splash cover page (adds friction against the 5-second trust goal).
- Playful 3D toys/dioramas, glowing neon crypto blobs, AI/robot motifs, or contractor/architecture visuals.
- Adding extra top-level menus beyond the 3 core card buttons.

---

## 3. Constraints & Technical Baseline

- **Framework:** Next.js `16.2.2` (App Router), React `19.2.4`, TypeScript `5`, Tailwind CSS `v4`, `lucide-react`.
- **New Dependency:** `gsap` (lightweight animation engine for Swiss editorial entrances, smooth 3D pointer tilt via `gsap.quickTo`, and overlay sheet transitions).
- **Accessibility & Performance:**
  - Respect `prefers-reduced-motion: reduce` (disable continuous ambient motion and pointer tilt when enabled).
  - Ensure WCAG AA+ text contrast on light surfaces (use deep ink `#18181B` / `#52525B` and deep brand emerald `#059669` / `#047857` for text on white/off-white backgrounds, reserving brighter `#10B981` / `#34D399` for thin highlights and light refractions).
  - Keep `npm run lint` and `npm run build` clean with zero errors.
- **Preserved Brand Copy (Verbatim):**
  - Logo: `helvetecha.` (`helve` in dark ink + `techa` in brand emerald + `.`)
  - Legal Name: `PT Helvetecha Digital Solusi`
  - Eyebrow Badge: `Premium Digital Creator & Architect`
  - Main Headline: `Spesialis Perancang Sistem dan Pertumbuhan Bisnis`
  - Subtitle: `Kami mendedikasikan presisi teknis dan ketajaman kreatif untuk melahirkan sistem operasional digital kelas dunia untuk bisnis Anda.`
  - Slogan: `"i don't think you are more perfect than helvetecha"`
  - WhatsApp Consultation Link: `https://wa.me/6281234567890` with existing Indonesian greeting copy.

---

## 4. Approaches Considered

| Approach | Summary | Trade-Offs | Decision |
| :--- | :--- | :--- | :--- |
| **A. Swiss Editorial + Tactile 3D UI (CSS 3D + GSAP)** | Warm off-white Swiss hairline grid inside `100dvh`, tactile 3D surface cards with GSAP pointer tilt & studio depth, minimalist frosted-glass CSS 3D prism centerpiece, and spacious Light Editorial Sheet overlays for detail views. | Instant load, 60fps across standard corporate laptops, zero risk of looking noisy/gimmicky, faithful to *silent luxury*. Spatial 3D rather than full WebGL mesh rendering. | **Selected** |
| **B. Swiss Editorial + WebGL 3D Object (Three.js + GSAP)** | Same Swiss Editorial layout and overlays, but replaces the hero accent with a live Three.js/R3F rendered ceramic/glass 3D sculpture. | Authentic real-time PBR reflections, but adds heavy WebGL bundle weight and potential GPU lag on standard B2B laptops. | Rejected |
| **C. In-Place Morphing Bento Stage (No Overlay)** | Clicking one of the 3 cards morphs it in-place inside the `100dvh` grid using GSAP FLIP while shrinking the other two into a side dock. | Ultra-modern transition, but severely constrains vertical reading space for multi-item content (5 principles + 5 workflow steps + case studies), causing cramped inner scroll areas. | Rejected |

---

## 5. Architecture & Detailed Design (Decided Calls)

### 5.1 Visual System & Design Tokens
- **Canvas Background:** `#F7F7F5` (warm Swiss alabaster) with faint architectural grid hairlines (`#E4E4E7` / `rgba(24, 24, 27, 0.07)`).
- **Elevated 3D Card Surface:** Pure `#FFFFFF` with multi-layered studio shadows, crisp `1px` border (`#E4E4E7`), subtle inner top specular highlight, and emerald hover accent (`#10B981`).
- **Ink Hierarchy:**
  - Primary Ink: `#18181B` (Zinc 900)
  - Secondary Ink: `#52525B` (Zinc 600)
  - Muted Metadata: `#71717A` (Zinc 500)
- **Brand Emerald Accent:**
  - Text / Labels / Active indicators: `#059669` (Emerald 600) / `#047857` (Emerald 700)
  - Structural glow / 3D refraction / Hover rim: `#10B981` (Emerald 500) & `#0D9488` (Teal 600)
- **Typography:** `Inter` for editorial headlines and body copy (tight display tracking `-0.035em`), paired with `JetBrains Mono` (via `next/font/google`) for Swiss indices (`01`, `02`, `03`, `ESC`, step numbers).

### 5.2 Desktop One-Page Layout (`/` — Strictly `100dvh`, Zero Scroll)
Implemented with a full-viewport Swiss frame (`lg:h-dvh lg:overflow-hidden`) structured into 4 deterministic rows (`grid-rows-[auto_1fr_auto_auto]`):

1. **Top Editorial Bar:**
   - Left: `helvetecha.` wordmark + vertical hairline divider + `PT Helvetecha Digital Solusi`.
   - Right: Subtle availability/identity indicator + refined pill CTA (`Konsultasi` → WhatsApp) in dark ink (`#18181B`) transitioning to emerald on hover.
2. **Hero Stage (Asymmetric 12-Column Split — 7 cols Copy / 5 cols 3D Spatial Centerpiece):**
   - **Left Column (Editorial Copy):**
     - Monospace/uppercase eyebrow: `PREMIUM DIGITAL CREATOR & ARCHITECT` with emerald precision dot.
     - H1 Display: `Spesialis Perancang Sistem dan Pertumbuhan Bisnis` (`Bisnis` rendered with crisp emerald-to-teal accent).
     - Subtitle paragraph kept tight and legible (`max-w-xl`).
     - Minimal 3-point discipline line (`Konsultasi Bisnis` · `Rekayasa Sistem` · `Ekosistem Digital`) separated by hairlines.
   - **Right Column (Minimalist 3D Spatial Prism):**
     - A serene, ultra-minimalist **layered frosted-glass & ceramic modular plane assembly** built with CSS `preserve-3d` and driven smoothly by GSAP pointer tracking (`±8deg` range).
     - Represents *structured system layers* (Data · Engine · Interface) using translucent white plates, hairline coordinate ticks, soft elevation shadows, and a subtle emerald core plane—communicating precision engineering without any toy, robot, or building imagery.
3. **3 Tactile 3D Card Button Menu Dock (`grid-cols-3`):**
   - **Card `01` — Produk**
     - Subtitle: *"Layanan perancangan sistem, strategi visual, acara, dan ekosistem produk digital siap pakai."*
     - Action: Opens Sheet `produk`.
   - **Card `02` — Pemesanan**
     - Subtitle: *"Transparansi alur kerja 5 tahap, prinsip & etika kemitraan, serta jalur konsultasi."*
     - Action: Opens Sheet `pemesanan`.
   - **Card `03` — Dokumentasi**
     - Subtitle: *"Rekam jejak studi kasus proyek, mitra strategis, profil perusahaan, dan legalitas."*
     - Action: Opens Sheet `dokumentasi`.
   - **Tactile 3D Behavior:**
     - Real perspective container (`perspective: 1000px`), smooth GSAP `quickTo` subtle 3D tilt (`±4deg`), cursor-following soft studio sheen overlay, crisp elevation lift on hover, subtle emerald hairline indicator, and smooth arrow motion.
4. **Micro Footer Bar:**
   - Left: Italicized slogan `"i don't think you are more perfect than helvetecha"`.
   - Right: `© {year} PT Helvetecha Digital Solusi` · `Privasi` (`/privacy`) · `Ketentuan` (`/terms`).

### 5.3 Light Editorial Sheet Overlays (Content Mapping)
Clicking any card opens a full-viewport Light Editorial Sheet (`fixed inset-0 z-50 bg-[#F7F7F5]/95 backdrop-blur-xl`) animated cleanly with GSAP:
- **Sticky Sheet Top Bar:**
  - Left: `helvetecha.` mark + inline segmented switcher (`01 Produk` | `02 Pemesanan` | `03 Dokumentasi`) so visitors can move smoothly across all 3 pillars without closing.
  - Right: `Kembali` button with `ESC` keyboard shortcut badge.
- **Sheet `01 · Produk`:**
  - Clean tab toggle:
    - **Layanan Utama** (3 pillars from legacy `ServicesSection`: *Pembuatan Sistem & Mesin Digital*, *Perancangan Visual & Strategi Pemasaran*, *Manajemen Acara & Pergerakan*, with all existing descriptions and bullet features).
    - **Ekosistem Produk** (3 digital products merging imagery `/images/prod_*.png`, pricing, and descriptions from `FeaturedProducts` with the 4 technical stack features per product from `components/product/product.tsx`: *Aura Commerce UI*, *Nexus Admin Dashboard*, *Epsilon DB Boilerplate*). Replace any dead `#` links with clean inquiry actions (WhatsApp or switching to `02 Pemesanan`).
  - Bottom subtle consultation prompt linking to `02 Pemesanan` or WhatsApp.
- **Sheet `02 · Pemesanan`:**
  - **Alur Kerja (5 Stages):** Clean Swiss horizontal step rail (`01 Diskusi & Pitching`, `02 Kesepakatan`, `03 Eksekusi`, `04 Pengaplikasian`, `05 Pengembangan`).
  - **Prinsip & Etika Kemitraan:** All 5 existing principles (*Berbasis Kemitraan*, *Harga berbasis Kebutuhan*, *Hak Cipta & Orisinalitas*, *Fleksibilitas Pembiayaan*, *Publikasi Kemitraan*) rendered in an airy 2/3-column Swiss card grid with subtle tactile hover lift (omit legacy broken `/images/principle_*.jpg` references that do not exist in `public/images/`).
  - **Direct Dialogue Card:** Grounded executive WhatsApp CTA block (`Mulai Diskusi Proyek`) with direct link.
- **Sheet `03 · Dokumentasi`:**
  - Clean internal sections / tab filter:
    - **Studi Kasus:** All 3 existing case studies (`Aura Commerce Ecosystem`, `Nexus Data Dashboard`, `Epsilon Marketing Campaign`) with light-framed `/images/proj_*.png` previews and clean metadata badges (replace legacy dead `href="#"` links with a clean "Diskusikan Proyek Serupa" action or inquiry link).
    - **Mitra Strategis:** Clean Swiss editorial grid of the 7 partners (`Acme Corp`, `Vertex Labs`, `Pulse Digital`, `NovaTech`, `Orbit Studio`, `Forge Inc`, `Helix Systems`) styled in restrained monochrome + emerald hover accents.
    - **Profil & Legalitas:** Existing company profile & Visi/Misi of `PT Helvetecha Digital Solusi` plus links to `/privacy` and `/terms`.
- **Overlay Lifecycle & Scroll-Lock Safety (Builder Call):**
  - `EditorialSheet` must always restore `document.body.style.overflow` inside its `useEffect` cleanup on unmount so navigating from Sheet `03 · Dokumentasi` to `/privacy` or `/terms` never leaves scroll locked.

### 5.4 Global Shell & Supporting Route Alignment (Builder Calls)
- [app/layout.tsx](file:///f:/projek/helvetecha/helvetecha/app/layout.tsx): Load `Inter` (`variable: '--font-inter'`) and `JetBrains_Mono` (`variable: '--font-jetbrains-mono'`) attached to `<html>`, set light alabaster base `#F7F7F5` and `#18181B` text, use `min-h-dvh` wrapper (preventing desktop `vh`/`dvh` scrollbar mismatches), and update legacy page metadata title/description to match Helvetecha's consultancy positioning (`PT Helvetecha Digital Solusi — Spesialis Perancang Sistem dan Pertumbuhan Bisnis`).
- [app/globals.css](file:///f:/projek/helvetecha/helvetecha/app/globals.css): Map `@theme inline` `--font-sans` and `--font-mono` to `var(--font-inter)` and `var(--font-jetbrains-mono)`, remove the broken unlayered `body { font-family: Arial... }` and `@media (prefers-color-scheme: dark)` overrides that defeated Tailwind v4 utilities, place base defaults inside `@layer base`, and define light Swiss Editorial grid, tactile 3D surface utilities, and `prefers-reduced-motion` safeguards.
- [components/hero/parallax-bg.tsx](file:///f:/projek/helvetecha/helvetecha/components/hero/parallax-bg.tsx): Refactor into an ultra-subtle light studio ambient vignette + fine Swiss coordinate grid layer (no glowing neon orbs or floating glass balls).
- [components/layout/navbar.tsx](file:///f:/projek/helvetecha/helvetecha/components/layout/navbar.tsx): `/` renders its own Top Editorial Bar inside the `100dvh` grid; restyle shared `Navbar` for secondary routes (`/privacy`, `/terms`, `/product`, `/projects`, `/services`) with crisp light surface/dark ink, replace the dead `About Us` button (when `onNav` is omitted) with a real `<Link href="/">Beranda</Link>`, and keep the WhatsApp `Konsultasi` CTA.
- [app/privacy/page.tsx](file:///f:/projek/helvetecha/helvetecha/app/privacy/page.tsx), [app/terms/page.tsx](file:///f:/projek/helvetecha/helvetecha/app/terms/page.tsx), [components/legal/legal.tsx](file:///f:/projek/helvetecha/helvetecha/components/legal/legal.tsx), and [components/legal/t-a-c.tsx](file:///f:/projek/helvetecha/helvetecha/components/legal/t-a-c.tsx): Add centered Swiss container spacing (`max-w-4xl mx-auto px-6 pt-28 pb-16`), a back-to-home link, `#F7F7F5` canvas alignment, and swap legacy blue accents (`bg-blue-50`, `text-blue-600`) to Helvetecha brand emerald (`emerald-50`, `emerald-700`) so clicking legal links from `/` feels seamlessly integrated. Note: `/dashboard` stays self-contained dark and untouched.

### 5.5 Responsive Strategy (`< 1024px`)
- Below `1024px`, release the `overflow-hidden` lock to natural vertical flow (`min-h-dvh`) so mobile/tablet visitors get spacious typography, clean stacked Hero → 3 Tactile 3D Menu Cards → Compact Footer, and full-screen scrollable editorial sheets with sticky back bar.

---

## 6. Builder's Calls (Left to Implementation)
- Exact CSS 3D layer z-depths, shadow blur radii, and GSAP timeline durations/easings (e.g., `power3.out` / `expo.out` for crisp Swiss motion).
- Fluid `clamp()` typography sizing so `1280×720` and `1920×1080` desktop viewports both fit `100dvh` comfortably with balanced whitespace.
- Clean component modularization under `components/` (e.g., `TactileCard3D`, `SpatialPrism3D`, `EditorialSheet`, and light-themed `ProductsSheet`, `OrderingSheet`, `DocumentationSheet`).
- Post-build browser verification on desktop (`1440×900` and `1280×720`) to verify zero vertical overflow, plus mobile (`390×844`) and interactive sheet verification.
