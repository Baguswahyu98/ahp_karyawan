import { CircleCheck } from "lucide-react"

export function FlashMessage({ pesan }: { pesan?: string }) {
  if (!pesan) return null
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-foreground"
    >
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" />
      <p className="leading-relaxed">{pesan}</p>
    </div>
  )
}
