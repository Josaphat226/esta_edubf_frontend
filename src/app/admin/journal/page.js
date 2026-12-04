'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import AdminShell, { EnteteAdmin, Carte } from '@/components/admin/AdminShell'
import Pagination from '@/components/Pagination'
import { useListe, useRetard } from '@/components/admin/useListe'
import { ACTIONS_JOURNAL, infoAction, phrase, ilYa } from '@/lib/adminFormats'
import { formaterDateHeure } from '@/lib/formats'

const TONS = { vert: 'etiquette-vert', rouge: 'etiquette-rouge', ambre: 'etiquette-ambre', neutre: '' }

function Journal() {
  const [type, setType] = useState('')
  const [action, setAction] = useState('')
  const [recherche, setRecherche] = useState('')
  const [page, setPage] = useState(1)

  const q = useRetard(recherche)
  const { data, chargement, erreur } = useListe('/admin/journal', { type, action, q, page })

  return (
    <>
      <EnteteAdmin
        titre="Journal d'activité"
        sousTitre="Ce qui se passe sur la plateforme, de la plus récente à la plus ancienne. Aucune adresse IP n'est enregistrée."
      />

      <div className="recherche">
        <Search size={20} strokeWidth={1.75} />
        <input
          type="search" placeholder="Chercher un nom ou un document"
          value={recherche}
          onChange={(e) => { setRecherche(e.target.value); setPage(1) }}
          aria-label="Chercher dans le journal"
        />
      </div>

      <div className="barre-filtres">
        <div className="select-pilule">
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(1) }} aria-label="Qui">
            <option value="">Étudiants et admins</option>
            <option value="etudiant">Étudiants</option>
            <option value="admin">Administrateurs</option>
          </select>
        </div>
        <div className="select-pilule">
          <select value={action} onChange={(e) => { setAction(e.target.value); setPage(1) }} aria-label="Type d'action">
            <option value="">Toutes les actions</option>
            {ACTIONS_JOURNAL.map((a) => <option key={a.code} value={a.code}>{a.texte}</option>)}
          </select>
        </div>
      </div>

      {erreur && <p className="app-chargement">{erreur}</p>}
      {data && <p className="resultats-compte">{data.total} événement{data.total > 1 ? 's' : ''}</p>}

      {data && data.evenements.length === 0 && (
        <div className="vide">
          <h2>Rien à afficher</h2>
          <p>Le journal se remplit à partir de la mise en place : inscriptions, connexions, dépôts, actions de l&apos;administration.</p>
        </div>
      )}

      {data && data.evenements.length > 0 && (
        <Carte className={chargement ? 'liste-attente' : ''}>
          <ul className="ad-liste">
            {data.evenements.map((e) => {
              const p = phrase(e)
              const info = infoAction(e.action)
              return (
                <li key={e.id} className="ad-ligne ad-ligne-journal">
                  <span className={`ad-point ad-point-${e.acteur_type}`} title={e.acteur_type === 'admin' ? 'Administrateur' : 'Étudiant'} />
                  <span className="ad-ligne-corps">
                    <span><b>{p.qui}</b> {p.texte}{p.cible}</span>
                    {e.details && <small>{e.details}</small>}
                  </span>
                  <span className={`etiquette ${TONS[info.ton]}`}>{e.action.replace(/_/g, ' ')}</span>
                  <small className="ad-ligne-date" title={formaterDateHeure(e.date_evenement)}>
                    {formaterDateHeure(e.date_evenement)}<br />{ilYa(e.date_evenement)}
                  </small>
                </li>
              )
            })}
          </ul>
        </Carte>
      )}

      {data && <Pagination page={page} total={data.total} parPage={data.par_page} onChange={setPage} />}
    </>
  )
}

export default function PageJournal() {
  return <AdminShell><Journal /></AdminShell>
}