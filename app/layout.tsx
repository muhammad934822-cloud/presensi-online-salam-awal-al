import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import { Plus_Jakarta_Sans, Fraunces } from 'next/font/google'
import { AppProviders } from '@/components/theme-provider'
import MaintenanceLock from '@/components/maintenance-lock'
import { getMaintenanceFeed } from '@/lib/queries'
import './globals.css'

// ===== MODE MAINTENANCE (server ditutup setelah hari-H) =====
// Website SUDAH DIBUKA KEMBALI untuk akses normal.
// Untuk menutup lagi: set MAINTENANCE = true (atau env MAINTENANCE_MODE=1),
// atau set env VERCEL_BYPASS_SECRET lalu akses dengan header bypass Vercel.
const MAINTENANCE = process.env.MAINTENANCE_MODE === '1'

export const revalidate = 300

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Presensi Gema Ramadhan Teladan',
  description: 'Presensi Gema Ramadhan Teladan',
  generator: 'v0.app',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#1a1330',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Bypass maintenance untuk admin via header Vercel Protection Bypass (opsional)
  let bypass = false
  if (MAINTENANCE && process.env.VERCEL_BYPASS_SECRET) {
    try {
      const h = await headers()
      bypass =
        h.get('x-vercel-protection-bypass') === process.env.VERCEL_BYPASS_SECRET
    } catch {
      bypass = false
    }
  }

  // Data presensi ASLI untuk latar halaman maintenance (read-only, ISR 5 menit).
  const feed = MAINTENANCE && !bypass ? await getMaintenanceFeed() : null

  return (
    <html lang="id" className={`dark bg-background ${jakarta.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased">
        {/* Terapkan tema tersimpan (gelap/terang) sebelum React mount, agar tidak flash & tidak crash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('presensi-theme')==='light'){document.documentElement.classList.add('theme-light');document.documentElement.classList.remove('dark')}}catch(e){}`,
          }}
        />
        {MAINTENANCE && !bypass ? (
          <MaintenanceLock feed={feed} />
        ) : (
          <>
            <AppProviders>{children}</AppProviders>
            {process.env.NODE_ENV === 'production' && <Analytics />}
          </>
        )}
      </body>
    </html>
  )
}
