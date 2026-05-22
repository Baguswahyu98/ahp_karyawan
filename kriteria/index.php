<?php
require_once '../config.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: ../index.php");
    exit();
}

$message = '';
$message_type = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? $_POST['action'] : '';
    
    if ($action === 'simpan') {
        $id_karyawan = intval($_POST['id_karyawan']);
        $id_kriteria = intval($_POST['id_kriteria']);
        $id_penilai = intval($_POST['id_penilai']);
        $nilai = floatval($_POST['nilai']);
        $keterangan = escape_input($_POST['keterangan']);
        $tanggal = escape_input($_POST['tanggal_penilaian']);
        
        if (empty($id_karyawan) || empty($id_kriteria) || empty($id_penilai) || $nilai < 0) {
            $message = 'Semua field harus diisi dengan benar!';
            $message_type = 'error';
        } else {
            // Cek apakah sudah ada
            $check_query = "SELECT id_nilai FROM nilai_kriteria 
                           WHERE id_karyawan=$id_karyawan AND id_kriteria=$id_kriteria AND id_penilai=$id_penilai";
            $check_result = $koneksi->query($check_query);
            
            if ($check_result->num_rows > 0) {
                // Update
                $query = "UPDATE nilai_kriteria SET nilai=$nilai, keterangan='$keterangan', 
                         tanggal_penilaian='$tanggal' 
                         WHERE id_karyawan=$id_karyawan AND id_kriteria=$id_kriteria AND id_penilai=$id_penilai";
            } else {
                // Insert baru
                $query = "INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian) 
                         VALUES ($id_karyawan, $id_kriteria, $id_penilai, $nilai, '$keterangan', '$tanggal')";
            }
            
            if ($koneksi->query($query)) {
                $message = 'Data nilai kriteria berhasil disimpan!';
                $message_type = 'success';
            } else {
                $message = 'Error: ' . $koneksi->error;
                $message_type = 'error';
            }
        }
    } elseif ($action === 'hapus') {
        $id_nilai = intval($_POST['id_nilai']);
        
        $query = "DELETE FROM nilai_kriteria WHERE id_nilai=$id_nilai";
        
        if ($koneksi->query($query)) {
            $message = 'Data nilai kriteria berhasil dihapus!';
            $message_type = 'success';
        } else {
            $message = 'Error: ' . $koneksi->error;
            $message_type = 'error';
        }
    }
}

// Ambil data
$karyawan_query = "SELECT * FROM karyawan ORDER BY nama";
$karyawan_result = $koneksi->query($karyawan_query);

$penilai_query = "SELECT * FROM tim_penilai ORDER BY nama";
$penilai_result = $koneksi->query($penilai_query);

$kriteria_query = "SELECT * FROM kriteria ORDER BY nama_kriteria";
$kriteria_result = $koneksi->query($kriteria_query);

$nilai_query = "SELECT nk.*, k.nama as nama_karyawan, kr.nama_kriteria, tp.nama as nama_penilai
               FROM nilai_kriteria nk
               JOIN karyawan k ON nk.id_karyawan = k.id_karyawan
               JOIN kriteria kr ON nk.id_kriteria = kr.id_kriteria
               JOIN tim_penilai tp ON nk.id_penilai = tp.id_penilai
               ORDER BY nk.id_nilai DESC";
$nilai_result = $koneksi->query($nilai_query);
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nilai Kriteria - Sistem AHP</title>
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
        
        .form-section {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            margin-bottom: 30px;
        }
        
        .form-group {
            margin-bottom: 15px;
        }
        
        label {
            display: block;
            margin-bottom: 5px;
            color: #333;
            font-weight: 500;
        }
        
        input[type="text"],
        input[type="number"],
        input[type="date"],
        select,
        textarea {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
            font-family: inherit;
        }
        
        input[type="text"]:focus,
        input[type="number"]:focus,
        input[type="date"]:focus,
        select:focus,
        textarea:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 5px rgba(102, 126, 234, 0.3);
        }
        
        .form-buttons {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        
        button {
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s;
        }
        
        .btn-primary {
            background: #667eea;
            color: white;
        }
        
        .btn-primary:hover {
            background: #5568d3;
        }
        
        .table-section {
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            overflow: hidden;
            overflow-x: auto;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
        }
        
        th {
            background: #f8f9fa;
            padding: 15px;
            text-align: left;
            color: #333;
            font-weight: 600;
            border-bottom: 2px solid #dee2e6;
        }
        
        td {
            padding: 15px;
            border-bottom: 1px solid #dee2e6;
        }
        
        tr:hover {
            background: #f8f9fa;
        }
        
        .btn-delete {
            background: #dc3545;
            color: white;
            padding: 6px 12px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            font-size: 12px;
        }
        
        .btn-delete:hover {
            background: #c82333;
        }
        
        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }
        
        .nilai-badge {
            background: #667eea;
            color: white;
            padding: 5px 10px;
            border-radius: 3px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="navbar">
        <h1>📋 Nilai Kriteria</h1>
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
        
        <div class="form-section">
            <h2 style="margin-bottom: 20px;">➕ Input Nilai Kriteria</h2>
            
            <form method="POST">
                <input type="hidden" name="action" value="simpan">
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="id_karyawan">Karyawan</label>
                        <select id="id_karyawan" name="id_karyawan" required>
                            <option value="">-- Pilih Karyawan --</option>
                            <?php 
                            $karyawan_result->data_seek(0);
                            while ($k = $karyawan_result->fetch_assoc()): 
                            ?>
                                <option value="<?php echo $k['id_karyawan']; ?>">
                                    <?php echo htmlspecialchars($k['nama']); ?>
                                </option>
                            <?php endwhile; ?>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="id_kriteria">Kriteria Penilaian</label>
                        <select id="id_kriteria" name="id_kriteria" required>
                            <option value="">-- Pilih Kriteria --</option>
                            <?php 
                            $kriteria_result->data_seek(0);
                            while ($kr = $kriteria_result->fetch_assoc()): 
                            ?>
                                <option value="<?php echo $kr['id_kriteria']; ?>">
                                    <?php echo htmlspecialchars($kr['nama_kriteria']); ?>
                                </option>
                            <?php endwhile; ?>
                        </select>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="id_penilai">Tim Penilai</label>
                        <select id="id_penilai" name="id_penilai" required>
                            <option value="">-- Pilih Penilai --</option>
                            <?php 
                            $penilai_result->data_seek(0);
                            while ($p = $penilai_result->fetch_assoc()): 
                            ?>
                                <option value="<?php echo $p['id_penilai']; ?>">
                                    <?php echo htmlspecialchars($p['nama']); ?>
                                </option>
                            <?php endwhile; ?>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="nilai">Nilai (0-100)</label>
                        <input type="number" id="nilai" name="nilai" min="0" max="100" step="0.01" placeholder="Masukkan nilai" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="tanggal_penilaian">Tanggal Penilaian</label>
                    <input type="date" id="tanggal_penilaian" name="tanggal_penilaian" value="<?php echo date('Y-m-d'); ?>" required>
                </div>
                
                <div class="form-group">
                    <label for="keterangan">Keterangan</label>
                    <textarea id="keterangan" name="keterangan" rows="3" placeholder="Masukkan keterangan penilaian"></textarea>
                </div>
                
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">💾 Simpan Nilai</button>
                </div>
            </form>
        </div>
        
        <div class="table-section">
            <h2 style="padding: 20px; border-bottom: 2px solid #dee2e6;">📊 Daftar Nilai Kriteria</h2>
            
            <?php if ($nilai_result->num_rows > 0): ?>
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Karyawan</th>
                            <th>Kriteria</th>
                            <th>Penilai</th>
                            <th>Nilai</th>
                            <th>Tanggal</th>
                            <th>Keterangan</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        $no = 1;
                        while ($row = $nilai_result->fetch_assoc()): 
                        ?>
                            <tr>
                                <td><?php echo $no++; ?></td>
                                <td><?php echo htmlspecialchars($row['nama_karyawan']); ?></td>
                                <td><?php echo htmlspecialchars($row['nama_kriteria']); ?></td>
                                <td><?php echo htmlspecialchars($row['nama_penilai']); ?></td>
                                <td><span class="nilai-badge"><?php echo $row['nilai']; ?></span></td>
                                <td><?php echo format_tanggal($row['tanggal_penilaian']); ?></td>
                                <td><?php echo htmlspecialchars($row['keterangan'] ?? '-'); ?></td>
                                <td>
                                    <form method="POST" style="display: inline;" onsubmit="return confirm('Apakah Anda yakin ingin menghapus data ini?');">
                                        <input type="hidden" name="action" value="hapus">
                                        <input type="hidden" name="id_nilai" value="<?php echo $row['id_nilai']; ?>">
                                        <button type="submit" class="btn-delete">🗑️ Hapus</button>
                                    </form>
                                </td>
                            </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            <?php else: ?>
                <div style="padding: 20px; text-align: center; color: #666;">
                    <p>Belum ada data nilai kriteria. Silakan tambahkan data baru.</p>
                </div>
            <?php endif; ?>
        </div>
    </div>
</body>
</html>
