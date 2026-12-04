'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  Pencil, Tag, BookOpen, GraduationCap, Calendar, CalendarRange,
  Upload, FileText, X, LoaderCircle, ImagePlus, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import { Champ, ChampSelect } from '@/components/Champs'
import { imagesEnPdf } from '@/lib/imagesEnPdf'
import { ANNEES, TYPES, existeEn, formaterTaille, anneesAcademiques } from '@/lib/formats'

const EXT_IMAGES = ['jpg', 'jpeg', 'png', 'webp']
const TAILLE_MAX = 10 * 1024 * 1024 // 10 Mo pour le fichier final
const IMAGE_MAX = 25 * 1024 * 1024 // 25 Mo par image avant réduction
const NB_IMAGES_MAX = 30

const extension = (f) => f.name.split('.').pop().toLowerCase()

function FormulaireDepot() {
  const { user } = useAuth()
  const router = useRouter()
  const inputFichier = useRef(null)
  const adresses = useRef([]) // aperçus à libérer en quittant la page

  const [filieres, setFilieres] = useState([])
  const [form, setForm] = useState({
    titre: '', type_document: '', matiere: '',
    filiere: user.filiere, annee: user.annee, annee_academique: '',
  })
  // Soit un seul PDF, soit une ou plusieurs images (chacune avec son aperçu)
  const [pdf, setPdf] = useState(null)
  const [images, setImages] = useState([]) // [{ id, fichier, apercu }]
  const [survol, setSurvol] = useState(false)
  const [erreur, setErreur] = useState('')
  const [etape, setEtape] = useState('') // '' | assemblage | envoi

  useEffect(() => {
    api.get('/filieres').then((r) => setFilieres(r.data.filieres)).catch(() => {})
  }, [])

  useEffect(() => () => adresses.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const filiereChoisie = filieres.find((f) => f.code === form.filiere)
  const anneesDisponibles = filiereChoisie
    ? ANNEES.filter((a) => existeEn(a.code, filiereChoisie))
    : ANNEES

  function changerFiliere(code) {
    const f = filieres.find((x) => x.code === code)
    const anneeValide = f && form.annee && existeEn(form.annee, f)
    setForm({ ...form, filiere: code, annee: anneeValide ? form.annee : '' })
  }

  function proposerTitre(nom) {
    setForm((prev) => (prev.titre ? prev : { ...prev, titre: nom.replace(/\.[^.]+$/, '') }))
  }

  function ajouter(liste) {
    const fichiers = Array.from(liste || [])
    if (fichiers.length === 0) return
    setErreur('')

    // Un PDF : il remplace tout le reste
    const unPdf = fichiers.find((f) => extension(f) === 'pdf')
    if (unPdf) {
      if (unPdf.size > TAILLE_MAX) { setErreur('Le PDF dépasse 10 Mo.'); return }
      images.forEach((i) => URL.revokeObjectURL(i.apercu))
      setImages([])
      setPdf(unPdf)
      proposerTitre(unPdf.name)
      return
    }

    // Sinon : des images, ajoutées à la suite
    const valides = []
    for (const f of fichiers) {
      if (!EXT_IMAGES.includes(extension(f))) {
        setErreur('Format non accepté. Dépose un PDF ou des images JPG, PNG, WebP.')
        continue
      }
      if (f.size > IMAGE_MAX) { setErreur(`« ${f.name} » dépasse 25 Mo.`); continue }
      const apercu = URL.createObjectURL(f)
      adresses.current.push(apercu)
      valides.push({ id: `${Date.now()}-${Math.random()}`, fichier: f, apercu })
    }
    if (valides.length === 0) return

    setPdf(null)
    setImages((courantes) => {
      const toutes = [...courantes, ...valides]
      if (toutes.length > NB_IMAGES_MAX) {
        setErreur(`${NB_IMAGES_MAX} images au maximum.`)
        return toutes.slice(0, NB_IMAGES_MAX)
      }
      return toutes
    })
    proposerTitre(valides[0].fichier.name)
  }

  function retirerImage(id) {
    setImages((courantes) => courantes.filter((i) => i.id !== id))
  }

  function deplacer(index, sens) {
    setImages((courantes) => {
      const cible = index + sens
      if (cible < 0 || cible >= courantes.length) return courantes
      const copie = [...courantes]
      ;[copie[index], copie[cible]] = [copie[cible], copie[index]]
      return copie
    })
  }

  function toutRetirer() {
    setPdf(null)
    setImages([])
    if (inputFichier.current) inputFichier.current.value = ''
  }

  function deposerFichiers(e) {
    e.preventDefault()
    setSurvol(false)
    ajouter(e.dataTransfer.files)
  }

  async function envoyer(e) {
    e.preventDefault()
    if (!pdf && images.length === 0) {
      setErreur('Choisis un fichier à déposer.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    setErreur('')
    try {
      let fichierFinal = pdf
      if (!fichierFinal && images.length === 1) {
        if (images[0].fichier.size > TAILLE_MAX) throw new Error("L'image dépasse 10 Mo.")
        fichierFinal = images[0].fichier
      }
      if (!fichierFinal) {
        // Plusieurs images : on les assemble en un seul PDF
        setEtape('assemblage')
        fichierFinal = await imagesEnPdf(images.map((i) => i.fichier), form.titre, TAILLE_MAX)
      }

      setEtape('envoi')
      const donnees = new FormData()
      Object.entries(form).forEach(([cle, valeur]) => donnees.append(cle, valeur))
      donnees.append('fichier', fichierFinal)

      // Ce type de contenu est indispensable pour un envoi de fichier :
      // sans lui, le fichier serait perdu en route.
      const r = await api.post('/documents', donnees, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      router.push(`/sujets/${r.data.document.id}`)
    } catch (err) {
      setErreur(err.message)
      setEtape('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const occupe = etape !== ''
  const aDesFichiers = pdf || images.length > 0

  return (
    <>
      <section className="bande bande-titre">
        <h1>Déposer un document</h1>
        <p>Partage un sujet, un corrigé ou un cours avec les autres étudiants.</p>
      </section>

      <div className="conteneur">
      <div className="formulaire-page">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      <form onSubmit={envoyer}>
        <h2 className="groupe-titre">Fichier</h2>
        <div className="groupe">
          <input
            ref={inputFichier}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            hidden
            onChange={(e) => { ajouter(e.target.files); e.target.value = '' }}
          />

          {!aDesFichiers && (
            <label
              className={`depot-zone${survol ? ' depot-zone-survol' : ''}`}
              onClick={() => inputFichier.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setSurvol(true) }}
              onDragLeave={() => setSurvol(false)}
              onDrop={deposerFichiers}
            >
              <Upload size={30} strokeWidth={1.75} />
              <strong>Choisis un PDF ou des images</strong>
              <span>ou glisse-les ici · tu peux en sélectionner plusieurs</span>
              <span>PDF, JPG, PNG ou WebP · 10 Mo maximum au total</span>
            </label>
          )}

          {pdf && (
            <div className="depot-fichier">
              <FileText size={26} strokeWidth={1.5} color="var(--accent-text)" />
              <div className="depot-fichier-info">
                <span className="depot-fichier-nom">{pdf.name}</span>
                <span className="depot-fichier-taille">{formaterTaille(pdf.size)}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-icon" onClick={toutRetirer} aria-label="Retirer le fichier">
                <X size={16} strokeWidth={2} />
              </button>
            </div>
          )}

          {images.length > 0 && (
            <>
              <div className="vignettes">
                {images.map((img, index) => (
                  <div key={img.id} className="vignette">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.apercu} alt={`Page ${index + 1}`} />
                    <span className="vignette-num">{index + 1}</span>
                    <button type="button" className="vignette-retirer" onClick={() => retirerImage(img.id)} aria-label={`Retirer la page ${index + 1}`}>
                      <X size={14} strokeWidth={2.4} />
                    </button>
                    <div className="vignette-actions">
                      <button type="button" onClick={() => deplacer(index, -1)} disabled={index === 0} aria-label="Avancer">
                        <ChevronLeft size={16} strokeWidth={2.4} />
                      </button>
                      <button type="button" onClick={() => deplacer(index, 1)} disabled={index === images.length - 1} aria-label="Reculer">
                        <ChevronRight size={16} strokeWidth={2.4} />
                      </button>
                    </div>
                  </div>
                ))}
                {images.length < NB_IMAGES_MAX && (
                  <button type="button" className="vignette-ajout" onClick={() => inputFichier.current?.click()}>
                    <ImagePlus size={24} strokeWidth={1.75} />
                    Ajouter
                  </button>
                )}
              </div>
              <p className="vignettes-info">
                {images.length === 1
                  ? '1 image. Ajoute les autres pages du sujet si besoin.'
                  : `${images.length} images : elles seront assemblées en un seul document, dans cet ordre.`}
                {' '}
                <button type="button" className="auth-lien" style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit' }} onClick={toutRetirer}>
                  Tout retirer
                </button>
              </p>
            </>
          )}
        </div>

        <h2 className="groupe-titre">Informations</h2>
        <div className="groupe">
          <div className="auth-form">
            <Champ
              label="Titre" icone={Pencil} required maxLength={200}
              placeholder="Ex : Examen de réseaux, session normale"
              value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })}
            />
            <div className="auth-row">
              <ChampSelect
                label="Type" icone={Tag} required
                value={form.type_document}
                onChange={(e) => setForm({ ...form, type_document: e.target.value })}
              >
                <option value="">Choisis le type</option>
                {TYPES.map((t) => <option key={t.code} value={t.code}>{t.nom}</option>)}
              </ChampSelect>
              <Champ
                label="Matière" icone={BookOpen} required maxLength={150}
                placeholder="Ex : Réseaux locaux"
                value={form.matiere}
                onChange={(e) => setForm({ ...form, matiere: e.target.value })}
              />
            </div>
          </div>
        </div>

        <h2 className="groupe-titre">Classement</h2>
        <div className="groupe">
          <div className="auth-form">
            <div className="auth-row">
              <ChampSelect
                label="Filière" icone={GraduationCap} required
                value={form.filiere}
                onChange={(e) => changerFiliere(e.target.value)}
              >
                <option value="">Choisis la filière</option>
                {filieres.map((f) => <option key={f.code} value={f.code}>{f.code}</option>)}
              </ChampSelect>
              <ChampSelect
                label="Année" icone={Calendar} required
                value={form.annee}
                onChange={(e) => setForm({ ...form, annee: e.target.value })}
              >
                <option value="">Choisis l'année</option>
                {anneesDisponibles.map((a) => <option key={a.code} value={a.code}>{a.code} · {a.nom}</option>)}
              </ChampSelect>
            </div>
            <ChampSelect
              label="Année académique (facultatif)" icone={CalendarRange}
              value={form.annee_academique}
              onChange={(e) => setForm({ ...form, annee_academique: e.target.value })}
            >
              <option value="">Non précisée</option>
              {anneesAcademiques().map((a) => <option key={a} value={a}>{a}</option>)}
            </ChampSelect>
          </div>
        </div>

        <div className="depot-envoi">
          <button type="submit" className="btn btn-primary btn-block" disabled={occupe}>
            {occupe
              ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
              : <Upload size={18} strokeWidth={2} />}
            {etape === 'assemblage' ? 'Assemblage des images…' : etape === 'envoi' ? 'Envoi en cours…' : 'Déposer le document'}
          </button>
        </div>
      </form>
      </div>
      </div>
    </>
  )
}

export default function PageDepot() {
  return (
    <PageApp>
      <FormulaireDepot />
    </PageApp>
  )
}