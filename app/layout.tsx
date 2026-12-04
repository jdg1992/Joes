import { Fraunces, Outfit } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const display = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const sans = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Brooklyn Joes Cleaning',
    template: '%s · Brooklyn Joes',
  },
  description: 'Daily cleaning checklists, photo proof, and manager sign-off for Brooklyn Joes.',
  applicationName: 'Brooklyn Joes Cleaning',
  appleWebApp: {
    capable: true,
    title: 'Joes Cleaning',
    statusBarStyle: 'black-translucent',
  },
}

export const viewport: Viewport = {
  themeColor: '#2A1C14',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const dynamic = 'force-dynamic'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-card focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
