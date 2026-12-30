import Database from "better-sqlite3"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { seedDatabase } from "./seed"

const SCHEMA = `
CREATE TABLE IF NOT EXISTS kriteria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  deskripsi TEXT NOT NULL DEFAULT '',
  urutan INTEGER NOT NULL,
  bobot REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tim_penilai (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  jabatan TEXT NOT NULL DEFAULT '',
  pendidikan TEXT NOT NULL DEFAULT '',
  tanggal_penilaian TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS karyawan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  nip TEXT NOT NULL UNIQUE,
  jabatan TEXT NOT NULL DEFAULT '',
  departemen TEXT NOT NULL DEFAULT '',
  tanggal_bergabung TEXT
);

CREATE TABLE IF NOT EXISTS nilai_kriteria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_karyawan INTEGER NOT NULL REFERENCES karyawan(id) ON DELETE CASCADE,
  id_kriteria INTEGER NOT NULL REFERENCES kriteria(id) ON DELETE CASCADE,
  id_penilai INTEGER NOT NULL REFERENCES tim_penilai(id) ON DELETE CASCADE,
  nilai REAL NOT NULL,
  keterangan TEXT NOT NULL DEFAULT '',
  tanggal_penilaian TEXT NOT NULL,
  UNIQUE (id_karyawan, id_kriteria, id_penilai)
);

CREATE TABLE IF NOT EXISTS perbandingan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_penilai INTEGER NOT NULL REFERENCES tim_penilai(id) ON DELETE CASCADE,
  id_kriteria_1 INTEGER NOT NULL REFERENCES kriteria(id) ON DELETE CASCADE,
  id_kriteria_2 INTEGER NOT NULL REFERENCES kriteria(id) ON DELETE CASCADE,
  nilai REAL NOT NULL,
  UNIQUE (id_penilai, id_kriteria_1, id_kriteria_2)
);

CREATE TABLE IF NOT EXISTS perhitungan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tanggal TEXT NOT NULL,
  lambda_max REAL NOT NULL,
  ci REAL NOT NULL,
  cr REAL NOT NULL,
  jumlah_penilai INTEGER NOT NULL,
  bobot_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hasil_perangkingan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_perhitungan INTEGER NOT NULL REFERENCES perhitungan(id) ON DELETE CASCADE,
  id_karyawan INTEGER NOT NULL REFERENCES karyawan(id) ON DELETE CASCADE,
  skor REAL NOT NULL,
  ranking INTEGER NOT NULL
);
`

function isWritable(dir: string): boolean {
  try {
    fs.mkdirSync(dir, { recursive: true })
    fs.accessSync(dir, fs.constants.W_OK)
    return true
  } catch {
    return false
  }
}

// Di lingkungan serverless (mis. Vercel) folder proyek bersifat read-only,
// sehingga basis data lokal dipindahkan ke direktori sementara.
function resolveDataDir(): string {
  if (process.env.AHP_DATA_DIR && isWritable(process.env.AHP_DATA_DIR)) {
    return process.env.AHP_DATA_DIR
  }
  const lokal = path.join(process.cwd(), ".data")
  if (isWritable(lokal)) return lokal
  const sementara = path.join(os.tmpdir(), "ahp-karyawan-data")
  fs.mkdirSync(sementara, { recursive: true })
  return sementara
}

const globalForDb = globalThis as unknown as { ahpDb?: Database.Database }

export function getDb(): Database.Database {
  if (globalForDb.ahpDb) return globalForDb.ahpDb

  const db = new Database(path.join(resolveDataDir(), "ahp.db"))
  db.pragma("journal_mode = WAL")
  db.pragma("foreign_keys = ON")
  db.exec(SCHEMA)
  seedDatabase(db)

  globalForDb.ahpDb = db
  return db
}
