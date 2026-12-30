"use client"

import { useActionState } from "react"
import Link from "next/link"
import { CircleAlert, Loader2, Plus, Save } from "lucide-react"
import { simpanKaryawan, type ActionResult } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export type KaryawanFormValues = {
  id: number
  nama: string
  nip: string
  jabatan: string
  departemen: string
  tanggal_bergabung: string
}

const DEPARTEMEN = ["SKM", "Powder", "Liquid&Butter"]

export function KaryawanForm({ initial, keyForm }: { initial?: KaryawanFormValues; keyForm: string }) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(simpanKaryawan, null)
  const mode = initial ? "Ubah" : "Tambah"
  const errorText = state && !state.ok ? state.message : null

  return (
    <form key={keyForm} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={initial?.id ?? 0} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nama">Nama lengkap</Label>
        <Input id="nama" name="nama" defaultValue={initial?.nama ?? ""} required minLength={2} maxLength={100} placeholder="Contoh: Eka Putra" />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nip">NIP / nomor karyawan</Label>
        <Input id="nip" name="nip" defaultValue={initial?.nip ?? ""} required maxLength={40} placeholder="Contoh: 003-2019" />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="jabatan">Jabatan</Label>
        <Input id="jabatan" name="jabatan" defaultValue={initial?.jabatan ?? ""} maxLength={100} placeholder="Contoh: Staff Produksi" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="departemen">Departemen</Label>
          <Input
            id="departemen"
            name="departemen"
            list="daftar-departemen"
            defaultValue={initial?.departemen ?? ""}
            maxLength={100}
            placeholder="Contoh: SKM"
          />
          <datalist id="daftar-departemen">
            {DEPARTEMEN.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tanggal_bergabung">Tanggal bergabung</Label>
          <Input id="tanggal_bergabung" name="tanggal_bergabung" type="date" defaultValue={initial?.tanggal_bergabung ?? ""} />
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
          {pending ? "Menyimpan..." : `${mode} karyawan`}
        </Button>
        {initial ? (
          <Button asChild variant="ghost">
            <Link href="/karyawan">Batal</Link>
          </Button>
        ) : null}
      </div>
    </form>
  )
}
