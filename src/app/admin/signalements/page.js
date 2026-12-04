'use client'

import AdminShell, { EnteteAdmin, useAdmin } from '@/components/admin/AdminShell'
import SignalementsAdmin from '@/components/admin/SignalementsAdmin'

function Contenu() {
  const { actualiserStats } = useAdmin()
  return (
    <>
      <EnteteAdmin titre="Signalements" sousTitre="Les documents que des étudiants ont signalés." />
      <SignalementsAdmin surChangement={actualiserStats} />
    </>
  )
}

export default function PageSignalementsAdmin() {
  return <AdminShell><Contenu /></AdminShell>
}