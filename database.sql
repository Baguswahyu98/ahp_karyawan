-- Database untuk Aplikasi AHP Pencarian Karyawan Terbaik
CREATE DATABASE IF NOT EXISTS ahp_karyawan;
USE ahp_karyawan;

-- Tabel Pengguna
CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna INT PRIMARY KEY AUTO_INCREMENT,
  nama_pengguna VARCHAR(50) UNIQUE NOT NULL,
  kata_sandi VARCHAR(255) NOT NULL,
  nama_lengkap VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Tim Penilai
CREATE TABLE IF NOT EXISTS tim_penilai (
  id_penilai INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  jabatan VARCHAR(100) NOT NULL,
  pendidikan VARCHAR(50) NOT NULL,
  tanggal_penilaian DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Karyawan
CREATE TABLE IF NOT EXISTS karyawan (
  id_karyawan INT PRIMARY KEY AUTO_INCREMENT,
  nama VARCHAR(100) NOT NULL,
  nip VARCHAR(50) UNIQUE NOT NULL,
  jabatan VARCHAR(100),
  departemen VARCHAR(100),
  tanggal_bergabung DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Kriteria
CREATE TABLE IF NOT EXISTS kriteria (
  id_kriteria INT PRIMARY KEY AUTO_INCREMENT,
  nama_kriteria VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  bobot DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Nilai Kriteria
CREATE TABLE IF NOT EXISTS nilai_kriteria (
  id_nilai INT PRIMARY KEY AUTO_INCREMENT,
  id_karyawan INT NOT NULL,
  id_kriteria INT NOT NULL,
  id_penilai INT NOT NULL,
  nilai DECIMAL(5,2),
  keterangan TEXT,
  tanggal_penilaian DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_karyawan) REFERENCES karyawan(id_karyawan) ON DELETE CASCADE,
  FOREIGN KEY (id_kriteria) REFERENCES kriteria(id_kriteria) ON DELETE CASCADE,
  FOREIGN KEY (id_penilai) REFERENCES tim_penilai(id_penilai) ON DELETE CASCADE
);

-- Tabel Perbandingan Berpasangan (untuk AHP)
CREATE TABLE IF NOT EXISTS perbandingan_ahp (
  id_perbandingan INT PRIMARY KEY AUTO_INCREMENT,
  id_penilai INT NOT NULL,
  kriteria_1 INT NOT NULL,
  kriteria_2 INT NOT NULL,
  nilai_perbandingan DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_penilai) REFERENCES tim_penilai(id_penilai) ON DELETE CASCADE,
  FOREIGN KEY (kriteria_1) REFERENCES kriteria(id_kriteria) ON DELETE CASCADE,
  FOREIGN KEY (kriteria_2) REFERENCES kriteria(id_kriteria) ON DELETE CASCADE
);

-- Tabel Hasil Perangkingan
CREATE TABLE IF NOT EXISTS hasil_perangkingan (
  id_hasil INT PRIMARY KEY AUTO_INCREMENT,
  id_karyawan INT NOT NULL,
  skor_ahp DECIMAL(10,6),
  ranking INT,
  tanggal_perhitungan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50),
  FOREIGN KEY (id_karyawan) REFERENCES karyawan(id_karyawan) ON DELETE CASCADE,
  UNIQUE KEY unique_rank (tanggal_perhitungan, id_karyawan)
);

-- Insert Data Default
INSERT INTO pengguna (nama_pengguna, kata_sandi, nama_lengkap, email) VALUES 
('admin', '$2y$10$YIjlrBxVnB2BTVe6aDg9uenCrHAb4RTN4yvFQ5b6qvfHu1bMZ1FJa', 'Administrator', 'admin@ahp.com');

-- Kriteria Standar
INSERT INTO kriteria (nama_kriteria, deskripsi, bobot) VALUES
('Kualitas Kerja', 'Tingkat kualitas hasil pekerjaan', 0.25),
('Kedisiplinan', 'Kehadiran dan ketepatan waktu', 0.20),
('Kerjasama Tim', 'Kemampuan bekerja sama dengan tim', 0.20),
('Inisiatif', 'Kemampuan mengambil inisiatif dan inovasi', 0.20),
('Komunikasi', 'Kemampuan komunikasi dan presentasi', 0.15);
