"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { CircleAlert, CircleCheck, Loader2, Save } from "lucide-react"
import { simpanPenilaian } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { NilaiRow } from "@/lib/data"
import { cn } from "@/lib/utils"

type KriteriaItem = { id: number; kode: string; nama: string }
type KaryawanItem = { id: number; nama: string; nip: string; jabatan: string; departemen: string }
type PenilaiItem = { id: number; nama: string; jabatan: string }

const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"

export function AssessmentForm({
  kriteria,
  karyawan,
  penilai,
  semuaNilai,
  tanggalDefault,
}: {
  kriteria: KriteriaItem[]
  karyawan: KaryawanItem[]
  penilai: PenilaiItem[]
  semuaNilai: NilaiRow[]
  tanggalDefault: string
}) {
  const [idKaryawan, setIdKaryawan] = useState(karyawan[0]?.id ?? 0)
  const [idPenilai, setIdPenilai] = useState(penilai[0]?.id ?? 0)

  return (
    <Card className="gap-5 rounded-2xl border-border/80 py-5 shadow-none">
      <CardHeader className="px-5">
        <CardTitle className="text-base font-bold">Form penilaian</CardTitle>
        <CardDescription>
          Pilih karyawan dan penilai, lalu isi nilai 0–100 untuk setiap kriteria. Nilai yang sudah tersimpan akan
          diperbarui.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 px-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pilih-karyawan">Karyawan yang dinilai</Label>
            <select
              id="pilih-karyawan"
              className={selectClass}
              value={idKaryawan}
              onChange={(event) => setIdKaryawan(Number(event.target.value))}
              disabled={karyawan.length === 0}
            >
              {karyawan.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} · {item.nip}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pilih-penilai">Penilai</Label>
            <select
              id="pilih-penilai"
              className={selectClass}
              value={idPenilai}
              onChange={(event) => setIdPenilai(Number(event.target.value))}
              disabled={penilai.length === 0}
            >
              {penilai.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} · {item.jabatan || "Penilai"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {karyawan.length === 0 || penilai.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
            Lengkapi data karyawan dan tim penilai terlebih dahulu.
          </p>
        ) : (
          <ScoreFields
            key={`${idKaryawan}-${idPenilai}`}
            idKaryawan={idKaryawan}
            idPenilai={idPenilai}
            kriteria={kriteria}
            semuaNilai={semuaNilai}
            tanggalDefault={tanggalDefault}
          />
        )}
      </CardContent>
    </Card>
  )
}

function ScoreFields({
  idKaryawan,
  idPenilai,
  kriteria,
  semuaNilai,
  tanggalDefault,
}: {
  idKaryawan: number
  idPenilai: number
  kriteria: KriteriaItem[]
  semuaNilai: NilaiRow[]
  tanggalDefault: string
}) {
  const router = useRouter()
  const existing = useMemo(
    () => semuaNilai.filter((row) => row.id_karyawan === idKaryawan && row.id_penilai === idPenilai),
    [semuaNilai, idKaryawan, idPenilai],
  )

  const [nilai, setNilai] = useState<Record<number, string>>(() =>
    Object.fromEntries(kriteria.map((item) => [item.id, existing.find((row) => row.id_kriteria === item.id)?.nilai?.toString() ?? ""])),
  )
  const [keterangan, setKeterangan] = useState<Record<number, string>>(() =>
    Object.fromEntries(kriteria.map((item) => [item.id, existing.find((row) => row.id_kriteria === item.id)?.keterangan ?? ""])),
  )
  const [tanggal, setTanggal] = useState(existing[0]?.tanggal_penilaian || tanggalDefault)
  const [pending, startTransition] = useTransition()
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null)

  const sudahDinilai = existing.length === kriteria.length

  function kirim(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const payload = kriteria.map((item) => ({ idKriteria: item.id, nilai: Number(nilai[item.id]), keterangan: keterangan[item.id] ?? "" }))

    if (payload.some((item) => nilai[item.idKriteria] === "" || !Number.isFinite(item.nilai))) {
      setPesan({ ok: false, teks: "Semua kriteria wajib diisi dengan angka." })
      return
    }
    if (payload.some((item) => item.nilai < 0 || item.nilai > 100)) {
      setPesan({ ok: false, teks: "Nilai harus berada pada rentang 0 sampai 100." })
      return
    }

    startTransition(async () => {
      const response = await simpanPenilaian({ idKaryawan, idPenilai, tanggal, nilai: payload })
      setPesan({ ok: response.ok, teks: response.message })
      if (response.ok) router.refresh()
    })
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tanggal-penilaian">Tanggal penilaian</Label>
          <Input
            id="tanggal-penilaian"
            type="date"
            value={tanggal}
            onChange={(event) => setTanggal(event.target.value)}
            required
            className="w-44"
          />
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold",
            sudahDinilai ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground",
          )}
        >
          {sudahDinilai ? <CircleCheck className="size-3.5" /> : <CircleAlert className="size-3.5" />}
          {sudahDinilai ? "Sudah dinilai, akan diperbarui" : "Belum dinilai"}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="hidden gap-3 bg-secondary px-4 py-2 text-xs font-semibold text-secondary-foreground sm:grid sm:grid-cols-[minmax(0,1fr)_110px_minmax(0,1.2fr)]">
          <span>Kriteria</span>
          <span>Nilai (0–100)</span>
          <span>Keterangan</span>
        </div>
        <div className="divide-y divide-border">
          {kriteria.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                "grid gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_110px_minmax(0,1.2fr)] sm:items-center sm:gap-3",
                index % 2 === 1 && "bg-background/50",
              )}
            >
              <label htmlFor={`nilai-${item.id}`} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <span className="font-mono text-[11px] font-bold text-primary">{item.kode}</span>
                {item.nama}
              </label>
              <Input
                id={`nilai-${item.id}`}
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                required
                value={nilai[item.id] ?? ""}
                onChange={(event) => setNilai((prev) => ({ ...prev, [item.id]: event.target.value }))}
                className="h-9 font-mono tabular-nums"
                placeholder="0–100"
              />
              <Input
                aria-label={`Keterangan ${item.nama}`}
                value={keterangan[item.id] ?? ""}
                onChange={(event) => setKeterangan((prev) => ({ ...prev, [item.id]: event.target.value }))}
                maxLength={200}
                placeholder="Opsional"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {pending ? "Menyimpan..." : "Simpan penilaian"}
        </Button>
        {pesan ? (
          <p role="status" className={cn("text-xs leading-relaxed", pesan.ok ? "text-primary" : "text-destructive")}>
            {pesan.teks}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Nilai dibagi ke skor akhir setelah perhitungan dijalankan.</p>
        )}
      </div>
    </form>
  )
}
