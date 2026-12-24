"use client"

import { useEffect, useState } from "react"
import type { ReactNode } from "react"
import { LayoutGrid, LayoutDashboard, Settings, X, Clock, FlaskConical, Home } from "lucide-react"
import { ThemeToggle } from "./theme-provider"
import { BrandHeader } from "./brand-header"

/**
 * Jam digital real-time. Sengaja hanya dirender di client (null saat SSR)
 * supaya tidak pernah terjadi hydration mismatch.
 */
/**
 * `size="lg"` -> chip besar untuk halaman depan (jam utama).
 * Default kecil untuk header dashboard.
 */
export function LiveClock({ className = "", size = "sm" }: { className?: string; size?: "sm" | "lg" }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  if (!now) return <span className={"surface inline-block h-5 w-24 rounded-lg " + className} aria-hidden="true" />

  const date = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })
  // Label zona waktu mengikuti timezone browser pengunjung (bukan hardcode WIB),
  // jadi tetap akurat untuk panitia/peserta di mana pun.
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "WIB"
  const tzShort = tz.includes("Makassar") || tz.includes("Balikpapan") ? "WITA" : tz.includes("Jayapura") ? "WIT" : tz.includes("Jakarta") ? "WIB" : tz.split("/").pop() || tz

  if (size === "lg") {
    // Versi besar & elegan — jam utama halaman depan. Detik ditampilkan lebih redup.
    const hm = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false })
    const ss = String(now.getSeconds()).padStart(2, "0")
    return (
      <div className={"surface ring-soft animate-rise mx-auto inline-flex flex-col items-center gap-1 rounded-3xl border border-[var(--line)] px-6 py-3 text-center " + className}>
        <span className="flex items-baseline gap-1 font-semibold tabular-nums leading-none tracking-tight text-foreground">
          <Clock className="mr-1.5 self-center h-5 w-5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
          <span className="text-3xl sm:text-4xl">{hm}</span>
          <span className="text-lg text-muted-foreground">:{ss}</span>
          <span className="ml-1.5 self-center text-xs font-bold uppercase tracking-widest text-[var(--gold)]">{tzShort}</span>
        </span>
        <span className="text-xs text-muted-foreground">{date}</span>
        <span aria-hidden className="pointer-events-none absolute inset-x-8 -bottom-3 h-3 rounded-full bg-[var(--gold)]/20 blur-md" />
      </div>
    )
  }

  const time = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
  return (
    <span className={"surface ring-soft inline-flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-1.5 " + className}>
      <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
      <span className="whitespace-nowrap text-xs font-semibold tabular-nums tracking-tight text-foreground">{time}</span>
      <span className="hidden whitespace-nowrap text-[11px] text-muted-foreground sm:inline">{tzShort} · {date}</span>
    </span>
  )
}

export type DashSection = "beranda" | "presensi" | "peserta" | "pengaturan" | "riwayat" | "kelas" | "ujicoba"

const NAV: { key: DashSection; label: string; icon: typeof LayoutGrid; desc: string }[] = [
  { key: "beranda", label: "Beranda", icon: LayoutGrid, desc: "Ringkasan & pilihan kegiatan" },
  { key: "presensi", label: "Presensi", icon: LayoutDashboard, desc: "QR / scan kehadiran" },
  { key: "peserta", label: "Daftar Peserta", icon: LayoutDashboard, desc: "Akun & data peserta" },
  { key: "ujicoba", label: "Ujicoba Akun Peserta", icon: FlaskConical, desc: "Simulasi tampilan akun peserta" },
  { key: "pengaturan", label: "Pengaturan", icon: Settings, desc: "Tema, nama, lainnya" },
]

/**
 * Kerangka dashboard dengan sidebar kiri (di layar besar) yang dapat
 * dibuka/tutup lewat tombol menu (di mobile). Animasi slide + fade halus.
 */
export function DashboardShell({
  sections,
  active,
  onNavigate,
  headerLeft,
  onExit,
  children,
}: {
  /** daftar section yang tersedia untuk peran ini */
  sections: DashSection[]
  active: DashSection
  onNavigate: (s: DashSection) => void
  headerLeft?: ReactNode
  /** tombol "Utama" di baris atas — kembali ke halaman utama */
  onExit?: () => void
  children: ReactNode
}) {
  // Dashboard TERTUTUP default di semua ukuran layar — dibuka lewat tombol menu.
  const [open, setOpen] = useState(false)
  const items = NAV.filter((n) => sections.includes(n.key))

  return (
    <div className="relative mx-auto flex w-full max-w-6xl gap-6">
      {/* Backdrop (semua ukuran) — klik untuk menutup */}
      {open && (
        <button
          aria-label="Tutup menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
        />
      )}

      {/* Sidebar drawer: tertutup default, meluncur dari kiri saat dibuka */}
      <aside
        className={
          "z-40 fixed inset-y-0 left-0 flex w-64 shrink-0 flex-col p-4 transition-transform duration-300 ease-out " +
          (open ? "translate-x-0" : "-translate-x-full pointer-events-none")
        }
      >
        <div className="surface-strong ring-soft flex h-full max-h-full flex-col overflow-y-auto rounded-3xl border border-[var(--line)] p-3 shadow-2xl">
          {/* Brand kecil di atas sidebar (menggantikan header besar yang sebelumnya bertumpuk/tabrakan) */}
          <div className="mb-4 px-1 pt-1">
            <BrandHeader compact />
          </div>
          <div className="mb-3 flex items-center justify-between border-t border-[var(--line)] px-2 pt-3">
            <span className="font-serif text-sm font-semibold tracking-wide text-foreground/80">Menu</span>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-foreground/60 transition hover:bg-[color-mix(in_oklch,var(--foreground)_10%,transparent)] lg:hidden"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="grid gap-1.5">
            {items.map((n) => {
              const isActive = active === n.key
              return (
                <button
                  key={n.key}
                  onClick={() => {
                    onNavigate(n.key)
                    setOpen(false)
                  }}
                  className={
                    "group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all duration-300 " +
                    (isActive
                      ? "bg-[linear-gradient(100deg,var(--gold)_0%,var(--purple)_60%,var(--blue)_100%)] text-white shadow-lg shadow-[color-mix(in_oklch,var(--purple)_35%,transparent)]"
                      : "text-foreground/75 hover:translate-x-1 hover:bg-[color-mix(in_oklch,var(--gold)_10%,transparent)] hover:text-foreground")
                  }
                >
                  <n.icon className={"h-4.5 w-4.5 shrink-0 transition-transform duration-300 " + (isActive ? "" : "group-hover:scale-110")} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{n.label}</span>
                    <span className={"block truncate text-[11px] " + (isActive ? "text-white/80" : "text-muted-foreground")}>
                      {n.desc}
                    </span>
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--line)] px-2 pb-1 pt-3">
            <span className="text-[11px] text-muted-foreground">Tema</span>
            <ThemeToggle className="h-9 w-9" />
          </div>
        </div>
      </aside>

      {/* Main column — drawer tertutup, jadi konten selalu rata tengah & proporsional
          di portrait maupun landscape. Baris atas HANYA: tombol Dashboard (menu),
          Utama, dan jam — tanpa nama/judul agar tidak kepotong di HP. */}
      <div className="mx-auto min-w-0 max-w-3xl flex-1">
        <div className="mb-4 flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setOpen(true)}
            aria-label="Buka dashboard"
            className="surface ring-soft group inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-sm font-semibold text-foreground transition hover:border-[var(--gold)]/50 hover:bg-[color-mix(in_oklch,var(--gold)_10%,var(--card))] active:scale-95"
          >
            <LayoutDashboard className="h-4.5 w-4.5 text-[var(--gold)] transition-transform duration-300 group-hover:-rotate-6" />
            Dashboard
          </button>
          {onExit && (
            <button
              onClick={onExit}
              title="Kembali ke halaman utama"
              className="surface ring-soft inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-sm font-semibold text-foreground transition hover:border-[var(--gold)]/50 hover:bg-[color-mix(in_oklch,var(--gold)_10%,var(--card))] active:scale-95"
            >
              <Home className="h-4.5 w-4.5 text-[var(--gold)]" /> Utama
            </button>
          )}
          <LiveClock className="ml-auto hidden shrink-0 lg:inline-flex" />
          <ThemeToggle className="lg:hidden ml-auto" />
        </div>
        {headerLeft ? (
          <div className="min-w-0 mb-4">{headerLeft}</div>
        ) : null}
        {children}
      </div>
    </div>
  )
}
