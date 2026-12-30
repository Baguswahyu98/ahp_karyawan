import { formatPersen } from "@/lib/format"

export type BobotListItem = { id?: number; kode: string; nama: string; bobot: number }

export function KriteriaBobotList({ items }: { items: BobotListItem[] }) {
  const maksimum = Math.max(...items.map((item) => item.bobot), 0.0001)

  return (
    <ol className="flex flex-col gap-3.5">
      {items.map((item, index) => (
        <li key={item.kode} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2.5">
              <span className="font-mono text-[11px] font-medium text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
              <span className="inline-flex shrink-0 rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-secondary-foreground">
                {item.kode}
              </span>
              <span className="truncate text-sm font-semibold text-foreground">{item.nama}</span>
            </div>
            <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-foreground">
              {formatPersen(item.bobot)}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div
              className={index === 0 ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-primary/60"}
              style={{ width: `${Math.max((item.bobot / maksimum) * 100, 1.5)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  )
}
