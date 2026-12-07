'use client'

import { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, Paperclip, LoaderCircle, Send, Tag, Type } from 'lucide-react'
import { api } from '@/lib/api'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import { Champ, ChampSelect } from '@/components/Champs'
import CarteDocument from '@/components/forum/CarteDocument'
import ChoixDocument from '@/components/forum/ChoixDocument'
import { CATEGORIES } from '@/lib/forum'

function Formulaire() {
  const router = useRouter()
  const params = useSearchParams()
  const documentInitial = Number(params.get('document')) || null

  const [titre, setTitre] = useState('')
  const [categorie, setCategorie] = useState(documentInitial ? 'question' : 'general')
  const [contenu, setContenu] = useState('')
  const [doc, setDoc] = useState(null)
  const [choix, setChoix] = useState(false)
  const [occupe, setOccupe] = useState(false)
  const [erreur, setErreur] = useState('')

  // Arrivée depuis un document : on le présélectionne
  useEffect(() => {
    if (!documentInitial) return
    api.get(`/documents/${documentInitial}`)
      .then((r) => setDoc(r.data.document))
      .catch(() => {})
  }, [documentInitial])

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setOccupe(true)
    try {
      const r = await api.post('/forum/sujets', {
        titre, contenu, categorie, document_id: doc ? doc.id : null,
      })
      router.push(`/forum/${r.data.sujet.id}`)
    } catch (err) {
      setErreur(err.message)
      setOccupe(false)
    }
  }

  return (
    <>
      <section className="bande bande-titre">
        <Link href="/forum" className="retour"><ChevronLeft size={18} strokeWidth={2} />Forum</Link>
        <h1>Nouvelle discussion</h1>
        <p>Sois clair et respectueux : tout le monde te lira avec ton vrai nom.</p>
      </section>

      <div className="conteneur forum-colonne forum-formulaire">
        <form onSubmit={envoyer} className="auth-form">
          {erreur && <Alerte type="erreur">{erreur}</Alerte>}

          <Champ
            label="Titre"
            icone={Type}
            value={titre}
            onChange={(e) => setTitre(e.target.value)}
            placeholder="Ex. : Je ne comprends pas l'exercice 3 du sujet de 2024"
            maxLength={150}
            required
          />

          <ChampSelect label="Catégorie" icone={Tag} value={categorie} onChange={(e) => setCategorie(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c.code} value={c.code}>{c.nom}</option>)}
          </ChampSelect>

          <div className="champ-groupe">
            <label htmlFor="forum-contenu" className="champ-label">Message</label>
            <div className="champ">
              <textarea
                id="forum-contenu"
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Explique ta question ou ton idée…"
                maxLength={5000}
                rows={8}
                required
              />
            </div>
            <span className="forum-compteur">{contenu.length} / 5000</span>
          </div>

          <div className="champ-groupe">
            <span className="champ-label">Document concerné (facultatif)</span>
            {doc ? (
              <CarteDocument doc={doc} surRetrait={() => setDoc(null)} />
            ) : (
              <button type="button" className="btn btn-secondary" onClick={() => setChoix(true)}>
                <Paperclip size={18} strokeWidth={1.75} />
                Attacher un document
              </button>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={occupe}>
            {occupe ? <LoaderCircle size={18} strokeWidth={2} className="tourne" /> : <Send size={18} strokeWidth={2} />}
            Publier la discussion
          </button>
        </form>
      </div>

      <ChoixDocument ouverte={choix} onFermer={() => setChoix(false)} onChoisir={setDoc} />
    </>
  )
}

export default function PageNouvelleDiscussion() {
  return (
    <PageApp>
      <Suspense fallback={<p className="app-chargement">Chargement…</p>}>
        <Formulaire />
      </Suspense>
    </PageApp>
  )
}