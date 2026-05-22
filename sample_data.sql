-- ============================================================
-- SAMPLE DATA UNTUK TESTING SISTEM AHP KARYAWAN
-- ============================================================

-- Hapus data lama (opsional, jalankan jika ingin reset)
-- DELETE FROM hasil_perangkingan;
-- DELETE FROM nilai_kriteria;
-- DELETE FROM perbandingan_ahp;
-- DELETE FROM karyawan;
-- DELETE FROM tim_penilai;

-- ============================================================
-- SAMPLE DATA TIM PENILAI
-- ============================================================

INSERT INTO tim_penilai (nama, jabatan, pendidikan, tanggal_penilaian) VALUES
('Budi Santoso', 'Manajer HRD', 'S1', '2024-01-15'),
('Siti Nurhaliza', 'Supervisor', 'S1', '2024-01-15'),
('Ahmad Hidayat', 'Direktur Operasional', 'S2', '2024-01-15'),
('Rina Wijaya', 'Kepala Tim', 'S1', '2024-01-15'),
('Hendra Kusuma', 'Manager Divisi', 'S1', '2024-01-15');

-- ============================================================
-- SAMPLE DATA KARYAWAN
-- ============================================================

INSERT INTO karyawan (nama, nip, jabatan, departemen, tanggal_bergabung) VALUES
('Anto Supriyanto', '001-2020', 'Staff IT', 'Departemen IT', '2020-03-15'),
('Dini Rahayu', '002-2020', 'Staff IT', 'Departemen IT', '2020-05-10'),
('Eka Putra', '003-2019', 'Senior Staff', 'Departemen IT', '2019-01-20'),
('Fajar Rizki', '004-2021', 'Staff Marketing', 'Marketing', '2021-02-14'),
('Gita Handara', '005-2020', 'Staff HR', 'HR', '2020-06-01'),
('Hendra Budiman', '006-2018', 'Koordinator Proyek', 'Departemen IT', '2018-11-05'),
('Indah Santoso', '007-2021', 'Staff Keuangan', 'Keuangan', '2021-04-10'),
('Joko Mandiri', '008-2020', 'Staff Operasional', 'Operasional', '2020-08-22');

-- ============================================================
-- SAMPLE DATA NILAI KRITERIA
-- ============================================================
-- Penilai 1: Budi Santoso untuk semua karyawan
INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian) VALUES
(1, 1, 1, 85, 'Hasil pekerjaan sangat rapi dan sesuai deadline', '2024-01-15'),
(1, 2, 1, 90, 'Kehadiran sempurna, tidak pernah terlambat', '2024-01-15'),
(1, 3, 1, 80, 'Cukup baik dalam bekerja sama dengan tim', '2024-01-15'),
(1, 4, 1, 88, 'Memiliki inisiatif dalam mengembangkan sistem', '2024-01-15'),
(1, 5, 1, 82, 'Komunikasi cukup jelas dan efektif', '2024-01-15'),

(2, 1, 1, 90, 'Kualitas hasil sangat tinggi dan detail', '2024-01-15'),
(2, 2, 1, 85, 'Kehadiran baik, jarang sekali terlambat', '2024-01-15'),
(2, 3, 1, 88, 'Sangat kolaboratif dan membantu rekan kerja', '2024-01-15'),
(2, 4, 1, 92, 'Selalu memiliki ide-ide inovatif baru', '2024-01-15'),
(2, 5, 1, 87, 'Presentasi dan komunikasi sangat baik', '2024-01-15'),

(3, 1, 1, 92, 'Kualitas kerjanya yang terbaik di tim', '2024-01-15'),
(3, 2, 1, 95, 'Kehadiran sempurna, sangat disiplin', '2024-01-15'),
(3, 3, 1, 90, 'Memimpin dengan baik dan suportif', '2024-01-15'),
(3, 4, 1, 88, 'Banyak kontribusi inovasi untuk perusahaan', '2024-01-15'),
(3, 5, 1, 89, 'Komunikasi dan presentasi profesional', '2024-01-15'),

(4, 1, 1, 78, 'Hasil cukup baik namun kadang ada revisi', '2024-01-15'),
(4, 2, 1, 82, 'Kehadiran baik', '2024-01-15'),
(4, 3, 1, 80, 'Kerjasama cukup baik dengan tim', '2024-01-15'),
(4, 4, 1, 75, 'Kurang inisiatif dalam mengembangkan ide', '2024-01-15'),
(4, 5, 1, 79, 'Komunikasi masih bisa ditingkatkan', '2024-01-15'),

(5, 1, 1, 80, 'Hasil baik sesuai SOP', '2024-01-15'),
(5, 2, 1, 88, 'Kehadiran sangat baik, konsisten', '2024-01-15'),
(5, 3, 1, 85, 'Bekerja sama dengan baik dalam tim', '2024-01-15'),
(5, 4, 1, 81, 'Memiliki inisiatif untuk proses improvement', '2024-01-15'),
(5, 5, 1, 83, 'Komunikasi jelas dan responsif', '2024-01-15'),

-- Penilai 2: Siti Nurhaliza
INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian) VALUES
(1, 1, 2, 84, 'Kualitas baik, konsisten', '2024-01-15'),
(1, 2, 2, 88, 'Kedisiplinan sangat baik', '2024-01-15'),
(1, 3, 2, 82, 'Kolaborasi cukup baik', '2024-01-15'),
(1, 4, 2, 86, 'Inisiatif dalam pekerjaan', '2024-01-15'),
(1, 5, 2, 80, 'Komunikasi cukup efektif', '2024-01-15'),

(2, 1, 2, 91, 'Hasil kerjanya sangat memuaskan', '2024-01-15'),
(2, 2, 2, 87, 'Selalu tepat waktu', '2024-01-15'),
(2, 3, 2, 89, 'Tim player yang baik', '2024-01-15'),
(2, 4, 2, 90, 'Selalu ada ide segar', '2024-01-15'),
(2, 5, 2, 88, 'Komunikasi sangat bagus', '2024-01-15'),

(3, 1, 2, 90, 'Senior dengan hasil terbaik', '2024-01-15'),
(3, 2, 2, 93, 'Contoh disiplin untuk tim lain', '2024-01-15'),
(3, 3, 2, 92, 'Leadership yang excellent', '2024-01-15'),
(3, 4, 2, 87, 'Inovasi berkelanjutan', '2024-01-15'),
(3, 5, 2, 90, 'Presentasi dan komunikasi great', '2024-01-15');

-- Penilai 3: Ahmad Hidayat
INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian) VALUES
(1, 1, 3, 86, 'Kualitas kerja memuaskan', '2024-01-15'),
(1, 2, 3, 89, 'Disiplin tinggi', '2024-01-15'),
(1, 3, 3, 81, 'Kolaborasi dapat ditingkatkan', '2024-01-15'),
(1, 4, 3, 87, 'Inisiatif baik', '2024-01-15'),
(1, 5, 3, 81, 'Komunikasi standar', '2024-01-15'),

(2, 1, 3, 89, 'Hasil sangat berkualitas', '2024-01-15'),
(2, 2, 3, 86, 'Kehadiran baik', '2024-01-15'),
(2, 3, 3, 87, 'Bekerjasama dengan baik', '2024-01-15'),
(2, 4, 3, 91, 'Ide-ide bagus terus muncul', '2024-01-15'),
(2, 5, 3, 86, 'Komunikasi efektif', '2024-01-15'),

(3, 1, 3, 94, 'Senior performer terbaik', '2024-01-15'),
(3, 2, 3, 96, 'Disiplin sempurna', '2024-01-15'),
(3, 3, 3, 91, 'Leader yang responsif', '2024-01-15'),
(3, 4, 3, 89, 'Banyak kontribusi inovasi', '2024-01-15'),
(3, 5, 3, 91, 'Komunikasi profesional', '2024-01-15');

-- ============================================================
-- NOTES UNTUK TESTING
-- ============================================================
-- 
-- Data diatas sudah cukup untuk testing semua fitur:
-- 
-- 1. Go to "Tim Penilai" - Lihat 5 penilai
-- 2. Go to "Karyawan" - Lihat 8 karyawan
-- 3. Go to "Nilai Kriteria" - Lihat penilaian sudah diinput
-- 4. Go to "Perhitungan AHP" - Klik hitung untuk generate ranking
-- 5. Go to "Laporan" - Lihat hasil ranking beserta skor
-- 
-- EXPECTED RANKING (berdasarkan data di atas):
-- Ranking 1: Eka Putra (id: 3) - Senior dengan skor tertinggi
-- Ranking 2: Dini Rahayu (id: 2) - Staff IT dengan performa excellent
-- Ranking 3: Anto Supriyanto (id: 1) - Staff IT performa baik
-- Ranking 4+: Karyawan lain berdasarkan nilai mereka
--
-- ============================================================
