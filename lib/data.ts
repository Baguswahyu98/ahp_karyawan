import { getDb } from "./db"
import {
  getKriteriaRows,
  type KaryawanRow,
  type KriteriaRow,
  type PenilaiRow,
} from "./calculation"

export type { KaryawanRow, KriteriaRow, PenilaiRow }

export type NilaiRow = {
  id: number
  id_karyawan: number
  id_kriteria: number
  id_penilai: number
  nilai: number
  keterangan: string
  tanggal_penilaian: string
}

export type BobotItem = { id: number; kode: string; nama: string; bobot: number }

export type HasilPerhitungan = {
  id: number
  tanggal: string
  lambdaMax: number
  ci: number
  cr: number
  jumlahPenilai: number
  bobot: BobotItem[]
  hasil: {
    ranking: number
    idKaryawan: number
    nama: string
    nip: string
    jabatan: string
    departemen: string
    skor: number
  }[]
}

export function getKriteria(): KriteriaRow[] {
  return getKriteriaRows(getDb())
}

export function getKaryawan(): KaryawanRow[] {
  return getDb().prepare("SELECT * FROM karyawan ORDER BY nama").all() as KaryawanRow[]
}

export function getPenilai(): PenilaiRow[] {
  return getDb().prepare("SELECT * FROM tim_penilai ORDER BY id").all() as PenilaiRow[]
}

export function getSemuaNilai(): NilaiRow[] {
  return getDb()
    .prepare(
      `SELECT id, id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian
       FROM nilai_kriteria ORDER BY id_karyawan, id_penilai, id_kriteria`,
    )
    .all() as NilaiRow[]
}

export type RekapKaryawan = {
  karyawan: KaryawanRow
  rataKriteria: Record<number, number>
  jumlahPenilai: number
  kriteriaTerisi: number
}

export function getRekapKaryawan(): RekapKaryawan[] {
  const db = getDb()
  const kriteria = getKriteriaRows(db)
  const karyawan = db.prepare("SELECT * FROM karyawan ORDER BY nama").all() as KaryawanRow[]
  const rows = db
    .prepare(
      `SELECT id_karyawan, id_kriteria, AVG(nilai) AS rata, COUNT(DISTINCT id_penilai) AS jumlah_penilai
       FROM nilai_kriteria GROUP BY id_karyawan, id_kriteria`,
    )
    .all() as { id_karyawan: number; id_kriteria: number; rata: number; jumlah_penilai: number }[]

  return karyawan.map((orang) => {
    const rataKriteria: Record<number, number> = {}
    let jumlahPenilai = 0
    let kriteriaTerisi = 0
    for (const row of rows) {
      if (row.id_karyawan !== orang.id) continue
      rataKriteria[row.id_kriteria] = row.rata
      jumlahPenilai = Math.max(jumlahPenilai, row.jumlah_penilai)
      kriteriaTerisi += 1
    }
    return { karyawan: orang, rataKriteria, jumlahPenilai, kriteriaTerisi: Math.min(kriteriaTerisi, kriteria.length) }
  })
}

export type RiwayatPenilaian = {
  idKaryawan: number
  idPenilai: number
  namaKaryawan: string
  namaPenilai: string
  tanggal: string
  nilai: Record<number, number>
}

export function getRiwayatPenilaian(): RiwayatPenilaian[] {
  const rows = getDb()
    .prepare(
      `SELECT n.id_karyawan, n.id_penilai, n.id_kriteria, n.nilai, n.tanggal_penilaian,
              k.nama AS nama_karyawan, p.nama AS nama_penilai
       FROM nilai_kriteria n
       JOIN karyawan k ON k.id = n.id_karyawan
       JOIN tim_penilai p ON p.id = n.id_penilai
       ORDER BY k.nama, p.nama`,
    )
    .all() as {
    id_karyawan: number
    id_penilai: number
    id_kriteria: number
    nilai: number
    tanggal_penilaian: string
    nama_karyawan: string
    nama_penilai: string
  }[]

  const peta = new Map<string, RiwayatPenilaian>()
  for (const row of rows) {
    const key = `${row.id_karyawan}:${row.id_penilai}`
    let item = peta.get(key)
    if (!item) {
      item = {
        idKaryawan: row.id_karyawan,
        idPenilai: row.id_penilai,
        namaKaryawan: row.nama_karyawan,
        namaPenilai: row.nama_penilai,
        tanggal: row.tanggal_penilaian,
        nilai: {},
      }
      peta.set(key, item)
    }
    item.nilai[row.id_kriteria] = row.nilai
  }
  return [...peta.values()]
}

export function getHasilPerhitungan(id?: number): HasilPerhitungan | null {
  const db = getDb()
  const meta = (
    id
      ? db.prepare("SELECT * FROM perhitungan WHERE id = ?").get(id)
      : db.prepare("SELECT * FROM perhitungan ORDER BY id DESC LIMIT 1").get()
  ) as
    | {
        id: number
        tanggal: string
        lambda_max: number
        ci: number
        cr: number
        jumlah_penilai: number
        bobot_json: string
      }
    | undefined

  if (!meta) return null

  const hasil = db
    .prepare(
      `SELECT h.ranking, h.skor, k.id AS idKaryawan, k.nama, k.nip, k.jabatan, k.departemen
       FROM hasil_perangkingan h
       JOIN karyawan k ON k.id = h.id_karyawan
       WHERE h.id_perhitungan = ?
       ORDER BY h.ranking, h.skor DESC`,
    )
    .all(meta.id) as HasilPerhitungan["hasil"]

  let bobot: BobotItem[] = []
  try {
    bobot = JSON.parse(meta.bobot_json) as BobotItem[]
  } catch {
    bobot = []
  }

  return {
    id: meta.id,
    tanggal: meta.tanggal,
    lambdaMax: meta.lambda_max,
    ci: meta.ci,
    cr: meta.cr,
    jumlahPenilai: meta.jumlah_penilai,
    bobot,
    hasil,
  }
}

export function getDaftarPerhitungan(): { id: number; tanggal: string; jumlahPenilai: number; cr: number }[] {
  return getDb()
    .prepare("SELECT id, tanggal, jumlah_penilai AS jumlahPenilai, cr FROM perhitungan ORDER BY id DESC LIMIT 15")
    .all() as { id: number; tanggal: string; jumlahPenilai: number; cr: number }[]
}
