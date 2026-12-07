// Aides pour la saisie des matières (mêmes règles que sur le serveur).

// "Électronique analogique - 2" et "electronique analogique 2" → même clé
export function normaliser(texte) {
  return String(texte || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Nombre de lettres à changer pour passer de a à b (détecte les fautes de frappe)
function distance(a, b) {
  const prec = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let diag = prec[0]
    prec[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prec[j]
      prec[j] = Math.min(prec[j] + 1, prec[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1))
      diag = temp
    }
  }
  return prec[b.length]
}

// La matière de la liste qui ressemble le plus à la saisie (ou null).
// Ex. « Algoritmique » → « Algorithmique »
export function meilleureProposition(saisie, matieres) {
  const cle = normaliser(saisie)
  if (cle.length < 4) return null
  let meilleure = null
  let ecart = Infinity
  for (const m of matieres) {
    const d = distance(cle, normaliser(m.nom))
    if (d < ecart) { ecart = d; meilleure = m }
  }
  const tolerance = Math.max(2, Math.floor(cle.length * 0.2))
  return meilleure && ecart > 0 && ecart <= tolerance ? meilleure : null
}

