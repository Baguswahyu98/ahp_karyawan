# 🚀 Panduan Instalasi Lengkap - Sistem AHP Karyawan

Panduan langkah demi langkah untuk menginstall dan mengkonfigurasi aplikasi.

## Prasyarat

Pastikan Anda memiliki:
- **XAMPP/WAMP/LAMP** (Apache + MySQL + PHP) sudah terinstall
- Akses ke phpmyadmin atau MySQL command line
- Text editor untuk editing file (Notepad++, VS Code, dll)

---

## 📋 Metode Instalasi

Pilih salah satu metode yang sesuai dengan setup Anda:

### Metode 1: Menggunakan XAMPP (Windows) - RECOMMENDED ✅

#### Step 1: Download dan Install XAMPP

1. Download XAMPP dari https://www.apachefriends.org/
2. Pilih versi dengan PHP 7.0 atau lebih tinggi
3. Install dan pastikan Apache dan MySQL dijalankan

#### Step 2: Persiapan Folder

1. Ekstrak file aplikasi
2. Copy folder `ahp_karyawan` ke:
   ```
   C:\xampp\htdocs\ahp_karyawan
   ```
3. Pastikan struktur folder:
   ```
   C:\xampp\htdocs\
   └── ahp_karyawan\
       ├── index.php
       ├── menu.php
       ├── config.php
       ├── database.sql
       └── ... (folder dan file lainnya)
   ```

#### Step 3: Buat Database

1. Buka XAMPP Control Panel
2. Klik "Start" untuk Apache dan MySQL
3. Buka browser dan akses: `http://localhost/phpmyadmin`
4. Di halaman phpMyAdmin:
   - Klik menu "SQL" atau "New"
   - Copy isi file `database.sql`
   - Paste ke text area SQL
   - Klik "Go" atau "Execute"

Atau gunakan cara alternatif:
1. Buka MySQL Command Prompt (dari XAMPP folder)
2. Login:
   ```bash
   mysql -u root -p
   ```
   (Tekan Enter jika tidak ada password)
3. Paste seluruh kode dari `database.sql`

#### Step 4: Konfigurasi Aplikasi

1. Buka file `config.php` dengan text editor
2. Sesuaikan konfigurasi:
   ```php
   define('DB_HOST', 'localhost');  // Biasanya localhost
   define('DB_USER', 'root');       // User default XAMPP
   define('DB_PASS', '');           // Password (kosong jika default)
   define('DB_NAME', 'ahp_karyawan');
   ```
3. Save file

#### Step 5: Jalankan Aplikasi

1. Buka browser (Chrome, Firefox, dll)
2. Ketik di address bar:
   ```
   http://localhost/ahp_karyawan/
   ```
3. Aplikasi akan membuka halaman login

---

### Metode 2: Menggunakan Linux/Ubuntu dengan Apache

#### Step 1: Instalasi Packages

```bash
# Update system
sudo apt-get update

# Install Apache, MySQL, PHP
sudo apt-get install apache2 mysql-server php php-mysql php-cli

# Enable mod_rewrite (optional)
sudo a2enmod rewrite
sudo systemctl restart apache2
```

#### Step 2: Persiapan Folder

```bash
# Navigate ke webroot
cd /var/www/html

# Copy aplikasi
sudo cp -r ahp_karyawan /var/www/html/

# Set permissions
sudo chown -R www-data:www-data /var/www/html/ahp_karyawan
sudo chmod -R 755 /var/www/html/ahp_karyawan
```

#### Step 3: Buat Database

```bash
# Login ke MySQL
mysql -u root -p

# Jalankan SQL dari file
mysql -u root -p ahp_karyawan < database.sql
```

#### Step 4: Konfigurasi Application

Edit `config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'password_anda'); // Sesuaikan
define('DB_NAME', 'ahp_karyawan');
```

#### Step 5: Akses Aplikasi

```
http://your-server-ip/ahp_karyawan/
```

---

### Metode 3: Menggunakan cPanel (Hosting)

#### Step 1: Upload Files

1. Login ke cPanel hosting Anda
2. Buka File Manager
3. Navigate ke `public_html`
4. Upload semua file aplikasi ke folder baru `ahp_karyawan`
5. Pastikan permissions di-set ke 755

#### Step 2: Buat Database via cPanel

1. Di cPanel, cari "MySQL Databases"
2. Buat database baru:
   - Database Name: `ahp_karyawan`
   - Username: `user_ahp` (atau sesuai pilihan)
   - Password: (buat password kuat)
3. Klik "Create Database"
4. Klik "Add User to Database" dan set All Privileges

#### Step 3: Import Database

1. Kembali ke MySQL Databases
2. Klik "phpMyAdmin" untuk database yang baru dibuat
3. Klik "Import"
4. Upload file `database.sql` atau copy-paste kode SQL
5. Klik "Go" untuk execute

#### Step 4: Update config.php

Edit `config.php` dengan credentials dari cPanel:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'cpaneluser_ahp'); // Username dari cPanel
define('DB_PASS', 'password_anda');   // Password yang Anda buat
define('DB_NAME', 'cpaneluser_ahp');  // Database name dari cPanel
```

#### Step 5: Akses Aplikasi

```
https://yourdomain.com/ahp_karyawan/
```

---

## ✅ Verifikasi Instalasi

Setelah instalasi, pastikan semua berjalan dengan baik:

### 1. Cek Database

```bash
# Login MySQL
mysql -u root -p

# Pilih database
use ahp_karyawan;

# Lihat tabel
show tables;

# Harusnya menampilkan:
# pengguna
# tim_penilai
# karyawan
# kriteria
# nilai_kriteria
# perbandingan_ahp
# hasil_perangkingan
```

### 2. Cek Koneksi PHP

1. Buat file test `test.php` di folder aplikasi:
```php
<?php
require 'config.php';
if ($koneksi->connect_error) {
    echo "❌ Koneksi Gagal: " . $koneksi->connect_error;
} else {
    echo "✅ Koneksi Berhasil!";
}
?>
```

2. Akses: `http://localhost/ahp_karyawan/test.php`
3. Jika muncul "✅ Koneksi Berhasil!", instalasi OK

### 3. Test Login

1. Akses halaman login: `http://localhost/ahp_karyawan/`
2. Gunakan:
   - Username: `admin`
   - Password: `admin`
3. Jika berhasil masuk ke menu utama, instalasi SELESAI! 🎉

---

## 🔐 Konfigurasi Security

### 1. Ubah Default Password

```bash
# Generate bcrypt hash
# Gunakan tools online: https://www.bcryptchecker.com/
# Input password baru di "Enter password to hash"
# Copy hasilnya

# Atau gunakan PHP command:
php -r 'echo password_hash("password_baru", PASSWORD_BCRYPT);'
```

Update di database:
```sql
UPDATE pengguna 
SET kata_sandi = 'hash_baru_anda' 
WHERE nama_pengguna = 'admin';
```

### 2. Setup HTTPS (Jika di Hosting)

Banyak hosting menyediakan SSL gratis (Let's Encrypt). Aktifkan di cPanel.

### 3. Database Permissions

Jangan berikan semua akses ke user database:
```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON ahp_karyawan.* 
TO 'user_ahp'@'localhost';
FLUSH PRIVILEGES;
```

### 4. Hide PHP Errors di Production

Edit `php.ini`:
```
display_errors = Off
log_errors = On
error_log = /var/log/php_errors.log
```

---

## 📊 Backup Database

### Automatic Backup (Linux Cron)

```bash
# Edit crontab
crontab -e

# Tambahkan:
0 2 * * * mysqldump -u root -p password ahp_karyawan > /backup/ahp_$(date +\%Y\%m\%d).sql
```

### Manual Backup

#### Linux/Mac:
```bash
mysqldump -u root -p ahp_karyawan > backup_ahp_karyawan.sql
```

#### Windows:
```bash
mysqldump -u root -p ahp_karyawan > C:\backup\ahp_karyawan.sql
```

#### Via cPanel:
1. PHPMyAdmin > Database
2. Klik "Export"
3. Format: SQL
4. Download

---

## 🆘 Troubleshooting

### Error: "Access denied for user 'root'@'localhost'"

**Solusi:**
- Pastikan MySQL service sudah running
- Periksa username dan password di `config.php`
- Coba reset MySQL password

### Error: "Database connection failed"

**Solusi:**
- Buka MySQL Command Prompt
- Verifikasi database `ahp_karyawan` ada:
  ```sql
  show databases;
  ```
- Jika tidak ada, import `database.sql` lagi

### Halaman blank / 500 Error

**Solusi:**
- Cek PHP error log
- Pastikan semua file di-upload lengkap
- Periksa file permissions (harus 755)
- Enable error reporting di `config.php`:
  ```php
  error_reporting(E_ALL);
  ini_set('display_errors', 1);
  ```

### Session/Login tidak bekerja

**Solusi:**
- Pastikan folder `tmp` memiliki write permission
- Clear browser cookies
- Restart web server:
  ```bash
  sudo systemctl restart apache2  # Linux
  ```

### Upload file tidak berfungsi

**Solusi:**
- Periksa `max_upload_size` di `php.ini`
- Pastikan folder upload memiliki write permission
- Set permission:
  ```bash
  chmod 777 /path/to/upload/folder
  ```

---

## 📱 Testing di Multiple Devices

Setelah instalasi di localhost, testing di devices lain:

### Di Network yang Sama

1. Buka Command Prompt
2. Ketik `ipconfig` (Windows) atau `ifconfig` (Linux/Mac)
3. Copy IP address lokal (misal: 192.168.1.100)
4. Di device lain, akses: `http://192.168.1.100/ahp_karyawan/`

### Remote Access

1. Setup Port Forwarding di router
2. Atau gunakan ngrok: `ngrok http 80`
3. Akses dari URL yang disediakan ngrok

---

## 🎓 Post-Installation Setup

Setelah instalasi berhasil:

1. **Ubah Default Password** - Security requirement
2. **Add Sample Data** - Test semua fitur
3. **Backup Database** - Jangan lupa backup
4. **Set Backup Schedule** - Automated backups
5. **Train Users** - Ajarkan cara penggunaan ke tim

---

## 📞 FAQ

**Q: Bagaimana jika lupa password?**
A: Reset via database atau contact administrator

**Q: Bisa install di smartphone?**
A: Ya, gunakan Termux + install PHP dan MySQL

**Q: Berapa ukuran database?**
A: Sekitar 1-5 MB tergantung data

**Q: Berapa jumlah user yang bisa?**
A: Unlimited, tergantung server capacity

---

**Installation Guide Complete! ✅**

Jika masih ada masalah, silakan check file `README.md` atau hubungi administrator.

Good luck! 🚀
