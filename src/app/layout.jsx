import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans-loaded' })
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['700', '800'], variable: '--font-display-loaded' })

export const metadata = {
  title: 'EduBF · ESTA',
  description: 'Anciens sujets et cours réservés aux étudiants de ESTA.',
  // Plateforme privée : on demande aux moteurs de recherche de l'ignorer.
  robots: { index: false, follow: false },
}

export const viewport = { themeColor: '#F59E0B' }

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}