'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Library, Upload, LogOut, UserRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { initiales } from '@/lib/formats'
import Logo from '@/components/Logo'

export default function Navbar() {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [menu, setMenu] = useState(false)

  // Le menu se referme quand on change de page ou qu'on appuie sur Échap
  useEffect(() => { setMenu(false) }, [pathname])
  useEffect(() => {
    if (!menu) return
    const surTouche = (e) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('keydown', surTouche)
    return () => document.removeEventListener('keydown', surTouche)
  }, [menu])

  async function sortir() {
    setMenu(false)
    await logout()
    router.push('/connexion')
  }

  const surListe = pathname === '/sujets' || (pathname.startsWith('/sujets/') && pathname !== '/sujets/deposer')
  const surDepot = pathname === '/sujets/deposer'
  const lettres = user ? initiales(user.prenom, user.nom) : ''

  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <Logo href="/sujets" />

          <nav className="nav-liens" aria-label="Navigation principale">
            <Link href="/sujets" className={`nav-lien${surListe ? ' nav-lien-actif' : ''}`}>Sujets</Link>
            <Link href="/sujets/deposer" className={`nav-lien${surDepot ? ' nav-lien-actif' : ''}`}>Déposer</Link>
          </nav>

          <div className="nav-droite">
            {user && <span className="nav-nom">{user.prenom}</span>}
            <button
              type="button"
              className="avatar"
              onClick={() => setMenu((v) => !v)}
              aria-expanded={menu}
              aria-label="Mon compte"
            >
              {lettres}
            </button>
          </div>
        </div>
      </header>

      {/* Barre du bas : uniquement sur téléphone */}
      <nav className="onglets" aria-label="Navigation principale">
        <Link href="/sujets" className={`onglet${surListe ? ' onglet-actif' : ''}`}>
          <Library size={22} strokeWidth={1.75} />
          Sujets
        </Link>
        <Link href="/sujets/deposer" className={`onglet${surDepot ? ' onglet-actif' : ''}`}>
          <Upload size={22} strokeWidth={1.75} />
          Déposer
        </Link>
        <button type="button" className={`onglet${menu ? ' onglet-actif' : ''}`} onClick={() => setMenu((v) => !v)}>
          <UserRound size={22} strokeWidth={1.75} />
          Compte
        </button>
      </nav>

      {menu && user && (
        <>
          <div className="menu-fond" onClick={() => setMenu(false)} />
          <div className="menu-compte" role="dialog" aria-label="Mon compte">
            <div className="menu-identite">
              <span className="avatar">{lettres}</span>
              <div>
                <strong>{user.prenom} {user.nom}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <div className="menu-infos">
              <div><span>Filière</span><b>{user.filiere} · {user.annee}</b></div>
              <div><span>Matricule</span><b>{user.matricule}</b></div>
            </div>
            <button type="button" className="menu-action" onClick={sortir}>
              <LogOut size={18} strokeWidth={1.75} />
              Se déconnecter
            </button>
          </div>
        </>
      )}
    </>
  )
}