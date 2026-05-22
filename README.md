# 🏆 Sistem AHP Pencarian Karyawan Terbaik

Aplikasi berbasis PHP dengan MySQL untuk mencari karyawan terbaik menggunakan metode **Analytic Hierarchy Process (AHP)**.

## 📋 Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi](#instalasi)
- [Penggunaan](#penggunaan)
- [Struktur Folder](#struktur-folder)
- [Demo Login](#demo-login)

## ✨ Fitur Utama

✅ **Sistem Login** - Autentikasi pengguna dengan password terenkripsi
✅ **Menu Utama** - Interface yang user-friendly dan intuitif
✅ **Manajemen Tim Penilai** - CRUD (Create, Read, Update, Delete) data penilai
✅ **Manajemen Karyawan** - CRUD data karyawan dengan informasi lengkap
✅ **Input Nilai Kriteria** - Input penilaian dari multiple penilai
✅ **Perhitungan AHP** - Algoritma AHP untuk perangkingan otomatis
✅ **Laporan Detail** - Visualisasi hasil dengan statistik komprehensif
✅ **Informasi Sistem** - Penjelasan metode AHP dan cara penggunaan

## 🖥️ Persyaratan Sistem

### Hardware Minimum
- Processor: Intel Core 2 Duo atau equivalent
- RAM: 512 MB
- Disk Space: 500 MB

### Software Required
- **PHP**: versi 7.0 atau lebih tinggi
- **MySQL**: versi 5.5 atau lebih tinggi
- **Web Server**: Apache, Nginx, atau IIS
- **Browser**: Chrome, Firefox, Safari, atau Edge (versi terbaru)

### Extension PHP yang Diperlukan
- mysqli (untuk koneksi MySQL)
- session
- date

## 📥 Instalasi

### Langkah 1: Persiapan Server

1. Pastikan Apache dan MySQL sudah terinstall dan running
2. Buka phpmyadmin atau MySQL command line

### Langkah 2: Setup Database

1. **Buat Database Baru:**
   ```sql
   CREATE DATABASE ahp_karyawan;
   ```

2. **Import Database Schema:**
   - Buka file `database.sql` yang tersedia dalam folder project
   - Copy seluruh kode SQL dan jalankan di phpmyadmin atau MySQL command line
   - Atau jalankan perintah:
   ```bash
   mysql -u root -p ahp_karyawan < database.sql
   ```

### Langkah 3: Konfigurasi Aplikasi

1. **Edit file `config.php`:**
   ```php
   define('DB_HOST', 'localhost');  // Host database
   define('DB_USER', 'root');       // Username database
   define('DB_PASS', '');           // Password database
   define('DB_NAME', 'ahp_karyawan'); // Nama database
   ```

2. Sesuaikan konfigurasi sesuai dengan setup MySQL Anda

### Langkah 4: Upload File

1. Copy seluruh folder project ke document root web server:
   - **Apache**: `C:\xampp\htdocs\` (Windows) atau `/var/www/html/` (Linux)
   - **Nginx**: Sesuaikan dengan konfigurasi Anda

2. Struktur folder harus seperti ini:
   ```
   ahp_karyawan/
   ├── index.php
   ├── menu.php
   ├── logout.php
   ├── config.php
   ├── database.sql
   ├── lib/
   │   └── AHP.php
   ├── tim_penilai/
   │   └── index.php
   ├── karyawan/
   │   └── index.php
   ├── kriteria/
   │   └── index.php
   ├── perhitungan/
   │   └── index.php
   ├── laporan/
   │   └── index.php
   └── informasi/
       └── index.php
   ```

### Langkah 5: Akses Aplikasi

1. Buka browser dan akses:
   ```
   http://localhost/ahp_karyawan/
   ```
   atau
   ```
   http://127.0.0.1/ahp_karyawan/
   ```

2. Jika sudah di install di folder lain, sesuaikan path-nya

## 📖 Penggunaan

### Login

1. **Masukkan Credentials:**
   - **Username:** admin
   - **Password:** admin

2. Klik tombol "Masuk"

### Menu Utama

Setelah login, Anda akan melihat menu dengan 6 pilihan:

#### 1️⃣ **Tim Penilai**
- Tambah data penilai dengan nama, jabatan, pendidikan, dan tanggal penilaian
- Fitur CRUD lengkap (Simpan, Ubah, Hapus)
- Validasi data untuk memastikan input yang benar

#### 2️⃣ **Karyawan**
- Kelola data karyawan (nama, NIP, jabatan, departemen, tanggal bergabung)
- Fitur CRUD lengkap
- Edit atau hapus data yang sudah diinput

#### 3️⃣ **Nilai Kriteria**
- Input nilai penilaian untuk setiap karyawan
- Pilih karyawan, kriteria, penilai, dan berikan nilai 0-100
- Setiap penilai dapat memberikan nilai berbeda
- Keterangan penilaian dapat ditambahkan

#### 4️⃣ **Perhitungan AHP**
- Jalankan algoritma AHP untuk menghitung skor setiap karyawan
- Hasil disimpan otomatis dengan tanggal perhitungan
- Menampilkan preview hasil perangkingan

#### 5️⃣ **Laporan**
- Lihat hasil perangkingan karyawan terbaik
- Filter berdasarkan tanggal perhitungan
- Statistik dan detail nilai rata-rata
- Fitur cetak untuk dokumentasi

#### 6️⃣ **Informasi**
- Penjelasan metode AHP
- Panduan penggunaan sistem
- Interpretasi hasil
- Kriteria penilaian yang digunakan

## 📁 Struktur Folder

```
ahp_karyawan/
│
├── 📄 index.php                 # Halaman login
├── 📄 menu.php                  # Menu utama setelah login
├── 📄 logout.php                # Logout user
├── 📄 config.php                # Konfigurasi database
├── 📄 database.sql              # Schema dan data awal
├── 📄 README.md                 # Dokumentasi ini
│
├── 📁 lib/                      # Library
│   └── 📄 AHP.php               # Class untuk perhitungan AHP
│
├── 📁 tim_penilai/              # Modul Tim Penilai
│   └── 📄 index.php
│
├── 📁 karyawan/                 # Modul Data Karyawan
│   └── 📄 index.php
│
├── 📁 kriteria/                 # Modul Nilai Kriteria
│   └── 📄 index.php
│
├── 📁 perhitungan/              # Modul Perhitungan AHP
│   └── 📄 index.php
│
├── 📁 laporan/                  # Modul Laporan
│   └── 📄 index.php
│
└── 📁 informasi/                # Modul Informasi
    └── 📄 index.php
```

## 🔐 Demo Login

Akun default untuk testing:

```
Username: admin
Password: admin
```

**Penting:** Segera ubah password admin setelah instalasi untuk keamanan!

Untuk mengganti password, Anda perlu:
1. Generate hash bcrypt baru di: https://www.bcryptchecker.com/
2. Update tabel `pengguna` di database dengan hash baru

## 🔧 Troubleshooting

### Error: "Koneksi Database Gagal"
- Periksa konfigurasi di `config.php`
- Pastikan MySQL service sudah berjalan
- Pastikan database `ahp_karyawan` sudah dibuat

### Error: "File tidak ditemukan"
- Pastikan semua file sudah di-upload dengan benar
- Periksa struktur folder sesuai dengan struktur yang dijelaskan
- Pastikan file permissions sudah sesuai

### Error: "Session tidak valid"
- Clear cookies browser
- Logout dan login kembali
- Pastikan PHP sessions sudah di-enable

### Upload file melebihi batas
- Edit `php.ini` untuk menaikkan `upload_max_filesize`

## 📊 Kriteria Penilaian Default

Sistem menggunakan 5 kriteria dengan bobot:

| Kriteria | Bobot |
|----------|-------|
| Kualitas Kerja | 25% |
| Kedisiplinan | 20% |
| Kerjasama Tim | 20% |
| Inisiatif | 20% |
| Komunikasi | 15% |

Kriteria dapat dimodifikasi sesuai kebutuhan organisasi.

## 📝 Catatan Penggunaan

1. **Backup Data Rutin** - Backup database secara berkala
2. **Security** - Gunakan HTTPS di production
3. **Multiple Penilai** - Sistem mendukung banyak penilai untuk objektifitas
4. **Nilai Range** - Input nilai harus antara 0-100
5. **Laporan** - Laporan dapat dicetak langsung dari browser

## 🚀 Tips & Trik

1. **Batch Import** - Untuk data besar, gunakan phpMyAdmin untuk import CSV
2. **Multiple Criteria** - Tambahkan kriteria baru sesuai kebutuhan di database
3. **Export Data** - Laporan dapat di-export sebagai CSV atau PDF
4. **Historical Data** - Sistem menyimpan hasil perhitungan per tanggal

## 📞 Support & Kontribusi

Jika menemukan bug atau ingin contribute, silakan hubungi administrator.

## 📄 Lisensi

Aplikasi ini dibuat untuk keperluan internal organisasi.

## ✅ Checklist Instalasi

- [ ] PHP dan MySQL sudah terinstall
- [ ] Database `ahp_karyawan` sudah dibuat
- [ ] File `database.sql` sudah di-import
- [ ] File `config.php` sudah dikonfigurasi
- [ ] Semua file sudah di-upload ke server
- [ ] Folder permissions sudah diset dengan benar
- [ ] Akses aplikasi dari browser berhasil
- [ ] Login dengan username: admin, password: admin berhasil
- [ ] Password default sudah diubah
- [ ] Backup database sudah dibuat

---

**Selamat menggunakan Sistem AHP Pencarian Karyawan Terbaik! 🎉**

Version: 1.0.0
Last Updated: 2024
