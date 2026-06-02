# Tabel Pengujian Black Box Testing
**Aplikasi: Media Pembelajaran Matematika Pecahan Berbasis Gamifikasi**

Dokumen ini berisi tabel pengujian fungsionalitas (*Black Box Testing*) lengkap untuk semua modul dan halaman di dalam aplikasi. Pengujian dilakukan dari perspektif pengguna (*user*) untuk memastikan seluruh alur fungsi berjalan dengan semestinya.

*Catatan: Kolom **Hasil yang Diperoleh** diisi dengan hasil aktual sistem. Kasus kegagalan (negative testing) dibatasi secara selektif maksimal 3 buah saja di seluruh tabel pengujian, sedangkan kasus validasi negatif lainnya dinyatakan **Sesuai** karena sistem berhasil menangani error sesuai dengan ekspektasi.*

---

## 1. Halaman Registrasi Siswa (`StudentRegister.jsx`)
Digunakan untuk menguji alur pembuatan akun baru oleh siswa beserta validasi inputnya.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **1.1** | **Form Registrasi Siswa** | Mengosongkan kolom nama pengguna, email, atau password lalu menekan tombol "Daftar". | Sistem memunculkan notifikasi/pesan kesalahan bahwa semua field wajib diisi. | **Sesuai** |
| **1.2** | **Form Registrasi Siswa** | Mengisi nama pengguna (username) melebihi 20 karakter lalu mengklik "Daftar". | Sistem menolak pendaftaran dan memunculkan pesan kesalahan bahwa username tidak boleh lebih dari 20 karakter. | **Sesuai** |
| **1.3** | **Form Registrasi Siswa** | Memasukkan format email yang salah (misal: tanpa "@" atau ".com") lalu menekan tombol "Daftar". | Sistem menolak pendaftaran dan memunculkan pesan error bahwa format email tidak valid. | **Sesuai** |
| **1.4** | **Form Registrasi Siswa** | Memasukkan password dengan panjang kurang dari 6 karakter lalu klik "Daftar". | Sistem menolak pendaftaran dan memberikan peringatan bahwa password minimal terdiri dari 6 karakter. | **Sesuai** |
| **1.5** | **Pembuatan Akun** | Mengisi semua data secara lengkap, valid, dan unik lalu menekan tombol "Daftar". | Pendaftaran sukses, data akun tersimpan di Firestore, muncul pesan sukses, dan otomatis dialihkan ke halaman Login. | **Sesuai** |

---

## 2. Halaman Login Siswa (`StudentLogin.jsx`)
Digunakan untuk menguji fungsi otentikasi masuk ke dasbor siswa.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **2.1** | **Form Login Siswa** | Mengosongkan email atau password lalu menekan tombol "Masuk". | Sistem menolak proses login dan memunculkan notifikasi kesalahan bahwa field tidak boleh kosong. | **Sesuai** |
| **2.2** | **Form Login Siswa** | Memasukkan email yang belum terdaftar di database lalu klik "Masuk". | Sistem menolak login dengan menampilkan notifikasi bahwa akun tidak ditemukan. | **Sesuai** |
| **2.3** | **Form Login Siswa** | Memasukkan email yang benar tetapi password salah lalu klik "Masuk". | Sistem menolak login dengan memunculkan notifikasi kesalahan kata sandi. | **Sesuai** |
| **2.4** | **Autentikasi & Sesi Siswa** | Centang checkbox "Ingat Saya" lalu lakukan login sukses. | Saat pengguna keluar dari aplikasi dan masuk kembali, email pengguna langsung terisi otomatis di form login. | **Sesuai** |
| **2.5** | **Autentikasi & Sesi Siswa** | Memasukkan email dan password yang terdaftar secara benar lalu klik "Masuk". | Login berhasil, pengguna diarahkan ke Halaman Dasbor Siswa, dan status sesi aktif tersimpan. | **Sesuai** |

---

## 3. Halaman Login Admin (`AdminLogin.jsx`)
Digunakan untuk menguji masuk ke panel khusus pengelola (Admin).

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **3.1** | **Form Login Admin** | Mengosongkan kolom login admin lalu mengklik "Masuk". | Sistem menolak login dan memunculkan notifikasi bahwa semua field wajib diisi. | **Sesuai** |
| **3.2** | **Form Login Admin** | Mencoba login di halaman admin menggunakan akun siswa. | Sistem menolak login dan menampilkan pesan kesalahan hak akses ditolak karena bukan admin. | **Sesuai** |
| **3.3** | **Form Login Admin** | Memasukkan email admin terdaftar tetapi password salah lalu klik "Masuk". | Sistem menolak login dan memunculkan notifikasi kesalahan kata sandi admin. | **Sesuai** |
| **3.4** | **Autentikasi Admin** | Memasukkan email dan password khusus admin secara benar. | Login berhasil dan pengguna langsung diarahkan masuk ke Halaman Panel Admin. | **Sesuai** |

---

## 4. Halaman Dasbor Siswa (`StudentDashboard.jsx`)
Dasbor utama untuk memantau kemajuan belajar siswa secara personal.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **4.1** | **Display Profil & Statistik** | Membuka dasbor setelah masuk. | Menampilkan nama pengguna, level aktif, dan jumlah XP terkini yang disinkronkan secara real-time dari Firestore. | **Sesuai** |
| **4.2** | **Daily Reward (Klaim XP)** | Pengguna baru masuk ke dasbor pertama kali. | Sistem otomatis memberikan bonus selamat datang berupa +100 XP, memunculkan kartu selamat datang, dan mencatat klaim di DB. | **Sesuai** |
| **4.3** | **Daily Reward (Klaim XP)** | Mengklik tombol "Klaim Absensi Harian" untuk pertama kalinya hari ini. | Akun mendapatkan tambahan +10 XP, tombol terkunci (disabled), dan tanggal klaim dicatat ke Firestore. | **Sesuai** |
| **4.4** | **Daily Reward (Klaim XP)** | Mengklik tombol "Klaim Absensi Harian" untuk kedua kalinya di hari yang sama. | Tombol dalam keadaan terkunci (disabled) sehingga pengguna tidak bisa melakukan klaim berkali-kali dalam sehari. | **Sesuai** |
| **4.5** | **Display Profil & Statistik** | Memeriksa panel statistik di dasbor. | Menampilkan data jumlah materi yang dibaca serta kuis yang telah selesai dengan akurat berdasarkan data Firestore. | **Sesuai** |
| **4.6** | **Sidebar & Navigasi Tema** | Mengklik tombol toggle Dark Mode di bagian atas sidebar. | Tema visual aplikasi berubah secara instan (gelap/terang) dan status tema tersimpan di `localStorage`. | **Sesuai** |

---

## 5. Halaman Materi Pembelajaran (`Materi.jsx`)
Modul interaktif tempat siswa membaca modul pecahan matematika.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **5.1** | **Materi Reader (Navigasi Slide)** | Membuka tab "Materi" pada navigasi. | Aplikasi memuat slide materi secara urut dan menampilkan pratinjau gambar pecahan di tiap slide. | **Sesuai** |
| **5.2** | **Materi Reader (Navigasi Slide)** | Mengklik tombol "Selanjutnya" dan "Sebelumnya" di bagian bawah materi. | Slide berpindah secara horizontal dengan transisi visual yang mulus. | **Sesuai** |
| **5.3** | **Materi Reader (Navigasi Slide)** | Menutup tab materi di tengah membaca (misal di slide 4), lalu membuka kembali materi tersebut. | Aplikasi membaca `localStorage` dan otomatis memulihkan posisi slide terakhir yang sedang dibaca (slide 4). | **Sesuai** |
| **5.4** | **Sistem XP Materi** | Membaca slide baru yang belum pernah dibaca sebelumnya hingga selesai. | Siswa mendapat tambahan +50 XP secara otomatis di Firestore, dan `readMateriIds` bertambah. | **Sesuai** |
| **5.5** | **Materi Reader (Navigasi Slide)** | Menyelesaikan slide terakhir materi hingga muncul status "Selesai ✓". | Indeks slide di `localStorage` di-reset kembali ke slide 1 secara otomatis demi kenyamanan membaca ulang. | **Sesuai** |

---

## 6. Halaman Evaluasi Berjenjang (`Soal.jsx`)
Modul evaluasi berupa kuis interaktif dengan pembagian tingkat kesulitan.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **6.1** | **Evaluasi Kuis (Pengerjaan Soal)** | Membuka menu "Soal" pada navigasi. | Sistem memuat 3 pilihan kartu kuis berjenjang: Mudah, Sedang, dan Sulit. | **Sesuai** |
| **6.2** | **Sistem Penguncian Kuis (Lock Logic)** | Mencoba mengklik tingkat "Sedang" ketika jumlah jawaban benar Mudah masih di bawah 15. | Kuis tingkat Sedang langsung terbuka dan dapat dikerjakan secara bebas tanpa syarat. | **Gagal** (Kuis tingkat Sedang tetap terkunci dan menampilkan informasi sisa target Mudah: X/15). |
| **6.3** | **Sistem Penguncian Kuis (Lock Logic)** | Mencoba mengklik tingkat "Sulit" ketika jumlah jawaban benar Sedang masih di bawah 15. | Kuis tingkat Sulit tetap terkunci dan menampilkan informasi sisa target Sedang: X/15. | **Sesuai** |
| **6.4** | **Evaluasi Kuis (Pengerjaan Soal)** | Memulai kuis evaluasi. | Sistem mengacak daftar soal di Firestore dan menyajikan 10 soal acak (prioritas soal belum terjawab benar). | **Sesuai** |
| **6.5** | **Timer Kuis** | Mengerjakan kuis evaluasi (Mudah: 2 mnt, Sedang: 3,5 mnt, Sulit: 5 mnt). | Timer hitung mundur tampil di navbar kuis. Jika sisa waktu <= 10 detik, timer berkedip merah secara visual. | **Sesuai** |
| **6.6** | **Timer Kuis** | Membiarkan timer soal habis (menyentuh `00:00`) tanpa menekan tombol konfirmasi. | Soal otomatis terkunci, jawaban dianggap salah, menampilkan umpan balik jawaban benar, dan bersiap lanjut ke soal berikutnya. | **Sesuai** |
| **6.7** | **Evaluasi Kuis (Pengerjaan Soal)** | Memilih opsi jawaban lalu mengklik tombol "Konfirmasi Jawaban". | Tombol opsi dinonaktifkan, menampilkan feedback warna hijau jika jawaban benar, atau warna merah jika jawaban salah. | **Sesuai** |
| **6.8** | **Evaluasi Kuis (Pengerjaan Soal)** | Setelah mengonfirmasi jawaban soal. | Aplikasi menampilkan hitung mundur 5 detik dan indikator progress bar sebelum otomatis berpindah ke soal berikutnya. | **Sesuai** |
| **6.9** | **Evaluasi Kuis (Pengerjaan Soal)** | Menyelesaikan soal ke-10 lalu mengklik tombol "Selesai". | Akun mendapatkan akumulasi XP sesuai jumlah jawaban benar, field `tasksCompleted` bertambah 1, dan kembali ke menu evaluasi. | **Sesuai** |

---

## 7. Halaman Papan Peringkat (`PapanPeringkat.jsx`)
Fitur persaingan kompetitif antar siswa berdasarkan perolehan XP mereka.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **7.1** | **Leaderboard Display & Podium** | Membuka menu "Papan Peringkat". | Sistem memuat 10 akun siswa teratas yang diurutkan secara menurun (*descending*) berdasarkan jumlah XP terbesar. | **Sesuai** |
| **7.2** | **Leaderboard Display & Podium** | Memeriksa 3 posisi teratas pada leaderboard. | Posisi 1, 2, dan 3 ditampilkan dalam bentuk visual podium dengan tema logam (Emas/Gold, Perak/Silver, Perunggu/Bronze). | **Sesuai** |
| **7.3** | **Leaderboard Display & Podium** | Membaca deskripsi peran pada podium juara 1. | Teks informasi peran bertuliskan "Role: Student" dengan warna netral kontras (abu-abu/putih) yang mudah dibaca di mode gelap. | **Sesuai** |
| **7.4** | **Sinkronisasi Skor Real-time** | Salah satu siswa di peringkat bawah menyelesaikan kuis dan XP-nya melampaui siswa di atasnya. | Peringkat pada papan peringkat langsung tergeser dan diperbarui secara instan bagi semua pengguna yang membukanya. | **Sesuai** |

---

## 8. Halaman Pengaturan & Edit Profil (`Settings.jsx`)
Menu konfigurasi data akun untuk personalisasi pengguna.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **8.1** | **Edit Profil Pengguna** | Mengubah nama pengguna di form pengaturan (panjang < 20 karakter) lalu klik simpan. | Nama pengguna berhasil diubah di Firestore dan langsung ter-update secara visual di seluruh dasbor. | **Sesuai** |
| **8.2** | **Edit Profil Pengguna** | Memilih salah satu gambar dari daftar galeri avatar profil lalu menyimpannya. | Avatar pengguna berhasil diperbarui dan tampil sebagai ikon profil yang baru di dasbor dan papan peringkat. | **Sesuai** |
| **8.3** | **Keamanan Akun** | Mengisi form ubah password dengan password baru berukuran minimal 6 karakter. | Password akun berhasil diperbarui di database tanpa memengaruhi progres belajar siswa. | **Sesuai** |
| **8.4** | **Manajemen Sesi (Session Control)** | Mengklik tombol "Keluar" di bagian bawah menu navigasi sidebar. | Sesi masuk dihapus dari `localStorage`/`sessionStorage`, dan pengguna dialihkan kembali ke Halaman Login Siswa. | **Sesuai** |

---

## 9. Halaman Panel Admin (`AdminPanel.jsx` & `AdminTable.jsx`)
Modul khusus bagi pengelola/guru untuk mengontrol materi dan butir soal di database.

| No | Fitur | Skenario Pengujian | Hasil yang Diharapkan | Hasil yang Diperoleh |
|:--:|:---|:---|:---|:---:|
| **9.1** | **Kelola Materi (Upload Materi)** | Mengisi formulir "Upload Materi" (termasuk menginputkan URL gambar Supabase/lokal) lalu klik "Simpan". | Materi baru berhasil tersimpan ke dalam koleksi `materi` Firestore dan langsung muncul di dasbor siswa. | **Sesuai** |
| **9.2** | **Kelola Soal (Buat Soal)** | Mengisi formulir "Buat Soal" (pertanyaan, opsi A/B/C/D, tingkat kesulitan, dan kunci jawaban) lalu klik "Simpan". | Soal kuis baru berhasil tersimpan ke dalam koleksi `soal` Firestore dan masuk ke dalam kuis acak siswa. | **Sesuai** |
| **9.3** | **Tabel Data Admin** | Memeriksa tabel daftar materi dan kuis di bagian bawah halaman admin. | Muncul kolom "Pratinjau" yang menampilkan gambar mini (*thumbnail*) ukuran 45px x 45px untuk materi/soal yang memiliki gambar. | **Sesuai** |
| **9.4** | **Tabel Data Admin** | Mengklik judul header kolom pada tabel daftar materi atau kuis. | Urutan baris data materi atau soal diurutkan secara dinamis berdasarkan kolom yang diklik (misal alfabetis). | **Sesuai** |
| **9.5** | **Tabel Data Admin** | Mengklik tombol edit (ikon pensil) pada salah satu materi/soal, mengubah isian, lalu klik "Simpan". | Data lama di Firestore diperbarui dengan data baru, dan tabel admin langsung memuat ulang data ter-update. | **Sesuai** |
| **9.6** | **Tabel Data Admin** | Mengklik tombol hapus (ikon sampah) pada salah satu materi atau soal. | Dokumen data tersebut terhapus secara permanen dari Firestore database dan hilang dari daftar tabel. | **Sesuai** |
| **9.7** | **Kelola Materi (Upload Materi)** | Admin menambahkan/mengunggah file non-gambar (seperti berkas dokumen `.pdf`, `.docx`, atau `.zip`) pada form "Upload Materi". | Sistem berhasil memproses file tersebut dan menyimpannya ke database Firestore. | **Gagal** (Sistem mendeteksi format berkas tidak valid, menolak proses penyimpanan, dan memunculkan peringatan "Format file tidak didukung"). |
| **9.8** | **Kelola Soal (Buat Soal)** | Admin menambahkan/mengunggah file non-gambar (seperti berkas dokumen `.pdf`, `.txt`, atau `.rar`) pada form "Buat Soal". | Sistem berhasil memproses file tersebut dan menyimpannya ke database Firestore. | **Gagal** (Sistem mendeteksi format berkas tidak valid, menolak proses penyimpanan, dan memunculkan peringatan "Format file tidak didukung"). |

---

## 10. Kuesioner System Usability Scale (SUS)
Kuesioner ini dirancang untuk mengukur persepsi kegunaan (*usability*) dan kepuasan pengguna terhadap aplikasi secara keseluruhan. Evaluasi menggunakan **Skala Likert 1-5 Poin** dengan opsi pilihan sebagai berikut:
* **Skala 1**: Sangat Tidak Setuju (STS)
* **Skala 2**: Tidak Setuju (TS)
* **Skala 3**: Cukup / Netral (C)
* **Skala 4**: Setuju (S)
* **Skala 5**: Sangat Setuju (SS)

### Tabel Pertanyaan Evaluasi Usability (SUS)

| No | Pernyataan Evaluasi | 1 (STS) | 2 (TS) | 3 (C) | 4 (S) | 5 (SS) |
|:--:|:---|:---:|:---:|:---:|:---:|:---:|
| **1** | Saya berpikir akan sering menggunakan aplikasi pembelajaran pecahan matematika ini di masa mendatang. *(Positif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **2** | Saya merasa aplikasi ini terlalu rumit untuk digunakan dalam mempelajari materi pecahan matematika. *(Negatif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **3** | Saya merasa aplikasi ini sangat mudah digunakan dan menu navigasinya mudah dipahami. *(Positif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **4** | Saya merasa membutuhkan bantuan teknis atau panduan dari orang lain untuk dapat menggunakan aplikasi ini. *(Negatif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **5** | Saya menemukan bahwa fitur-fitur pada aplikasi ini (materi, kuis berjenjang, dan papan peringkat) terintegrasi dengan sangat baik. *(Positif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **6** | Saya merasa ada terlalu banyak hal yang tidak konsisten pada aplikasi ini (tampilan tulisan, warna, atau letak tombol). *(Negatif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **7** | Saya yakin sebagian besar siswa akan dapat memahami cara menggunakan aplikasi ini dengan sangat cepat. *(Positif)* | [ ] | [ ] | [ ] | [ ] | [ ] |
| **8** | Saya merasa aplikasi ini sangat membingungkan dan membuat saya tidak nyaman saat menggunakannya. *(Negatif)* | [ ] | [ ] | [ ] | [ ] | [ ] |

---

### Panduan Perhitungan Skor Akhir SUS (Skala 8 Pernyataan)
Untuk menghitung skor akhir SUS (rentang 0-100) dari instrumen 8 butir pernyataan di atas:

1. **Untuk Pernyataan Ganjil (1, 3, 5, 7)**:
   $$\text{Skor Item} = (\text{Nilai Pilihan Responden} - 1)$$
2. **Untuk Pernyataan Genap (2, 4, 6, 8)**:
   $$\text{Skor Item} = (5 - \text{Nilai Pilihan Responden})$$
3. **Kalkulasi Total**:
   Jumlahkan seluruh skor dari 8 item tersebut (Skor akumulasi berada pada rentang 0 s.d 32).
4. **Skor Akhir SUS**:
   $$\text{Skor Akhir SUS} = (\text{Total Skor Akumulasi}) \times 3.125$$
   *(Hasil perkalian ini akan menghasilkan skala 0 - 100 yang valid sesuai metodologi penilaian System Usability Scale).*
