'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Navbar from '@/components/Navbar'
import PiedDePage from '@/components/PiedDePage'

// Cadre des pages réservées aux étudiants connectés.
// Chaque page gère elle-même sa largeur (classe "conteneur"), pour que
// les bandeaux sombres puissent occuper toute la largeur de l'écran.
export default function PageApp({ children }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.replace('/connexion')
  }, [loading, user, router])

  if (loading || !user) {
    return (
      <div className="app-page">
        <p className="app-chargement">Chargement…</p>
      </div>
    )
  }

  return (
    <div className="app-page">
      <Navbar />
      <main className="app-contenu">{children}</main>
      <PiedDePage avecOnglets />
    </div>
  )
}