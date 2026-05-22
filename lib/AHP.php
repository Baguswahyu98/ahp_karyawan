<?php
require_once 'config.php';

// Fungsi perhitungan AHP
class AHP {
    private $koneksi;
    
    public function __construct($koneksi) {
        $this->koneksi = $koneksi;
    }
    
    // Matriks perbandingan berpasangan
    public function getMatriksPerbandingan($id_penilai) {
        $query = "SELECT k1.id_kriteria as k1_id, k2.id_kriteria as k2_id, 
                         k1.nama_kriteria as k1_nama, k2.nama_kriteria as k2_nama,
                         pa.nilai_perbandingan
                  FROM kriteria k1 
                  CROSS JOIN kriteria k2 
                  LEFT JOIN perbandingan_ahp pa ON 
                    (pa.kriteria_1 = k1.id_kriteria AND pa.kriteria_2 = k2.id_kriteria AND pa.id_penilai = $id_penilai)
                  WHERE k1.id_kriteria <= k2.id_kriteria
                  ORDER BY k1.id_kriteria, k2.id_kriteria";
        
        return $this->koneksi->query($query);
    }
    
    // Hitung bobot kriteria menggunakan nilai rata-rata
    public function hitungBobotKriteria() {
        // Ambil semua kriteria
        $query = "SELECT id_kriteria, nama_kriteria FROM kriteria ORDER BY id_kriteria";
        $result = $this->koneksi->query($query);
        $kriteria = [];
        
        while ($row = $result->fetch_assoc()) {
            $kriteria[] = $row;
        }
        
        // Hitung rata-rata nilai untuk setiap karyawan per kriteria
        $query_nilai = "SELECT id_karyawan, id_kriteria, AVG(nilai) as nilai_rata FROM nilai_kriteria 
                        GROUP BY id_karyawan, id_kriteria";
        
        return [
            'kriteria' => $kriteria,
            'query_nilai' => $query_nilai
        ];
    }
    
    // Hitung skor AHP untuk setiap karyawan
    public function hitungSkorAHP() {
        $karyawan_query = "SELECT id_karyawan, nama FROM karyawan";
        $result = $this->koneksi->query($karyawan_query);
        
        $hasil = [];
        
        while ($karyawan = $result->fetch_assoc()) {
            $id_karyawan = $karyawan['id_karyawan'];
            
            // Ambil nilai rata-rata per kriteria
            $nilai_query = "SELECT id_kriteria, AVG(nilai) as nilai_rata, COUNT(*) as jumlah_penilai
                           FROM nilai_kriteria 
                           WHERE id_karyawan = $id_karyawan
                           GROUP BY id_kriteria";
            
            $nilai_result = $this->koneksi->query($nilai_query);
            $nilai_per_kriteria = [];
            $total_skor = 0;
            
            while ($nilai = $nilai_result->fetch_assoc()) {
                $nilai_per_kriteria[$nilai['id_kriteria']] = $nilai['nilai_rata'];
            }
            
            // Ambil bobot kriteria
            $bobot_query = "SELECT id_kriteria, bobot FROM kriteria";
            $bobot_result = $this->koneksi->query($bobot_query);
            
            while ($bobot = $bobot_result->fetch_assoc()) {
                $id_kriteria = $bobot['id_kriteria'];
                $nilai = isset($nilai_per_kriteria[$id_kriteria]) ? $nilai_per_kriteria[$id_kriteria] : 0;
                
                // Normalisasi nilai (0-100) ke skala (0-1)
                $nilai_normal = $nilai / 100;
                
                // Hitung kontribusi kriteria terhadap skor total
                $total_skor += $nilai_normal * $bobot['bobot'];
            }
            
            $hasil[$id_karyawan] = [
                'nama' => $karyawan['nama'],
                'skor' => $total_skor
            ];
        }
        
        // Urutkan berdasarkan skor (descending)
        usort($hasil, function($a, $b) {
            return $b['skor'] <=> $a['skor'];
        });
        
        return $hasil;
    }
    
    // Simpan hasil perhitungan
    public function simpanHasilPerhitungan($hasil) {
        // Hapus hasil perhitungan sebelumnya hari ini
        $hari_ini = date('Y-m-d');
        $delete_query = "DELETE FROM hasil_perangkingan WHERE DATE(tanggal_perhitungan) = '$hari_ini'";
        $this->koneksi->query($delete_query);
        
        $ranking = 1;
        foreach ($hasil as $id_karyawan => $data) {
            $skor = $data['skor'];
            $query = "INSERT INTO hasil_perangkingan (id_karyawan, skor_ahp, ranking, status)
                     VALUES ($id_karyawan, $skor, $ranking, 'Aktif')";
            $this->koneksi->query($query);
            $ranking++;
        }
        
        return true;
    }
    
    // Ambil hasil perhitungan terakhir
    public function getHasilTerakhir() {
        $query = "SELECT h.*, k.nama, k.nip, k.jabatan, k.departemen
                 FROM hasil_perangkingan h
                 JOIN karyawan k ON h.id_karyawan = k.id_karyawan
                 WHERE DATE(h.tanggal_perhitungan) = CURDATE()
                 ORDER BY h.ranking ASC";
        
        return $this->koneksi->query($query);
    }
}
?>
