'use client'

import { useEffect, useState } from 'react'
import { Search, FileX } from 'lucide-react'
import { api } from '@/lib/api'
import Feuille from '@/components/Feuille'
import Alerte from '@/components/Alerte'
import { iconeDocument } from './iconeDocument'
import { nomType } from '@/lib/formats'

// Fenêtre pour choisir le document à attacher à un message.
export default function ChoixDocument({ ouverte, onFermer, onChoisir }) {
  const [q, setQ] = useState('')
  const [docs, setDocs] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    if (!ouverte) return
    let annule = false
    const minuteur = setTimeout(() => {
      api.get('/forum/documents', { params: { q: q.trim() || undefined } })
        .then((r) => { if (!annule) { setDocs(r.data.documents); setErreur('') } })
        .catch((err) => { if (!annule) setErreur(err.message) })
    }, q ? 300 : 0)
    return () => { annule = true; clearTimeout(minuteur) }
  }, [ouverte, q])

  return (
    <Feuille ouverte={ouverte} onFermer={onFermer} titre="Attacher un document">
      <div className="recherche forum-recherche-feuille">
        <input
          type="search"
          placeholder="Titre ou matière du document…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Rechercher un document"
          autoFocus
        />
        <Search size={20} strokeWidth={1.75} />
      </div>

      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {!erreur && docs === null && <p className="feuille-texte">Chargement…</p>}
      {!erreur && docs && docs.length === 0 && (
        <p className="forum-vide-petit"><FileX size={18} strokeWidth={1.75} /> Aucun document trouvé.</p>
      )}

      {docs && docs.length > 0 && (
        <ul className="forum-choix">
          {docs.map((d) => {
                        const Icone = iconeDocument(d.type_document)
            return (
              <li key={d.id}>
                <button type="button" className="forum-doc-lien" onClick={() => { onChoisir(d); onFermer() }}>
                  <span className="pastille-type forum-doc-icone" data-type={d.type_document}>
                    <Icone size={18} strokeWidth={1.75} />
                  </span>
                  <span className="forum-doc-texte">
                    <b>{d.titre}</b>
                    <span>{nomType(d.type_document)} · {d.matiere} · {d.filiere} {d.annee}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Feuille>
  )
}