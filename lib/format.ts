export function formatAngka(value: number, digits = 2): string {
  return value.toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

export function formatPersen(value: number, digits = 1): string {
  return `${formatAngka(value * 100, digits)}%`
}

export function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return "—"
  try {
    const date = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T00:00:00Z`) : new Date(iso)
    if (Number.isNaN(date.getTime())) return iso
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeZone: /^\d{4}-\d{2}-\d{2}$/.test(iso) ? "UTC" : "Asia/Jakarta",
    }).format(date)
  } catch {
    return iso
  }
}

export function formatWaktu(iso: string | null | undefined): string {
  if (!iso) return "—"
  try {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso
    return `${new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(date)} WIB`
  } catch {
    return iso
  }
}

export function inisial(nama: string): string {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((kata) => kata[0]?.toUpperCase() ?? "")
    .join("")
}
