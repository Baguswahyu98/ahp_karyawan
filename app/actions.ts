"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { SKALA_SAATY, pairKey } from "@/lib/ahp"
import { getKriteriaRows, jalankanPerhitungan } from "@/lib/calculation"
import { getDb } from "@/lib/db"

export type ActionResult = { ok: boolean; message: string }

function segarkanHalaman() {
  for (const path of ["/", "/kriteria", "/perbandingan", "/penilaian", "/perhitungan", "/laporan"]) {
    revalidatePath(path)
  }
}

function pesanRedirect(path: string, pesan: string): never {
  redirect(`${path}?pesan=${encodeURIComponent(pesan)}`)
}

const tanggalRegex = /^\d{4}-\d{2}-\d{2}$/

const SkemaPerbandingan = z.object({
  idPenilai: z.number().int().positive(),
  pairs: z.record(z.string(), z.number().positive()),
})

export async function simpanPerbandingan(input: unknown): Promise<ActionResult> {
  const parsed = SkemaPerbandingan.safeParse(input)
  if (!parsed.success) return { ok: false, message: "Data perbandingan tidak valid." }

  const db = getDb()
  const kriteria = getKriteriaRows(db)
  const penilai = db.prepare("SELECT id FROM tim_penilai WHERE id = ?").get(parsed.data.idPenilai) as
    | { id: number }
    | undefined
  if (!penilai) return { ok: false, message: "Penilai tidak ditemukan." }

  const baris: { id1: number; id2: number; nilai: number }[] = []
  for (let i = 0; i < kriteria.length; i += 1) {
    for (let j = i + 1; j < kriteria.length; j += 1) {
      const nilai = parsed.data.pairs[pairKey(i, j)]
      if (typeof nilai !== "number" || !SKALA_SAATY.some((skala) => Math.abs(skala - nilai) < 1e-6)) {
        return { ok: false, message: `Nilai perbandingan ${kriteria[i].kode}–${kriteria[j].kode} tidak valid.` }
      }
      baris.push({ id1: kriteria[i].id, id2: kriteria[j].id, nilai })
    }
  }

  const simpan = db.transaction(() => {
    db.prepare("DELETE FROM perbandingan WHERE id_penilai = ?").run(penilai.id)
    const insert = db.prepare(
      "INSERT INTO perbandingan (id_penilai, id_kriteria_1, id_kriteria_2, nilai) VALUES (?, ?, ?, ?)",
    )
    for (const item of baris) insert.run(penilai.id, item.id1, item.id2, item.nilai)
  })
  simpan()
  segarkanHalaman()

  return { ok: true, message: "Matriks perbandingan berhasil disimpan." }
}

const SkemaPenilaian = z.object({
  idKaryawan: z.number().int().positive(),
  idPenilai: z.number().int().positive(),
  tanggal: z.string().regex(tanggalRegex, "Tanggal tidak valid."),
  nilai: z
    .array(
      z.object({
        idKriteria: z.number().int().positive(),
        nilai: z.number().min(0, "Nilai minimal 0.").max(100, "Nilai maksimal 100."),
        keterangan: z.string().max(200).optional().default(""),
      }),
    )
    .min(1),
})

export async function simpanPenilaian(input: unknown): Promise<ActionResult> {
  const parsed = SkemaPenilaian.safeParse(input)
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data penilaian tidak valid." }
  }
  const { idKaryawan, idPenilai, tanggal, nilai } = parsed.data

  const db = getDb()
  const karyawan = db.prepare("SELECT id FROM karyawan WHERE id = ?").get(idKaryawan)
  const penilai = db.prepare("SELECT id FROM tim_penilai WHERE id = ?").get(idPenilai)
  if (!karyawan) return { ok: false, message: "Karyawan tidak ditemukan." }
  if (!penilai) return { ok: false, message: "Penilai tidak ditemukan." }

  const kriteria = getKriteriaRows(db)
  const petaNilai = new Map(nilai.map((item) => [item.idKriteria, item]))
  if (kriteria.some((item) => !petaNilai.has(item.id))) {
    return { ok: false, message: "Semua kriteria wajib memiliki nilai." }
  }

  const simpan = db.transaction(() => {
    const upsert = db.prepare(
      `INSERT INTO nilai_kriteria (id_karyawan, id_kriteria, id_penilai, nilai, keterangan, tanggal_penilaian)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (id_karyawan, id_kriteria, id_penilai)
       DO UPDATE SET nilai = excluded.nilai, keterangan = excluded.keterangan, tanggal_penilaian = excluded.tanggal_penilaian`,
    )
    for (const item of kriteria) {
      const isian = petaNilai.get(item.id)!
      upsert.run(idKaryawan, item.id, idPenilai, isian.nilai, isian.keterangan ?? "", tanggal)
    }
  })
  simpan()
  segarkanHalaman()

  return { ok: true, message: "Penilaian karyawan berhasil disimpan." }
}

const SkemaHapusPenilaian = z.object({
  idKaryawan: z.number().int().positive(),
  idPenilai: z.number().int().positive(),
})

export async function hapusPenilaian(input: unknown): Promise<ActionResult> {
  const parsed = SkemaHapusPenilaian.safeParse(input)
  if (!parsed.success) return { ok: false, message: "Permintaan tidak valid." }

  getDb()
    .prepare("DELETE FROM nilai_kriteria WHERE id_karyawan = ? AND id_penilai = ?")
    .run(parsed.data.idKaryawan, parsed.data.idPenilai)
  segarkanHalaman()
  return { ok: true, message: "Penilaian berhasil dihapus." }
}

export async function hitungAHP(): Promise<{ ok: boolean; message: string; peringatan: string[] }> {
  const hasil = jalankanPerhitungan(getDb())
  segarkanHalaman()
  return { ok: hasil.ok, message: hasil.message, peringatan: hasil.peringatan }
}

const SkemaKaryawan = z.object({
  id: z.coerce.number().int().nonnegative().optional().default(0),
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  nip: z.string().trim().min(1, "NIP wajib diisi.").max(40),
  jabatan: z.string().trim().max(100).optional().default(""),
  departemen: z.string().trim().max(100).optional().default(""),
  tanggal_bergabung: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((value) => value === "" || tanggalRegex.test(value), "Tanggal bergabung tidak valid."),
})

export async function simpanKaryawan(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = SkemaKaryawan.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data karyawan tidak valid." }
  }
  const { id, nama, nip, jabatan, departemen, tanggal_bergabung } = parsed.data
  const db = getDb()

  try {
    if (id > 0) {
      const hasil = db
        .prepare(
          "UPDATE karyawan SET nama = ?, nip = ?, jabatan = ?, departemen = ?, tanggal_bergabung = ? WHERE id = ?",
        )
        .run(nama, nip, jabatan, departemen, tanggal_bergabung || null, id)
      if (hasil.changes === 0) return { ok: false, message: "Karyawan tidak ditemukan." }
    } else {
      db.prepare(
        "INSERT INTO karyawan (nama, nip, jabatan, departemen, tanggal_bergabung) VALUES (?, ?, ?, ?, ?)",
      ).run(nama, nip, jabatan, departemen, tanggal_bergabung || null)
    }
  } catch (error) {
    const pesan = error instanceof Error ? error.message : ""
    if (pesan.includes("UNIQUE")) return { ok: false, message: `NIP "${nip}" sudah digunakan.` }
    return { ok: false, message: "Gagal menyimpan data karyawan." }
  }

  segarkanHalaman()
  pesanRedirect("/karyawan", id > 0 ? "Data karyawan berhasil diperbarui." : "Karyawan baru berhasil ditambahkan.")
}

export async function hapusKaryawan(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"))
  if (!Number.isInteger(id) || id <= 0) pesanRedirect("/karyawan", "Data tidak valid.")
  getDb().prepare("DELETE FROM karyawan WHERE id = ?").run(id)
  segarkanHalaman()
  pesanRedirect("/karyawan", "Karyawan beserta nilainya berhasil dihapus.")
}

const SkemaPenilai = z.object({
  id: z.coerce.number().int().nonnegative().optional().default(0),
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  jabatan: z.string().trim().max(100).optional().default(""),
  pendidikan: z.string().trim().max(20).optional().default(""),
  tanggal_penilaian: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((value) => value === "" || tanggalRegex.test(value), "Tanggal penilaian tidak valid."),
})

export async function simpanPenilai(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = SkemaPenilai.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Data penilai tidak valid." }
  }
  const { id, nama, jabatan, pendidikan, tanggal_penilaian } = parsed.data
  const db = getDb()

  if (id > 0) {
    const hasil = db
      .prepare("UPDATE tim_penilai SET nama = ?, jabatan = ?, pendidikan = ?, tanggal_penilaian = ? WHERE id = ?")
      .run(nama, jabatan, pendidikan, tanggal_penilaian, id)
    if (hasil.changes === 0) return { ok: false, message: "Penilai tidak ditemukan." }
  } else {
    db.prepare(
      "INSERT INTO tim_penilai (nama, jabatan, pendidikan, tanggal_penilaian) VALUES (?, ?, ?, ?)",
    ).run(nama, jabatan, pendidikan, tanggal_penilaian)
  }

  segarkanHalaman()
  pesanRedirect("/tim-penilai", id > 0 ? "Data penilai berhasil diperbarui." : "Penilai baru berhasil ditambahkan.")
}

export async function hapusPenilai(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"))
  if (!Number.isInteger(id) || id <= 0) pesanRedirect("/tim-penilai", "Data tidak valid.")
  getDb().prepare("DELETE FROM tim_penilai WHERE id = ?").run(id)
  segarkanHalaman()
  pesanRedirect("/tim-penilai", "Penilai beserta matriks dan nilainya berhasil dihapus.")
}
