'use client'

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, BarChart3, FileText, Flag, Users, ScrollText, MessagesSquare,
  Menu, X, Search, LogOut, ExternalLink,
} from 'lucide-react'
import { api } from '@/lib/api'
import { initiales } from '@/lib/formats'

const ContexteAdmin = createContext(null)
export const useAdmin = () => useContext(ContexteAdmin)

const MENU = [
  {
    titre: 'Général',
    liens: [
      { href: '/admin', label: 'Tableau de bord', icone: LayoutDashboard, exact: true },
      { href: '/admin/statistiques', label: 'Statistiques', icone: BarChart3 },
      { href: '/admin/documents', label: 'Documents', icone: FileText },
      { href: '/admin/signalements', label: 'Signalements', icone: Flag, badge: 'documents' },
      { href: '/admin/forum', label: 'Forum', icone: MessagesSquare, badge: 'forum' },
    ],
  },
  {
    titre: 'Gestion',
    liens: [
      { href: '/admin/etudiants', label: 'Étudiants', icone: Users },
      { href: '/admin/journal', label: "Journal d'activité", icone: ScrollText },
    ],
  },
]

// Cadre commun à toutes les pages de l'administration :
// barre latérale sombre, barre du haut, vérification de la connexion admin.
export default function AdminShell({ children }) {
  const router = useRouter()
  const chemin = usePathname()
  const [admin, setAdmin] = useState(null)
  const [stats, setStats] = useState(null)
    const [statsForum, setStatsForum] = useState(null)

  const [ouvert, setOuvert] = useState(false)
  const [recherche, setRecherche] = useState('')

  // Seuls les admins connectés restent ici
  useEffect(() => {
    api.get('/admin/me')
      .then((r) => { if (r.data.admin) setAdmin(r.data.admin); else router.replace('/admin/connexion') })
      .catch(() => router.replace('/admin/connexion'))
  }, [router])

  const actualiserStats = useCallback(() => {
    api.get('/admin/stats').then((r) => setStats(r.data.stats)).catch(() => {})
    api.get('/admin/forum/stats').then((r) => setStatsForum(r.data.stats)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!admin) return
    actualiserStats()
    const minuteur = setInterval(actualiserStats, 60000)
    return () => clearInterval(minuteur)
  }, [admin, actualiserStats])

  // Le menu mobile se referme quand on change de page
  useEffect(() => { setOuvert(false) }, [chemin])

  async function sortir() {
    await api.post('/admin/logout').catch(() => {})
    router.push('/admin/connexion')
  }

  function chercher(e) {
    e.preventDefault()
    const q = recherche.trim()
    router.push(q ? `/admin/etudiants?q=${encodeURIComponent(q)}` : '/admin/etudiants')
    setRecherche('')
  }

  if (!admin) return <div className="ad-attente">Chargement…</div>
  const badges = {
    documents: stats?.signalements_en_attente || 0,
    forum: statsForum?.signalements_en_attente || 0,
  }
  const [prenom = '', ...reste] = (admin.nom || 'Admin').split(' ')

  return (
       <ContexteAdmin.Provider value={{ admin, stats, statsForum, actualiserStats }}>
      <div className="ad">
        {ouvert && <div className="ad-voile" onClick={() => setOuvert(false)} />}

        <aside className={`ad-lateral${ouvert ? ' ad-lateral-ouvert' : ''}`} aria-label="Menu de l'administration">
          <div className="ad-marque">
            <span className="ad-marque-nom">EduBF <em>ESTA</em></span>
            <span className="ad-marque-tag">Administration</span>
            <button type="button" className="ad-fermer" onClick={() => setOuvert(false)} aria-label="Fermer le menu">
              <X size={20} strokeWidth={1.75} />
            </button>
          </div>

          <nav className="ad-menu">
            {MENU.map((groupe) => (
              <div key={groupe.titre} className="ad-groupe">
                <p className="ad-groupe-titre">{groupe.titre}</p>
                {groupe.liens.map((l) => {
                  const actif = l.exact ? chemin === l.href : chemin.startsWith(l.href)
                  const Icone = l.icone
                  return (
                    <Link key={l.href} href={l.href} className={`ad-lien${actif ? ' ad-lien-actif' : ''}`}
                      aria-current={actif ? 'page' : undefined}>
                      <Icone size={19} strokeWidth={1.75} />
                      <span>{l.label}</span>
                                          {l.badge && badges[l.badge] > 0 && <b className="ad-badge">{badges[l.badge]}</b>}
                    </Link>
                  )
                })}
              </div>
            ))}
          </nav>

          <div className="ad-bas">
            <Link href="/sujets" className="ad-lien">
              <ExternalLink size={19} strokeWidth={1.75} />
              <span>Voir le site</span>
            </Link>
            <button type="button" className="ad-lien" onClick={sortir}>
              <LogOut size={19} strokeWidth={1.75} />
              <span>Déconnexion</span>
            </button>
          </div>
        </aside>

        <div className="ad-corps">
          <header className="ad-haut">
            <button type="button" className="ad-burger" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu">
              <Menu size={22} strokeWidth={1.75} />
            </button>

            <form className="ad-recherche" onSubmit={chercher} role="search">
              <Search size={18} strokeWidth={1.75} />
              <input
                type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)}
                placeholder="Chercher un étudiant (nom, e-mail, matricule)…"
                aria-label="Chercher un étudiant"
              />
            </form>

            <div className="ad-qui">
              <span className="ad-avatar">{initiales(prenom, reste.join(' '))}</span>
              <span className="ad-qui-texte">
                <b>{admin.nom}</b>
                <small>Administrateur</small>
              </span>
            </div>
          </header>

          <main className="ad-contenu">{children}</main>
        </div>
      </div>
    </ContexteAdmin.Provider>
  )
}

// En-tête de page : titre, sous-titre, boutons à droite
export function EnteteAdmin({ titre, sousTitre, children }) {
  return (
    <div className="ad-entete">
      <div>
        <h1>{titre}</h1>
        {sousTitre && <p>{sousTitre}</p>}
      </div>
      {children && <div className="ad-entete-actions">{children}</div>}
    </div>
  )
}

// Cadre blanc d'un bloc (graphique, liste...)
export function Carte({ titre, sousTitre, droite, children, className = '' }) {
  return (
    <section className={`ad-carte ${className}`}>
      {(titre || droite) && (
        <div className="ad-carte-tete">
          <div>
            {titre && <h2>{titre}</h2>}
            {sousTitre && <p>{sousTitre}</p>}
          </div>
          {droite}
        </div>
      )}
      {children}
    </section>
  )
}