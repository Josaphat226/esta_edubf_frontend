import { initiales } from '@/lib/formats'

export const CATEGORIES = [
  { code: 'general', nom: 'Général' },
  { code: 'question', nom: 'Question de cours' },
  { code: 'orientation', nom: 'Orientation' },
  { code: 'stages', nom: 'Stages & emploi' },
  { code: 'campus', nom: 'Vie du campus' },
]

export const MOTIFS_FORUM = [
  { code: 'insulte', nom: 'Insulte ou propos blessants' },
  { code: 'hors_sujet', nom: 'Hors sujet' },
  { code: 'spam', nom: 'Spam ou publicité' },
  { code: 'contenu_inapproprie', nom: 'Contenu inapproprié' },
  { code: 'fuite_examen', nom: "Fuite d'examen en cours" },
  { code: 'autre', nom: 'Autre' },
]

export const nomCategorie = (code) => CATEGORIES.find((c) => c.code === code)?.nom || code

// "Moussa Ouédraogo" ou "Compte supprimé"
export const nomAuteur = (a) => (a ? `${a.prenom} ${a.nom}` : 'Compte supprimé')

// "SSI · L2"
export const classeAuteur = (a) => (a ? `${a.filiere} · ${a.annee}` : '')

export const lettresAuteur = (a) => (a ? initiales(a.prenom, a.nom) : '?')

// "à l'instant", "il y a 5 min", "il y a 3 h", "il y a 2 j", puis la date
export function depuis(iso) {
  if (!iso) return ''
  const secondes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (secondes < 60) return "à l'instant"
  const minutes = Math.round(secondes / 60)
  if (minutes < 60) return `il y a ${minutes} min`
  const heures = Math.round(minutes / 60)
  if (heures < 24) return `il y a ${heures} h`
  const jours = Math.round(heures / 24)
  if (jours < 8) return `il y a ${jours} j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}