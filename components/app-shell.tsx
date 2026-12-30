"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  Calculator,
  ClipboardPen,
  LayoutDashboard,
  ListChecks,
  Menu,
  Network,
  Scale,
  Trophy,
  UserCog,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> }

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Ikhtisar",
    items: [{ href: "/", label: "Ringkasan", icon: LayoutDashboard }],
  },
  {
    label: "Data Master",
    items: [
      { href: "/kriteria", label: "Kriteria", icon: ListChecks },
      { href: "/karyawan", label: "Karyawan", icon: Users },
      { href: "/tim-penilai", label: "Tim Penilai", icon: UserCog },
    ],
  },
  {
    label: "Proses AHP",
    items: [
      { href: "/perbandingan", label: "Perbandingan", icon: Scale },
      { href: "/penilaian", label: "Penilaian", icon: ClipboardPen },
      { href: "/perhitungan", label: "Perhitungan", icon: Calculator },
    ],
  },
  {
    label: "Hasil & Panduan",
    items: [
      { href: "/laporan", label: "Laporan", icon: Trophy },
      { href: "/informasi", label: "Informasi", icon: BookOpen },
    ],
  },
]

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-highlight text-highlight-foreground">
        <Network className="size-5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-extrabold tracking-tight text-sidebar-foreground">AHP Karyawan</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/55">
            Penilaian Kinerja
          </span>
        </span>
      )}
    </div>
  )
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <p className="px-3 pb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/45">
            {group.label}
          </p>
          {group.items.map((item) => {
            const active = isActive(pathname, item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  const activeLabel =
    NAV_GROUPS.flatMap((group) => group.items).find((item) => isActive(pathname, item.href))?.label ?? "Ringkasan"

  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex print:hidden">
        <div className="px-5 pt-6 pb-2">
          <BrandMark />
        </div>
        <SidebarNav />
        <div className="m-3 rounded-xl bg-sidebar-accent/60 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/50">Metode</p>
          <p className="mt-1 text-sm font-semibold text-sidebar-foreground">Analytic Hierarchy Process</p>
          <p className="mt-1 text-xs leading-relaxed text-sidebar-foreground/65">
            8 kriteria penilaian dengan skala Saaty 1–9 dan uji konsistensi.
          </p>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur lg:hidden print:hidden">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-sidebar text-sidebar-primary">
              <Network className="size-4" />
            </span>
            <span className="text-sm font-bold tracking-tight">AHP Karyawan</span>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Buka menu navigasi">
                <Menu className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[284px] border-sidebar-border bg-sidebar p-0 text-sidebar-foreground [&_[data-slot=sheet-close]]:text-sidebar-foreground [&_[data-slot=sheet-close]]:hover:bg-sidebar-accent"
            >
              <SheetTitle className="sr-only">Menu navigasi</SheetTitle>
              <div className="px-5 pt-6">
                <BrandMark />
              </div>
              <SidebarNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10 print:max-w-none print:px-0 print:py-0">
          {children}
        </main>
      </div>
    </div>
  )
}
