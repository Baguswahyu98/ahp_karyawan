import Link from "next/link"
import { ArrowRight, Check, CircleAlert, Scale } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { KriteriaBobotList } from "@/components/kriteria-bobot-list"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { evaluasiPerbandingan } from "@/lib/calculation"
import {
  getHasilPerhitungan,
  getKaryawan,
  getKriteria,
  getPenilai,
  getRekapKaryawan,
} from "@/lib/data"
import { getDb } from "@/lib/db"
import { formatAngka, formatWaktu } from "@/lib/format"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata = { title: "Ringkasan" }

export default function DashboardPage() {
  const kriteria = getKriteria()
  const karyawan = getKaryawan()
  const penilai = getPenilai()
  const rekap = getRekapKaryawan()
  const hasil = getHasilPerhitungan()
  const { perPenilai, agregat } = evaluasiPerbandingan(getDb())

  const jumlahKonsisten = perPenilai.filter((item) => item.lengkap && item.hasil?.consistent).length
  const jumlahLengkap = rekap.filter((item) => item.kriteriaTerisi === kriteria.length).length
  const totalNilai = (
    getDb().prepare("SELECT COUNT(*) AS jumlah FROM nilai_kriteria").get() as { jumlah: number }
  ).jumlah

  const bobotItems = hasil?.bobot ?? kriteria.map((item) => ({
    id: item.id,
    kode: item.kode,
    nama: item.nama,
    bobot: item.bobot,
  }))
  const topTiga = hasil?.hasil.slice(0, 3) ?? []

  const langkah = [
    {
      ke: "/perbandingan",
      judul: "Perbandingan Berpasangan",
      keterangan: `${jumlahKonsisten} dari ${penilai.length} penilai konsisten`,
      selesai: jumlahKonsisten > 0,
    },
    {
      ke: "/penilaian",
      judul: "Penilaian Karyawan",
      keterangan: `${jumlahLengkap} dari ${karyawan.length} karyawan dinilai lengkap`,
      selesai: karyawan.length > 0 && jumlahLengkap === karyawan.length,
    },
    {
      ke: "/perhitungan",
      judul: "Perhitungan Bobot & Skor",
      keterangan: hasil ? `Terakhir ${formatWaktu(hasil.tanggal)}` : "Belum dijalankan",
      selesai: Boolean(hasil),
    },
    {
      ke: "/laporan",
      judul: "Laporan & Peringkat",
      keterangan: hasil ? `${hasil.hasil.length} karyawan diperingkatkan` : "Menunggu perhitungan",
      selesai: Boolean(hasil),
    },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Ikhtisar"
        title="Ringkasan"
        description="Pemilihan karyawan terbaik dengan Analytic Hierarchy Process. Delapan kriteria dibandingkan berpasangan, dinilai oleh tim penilai, lalu diolah menjadi bobot dan peringkat."
      >
        <Button asChild>
          <Link href="/perhitungan">
            <Scale className="size-4" />
            Buka perhitungan
          </Link>
        </Button>
      </PageHeader>

      <section aria-label="Statistik utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="gap-3 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardDescription className="font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
              Kriteria aktif
            </CardDescription>
            <CardTitle className="font-mono text-3xl font-extrabold tabular-nums tracking-tight">
              {kriteria.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <div className="flex flex-wrap gap-1">
              {kriteria.map((item) => (
                <span
                  key={item.id}
                  title={item.nama}
                  className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-semibold text-secondary-foreground"
                >
                  {item.kode}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-3 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardDescription className="font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
              Karyawan dinilai
            </CardDescription>
            <CardTitle className="font-mono text-3xl font-extrabold tabular-nums tracking-tight">
              {jumlahLengkap}
              <span className="text-lg font-semibold text-muted-foreground">/{karyawan.length}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 text-xs leading-relaxed text-muted-foreground">
            {totalNilai.toLocaleString("id-ID")} nilai tersimpan untuk {kriteria.length} kriteria.
          </CardContent>
        </Card>

        <Card className="gap-3 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardDescription className="font-mono text-[10px] font-medium uppercase tracking-[0.16em]">
              Tim penilai
            </CardDescription>
            <CardTitle className="font-mono text-3xl font-extrabold tabular-nums tracking-tight">
              {penilai.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 text-xs leading-relaxed text-muted-foreground">
            {jumlahKonsisten} matriks memenuhi ambang konsistensi CR &lt; 0,1.
          </CardContent>
        </Card>

        <Card className="gap-3 rounded-2xl border-primary/20 bg-primary py-5 text-primary-foreground shadow-none">
          <CardHeader className="px-5">
            <CardDescription className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary-foreground/70">
              Rasio konsistensi
            </CardDescription>
            <CardTitle className="font-mono text-3xl font-extrabold tabular-nums tracking-tight">
              {agregat ? formatAngka(agregat.hasil.cr, 3) : "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            {agregat ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-primary-foreground/80">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium",
                    agregat.hasil.consistent
                      ? "bg-highlight text-highlight-foreground"
                      : "bg-destructive text-destructive-foreground",
                  )}
                >
                  {agregat.hasil.consistent ? <Check className="size-3" /> : <CircleAlert className="size-3" />}
                  {agregat.hasil.consistent ? "Konsisten" : "Tidak konsisten"}
                </span>
                <span>
                  &lambda;maks {formatAngka(agregat.hasil.lambdaMax, 2)} · CI {formatAngka(agregat.hasil.ci, 3)}
                </span>
              </div>
            ) : (
              <p className="text-xs text-primary-foreground/80">Belum ada matriks lengkap yang konsisten.</p>
            )}
          </CardContent>
        </Card>
      </section>

      <section aria-label="Alur kerja AHP" className="mt-5">
        <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">Alur kerja AHP</CardTitle>
            <CardDescription>Empat tahap yang dijalankan berurutan sampai laporan siap.</CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {langkah.map((item, index) => (
                <li key={item.ke}>
                  <Link
                    href={item.ke}
                    className="group flex h-full flex-col gap-2 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/40 hover:bg-secondary"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "grid size-5 place-items-center rounded-full",
                          item.selesai ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground",
                        )}
                        aria-hidden="true"
                      >
                        {item.selesai ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}
                      </span>
                    </div>
                    <p className="text-sm font-bold leading-snug text-foreground">{item.judul}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{item.keterangan}</p>
                  </Link>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="gap-5 rounded-2xl border-border/80 py-6 shadow-none">
          <CardHeader className="px-5 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-base font-bold">Bobot kriteria</CardTitle>
                <CardDescription>
                  {hasil
                    ? `Agregasi ${hasil.jumlahPenilai} penilai · diperbarui ${formatWaktu(hasil.tanggal)}`
                    : "Belum ada bobot. Jalankan perhitungan setelah matriks terisi."}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            {hasil || kriteria.some((item) => item.bobot > 0) ? (
              <KriteriaBobotList items={bobotItems} />
            ) : (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Bobot belum tersedia. Lengkapi matriks perbandingan lalu jalankan perhitungan.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="gap-5 rounded-2xl border-border/80 py-6 shadow-none">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle className="text-base font-bold">Peringkat teratas</CardTitle>
            <CardDescription>
              {hasil ? `Hasil perhitungan ${formatWaktu(hasil.tanggal)}` : "Belum ada hasil perhitungan."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 px-5 sm:px-6">
            {topTiga.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Jalankan perhitungan untuk melihat peringkat karyawan.
              </p>
            ) : (
              topTiga.map((item) => (
                <div
                  key={item.idKaryawan}
                  className={cn(
                    "flex items-center gap-3.5 rounded-xl border p-3.5",
                    item.ranking === 1
                      ? "border-highlight/60 bg-highlight-soft"
                      : "border-border bg-background/60",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full font-mono text-sm font-bold",
                      item.ranking === 1
                        ? "bg-highlight text-highlight-foreground"
                        : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {item.ranking}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">{item.nama}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.jabatan || "—"} · {item.departemen || "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-base font-bold tabular-nums text-foreground">
                      {formatAngka(item.skor, 2)}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">poin</p>
                  </div>
                </div>
              ))
            )}
            <Button asChild variant="outline" className="mt-1 w-full justify-between">
              <Link href="/laporan">
                Lihat laporan lengkap
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

    </>
  )
}
