// Petits outils d'affichage pour l'administration

export const nombre = (n) => Number(n || 0).toLocaleString('fr-FR')

export function octets(n) {
  const v = Number(n || 0)
  if (v < 1024 * 1024) return `${Math.round(v / 1024)} Ko`
  if (v < 1024 * 1024 * 1024) return `${(v / 1024 / 1024).toFixed(1).replace('.', ',')} Mo`
  return `${(v / 1024 / 1024 / 1024).toFixed(2).replace('.', ',')} Go`
}

// Évolution en % entre deux périodes (null si impossible à calculer)
export function evolution(actuel, avant) {
  if (!avant) return actuel > 0 ? null : 0
  return Math.round(((actuel - avant) / avant) * 100)
}

// "2026-12-04" → "4 déc."
export function jourCourt(iso) {
  const [a, m, j] = iso.split('-').map(Number)
  return new Date(a, m - 1, j).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

// "il y a 5 min", "il y a 3 h", "hier", "12 nov."
export function ilYa(iso) {
  if (!iso) return '—'
  const secondes = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000)
  if (secondes < 60) return "à l'instant"
  if (secondes < 3600) return `il y a ${Math.floor(secondes / 60)} min`
  if (secondes < 86400) return `il y a ${Math.floor(secondes / 3600)} h`
  if (secondes < 172800) return 'hier'
  if (secondes < 86400 * 30) return `il y a ${Math.floor(secondes / 86400)} j`
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Libellés lisibles des codes enregistrés dans le journal
const ACTIONS = {
  inscription: { texte: "s'est inscrit(e)", icone: 'user-plus', ton: 'vert' },
  connexion: { texte: 's\'est connecté(e)', icone: 'log-in', ton: 'neutre' },
  depot: { texte: 'a déposé', icone: 'upload', ton: 'ambre' },
  suppression_document: { texte: 'a supprimé son document', icone: 'trash', ton: 'rouge' },
  signalement: { texte: 'a signalé', icone: 'flag', ton: 'rouge' },
  admin_connexion: { texte: "s'est connecté(e) à l'administration", icone: 'shield', ton: 'neutre' },
  admin_suspension: { texte: 'a suspendu le compte de', icone: 'ban', ton: 'rouge' },
  admin_reactivation: { texte: 'a réactivé le compte de', icone: 'check', ton: 'vert' },
  admin_suppression_compte: { texte: 'a supprimé le compte de', icone: 'trash', ton: 'rouge' },
  admin_masquage: { texte: 'a masqué', icone: 'eye-off', ton: 'ambre' },
  admin_republication: { texte: 'a republié', icone: 'eye', ton: 'vert' },
  admin_suppression_document: { texte: 'a supprimé le document', icone: 'trash', ton: 'rouge' },
   admin_signalement: { texte: 'a traité le signalement de', icone: 'flag', ton: 'ambre' },
  forum_sujet: { texte: 'a lancé la discussion', icone: 'message', ton: 'ambre' },
  forum_reponse: { texte: 'a répondu dans la discussion', icone: 'message', ton: 'neutre' },
  forum_suppression: { texte: 'a supprimé sa discussion', icone: 'trash', ton: 'rouge' },
  forum_suppression_reponse: { texte: 'a supprimé sa réponse dans', icone: 'trash', ton: 'rouge' },
  forum_signalement: { texte: 'a signalé un contenu dans', icone: 'flag', ton: 'rouge' },
  admin_forum_masquage: { texte: 'a masqué la discussion', icone: 'eye-off', ton: 'ambre' },
  admin_forum_republication: { texte: 'a republié la discussion', icone: 'eye', ton: 'vert' },
  admin_forum_epinglage: { texte: 'a épinglé la discussion', icone: 'pin', ton: 'ambre' },
  admin_forum_desepinglage: { texte: 'a désépinglé la discussion', icone: 'pin', ton: 'neutre' },
  admin_forum_verrouillage: { texte: 'a verrouillé la discussion', icone: 'lock', ton: 'ambre' },
  admin_forum_deverrouillage: { texte: 'a déverrouillé la discussion', icone: 'lock', ton: 'vert' },
  admin_forum_suppression: { texte: 'a supprimé la discussion', icone: 'trash', ton: 'rouge' },
  admin_forum_masquage_reponse: { texte: 'a masqué une réponse dans', icone: 'eye-off', ton: 'ambre' },
  admin_forum_republication_reponse: { texte: 'a republié une réponse dans', icone: 'eye', ton: 'vert' },
  admin_forum_suppression_reponse: { texte: 'a supprimé une réponse dans', icone: 'trash', ton: 'rouge' },
  admin_forum_signalement: { texte: 'a traité un signalement du forum dans', icone: 'flag', ton: 'ambre' },
}

export const ACTIONS_JOURNAL = Object.entries(ACTIONS).map(([code, a]) => ({ code, texte: a.texte }))
export const infoAction = (code) => ACTIONS[code] || { texte: code, icone: 'circle', ton: 'neutre' }

// Phrase complète pour une ligne du journal
export function phrase(e) {
  const a = infoAction(e.action)
  const qui = e.acteur_nom || (e.acteur_type === 'admin' ? 'Un administrateur' : 'Un visiteur')
  const cible = e.cible ? ` « ${e.cible} »` : ''
  if (e.action === 'inscription' || e.action === 'connexion' || e.action === 'admin_connexion') {
    return { qui, texte: a.texte, cible: e.action === 'inscription' && e.cible ? ` (${e.cible})` : '' }
  }
  return { qui, texte: a.texte, cible }
}