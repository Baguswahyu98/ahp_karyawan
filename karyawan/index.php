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
        $nama = escape_input($_POST['nama']);
        $nip = escape_input($_POST['nip']);
        $jabatan = escape_input($_POST['jabatan']);
        $departemen = escape_input($_POST['departemen']);
        $tanggal_bergabung = escape_input($_POST['tanggal_bergabung']);
        
        if (empty($nama) || empty($nip) || empty($jabatan) || empty($departemen)) {
            $message = 'Nama, NIP, Jabatan, dan Departemen harus diisi!';
            $message_type = 'error';
        } else {
            $query = "INSERT INTO karyawan (nama, nip, jabatan, departemen, tanggal_bergabung) 
                     VALUES ('$nama', '$nip', '$jabatan', '$departemen', '$tanggal_bergabung')";
            
            if ($koneksi->query($query)) {
                $message = 'Data karyawan berhasil ditambahkan!';
                $message_type = 'success';
            } else {
                $message = 'Error: ' . $koneksi->error;
                $message_type = 'error';
            }
        }
    } elseif ($action === 'ubah') {
        $id = intval($_POST['id_karyawan']);
        $nama = escape_input($_POST['nama']);
        $nip = escape_input($_POST['nip']);
        $jabatan = escape_input($_POST['jabatan']);
        $departemen = escape_input($_POST['departemen']);
        $tanggal_bergabung = escape_input($_POST['tanggal_bergabung']);
        
        if (empty($nama) || empty($nip) || empty($jabatan) || empty($departemen)) {
            $message = 'Nama, NIP, Jabatan, dan Departemen harus diisi!';
            $message_type = 'error';
        } else {
            $query = "UPDATE karyawan SET nama='$nama', nip='$nip', jabatan='$jabatan', 
                     departemen='$departemen', tanggal_bergabung='$tanggal_bergabung' 
                     WHERE id_karyawan=$id";
            
            if ($koneksi->query($query)) {
                $message = 'Data karyawan berhasil diperbarui!';
                $message_type = 'success';
            } else {
                $message = 'Error: ' . $koneksi->error;
                $message_type = 'error';
            }
        }
    } elseif ($action === 'hapus') {
        $id = intval($_POST['id_karyawan']);
        
        $query = "DELETE FROM karyawan WHERE id_karyawan=$id";
        
        if ($koneksi->query($query)) {
            $message = 'Data karyawan berhasil dihapus!';
            $message_type = 'success';
        } else {
            $message = 'Error: ' . $koneksi->error;
            $message_type = 'error';
        }
    }
}

$query = "SELECT * FROM karyawan ORDER BY id_karyawan DESC";
$result = $koneksi->query($query);

$edit_data = null;
if (isset($_GET['edit'])) {
    $id = intval($_GET['edit']);
    $edit_query = "SELECT * FROM karyawan WHERE id_karyawan=$id";
    $edit_result = $koneksi->query($edit_query);
    if ($edit_result->num_rows > 0) {
        $edit_data = $edit_result->fetch_assoc();
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Data Karyawan - Sistem AHP</title>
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
        input[type="date"],
        select {
            width: 100%;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
        }
        
        input[type="text"]:focus,
        input[type="date"]:focus,
        select:focus {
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
        
        .btn-secondary {
            background: #6c757d;
            color: white;
        }
        
        .btn-secondary:hover {
            background: #5a6268;
        }
        
        .table-section {
            background: white;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            overflow: hidden;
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
        
        .action-buttons {
            display: flex;
            gap: 10px;
        }
        
        .btn-edit {
            background: #28a745;
            color: white;
            padding: 6px 12px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            text-decoration: none;
            font-size: 12px;
        }
        
        .btn-edit:hover {
            background: #218838;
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
    </style>
</head>
<body>
    <div class="navbar">
        <h1>👔 Data Karyawan</h1>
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
            <h2 style="margin-bottom: 20px;">
                <?php echo $edit_data ? '✏️ Ubah Data Karyawan' : '➕ Tambah Karyawan Baru'; ?>
            </h2>
            
            <form method="POST">
                <input type="hidden" name="action" value="<?php echo $edit_data ? 'ubah' : 'simpan'; ?>">
                <?php if ($edit_data): ?>
                    <input type="hidden" name="id_karyawan" value="<?php echo $edit_data['id_karyawan']; ?>">
                <?php endif; ?>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="nama">Nama Karyawan</label>
                        <input type="text" id="nama" name="nama" 
                               value="<?php echo $edit_data ? htmlspecialchars($edit_data['nama']) : ''; ?>" 
                               placeholder="Masukkan nama karyawan" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="nip">NIP</label>
                        <input type="text" id="nip" name="nip" 
                               value="<?php echo $edit_data ? htmlspecialchars($edit_data['nip']) : ''; ?>" 
                               placeholder="Masukkan NIP" required>
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="jabatan">Jabatan</label>
                        <input type="text" id="jabatan" name="jabatan" 
                               value="<?php echo $edit_data ? htmlspecialchars($edit_data['jabatan']) : ''; ?>" 
                               placeholder="Masukkan jabatan" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="departemen">Departemen</label>
                        <select id="departemen" name="departemen" required>
                            <option value="">-- Pilih Departemen --</option>
                            <option value="SKM" <?php echo $edit_data && $edit_data['departemen'] === 'SKM' ? 'selected' : ''; ?>>SKM</option>
                            <option value="Powder" <?php echo $edit_data && $edit_data['departemen'] === 'Powder' ? 'selected' : ''; ?>>Powder</option>
                            <option value="Liquid&Butter" <?php echo $edit_data && $edit_data['departemen'] === 'Liquid&Butter' ? 'selected' : ''; ?>>Liquid&Butter</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="tanggal_bergabung">Tanggal Bergabung</label>
                    <input type="date" id="tanggal_bergabung" name="tanggal_bergabung" 
                           value="<?php echo $edit_data ? htmlspecialchars($edit_data['tanggal_bergabung']) : ''; ?>">
                </div>
                
                <div class="form-buttons">
                    <button type="submit" class="btn-primary">
                        <?php echo $edit_data ? '💾 Perbarui' : '💾 Simpan'; ?>
                    </button>
                    <?php if ($edit_data): ?>
                        <a href="index.php" class="btn-secondary" style="text-decoration: none; display: inline-block;">↩️ Batal</a>
                    <?php endif; ?>
                </div>
            </form>
        </div>
        
        <div class="table-section">
            <h2 style="padding: 20px; border-bottom: 2px solid #dee2e6;">📊 Daftar Karyawan</h2>
            
            <?php if ($result->num_rows > 0): ?>
                <table>
                    <thead>
                        <tr>
                            <th>No.</th>
                            <th>Nama</th>
                            <th>NIP</th>
                            <th>Jabatan</th>
                            <th>Departemen</th>
                            <th>Tanggal Bergabung</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php 
                        $no = 1;
                        while ($row = $result->fetch_assoc()): 
                        ?>
                            <tr>
                                <td><?php echo $no++; ?></td>
                                <td><?php echo htmlspecialchars($row['nama']); ?></td>
                                <td><?php echo htmlspecialchars($row['nip']); ?></td>
                                <td><?php echo htmlspecialchars($row['jabatan']); ?></td>
                                <td><?php echo htmlspecialchars($row['departemen'] ?? '-'); ?></td>
                                <td><?php echo $row['tanggal_bergabung'] ? format_tanggal($row['tanggal_bergabung']) : '-'; ?></td>
                                <td>
                                    <div class="action-buttons">
                                        <a href="?edit=<?php echo $row['id_karyawan']; ?>" class="btn-edit">✏️ Ubah</a>
                                        <form method="POST" style="display: inline;" onsubmit="return confirm('Apakah Anda yakin ingin menghapus data ini?');">
                                            <input type="hidden" name="action" value="hapus">
                                            <input type="hidden" name="id_karyawan" value="<?php echo $row['id_karyawan']; ?>">
                                            <button type="submit" class="btn-delete">🗑️ Hapus</button>
                                        </form>
                                    </div>
                                </td>
                            </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            <?php else: ?>
                <div style="padding: 20px; text-align: center; color: #666;">
                    <p>Tidak ada data karyawan. Silakan tambahkan data baru.</p>
                </div>
            <?php endif; ?>
        </div>
    </div>
</body>
</html>
