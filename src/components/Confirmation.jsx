'use client'

import { LoaderCircle } from 'lucide-react'
import Feuille from '@/components/Feuille'

// Demande de confirmation avant une action délicate (suppression, etc.).
export default function Confirmation({
  ouverte, titre, texte, libelle = 'Confirmer', danger = false, occupe = false, onConfirmer, onAnnuler,
}) {
  return (
    <Feuille ouverte={ouverte} onFermer={occupe ? () => {} : onAnnuler} titre={titre}>
      <p className="feuille-texte">{texte}</p>
      <div className="feuille-actions">
        <button type="button" className="btn btn-secondary" onClick={onAnnuler} disabled={occupe}>
          Annuler
        </button>
        <button
          type="button"
          className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
          onClick={onConfirmer}
          disabled={occupe}
        >
          {occupe && <LoaderCircle size={18} strokeWidth={2} className="tourne" />}
          {libelle}
        </button>
      </div>
    </Feuille>
  )
}