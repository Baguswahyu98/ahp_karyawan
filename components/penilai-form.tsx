"use client"

import { useActionState } from "react"
import Link from "next/link"
import { CircleAlert, Loader2, Plus, Save } from "lucide-react"
import { simpanPenilai, type ActionResult } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type PenilaiFormValues = {
  id: number
  nama: string
  jabatan: string
  pendidikan: string
  tanggal_penilaian: string
}

const PENDIDIKAN = ["SMA/SMK", "D3", "S1", "S2", "S3"]

export function PenilaiForm({ initial, keyForm }: { initial?: PenilaiFormValues; keyForm: string }) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(simpanPenilai, null)
  const mode = initial ? "Ubah" : "Tambah"
  const errorText = state && !state.ok ? state.message : null

  return (
    <form key={keyForm} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={initial?.id ?? 0} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nama-penilai">Nama lengkap</Label>
        <Input
          id="nama-penilai"
          name="nama"
          defaultValue={initial?.nama ?? ""}
          required
          minLength={2}
          maxLength={100}
          placeholder="Contoh: Budi Santoso"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="jabatan-penilai">Jabatan</Label>
        <Input
          id="jabatan-penilai"
          name="jabatan"
          defaultValue={initial?.jabatan ?? ""}
          maxLength={100}
          placeholder="Contoh: Manajer HRD"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pendidikan">Pendidikan terakhir</Label>
          <select
            id="pendidikan"
            name="pendidikan"
            defaultValue={initial?.pendidikan ?? ""}
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <option value="">Tidak disebutkan</option>
            {PENDIDIKAN.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tanggal_penilaian">Tanggal penilaian</Label>
          <Input
            id="tanggal_penilaian"
            name="tanggal_penilaian"
            type="date"
            defaultValue={initial?.tanggal_penilaian ?? ""}
          />
        </div>
      </div>

      {errorText ? (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs leading-relaxed text-destructive">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
          {errorText}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : initial ? <Save className="size-4" /> : <Plus className="size-4" />}
          {pending ? "Menyimpan..." : `${mode} penilai`}
        </Button>
        {initial ? (
          <Button asChild variant="ghost">
            <Link href="/tim-penilai">Batal</Link>
          </Button>
        ) : null}
      </div>
    </form>
  )
}
