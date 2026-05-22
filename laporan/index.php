<?php
require_once '../config.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../index.php");
    exit();
}

// Filter data
$filter_tanggal = isset($_GET['tanggal']) ? $_GET['tanggal'] : date('Y-m-d');

// Query laporan
$laporan_query = "SELECT h.*, k.nama, k.nip, k.jabatan, k.departemen
                 FROM hasil_perangkingan h
                 JOIN karyawan k ON h.id_karyawan = k.id_karyawan
                 WHERE DATE(h.tanggal_perhitungan) = '$filter_tanggal'
                 ORDER BY h.ranking ASC";

$laporan_result = $koneksi->query($laporan_query);

// Query nilai rata-rata per karyawan
$nilai_rata_query = "SELECT nk.id_karyawan, k.nama, 
                    ROUND(AVG(nk.nilai), 2) as nilai_rata,
                    COUNT(DISTINCT nk.id_penilai) as jumlah_penilai,
                    GROUP_CONCAT(DISTINCT kr.nama_kriteria SEPARATOR ', ') as kriteria_dinilai
                 FROM nilai_kriteria nk
                 JOIN karyawan k ON nk.id_karyawan = k.id_karyawan
                 JOIN kriteria kr ON nk.id_kriteria = kr.id_kriteria
                 WHERE DATE(nk.tanggal_penilaian) = '$filter_tanggal'
                 GROUP BY nk.id_karyawan, k.nama
                 ORDER BY nilai_rata DESC";

$nilai_rata_result = $koneksi->query($nilai_rata_query);
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan - Sistem AHP</title>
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
        
        .header {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            margin-bottom: 30px;
        }
        
        .filter-section {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
            align-items: center;
        }
        
        .filter-section input,
        .filter-section button {
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }
        
        .filter-section button {
            background: #667eea;
            color: white;
            border: none;
            cursor: pointer;
            font-weight: 600;
        }
        
        .filter-section button:hover {
            background: #5568d3;
        }
        
        .print-btn {
            background: #28a745;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
            margin-left: auto;
        }
        
        .print-btn:hover {
            background: #218838;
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
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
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
        
        .empty-message {
            text-align: center;
            padding: 40px;
            color: #666;
        }
        
        .empty-message p {
            font-size: 18px;
            margin-bottom: 10px;
        }
        
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            text-align: center;
        }
        
        .stat-number {
            font-size: 32px;
            font-weight: 700;
            color: #667eea;
            margin: 10px 0;
        }
        
        .stat-label {
            color: #666;
            font-size: 14px;
        }
        
        @media print {
            .navbar, .filter-section, .print-btn {
                display: none;
            }
            
            body {
                background: white;
            }
            
            .card {
                box-shadow: none;
                page-break-inside: avoid;
            }
        }
    </style>
</head>
<body>
    <div class="navbar">
        <h1>📊 Laporan Hasil Perhitungan</h1>
        <div>
            <a href="../menu.php">← Kembali</a>
        </div>
    </div>
    
    <div class="container">
        <div class="header">
            <div class="filter-section">
                <label for="tanggal">Pilih Tanggal:</label>
                <input type="date" id="tanggal" value="<?php echo $filter_tanggal; ?>" 
                       onchange="window.location.href='?tanggal=' + this.value">
                <button onclick="window.print()" class="print-btn">🖨️ Cetak Laporan</button>
            </div>
        </div>
        
        <?php
        // Hitung statistik
        $total_karyawan = 0;
        $rata_rata_skor = 0;
        
        if ($laporan_result && $laporan_result->num_rows > 0) {
            $total_karyawan = $laporan_result->num_rows;
            
            // Hitung rata-rata
            $laporan_result->data_seek(0);
            $total_skor = 0;
            while ($row = $laporan_result->fetch_assoc()) {
                $total_skor += $row['skor_ahp'];
            }
            $rata_rata_skor = $total_skor / $total_karyawan;
        }
        ?>
        
        <!-- Statistik -->
        <div class="stats">
            <div class="stat-card">
                <div class="stat-label">Total Karyawan Dinilai</div>
                <div class="stat-number"><?php echo $total_karyawan; ?></div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Rata-rata Skor</div>
                <div class="stat-number"><?php echo number_format($rata_rata_skor, 3); ?></div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Tanggal Laporan</div>
                <div class="stat-number" style="font-size: 18px;">
                    <?php echo format_tanggal($filter_tanggal); ?>
                </div>
            </div>
        </div>
        
        <!-- Perangkingan -->
        <?php if ($laporan_result && $laporan_result->num_rows > 0): ?>
        <div class="card">
            <h2>🏆 Perangkingan Karyawan Terbaik</h2>
            
            <table>
                <thead>
                    <tr>
                        <th style="width: 8%;">Ranking</th>
                        <th style="width: 20%;">Nama Karyawan</th>
                        <th style="width: 12%;">NIP</th>
                        <th style="width: 18%;">Jabatan</th>
                        <th style="width: 18%;">Departemen</th>
                        <th style="width: 15%;">Skor AHP</th>
                        <th style="width: 9%;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    <?php 
                    $laporan_result->data_seek(0);
                    while ($row = $laporan_result->fetch_assoc()): 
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
                            <td><?php echo htmlspecialchars($row['departemen'] ?? '-'); ?></td>
                            <td>
                                <span class="score-badge">
                                    <?php echo number_format($row['skor_ahp'], 4); ?>
                                </span>
                            </td>
                            <td><?php echo $row['status']; ?></td>
                        </tr>
                    <?php endwhile; ?>
                </tbody>
            </table>
        </div>
        <?php else: ?>
        <div class="card">
            <div class="empty-message">
                <p>📭 Belum ada data laporan untuk tanggal <?php echo format_tanggal($filter_tanggal); ?></p>
                <p style="color: #999; font-size: 14px;">Jalankan perhitungan AHP terlebih dahulu untuk membuat laporan.</p>
            </div>
        </div>
        <?php endif; ?>
        
        <!-- Detail Nilai Rata-rata -->
        <?php if ($nilai_rata_result && $nilai_rata_result->num_rows > 0): ?>
        <div class="card">
            <h2>📋 Detail Nilai Rata-rata Kriteria</h2>
            
            <table>
                <thead>
                    <tr>
                        <th style="width: 25%;">Nama Karyawan</th>
                        <th style="width: 20%;">Nilai Rata-rata</th>
                        <th style="width: 15%;">Jumlah Penilai</th>
                        <th style="width: 40%;">Kriteria yang Dinilai</th>
                    </tr>
                </thead>
                <tbody>
                    <?php 
                    while ($row = $nilai_rata_result->fetch_assoc()): 
                    ?>
                        <tr>
                            <td><strong><?php echo htmlspecialchars($row['nama']); ?></strong></td>
                            <td>
                                <span class="score-badge">
                                    <?php echo $row['nilai_rata']; ?>
                                </span>
                            </td>
                            <td><?php echo $row['jumlah_penilai']; ?> orang</td>
                            <td><?php echo htmlspecialchars($row['kriteria_dinilai']); ?></td>
                        </tr>
                    <?php endwhile; ?>
                </tbody>
            </table>
        </div>
        <?php endif; ?>
    </div>
</body>
</html>
