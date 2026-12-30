import Link from "next/link"
import { CircleAlert, CircleCheck, Pencil } from "lucide-react"
import { hapusPenilai } from "@/app/actions"
import { DeleteButton } from "@/components/delete-button"
import { FlashMessage } from "@/components/flash-message"
import { PageHeader } from "@/components/page-header"
import { PenilaiForm, type PenilaiFormValues } from "@/components/penilai-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { evaluasiPerbandingan } from "@/lib/calculation"
import { getDb } from "@/lib/db"
import { formatAngka, formatTanggal } from "@/lib/format"

export const dynamic = "force-dynamic"

export const metadata = { title: "Tim Penilai" }

export default async function TimPenilaiPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; pesan?: string }>
}) {
  const params = await searchParams
  const { perPenilai } = evaluasiPerbandingan(getDb())
  const penilai = perPenilai.map((item) => item.penilai)
  const petaStatus = new Map(perPenilai.map((item) => [item.penilai.id, item]))

  const editId = Number(params.edit)
  const editTarget = penilai.find((item) => item.id === editId)
  const initial: PenilaiFormValues | undefined = editTarget
    ? {
        id: editTarget.id,
        nama: editTarget.nama,
        jabatan: editTarget.jabatan,
        pendidikan: editTarget.pendidikan,
        tanggal_penilaian: editTarget.tanggal_penilaian,
      }
    : undefined

  return (
    <>
      <PageHeader
        eyebrow="Data Master"
        title="Tim penilai"
        description="Anggota tim yang memberi bobot kriteria dan menilai karyawan. Setiap penilai memiliki matriks perbandingan berpasangan sendiri."
      />

      <FlashMessage pesan={params.pesan} />

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="gap-4 self-start rounded-2xl border-border/80 py-5 shadow-none lg:sticky lg:top-6">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">{editTarget ? "Ubah data penilai" : "Tambah penilai"}</CardTitle>
            <CardDescription>
              {editTarget ? `Sedang mengubah data ${editTarget.nama}.` : "Isi identitas penilai lalu simpan."}
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            <PenilaiForm initial={initial} keyForm={editTarget ? `edit-${editTarget.id}` : "tambah"} />
          </CardContent>
        </Card>

        <Card className="min-w-0 gap-4 rounded-2xl border-border/80 py-5 shadow-none">
          <CardHeader className="px-5">
            <CardTitle className="text-base font-bold">Daftar penilai</CardTitle>
            <CardDescription>{penilai.length} penilai terdaftar.</CardDescription>
          </CardHeader>
          <CardContent className="px-5">
            {penilai.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Belum ada penilai. Tambahkan melalui formulir di samping.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <Table className="min-w-[560px]">
                  <TableHeader>
                    <TableRow className="bg-secondary hover:bg-secondary">
                      <TableHead className="font-semibold text-secondary-foreground">Penilai</TableHead>
                      <TableHead className="text-center font-semibold text-secondary-foreground">Pendidikan</TableHead>
                      <TableHead className="text-center font-semibold text-secondary-foreground">Matriks</TableHead>
                      <TableHead className="text-right font-semibold text-secondary-foreground">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {penilai.map((item) => {
                      const status = petaStatus.get(item.id)
                      const lengkap = status?.lengkap ?? false
                      const hasil = status?.hasil
                      const konsisten = hasil?.consistent ?? false
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <p className="text-sm font-semibold text-foreground">{item.nama}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.jabatan || "—"} · dinilai {formatTanggal(item.tanggal_penilaian)}
                            </p>
                          </TableCell>
                          <TableCell className="text-center text-sm text-muted-foreground">{item.pendidikan || "—"}</TableCell>
                          <TableCell className="text-center">
                            {lengkap && hasil ? (
                              <Badge
                                variant="secondary"
                                className={
                                  konsisten
                                    ? "bg-primary/10 font-mono font-semibold text-primary"
                                    : "bg-destructive/10 font-mono font-semibold text-destructive"
                                }
                              >
                                {konsisten ? <CircleCheck className="size-3" /> : <CircleAlert className="size-3" />}
                                CR {formatAngka(hasil.cr, 3)}
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="font-mono font-semibold text-muted-foreground">
                                {lengkap ? "—" : "Belum lengkap"}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button asChild variant="outline" size="sm">
                                <Link href="/perbandingan">Matriks</Link>
                              </Button>
                              <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah data ${item.nama}`}>
                                <Link href={`/tim-penilai?edit=${item.id}`}>
                                  <Pencil className="size-4" />
                                </Link>
                              </Button>
                              <DeleteButton
                                id={item.id}
                                action={hapusPenilai}
                                judul={`Hapus ${item.nama}?`}
                                deskripsi="Matriks perbandingan dan seluruh nilai yang diisi penilai ini akan ikut terhapus."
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
