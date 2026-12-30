"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Calculator, CircleAlert, CircleCheck, Loader2 } from "lucide-react"
import { hitungAHP } from "@/app/actions"
import { cn } from "@/lib/utils"

type HasilAksi = { ok: boolean; message: string; peringatan: string[] }

export function RunCalculationButton() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [hasil, setHasil] = useState<HasilAksi | null>(null)

  function jalankan() {
    startTransition(async () => {
      const response = await hitungAHP()
      setHasil(response)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-3 lg:max-w-xs">
      <button
        type="button"
        onClick={jalankan}
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-highlight px-5 text-sm font-bold text-highlight-foreground transition-colors hover:bg-highlight/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-primary disabled:pointer-events-none disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Calculator className="size-4" />}
        {pending ? "Menghitung..." : "Jalankan perhitungan AHP"}
      </button>

      {hasil ? (
        <div
          role="status"
          className={cn(
            "flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs leading-relaxed",
            hasil.ok ? "bg-sidebar-accent text-sidebar-foreground" : "bg-destructive text-destructive-foreground",
          )}
        >
          {hasil.ok ? (
            <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-highlight" />
          ) : (
            <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
          )}
          <div className="space-y-1">
            <p>{hasil.message}</p>
            {hasil.peringatan.length > 0 ? (
              <ul className="list-disc space-y-0.5 pl-4 opacity-80">
                {hasil.peringatan.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
