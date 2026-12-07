'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft, Pin, Lock, Eye, EyeOff, Trash2, Paperclip } from 'lucide-react'
import { api } from '@/lib/api'
import AdminShell, { EnteteAdmin, Carte, useAdmin } from '@/components/admin/AdminShell'
import Alerte from '@/components/Alerte'
import Confirmation from '@/components/Confirmation'
import { formaterDateHeure } from '@/lib/formats'
import { nomCategorie, nomAuteur, classeAuteur, lettresAuteur } from '@/lib/forum'

function Discussion() {
  const { id } = useParams()
  const router = useRouter()
  const { actualiserStats } = useAdmin()

  const [donnees, setDonnees] = useState(null)
  const [introuvable, setIntrouvable] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [suppression, setSuppression] = useState(null) // { type: 'sujet'|'message', id }

  const charger = useCallback(() => {
    return api.get(`/admin/forum/sujets/${id}`)
      .then((r) => setDonnees(r.data))
      .catch((err) => (err.status === 404 ? setIntrouvable(true) : setErreur(err.message)))
  }, [id])

  useEffect(() => { charger() }, [charger])

  async function agir(requete, texte) {
    setOccupe(true); setErreur(''); setMessage('')
    try {
      await requete()
      setMessage(texte)
      setSuppression(null)
      await charger()
      actualiserStats()
    } catch (err) {
      setSuppression(null); setErreur(err.message)
    } finally {
      setOccupe(false)
    }
  }

  async function supprimerSujet() {
    setOccupe(true)
    try {
      await api.delete(`/admin/forum/sujets/${id}`)
      actualiserStats()
      router.push('/admin/forum')
    } catch (err) {
      setSuppression(null); setErreur(err.message); setOccupe(false)
    }
  }

  if (introuvable) {
    return (
      <>
        <EnteteAdmin titre="Discussion introuvable" sousTitre="Elle a peut-être été supprimée." />
        <Link href="/admin/forum" className="btn btn-secondary">Retour au forum</Link>
      </>
    )
  }
  if (!donnees) return erreur ? <Alerte type="erreur">{erreur}</Alerte> : <p className="app-chargement">Chargement…</p>

  const { sujet, messages } = donnees
  const patch = (corps, texte) => agir(() => api.patch(`/admin/forum/sujets/${id}`, corps), texte)

  return (
    <>
      <EnteteAdmin titre={sujet.titre} sousTitre={`${nomCategorie(sujet.categorie)} · ${formaterDateHeure(sujet.date_creation)}`}>
        <Link href="/admin/forum" className="btn btn-secondary btn-sm"><ChevronLeft size={16} strokeWidth={2} />Forum</Link>
      </EnteteAdmin>

      {message && <Alerte type="succes">{message}</Alerte>}
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      <Carte
        titre="Discussion"
        droite={
          <div className="rang-actions">
            <button type="button" className="btn btn-secondary btn-sm" disabled={occupe}
              onClick={() => patch({ epingle: !sujet.epingle }, sujet.epingle ? 'Discussion désépinglée.' : 'Discussion épinglée.')}>
              <Pin size={16} strokeWidth={1.75} />
              {sujet.epingle ? 'Désépingler' : 'Épingler'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={occupe}
              onClick={() => patch({ verrouille: !sujet.verrouille }, sujet.verrouille ? 'Discussion déverrouillée.' : 'Discussion verrouillée.')}>
              <Lock size={16} strokeWidth={1.75} />
              {sujet.verrouille ? 'Déverrouiller' : 'Verrouiller'}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={occupe}
              onClick={() => patch({ statut: sujet.statut === 'masque' ? 'publie' : 'masque' }, sujet.statut === 'masque' ? 'Discussion republiée.' : 'Discussion masquée.')}>
              {sujet.statut === 'masque' ? <Eye size={16} strokeWidth={1.75} /> : <EyeOff size={16} strokeWidth={1.75} />}
              {sujet.statut === 'masque' ? 'Republier' : 'Masquer'}
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression({ type: 'sujet', id: sujet.id })}>
              <Trash2 size={16} strokeWidth={1.75} /> Supprimer
            </button>
          </div>
        }
      >
        <div className="rang-titre" style={{ marginBottom: '0.6rem' }}>
          {sujet.statut === 'masque' && <span className="etiquette etiquette-rouge">Masquée</span>}
          {sujet.epingle && <span className="etiquette etiquette-ambre">Épinglée</span>}
          {sujet.verrouille && <span className="etiquette">Verrouillée</span>}
        </div>
        <p className="rang-sous">Par {nomAuteur(sujet.auteur)}{sujet.auteur ? ` · ${classeAuteur(sujet.auteur)}` : ''}</p>
        <p className="forum-msg-texte" style={{ marginTop: '0.7rem' }}>{sujet.contenu}</p>
        {sujet.document_id && (
          <p className="rang-sous" style={{ marginTop: '0.7rem' }}>
            <Paperclip size={14} strokeWidth={2} style={{ verticalAlign: '-2px' }} /> Document : {sujet.document_titre}
          </p>
        )}
      </Carte>

      <Carte titre={`Réponses (${messages.length})`}>
        {messages.length === 0 ? (
          <p className="rang-sous">Aucune réponse.</p>
        ) : (
          <ul className="ad-liste">
            {messages.map((m) => (
              <li key={m.id} className="rang rang-forum" style={m.statut === 'masque' ? { opacity: 0.65 } : undefined}>
                <span className="rang-avatar">{lettresAuteur(m.auteur)}</span>
                <div className="rang-corps">
                  <div className="rang-titre">
                    <span>{nomAuteur(m.auteur)}</span>
                    {m.statut === 'masque' && <span className="etiquette etiquette-rouge">Masquée</span>}
                  </div>
                  <p className="rang-sous">{m.auteur ? `${classeAuteur(m.auteur)} · ` : ''}{formaterDateHeure(m.date_creation)}</p>
                  <p className="forum-msg-texte" style={{ marginTop: '0.4rem' }}>{m.contenu}</p>
                  {m.document_id && (
                    <p className="rang-sous" style={{ marginTop: '0.4rem' }}>
                      <Paperclip size={14} strokeWidth={2} style={{ verticalAlign: '-2px' }} /> Document : {m.document_titre}
                    </p>
                  )}
                </div>
                <div className="rang-actions">
                  <button type="button" className="btn btn-secondary btn-sm" disabled={occupe}
                    onClick={() => agir(
                      () => api.patch(`/admin/forum/messages/${m.id}/statut`, { statut: m.statut === 'masque' ? 'publie' : 'masque' }),
                      m.statut === 'masque' ? 'Réponse republiée.' : 'Réponse masquée.'
                    )}>
                    {m.statut === 'masque' ? <Eye size={16} strokeWidth={1.75} /> : <EyeOff size={16} strokeWidth={1.75} />}
                    {m.statut === 'masque' ? 'Republier' : 'Masquer'}
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression({ type: 'message', id: m.id })}>
                    <Trash2 size={16} strokeWidth={1.75} /> Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Carte>

      <Confirmation
        ouverte={!!suppression}
        titre={suppression?.type === 'sujet' ? 'Supprimer la discussion ?' : 'Supprimer la réponse ?'}
        texte={suppression?.type === 'sujet'
          ? 'La discussion et toutes ses réponses seront supprimées définitivement.'
          : 'Cette réponse sera supprimée définitivement.'}
        libelle="Supprimer"
        danger
        occupe={occupe}
        onConfirmer={() => (suppression.type === 'sujet'
          ? supprimerSujet()
          : agir(() => api.delete(`/admin/forum/messages/${suppression.id}`), 'Réponse supprimée.'))}
        onAnnuler={() => setSuppression(null)}
      />
    </>
  )
}

export default function PageDiscussionAdmin() {
  return <AdminShell><Discussion /></AdminShell>
}