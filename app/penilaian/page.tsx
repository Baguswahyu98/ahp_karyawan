import { AssessmentForm } from "@/components/assessment-form"
import { DeletePenilaianButton } from "@/components/delete-penilaian-button"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  getKaryawan,
  getKriteria,
  getPenilai,
  getRekapKaryawan,
  getRiwayatPenilaian,
  getSemuaNilai,
} from "@/lib/data"
import { formatAngka, formatTanggal } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata = { title: "Penilaian Karyawan" }

function tanggalHariIni(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date())
}

export default function PenilaianPage() {
  const kriteria = getKriteria()
  const karyawan = getKaryawan()
  const penilai = getPenilai()
  const semuaNilai = getSemuaNilai()
  const rekap = getRekapKaryawan()
  const riwayat = getRiwayatPenilaian()

  return (
    <>
      <PageHeader
        eyebrow="Proses AHP"
        title="Penilaian karyawan"
        description="Tim penilai memberi skor 0–100 untuk setiap karyawan pada kedelapan kriteria. Rata-rata skor per kriteria menjadi dasar perhitungan skor akhir."
      />

      <AssessmentForm
        kriteria={kriteria.map((item) => ({ id: item.id, kode: item.kode, nama: item.nama }))}
        karyawan={karyawan.map((item) => ({
          id: item.id,
          nama: item.nama,
          nip: item.nip,
          jabatan: item.jabatan,
          departemen: item.departemen,
        }))}
        penilai={penilai.map((item) => ({ id: item.id, nama: item.nama, jabatan: item.jabatan }))}
        semuaNilai={semuaNilai}
        tanggalDefault={tanggalHariIni()}
      />

      <Card className="mt-5 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
        <CardHeader className="px-5">
          <CardTitle className="text-base font-bold">Rekap nilai per karyawan</CardTitle>
          <CardDescription>Rata-rata nilai tiap kriteria dari seluruh penilai yang sudah mengisi.</CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          {rekap.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Belum ada karyawan terdaftar.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <Table className="min-w-[900px]">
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
                    <TableHead className="text-center font-semibold text-secondary-foreground">Rata-rata</TableHead>
                    <TableHead className="text-center font-semibold text-secondary-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rekap.map(({ karyawan: orang, rataKriteria, jumlahPenilai, kriteriaTerisi }) => {
                    const nilaiTerisi = kriteria
                      .map((item) => rataKriteria[item.id])
                      .filter((value): value is number => typeof value === "number")
                    const rataRata =
                      nilaiTerisi.length > 0 ? nilaiTerisi.reduce((sum, value) => sum + value, 0) / nilaiTerisi.length : null
                    const lengkap = kriteriaTerisi === kriteria.length && jumlahPenilai > 0
                    return (
                      <TableRow key={orang.id}>
                        <TableCell className="sticky left-0 z-10 bg-card">
                          <p className="text-sm font-semibold text-foreground">{orang.nama}</p>
                          <p className="text-xs text-muted-foreground">
                            {orang.nip} · {orang.departemen || "—"} · {jumlahPenilai} penilai
                          </p>
                        </TableCell>
                        {kriteria.map((item) => (
                          <TableCell key={item.id} className="text-center font-mono text-xs tabular-nums">
                            {typeof rataKriteria[item.id] === "number" ? formatAngka(rataKriteria[item.id], 1) : "—"}
                          </TableCell>
                        ))}
                        <TableCell className="text-center font-mono text-sm font-bold tabular-nums">
                          {rataRata !== null ? formatAngka(rataRata, 2) : "—"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="secondary"
                            className={lengkap ? "bg-primary/10 font-semibold text-primary" : "text-muted-foreground"}
                          >
                            {lengkap ? "Lengkap" : kriteriaTerisi > 0 ? `${kriteriaTerisi}/${kriteria.length}` : "Belum"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-5 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
        <CardHeader className="px-5">
          <CardTitle className="text-base font-bold">Riwayat penilaian</CardTitle>
          <CardDescription>
            {riwayat.length} set penilaian tersimpan. Hapus satu baris bila penilaian perlu diulang.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5">
          {riwayat.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Belum ada penilaian yang disimpan.
            </p>
          ) : (
            <div className="max-h-[480px] overflow-auto rounded-xl border border-border">
              <Table className="min-w-[980px]">
                <TableHeader>
                  <TableRow className="bg-secondary hover:bg-secondary">
                    <TableHead className="sticky left-0 top-0 z-20 bg-secondary font-semibold text-secondary-foreground">
                      Karyawan
                    </TableHead>
                    <TableHead className="sticky top-0 bg-secondary font-semibold text-secondary-foreground">
                      Penilai
                    </TableHead>
                    {kriteria.map((item) => (
                      <TableHead
                        key={item.id}
                        title={item.nama}
                        className="sticky top-0 bg-secondary text-center font-mono text-xs font-bold text-secondary-foreground"
                      >
                        {item.kode}
                      </TableHead>
                    ))}
                    <TableHead className="sticky top-0 bg-secondary text-center font-semibold text-secondary-foreground">
                      Tanggal
                    </TableHead>
                    <TableHead className="sticky top-0 bg-secondary text-center font-semibold text-secondary-foreground">
                      <span className="sr-only">Aksi</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {riwayat.map((item) => (
                    <TableRow key={`${item.idKaryawan}-${item.idPenilai}`}>
                      <TableCell className="sticky left-0 z-10 bg-card text-sm font-semibold text-foreground">
                        {item.namaKaryawan}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{item.namaPenilai}</TableCell>
                      {kriteria.map((kr) => (
                        <TableCell key={kr.id} className="text-center font-mono text-xs tabular-nums">
                          {item.nilai[kr.id] !== undefined ? formatAngka(item.nilai[kr.id], 0) : "—"}
                        </TableCell>
                      ))}
                      <TableCell className="whitespace-nowrap text-center text-xs text-muted-foreground">
                        {formatTanggal(item.tanggal)}
                      </TableCell>
                      <TableCell className="text-center">
                        <DeletePenilaianButton
                          idKaryawan={item.idKaryawan}
                          idPenilai={item.idPenilai}
                          namaKaryawan={item.namaKaryawan}
                          namaPenilai={item.namaPenilai}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
