'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MessagesSquare, MessageSquare, Plus } from 'lucide-react'
import { api } from '@/lib/api'
import { nomAuteur, depuis } from '@/lib/forum'

// Bloc « Discussions » affiché sur la page d'un document.
export default function DiscussionsDocument({ documentId }) {
  const [sujets, setSujets] = useState(null)

  useEffect(() => {
    api.get(`/documents/${documentId}/discussions`)
      .then((r) => setSujets(r.data.sujets))
      .catch(() => setSujets([]))
  }, [documentId])

  if (sujets === null) return null

  return (
    <section className="forum-bloc-doc">
      <div className="forum-bloc-tete">
        <h2><MessagesSquare size={20} strokeWidth={1.75} /> Discussions sur ce document</h2>
        <Link href={`/forum/nouveau?document=${documentId}`} className="btn btn-primary btn-sm">
          <Plus size={16} strokeWidth={2.4} />
          Discuter
        </Link>
      </div>

      {sujets.length === 0 ? (
        <p className="forum-bloc-vide">
          Personne n&apos;en a encore parlé. Une question sur ce document ? Sois le premier à la poser.
        </p>
      ) : (
        <ul className="liste">
          {sujets.map((s) => (
            <li key={s.id}>
              <Link href={`/forum/${s.id}`} className="forum-ligne forum-ligne-compacte">
                <span className="forum-ligne-corps">
                  <b className="forum-ligne-titre">{s.titre}</b>
                  <span className="forum-ligne-meta">{nomAuteur(s.auteur)} · {depuis(s.derniere_activite)}</span>
                </span>
                <span className="forum-compte"><MessageSquare size={15} strokeWidth={1.75} />{s.nb_reponses}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}