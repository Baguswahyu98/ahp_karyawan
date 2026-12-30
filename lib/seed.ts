import type Database from "better-sqlite3"
import { jalankanPerhitungan } from "./calculation"

export const KRITERIA_SEED = [
  { kode: "C1", nama: "Inisiatif", deskripsi: "Prakarsa menemukan gagasan dan solusi baru sebelum diminta." },
  { kode: "C2", nama: "Kedisiplinan", deskripsi: "Kepatuhan terhadap aturan, prosedur kerja, dan ketepatan waktu." },
  { kode: "C3", nama: "Kerja Sama Tim", deskripsi: "Kemampuan berkolaborasi dan mendukung rekan dalam mencapai target." },
  { kode: "C4", nama: "Komunikasi", deskripsi: "Kejelasan menyampaikan informasi, gagasan, dan laporan kerja." },
  { kode: "C5", nama: "Kualitas Kerja", deskripsi: "Ketepatan, kerapian, dan kesesuaian hasil kerja dengan standar." },
  { kode: "C6", nama: "Produktivitas Kerja", deskripsi: "Jumlah dan kecepatan penyelesaian pekerjaan sesuai target." },
  { kode: "C7", nama: "Tanggung Jawab", deskripsi: "Kesediaan memikul tugas dan menuntaskan pekerjaan dengan baik." },
  { kode: "C8", nama: "Kehadiran", deskripsi: "Tingkat kehadiran dan partisipasi dalam kegiatan kerja." },
]

const PENILAI_SEED = [
  { nama: "Budi Santoso", jabatan: "Manajer HRD", pendidikan: "S1", tanggal: "2026-12-10" },
  { nama: "Siti Nurhaliza", jabatan: "Supervisor Produksi", pendidikan: "S1", tanggal: "2026-12-10" },
  { nama: "Ahmad Hidayat", jabatan: "Direktur Operasional", pendidikan: "S2", tanggal: "2026-12-10" },
  { nama: "Rina Wijaya", jabatan: "Kepala Tim", pendidikan: "S1", tanggal: "2026-12-10" },
  { nama: "Hendra Kusuma", jabatan: "Manager Divisi", pendidikan: "S1", tanggal: "2026-12-10" },
]

const KARYAWAN_SEED = [
  { nama: "Eka Putra", nip: "003-2019", jabatan: "Supervisor Produksi", departemen: "SKM", bergabung: "2019-01-20" },
  { nama: "Dini Rahayu", nip: "002-2020", jabatan: "Operator Mesin", departemen: "Powder", bergabung: "2020-05-10" },
  { nama: "Anto Supriyanto", nip: "001-2020", jabatan: "Staff Produksi", departemen: "SKM", bergabung: "2020-03-15" },
  { nama: "Hendra Budiman", nip: "006-2018", jabatan: "Koordinator Shift", departemen: "Liquid&Butter", bergabung: "2018-11-05" },
  { nama: "Gita Handara", nip: "005-2020", jabatan: "Admin Produksi", departemen: "Liquid&Butter", bergabung: "2020-06-01" },
  { nama: "Indah Santoso", nip: "007-2021", jabatan: "Staff Produksi", departemen: "SKM", bergabung: "2021-04-10" },
  { nama: "Fajar Rizki", nip: "004-2021", jabatan: "Staff QC", departemen: "Powder", bergabung: "2021-02-14" },
  { nama: "Joko Mandiri", nip: "008-2020", jabatan: "Operator", departemen: "Powder", bergabung: "2020-08-22" },
]

// Nilai dasar per karyawan untuk C1..C8
const NILAI_DASAR: Record<string, number[]> = {
  "Eka Putra": [88, 92, 86, 84, 92, 90, 90, 94],
  "Dini Rahayu": [86, 88, 88, 84, 88, 87, 86, 90],
  "Anto Supriyanto": [82, 85, 80, 80, 85, 84, 82, 86],
  "Hendra Budiman": [84, 86, 85, 82, 84, 82, 88, 85],
  "Gita Handara": [78, 84, 84, 82, 80, 80, 80, 88],
  "Indah Santoso": [76, 80, 78, 78, 79, 82, 78, 82],
  "Fajar Rizki": [72, 76, 74, 76, 78, 76, 74, 80],
  "Joko Mandiri": [70, 78, 76, 72, 74, 74, 72, 84],
}

// Bobot preferensi tiap penilai sebagai dasar matriks perbandingan berpasangan
const PREFERENSI_PENILAI: number[][] = [
  [0.18, 0.15, 0.11, 0.09, 0.17, 0.12, 0.11, 0.07],
  [0.16, 0.14, 0.13, 0.1, 0.16, 0.13, 0.11, 0.07],
  [0.17, 0.16, 0.11, 0.1, 0.16, 0.11, 0.12, 0.07],
  [0.16, 0.15, 0.12, 0.11, 0.15, 0.12, 0.11, 0.08],
  [0.18, 0.14, 0.12, 0.09, 0.16, 0.12, 0.12, 0.07],
]

const SKALA = [1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9]

function nilaiSaatyTerdekat(rasio: number): number {
  const target = Math.log(rasio)
  return SKALA.reduce((closest, candidate) =>
    Math.abs(Math.log(candidate) - target) < Math.abs(Math.log(closest) - target) ? candidate : closest,
  )
}

function keteranganNilai(nilai: number): string {
  if (nilai >= 88) return "Sangat baik dan konsisten"
  if (nilai >= 80) return "Baik sesuai standar"
  if (nilai >= 74) return "Cukup, masih dapat ditingkatkan"
  return "Perlu pembinaan"
}

function isTableEmpty(db: Database.Database, table: string): boolean {
  const row = db.prepare(`SELECT COUNT(*) AS jumlah FROM ${table}`).get() as { jumlah: number }
  return row.jumlah === 0
}

export function seedDatabase(db: Database.Database): void {
  if (isTableEmpty(db, "kriteria")) {
    const insertKriteria = db.prepare(
      "INSERT INTO kriteria (kode, nama, deskripsi, urutan, bobot) VALUES (?, ?, ?, ?, ?)",
    )
    KRITERIA_SEED.forEach((item, index) => {
      insertKriteria.run(item.kode, item.nama, item.deskripsi, index + 1, 0)
    })
  }

  if (isTableEmpty(db, "tim_penilai")) {
    const insertPenilai = db.prepare(
      "INSERT INTO tim_penilai (nama, jabatan, pendidikan, tanggal_penilaian) VALUES (?, ?, ?, ?)",
    )
    PENILAI_SEED.forEach((item) => insertPenilai.run(item.nama, item.jabatan, item.pendidikan, item.tanggal))
  }

  if (isTableEmpty(db, "karyawan")) {
    const insertKaryawan = db.prepare(
      "INSERT INTO karyawan (nama, nip, jabatan, departemen, tanggal_bergabung) VALUES (?, ?, ?, ?, ?)",
    )
    KARYAWAN_SEED.forEach((item) => insertKaryawan.run(item.nama, item.nip, item.jabatan, item.departemen, item.bergabung))
  }

  const kriteria = db.prepare("SELECT id, kode FROM kriteria ORDER BY urutan").all() as { id: number; kode: string }[]
  const penilai = db.prepare("SELECT id, tanggal_penilaian FROM tim_penilai ORDER BY id").all() as {
    id: number
    tanggal_penilaian: string
  }[]
  const karyawan = db.prepare("SELECT id, nama FROM karyawan ORDER BY id").all() as { id: number; nama: string }[]

  if (kriteria.length !== KRITERIA_SEED.length) return

  if (isTableEmpty(db, "perbandingan") && penilai.length > 0) {
    const insertPerbandingan = db.prepare(
      "INSERT INTO perbandingan (id_penilai, id_kriteria_1, id_kriteria_2, nilai) VALUES (?, ?, ?, ?)",
    )
    const jalankan = db.transaction(() => {
      penilai.forEach((p, pIndex) => {
        const preferensi = PREFERENSI_PENILAI[pIndex % PREFERENSI_PENILAI.length]
        for (let i = 0; i < kriteria.length; i += 1) {
          for (let j = i + 1; j < kriteria.length; j += 1) {
            const nilai = nilaiSaatyTerdekat(preferensi[i] / preferensi[j])
            insertPerbandingan.run(p.id, kriteria[i].id, kriteria[j].id, nilai)
          }
        }
      })
    })
    jalankan()
  }

  if (isTableEmpty(db, "nilai_kriteria") && penilai.length > 0 && karyawan.length > 0) {
    const insertNilai = db.prepare(
      `INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    const jalankan = db.transaction(() => {
      penilai.forEach((p, pIndex) => {
        karyawan.forEach((k, kIndex) => {
          const dasar = NILAI_DASAR[k.nama] ?? new Array(8).fill(76)
          kriteria.forEach((kr, cIndex) => {
            const offset = ((pIndex * 7 + kIndex * 13 + cIndex * 5) % 7) - 3
            const nilai = Math.min(100, Math.max(60, dasar[cIndex] + offset))
            insertNilai.run(k.id, kr.id, p.id, nilai, keteranganNilai(nilai), p.tanggal_penilaian || "2026-12-10")
          })
        })
      })
    })
    jalankan()
  }

  // Perhitungan awal agar bobot & ranking langsung tersedia saat aplikasi pertama dibuka.
  if (isTableEmpty(db, "perhitungan") && penilai.length > 0) {
    jalankanPerhitungan(db)
  }
}
