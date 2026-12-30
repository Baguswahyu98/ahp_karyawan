"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, CircleAlert, CircleCheck, Loader2, Save } from "lucide-react"
import {
  SKALA_SAATY,
  hitungBobot,
  labelSaaty,
  matriksDariPasangan,
  pairKey,
  type PairMap,
} from "@/lib/ahp"
import { simpanPerbandingan } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatAngka, formatPersen } from "@/lib/format"
import { cn } from "@/lib/utils"

export type KriteriaSederhana = { id: number; kode: string; nama: string }

export type PenilaiPerbandingan = {
  id: number
  nama: string
  jabatan: string
  pairs: PairMap
  lengkap: boolean
  cr: number | null
  konsisten: boolean
}

const OPSI_SKALA = [...SKALA_SAATY].sort((a, b) => b - a).map((value) => ({
  value: String(value),
  label: labelSaaty(value),
}))

const ARTI_SKALA = [
  { nilai: "1", arti: "Kedua kriteria sama penting" },
  { nilai: "3", arti: "Sedikit lebih penting" },
  { nilai: "5", arti: "Lebih penting" },
  { nilai: "7", arti: "Sangat lebih penting" },
  { nilai: "9", arti: "Mutlak lebih penting" },
  { nilai: "2, 4, 6, 8", arti: "Nilai antara dua pilihan" },
]

function pairsSama(a: PairMap, b: PairMap): boolean {
  const keys = Object.keys(a)
  if (keys.length !== Object.keys(b).length) return false
  return keys.every((key) => Math.abs(a[key] - b[key]) < 1e-9)
}

export function ComparisonWorkspace({
  kriteria,
  penilai,
}: {
  kriteria: KriteriaSederhana[]
  penilai: PenilaiPerbandingan[]
}) {
  const router = useRouter()
  const [selectedId, setSelectedId] = useState(penilai[0]?.id ?? 0)
  const [drafts, setDrafts] = useState<Record<number, PairMap>>({})
  const [baseline, setBaseline] = useState<Record<number, PairMap>>({})
  const [pending, startTransition] = useTransition()
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null)

  const n = kriteria.length
  const terpilih = penilai.find((item) => item.id === selectedId) ?? penilai[0]
  const pairsTersimpan = baseline[selectedId] ?? terpilih?.pairs ?? {}
  const pairs = drafts[selectedId] ?? pairsTersimpan
  const adaPerubahan = drafts[selectedId] !== undefined && !pairsSama(pairs, pairsTersimpan)

  const matrix = useMemo(() => matriksDariPasangan(n, pairs), [n, pairs])
  const hasil = useMemo(() => hitungBobot(matrix), [matrix])

  function ubahNilai(i: number, j: number, nilai: number) {
    setPesan(null)
    setDrafts((prev) => ({
      ...prev,
      [selectedId]: { ...(prev[selectedId] ?? pairsTersimpan), [pairKey(i, j)]: nilai },
    }))
  }

  function pilihPenilai(id: number) {
    setPesan(null)
    setSelectedId(id)
  }

  function simpan() {
    if (!terpilih) return
    startTransition(async () => {
      const response = await simpanPerbandingan({ idPenilai: terpilih.id, pairs })
      setPesan({ ok: response.ok, teks: response.message })
      if (response.ok) {
        setBaseline((prev) => ({ ...prev, [terpilih.id]: pairs }))
        setDrafts((prev) => {
          const next = { ...prev }
          delete next[terpilih.id]
          return next
        })
        router.refresh()
      }
    })
  }

  if (!terpilih) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Belum ada penilai. Tambahkan anggota tim penilai terlebih dahulu.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Pilih penilai">
        <h2 className="mb-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Matriks milik penilai
        </h2>
        <div className="flex flex-wrap gap-2">
          {penilai.map((item) => {
            const aktif = item.id === terpilih.id
            const lengkapKonsisten = item.lengkap && item.konsisten
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => pilihPenilai(item.id)}
                aria-pressed={aktif}
                className={cn(
                  "flex min-w-[190px] flex-1 flex-col gap-1 rounded-xl border px-3.5 py-2.5 text-left transition-colors sm:flex-none",
                  aktif
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{item.nama}</span>
                  {lengkapKonsisten ? (
                    <CircleCheck className={cn("size-4 shrink-0", aktif ? "text-highlight" : "text-primary")} />
                  ) : (
                    <CircleAlert className={cn("size-4 shrink-0", aktif ? "text-primary-foreground" : "text-muted-foreground")} />
                  )}
                </span>
                <span
                  className={cn(
                    "truncate font-mono text-[10px] uppercase tracking-wide",
                    aktif ? "text-primary-foreground/75" : "text-muted-foreground",
                  )}
                >
                  {item.jabatan || "Penilai"} · {item.lengkap ? `CR ${formatAngka(item.cr ?? 0, 3)}` : "Belum lengkap"}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <Card className="min-w-0 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">Matriks perbandingan berpasangan</CardTitle>
            <CardDescription>
              Nilai pada baris menunjukkan tingkat kepentingan kriteria baris dibanding kriteria kolom. Sel
              kebalikan (di bawah diagonal) terisi otomatis.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[712px] border-collapse text-sm">
                <caption className="sr-only">
                  Matriks perbandingan berpasangan {n} kriteria untuk {terpilih.nama}
                </caption>
                <thead>
                  <tr className="bg-secondary">
                    <th
                      scope="col"
                      className="sticky left-0 z-10 min-w-[136px] border-b border-r border-border bg-secondary px-2.5 py-2.5 text-left text-xs font-semibold text-secondary-foreground"
                    >
                      Kriteria
                    </th>
                    {kriteria.map((item) => (
                      <th
                        key={item.id}
                        scope="col"
                        title={item.nama}
                        className="border-b border-border px-2 py-2.5 text-center font-mono text-xs font-bold text-secondary-foreground"
                      >
                        {item.kode}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {kriteria.map((baris, i) => (
                    <tr key={baris.id} className="odd:bg-card even:bg-background/40">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 border-b border-r border-border bg-inherit px-2.5 py-2 text-left"
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-primary">{baris.kode}</span>
                          <span className="text-xs font-semibold text-foreground">{baris.nama}</span>
                        </span>
                      </th>
                      {kriteria.map((kolom, j) => {
                        if (i === j) {
                          return (
                            <td key={kolom.id} className="border-b border-border p-1.5 text-center">
                              <span className="mx-auto grid h-8 w-14 place-items-center rounded-md bg-muted font-mono text-xs font-semibold text-muted-foreground">
                                1
                              </span>
                            </td>
                          )
                        }
                        if (i < j) {
                          const key = pairKey(i, j)
                          const nilai = pairs[key] ?? 1
                          return (
                            <td key={kolom.id} className="border-b border-border p-1.5 text-center">
                              <select
                                aria-label={`${baris.kode} ${baris.nama} dibanding ${kolom.kode} ${kolom.nama}`}
                                value={String(nilai)}
                                onChange={(event) => ubahNilai(i, j, Number(event.target.value))}
                                className={cn(
                                  "h-8 w-14 cursor-pointer rounded-md border border-input bg-card px-1 text-center font-mono text-xs font-semibold text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40",
                                  nilai !== 1 && "border-primary/45 bg-highlight-soft text-highlight-foreground",
                                )}
                              >
                                {OPSI_SKALA.map((opsi) => (
                                  <option key={opsi.value} value={opsi.value}>
                                    {opsi.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )
                        }
                        const balik = matrix[i][j]
                        return (
                          <td
                            key={kolom.id}
                            className="border-b border-border bg-muted/40 p-1.5 text-center"
                            title={`Kebalikan dari ${kolom.kode} terhadap ${baris.kode}`}
                          >
                            <span className="font-mono text-xs text-muted-foreground">{labelSaaty(balik)}</span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Contoh: baris C1 bernilai 3 pada kolom C2 berarti Inisiatif dinilai 3 kali lebih penting daripada
              Kedisiplinan. Geser tabel bila layar lebih sempit.
            </p>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5 xl:sticky xl:top-6 xl:self-start">
          <Card
            className={cn(
              "gap-4 rounded-2xl py-5 shadow-none",
              hasil.consistent ? "border-primary/25 bg-card" : "border-destructive/35 bg-destructive/5",
            )}
          >
            <CardHeader className="px-5">
              <CardTitle className="text-base font-bold">Hasil sementara</CardTitle>
              <CardDescription>Dihitung langsung dari matriks {terpilih.nama}.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 px-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    Rasio konsistensi (CR)
                  </p>
                  <p className="font-mono text-3xl font-extrabold tabular-nums leading-tight text-foreground">
                    {formatAngka(hasil.cr, 3)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold",
                    hasil.consistent
                      ? "bg-primary/10 text-primary"
                      : "bg-destructive/10 text-destructive",
                  )}
                >
                  {hasil.consistent ? <CircleCheck className="size-3.5" /> : <CircleAlert className="size-3.5" />}
                  {hasil.consistent ? "Konsisten" : "Tidak konsisten"}
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted px-2.5 py-2">
                  <dt className="text-muted-foreground">&lambda;maks</dt>
                  <dd className="font-mono font-semibold text-foreground">{formatAngka(hasil.lambdaMax, 3)}</dd>
                </div>
                <div className="rounded-lg bg-muted px-2.5 py-2">
                  <dt className="text-muted-foreground">Indeks konsistensi (CI)</dt>
                  <dd className="font-mono font-semibold text-foreground">{formatAngka(hasil.ci, 3)}</dd>
                </div>
              </dl>
              {!hasil.consistent ? (
                <p className="text-xs leading-relaxed text-destructive">
                  CR berada di atas 0,1. Tinjau kembali pasangan yang saling bertentangan agar matriks dapat
                  dipakai dalam perhitungan.
                </p>
              ) : null}

              <div className="border-t border-border pt-3">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Bobot prioritas matriks ini
                </p>
                <ul className="flex flex-col gap-1.5">
                  {kriteria.map((item, index) => (
                    <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className="font-mono font-semibold text-primary">{item.kode}</span>
                        <span className="truncate text-foreground">{item.nama}</span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-foreground">
                        {formatPersen(hasil.weights[index] ?? 0)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button onClick={simpan} disabled={pending || !adaPerubahan} className="w-full">
                {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {pending ? "Menyimpan..." : adaPerubahan ? "Simpan matriks" : "Matriks tersimpan"}
              </Button>

              {pesan ? (
                <p
                  role="status"
                  className={cn(
                    "text-xs leading-relaxed",
                    pesan.ok ? "text-primary" : "text-destructive",
                  )}
                >
                  {pesan.teks}
                </p>
              ) : null}

              <Link
                href="/perhitungan"
                className="inline-flex items-center justify-between gap-2 rounded-lg bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                Jalankan perhitungan AHP
                <ArrowRight className="size-3.5" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
        <CardHeader className="px-5">
          <CardTitle className="text-base font-bold">Skala Saaty 1–9</CardTitle>
          <CardDescription>Pedoman memberi nilai pada setiap pasangan kriteria.</CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ARTI_SKALA.map((item) => (
              <div key={item.nilai} className="flex items-center gap-3 rounded-lg border border-border bg-background/60 px-3 py-2">
                <dt className="grid h-8 min-w-12 place-items-center rounded-md bg-secondary px-2 font-mono text-xs font-bold text-primary">
                  {item.nilai}
                </dt>
                <dd className="text-xs leading-relaxed text-muted-foreground">{item.arti}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
