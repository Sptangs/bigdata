# PRD — OjolIQ: Futuristic 3D Big Data Analytics Dashboard

Dokumen ini dibuat untuk dipakai sebagai prompt utama di Google Antigravity. Baca seluruh dokumen sebelum menulis kode. Kerjakan per fase (bagian 12) dan berhenti di akhir tiap fase untuk verifikasi.

## 1. Tujuan
Dashboard analitik web untuk dataset transaksi ojol Pontianak (1.017 baris) yang menampilkan: alur data dari mentah ke bersih, analisis eksploratif, hasil tiga model machine learning, dan penjelajah prediksi. Prioritas: (1) data akurat, (2) informasi mudah dipahami, (3) visual 3D bermakna, (4) motion halus, (5) tampilan profesional, (6) performa baik. Jangan korbankan akurasi data demi estetika.

## 2. Aturan referensi
`https://dashboardbigdata.vercel.app/` hanya referensi **isi dan alur informasi** (dataset → analisis → preprocessing → model → perbandingan → prediksi). Jangan tiru layout, warna, tipografi, atau komponen visualnya. Identitas visual dibuat baru dari nol sesuai bagian 6.

## 3. Tech stack (versi dikunci)
| Lapisan | Pilihan |
|---|---|
| Runtime & paket | Node 20 LTS, pnpm 9 |
| Build | Vite 5, `@vitejs/plugin-react-swc` |
| Framework | React 18.3 + TypeScript 5 (`strict: true`) |
| Routing | `react-router-dom` 6 (`HashRouter`, route di-lazy-load) |
| Styling | Tailwind CSS 3.4, `clsx`, `tailwind-merge`, CSS variables untuk token warna |
| Komponen aksesibel | Radix UI (`dialog`, `tooltip`, `select`, `tabs`) |
| Ikon & font | `lucide-react`, `@fontsource/inter`, `@fontsource/space-grotesk` (self-host, tanpa CDN) |
| State | `zustand` (filter, halaman aktif, status dataset) |
| Data | `papaparse` (parse CSV), `zod` (validasi skema baris), `@tanstack/react-table` + `@tanstack/react-virtual` (tabel besar) |
| Grafik 2D | `recharts` 2 |
| 3D | `three`, `@react-three/fiber` 8, `@react-three/drei` 9, `@react-three/postprocessing` (bloom tipis, opsional) |
| Motion graphics | `framer-motion` 11, `gsap` 3 + `@gsap/react` + ScrollTrigger, `lottie-react` (animasi loading/sukses), SVG `animateMotion` untuk alur data |
| Smooth scroll (opsional) | `lenis` |
| Kualitas | ESLint, Prettier, Vitest + Testing Library, Playwright (smoke test 11 halaman) |
| Deploy | Vercel (static build, `vite build`) |

Catatan kompatibilitas: R3F 8 dan drei 9 dipakai karena kompatibel dengan React 18. Jangan upgrade ke React 19 tanpa memakai R3F 9 / drei 10.

## 4. Sumber data (berkas sudah disiapkan)
Letakkan di `public/data/`:

| Berkas | Isi |
|---|---|
| `dummy-transaksi-ojol-need-clean-selected-columns.csv` | Data **mentah**, 1.017 baris, kolom: id, date, mode, from_alamat, from_kelurahan, from_kecamatan, from_latlng, to_alamat, to_kelurahan, to_kecamatan |
| `ojol_clean.csv` | Data **bersih**, 18 kolom: id, tanggal, order_start, order_end, durasi_menit, mode, jam_order, hari_order, from_alamat, from_kelurahan, from_kecamatan, from_lat, from_lng, to_alamat, to_kelurahan, to_kecamatan, antar_kecamatan, label_transport |
| `ojol_clean_with_predictions.csv` | Data bersih + p_tf, pred_tf, p_rf, pred_rf, p_lr, pred_lr, t_tf, t_rf, t_lr, votes, agree |
| `evaluasi_perbandingan_model.csv` | model, akurasi_test, roc_auc_test, rmse, r2 |
| `hasil_prediksi_tensorflow_spark.csv`, `hasil_prediksi_random_forest.csv`, `hasil_prediksi_regression.csv` | id, mode, from_kecamatan, to_kecamatan, jam_order, hari_order, probabilitas, prediksi |

Fakta data yang harus ditampilkan apa adanya:
- Rentang waktu 2018-09-10 s/d 2019-03-09. Mode: BIKE 325, FOOD 265, CAR 242, SHOP 185.
- 6 kecamatan Pontianak. Kecamatan asal terbanyak: Pontianak Kota (284).
- Target klasifikasi: `TRANSPORT` vs `NON-TRANSPORT`. Pada data, TRANSPORT konsisten dengan mode BIKE/CAR (label_transport = 1 untuk BIKE dan CAR). Beri catatan ini di UI sebagai kesimpulan dari data prediksi.
- Evaluasi test: TensorFlow akurasi 0,6029 / AUC 0,6211; Random Forest 0,6029 / 0,6084; Logistic Regression 0,5882 / 0,5975 (RMSE 0,4885, R² 0,0322).
- Akurasi pada seluruh data: RF 88,8%, TF 61,4%, LR 58,1%. RF jauh lebih tinggi karena mencakup data latih. Wajib tampilkan catatan overfitting dan jangan menyebut RF "terbaik" berdasarkan angka ini.
- Ketiga model sepakat pada 566 dari 1.017 baris (55,7%). Sebaran suara TRANSPORT: 0 model 177, 1 model 181, 2 model 270, 3 model 389.

## 5. Aturan data cleaning (acuan implementasi dan dokumentasi)
1. `date` berformat `"mulai s/d selesai"`. Pisahkan jadi order_start dan order_end. Satu nilai akhir `1900/01/00 00:00` tidak valid → kosong.
2. `from_latlng` memakai koma desimal (`"-0,0303277,109,297753"`) → lat −0.0303277, lng 109.297753.
3. 58 koordinat tidak bisa di-parse dan 12 berada di luar Pontianak (lintang < −0,1 atau bujur < 109,25). Simpan di CSV, jangan gambar di peta 3D, dan tampilkan jumlahnya di UI.
4. 3 `to_alamat` kosong → `TIDAK DIKETAHUI`. Rapikan spasi ganda. Mode dan kecamatan di-trim dan huruf besar.
5. Turunan: jam_order, hari_order (0 = Senin), tanggal, durasi_menit, antar_kecamatan, label_transport.
6. Tidak ada baris yang dibuang. Pertahankan 1.017 baris.

## 6. Sistem desain
- Tema gelap. Background `#080B16`, `#0D1425`, surface `#111A2E`, glass `rgba(255,255,255,.05)` dengan border tipis dan blur.
- Aksen: Electric Blue `#3B82F6`, Neon Cyan `#22D3EE`, Teal `#14B8A6`, Amber `#F59E0B` (kelas NON-TRANSPORT dan sorotan), Success `#34D399`, Danger `#F87171`.
- **Dilarang memakai ungu, violet, indigo, magenta, atau pink** di komponen, gradient, glow, maupun grafik.
- Font: Space Grotesk (heading), Inter (data dan UI). Gradient secukupnya (biru ke cyan), neon tidak berlebihan.
- Setiap elemen interaktif punya status hover, click, focus, loading, success, error.
- Desktop-first, tetap responsif (sidebar menjadi bar horizontal di layar sempit).

## 7. Halaman dan navigasi
Sidebar berisi 11 menu. Topbar berisi search, notifikasi, status dataset, dan kontrol tema bila perlu.

1. **Overview** — hero 3D, KPI (jumlah transaksi, kecamatan, AUC terbaik, kesepakatan model), distribusi mode.
2. **Raw Dataset** — tabel data mentah, paginasi, pencarian, filter mode.
3. **Data Analysis** — distribusi mode, kecamatan asal/tujuan, rute asal → tujuan teratas, transaksi per jam, per hari, per tanggal.
4. **Data Preprocessing** — langkah cleaning (bagian 5) dengan jumlah baris terdampak, perbandingan mentah vs bersih berdampingan.
5. **Processed Dataset** — tabel data bersih + unduh CSV.
6. **TensorFlow** — metrik, distribusi probabilitas, prediksi.
7. **Random Forest** — sama, plus catatan overfitting.
8. **Logistic Regression** — sama, plus RMSE dan R².
9. **Model Comparison** — tabel metrik test, akurasi seluruh data, akurasi per mode, kesepakatan model.
10. **Prediction Explorer** — filter mode dan kesepakatan, tabel probabilitas per model, baris model berbeda pendapat disorot.
11. **Reports** — ringkasan temuan dan ekspor.

Variasikan komposisi tiap halaman supaya tidak monoton.

## 8. Visualisasi 3D (React Three Fiber)
- **Hero (wajib)**: scatter 3D titik jemput. x = bujur, z = lintang, y = jam order. Warna cyan = TRANSPORT, amber = NON-TRANSPORT. Orbit control, grid dasar, legenda 2D di atasnya. Hanya titik koordinat valid yang digambar (± 947 titik).
- Latar partikel ringan di belakang konten (maksimal ~300 partikel), tidak boleh menutupi teks.
- Alur pipeline animasi (Raw → Clean → Model → Prediksi) di halaman Preprocessing, dengan node 3D sederhana.
- Semua scene 3D di-lazy-load (`React.lazy` + `Suspense`), dijeda saat di luar viewport, dan punya fallback 2D bila WebGL tidak tersedia.
- Jangan membuat grafik batang atau pie 3D. Grafik analitik memakai Recharts 2D.

## 9. Motion graphics (fitur utama)
Motion graphics adalah bagian identitas dashboard, bukan hiasan. Setiap animasi harus menjelaskan data.

| # | Motion | Tempat | Teknik |
|---|---|---|---|
| 1 | Intro hero: partikel berkumpul menjadi scatter 3D titik jemput | Overview | GSAP timeline + R3F, maksimal 1,8 dtk |
| 2 | Alur data animasi: titik bergerak Raw → Clean → Fitur → 3 Model → Prediksi | Overview, Preprocessing | SVG path + `animateMotion`, loop pelan |
| 3 | Transformasi mentah → bersih: nilai seperti `-0,0303277,109,297753` berubah menjadi `-0.0303 / 109.2978` per baris | Preprocessing | Framer Motion layout + toggle |
| 4 | Kesepakatan model: garis dari 3 model mengalir ke hasil suara (0–3) | Model Comparison | SVG/Recharts custom, stagger |
| 5 | Grafik tumbuh saat muncul (bar naik, garis tergambar) | Semua grafik | Recharts `animationDuration` 800 ms |
| 6 | Counter angka KPI | Overview, header halaman | Framer Motion `animate` |
| 7 | Reveal saat scroll dan parallax halus pada hero | Semua halaman | GSAP ScrollTrigger |
| 8 | Transisi antar halaman (fade + geser 12 px) | Router | `AnimatePresence` |
| 9 | Kartu stagger masuk, tilt 3D ringan saat hover | Semua kartu | Framer Motion |
| 10 | Loading: shimmer skeleton, Lottie sukses/gagal | Pemuatan CSV | CSS + `lottie-react` |
| 11 | Latar jaringan partikel tipis (maks. ~70 titik) | Global | Canvas 2D, dijeda saat tab tersembunyi |

Aturan: durasi 200–800 ms (kecuali hero), easing `cubic-bezier(.2,.8,.2,1)`. Animasi yang berulang hanya alur data dan rotasi pelan hero. Dijeda saat di luar viewport. Jangan menggerakkan angka tabel atau teks yang sedang dibaca. Dengan `prefers-reduced-motion`: matikan semua loop, counter, parallax, dan stagger, tampilkan keadaan akhir statis.

## 10. Performa
Lazy load route dan scene 3D, batasi jumlah partikel, `dpr` maksimal 2, turunkan kualitas pada perangkat low-end (`navigator.hardwareConcurrency` ≤ 4), tabel besar dipaginasi atau divirtualisasi.

## 11. Kriteria penerimaan
- Angka di UI sama dengan CSV (hitung ulang di test sederhana: total 1.017, jumlah per mode, agree = 566).
- Semua 11 menu dapat dibuka dan tidak ada error console.
- Hero 3D tidak menutupi angka, ada fallback tanpa WebGL.
- Perbandingan data mentah vs bersih terlihat jelas di satu layar.
- Lighthouse performance ≥ 80 pada desktop. Kontras teks memenuhi WCAG AA.
- Catatan overfitting RF dan keterbatasan AUC (~0,60–0,62) tampil di halaman model.

## 12. Fase kerja untuk agent
1. Scaffold Vite + TS + Tailwind, routing 11 halaman, layout sidebar/topbar, token desain.
2. Loader CSV (papaparse), tipe data, util agregasi. Tulis test untuk angka pada bagian 4.
3. Halaman data: Raw, Processed, Preprocessing, Analysis (Recharts).
4. Halaman model: tiga model, Comparison, Explorer.
5. Hero 3D dan scene lain (lazy), fallback WebGL.
6. Motion, micro-interaction, reduced motion, responsif.
7. Reports, polishing, audit performa dan aksesibilitas.

Prototipe acuan (tanpa R3F, hanya Three.js): `ojol-dashboard.html`. Gunakan sebagai referensi alur dan angka, bukan sebagai kode final.
