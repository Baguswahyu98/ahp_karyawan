import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CURRENT_CRITERIA_COUNT, RANDOM_INDEX } from "@/lib/ahp"
import { getKriteria } from "@/lib/data"
import { formatAngka } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata = { title: "Informasi" }

const TAHAPAN = [
  {
    href: "/perbandingan",
    judul: "Perbandingan berpasangan",
    isi: "Setiap penilai membandingkan dua kriteria sekaligus dengan skala Saaty 1–9 sebanyak n(n−1)/2 pasangan.",
  },
  {
    href: "/perhitungan",
    judul: "Agregasi & bobot kriteria",
    isi: "Matriks penilai yang lengkap dan konsisten digabung dengan rata-rata geometrik, lalu dicari vektor eigen utamanya.",
  },
  {
    href: "/penilaian",
    judul: "Penilaian karyawan",
    isi: "Tim penilai memberi skor 0–100 untuk setiap karyawan pada kedelapan kriteria. Nilai dirata-ratakan per kriteria.",
  },
  {
    href: "/perhitungan",
    judul: "Skor akhir & peringkat",
    isi: "Rata-rata nilai tiap kriteria dikalikan bobotnya lalu dijumlahkan, menghasilkan skor akhir 0–100 untuk setiap karyawan.",
  },
  {
    href: "/laporan",
    judul: "Laporan",
    isi: "Hasil peringkat, rincian nilai, dan bobot kriteria dirangkum dalam laporan yang siap dicetak.",
  },
]

export default function InformasiPage() {
  const kriteria = getKriteria()

  return (
    <>
      <PageHeader
        eyebrow="Panduan"
        title="Informasi metode AHP"
        description="Ringkasan cara kerja Analytic Hierarchy Process di aplikasi ini, mulai dari perbandingan berpasangan sampai laporan peringkat."
      />

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">Tahapan proses</CardTitle>
            <CardDescription>Aplikasi mengikuti alur baku AHP untuk kasus pemilihan karyawan terbaik.</CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            <ol className="flex flex-col gap-3">
              {TAHAPAN.map((item, index) => (
                <li key={item.judul} className="flex gap-3 rounded-xl border border-border bg-background/60 p-4">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary font-mono text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-foreground">{item.judul}</p>
                    <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{item.isi}</p>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      Buka menu
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
            <CardHeader className="px-5">
              <CardTitle className="text-base font-bold">Rumus yang dipakai</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 px-5 text-xs leading-relaxed">
              <p className="rounded-lg bg-secondary px-3 py-2.5 font-mono text-secondary-foreground">
                A &middot; w = &lambda;maks &middot; w
              </p>
              <p className="text-muted-foreground">
                Bobot prioritas <span className="font-mono text-foreground">w</span> adalah eigenvector utama matriks
                perbandingan <span className="font-mono text-foreground">A</span>.
              </p>
              <p className="rounded-lg bg-secondary px-3 py-2.5 font-mono text-secondary-foreground">
                CI = (&lambda;maks &minus; n) / (n &minus; 1) &nbsp;·&nbsp; CR = CI / RI
              </p>
              <p className="text-muted-foreground">
                Matriks dinyatakan konsisten bila <span className="font-mono text-foreground">CR &lt; 0,1</span>.
              </p>
              <p className="rounded-lg bg-secondary px-3 py-2.5 font-mono text-secondary-foreground">
                Skor akhir = &Sigma; (w&#7522; &times; x&#772;&#7522;)
              </p>
              <p className="text-muted-foreground">
                <span className="font-mono text-foreground">x&#772;&#7522;</span> adalah rata-rata nilai karyawan pada
                kriteria ke-i dari seluruh penilai (0–100).
              </p>
            </CardContent>
          </Card>

          <Card className="gap-4 rounded-2xl border-border/80 py-5 shadow-none">
            <CardHeader className="px-5">
              <CardTitle className="text-base font-bold">Indeks acak (RI)</CardTitle>
              <CardDescription>Nilai pembanding konsistensi untuk matriks berukuran n.</CardDescription>
            </CardHeader>
            <CardContent className="px-5">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary hover:bg-secondary">
                    <TableHead className="font-mono text-xs font-bold text-secondary-foreground">n</TableHead>
                    {Array.from({ length: CURRENT_CRITERIA_COUNT }, (_, index) => index + 1).map((n) => (
                      <TableHead key={n} className="text-center font-mono text-xs font-bold text-secondary-foreground">
                        {n}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-mono text-xs font-semibold">RI</TableCell>
                    {Array.from({ length: CURRENT_CRITERIA_COUNT }, (_, index) => index + 1).map((n) => (
                      <TableCell key={n} className="text-center font-mono text-xs tabular-nums text-muted-foreground">
                        {formatAngka(RANDOM_INDEX[n] ?? 0, 2)}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-5 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
        <CardHeader className="px-5">
          <CardTitle className="text-base font-bold">Daftar kriteria</CardTitle>
          <CardDescription>
            {kriteria.length} kriteria penilaian yang dipakai dalam perbandingan dan penskoran.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table className="min-w-[560px]">
              <TableHeader>
                <TableRow className="bg-secondary hover:bg-secondary">
                  <TableHead className="w-20 font-mono text-xs font-bold text-secondary-foreground">Kode</TableHead>
                  <TableHead className="font-semibold text-secondary-foreground">Kriteria</TableHead>
                  <TableHead className="font-semibold text-secondary-foreground">Deskripsi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kriteria.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">{item.kode}</TableCell>
                    <TableCell className="text-sm font-semibold text-foreground">{item.nama}</TableCell>
                    <TableCell className="text-sm leading-relaxed text-muted-foreground">{item.deskripsi}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
