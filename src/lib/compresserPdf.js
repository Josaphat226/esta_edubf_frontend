// Allège un PDF directement dans le navigateur, avant l'envoi :
// chaque page est redessinée en image JPEG plus légère, puis les pages sont
// réassemblées en un nouveau PDF. Si le résultat n'est pas plus petit que
// l'original, on garde l'original.
//
// Attention : le texte du PDF devient une image (il n'est plus sélectionnable).

let promessePdfjs = null

function chargerPdfjs() {
  if (!promessePdfjs) {
    // Même dossier /pdfjs/ que le lecteur de documents
    const adresse = '/pdfjs/pdf.mjs'
    promessePdfjs = import(/* webpackIgnore: true */ /* turbopackIgnore: true */ adresse)
      .then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.mjs'
        return lib
      })
      .catch((err) => { promessePdfjs = null; throw err })
  }
  return promessePdfjs
}

// Du plus fidèle au plus léger
const NIVEAUX = [
  { largeur: 1240, qualite: 0.72 },
  { largeur: 1000, qualite: 0.6 },
  { largeur: 800, qualite: 0.5 },
]
const PAGES_MAX = 80

async function reconstruire(pdfjsDoc, PDFDocument, niveau, titre, progression) {
  const sortie = await PDFDocument.create()
  const nb = Math.min(pdfjsDoc.numPages, PAGES_MAX)

  for (let numero = 1; numero <= nb; numero++) {
    const page = await pdfjsDoc.getPage(numero)
    const base = page.getViewport({ scale: 1 })
    const echelle = Math.min(3, niveau.largeur / base.width)
    const vue = page.getViewport({ scale: echelle })

    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(vue.width))
    canvas.height = Math.max(1, Math.round(vue.height))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvasContext: ctx, viewport: vue }).promise

    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', niveau.qualite))
    canvas.width = 0 // libère la mémoire
    if (!blob) throw new Error('Compression impossible.')
    const image = await sortie.embedJpg(new Uint8Array(await blob.arrayBuffer()))

    // La page garde ses dimensions d'origine (en points PDF)
    const p = sortie.addPage([base.width, base.height])
    p.drawImage(image, { x: 0, y: 0, width: base.width, height: base.height })
    page.cleanup()
    if (progression) progression(numero, nb)
  }
  sortie.setTitle(titre || 'Document')
  return sortie.save()
}

// Retourne { fichier, avant, apres, allege }
export async function compresserPdf(fichier, titre, progression) {
  const avant = fichier.size
  const [pdfjs, { PDFDocument }] = await Promise.all([chargerPdfjs(), import('pdf-lib')])

  let tache
  let doc
  try {
    tache = pdfjs.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()) })
    doc = await tache.promise
  } catch {
    // PDF protégé ou abîmé : on l'envoie tel quel
    return { fichier, avant, apres: avant, allege: false }
  }

  try {
    if (doc.numPages > PAGES_MAX) return { fichier, avant, apres: avant, allege: false }

    for (const niveau of NIVEAUX) {
      const octets = await reconstruire(doc, PDFDocument, niveau, titre, progression)
      if (octets.length < avant) {
        const nouveau = new File([octets], 'document.pdf', { type: 'application/pdf' })
        return { fichier: nouveau, avant, apres: octets.length, allege: true }
      }
    }
    return { fichier, avant, apres: avant, allege: false }
  } finally {
    // Libère la mémoire. Selon la version de pdf.js, c'est la tâche ou le document
    // qui sait le faire : on essaie, sans jamais faire échouer le dépôt.
    try {
      if (tache && typeof tache.destroy === 'function') await tache.destroy()
      else if (doc && typeof doc.destroy === 'function') await doc.destroy()
    } catch { /* sans importance */ }
  }
}