# 📚 INDEX LENGKAP - SISTEM AHP PENCARIAN KARYAWAN TERBAIK

Selamat datang! Dokumentasi ini menjelaskan semua file dan folder dalam project.

---

## 📖 Panduan Cepat

### Bagi Pemula (First Time Users)
1. **Baca dulu:** [INSTALL.md](INSTALL.md) - Panduan instalasi lengkap
2. **Setup database:** Import `database.sql`
3. **Konfigurasi:** Edit `config.php`
4. **Test:** Akses aplikasi dan login dengan admin/admin
5. **Dokumentasi:** Baca [README.md](README.md)

### Bagi Developer/Admin
1. **Understanding:** Baca [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)
2. **Testing:** Import [sample_data.sql](sample_data.sql)
3. **Troubleshooting:** Lihat bagian Troubleshooting di [README.md](README.md)
4. **Customization:** Edit file sesuai kebutuhan

---

## 📁 Struktur File & Folder

### Root Directory

| File | Deskripsi |
|------|-----------|
| **index.php** | Halaman login - entry point aplikasi |
| **menu.php** | Dashboard menu utama setelah login |
| **logout.php** | Script untuk logout user |
| **config.php** | Konfigurasi database dan fungsi-fungsi utility |
| **database.sql** | SQL schema dan data default |
| **sample_data.sql** | Sample data untuk testing |

### Folder `/lib/`

| File | Deskripsi |
|------|-----------|
| **AHP.php** | Class untuk perhitungan metode AHP dengan method-method penting |

**Method yang Tersedia:**
- `getMatriksPerbandingan()` - Ambil matriks perbandingan berpasangan
- `hitungBobotKriteria()` - Hitung bobot kriteria
- `hitungSkorAHP()` - Hitung skor AHP untuk setiap karyawan
- `simpanHasilPerhitungan()` - Simpan hasil ke database
- `getHasilTerakhir()` - Ambil hasil perhitungan terakhir

### Folder `/tim_penilai/`

| File | Deskripsi |
|------|-----------|
| **index.php** | CRUD module untuk manajemen tim penilai |

**Features:**
- Tambah tim penilai baru
- Edit data penilai
- Hapus penilai
- Validasi input
- Tabel daftar penilai

### Folder `/karyawan/`

| File | Deskripsi |
|------|-----------|
| **index.php** | CRUD module untuk manajemen data karyawan |

**Features:**
- Tambah karyawan baru
- Edit data karyawan
- Hapus karyawan
- Input NIP, Jabatan, Departemen
- Tabel daftar karyawan

### Folder `/kriteria/`

| File | Deskripsi |
|------|-----------|
| **index.php** | Module untuk input nilai kriteria |

**Features:**
- Pilih karyawan dan kriteria
- Input nilai 0-100 dari setiap penilai
- Tambah keterangan
- Lihat daftar penilaian
- Hapus data penilaian

### Folder `/perhitungan/`

| File | Deskripsi |
|------|-----------|
| **index.php** | Module untuk perhitungan metode AHP |

**Features:**
- Button untuk jalankan perhitungan
- Penjelasan metodologi AHP
- Preview hasil perangkingan
- Simpan hasil otomatis ke database

### Folder `/laporan/`

| File | Deskripsi |
|------|-----------|
| **index.php** | Module untuk melihat laporan hasil perhitungan |

**Features:**
- Tampil hasil perangkingan
- Filter berdasarkan tanggal
- Statistik (total karyawan, rata-rata skor)
- Detail nilai per kriteria
- Fitur cetak (print-friendly)

### Folder `/informasi/`

| File | Deskripsi |
|------|-----------|
| **index.php** | Module informasi dan dokumentasi |

**Features:**
- Penjelasan metode AHP
- Cara menggunakan sistem
- Interpretasi hasil
- FAQ dan troubleshooting
- Informasi teknis

---

## 📋 File Dokumentasi

| File | Tujuan |
|------|--------|
| **README.md** | Dokumentasi utama, fitur, requirements, troubleshooting |
| **INSTALL.md** | Panduan instalasi detail dengan 3 metode (XAMPP, Linux, cPanel) |
| **PROJECT_SUMMARY.md** | Ringkasan project, fitur yang dibuat, checklist |
| **sample_data.sql** | Data sample untuk testing semua fitur |
| **INDEX.md** | File ini - navigasi lengkap semua file |

---

## 🗄️ Database Schema

### Tabel Utama

1. **pengguna**
   ```
   id_pengguna | nama_pengguna | kata_sandi | nama_lengkap | email | created_at
   ```
   **Fungsi:** Menyimpan data pengguna sistem

2. **tim_penilai**
   ```
   id_penilai | nama | jabatan | pendidikan | tanggal_penilaian | created_at | updated_at
   ```
   **Fungsi:** Menyimpan data tim penilai/evaluator

3. **karyawan**
   ```
   id_karyawan | nama | nip | jabatan | departemen | tanggal_bergabung | created_at | updated_at
   ```
   **Fungsi:** Menyimpan data karyawan yang dinilai

4. **kriteria**
   ```
   id_kriteria | nama_kriteria | deskripsi | bobot | created_at | updated_at
   ```
   **Fungsi:** Menyimpan kriteria penilaian (5 kriteria default)

5. **nilai_kriteria**
   ```
   id_nilai | id_karyawan | id_kriteria | id_penilai | nilai | keterangan | tanggal_penilaian | created_at | updated_at
   ```
   **Fungsi:** Menyimpan nilai yang diberikan penilai untuk setiap karyawan per kriteria

6. **perbandingan_ahp**
   ```
   id_perbandingan | id_penilai | kriteria_1 | kriteria_2 | nilai_perbandingan | created_at | updated_at
   ```
   **Fungsi:** Menyimpan perbandingan berpasangan untuk AHP

7. **hasil_perangkingan**
   ```
   id_hasil | id_karyawan | skor_ahp | ranking | tanggal_perhitungan | status
   ```
   **Fungsi:** Menyimpan hasil akhir perhitungan AHP

---

## 🔐 User Management

### Default User
```
Username: admin
Password: admin
```

### Password Hashing
- Menggunakan bcrypt
- Untuk update password: gunakan tools online bcrypt checker atau command PHP
- **IMPORTANT:** Ubah password default setelah instalasi!

---

## 🎯 Workflow Penggunaan Sistem

```
┌─────────────────────────────────────────┐
│  LOGIN (index.php)                      │
│  Username: admin, Password: admin       │
└────────────┬────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────────┐
│  MENU UTAMA (menu.php)                   │
│  - Tim Penilai, Karyawan, Kriteria       │
│  - Perhitungan, Laporan, Informasi       │
└────────────┬─────────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
    ▼                 ▼
Setup Data        Input Nilai
(Tim & Karyawan)  (Nilai Kriteria)
    │                 │
    └────────┬────────┘
             │
             ▼
   ┌──────────────────────┐
   │ Jalankan Perhitungan │
   │ AHP (perhitungan/)   │
   └──────────┬───────────┘
              │
              ▼
   ┌──────────────────────┐
   │ Lihat Hasil & Laporan│
   │ (laporan/)           │
   └──────────────────────┘
```

---

## 🚀 Cara Menggunakan Sistem

### Step 1: Persiapan Data
1. Masuk menu **Tim Penilai**
2. Tambahkan semua penilai/evaluator
3. Masuk menu **Karyawan**
4. Tambahkan semua karyawan yang akan dinilai

### Step 2: Input Penilaian
1. Masuk menu **Nilai Kriteria**
2. Setiap penilai memberikan nilai untuk setiap karyawan
3. Nilai dapat diinput berkali-kali dari penilai berbeda

### Step 3: Jalankan Perhitungan
1. Masuk menu **Perhitungan AHP**
2. Klik tombol "Jalankan Perhitungan AHP"
3. Sistem akan menghitung dan generate ranking

### Step 4: Lihat Hasil
1. Masuk menu **Laporan**
2. Lihat hasil perangkingan
3. Filter berdasarkan tanggal jika perlu
4. Print untuk dokumentasi

---

## 🛠️ Teknologi Stack

| Komponen | Teknologi | Versi |
|----------|-----------|-------|
| Backend | PHP | 7.0+ |
| Database | MySQL | 5.5+ |
| Frontend | HTML5, CSS3, JavaScript | - |
| Security | bcrypt | - |
| Database Access | MySQLi (OOP) | - |

---

## 📊 File Statistics

| Kategori | Jumlah |
|----------|--------|
| PHP Files | 9 |
| SQL Files | 2 |
| Documentation | 4 |
| Database Tables | 7 |
| Default Kriteria | 5 |
| Folder/Module | 7 |

---

## 🔍 File Lookup Table

### Dengan Fitur "Tim Penilai"
Cari file: `/tim_penilai/index.php`
- CRUD operations untuk tim penilai
- Simpan, ubah, hapus, daftar

### Dengan Fitur "Input Nilai Kriteria"
Cari file: `/kriteria/index.php`
- Input nilai dari multiple penilai
- Validasi nilai 0-100

### Untuk Perhitungan AHP
File utama: `/perhitungan/index.php`
Library: `/lib/AHP.php`
- Algorithm implementation
- Score calculation
- Result storage

### Untuk Laporan
Cari file: `/laporan/index.php`
- Display hasil ranking
- Filter dan statistik

---

## 💡 Tips Menggunakan Project

1. **Read First** - Baca semua dokumentasi sebelum mulai
2. **Sample Data** - Import `sample_data.sql` untuk testing cepat
3. **Check Config** - Edit `config.php` sesuai setup MySQL Anda
4. **Test Flow** - Follow workflow yang sudah dijelaskan
5. **Backup Data** - Backup database secara berkala

---

## ⚠️ Important Notes

1. ✅ Database harus di-import terlebih dahulu (database.sql)
2. ✅ Config.php harus dikonfigurasi dengan benar
3. ✅ PHP dan MySQL harus sudah running
4. ✅ Ubah default password setelah instalasi
5. ✅ Backup database secara berkala

---

## 📞 Troubleshooting Quick Links

- **Database Error?** → Baca bagian Troubleshooting di README.md
- **Installation Problem?** → Baca INSTALL.md dengan detail 3 metode
- **How to Use?** → Baca README.md section "Penggunaan"
- **Understanding AHP?** → Baca informasi/index.php di aplikasi

---

## 🎓 Learning Resources

Untuk memahami lebih dalam:

1. **Metode AHP** - Lihat menu Informasi di aplikasi
2. **Database Structure** - Review database.sql
3. **Code Architecture** - Baca file-file PHP dengan comments
4. **Sample Data** - Run sample_data.sql dan explore

---

## ✅ Checklist Sebelum Deploy

- [ ] PHP 7.0+ sudah terinstall
- [ ] MySQL 5.5+ sudah running
- [ ] Database `ahp_karyawan` dibuat
- [ ] `database.sql` sudah di-import
- [ ] `config.php` sudah dikonfigurasi
- [ ] Semua file sudah diupload dengan benar
- [ ] File permissions sudah diset (755)
- [ ] Akses aplikasi dari browser berjalan
- [ ] Login berhasil dengan admin/admin
- [ ] Password default sudah diubah
- [ ] Database backup sudah dibuat

---

**Selamat menggunakan Sistem AHP Pencarian Karyawan Terbaik!** 🎉

Untuk pertanyaan lebih lanjut, silakan refer ke dokumentasi yang tersedia.
