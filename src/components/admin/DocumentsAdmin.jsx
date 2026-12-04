'use client'

import { useState, useCallback } from 'react'
import { Search, BookOpen, EyeOff, Eye, Trash2 } from 'lucide-react'
import { api } from '@/lib/api'
import Alerte from '@/components/Alerte'
import Confirmation from '@/components/Confirmation'
import Feuille from '@/components/Feuille'
import Lecteur from '@/components/Lecteur'
import Pagination from '@/components/Pagination'
import { useListe, useRetard } from '@/components/admin/useListe'
import { formaterDate, nomType } from '@/lib/formats'

export default function DocumentsAdmin({ surChangement, filtreInitial = '' }) {
  const [recherche, setRecherche] = useState('')
  const [statut, setStatut] = useState('')
  const [signales, setSignales] = useState(filtreInitial)
  const [page, setPage] = useState(1)
  const [lecture, setLecture] = useState(null) // document ouvert dans le lecteur
  const [suppression, setSuppression] = useState(null)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const q = useRetard(recherche)
  const { data, chargement, erreur, recharger } = useListe('/admin/documents', { q, statut, signales, page })

  const idLecture = lecture?.id
  const chargerUrl = useCallback(
    () => api.get(`/admin/documents/${idLecture}/apercu`).then((r) => r.data),
    [idLecture]
  )

  async function changerStatut(doc, nouveau) {
    setErreurAction('')
    try {
      const r = await api.patch(`/admin/documents/${doc.id}/statut`, { statut: nouveau })
      setMessage(r.data.message)
      recharger()
      surChangement()
    } catch (err) {
      setErreurAction(err.message)
    }
  }

  async function supprimer() {
    setOccupe(true)
    setErreurAction('')
    try {
      const r = await api.delete(`/admin/documents/${suppression.id}`)
      setMessage(r.data.message)
      setSuppression(null)
      recharger()
      surChangement()
    } catch (err) {
      setSuppression(null)
      setErreurAction(err.message)
    } finally {
      setOccupe(false)
    }
  }

  return (
    <>
      <div className="recherche">
        <Search size={20} strokeWidth={1.75} />
        <input
          type="search" placeholder="Titre ou matière"
          value={recherche}
          onChange={(e) => { setRecherche(e.target.value); setPage(1) }}
          aria-label="Rechercher un document"
        />
      </div>

      <div className="barre-filtres">
        <div className="select-pilule">
          <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1) }} aria-label="Statut">
            <option value="">Tous les documents</option>
            <option value="publie">Publiés</option>
            <option value="masque">Masqués</option>
          </select>
        </div>
        <div className="select-pilule">
          <select value={signales} onChange={(e) => { setSignales(e.target.value); setPage(1) }} aria-label="Signalements">
            <option value="">Signalés ou non</option>
            <option value="1">Avec signalement à traiter</option>
          </select>
        </div>
      </div>

      {message && <Alerte type="succes">{message}</Alerte>}
      {(erreur || erreurAction) && <Alerte type="erreur">{erreur || erreurAction}</Alerte>}

      {data && <p className="resultats-compte">{data.total} document{data.total > 1 ? 's' : ''}</p>}

      {data && data.documents.length === 0 && (
        <div className="vide"><h2>Aucun document</h2><p>Aucun document ne correspond à cette recherche.</p></div>
      )}

      {data && data.documents.length > 0 && (
        <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
          {data.documents.map((d) => (
            <li key={d.id} className="rang">
              <span className={`fichier-icone${d.type_fichier === 'pdf' ? ' fichier-icone-pdf' : ''}`}>
                {d.type_fichier === 'pdf' ? 'PDF' : 'IMG'}
              </span>
              <div className="rang-corps">
                <div className="rang-titre">
                  <span>{d.titre}</span>
                  {d.statut === 'masque' && <span className="etiquette etiquette-rouge">Masqué</span>}
                  {d.signalements_en_attente > 0 && (
                    <span className="etiquette etiquette-ambre">
                      {d.signalements_en_attente} signalement{d.signalements_en_attente > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <p className="rang-sous">
                  {d.matiere} · {d.filiere} {d.annee} · {nomType(d.type_document)}
                </p>
                <p className="rang-sous">
                  {d.auteur_nom ? `Par ${d.auteur_prenom} ${d.auteur_nom} (${d.auteur_matricule})` : 'Auteur supprimé'}
                  {' · '}{formaterDate(d.date_depot)} · {d.nb_telechargements} téléchargement{d.nb_telechargements > 1 ? 's' : ''}
                </p>
              </div>
              <div className="rang-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLecture(d)}>
                  <BookOpen size={16} strokeWidth={1.75} /> Lire
                </button>
                {d.statut === 'publie' ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => changerStatut(d, 'masque')}>
                    <EyeOff size={16} strokeWidth={1.75} /> Masquer
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => changerStatut(d, 'publie')}>
                    <Eye size={16} strokeWidth={1.75} /> Republier
                  </button>
                )}
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression(d)}>
                  <Trash2 size={16} strokeWidth={1.75} /> Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && <Pagination page={page} total={data.total} parPage={data.par_page} onChange={setPage} />}

      <Feuille ouverte={!!lecture} onFermer={() => setLecture(null)} titre={lecture?.titre || ''} large>
        {lecture && (
          <Lecteur ouvert surOuvrir={() => {}} surFermer={() => setLecture(null)} chargerUrl={chargerUrl} titre={lecture.titre} />
        )}
      </Feuille>

      <Confirmation
        ouverte={!!suppression}
        titre="Supprimer ce document ?"
        texte={suppression ? `« ${suppression.titre} » et son fichier seront effacés définitivement.` : ''}
        libelle="Supprimer"
        danger
        occupe={occupe}
        onConfirmer={supprimer}
        onAnnuler={() => setSuppression(null)}
      />
    </>
  )
}