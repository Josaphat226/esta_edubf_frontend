'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import {
  ChevronLeft, ThumbsUp, Reply, Flag, Trash2, Lock, Pin, Send, Paperclip, X, LoaderCircle, MessagesSquare,
} from 'lucide-react'
import { api } from '@/lib/api'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import Feuille from '@/components/Feuille'
import Confirmation from '@/components/Confirmation'
import { ChampSelect } from '@/components/Champs'
import CarteDocument from '@/components/forum/CarteDocument'
import ChoixDocument from '@/components/forum/ChoixDocument'
import { formaterDateHeure } from '@/lib/formats'
import { MOTIFS_FORUM, nomCategorie, nomAuteur, classeAuteur, lettresAuteur, depuis } from '@/lib/forum'

// Un message (la question d'origine ou une réponse)
function Bulle({ m, moi, principal, surUtile, surRepondre, surSignaler, surSupprimer, verrouille }) {
  const estMoi = m.auteur && m.auteur.id === moi
  return (
    <article className={`forum-msg${principal ? ' forum-msg-principal' : ''}`} id={principal ? undefined : `message-${m.id}`}>
      <header className="forum-msg-tete">
        <span className="forum-avatar">{lettresAuteur(m.auteur)}</span>
        <span className="forum-msg-qui">
          <b>{nomAuteur(m.auteur)}{estMoi && <em> (toi)</em>}</b>
          <span>{m.auteur ? `${classeAuteur(m.auteur)} · ` : ''}<time title={formaterDateHeure(m.date_creation)}>{depuis(m.date_creation)}</time></span>
        </span>
      </header>

      {m.citation && (
        <a href={`#message-${m.citation.id}`} className="forum-citation">
          <b>{nomAuteur(m.citation.auteur)}</b>
          <span>{m.citation.extrait}</span>
        </a>
      )}

      <p className="forum-msg-texte">{m.contenu}</p>

      {m.document && <CarteDocument doc={m.document} />}

      <footer className="forum-msg-actions">
        {!principal && (
          <button
            type="button"
            className={`forum-action${m.utile_par_moi ? ' forum-action-actif' : ''}`}
            onClick={() => surUtile(m)}
            disabled={estMoi}
            title={estMoi ? 'Tu ne peux pas voter pour ton propre message' : 'Marquer comme utile'}
          >
            <ThumbsUp size={15} strokeWidth={1.9} />
            Utile{m.nb_utile > 0 ? ` · ${m.nb_utile}` : ''}
          </button>
        )}
        {!principal && !verrouille && (
          <button type="button" className="forum-action" onClick={() => surRepondre(m)}>
            <Reply size={15} strokeWidth={1.9} />Répondre
          </button>
        )}
        <span className="forum-actions-droite">
          {!estMoi && (
            <button type="button" className="forum-action" onClick={() => surSignaler(m)}>
              <Flag size={15} strokeWidth={1.9} />Signaler
            </button>
          )}
          {estMoi && (
            <button type="button" className="forum-action forum-action-danger" onClick={() => surSupprimer(m)}>
              <Trash2 size={15} strokeWidth={1.9} />Supprimer
            </button>
          )}
        </span>
      </footer>
    </article>
  )
}

function Discussion() {
  const { id } = useParams()
  const router = useRouter()

  const [donnees, setDonnees] = useState(null) // { sujet, messages, moi }
  const [introuvable, setIntrouvable] = useState(false)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')

  // Zone de réponse
  const [texte, setTexte] = useState('')
  const [doc, setDoc] = useState(null)
  const [citation, setCitation] = useState(null) // message auquel on répond
  const [choix, setChoix] = useState(false)
  const [envoi, setEnvoi] = useState(false)

  // Signalement et suppression
  const [cible, setCible] = useState(null) // { type: 'sujet'|'message', id }
  const [motif, setMotif] = useState('')
  const [details, setDetails] = useState('')
  const [signalEnCours, setSignalEnCours] = useState(false)
  const [aSupprimer, setASupprimer] = useState(null)
  const [suppressionEnCours, setSuppressionEnCours] = useState(false)

  const dernierId = useRef(0)
  const zoneRef = useRef(null)

  const charger = useCallback(() => {
    return api.get(`/forum/sujets/${id}`)
      .then((r) => {
        setDonnees(r.data)
        dernierId.current = r.data.messages.reduce((max, m) => Math.max(max, m.id), 0)
      })
      .catch((err) => (err.status === 404 ? setIntrouvable(true) : setErreur(err.message)))
  }, [id])

  useEffect(() => { charger() }, [charger])

  // Récupère les nouveaux messages (sans tout recharger)
  const rafraichir = useCallback(() => {
    return api.get(`/forum/sujets/${id}`, { params: { apres: dernierId.current } })
      .then((r) => {
        if (r.data.messages.length === 0) return
        dernierId.current = r.data.messages.reduce((max, m) => Math.max(max, m.id), dernierId.current)
        setDonnees((d) => {
          if (!d) return d
          const connus = new Set(d.messages.map((m) => m.id))
          const neufs = r.data.messages.filter((m) => !connus.has(m.id))
          return neufs.length ? { ...d, messages: [...d.messages, ...neufs], sujet: { ...d.sujet, nb_reponses: r.data.sujet.nb_reponses } } : d
        })
      })
      .catch(() => {})
  }, [id])

  // Toutes les 10 s, tant que l'onglet est visible
  useEffect(() => {
    if (!donnees) return
    const minuteur = setInterval(() => {
      if (document.visibilityState === 'visible') rafraichir()
    }, 10000)
    const surRetour = () => { if (document.visibilityState === 'visible') rafraichir() }
    document.addEventListener('visibilitychange', surRetour)
    return () => { clearInterval(minuteur); document.removeEventListener('visibilitychange', surRetour) }
  }, [!!donnees, rafraichir]) // eslint-disable-line react-hooks/exhaustive-deps

  async function repondre(e) {
    e.preventDefault()
    setErreur('')
    setEnvoi(true)
    try {
      await api.post(`/forum/sujets/${id}/messages`, {
        contenu: texte, reponse_a: citation ? citation.id : null, document_id: doc ? doc.id : null,
      })
      setTexte(''); setDoc(null); setCitation(null)
      await rafraichir()
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnvoi(false)
    }
  }

  async function basculerUtile(m) {
    try {
      const r = await api.post(`/forum/messages/${m.id}/utile`)
      setDonnees((d) => ({
        ...d,
        messages: d.messages.map((x) => (x.id === m.id ? { ...x, utile_par_moi: r.data.utile, nb_utile: r.data.nb_utile } : x)),
      }))
    } catch (err) { setErreur(err.message) }
  }

  function repondreA(m) {
    setCitation(m)
    zoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    zoneRef.current?.querySelector('textarea')?.focus({ preventScroll: true })
  }

  function ouvrirSignalement(type, objet) {
    setCible({ type, id: objet.id }); setMotif(''); setDetails('')
  }

  async function envoyerSignalement(e) {
    e.preventDefault()
    if (!motif) return
    setSignalEnCours(true)
    try {
      const chemin = cible.type === 'sujet' ? `/forum/sujets/${cible.id}/signaler` : `/forum/messages/${cible.id}/signaler`
      const r = await api.post(chemin, { motif, details: details.trim() || undefined })
      setCible(null); setErreur(''); setInfo(r.data.message)
    } catch (err) {
      setCible(null); setInfo(''); setErreur(err.message)
    } finally {
      setSignalEnCours(false)
    }
  }

  async function supprimer() {
    setSuppressionEnCours(true)
    try {
      if (aSupprimer.type === 'sujet') {
        await api.delete(`/forum/sujets/${aSupprimer.id}`)
        router.push('/forum')
        return
      }
      await api.delete(`/forum/messages/${aSupprimer.id}`)
      setDonnees((d) => ({
        ...d,
        messages: d.messages.filter((m) => m.id !== aSupprimer.id),
        sujet: { ...d.sujet, nb_reponses: Math.max(0, d.sujet.nb_reponses - 1) },
      }))
      setASupprimer(null)
    } catch (err) {
      setASupprimer(null); setErreur(err.message)
    } finally {
      setSuppressionEnCours(false)
    }
  }

  if (introuvable) {
    return (
      <div className="conteneur">
        <div className="vide">
          <span className="vide-icone"><MessagesSquare size={30} strokeWidth={1.6} /></span>
          <h2>Discussion introuvable</h2>
          <p>Elle a peut-être été supprimée.</p>
          <div className="vide-actions"><Link href="/forum" className="btn btn-primary">Retour au forum</Link></div>
        </div>
      </div>
    )
  }

  if (!donnees) {
    return <div className="conteneur">{erreur ? <div style={{ marginTop: '1.25rem' }}><Alerte type="erreur">{erreur}</Alerte></div> : <p className="app-chargement">Chargement…</p>}</div>
  }

  const { sujet, messages, moi } = donnees
  const principal = { ...sujet, date_creation: sujet.date_creation }

  return (
    <>
      <section className="bande bande-titre">
        <Link href="/forum" className="retour"><ChevronLeft size={18} strokeWidth={2} />Forum</Link>
        <span className="badge-type">{nomCategorie(sujet.categorie)}</span>
        <h1 className="forum-titre">{sujet.titre}</h1>
        <div className="tags-sombres">
          {sujet.epingle && <span><Pin size={12} strokeWidth={2.4} style={{ marginRight: 4 }} />Épinglé</span>}
          {sujet.verrouille && <span><Lock size={12} strokeWidth={2.4} style={{ marginRight: 4 }} />Verrouillé</span>}
          <span>{sujet.nb_reponses} réponse{sujet.nb_reponses > 1 ? 's' : ''}</span>
        </div>
      </section>

      <div className="conteneur forum-colonne">
        {erreur && <Alerte type="erreur">{erreur}</Alerte>}
        {info && <Alerte type="succes">{info}</Alerte>}

        <Bulle
          m={principal}
          moi={moi}
          principal
          surSignaler={() => ouvrirSignalement('sujet', sujet)}
          surSupprimer={() => setASupprimer({ type: 'sujet', id: sujet.id })}
        />

        <h2 className="forum-section">{messages.length === 0 ? 'Aucune réponse pour le moment' : `${messages.length} réponse${messages.length > 1 ? 's' : ''}`}</h2>

        <div className="forum-fil">
          {messages.map((m) => (
            <Bulle
              key={m.id}
              m={m}
              moi={moi}
              verrouille={sujet.verrouille}
              surUtile={basculerUtile}
              surRepondre={repondreA}
              surSignaler={(x) => ouvrirSignalement('message', x)}
              surSupprimer={(x) => setASupprimer({ type: 'message', id: x.id })}
            />
          ))}
        </div>

        <div ref={zoneRef} className="forum-composer">
          {sujet.verrouille ? (
            <p className="forum-verrou"><Lock size={16} strokeWidth={2} />Cette discussion est verrouillée : on ne peut plus y répondre.</p>
          ) : (
            <form onSubmit={repondre} className="auth-form">
              {citation && (
                <div className="forum-citation forum-citation-ecrite">
                  <span><b>Réponse à {nomAuteur(citation.auteur)}</b><span>{citation.contenu.slice(0, 120)}</span></span>
                  <button type="button" className="btn btn-secondary btn-icon btn-sm" onClick={() => setCitation(null)} aria-label="Annuler la citation">
                    <X size={16} strokeWidth={2} />
                  </button>
                </div>
              )}
              <div className="champ-groupe">
                <label htmlFor="forum-reponse" className="champ-label">Ta réponse</label>
                <div className="champ">
                  <textarea
                    id="forum-reponse"
                    value={texte}
                    onChange={(e) => setTexte(e.target.value)}
                    placeholder="Écris ta réponse…"
                    maxLength={3000}
                    rows={4}
                    required
                  />
                </div>
              </div>
              {doc && <CarteDocument doc={doc} surRetrait={() => setDoc(null)} />}
              <div className="forum-composer-actions">
                {!doc && (
                  <button type="button" className="btn btn-secondary" onClick={() => setChoix(true)}>
                    <Paperclip size={18} strokeWidth={1.75} />Document
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={envoi || !texte.trim()}>
                  {envoi ? <LoaderCircle size={18} strokeWidth={2} className="tourne" /> : <Send size={18} strokeWidth={2} />}
                  Répondre
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <ChoixDocument ouverte={choix} onFermer={() => setChoix(false)} onChoisir={setDoc} />

      <Feuille ouverte={!!cible} onFermer={() => setCible(null)} titre={cible?.type === 'sujet' ? 'Signaler cette discussion' : 'Signaler ce message'}>
        <form onSubmit={envoyerSignalement} className="auth-form">
          <ChampSelect label="Motif" value={motif} onChange={(e) => setMotif(e.target.value)} required>
            <option value="">Choisir un motif…</option>
            {MOTIFS_FORUM.map((x) => <option key={x.code} value={x.code}>{x.nom}</option>)}
          </ChampSelect>
          <div className="champ-groupe">
            <label htmlFor="forum-details" className="champ-label">Précisions (facultatif)</label>
            <div className="champ">
              <textarea id="forum-details" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={300} rows={3} />
            </div>
          </div>
          <div className="feuille-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setCible(null)}>Annuler</button>
            <button type="submit" className="btn btn-primary" disabled={!motif || signalEnCours}>
              {signalEnCours && <LoaderCircle size={18} strokeWidth={2} className="tourne" />}
              Envoyer
            </button>
          </div>
        </form>
      </Feuille>

      <Confirmation
        ouverte={!!aSupprimer}
        titre={aSupprimer?.type === 'sujet' ? 'Supprimer la discussion ?' : 'Supprimer ce message ?'}
        texte={aSupprimer?.type === 'sujet' ? 'La discussion et toutes ses réponses seront supprimées définitivement.' : 'Ce message sera supprimé définitivement.'}
        libelle="Supprimer"
        danger
        occupe={suppressionEnCours}
        onConfirmer={supprimer}
        onAnnuler={() => setASupprimer(null)}
      />
    </>
  )
}

export default function PageDiscussion() {
  return (
    <PageApp>
      <Discussion />
    </PageApp>
  )
}