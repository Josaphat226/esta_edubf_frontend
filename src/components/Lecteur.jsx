'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  BookOpen, ZoomIn, ZoomOut, Maximize2, Minimize2, X, LoaderCircle, FileWarning, RotateCw, ExternalLink,
} from 'lucide-react'

const NIVEAUX = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3]
const NIVEAU_DEPART = 2 // 100 %

// ------------------------------------------------------------
// pdf.js (le lecteur PDF de Firefox) est chargé à la demande depuis
// /pdfjs/, un dossier copié automatiquement depuis node_modules
// (voir scripts/copier-pdfjs.js). Il n'est donc téléchargé que par
// ceux qui ouvrent un PDF.
// ------------------------------------------------------------
let promessePdfjs = null
function chargerPdfjs() {
  if (!promessePdfjs) {
    const adresse = '/pdfjs/pdf.mjs'
    promessePdfjs = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ adresse)
      .then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.mjs'
        return lib
      })
      .catch((err) => {
        promessePdfjs = null
        throw err
      })
  }
  return promessePdfjs
}

// Récupère le fichier en entier (avec une barre de progression). On ne laisse
// pas le lecteur le lire par morceaux : l'adresse temporaire expire vite.
async function recupererFichier(url, surProgres, signal) {
  const reponse = await fetch(url, { signal })
  if (!reponse.ok) throw new Error('Le fichier est introuvable ou le lien a expiré. Réessaie.')
  const mime = reponse.headers.get('content-type') || ''
  const total = Number(reponse.headers.get('content-length')) || 0

  if (!reponse.body || !total) {
    const donnees = await reponse.arrayBuffer()
    surProgres(1)
    return { donnees, mime }
  }

  const lecteur = reponse.body.getReader()
  const morceaux = []
  let recu = 0
  for (;;) {
    const { done, value } = await lecteur.read()
    if (done) break
    morceaux.push(value)
    recu += value.length
    surProgres(Math.min(1, recu / total))
  }
  const octets = new Uint8Array(recu)
  let position = 0
  for (const m of morceaux) {
    octets.set(m, position)
    position += m.length
  }
  return { donnees: octets.buffer, mime }
}

// ------------------------------------------------------------
// Une page de PDF. Elle ne se dessine que lorsqu'elle est (presque) à
// l'écran, et se vide quand elle s'éloigne : indispensable sur téléphone,
// où la mémoire est limitée.
// ------------------------------------------------------------
function PagePdf({ pdf, numero, largeur, ratio, racine }) {
  const feuille = useRef(null)
  const canvas = useRef(null)
  const [visible, setVisible] = useState(numero <= 2)
  const [hauteur, setHauteur] = useState(null)

  useEffect(() => {
    const element = feuille.current
    if (!element) return
    const observateur = new IntersectionObserver(
      ([entree]) => setVisible(entree.isIntersecting),
      { root: racine.current, rootMargin: '900px 0px' }
    )
    observateur.observe(element)
    return () => observateur.disconnect()
  }, [racine])

  useEffect(() => {
    const toile = canvas.current
    if (!toile) return
    if (!visible || largeur <= 0) {
      toile.width = 0
      toile.height = 0
      return
    }

    let annule = false
    let tache = null
    ;(async () => {
      try {
        const page = await pdf.getPage(numero)
        if (annule) return
        const base = page.getViewport({ scale: 1 })
        const echelle = largeur / base.width
        const densite = Math.min(window.devicePixelRatio || 1, 2)
        const vue = page.getViewport({ scale: echelle * densite })
        toile.width = Math.floor(vue.width)
        toile.height = Math.floor(vue.height)
        setHauteur((largeur * base.height) / base.width)
        tache = page.render({ canvas: toile, canvasContext: toile.getContext('2d'), viewport: vue })
        await tache.promise
      } catch {
        // Dessin interrompu (zoom, défilement rapide) : rien à faire
      }
    })()

    return () => {
      annule = true
      if (tache) tache.cancel()
    }
  }, [visible, largeur, pdf, numero])

  return (
    <div
      ref={feuille}
      className="lecteur-feuille"
      data-page={numero}
      style={{ width: largeur, height: hauteur ?? largeur * ratio }}
    >
      <canvas ref={canvas} />
    </div>
  )
}

function VuePdf({ donnees, largeur, racine, surPret, surErreur }) {
  const [pdf, setPdf] = useState(null)
  const [ratio, setRatio] = useState(1.414)

  useEffect(() => {
    let annule = false
    let tache = null

    chargerPdfjs()
      .then(async (lib) => {
        // slice(0) : pdf.js « consomme » les données qu'on lui donne
        tache = lib.getDocument({ data: new Uint8Array(donnees.slice(0)) })
        const document = await tache.promise
        if (annule) return
        const premiere = await document.getPage(1)
        const vue = premiere.getViewport({ scale: 1 })
        if (annule) return
        setRatio(vue.height / vue.width)
        setPdf(document)
        surPret(document.numPages)
      })
      .catch((err) => {
        if (!annule) surErreur('Ce PDF ne peut pas être affiché ici.', err?.message || String(err))
      })

    return () => {
      annule = true
      if (tache) tache.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donnees])

  if (!pdf) return null
  return (
    <>
      {Array.from({ length: pdf.numPages }, (_, i) => (
        <PagePdf key={i + 1} pdf={pdf} numero={i + 1} largeur={largeur} ratio={ratio} racine={racine} />
      ))}
    </>
  )
}

// ------------------------------------------------------------
// Le lecteur complet.
//   ouvert / surOuvrir / surFermer : le parent décide quand il est ouvert
//   chargerUrl : fonction qui renvoie { url, type_fichier }
// ------------------------------------------------------------
export default function Lecteur({ ouvert, surOuvrir, surFermer, chargerUrl, titre = 'Document' }) {
  const [contenu, setContenu] = useState(null) // { type: 'pdf', donnees } ou { type: 'image', src }
  const [pret, setPret] = useState(false)
  const [progres, setProgres] = useState(0)
  const [erreur, setErreur] = useState('')
  const [detail, setDetail] = useState('') // cause technique de l'erreur (utile pour comprendre)
  const [tentative, setTentative] = useState(0)
  const [niveau, setNiveau] = useState(NIVEAU_DEPART)
  const [plein, setPlein] = useState(false)
  const [pages, setPages] = useState(0)
  const [pageCourante, setPageCourante] = useState(1)
  const [largeurZone, setLargeurZone] = useState(0)

  const zone = useRef(null)
  const chargerRef = useRef(chargerUrl)
  const imageur = useRef(0)

  useEffect(() => { chargerRef.current = chargerUrl })

  // ----- Chargement du fichier à l'ouverture -----
  useEffect(() => {
    if (!ouvert) return
    let annule = false
    let adresseLocale = null
    const controle = new AbortController()

    setContenu(null)
    setPret(false)
    setErreur('')
    setDetail('')
    setProgres(0)
    setPages(0)
    setPageCourante(1)
    setNiveau(NIVEAU_DEPART)

    ;(async () => {
      try {
        const { url, type_fichier: type } = await chargerRef.current()
        if (annule) return
        try {
          const { donnees, mime } = await recupererFichier(url, (p) => { if (!annule) setProgres(p) }, controle.signal)
          if (annule) return
          if (type === 'pdf') {
            setContenu({ type: 'pdf', donnees })
          } else {
            adresseLocale = URL.createObjectURL(new Blob([donnees], { type: mime || 'image/jpeg' }))
            setContenu({ type: 'image', src: adresseLocale })
          }
        } catch (err) {
          if (annule) return
          // Pour une image, on peut afficher l'adresse directement
          if (type === 'image') setContenu({ type: 'image', src: url })
          else throw err
        }
      } catch (err) {
        if (!annule) {
          setErreur('Impossible de charger le document.')
          setDetail(err.message || '')
        }
      }
    })()

    return () => {
      annule = true
      controle.abort()
      if (adresseLocale) URL.revokeObjectURL(adresseLocale)
    }
  }, [ouvert, tentative])

  // ----- Largeur disponible (suit la taille de la fenêtre) -----
  useEffect(() => {
    const element = zone.current
    if (!ouvert || !element) return
    const mesurer = () => setLargeurZone(element.clientWidth)
    mesurer()
    const observateur = new ResizeObserver(mesurer)
    observateur.observe(element)
    return () => observateur.disconnect()
  }, [ouvert])

  // ----- Plein écran : Échap pour sortir, pas de défilement derrière -----
  useEffect(() => {
    if (!plein) return
    const surTouche = (e) => { if (e.key === 'Escape') setPlein(false) }
    document.addEventListener('keydown', surTouche)
    const avant = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', surTouche)
      document.body.style.overflow = avant
    }
  }, [plein])

  // ----- Numéro de la page affichée -----
  const surDefilement = useCallback(() => {
    if (imageur.current) return
    imageur.current = requestAnimationFrame(() => {
      imageur.current = 0
      const element = zone.current
      if (!element) return
      const repere = element.getBoundingClientRect().top + element.clientHeight * 0.35
      let courante = 1
      for (const f of element.querySelectorAll('[data-page]')) {
        if (f.getBoundingClientRect().top <= repere) courante = Number(f.dataset.page)
        else break
      }
      setPageCourante(courante)
    })
  }, [])

  // Plan B : si notre lecteur n'arrive pas à afficher le PDF, le navigateur
  // l'ouvre avec son propre lecteur dans un nouvel onglet.
  function ouvrirDansUnOnglet() {
    if (contenu?.type !== 'pdf') return
    const adresse = URL.createObjectURL(new Blob([contenu.donnees], { type: 'application/pdf' }))
    window.open(adresse, '_blank')
  }

  function fermer() {
    setPlein(false)
    surFermer()
  }

  // ----- Lecteur fermé : un grand bouton -----
  if (!ouvert) {
    return (
      <section id="lecteur" className="lecteur">
        <div className="lecteur-ferme">
          <BookOpen size={30} strokeWidth={1.5} color="var(--accent-text)" />
          <h2>Lire le document</h2>
          <p>Il s'ouvre ici, sans quitter la page. Le fichier n'est chargé que lorsque tu appuies sur Lire.</p>
          <button type="button" className="btn btn-primary" onClick={surOuvrir}>
            <BookOpen size={18} strokeWidth={2} />
            Lire
          </button>
        </div>
      </section>
    )
  }

  const zoom = NIVEAUX[niveau]
  const marge = largeurZone < 560 ? 20 : 36
  const largeurPage = Math.max(200, Math.min(largeurZone - marge, 900)) * zoom
  const enChargement = !pret && !erreur
  const estPdf = contenu?.type === 'pdf'

  return (
    <section id="lecteur" className={`lecteur${plein ? ' lecteur-plein' : ''}`}>
      <div className="lecteur-barre">
        <div className="lecteur-groupe">
          <span className="lecteur-page">
            {estPdf && pret ? `Page ${pageCourante} / ${pages}` : contenu?.type === 'image' ? 'Image' : ''}
          </span>
        </div>

        <div className="lecteur-groupe">
          <button
            type="button" className="btn btn-quiet btn-icon"
            onClick={() => setNiveau((n) => Math.max(0, n - 1))} disabled={niveau === 0}
            aria-label="Zoom arrière"
          >
            <ZoomOut size={18} strokeWidth={1.75} />
          </button>
          <span className="lecteur-zoom">{Math.round(zoom * 100)} %</span>
          <button
            type="button" className="btn btn-quiet btn-icon"
            onClick={() => setNiveau((n) => Math.min(NIVEAUX.length - 1, n + 1))} disabled={niveau === NIVEAUX.length - 1}
            aria-label="Zoom avant"
          >
            <ZoomIn size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="lecteur-groupe">
          <button
            type="button" className="btn btn-quiet btn-icon"
            onClick={() => setPlein((v) => !v)}
            aria-label={plein ? 'Quitter le plein écran' : 'Plein écran'}
          >
            {plein ? <Minimize2 size={18} strokeWidth={1.75} /> : <Maximize2 size={18} strokeWidth={1.75} />}
          </button>
          <button type="button" className="btn btn-quiet btn-icon" onClick={fermer} aria-label="Fermer le lecteur">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div ref={zone} className="lecteur-zone" onScroll={surDefilement}>
        {contenu && !erreur && (
          <div className="lecteur-pages">
            {contenu.type === 'pdf' ? (
              <VuePdf
                donnees={contenu.donnees}
                largeur={largeurPage}
                racine={zone}
                surPret={(n) => { setPages(n); setPret(true) }}
                surErreur={(m, d) => { setErreur(m); setDetail(d || '') }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="lecteur-image"
                src={contenu.src}
                alt={titre}
                style={{ width: largeurPage }}
                onLoad={() => setPret(true)}
                onError={() => setErreur("Impossible d'afficher cette image. Utilise le bouton Télécharger.")}
              />
            )}
          </div>
        )}

        {enChargement && (
          <div className="lecteur-etat">
            <LoaderCircle size={28} strokeWidth={1.75} className="tourne" />
            {contenu ? (
              <span>Préparation de la lecture…</span>
            ) : (
              <>
                <span>Chargement du document…</span>
                <div className="lecteur-progres"><span style={{ width: `${Math.round(progres * 100)}%` }} /></div>
              </>
            )}
          </div>
        )}

        {erreur && (
          <div className="lecteur-etat">
            <FileWarning size={30} strokeWidth={1.5} />
            <span>{erreur}</span>
            {detail && <small className="lecteur-detail">{detail}</small>}
            <div className="lecteur-etat-actions">
              <button type="button" className="btn btn-verre btn-sm" onClick={() => setTentative((t) => t + 1)}>
                <RotateCw size={16} strokeWidth={2} />
                Réessayer
              </button>
              {estPdf && (
                <button type="button" className="btn btn-primary btn-sm" onClick={ouvrirDansUnOnglet}>
                  <ExternalLink size={16} strokeWidth={2} />
                  Ouvrir le PDF
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}