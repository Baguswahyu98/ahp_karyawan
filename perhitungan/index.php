<?php
require_once '../config.php';
require_once '../lib/AHP.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../index.php");
    exit();
}

$message = '';
$message_type = '';
$ahp = new AHP($koneksi);

// Proses perhitungan
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['hitung'])) {
    try {
        $hasil = $ahp->hitungSkorAHP();
        
        if (count($hasil) > 0) {
            $ahp->simpanHasilPerhitungan($hasil);
            $message = 'Perhitungan AHP berhasil dilakukan! ' . count($hasil) . ' karyawan telah diproses.';
            $message_type = 'success';
        } else {
            $message = 'Tidak ada data untuk dihitung. Pastikan sudah ada data karyawan dan nilai kriteria.';
            $message_type = 'error';
        }
    } catch (Exception $e) {
        $message = 'Error: ' . $e->getMessage();
        $message_type = 'error';
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Perhitungan AHP - Sistem AHP</title>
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
            max-width: 1200px;
            margin: 20px auto;
            padding: 20px;
        }
        
        .alert {
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 5px;
        }
        
        .alert.success {
            background-color: #d4edda;
            color: #155724;
            border: 1px solid #c3e6cb;
        }
        
        .alert.error {
            background-color: #f8d7da;
            color: #721c24;
            border: 1px solid #f5c6cb;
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
        }
        
        .card p {
            color: #666;
            line-height: 1.6;
            margin-bottom: 15px;
        }
        
        button {
            padding: 12px 30px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s;
            font-size: 16px;
        }
        
        .btn-hitung {
            background: #667eea;
            color: white;
            width: 100%;
        }
        
        .btn-hitung:hover {
            background: #5568d3;
            transform: translateY(-2px);
        }
        
        .info-box {
            background: #e7f3ff;
            border-left: 4px solid #667eea;
            padding: 15px;
            margin: 15px 0;
            border-radius: 5px;
        }
        
        .info-box strong {
            color: #0c5ba7;
        }
        
        .warning-box {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 15px 0;
            border-radius: 5px;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        
        th {
            background: #f8f9fa;
            padding: 12px;
            text-align: left;
            color: #333;
            font-weight: 600;
            border-bottom: 2px solid #dee2e6;
        }
        
        td {
            padding: 12px;
            border-bottom: 1px solid #dee2e6;
        }
        
        tr:hover {
            background: #f8f9fa;
        }
        
        .rank-badge {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 5px 10px;
            border-radius: 20px;
            font-weight: 600;
            display: inline-block;
            min-width: 35px;
            text-align: center;
        }
        
        .score-badge {
            background: #667eea;
            color: white;
            padding: 5px 10px;
            border-radius: 3px;
            font-weight: 600;
        }
        
        .step {
            background: #f8f9fa;
            padding: 15px;
            margin: 15px 0;
            border-radius: 5px;
            border-left: 4px solid #667eea;
        }
        
        .step h4 {
            color: #667eea;
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="navbar">
        <h1>🧮 Perhitungan AHP</h1>
        <div>
            <a href="../menu.php">← Kembali</a>
        </div>
    </div>
    
    <div class="container">
        <?php if ($message): ?>
            <div class="alert <?php echo $message_type; ?>">
                <?php echo $message; ?>
            </div>
        <?php endif; ?>
        
        <!-- Penjelasan Proses -->
        <div class="card">
            <h2>📖 Penjelasan Metode AHP</h2>
            <p>Analytic Hierarchy Process (AHP) adalah metode pengambilan keputusan yang sistematis untuk 
            merangking alternatif (dalam hal ini, karyawan) berdasarkan beberapa kriteria.</p>
            
            <div class="step">
                <h4>1. Dekomposisi Masalah</h4>
                <p>Masalah dipecah menjadi elemen-elemen hirarki: tujuan (mencari karyawan terbaik), 
                kriteria (kualitas kerja, kedisiplinan, dll), dan alternatif (karyawan).</p>
            </div>
            
            <div class="step">
                <h4>2. Penilaian Kriteria</h4>
                <p>Tim penilai memberikan nilai untuk setiap karyawan pada setiap kriteria.</p>
            </div>
            
            <div class="step">
                <h4>3. Perhitungan Bobot</h4>
                <p>Sistem menghitung rata-rata nilai untuk setiap karyawan per kriteria, kemudian mengalikannya 
                dengan bobot kriteria yang telah ditentukan.</p>
            </div>
            
            <div class="step">
                <h4>4. Perangkingan</h4>
                <p>Karyawan diurutkan berdasarkan skor AHP total, dari tertinggi (terbaik) hingga terendah.</p>
            </div>
        </div>
        
        <!-- Proses Perhitungan -->
        <div class="card">
            <h2>🔄 Jalankan Perhitungan</h2>
            
            <div class="info-box">
                <strong>ℹ️ Informasi:</strong> Sebelum menjalankan perhitungan, pastikan Anda telah:
                <ul style="margin-left: 20px; margin-top: 10px;">
                    <li>Menambahkan minimal 1 data karyawan</li>
                    <li>Menambahkan minimal 1 tim penilai</li>
                    <li>Menginputkan nilai kriteria untuk karyawan</li>
                </ul>
            </div>
            
            <form method="POST">
                <button type="submit" name="hitung" class="btn-hitung">
                    🎯 Jalankan Perhitungan AHP
                </button>
            </form>
        </div>
        
        <!-- Hasil Perhitungan -->
        <?php
        $hasil_query = $ahp->getHasilTerakhir();
        if ($hasil_query && $hasil_query->num_rows > 0):
        ?>
        <div class="card">
            <h2>📊 Hasil Perhitungan Hari Ini</h2>
            
            <div class="info-box">
                <strong>✅ Perhitungan Berhasil!</strong> 
                Ditampilkan <?php echo $hasil_query->num_rows; ?> karyawan yang telah dirangking.
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th style="width: 10%;">Ranking</th>
                        <th style="width: 25%;">Nama Karyawan</th>
                        <th style="width: 15%;">NIP</th>
                        <th style="width: 20%;">Jabatan</th>
                        <th style="width: 20%;">Skor AHP</th>
                        <th style="width: 10%;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    <?php 
                    $hasil_query->data_seek(0);
                    while ($row = $hasil_query->fetch_assoc()): 
                    ?>
                        <tr>
                            <td>
                                <span class="rank-badge">
                                    <?php echo $row['ranking']; ?>
                                </span>
                            </td>
                            <td><strong><?php echo htmlspecialchars($row['nama']); ?></strong></td>
                            <td><?php echo htmlspecialchars($row['nip']); ?></td>
                            <td><?php echo htmlspecialchars($row['jabatan']); ?></td>
                            <td>
                                <span class="score-badge">
                                    <?php echo format_currency($row['skor_ahp']); ?>
                                </span>
                            </td>
                            <td>
                                <span style="color: #28a745; font-weight: 600;">
                                    <?php echo $row['status']; ?>
                                </span>
                            </td>
                        </tr>
                    <?php endwhile; ?>
                </tbody>
            </table>
            
            <div class="info-box" style="margin-top: 20px;">
                <strong>💡 Catatan:</strong> 
                Skor AHP berkisar dari 0 hingga 1. Semakin tinggi skornya, semakin baik performa karyawan 
                berdasarkan kriteria yang telah ditetapkan.
            </div>
        </div>
        <?php else: ?>
        <div class="card">
            <div class="warning-box">
                <strong>⚠️ Belum Ada Hasil:</strong> Jalankan perhitungan AHP untuk melihat hasil perangkingan karyawan.
            </div>
        </div>
        <?php endif; ?>
    </div>
</body>
</html>
