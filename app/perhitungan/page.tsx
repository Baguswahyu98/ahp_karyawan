import Link from "next/link"
import { ArrowRight, CircleAlert, CircleCheck, Info } from "lucide-react"
import { KriteriaBobotList } from "@/components/kriteria-bobot-list"
import { PageHeader } from "@/components/page-header"
import { RunCalculationButton } from "@/components/run-calculation-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RANDOM_INDEX } from "@/lib/ahp"
import { evaluasiPerbandingan } from "@/lib/calculation"
import { getHasilPerhitungan, getKaryawan, getRekapKaryawan } from "@/lib/data"
import { getDb } from "@/lib/db"
import { formatAngka, formatWaktu } from "@/lib/format"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata = { title: "Perhitungan AHP" }

export default function PerhitunganPage() {
  const evaluasi = evaluasiPerbandingan(getDb())
  const hasil = getHasilPerhitungan()
  const rekap = getRekapKaryawan()
  const karyawan = getKaryawan()

  const n = evaluasi.kriteria.length
  const jumlahKonsisten = evaluasi.perPenilai.filter((item) => item.lengkap && item.hasil?.consistent).length
  const jumlahLengkap = rekap.filter((item) => item.kriteriaTerisi === n).length
  const penilaiBermasalah = evaluasi.perPenilai.filter((item) => !item.lengkap || !item.hasil?.consistent)
  const penilaiTerpakai = evaluasi.perPenilai.filter(
    (item): item is typeof item & { hasil: NonNullable<typeof item.hasil> } =>
      item.lengkap && Boolean(item.hasil?.consistent),
  )

  return (
    <>
      <PageHeader
        eyebrow="Proses AHP"
        title="Perhitungan AHP"
        description="Menggabungkan matriks penilai yang konsisten, menghitung bobot prioritas kriteria, lalu membobot rata-rata nilai karyawan menjadi skor akhir dan peringkat."
      />

      <Card className="gap-0 overflow-hidden rounded-2xl border-primary/30 bg-primary py-0 text-primary-foreground shadow-none">
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary-foreground/60">
              Eksekusi perhitungan
            </p>
            <h2 className="text-xl font-extrabold tracking-tight text-balance sm:text-2xl">
              Agregasi bobot, skor akhir, dan peringkat karyawan
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/75">
              Matriks penilai yang konsisten digabung dengan rata-rata geometrik. Bobot dihitung memakai eigenvector
              utama, kemudian dipakai untuk membobot rata-rata nilai tiap kriteria.
            </p>
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary-foreground/55">
                  Penilai konsisten
                </dt>
                <dd className="font-mono text-xl font-bold tabular-nums">
                  {jumlahKonsisten}
                  <span className="text-sm font-semibold text-primary-foreground/60">/{evaluasi.perPenilai.length}</span>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary-foreground/55">
                  Karyawan dinilai lengkap
                </dt>
                <dd className="font-mono text-xl font-bold tabular-nums">
                  {jumlahLengkap}
                  <span className="text-sm font-semibold text-primary-foreground/60">/{karyawan.length}</span>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-primary-foreground/55">
                  Perhitungan terakhir
                </dt>
                <dd className="text-sm font-semibold">{hasil ? formatWaktu(hasil.tanggal) : "Belum ada"}</dd>
              </div>
            </dl>
          </div>
          <RunCalculationButton />
        </div>
      </Card>

      {penilaiBermasalah.length > 0 ? (
        <div
          role="note"
          className="mt-5 flex items-start gap-3 rounded-xl border border-highlight/60 bg-highlight-soft px-4 py-3 text-sm text-highlight-foreground"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">Sebagian matriks belum memenuhi syarat</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed">
              {penilaiBermasalah.map((item) => (
                <li key={item.penilai.id}>
                  {item.penilai.nama} —{" "}
                  {!item.lengkap
                    ? "matriks belum lengkap"
                    : `CR ${formatAngka(item.hasil?.cr ?? 0, 3)} (di atas 0,1)`}
                  , tidak diikutkan dalam agregasi.
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {!hasil ? (
        <Card className="mt-5 rounded-2xl border-dashed py-10 text-center shadow-none">
          <CardContent className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <Info className="size-5 text-primary" />
            <p>Belum ada hasil perhitungan. Jalankan perhitungan untuk melihat bobot dan peringkat.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
            <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
              <CardHeader className="px-5">
                <CardTitle className="text-base font-bold">Bobot kriteria hasil agregasi</CardTitle>
                <CardDescription>
                  Vektor eigen utama dari matriks gabungan {hasil.jumlahPenilai} penilai.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-5">
                {hasil.bobot.length > 0 ? (
                  <KriteriaBobotList items={hasil.bobot} />
                ) : (
                  <p className="text-sm text-muted-foreground">Data bobot tidak tersedia.</p>
                )}
              </CardContent>
            </Card>

            <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
              <CardHeader className="px-5">
                <CardTitle className="text-base font-bold">Uji konsistensi</CardTitle>
                <CardDescription>Matriks gabungan dinyatakan konsisten bila CR &lt; 0,1.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 px-5">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Rasio konsistensi (CR)
                    </p>
                    <p className="font-mono text-4xl font-extrabold leading-none tabular-nums text-foreground">
                      {formatAngka(hasil.cr, 3)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold",
                      hasil.cr < 0.1 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {hasil.cr < 0.1 ? <CircleCheck className="size-3.5" /> : <CircleAlert className="size-3.5" />}
                    {hasil.cr < 0.1 ? "Konsisten" : "Tidak konsisten"}
                  </span>
                </div>
                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <dt className="text-muted-foreground">&lambda;maks</dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">
                      {formatAngka(hasil.lambdaMax, 3)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <dt className="text-muted-foreground">CI</dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">
                      {formatAngka(hasil.ci, 3)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-muted px-3 py-2">
                    <dt className="text-muted-foreground">RI (n={n})</dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums text-foreground">
                      {formatAngka(RANDOM_INDEX[n] ?? 0, 3)}
                    </dd>
                  </div>
                </dl>
                <p className="rounded-lg bg-secondary px-3 py-2 font-mono text-[11px] leading-relaxed text-secondary-foreground">
                  CI = (&lambda;maks &minus; n) / (n &minus; 1) · CR = CI / RI
                </p>
                {penilaiTerpakai.length > 0 ? (
                  <div className="border-t border-border pt-3">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      Penilai yang digabungkan
                    </p>
                    <ul className="flex flex-col gap-1.5">
                      {penilaiTerpakai.map((item) => (
                        <li key={item.penilai.id} className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate text-foreground">{item.penilai.nama}</span>
                          <span className="shrink-0 font-mono font-semibold tabular-nums text-primary">
                            CR {formatAngka(item.hasil.cr, 3)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          <Card className="mt-5 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
            <CardHeader className="flex flex-col gap-2 px-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <CardTitle className="text-base font-bold">Pratinjau skor akhir</CardTitle>
                <CardDescription>
                  Skor akhir = &Sigma; (bobot kriteria &times; rata-rata nilai kriteria), skala 0–100.
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/laporan">
                  Buka laporan
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="px-5">
              <div className="overflow-x-auto rounded-xl border border-border">
                <Table className="min-w-[560px]">
                  <TableHeader>
                    <TableRow className="bg-secondary hover:bg-secondary">
                      <TableHead className="w-16 text-center font-mono text-xs font-bold text-secondary-foreground">
                        Rank
                      </TableHead>
                      <TableHead className="font-semibold text-secondary-foreground">Karyawan</TableHead>
                      <TableHead className="font-semibold text-secondary-foreground">Jabatan</TableHead>
                      <TableHead className="text-right font-semibold text-secondary-foreground">Skor akhir</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hasil.hasil.map((item) => (
                      <TableRow key={item.idKaryawan} className={item.ranking === 1 ? "bg-highlight-soft/70" : undefined}>
                        <TableCell className="text-center font-mono text-sm font-bold tabular-nums text-primary">
                          {item.ranking}
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-semibold text-foreground">{item.nama}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.nip} · {item.departemen || "—"}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{item.jabatan || "—"}</TableCell>
                        <TableCell className="text-right font-mono text-sm font-bold tabular-nums text-foreground">
                          {formatAngka(item.skor, 2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  )
}
