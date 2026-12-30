import type Database from "better-sqlite3"
import {
  agregasiMatriks,
  hitungBobot,
  matriksDariPasangan,
  pairKey,
  pasanganLengkap,
  type BobotResult,
  type PairMap,
} from "./ahp"

export type KriteriaRow = {
  id: number
  kode: string
  nama: string
  deskripsi: string
  urutan: number
  bobot: number
}

export type PenilaiRow = {
  id: number
  nama: string
  jabatan: string
  pendidikan: string
  tanggal_penilaian: string
}

export type KaryawanRow = {
  id: number
  nama: string
  nip: string
  jabatan: string
  departemen: string
  tanggal_bergabung: string | null
}

export function getKriteriaRows(db: Database.Database): KriteriaRow[] {
  return db.prepare("SELECT * FROM kriteria ORDER BY urutan, id").all() as KriteriaRow[]
}

export function muatPasanganPenilai(
  db: Database.Database,
  idPenilai: number,
  kriteriaIds: number[],
): PairMap {
  const rows = db
    .prepare("SELECT id_kriteria_1, id_kriteria_2, nilai FROM perbandingan WHERE id_penilai = ?")
    .all(idPenilai) as { id_kriteria_1: number; id_kriteria_2: number; nilai: number }[]

  const posisi = new Map(kriteriaIds.map((id, index) => [id, index]))
  const pairs: PairMap = {}

  for (const row of rows) {
    const a = posisi.get(row.id_kriteria_1)
    const b = posisi.get(row.id_kriteria_2)
    if (a === undefined || b === undefined || a === b) continue
    if (a < b) {
      pairs[pairKey(a, b)] = row.nilai
    } else {
      pairs[pairKey(b, a)] = 1 / row.nilai
    }
  }

  return pairs
}

export type EvaluasiPenilai = {
  penilai: PenilaiRow
  pairs: PairMap
  lengkap: boolean
  hasil: BobotResult | null
}

export type EvaluasiPerbandingan = {
  kriteria: KriteriaRow[]
  perPenilai: EvaluasiPenilai[]
  agregat: { hasil: BobotResult; jumlahPenilai: number } | null
}

/**
 * Menghitung bobot tiap penilai, lalu menggabungkan penilai yang matriksnya
 * lengkap dan konsisten (CR < 0,1) dengan rata-rata geometrik.
 */
export function evaluasiPerbandingan(db: Database.Database): EvaluasiPerbandingan {
  const kriteria = getKriteriaRows(db)
  const kriteriaIds = kriteria.map((item) => item.id)
  const n = kriteria.length
  const daftarPenilai = db.prepare("SELECT * FROM tim_penilai ORDER BY id").all() as PenilaiRow[]

  const perPenilai: EvaluasiPenilai[] = daftarPenilai.map((penilai) => {
    const pairs = muatPasanganPenilai(db, penilai.id, kriteriaIds)
    const lengkap = pasanganLengkap(n, pairs)
    const hasil = lengkap && n > 0 ? hitungBobot(matriksDariPasangan(n, pairs)) : null
    return { penilai, pairs, lengkap, hasil }
  })

  const terpakai = perPenilai.filter((item) => item.lengkap && item.hasil?.consistent)
  let agregat: EvaluasiPerbandingan["agregat"] = null

  if (terpakai.length > 0 && n > 0) {
    const matrices = terpakai.map((item) => matriksDariPasangan(n, item.pairs))
    const matrix = agregasiMatriks(matrices)
    if (matrix) {
      agregat = { hasil: hitungBobot(matrix), jumlahPenilai: terpakai.length }
    }
  }

  return { kriteria, perPenilai, agregat }
}

export type HasilJalankan = {
  ok: boolean
  message: string
  perhitunganId?: number
  peringatan: string[]
}

export function jalankanPerhitungan(db: Database.Database): HasilJalankan {
  const evaluasi = evaluasiPerbandingan(db)
  const { kriteria, perPenilai, agregat } = evaluasi
  const n = kriteria.length

  if (n < 2) {
    return { ok: false, message: "Kriteria belum lengkap.", peringatan: [] }
  }

  const peringatan: string[] = []
  for (const item of perPenilai) {
    if (!item.lengkap) peringatan.push(`Matriks ${item.penilai.nama} belum lengkap dan tidak dipakai.`)
    else if (item.hasil && !item.hasil.consistent) {
      peringatan.push(
        `Matriks ${item.penilai.nama} tidak konsisten (CR ${formatCr(item.hasil.cr)}) dan tidak dipakai.`,
      )
    }
  }

  if (!agregat) {
    return {
      ok: false,
      message: "Belum ada matriks perbandingan yang lengkap dan konsisten (CR < 0,1).",
      peringatan,
    }
  }

  const { hasil, jumlahPenilai } = agregat
  const bobot = hasil.weights

  const nilaiRows = db
    .prepare("SELECT id_karyawan, id_kriteria, AVG(nilai) AS rata FROM nilai_kriteria GROUP BY id_karyawan, id_kriteria")
    .all() as { id_karyawan: number; id_kriteria: number; rata: number }[]

  const petaNilai = new Map<string, number>()
  for (const row of nilaiRows) petaNilai.set(`${row.id_karyawan}:${row.id_kriteria}`, row.rata)

  const karyawan = db.prepare("SELECT id, nama FROM karyawan ORDER BY id").all() as { id: number; nama: string }[]

  if (karyawan.length === 0) {
    return { ok: false, message: "Belum ada data karyawan untuk dirangking.", peringatan }
  }

  const skor = karyawan.map((orang) => {
    let total = 0
    let kriteriaKosong = 0
    kriteria.forEach((item, index) => {
      const rata = petaNilai.get(`${orang.id}:${item.id}`)
      if (rata === undefined) kriteriaKosong += 1
      total += bobot[index] * (rata ?? 0)
    })
    if (kriteriaKosong > 0) {
      peringatan.push(`${orang.nama} belum memiliki nilai untuk ${kriteriaKosong} kriteria (dianggap 0).`)
    }
    return { idKaryawan: orang.id, skor: Math.round(total * 10000) / 10000 }
  })

  skor.sort((a, b) => b.skor - a.skor)

  let peringkatSebelumnya = 0
  let skorSebelumnya = Number.NaN
  const baris = skor.map((item, index) => {
    const peringkat = item.skor === skorSebelumnya ? peringkatSebelumnya : index + 1
    peringkatSebelumnya = peringkat
    skorSebelumnya = item.skor
    return { ...item, ranking: peringkat }
  })

  const bobotSnapshot = kriteria.map((item, index) => ({
    id: item.id,
    kode: item.kode,
    nama: item.nama,
    bobot: bobot[index],
  }))

  const simpan = db.transaction(() => {
    const updateBobot = db.prepare("UPDATE kriteria SET bobot = ? WHERE id = ?")
    kriteria.forEach((item, index) => updateBobot.run(bobot[index], item.id))

    const hasilInsert = db
      .prepare(
        `INSERT INTO perhitungan (tanggal, lambda_max, ci, cr, jumlah_penilai, bobot_json)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        new Date().toISOString(),
        hasil.lambdaMax,
        hasil.ci,
        hasil.cr,
        jumlahPenilai,
        JSON.stringify(bobotSnapshot),
      )

    const idPerhitungan = Number(hasilInsert.lastInsertRowid)
    const insertHasil = db.prepare(
      "INSERT INTO hasil_perangkingan (id_perhitungan, id_karyawan, skor, ranking) VALUES (?, ?, ?, ?)",
    )
    for (const item of baris) {
      insertHasil.run(idPerhitungan, item.idKaryawan, item.skor, item.ranking)
    }

    db.prepare(
      "DELETE FROM perhitungan WHERE id NOT IN (SELECT id FROM perhitungan ORDER BY id DESC LIMIT 15)",
    ).run()

    return idPerhitungan
  })

  const perhitunganId = simpan()

  return {
    ok: true,
    message: `Perhitungan selesai. Bobot dihitung dari ${jumlahPenilai} penilai dengan CR ${formatCr(hasil.cr)} (konsisten).`,
    perhitunganId,
    peringatan,
  }
}

export function formatCr(cr: number): string {
  return cr.toLocaleString("id-ID", { minimumFractionDigits: 3, maximumFractionDigits: 3 })
}
