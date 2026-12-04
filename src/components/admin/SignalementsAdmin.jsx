'use client'

import { useState, useCallback } from 'react'
import { BookOpen, Check, EyeOff, Trash2, Inbox } from 'lucide-react'
import { api } from '@/lib/api'
import Alerte from '@/components/Alerte'
import Confirmation from '@/components/Confirmation'
import Feuille from '@/components/Feuille'
import Lecteur from '@/components/Lecteur'
import Pagination from '@/components/Pagination'
import Segments from '@/components/Segments'
import { useListe } from '@/components/admin/useListe'
import { formaterDateHeure, nomMotif } from '@/lib/formats'

export default function SignalementsAdmin({ surChangement }) {
  const [traites, setTraites] = useState('0')
  const [page, setPage] = useState(1)
  const [lecture, setLecture] = useState(null)
  const [suppression, setSuppression] = useState(null)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const { data, chargement, erreur, recharger } = useListe('/admin/signalements', { traite: traites, page })

  const idLecture = lecture?.document_id
  const chargerUrl = useCallback(
    () => api.get(`/admin/documents/${idLecture}/apercu`).then((r) => r.data),
    [idLecture]
  )

  async function traiter(signalement, action) {
    setOccupe(true)
    setErreurAction('')
    try {
      const r = await api.post(`/admin/signalements/${signalement.id}/traiter`, { action })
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
      <div className="barre-filtres">
        <Segments
          label="Signalements"
          valeur={traites}
          onChange={(v) => { setTraites(v); setPage(1) }}
          options={[{ valeur: '0', label: 'À traiter' }, { valeur: '1', label: 'Traités' }]}
        />
      </div>

      {message && <Alerte type="succes">{message}</Alerte>}
      {(erreur || erreurAction) && <Alerte type="erreur">{erreur || erreurAction}</Alerte>}

      {data && data.signalements.length === 0 && (
        <div className="vide">
          <span className="vide-icone"><Inbox size={28} strokeWidth={1.5} /></span>
          <h2>{traites === '0' ? 'Rien à traiter' : 'Aucun signalement traité'}</h2>
          <p>{traites === '0' ? 'Tous les signalements ont été examinés.' : "Les signalements classés apparaîtront ici."}</p>
        </div>
      )}

      {data && data.signalements.length > 0 && (
        <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
          {data.signalements.map((s) => (
            <li key={s.id} className="rang">
              <span className={`fichier-icone${s.type_fichier === 'pdf' ? ' fichier-icone-pdf' : ''}`}>
                {s.type_fichier === 'pdf' ? 'PDF' : 'IMG'}
              </span>
              <div className="rang-corps">
                <div className="rang-titre">
                  <span>{s.titre}</span>
                  <span className="etiquette etiquette-ambre">{nomMotif(s.motif)}</span>
                  {s.document_statut === 'masque' && <span className="etiquette etiquette-rouge">Masqué</span>}
                </div>
                <p className="rang-sous">{s.matiere} · {s.filiere} {s.annee}</p>
                {s.details && <p className="rang-details">« {s.details} »</p>}
                <p className="rang-sous" style={{ marginTop: '0.4rem' }}>
                  Signalé par {s.auteur_signalement_nom ? `${s.auteur_signalement_prenom} ${s.auteur_signalement_nom}` : 'un compte supprimé'}
                  {' · '}{formaterDateHeure(s.date_signalement)}
                </p>
              </div>
              <div className="rang-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLecture(s)}>
                  <BookOpen size={16} strokeWidth={1.75} /> Lire
                </button>
                {!s.traite && (
                  <>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => traiter(s, 'ignorer')} disabled={occupe}>
                      <Check size={16} strokeWidth={2} /> Ignorer
                    </button>
                    {s.document_statut === 'publie' && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => traiter(s, 'masquer')} disabled={occupe}>
                        <EyeOff size={16} strokeWidth={1.75} /> Masquer
                      </button>
                    )}
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression(s)}>
                      <Trash2 size={16} strokeWidth={1.75} /> Supprimer
                    </button>
                  </>
                )}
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
        titre="Supprimer le document ?"
        texte={suppression ? `« ${suppression.titre} » et son fichier seront effacés définitivement, avec tous ses signalements.` : ''}
        libelle="Supprimer"
        danger
        occupe={occupe}
        onConfirmer={() => traiter(suppression, 'supprimer')}
        onAnnuler={() => setSuppression(null)}
      />
    </>
  )
}