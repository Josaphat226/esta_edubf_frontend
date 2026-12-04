'use client'

import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Champ de saisie avec icône. mdp={true} ajoute le bouton afficher/masquer.
export function Champ({ label, icone: Icone, type = 'text', mdp = false, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const typeFinal = mdp ? (visible ? 'text' : 'password') : type

  return (
    <div className="champ-groupe">
      <label htmlFor={id} className="champ-label">{label}</label>
      <div className="champ">
        {Icone && (
          <span className="champ-icone">
            <Icone size={18} strokeWidth={1.75} />
          </span>
        )}
        <input id={id} type={typeFinal} className={mdp ? 'avec-oeil' : undefined} {...props} />
        {mdp && (
          <button
            type="button"
            className="champ-oeil"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {visible ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
          </button>
        )}
      </div>
    </div>
  )
}

// Liste déroulante avec icône. Les <option> se mettent dans les enfants.
export function ChampSelect({ label, icone: Icone, children, ...props }) {
  const id = useId()

  return (
    <div className="champ-groupe">
      <label htmlFor={id} className="champ-label">{label}</label>
      <div className="champ">
        {Icone && (
          <span className="champ-icone">
            <Icone size={18} strokeWidth={1.75} />
          </span>
        )}
        <select id={id} {...props}>{children}</select>
      </div>
    </div>
  )
}