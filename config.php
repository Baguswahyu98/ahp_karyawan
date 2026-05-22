<?php
// Konfigurasi Database
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'ahp_karyawan');

// Koneksi Database
$koneksi = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check koneksi
if ($koneksi->connect_error) {
    die("Koneksi gagal: " . $koneksi->connect_error);
}

$koneksi->set_charset("utf8");

// Fungsi untuk escape input
function escape_input($data) {
    global $koneksi;
    return $koneksi->real_escape_string(htmlspecialchars($data, ENT_QUOTES));
}

// Fungsi untuk redirect
function redirect($url) {
    header("Location: $url");
    exit();
}

// Fungsi untuk format tanggal
function format_tanggal($tanggal) {
    $hari = array('Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu');
    $bulan = array('Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember');
    
    $date = date_create($tanggal);
    $hari_ke = date_format($date, 'w');
    $tgl = date_format($date, 'd');
    $bulan_ke = date_format($date, 'm') - 1;
    $tahun = date_format($date, 'Y');
    
    return $hari[$hari_ke] . ', ' . $tgl . ' ' . $bulan[$bulan_ke] . ' ' . $tahun;
}

// Fungsi untuk format currency
function format_currency($value) {
    return number_format($value, 2, ',', '.');
}

// Session start
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
?>
