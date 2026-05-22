<?php
require_once '../config.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../index.php");
    exit();
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Informasi - Sistem AHP</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f5f7fa;
        }
        
        .navbar {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .navbar a {
            color: white;
            text-decoration: none;
            margin-left: 20px;
        }
        
        .container {
            max-width: 1000px;
            margin: 20px auto;
            padding: 20px;
        }
        
        .card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            margin-bottom: 30px;
        }
        
        .card h2 {
            color: #333;
            margin-bottom: 15px;
            font-size: 24px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 10px;
        }
        
        .card h3 {
            color: #667eea;
            margin-top: 20px;
            margin-bottom: 10px;
            font-size: 18px;
        }
        
        .card p {
            color: #666;
            line-height: 1.8;
            margin-bottom: 15px;
        }
        
        .card ul {
            margin-left: 30px;
            margin-bottom: 15px;
        }
        
        .card li {
            color: #666;
            margin-bottom: 10px;
            line-height: 1.6;
        }
        
        .table-criteria {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        
        .table-criteria th {
            background: #667eea;
            color: white;
            padding: 12px;
            text-align: left;
        }
        
        .table-criteria td {
            padding: 12px;
            border-bottom: 1px solid #ddd;
        }
        
        .table-criteria tr:hover {
            background: #f8f9fa;
        }
        
        .highlight {
            background: #fff3cd;
            padding: 2px 6px;
            border-radius: 3px;
        }
        
        .feature-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        
        .feature-item {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
        }
        
        .feature-item h4 {
            color: #667eea;
            margin-bottom: 10px;
        }
        
        .feature-item p {
            font-size: 14px;
            margin: 0;
        }
    </style>
</head>
<body>
    <div class="navbar">
        <h1>ℹ️ Informasi Sistem</h1>
        <div>
            <a href="../menu.php">← Kembali</a>
        </div>
    </div>
    
    <div class="container">
        <!-- Tentang Aplikasi -->
        <div class="card">
            <h2>🏆 Tentang Sistem AHP Pencarian Karyawan Terbaik</h2>
            
            <p>Sistem ini dirancang untuk membantu organisasi dalam mengidentifikasi dan merangking karyawan terbaik 
            menggunakan metode <span class="highlight">Analytic Hierarchy Process (AHP)</span>, sebuah teknik pengambilan 
            keputusan multi-kriteria yang telah terbukti efektif.</p>
            
            <h3>🎯 Tujuan Sistem</h3>
            <ul>
                <li>Memberikan penilaian yang objektif dan terukur terhadap performa karyawan</li>
                <li>Membantu pengambilan keputusan dalam promosi, penghargaan, atau pengembangan karir</li>
                <li>Menggunakan multiple criteria dan expert judgment untuk hasil yang komprehensif</li>
                <li>Meningkatkan transparansi dalam proses penilaian karyawan</li>
            </ul>
        </div>
        
        <!-- Metode AHP -->
        <div class="card">
            <h2>📚 Metode AHP (Analytic Hierarchy Process)</h2>
            
            <p>AHP adalah metode yang dikembangkan oleh Thomas L. Saaty untuk membantu pengambilan keputusan 
            yang melibatkan banyak alternatif dan kriteria.</p>
            
            <h3>Karakteristik AHP</h3>
            <ul>
                <li><strong>Terstruktur:</strong> Masalah dipecah menjadi elemen-elemen hirarki</li>
                <li><strong>Logis:</strong> Menggunakan pair-wise comparison untuk konsistensi</li>
                <li><strong>Kuantitatif:</strong> Menghasilkan angka yang dapat dianalisis</li>
                <li><strong>Fleksibel:</strong> Dapat disesuaikan dengan berbagai kriteria</li>
            </ul>
            
            <h3>Langkah-Langkah AHP</h3>
            <ol style="margin-left: 30px; margin-top: 15px;">
                <li style="margin-bottom: 10px;"><strong>Dekomposisi:</strong> Memecah masalah menjadi hirarki tujuan, kriteria, dan alternatif</li>
                <li style="margin-bottom: 10px;"><strong>Pairwise Comparison:</strong> Membandingkan elemen-elemen secara berpasangan</li>
                <li style="margin-bottom: 10px;"><strong>Prioritas Lokal:</strong> Menghitung prioritas dari setiap perbandingan</li>
                <li style="margin-bottom: 10px;"><strong>Prioritas Global:</strong> Mengagregasi prioritas untuk mendapatkan skor akhir</li>
                <li style="margin-bottom: 10px;"><strong>Konsistensi:</strong> Memeriksa konsistensi dari penilaian</li>
            </ol>
        </div>
        
        <!-- Kriteria Penilaian -->
        <div class="card">
            <h2>📋 Kriteria Penilaian Default</h2>
            
            <p>Sistem ini menggunakan 5 kriteria utama untuk menilai karyawan:</p>
            
            <table class="table-criteria">
                <thead>
                    <tr>
                        <th>Kriteria</th>
                        <th>Deskripsi</th>
                        <th>Bobot</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Kualitas Kerja</strong></td>
                        <td>Tingkat kualitas hasil pekerjaan yang dihasilkan</td>
                        <td>25%</td>
                    </tr>
                    <tr>
                        <td><strong>Kedisiplinan</strong></td>
                        <td>Kehadiran, ketepatan waktu, dan kepatuhan terhadap peraturan</td>
                        <td>20%</td>
                    </tr>
                    <tr>
                        <td><strong>Kerjasama Tim</strong></td>
                        <td>Kemampuan bekerja sama dan kolaborasi dengan tim</td>
                        <td>20%</td>
                    </tr>
                    <tr>
                        <td><strong>Inisiatif</strong></td>
                        <td>Kemampuan mengambil inisiatif dan inovasi dalam bekerja</td>
                        <td>20%</td>
                    </tr>
                    <tr>
                        <td><strong>Komunikasi</strong></td>
                        <td>Kemampuan komunikasi dan presentasi yang efektif</td>
                        <td>15%</td>
                    </tr>
                </tbody>
            </table>
            
            <p style="margin-top: 15px; font-style: italic; color: #999;">
                <strong>Catatan:</strong> Kriteria dan bobot dapat disesuaikan sesuai dengan kebutuhan organisasi.
            </p>
        </div>
        
        <!-- Fitur Sistem -->
        <div class="card">
            <h2>✨ Fitur Utama Sistem</h2>
            
            <div class="feature-grid">
                <div class="feature-item">
                    <h4>👥 Tim Penilai</h4>
                    <p>Kelola data para penilai yang akan mengevaluasi karyawan dengan data lengkap dan terorganisir</p>
                </div>
                
                <div class="feature-item">
                    <h4>👔 Data Karyawan</h4>
                    <p>Manajemen data karyawan yang komprehensif termasuk NIP, jabatan, dan departemen</p>
                </div>
                
                <div class="feature-item">
                    <h4>📊 Penilaian Kriteria</h4>
                    <p>Input nilai kriteria untuk setiap karyawan dari multiple penilai secara efisien</p>
                </div>
                
                <div class="feature-item">
                    <h4>🧮 Perhitungan AHP</h4>
                    <p>Perhitungan otomatis menggunakan algoritma AHP untuk menghasilkan skor yang objektif</p>
                </div>
                
                <div class="feature-item">
                    <h4>📈 Laporan Detail</h4>
                    <p>Laporan komprehensif dengan visualisasi data dan statistik yang detail</p>
                </div>
                
                <div class="feature-item">
                    <h4>🔒 Keamanan</h4>
                    <p>Sistem login dengan enkripsi password untuk menjaga kerahasiaan data</p>
                </div>
            </div>
        </div>
        
        <!-- Cara Menggunakan -->
        <div class="card">
            <h2>🚀 Cara Menggunakan Sistem</h2>
            
            <h3>1. Persiapan Data</h3>
            <ul>
                <li>Masuk ke menu <strong>Tim Penilai</strong> dan tambahkan semua penilai yang akan melakukan evaluasi</li>
                <li>Masuk ke menu <strong>Karyawan</strong> dan input data semua karyawan yang akan dinilai</li>
            </ul>
            
            <h3>2. Input Penilaian</h3>
            <ul>
                <li>Masuk ke menu <strong>Nilai Kriteria</strong></li>
                <li>Setiap penilai memberikan nilai (0-100) untuk setiap karyawan pada setiap kriteria</li>
                <li>Nilai dapat diinput berkali-kali dari penilai yang berbeda</li>
            </ul>
            
            <h3>3. Jalankan Perhitungan</h3>
            <ul>
                <li>Masuk ke menu <strong>Perhitungan AHP</strong></li>
                <li>Klik tombol "Jalankan Perhitungan AHP"</li>
                <li>Sistem akan menghitung dan menghasilkan perangkingan karyawan</li>
            </ul>
            
            <h3>4. Lihat Hasil</h3>
            <ul>
                <li>Masuk ke menu <strong>Laporan</strong> untuk melihat hasil perangkingan</li>
                <li>Anda dapat memfilter laporan berdasarkan tanggal</li>
                <li>Laporan dapat dicetak untuk keperluan dokumentasi</li>
            </ul>
        </div>
        
        <!-- Interpretasi Hasil -->
        <div class="card">
            <h2>📊 Interpretasi Hasil</h2>
            
            <h3>Skor AHP</h3>
            <p>Skor AHP berkisar dari 0 hingga 1, dengan penjelasan:</p>
            <ul>
                <li><strong>0.0 - 0.3:</strong> Performa rendah</li>
                <li><strong>0.3 - 0.6:</strong> Performa sedang</li>
                <li><strong>0.6 - 0.8:</strong> Performa baik</li>
                <li><strong>0.8 - 1.0:</strong> Performa sangat baik</li>
            </ul>
            
            <h3>Ranking</h3>
            <p>Ranking 1 menunjukkan karyawan dengan performa terbaik berdasarkan kriteria yang telah ditetapkan.</p>
        </div>
        
        <!-- Informasi Teknis -->
        <div class="card">
            <h2>⚙️ Informasi Teknis</h2>
            
            <p><strong>Teknologi yang Digunakan:</strong></p>
            <ul>
                <li><strong>Backend:</strong> PHP (Server-side scripting)</li>
                <li><strong>Database:</strong> MySQL (Relational Database Management System)</li>
                <li><strong>Frontend:</strong> HTML5, CSS3, JavaScript</li>
                <li><strong>Enkripsi Password:</strong> bcrypt</li>
            </ul>
            
            <p style="margin-top: 15px;"><strong>Kompatibilitas Browser:</strong></p>
            <ul>
                <li>Chrome (versi terbaru)</li>
                <li>Firefox (versi terbaru)</li>
                <li>Safari (versi terbaru)</li>
                <li>Edge (versi terbaru)</li>
            </ul>
        </div>
        
        <!-- Kontak & Support -->
        <div class="card">
            <h2>📞 Kontak & Dukungan</h2>
            
            <p><strong>Versi Sistem:</strong> 1.0.0</p>
            <p><strong>Terakhir Diperbarui:</strong> <?php echo date('d F Y'); ?></p>
            <p><strong>Pengembang:</strong> Tim Sistem Informasi</p>
            
            <p style="margin-top: 20px; font-size: 14px; color: #999;">
                Untuk pertanyaan atau laporan bug, silakan hubungi administrator sistem.
            </p>
        </div>
    </div>
</body>
</html>
