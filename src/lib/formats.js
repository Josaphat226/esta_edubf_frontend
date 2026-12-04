export const ANNEES = [
  { code: 'L1', nom: 'Licence 1' },
  { code: 'L2', nom: 'Licence 2' },
  { code: 'L3', nom: 'Licence 3' },
  { code: 'M1', nom: 'Master 1' },
  { code: 'M2', nom: 'Master 2' },
]

export const TYPES = [
  { code: 'sujet', nom: 'Ancien devoir' },
  { code: 'examen_bts', nom: 'Examen du BTS' },
  { code: 'examen_dts', nom: 'Examen du DTS' },
  { code: 'corrige', nom: 'Corrigé' },
  { code: 'cours', nom: 'Cours' },
  { code: 'td', nom: 'TD' },
  { code: 'tp', nom: 'TP' },
  { code: 'autre', nom: 'Autre' },
]

export const MOTIFS = [
  { code: 'illisible', nom: 'Illisible ou de mauvaise qualité' },
  { code: 'mauvais_classement', nom: 'Mal classé (filière, année ou matière)' },
  { code: 'contenu_inapproprie', nom: 'Contenu inapproprié' },
  { code: 'droit_auteur', nom: "Problème de droit d'auteur" },
  { code: 'autre', nom: 'Autre' },
]

export const nomType = (code) => TYPES.find((t) => t.code === code)?.nom || code
export const nomMotif = (code) => MOTIFS.find((m) => m.code === code)?.nom || code

// Une filière existe-t-elle dans ce cycle ? (ex. SSI : master seulement)
export const existeEn = (codeAnnee, filiere) =>
  codeAnnee.startsWith('M') ? filiere.a_master : filiere.a_licence

export function formaterTaille(octets) {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko`
  return `${(octets / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`
}

export function formaterDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formaterDateHeure(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

// "Moussa" + "Ouédraogo" → "MO"
export function initiales(prenom, nom) {
  return `${(prenom || '').charAt(0)}${(nom || '').charAt(0)}`.toUpperCase() || '?'
}

// Années académiques proposées au dépôt : 2026-2027, 2025-2026, ...
export function anneesAcademiques() {
  const debut = new Date().getFullYear()
  return Array.from({ length: 10 }, (_, i) => `${debut - i}-${debut - i + 1}`)
}