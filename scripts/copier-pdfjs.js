// Copie les fichiers du lecteur PDF (pdf.js) vers public/pdfjs/ pour que le
// site puisse les servir. S'exécute automatiquement après "npm install".
const fs = require('fs')
const path = require('path')

const racine = path.join(__dirname, '..')
const source = path.join(racine, 'node_modules', 'pdfjs-dist')
const cible = path.join(racine, 'public', 'pdfjs')

if (!fs.existsSync(source)) {
  console.log("pdfjs-dist n'est pas installé : lance  npm install pdfjs-dist")
  process.exit(0)
}

// On préfère la version "legacy" (compatible avec les anciens téléphones),
// puis la version normale. Pour chaque fichier, on essaie la variante
// compressée (.min) puis la variante complète.
const dossiers = [path.join(source, 'legacy', 'build'), path.join(source, 'build')]
const fichiers = [
  { nom: 'pdf.mjs', candidats: ['pdf.min.mjs', 'pdf.mjs'] },
  { nom: 'pdf.worker.mjs', candidats: ['pdf.worker.min.mjs', 'pdf.worker.mjs'] },
]

fs.mkdirSync(cible, { recursive: true })

for (const { nom, candidats } of fichiers) {
  let copie = false
  for (const dossier of dossiers) {
    for (const candidat of candidats) {
      const chemin = path.join(dossier, candidat)
      if (!copie && fs.existsSync(chemin)) {
        fs.copyFileSync(chemin, path.join(cible, nom))
        console.log(`pdfjs : ${path.relative(racine, chemin)} -> public/pdfjs/${nom}`)
        copie = true
      }
    }
  }
  if (!copie) {
    console.error(`pdfjs : fichier introuvable pour ${nom}`)
    process.exitCode = 1
  }
}