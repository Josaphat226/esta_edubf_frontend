'use client'

import AdminShell, { EnteteAdmin, Carte, useAdmin } from '@/components/admin/AdminShell'
import ForumAdmin from '@/components/admin/ForumAdmin'
import { nombre } from '@/lib/adminFormats'

function Contenu() {
  const { statsForum, actualiserStats } = useAdmin()
  return (
    <>
      <EnteteAdmin titre="Forum" sousTitre="Modérer les discussions et traiter les signalements des étudiants." />

      {statsForum && (
        <Carte>
          <ul className="ad-details">
            <li><span>Discussions publiées</span><b>{nombre(statsForum.sujets)}</b></li>
            <li><span>Réponses publiées</span><b>{nombre(statsForum.messages)}</b></li>
            <li><span>Nouveautés sur 7 jours</span><b>{nombre(statsForum.sujets_7j)} discussions · {nombre(statsForum.messages_7j)} réponses</b></li>
            <li><span>Étudiants actifs sur 30 jours</span><b>{nombre(statsForum.participants_30j)}</b></li>
            <li><span>Contenus masqués</span><b>{nombre(statsForum.sujets_masques + statsForum.messages_masques)}</b></li>
          </ul>
        </Carte>
      )}

      <ForumAdmin surChangement={actualiserStats} />
    </>
  )
}

export default function PageForumAdmin() {
  return <AdminShell><Contenu /></AdminShell>
}