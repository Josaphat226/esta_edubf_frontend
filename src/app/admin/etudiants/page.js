'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import AdminShell, { EnteteAdmin, useAdmin } from '@/components/admin/AdminShell'
import ComptesAdmin from '@/components/admin/ComptesAdmin'

function Contenu() {
  const { actualiserStats } = useAdmin()
  const q = useSearchParams().get('q') || ''
  return (
    <>
      <EnteteAdmin titre="Étudiants" sousTitre="Tous les comptes : fiche détaillée, suspension, suppression." />
      {/* key : si on relance une recherche depuis la barre du haut, la liste se met à jour */}
      <ComptesAdmin key={q} surChangement={actualiserStats} rechercheInitiale={q} />
    </>
  )
}

export default function PageEtudiantsAdmin() {
  return (
    <AdminShell>
      <Suspense fallback={<p className="app-chargement">Chargement…</p>}>
        <Contenu />
      </Suspense>
    </AdminShell>
  )
}