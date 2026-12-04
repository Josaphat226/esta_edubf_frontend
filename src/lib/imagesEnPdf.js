// Assemble plusieurs images en UN seul PDF, directement dans le navigateur.
// Chaque image devient une page, dans l'ordre choisi.

function chargerImage(fichier) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(fichier)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); ok(img) }
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error(`Impossible de lire « ${fichier.name} ».`)) }
    img.src = url
  })
}

// Réduit l'image si besoin et la convertit en JPEG
async function versJpeg(fichier, coteMax, qualite) {
  const img = await chargerImage(fichier)
  const echelle = Math.min(1, coteMax / Math.max(img.naturalWidth, img.naturalHeight))
  const largeur = Math.max(1, Math.round(img.naturalWidth * echelle))
  const hauteur = Math.max(1, Math.round(img.naturalHeight * echelle))

  const canvas = document.createElement('canvas')
  canvas.width = largeur
  canvas.height = hauteur
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#FFFFFF' // fond blanc pour les PNG transparents
  ctx.fillRect(0, 0, largeur, hauteur)
  ctx.drawImage(img, 0, 0, largeur, hauteur)

  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', qualite))
  if (!blob) throw new Error(`Impossible de traiter « ${fichier.name} ».`)
  return { octets: new Uint8Array(await blob.arrayBuffer()), largeur, hauteur }
}

// Si le PDF est trop lourd, on recommence avec des images un peu plus légères.
const ESSAIS = [
  { cote: 2000, qualite: 0.85 },
  { cote: 1600, qualite: 0.72 },
  { cote: 1300, qualite: 0.6 },
  { cote: 1000, qualite: 0.5 },
]

export async function imagesEnPdf(fichiers, titre, tailleMax) {
  const { PDFDocument } = await import('pdf-lib')

  for (const essai of ESSAIS) {
    const pdf = await PDFDocument.create()
    for (const fichier of fichiers) {
      const { octets, largeur, hauteur } = await versJpeg(fichier, essai.cote, essai.qualite)
      const image = await pdf.embedJpg(octets)
      // Page de 595 points de large (format A4), hauteur proportionnelle
      const l = 595
      const h = Math.round((595 * hauteur) / largeur)
      const page = pdf.addPage([l, h])
      page.drawImage(image, { x: 0, y: 0, width: l, height: h })
    }
    pdf.setTitle(titre || 'Document')
    const octets = await pdf.save()
    if (octets.length <= tailleMax) {
      return new File([octets], 'document.pdf', { type: 'application/pdf' })
    }
  }
  throw new Error('Les images sont trop lourdes, même après réduction. Retire-en quelques-unes.')
}