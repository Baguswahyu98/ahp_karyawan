import type { Metadata, Viewport } from "next"
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { AppShell } from "@/components/app-shell"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "AHP Karyawan — Pemilihan Karyawan Terbaik",
    template: "%s · AHP Karyawan",
  },
  description:
    "Sistem pendukung keputusan pemilihan karyawan terbaik dengan metode Analytic Hierarchy Process (AHP) dan 8 kriteria penilaian.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#183a2f",
  colorScheme: "light",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable} bg-background`}>
      <body className="bg-background font-sans text-foreground">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
