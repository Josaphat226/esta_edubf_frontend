'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ChevronLeft, Download, Flag, Trash2, Send, LoaderCircle, FileX } from 'lucide-react'
import { api } from '@/lib/api'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import Feuille from '@/components/Feuille'
import Confirmation from '@/components/Confirmation'
import Lecteur from '@/components/Lecteur'
import DiscussionsDocument from '@/components/forum/DiscussionsDocument'
import { ChampSelect } from '@/components/Champs'
import { MOTIFS, nomType, formaterTaille, formaterDate } from '@/lib/formats'


function Detail() {
  const { id } = useParams()
  const router = useRouter()

  const [doc, setDoc] = useState(null)
  const [introuvable, setIntrouvable] = useState(false)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [occupe, setOccupe] = useState('') // telecharger | supprimer | signaler
  const [lecture, setLecture] = useState(true) // le lecteur s'ouvre tout de suite
  const [signalement, setSignalement] = useState(false)
  const [suppression, setSuppression] = useState(false)
  const [motif, setMotif] = useState('')
  const [details, setDetails] = useState('')

  useEffect(() => {
    api.get(`/documents/${id}`)
      .then((r) => setDoc(r.data.document))
      .catch((err) => (err.status === 404 ? setIntrouvable(true) : setErreur(err.message)))
  }, [id])

  // Adresse temporaire du fichier, demandée au serveur quand on ouvre le lecteur
  const chargerUrl = useCallback(
    () => api.get(`/documents/${id}/apercu`).then((r) => r.data),
    [id]
  )

  function lire() {
    setLecture(true)
  }

  async function telecharger() {
    setErreur('')
    setOccupe('telecharger')
    try {
      const r = await api.get(`/documents/${id}/telecharger`)
      window.location.href = r.data.url
      setDoc((d) => ({ ...d, nb_telechargements: d.nb_telechargements + 1 }))
    } catch (err) {
      setErreur(err.message)
    } finally {
      setOccupe('')
    }
  }

  async function envoyerSignalement(e) {
    e.preventDefault()
    setErreur('')
    setOccupe('signaler')
    try {
      const r = await api.post(`/documents/${id}/signaler`, { motif, details })
      setInfo(r.data.message)
      setSignalement(false)
      setMotif('')
      setDetails('')
    } catch (err) {
      setSignalement(false)
      setErreur(err.message)
    } finally {
      setOccupe('')
    }
  }

  async function supprimer() {
    setErreur('')
    setOccupe('supprimer')
    try {
      await api.delete(`/documents/${id}`)
      router.push('/sujets')
    } catch (err) {
      setSuppression(false)
      setErreur(err.message)
      setOccupe('')
    }
  }

  if (introuvable) {
    return (
      <div className="conteneur" style={{ padding: '2rem 1.5rem' }}>
        <div className="vide">
          <span className="vide-icone"><FileX size={28} strokeWidth={1.5} /></span>
          <h2>Document introuvable</h2>
          <p>Il n'existe pas, ou il n'est plus disponible.</p>
          <div className="vide-actions">
            <Link href="/sujets" className="btn btn-primary">Retour aux sujets</Link>
          </div>
        </div>
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="conteneur" style={{ padding: '2rem 1.5rem' }}>
        {erreur ? <Alerte type="erreur">{erreur}</Alerte> : <p className="app-chargement">Chargement…</p>}
      </div>
    )
  }

  return (
    <div data-type={doc.type_document}>
      <section className="bande bande-detail">
        <div className="conteneur">
          <Link href="/sujets" className="retour"><ChevronLeft size={18} strokeWidth={2} /> Retour aux documents</Link>
          <span className="badge-type">{nomType(doc.type_document)}</span>
          <h1 className="detail-titre">{doc.titre}</h1>
          <div className="tags-sombres">
                       <span>{(doc.filieres?.length ? doc.filieres : [doc.filiere]).join(' · ')}</span>
            <span>{doc.matiere}</span>
            <span>{doc.annee}</span>
          </div>
        </div>
      </section>

      <div className="onglets-bande"><span className="onglet-unique">Document</span></div>

      <div className="conteneur">
        {erreur && <div style={{ marginTop: '1.25rem' }}><Alerte type="erreur">{erreur}</Alerte></div>}
        {info && <div style={{ marginTop: '1.25rem' }}><Alerte type="succes">{info}</Alerte></div>}

        <div className="detail-mise-en-page">
          <Lecteur
            ouvert={lecture}
            surOuvrir={lire}
            surFermer={() => setLecture(false)}
            chargerUrl={chargerUrl}
            titre={doc.titre}
          />

          <aside className="detail-cote">
            <div className="fiche">
              <div className="fiche-titre">Informations</div>
              <div className="fiche-ligne"><span>Type</span><b>{nomType(doc.type_document)}</b></div>
                          <div className="fiche-ligne"><span>{doc.filieres?.length > 1 ? 'Filières' : 'Filière'}</span><b>{(doc.filieres?.length ? doc.filieres : [doc.filiere]).join(' · ')} · {doc.annee}</b></div>
              <div className="fiche-ligne"><span>Matière</span><b>{doc.matiere}</b></div>
              {doc.annee_academique && <div className="fiche-ligne"><span>Année académique</span><b>{doc.annee_academique}</b></div>}
              <div className="fiche-ligne"><span>Format</span><b>{doc.type_fichier === 'pdf' ? 'PDF' : 'Image'} · {formaterTaille(doc.taille_octets)}</b></div>
              <div className="fiche-ligne"><span>Publié le</span><b>{formaterDate(doc.date_depot)}</b></div>
              <div className="fiche-ligne"><span>Téléchargements</span><b className="fiche-dl">{doc.nb_telechargements}</b></div>
            </div>

            <button type="button" className="btn btn-primary btn-block" onClick={telecharger} disabled={occupe !== ''}>
              {occupe === 'telecharger'
                ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
                : <Download size={18} strokeWidth={2} />}
              Télécharger le {doc.type_fichier === 'pdf' ? 'PDF' : 'fichier'}
            </button>

            <div className="detail-secondaires">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSignalement(true)}>
                <Flag size={16} strokeWidth={1.75} />
                Signaler
              </button>
              {doc.est_a_moi && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setSuppression(true)}>
                  <Trash2 size={16} strokeWidth={1.75} />
                  Supprimer
                </button>
              )}
            </div>
          </aside>
        </div>
             <DiscussionsDocument documentId={doc.id} />
      </div>

      <Feuille ouverte={signalement} onFermer={() => setSignalement(false)} titre="Signaler ce document">
        <form className="auth-form" onSubmit={envoyerSignalement}>
          <p className="feuille-texte" style={{ marginBottom: 0 }}>
            Dis-nous ce qui ne va pas. Un administrateur examinera le document.
          </p>
          <ChampSelect label="Motif" icone={Flag} required value={motif} onChange={(e) => setMotif(e.target.value)}>
            <option value="">Choisis un motif</option>
            {MOTIFS.map((m) => <option key={m.code} value={m.code}>{m.nom}</option>)}
          </ChampSelect>
          <div className="champ-groupe">
            <label htmlFor="details" className="champ-label">Précisions (facultatif)</label>
            <div className="champ">
              <textarea
                id="details" maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                style={{ paddingLeft: '1rem' }}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={occupe === 'signaler'}>
            {occupe === 'signaler'
              ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
              : <Send size={18} strokeWidth={2} />}
            Envoyer le signalement
          </button>
        </form>
      </Feuille>

      <Confirmation
        ouverte={suppression}
        titre="Supprimer ce document ?"
        texte="Il sera effacé définitivement, pour toi comme pour les autres étudiants."
        libelle="Supprimer"
        danger
        occupe={occupe === 'supprimer'}
        onConfirmer={supprimer}
        onAnnuler={() => setSuppression(false)}
      />
    </div>
  )
}

export default function PageDetail() {
  return (
    <PageApp>
      <Detail />
    </PageApp>
  )
}