'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, Pin, Lock, Eye, EyeOff, Trash2, Check, ExternalLink, MessagesSquare, Inbox } from 'lucide-react'
import { api } from '@/lib/api'
import Alerte from '@/components/Alerte'
import Confirmation from '@/components/Confirmation'
import Pagination from '@/components/Pagination'
import Segments from '@/components/Segments'
import { useListe, useRetard } from '@/components/admin/useListe'
import { formaterDateHeure } from '@/lib/formats'
import { MOTIFS_FORUM, nomCategorie, nomAuteur, classeAuteur, lettresAuteur } from '@/lib/forum'

const nomMotifForum = (code) => MOTIFS_FORUM.find((m) => m.code === code)?.nom || code

// ---------- Liste des discussions ----------
function Discussions({ surChangement }) {
  const [statut, setStatut] = useState('')
  const [signales, setSignales] = useState(false)
  const [recherche, setRecherche] = useState('')
  const [page, setPage] = useState(1)
  const [suppression, setSuppression] = useState(null)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const q = useRetard(recherche)
  const { data, chargement, erreur, recharger } = useListe('/admin/forum/sujets', {
    statut: statut || undefined, signales: signales ? 1 : undefined, q: q || undefined, page,
  })

  async function agir(requete, texte) {
    setOccupe(true); setErreurAction(''); setMessage('')
    try {
      await requete()
      setMessage(texte)
      setSuppression(null)
      recharger(); surChangement()
    } catch (err) {
      setSuppression(null); setErreurAction(err.message)
    } finally {
      setOccupe(false)
    }
  }

  return (
    <>
      <div className="recherche">
        <Search size={20} strokeWidth={1.75} />
        <input
          type="search" placeholder="Chercher dans les discussions"
          value={recherche}
          onChange={(e) => { setRecherche(e.target.value); setPage(1) }}
          aria-label="Chercher une discussion"
        />
      </div>

      <div className="barre-filtres">
        <Segments
          label="État"
          valeur={statut}
          onChange={(v) => { setStatut(v); setPage(1) }}
          options={[{ valeur: '', label: 'Toutes' }, { valeur: 'publie', label: 'Publiées' }, { valeur: 'masque', label: 'Masquées' }]}
        />
        <button
          type="button"
          className={`chip${signales ? ' chip-actif' : ''}`}
          onClick={() => { setSignales((v) => !v); setPage(1) }}
        >
          Avec signalements
        </button>
      </div>

      {message && <Alerte type="succes">{message}</Alerte>}
      {(erreur || erreurAction) && <Alerte type="erreur">{erreur || erreurAction}</Alerte>}

      {data && data.sujets.length === 0 && (
        <div className="vide">
          <span className="vide-icone"><MessagesSquare size={28} strokeWidth={1.5} /></span>
          <h2>Aucune discussion</h2>
          <p>Rien ne correspond à ces filtres.</p>
        </div>
      )}

      {data && data.sujets.length > 0 && (
        <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
          {data.sujets.map((s) => (
            <li key={s.id} className="rang">
              <span className="rang-avatar">{lettresAuteur(s.auteur)}</span>
              <div className="rang-corps">
                <div className="rang-titre">
                  <span>{s.titre}</span>
                  {s.epingle && <span className="etiquette etiquette-ambre"><Pin size={12} strokeWidth={2.2} />Épinglée</span>}
                  {s.verrouille && <span className="etiquette"><Lock size={12} strokeWidth={2.2} />Verrouillée</span>}
                  {s.statut === 'masque' && <span className="etiquette etiquette-rouge">Masquée</span>}
                  {s.signalements_en_attente > 0 && (
                    <span className="etiquette etiquette-rouge">{s.signalements_en_attente} signalement{s.signalements_en_attente > 1 ? 's' : ''}</span>
                  )}
                </div>
                <p className="rang-sous">
                  {nomAuteur(s.auteur)}{s.auteur ? ` · ${classeAuteur(s.auteur)}` : ''} · {nomCategorie(s.categorie)} · {s.nb_reponses} réponse{s.nb_reponses > 1 ? 's' : ''}
                </p>
                <p className="rang-sous">Dernière activité : {formaterDateHeure(s.derniere_activite)}</p>
              </div>
              <div className="rang-actions">
                <Link href={`/admin/forum/${s.id}`} className="btn btn-secondary btn-sm">
                  <ExternalLink size={16} strokeWidth={1.75} /> Ouvrir
                </Link>
                <button
                  type="button" className="btn btn-secondary btn-sm" disabled={occupe}
                  onClick={() => agir(
                    () => api.patch(`/admin/forum/sujets/${s.id}`, { statut: s.statut === 'masque' ? 'publie' : 'masque' }),
                    s.statut === 'masque' ? 'Discussion republiée.' : 'Discussion masquée.'
                  )}
                >
                  {s.statut === 'masque' ? <Eye size={16} strokeWidth={1.75} /> : <EyeOff size={16} strokeWidth={1.75} />}
                  {s.statut === 'masque' ? 'Republier' : 'Masquer'}
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression(s)}>
                  <Trash2 size={16} strokeWidth={1.75} /> Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && <Pagination page={page} total={data.total} parPage={data.par_page} onChange={setPage} />}

      <Confirmation
        ouverte={!!suppression}
        titre="Supprimer la discussion ?"
        texte={suppression ? `« ${suppression.titre} » et toutes ses réponses seront supprimées définitivement.` : ''}
        libelle="Supprimer"
        danger
        occupe={occupe}
        onConfirmer={() => agir(() => api.delete(`/admin/forum/sujets/${suppression.id}`), 'Discussion supprimée.')}
        onAnnuler={() => setSuppression(null)}
      />
    </>
  )
}

// ---------- Signalements du forum ----------
function Signalements({ surChangement }) {
  const [traites, setTraites] = useState('0')
  const [page, setPage] = useState(1)
  const [suppression, setSuppression] = useState(null)
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const { data, chargement, erreur, recharger } = useListe('/admin/forum/signalements', { traite: traites, page })

  async function traiter(s, action) {
    setOccupe(true); setErreurAction('')
    try {
      const r = await api.post(`/admin/forum/signalements/${s.id}/traiter`, { action })
      setMessage(r.data.message)
      setSuppression(null)
      recharger(); surChangement()
    } catch (err) {
      setSuppression(null); setErreurAction(err.message)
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
          <p>{traites === '0' ? 'Tous les signalements du forum ont été examinés.' : 'Les signalements classés apparaîtront ici.'}</p>
        </div>
      )}

      {data && data.signalements.length > 0 && (
        <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
          {data.signalements.map((s) => (
            <li key={s.id} className="rang">
              <span className="rang-avatar">{lettresAuteur(s.auteur_contenu)}</span>
              <div className="rang-corps">
                <div className="rang-titre">
                  <span>{s.discussion_titre || 'Discussion supprimée'}</span>
                  <span className="etiquette">{s.cible === 'discussion' ? 'Discussion' : 'Réponse'}</span>
                  <span className="etiquette etiquette-ambre">{nomMotifForum(s.motif)}</span>
                  {s.statut_cible === 'masque' && <span className="etiquette etiquette-rouge">Masqué</span>}
                </div>
                <p className="rang-sous">Écrit par {nomAuteur(s.auteur_contenu)}{s.auteur_contenu ? ` · ${classeAuteur(s.auteur_contenu)}` : ''}</p>
                {s.extrait && <p className="rang-details">« {s.extrait} »</p>}
                {s.details && <p className="rang-sous" style={{ marginTop: '0.4rem' }}>Précision : {s.details}</p>}
                <p className="rang-sous" style={{ marginTop: '0.4rem' }}>
                  Signalé par {nomAuteur(s.signale_par)} · {formaterDateHeure(s.date_signalement)}
                </p>
              </div>
              <div className="rang-actions">
                {s.discussion_id && (
                  <Link href={`/admin/forum/${s.discussion_id}`} className="btn btn-secondary btn-sm">
                    <ExternalLink size={16} strokeWidth={1.75} /> Voir
                  </Link>
                )}
                {!s.traite && (
                  <>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => traiter(s, 'ignorer')} disabled={occupe}>
                      <Check size={16} strokeWidth={2} /> Ignorer
                    </button>
                    {s.statut_cible === 'publie' && (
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

      <Confirmation
        ouverte={!!suppression}
        titre={suppression?.cible === 'discussion' ? 'Supprimer la discussion ?' : 'Supprimer la réponse ?'}
        texte={suppression?.cible === 'discussion'
          ? 'La discussion et toutes ses réponses seront supprimées définitivement.'
          : 'Cette réponse sera supprimée définitivement.'}
        libelle="Supprimer"
        danger
        occupe={occupe}
        onConfirmer={() => traiter(suppression, 'supprimer')}
        onAnnuler={() => setSuppression(null)}
      />
    </>
  )
}

export default function ForumAdmin({ surChangement }) {
  const [vue, setVue] = useState('discussions')
  return (
    <>
      <div className="barre-filtres">
        <Segments
          label="Forum"
          valeur={vue}
          onChange={setVue}
          options={[{ valeur: 'discussions', label: 'Discussions' }, { valeur: 'signalements', label: 'Signalements' }]}
        />
      </div>
      {vue === 'discussions' ? <Discussions surChangement={surChangement} /> : <Signalements surChangement={surChangement} />}
    </>
  )
}