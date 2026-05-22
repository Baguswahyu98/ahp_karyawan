<?php
require_once 'config.php';

// Cek session login
if (!isset($_SESSION['user_id'])) {
    header("Location: index.php");
    exit();
}

$nama_user = $_SESSION['nama_lengkap'];
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Menu Utama - Sistem AHP Pencarian Karyawan Terbaik</title>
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
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .navbar h1 {
            font-size: 24px;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        
        .btn-logout {
            background: #ff6b6b;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        }
        
        .btn-logout:hover {
            background: #ee5a52;
        }
        
        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 20px;
        }
        
        .welcome-section {
            background: white;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 30px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
        }
        
        .welcome-section h2 {
            color: #333;
            margin-bottom: 10px;
        }
        
        .welcome-section p {
            color: #666;
        }
        
        .menu-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 30px;
        }
        
        .menu-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            text-decoration: none;
            color: #333;
            transition: all 0.3s;
            text-align: center;
            border-top: 4px solid #667eea;
        }
        
        .menu-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
        }
        
        .menu-icon {
            font-size: 48px;
            margin-bottom: 15px;
        }
        
        .menu-card h3 {
            font-size: 18px;
            margin-bottom: 10px;
            color: #333;
        }
        
        .menu-card p {
            font-size: 14px;
            color: #666;
        }
        
        .menu-card.tim-penilai {
            border-top-color: #4ecdc4;
        }
        
        .menu-card.karyawan {
            border-top-color: #45b7d1;
        }
        
        .menu-card.kriteria {
            border-top-color: #f7b731;
        }
        
        .menu-card.perhitungan {
            border-top-color: #ee5a6f;
        }
        
        .menu-card.laporan {
            border-top-color: #5f27cd;
        }
        
        .menu-card.informasi {
            border-top-color: #00d2d3;
        }
    </style>
</head>
<body>
    <div class="navbar">
        <h1>🏆 Sistem AHP Pencarian Karyawan Terbaik</h1>
        <div class="user-info">
            <span>Selamat datang, <strong><?php echo $nama_user; ?></strong></span>
            <a href="logout.php" class="btn-logout">Logout</a>
        </div>
    </div>
    
    <div class="container">
        <div class="welcome-section">
            <h2>Selamat Datang!</h2>
            <p>Aplikasi ini dibuat untuk membantu perusahaan dalam menentukan 
        karyawan terbaik secara objektif, cepat, dan akurat menggunakan 
        metode AHP (Analytic Hierarchy Process). 
        
        
        Sistem ini melakukan proses penilaian berdasarkan beberapa 
        kriteria seperti disiplin, tanggung jawab, kerjasama, kehadiran, 
        dan kinerja karyawan sehingga hasil keputusan yang diperoleh 
        menjadi lebih efektif dan tepat sasaran.
        
        Dengan adanya aplikasi ini diharapkan proses pengambilan keputusan 
        dalam pemilihan karyawan terbaik dapat dilakukan secara terkomputerisasi, 
        transparan, serta mampu meningkatkan kualitas penilaian di perusahaan.</p>
        </div>
        
        <div class="menu-grid">
            <a href="tim_penilai/index.php" class="menu-card tim-penilai">
                <div class="menu-icon">👥</div>
                <h3>Tim Penilai</h3>
                <p>Kelola data tim penilai yang akan mengevaluasi karyawan</p>
            </a>
            
            <a href="karyawan/index.php" class="menu-card karyawan">
                <div class="menu-icon">👔</div>
                <h3>Karyawan</h3>
                <p>Kelola data karyawan yang akan dinilai</p>
            </a>
            
            <a href="kriteria/index.php" class="menu-card kriteria">
                <div class="menu-icon">📋</div>
                <h3>Nilai Kriteria</h3>
                <p>Input nilai kriteria penilaian untuk setiap karyawan</p>
            </a>
            
            <a href="perhitungan/index.php" class="menu-card perhitungan">
                <div class="menu-icon">🧮</div>
                <h3>Perhitungan AHP</h3>
                <p>Hitung skor dan perangkingan karyawan terbaik</p>
            </a>
            
            <a href="laporan/index.php" class="menu-card laporan">
                <div class="menu-icon">📊</div>
                <h3>Laporan</h3>
                <p>Lihat hasil perhitungan dan perangkingan karyawan</p>
            </a>
            
            <a href="informasi/index.php" class="menu-card informasi">
                <div class="menu-icon">ℹ️</div>
                <h3>Informasi</h3>
                <p>Pelajari lebih lanjut tentang metode AHP</p>
            </a>
        </div>
    </div>
</body>
</html>
