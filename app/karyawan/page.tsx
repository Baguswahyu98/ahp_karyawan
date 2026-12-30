import Link from "next/link"
import { Pencil } from "lucide-react"
import { DeleteButton } from "@/components/delete-button"
import { FlashMessage } from "@/components/flash-message"
import { KaryawanForm, type KaryawanFormValues } from "@/components/karyawan-form"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { hapusKaryawan } from "@/app/actions"
import { getHasilPerhitungan, getKaryawan, getKriteria, getRekapKaryawan } from "@/lib/data"

export const dynamic = "force-dynamic"

export const metadata = { title: "Karyawan" }

export default async function KaryawanPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; pesan?: string }>
}) {
  const params = await searchParams
  const karyawan = getKaryawan()
  const rekap = getRekapKaryawan()
  const hasil = getHasilPerhitungan()
  const jumlahKriteria = getKriteria().length
  const petaRekap = new Map(rekap.map((item) => [item.karyawan.id, item]))
  const petaPeringkat = new Map(hasil?.hasil.map((item) => [item.idKaryawan, item]) ?? [])

  const editId = Number(params.edit)
  const editTarget = karyawan.find((item) => item.id === editId)
  const initial: KaryawanFormValues | undefined = editTarget
    ? {
        id: editTarget.id,
        nama: editTarget.nama,
        nip: editTarget.nip,
        jabatan: editTarget.jabatan,
        departemen: editTarget.departemen,
        tanggal_bergabung: editTarget.tanggal_bergabung ?? "",
      }
    : undefined

  return (
    <>
      <PageHeader
        eyebrow="Data Master"
        title="Karyawan"
        description="Daftar karyawan yang dinilai. Setiap karyawan memiliki NIP unik dan dapat dinilai oleh seluruh anggota tim penilai."
      />

      <FlashMessage pesan={params.pesan} />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="gap-4 self-start rounded-2xl border-border/80 py-5 shadow-none lg:sticky lg:top-6">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">{editTarget ? "Ubah data karyawan" : "Tambah karyawan"}</CardTitle>
            <CardDescription>
              {editTarget ? `Sedang mengubah data ${editTarget.nama}.` : "Isi identitas karyawan lalu simpan."}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            <KaryawanForm initial={initial} keyForm={editTarget ? `edit-${editTarget.id}` : "tambah"} />
          </CardContent>
        </Card>

        <Card className="min-w-0 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">Daftar karyawan</CardTitle>
            <CardDescription>{karyawan.length} karyawan terdaftar.</CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            {karyawan.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada karyawan. Tambahkan melalui formulir di samping.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <Table className="min-w-[560px]">
                  <TableHeader>
                    <TableRow className="bg-secondary hover:bg-secondary">
                      <TableHead className="font-semibold text-secondary-foreground">Karyawan</TableHead>
                      <TableHead className="font-semibold text-secondary-foreground">Jabatan</TableHead>
                      <TableHead className="font-semibold text-secondary-foreground">Departemen</TableHead>
                      <TableHead className="text-center font-semibold text-secondary-foreground">Nilai</TableHead>
                      <TableHead className="text-center font-semibold text-secondary-foreground">Peringkat</TableHead>
                      <TableHead className="text-right font-semibold text-secondary-foreground">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {karyawan.map((item) => {
                      const rekapOrang = petaRekap.get(item.id)
                      const peringkat = petaPeringkat.get(item.id)
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <p className="text-sm font-semibold text-foreground">{item.nama}</p>
                            <p className="font-mono text-xs text-muted-foreground">{item.nip}</p>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{item.jabatan || "—"}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{item.departemen || "—"}</TableCell>
                          <TableCell className="text-center font-mono text-xs tabular-nums text-muted-foreground">
                            {rekapOrang ? `${rekapOrang.kriteriaTerisi}/${jumlahKriteria} kriteria` : "—"}
                            {rekapOrang && rekapOrang.jumlahPenilai > 0 ? (
                              <span className="block text-[10px]">{rekapOrang.jumlahPenilai} penilai</span>
                            ) : null}
                          </TableCell>
                          <TableCell className="text-center">
                            {peringkat ? (
                              <span className="inline-grid size-7 place-items-center rounded-full bg-secondary font-mono text-xs font-bold text-primary">
                                {peringkat.ranking}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah data ${item.nama}`}>
                                <Link href={`/karyawan?edit=${item.id}`}>
                                  <Pencil className="size-4" />
                                </Link>
                              </Button>
                              <DeleteButton
                                id={item.id}
                                action={hapusKaryawan}
                                judul={`Hapus ${item.nama}?`}
                                deskripsi="Seluruh nilai kriteria dan riwayat peringkat karyawan ini akan ikut terhapus."
                                label={`Hapus ${item.nama}`}
                              />
                            </div>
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
      </div>
    </>
  )
}
