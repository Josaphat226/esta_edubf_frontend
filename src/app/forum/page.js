'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, Plus, Pin, Lock, MessageSquare, MessagesSquare, Paperclip, Bell } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import Segments from '@/components/Segments'
import Pagination from '@/components/Pagination'
import { CATEGORIES, nomCategorie, nomAuteur, classeAuteur, lettresAuteur, depuis } from '@/lib/forum'

function Ligne({ s }) {
  return (
    <li>
      <Link href={`/forum/${s.id}`} className="forum-ligne">
        <span className="forum-avatar">{lettresAuteur(s.auteur)}</span>
        <span className="forum-ligne-corps">
          <span className="forum-ligne-haut">
            {s.epingle && <span className="etiquette etiquette-ambre"><Pin size={12} strokeWidth={2.2} />Épinglé</span>}
            {s.verrouille && <span className="etiquette"><Lock size={12} strokeWidth={2.2} />Verrouillé</span>}
            <span className="etiquette">{nomCategorie(s.categorie)}</span>
          </span>
          <b className="forum-ligne-titre">{s.titre}</b>
          <span className="forum-ligne-extrait">{s.extrait}</span>
          {s.document && (
            <span className="forum-ligne-doc"><Paperclip size={14} strokeWidth={2} />{s.document.titre}</span>
          )}
          <span className="forum-ligne-meta">
            {nomAuteur(s.auteur)}{s.auteur ? ` · ${classeAuteur(s.auteur)}` : ''} · {depuis(s.derniere_activite)}
          </span>
        </span>
        <span className="forum-compte" title="Réponses">
          <MessageSquare size={15} strokeWidth={1.75} />{s.nb_reponses}
        </span>
      </Link>
    </li>
  )
}

function Contenu() {
  const { user } = useAuth()
  const [portee, setPortee] = useState('tout') // tout | filiere | classe | mes
  const [categorie, setCategorie] = useState('')
  const [recherche, setRecherche] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [resultat, setResultat] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [notifs, setNotifs] = useState(null)

  // La recherche attend 300 ms après la dernière touche
  useEffect(() => {
    const minuteur = setTimeout(() => { setQ(recherche.trim()); setPage(1) }, 300)
    return () => clearTimeout(minuteur)
  }, [recherche])

  useEffect(() => {
    let annule = false
    const params = { page, categorie: categorie || undefined, q: q || undefined }
    if (portee === 'filiere') params.filiere = user.filiere
    if (portee === 'classe') { params.filiere = user.filiere; params.annee = user.annee }
    if (portee === 'mes') params.mes = 1

    setChargement(true)
    api.get('/forum/sujets', { params })
      .then((r) => { if (!annule) { setResultat(r.data); setErreur('') } })
      .catch((err) => { if (!annule) setErreur(err.message) })
      .finally(() => { if (!annule) setChargement(false) })
    return () => { annule = true }
  }, [portee, categorie, q, page, user.filiere, user.annee])

  useEffect(() => {
    api.get('/forum/notifications').then((r) => setNotifs(r.data)).catch(() => {})
  }, [])

  function changerPortee(v) { setPortee(v); setPage(1) }
  function changerCategorie(v) { setCategorie(v); setPage(1) }

  return (
    <>
      <section className="bande bande-titre">
        <h1>Forum</h1>
        <p>Pose une question, partage une astuce, discute d&apos;un document avec les autres étudiants ESTA.</p>
        <div className="recherche">
          <input
            type="search"
            placeholder="Rechercher une discussion…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            aria-label="Rechercher"
          />
          <Search size={20} strokeWidth={1.75} />
        </div>
      </section>

      <div className="onglets-bande">
        <Segments
          label="Affichage"
          valeur={portee}
          onChange={changerPortee}
          options={[
            { valeur: 'tout', label: 'Tout' },
            { valeur: 'filiere', label: 'Ma filière' },
            { valeur: 'classe', label: 'Ma classe' },
            { valeur: 'mes', label: 'Les miennes' },
          ]}
        />
      </div>

      <div className="conteneur forum-colonne">
        {notifs && notifs.total > 0 && (
          <div className="forum-notifs">
            <span className="forum-notifs-titre"><Bell size={16} strokeWidth={2} />Nouvelles réponses dans tes discussions</span>
            <ul>
              {notifs.discussions.slice(0, 4).map((d) => (
                <li key={d.id}>
                  <Link href={`/forum/${d.id}`}>
                    <span>{d.titre}</span>
                    <b>{d.nouvelles} nouvelle{d.nouvelles > 1 ? 's' : ''}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="forum-outils">
          <div className="chips">
            <button type="button" className={`chip${categorie === '' ? ' chip-actif' : ''}`} onClick={() => changerCategorie('')}>Toutes</button>
            {CATEGORIES.map((c) => (
              <button
                key={c.code}
                type="button"
                className={`chip${categorie === c.code ? ' chip-actif' : ''}`}
                onClick={() => changerCategorie(categorie === c.code ? '' : c.code)}
              >
                {c.nom}
              </button>
            ))}
          </div>
          <Link href="/forum/nouveau" className="btn btn-primary btn-sm">
            <Plus size={16} strokeWidth={2.4} />
            Nouvelle discussion
          </Link>
        </div>

        {erreur && <Alerte type="erreur">{erreur}</Alerte>}

        {chargement && !resultat && (
          <div className="forum-squelettes">
            {Array.from({ length: 5 }, (_, i) => <div key={i} className="squelette" style={{ height: 112, borderRadius: 16 }} />)}
          </div>
        )}

        {!erreur && resultat && resultat.sujets.length === 0 && (
          <div className="vide">
            <span className="vide-icone"><MessagesSquare size={30} strokeWidth={1.6} /></span>
            <h2>{portee === 'mes' ? "Tu n'as encore rien écrit" : 'Aucune discussion ici'}</h2>
            <p>
              {portee === 'mes'
                ? 'Les discussions que tu lances apparaîtront ici.'
                : "Change de filtre, ou lance la conversation : quelqu'un te répondra sûrement."}
            </p>
            <div className="vide-actions">
              <Link href="/forum/nouveau" className="btn btn-primary">
                <Plus size={18} strokeWidth={2.4} />
                Nouvelle discussion
              </Link>
            </div>
          </div>
        )}

        {!erreur && resultat && resultat.sujets.length > 0 && (
          <>
            <p className="resultats-compte forum-total">
              <b>{resultat.total}</b> discussion{resultat.total > 1 ? 's' : ''}
            </p>
            <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
              {resultat.sujets.map((s) => <Ligne key={s.id} s={s} />)}
            </ul>
            <Pagination page={page} total={resultat.total} parPage={resultat.par_page} onChange={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
          </>
        )}
      </div>
    </>
  )
}

export default function PageForum() {
  return (
    <PageApp>
      <Contenu />
    </PageApp>
  )
}