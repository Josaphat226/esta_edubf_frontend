'use client'

import { useId, useMemo, useRef, useState } from 'react'
import { BookOpen, ChevronDown } from 'lucide-react'
import { normaliser, meilleureProposition } from '@/lib/matieres'

// Champ « Matière » : on peut taper librement, et une liste de suggestions
// (selon les filières et l'année choisies) aide à ne pas se tromper.
// matieres : [{ nom }]
export default function ChampMatiere({ label = 'Matière', value, onChange, matieres, ...props }) {
  const id = useId()
  const liste = `${id}-liste`
  const [ouvert, setOuvert] = useState(false)
  const [actif, setActif] = useState(-1)
  const champ = useRef(null)

  const cle = normaliser(value)
  const exacte = useMemo(() => matieres.find((m) => normaliser(m.nom) === cle) || null, [matieres, cle])

  // Les suggestions qui contiennent ce qui est tapé (toutes, si le champ est vide)
  const filtrees = useMemo(
    () => (cle ? matieres.filter((m) => normaliser(m.nom).includes(cle)) : matieres),
    [matieres, cle]
  )
  const proposition = useMemo(
    () => (!exacte && filtrees.length === 0 ? meilleureProposition(value, matieres) : null),
    [exacte, filtrees.length, value, matieres]
  )

  function choisir(m) {
    onChange(m.nom)
    setOuvert(false)
    setActif(-1)
  }

  function surTouche(e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOuvert(true)
      setActif((i) => Math.min(filtrees.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActif((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter' && ouvert && actif >= 0 && filtrees[actif]) {
      e.preventDefault() // ne pas envoyer le formulaire
      choisir(filtrees[actif])
    } else if (e.key === 'Escape') {
      setOuvert(false)
    }
  }

  // En quittant le champ : « electronique analogique 2 » devient le nom officiel
  function surSortie() {
    setOuvert(false)
    if (exacte && exacte.nom !== value) onChange(exacte.nom)
    else if (value !== value.replace(/\s+/g, ' ').trim()) onChange(value.replace(/\s+/g, ' ').trim())
  }

  return (
    <div className="champ-groupe combo">
      <label htmlFor={id} className="champ-label">{label}</label>
      <div className="champ">
        <span className="champ-icone"><BookOpen size={18} strokeWidth={1.75} /></span>
        <input
          ref={champ}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={ouvert}
          aria-controls={liste}
          aria-autocomplete="list"
          autoComplete="off"
          value={value}
          onChange={(e) => { onChange(e.target.value); setOuvert(true); setActif(-1) }}
          onFocus={() => setOuvert(true)}
          onBlur={surSortie}
          onKeyDown={surTouche}
          className={matieres.length > 0 ? 'avec-oeil' : undefined}
          {...props}
        />
        {matieres.length > 0 && (
          <button
            type="button"
            className="champ-oeil"
            tabIndex={-1}
            aria-label="Voir la liste des matières"
            onMouseDown={(e) => { e.preventDefault(); setOuvert((v) => !v); champ.current?.focus() }}
          >
            <ChevronDown size={18} strokeWidth={1.75} />
          </button>
        )}
      </div>

      {ouvert && filtrees.length > 0 && (
        <ul id={liste} className="combo-liste" role="listbox">
          {filtrees.map((m, i) => (
            <li key={m.nom} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={i === actif}
                className={`combo-option${i === actif ? ' combo-option-actif' : ''}`}
                onMouseDown={(e) => { e.preventDefault(); choisir(m) }}
              >
                {m.nom}
              </button>
            </li>
          ))}
        </ul>
      )}

      {proposition && (
        <p className="combo-aide">
          Tu voulais dire{' '}
          <button type="button" className="auth-lien" style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit', fontWeight: 700 }} onClick={() => choisir(proposition)}>
            {proposition.nom}
          </button>{' '}?
        </p>
      )}
      {!proposition && cle.length >= 3 && !exacte && matieres.length > 0 && filtrees.length === 0 && (
        <p className="combo-aide">Cette matière n&apos;est pas dans la liste : elle sera enregistrée telle quelle.</p>
      )}
    </div>
  )
}