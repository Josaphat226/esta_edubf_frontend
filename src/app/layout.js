import { Inter } from 'next/font/google'
import Providers from './providers'
import './globals.css'

// Inter ne sert que de police de secours : sur iPhone, iPad et Mac, c'est
// la police système d'Apple qui s'affiche (voir globals.css).
const inter = Inter({ subsets: ['latin'], variable: '--font-sans-loaded' })

export const metadata = {
  title: 'EduBF · ESTA',
  description: 'Anciens sujets et cours réservés aux étudiants ESTA.',
  // Plateforme privée : on demande aux moteurs de recherche de l'ignorer.
  robots: { index: false, follow: false },
}

export const viewport = {
  themeColor: '#F5F5F7',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={inter.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}