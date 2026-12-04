'use client'

import AdminShell, { EnteteAdmin, useAdmin } from '@/components/admin/AdminShell'
import DocumentsAdmin from '@/components/admin/DocumentsAdmin'

function Contenu() {
  const { actualiserStats } = useAdmin()
  return (
    <>
      <EnteteAdmin titre="Documents" sousTitre="Lire, masquer, republier ou supprimer les documents déposés." />
      <DocumentsAdmin surChangement={actualiserStats} />
    </>
  )
}

export default function PageDocumentsAdmin() {
  return <AdminShell><Contenu /></AdminShell>
}