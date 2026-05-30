# Tabel Penilaian Pengujian Ahli IT (Media / Sistem)
**Aplikasi: Media Pembelajaran Matematika (Pecahan) Berbasis Gamifikasi (Vite, React, Firebase)**

Tabel penilaian ini dirancang khusus untuk menguji aspek teknis (IT/Media/Sistem) dari aplikasi gamifikasi pembelajaran pecahan matematika Anda. Tabel ini terdiri dari **8 pernyataan** yang terbagi dalam **4 aspek utama** (masing-masing 2 pernyataan), menyesuaikan format dari contoh gambar yang Anda berikan.

---

### **Tabel Penilaian Ditinjau dari Berbagai Aspek**

| No. | Aspek | Pernyataan | Skala Penilaian |
|---|---|---|:---:|
| **1.** | **User Interface** | Desain antarmuka (tata letak, tipografi, warna, dan ikon) pada media pembelajaran pecahan ini menarik serta mendukung kenyamanan mata melalui fitur Mode Gelap (Dark Mode). | STS / TS / C / S / SS |
| **2.** | **User Interface** | Struktur menu navigasi (Beranda, Materi, Soal, Papan Peringkat, Pengaturan) didesain dengan konsisten dan responsif pada berbagai ukuran layar (mobile, tablet, desktop) menggunakan sistem Media Query. | STS / TS / C / S / SS |
| **3.** | **Fungsi dan Logika Aplikasi** | Fitur gamifikasi aplikasi (sistem kenaikan level per 200 XP, klaim absensi harian, pembagian lencana/badges, dan update papan peringkat) berfungsi secara otomatis dan logis sesuai progres belajar siswa. | STS / TS / C / S / SS |
| **4.** | **Fungsi dan Logika Aplikasi** | Evaluasi berjenjang (soal tingkat Mudah, Sedang, Sulit) dapat menyajikan soal secara acak dan menerapkan sistem kunci (lock) berbasis progres pengerjaan siswa secara tepat. | STS / TS / C / S / SS |
| **5.** | **Kualitas Informasi dan Respon** | Informasi materi pecahan dan soal-soal latihan (termasuk visualisasi gambar pecahan dan pilihan jawaban bergambar) disajikan dengan jelas, akurat, dan bebas dari ambiguitas. | STS / TS / C / S / SS |
| **6.** | **Kualitas Informasi dan Respon** | Kecepatan respon aplikasi dalam pemrosesan data (seperti autotransisi soal, kalkulasi XP, dan sinkronisasi data antar tab/browser) berlangsung secara instan dan efisien. | STS / TS / C / S / SS |
| **7.** | **Fleksibilitas dan Keamanan Sistem** | Aplikasi fleksibel digunakan pada berbagai perangkat web browser dan memiliki sinkronisasi data sesi yang andal saat diakses secara multi-tab (multi-tab session sharing). | STS / TS / C / S / SS |
| **8.** | **Fleksibilitas dan Keamanan Sistem** | Mekanisme otentikasi login/registrasi (untuk peran Siswa dan Admin) serta keamanan penyimpanan data di Firebase Firestore bekerja dengan baik dalam membatasi hak akses. | STS / TS / C / S / SS |

*Keterangan Skala Likert:*
- **STS**: Sangat Tidak Setuju (1)
- **TS**: Tidak Setuju (2)
- **C**: Cukup / Kurang Setuju (3)
- **S**: Setuju (4)
- **SS**: Sangat Setuju (5)

---

### **Penjelasan Teknis Keselarasan Pernyataan dengan Kode Sumber Aplikasi Anda:**

Untuk membantu penulisan laporan/skripsi Anda, berikut adalah relasi antara **butir pernyataan evaluasi** di atas dengan fitur/kode aktual di aplikasi Anda:

1. **Pernyataan 1 (UI - Dark Mode & Estetika)**:
   - Terkait dengan implementasi fitur Dark/Light Mode di `StudentDashboard.jsx` (baris 304–313) yang menyimpan preferensi tema ke `localStorage` dengan kunci `sd-theme` dan menerapkan kelas CSS `sd-dark` pada elemen `body`.

2. **Pernyataan 2 (UI - Responsivitas / Media Query)**:
   - Terkait dengan penataan CSS responsif yang menggunakan Media Query pada folder `src/pages/styles/css/` (misalnya pada `Soal.css` dan `StudentDashboard.css`), serta penataan menu navigasi sidebar yang fleksibel sesuai ukuran layar pengguna.

3. **Pernyataan 3 (Fungsi - Gamifikasi)**:
   - Terkait dengan fungsi klaim absensi harian (`handleClaimXp` di `StudentDashboard.jsx`), perhitungan level per 200 XP (`Math.floor(xp / 200) + 1`), integrasi sistem lencana di `src/utils/badgeSystem.js`, dan ranking real-time pada `PapanPeringkat.jsx`.

4. **Pernyataan 4 (Fungsi - Kuis Berjenjang & Lock Logic)**:
   - Terkait dengan modul `Soal.jsx` yang memiliki logika penguncian tingkat kesulitan (misalnya tingkat Sedang terkunci sebelum menjawab 15 soal Mudah dengan benar: `userProgress.correctMudah < 15`), serta pengambilan soal secara acak (acak soal belum dijawab didahulukan).

5. **Pernyataan 5 (Kualitas Informasi - Visual Soal & Materi)**:
   - Terkait dengan penampilan gambar dalam soal (`currentQ.imageKey`) dan gambar dalam pilihan ganda (`currentQ.optionImages[key]`) yang diatur di `Soal.jsx` menggunakan komponen `LoadingImage.jsx`.

6. **Pernyataan 6 (Respon - Auto-transition & Efisiensi)**:
   - Terkait dengan fitur transisi otomatis ke soal berikutnya dalam 3 detik setelah jawaban dikonfirmasi (`autoNextTimeoutRef` di `Soal.jsx`) serta kecepatan proses update data ke Firebase.

7. **Pernyataan 7 (Keamanan - Multi-tab Session Sync)**:
   - Terkait dengan logika mutakhir di `AppRoutes.jsx` (baris 25–86) yang mendengarkan event `storage` untuk `requestSession`, `sessionData`, `session_login`, dan `session_logout`. Ini menjaga agar jika user login/logout di satu tab, tab lainnya tersinkronisasi secara otomatis.

8. **Pernyataan 8 (Keamanan - Firebase Auth & Admin Role)**:
   - Terkait dengan pemisahan peran login antara admin (`AdminLogin.jsx`) dan siswa (`StudentLogin.jsx`, `StudentRegister.jsx`), serta validasi peran (`userRole`) untuk membatasi akses menu `panel-admin` hanya kepada pengguna dengan peran admin.
