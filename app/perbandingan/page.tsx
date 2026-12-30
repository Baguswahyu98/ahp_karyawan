import { ComparisonWorkspace, type PenilaiPerbandingan } from "@/components/comparison-workspace"
import { PageHeader } from "@/components/page-header"
import { evaluasiPerbandingan } from "@/lib/calculation"
import { getDb } from "@/lib/db"

export const dynamic = "force-dynamic"

export const metadata = { title: "Perbandingan Berpasangan" }

export default function PerbandinganPage() {
  const { kriteria, perPenilai } = evaluasiPerbandingan(getDb())

  const dataPenilai: PenilaiPerbandingan[] = perPenilai.map((item) => ({
    id: item.penilai.id,
    nama: item.penilai.nama,
    jabatan: item.penilai.jabatan,
    pairs: item.pairs,
    lengkap: item.lengkap,
    cr: item.hasil?.cr ?? null,
    konsisten: item.hasil?.consistent ?? false,
  }))

  return (
    <>
      <PageHeader
        eyebrow="Proses AHP"
        title="Perbandingan berpasangan"
        description={`Setiap penilai membandingkan tingkat kepentingan ${kriteria.length} kriteria menggunakan skala Saaty 1–9. Nilai yang konsisten (CR < 0,1) akan digabungkan dengan rata-rata geometrik saat perhitungan.`}
      />
      <ComparisonWorkspace
        kriteria={kriteria.map((item) => ({ id: item.id, kode: item.kode, nama: item.nama }))}
        penilai={dataPenilai}
      />
    </>
  )
}
