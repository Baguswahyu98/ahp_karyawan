import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getHasilPerhitungan, getKriteria } from "@/lib/data"
import { formatPersen } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata = { title: "Kriteria" }

export default function KriteriaPage() {
  const kriteria = getKriteria()
  const hasil = getHasilPerhitungan()
  const maksimum = Math.max(...kriteria.map((item) => item.bobot), 0.0001)
  const adaBobot = kriteria.some((item) => item.bobot > 0)

  return (
    <>
      <PageHeader
        eyebrow="Data Master"
        title="Kriteria penilaian"
        description="Delapan kriteria yang dipakai untuk menilai karyawan. Setiap kriteria diberi kode C1–C8 agar konsisten di seluruh proses AHP."
      >
        <Button asChild variant="outline">
          <Link href="/perbandingan">
            Ubah perbandingan
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card px-5 py-4 text-sm">
        <p className="text-muted-foreground">
          {adaBobot
            ? "Bobot di bawah merupakan hasil agregasi matriks perbandingan berpasangan dari tim penilai."
            : "Bobot belum dihitung. Lengkapi matriks perbandingan lalu jalankan perhitungan AHP."}
        </p>
        {hasil ? (
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-primary">
            CR {hasil.cr.toLocaleString("id-ID", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} · {hasil.jumlahPenilai} penilai
          </p>
        ) : null}
      </div>

      <section aria-label="Daftar kriteria" className="grid gap-4 md:grid-cols-2">
        {kriteria.map((item) => (
          <Card key={item.id} className="gap-3 rounded-2xl border-border/80 py-5 shadow-none">
            <CardContent className="flex flex-col gap-3 px-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary font-mono text-sm font-bold text-primary">
                    {item.kode}
                  </span>
                  <h2 className="text-base font-bold leading-snug text-foreground">{item.nama}</h2>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xl font-extrabold tabular-nums leading-none text-foreground">
                    {adaBobot ? formatPersen(item.bobot) : "—"}
                  </p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">bobot</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{item.deskripsi}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: adaBobot ? `${Math.max((item.bobot / maksimum) * 100, 1.5)}%` : "0%" }}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </>
  )
}
