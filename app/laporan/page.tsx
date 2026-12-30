import Link from "next/link"
import { CircleAlert, CircleCheck, Trophy } from "lucide-react"
import { KriteriaBobotList } from "@/components/kriteria-bobot-list"
import { PageHeader } from "@/components/page-header"
import { PrintButton } from "@/components/print-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  getDaftarPerhitungan,
  getHasilPerhitungan,
  getKriteria,
  getRekapKaryawan,
} from "@/lib/data"
import { formatAngka, formatPersen, formatWaktu } from "@/lib/format"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata = { title: "Laporan" }

export default async function LaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ perhitungan?: string }>
}) {
  const params = await searchParams
  const diminta = Number(params.perhitungan)
  const daftar = getDaftarPerhitungan()
  const hasil = getHasilPerhitungan(Number.isInteger(diminta) && diminta > 0 ? diminta : undefined)
  const kriteria = getKriteria()
  const rekap = getRekapKaryawan()
  const petaRekap = new Map(rekap.map((item) => [item.karyawan.id, item]))

  if (!hasil) {
    return (
      <>
        <PageHeader eyebrow="Hasil" title="Laporan hasil peringkat" description="Belum ada perhitungan yang dijalankan." />
        <Card className="rounded-2xl border-dashed py-10 text-center shadow-none">
          <CardContent className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
            <Trophy className="size-6 text-primary" />
            <p>Jalankan perhitungan AHP terlebih dahulu untuk menghasilkan laporan peringkat.</p>
            <Button asChild>
              <Link href="/perhitungan">Buka halaman perhitungan</Link>
            </Button>
          </CardContent>
        </Card>
      </>
    )
  }

  const juara = hasil.hasil.find((item) => item.ranking === 1)
  const konsisten = hasil.cr < 0.1

  return (
    <>
      <div className="mb-6 hidden print:block">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">AHP Karyawan</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Laporan Hasil Pemilihan Karyawan Terbaik</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Metode Analytic Hierarchy Process (AHP) · {kriteria.length} kriteria · dihitung {formatWaktu(hasil.tanggal)}
        </p>
      </div>

      <div className="print:hidden">
        <PageHeader
          eyebrow="Hasil"
          title="Laporan hasil peringkat"
          description="Rekap bobot kriteria, peringkat karyawan, dan rincian nilai yang dipakai dalam pengambilan keputusan."
        >
          <form method="get" className="flex flex-wrap items-center gap-2">
            <label htmlFor="perhitungan" className="sr-only">
              Pilih sesi perhitungan
            </label>
            <select
              id="perhitungan"
              name="perhitungan"
              defaultValue={String(hasil.id)}
              className="h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              {daftar.map((item) => (
                <option key={item.id} value={item.id}>
                  {formatWaktu(item.tanggal)} · CR {formatAngka(item.cr, 3)}
                </option>
              ))}
            </select>
            <Button type="submit" variant="outline" size="sm">
              Tampilkan
            </Button>
          </form>
          <PrintButton />
        </PageHeader>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border/80 bg-card px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Tanggal perhitungan</p>
          <p className="mt-1 text-sm font-bold text-foreground">{formatWaktu(hasil.tanggal)}</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Penilai digabungkan</p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-foreground">{hasil.jumlahPenilai}</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Rasio konsistensi</p>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
              {formatAngka(hasil.cr, 3)}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                konsisten ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
              )}
            >
              {konsisten ? <CircleCheck className="size-3" /> : <CircleAlert className="size-3" />}
              {konsisten ? "Konsisten" : "Tidak konsisten"}
            </span>
          </div>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Karyawan diperingkatkan</p>
          <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-foreground">{hasil.hasil.length}</p>
        </div>
      </section>

      {juara ? (
        <section
          aria-label="Karyawan terbaik"
          className="mt-5 flex flex-col gap-4 rounded-2xl border border-highlight/60 bg-highlight-soft px-6 py-5 text-highlight-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-highlight text-highlight-foreground">
              <Trophy className="size-5" />
            </span>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">Karyawan terbaik</p>
              <p className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">{juara.nama}</p>
              <p className="text-sm opacity-80">
                {juara.nip} · {juara.jabatan || "—"} · {juara.departemen || "—"}
              </p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-3xl font-extrabold leading-none tabular-nums">{formatAngka(juara.skor, 2)}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] opacity-75">skor akhir</p>
          </div>
        </section>
      ) : null}

      <Card className="mt-5 gap-4 rounded-2xl border-border/80 py-5 shadow-none print:border-0 print:shadow-none">
        <CardHeader className="px-5 print:px-0">
          <CardTitle className="text-base font-bold">Peringkat karyawan</CardTitle>
          <CardDescription>Diurutkan dari skor akhir tertinggi.</CardDescription>
        </CardHeader>
        <CardContent className="px-5 print:px-0">
          <div className="overflow-x-auto rounded-xl border border-border print:overflow-visible">
            <Table className="min-w-[680px]">
              <TableHeader>
                <TableRow className="bg-secondary hover:bg-secondary">
                  <TableHead className="w-16 text-center font-semibold text-secondary-foreground">Peringkat</TableHead>
                  <TableHead className="font-semibold text-secondary-foreground">Karyawan</TableHead>
                  <TableHead className="font-semibold text-secondary-foreground">Jabatan</TableHead>
                  <TableHead className="font-semibold text-secondary-foreground">Departemen</TableHead>
                  <TableHead className="text-right font-semibold text-secondary-foreground">Skor akhir</TableHead>
                  <TableHead className="text-center font-semibold text-secondary-foreground">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hasil.hasil.map((item) => (
                  <TableRow key={item.idKaryawan} className={item.ranking === 1 ? "bg-highlight-soft/70" : undefined}>
                    <TableCell className="text-center">
                      <span
                        className={cn(
                          "inline-grid size-8 place-items-center rounded-full font-mono text-xs font-bold",
                          item.ranking === 1
                            ? "bg-highlight text-highlight-foreground"
                            : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {item.ranking}
                      </span>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-semibold text-foreground">{item.nama}</p>
                      <p className="font-mono text-xs text-muted-foreground">{item.nip}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{item.jabatan || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{item.departemen || "—"}</TableCell>
                    <TableCell className="text-right font-mono text-sm font-bold tabular-nums text-foreground">
                      {formatAngka(item.skor, 2)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={cn(
                          "inline-flex rounded-md px-2 py-0.5 text-xs font-semibold",
                          item.ranking === 1 ? "bg-highlight text-highlight-foreground" : "bg-secondary text-secondary-foreground",
                        )}
                      >
                        {item.ranking === 1 ? "Terbaik" : "Aktif"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="min-w-0 gap-4 rounded-2xl border-border/80 py-5 shadow-none print:border-0 print:shadow-none">
          <CardHeader className="px-5 print:px-0">
            <CardTitle className="text-base font-bold">Rincian nilai per kriteria</CardTitle>
            <CardDescription>Rata-rata nilai tiap kriteria dari seluruh penilai (skala 0–100).</CardDescription>
          </CardHeader>
          <CardContent className="px-5 print:px-0">
            <div className="overflow-x-auto rounded-xl border border-border print:overflow-visible">
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow className="bg-secondary hover:bg-secondary">
                    <TableHead className="sticky left-0 z-10 bg-secondary font-semibold text-secondary-foreground">
                      Karyawan
                    </TableHead>
                    {kriteria.map((item) => (
                      <TableHead
                        key={item.id}
                        title={item.nama}
                        className="text-center font-mono text-xs font-bold text-secondary-foreground"
                      >
                        {item.kode}
                      </TableHead>
                    ))}
                    <TableHead className="text-right font-semibold text-secondary-foreground">Skor akhir</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hasil.hasil.map((item) => {
                    const rekapOrang = petaRekap.get(item.idKaryawan)
                    return (
                      <TableRow key={item.idKaryawan}>
                        <TableCell className="sticky left-0 z-10 bg-card text-sm font-semibold text-foreground">
                          {item.nama}
                        </TableCell>
                        {kriteria.map((kr) => {
                          const nilai = rekapOrang?.rataKriteria[kr.id]
                          return (
                            <TableCell key={kr.id} className="text-center font-mono text-xs tabular-nums">
                              {typeof nilai === "number" ? formatAngka(nilai, 1) : "—"}
                            </TableCell>
                          )
                        })}
                        <TableCell className="text-right font-mono text-xs font-bold tabular-nums text-foreground">
                          {formatAngka(item.skor, 2)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none print:border-0 print:shadow-none">
          <CardHeader className="px-5 print:px-0">
            <CardTitle className="text-base font-bold">Bobot kriteria</CardTitle>
            <CardDescription>
              &lambda;maks {formatAngka(hasil.lambdaMax, 3)} · CI {formatAngka(hasil.ci, 3)} · CR {formatAngka(hasil.cr, 3)}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 print:px-0">
            {hasil.bobot.length > 0 ? (
              <KriteriaBobotList items={hasil.bobot} />
            ) : (
              <p className="text-sm text-muted-foreground">Data bobot tidak tersedia.</p>
            )}
            <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              Total bobot{" "}
              <span className="font-mono font-semibold text-foreground">
                {formatPersen(hasil.bobot.reduce((sum, item) => sum + item.bobot, 0), 2)}
              </span>
              . Bobot tertinggi menjadi kriteria paling menentukan dalam peringkat.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10 hidden grid-cols-2 gap-10 print:grid">
        <div className="text-sm">
          <p>Mengetahui,</p>
          <p className="mt-1">Kepala Bagian Personalia</p>
          <div className="mt-20 border-b border-foreground/60" />
        </div>
        <div className="text-sm">
          <p>Dicetak pada {formatWaktu(hasil.tanggal)}</p>
          <p className="mt-1">Sistem Pendukung Keputusan AHP</p>
          <div className="mt-20 border-b border-foreground/60" />
        </div>
      </div>
    </>
  )
}
