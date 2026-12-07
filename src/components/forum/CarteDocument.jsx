import Link from 'next/link'
import { iconeDocument } from './iconeDocument'
import { nomType } from '@/lib/formats'

// Le document attaché à une discussion ou à une réponse.
// Cliquer ouvre la page du document. (surRetrait : bouton pour le retirer.)
export default function CarteDocument({ doc, surRetrait }) {
  if (!doc) return null
  const Icone = iconeDocument(doc.type_document)

  const corps = (
    <>
      <span className="pastille-type forum-doc-icone" data-type={doc.type_document}>
        <Icone size={18} strokeWidth={1.75} />
      </span>
      <span className="forum-doc-texte">
        <b>{doc.titre}</b>
        <span>{nomType(doc.type_document)} · {doc.matiere} · {doc.filiere} {doc.annee}</span>
      </span>
    </>
  )

  if (surRetrait) {
    return (
      <div className="forum-doc">
        <div className="forum-doc-lien">{corps}</div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={surRetrait}>Retirer</button>
      </div>
    )
  }

  return (
    <div className="forum-doc">
      <Link href={`/sujets/${doc.id}`} className="forum-doc-lien">{corps}</Link>
    </div>
  )
}