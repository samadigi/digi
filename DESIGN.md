# SAMA DIGI LMS Design Direction

## Identity & Mood
- **Product:** SAMA DIGI LMS, portal pembelajaran tertutup dan direktori tools digital khusus member SAMA DIGI.
- **Character:** Studio editorial digital yang presisi, tenang, dan terstruktur. Bukan template SaaS generik dengan grid latar belakang atau efek glow di mana-mana.
- **Dials:** `ENERGY 2` · `RHYTHM 3` · `MOTION 2`

## Palette (3 Core + 1 Deliberate Accent)
- **Black Ground:** `#060911` (latar utama matte)
- **Dark Navy Surface:** `#0D1528` (permukaan kartu/panel utama), `#121D36` (permukaan hover/terangkat)
- **White Ink:** `#F4F7FB` (teks utama, rasio 18.53:1), `#A8B6CE` (teks sekunder, rasio 8.87:1), `#8A9BB8` (label pendukung, rasio 6.46:1)
- **Interactive Border:** `#526A99` (batas input & kontrol interaktif, rasio 3.36:1 memenuhi WCAG 1.4.11)
- **Structural Hairline:** `#1D2A44` (pemisah struktural non-interaktif)
- **Deliberate Accent (Neon Blue):** `#19B5FE` (dipakai khusus pada CTA utama, penanda navigasi aktif, dan focus ring; rasio 8.61:1 dengan `#060911`).

## Typography
- **Display / Headings:** `Bricolage Grotesque` (karakter arsitektural yang kuat untuk judul dan penomoran editorial)
- **Body / UI:** `Plus Jakarta Sans` (keterbacaan tinggi untuk bahasa Indonesia di desktop dan ponsel)
- **Code / HTML Editor:** `IBM Plex Mono` (khusus mode HTML View editor materi dan penanda teknis)

## Purpose-Gate Decisions
- **Dark Theme (R-21):** Dipilih langsung sesuai identitas warna resmi SAMA DIGI (Dark Navy, Black, Neon Blue, White) dan fokus menonton video tutorial.
- **No Glow / No Background Grid / No Eyebrow Pill (R-07, R-09, R-13):** Dihapus sepenuhnya agar fokus tertuju pada tipografi, hierarki konten, dan pratinjau produk nyata.
- **App Shell (R-24, R-39):** Navigasi workspace dapat dilipat di desktop (`aria-expanded`) dan menjadi drawer di ponsel dengan dukungan tombol `Escape`.
