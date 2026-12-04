'use client'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

// Fenêtre superposée : au centre sur ordinateur, panneau du bas sur téléphone.
// Se ferme avec la touche Échap, la croix ou un clic à côté.
export default function Feuille({ ouverte, onFermer, titre, large = false, children }) {
  useEffect(() => {
    if (!ouverte) return
    const surTouche = (e) => { if (e.key === 'Escape') onFermer() }
    document.addEventListener('keydown', surTouche)
    const avant = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', surTouche)
      document.body.style.overflow = avant
    }
  }, [ouverte, onFermer])

  if (!ouverte) return null

  // Affichée directement dans <body> : ainsi elle passe toujours au-dessus
  // de la barre du haut et de la barre d'onglets.
  return createPortal(
    <div className="feuille-fond" onMouseDown={(e) => { if (e.target === e.currentTarget) onFermer() }}>
      <div className={`feuille${large ? ' feuille-large' : ''}`} role="dialog" aria-modal="true" aria-label={titre}>
        <div className="feuille-tete">
          <h2 className="feuille-titre">{titre}</h2>
          <button type="button" className="btn btn-secondary btn-icon" onClick={onFermer} aria-label="Fermer">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="feuille-corps">{children}</div>
      </div>
    </div>,
    document.body
  )
}