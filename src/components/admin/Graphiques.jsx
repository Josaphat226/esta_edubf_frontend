'use client'

import { useState, useRef, useEffect } from 'react'
import { jourCourt, nombre } from '@/lib/adminFormats'

// Largeur réelle d'un bloc (pour dessiner net à toutes les tailles)
// Largeur réelle d'un bloc (pour dessiner net à toutes les tailles)
function useLargeur() {
  const ref = useRef(null)
  const [largeur, setLargeur] = useState(600)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const mesurer = () => {
      const w = Math.round(element.getBoundingClientRect().width)
      if (w > 0) setLargeur(Math.max(260, w))
    }
    mesurer()
    const obs = new ResizeObserver(mesurer)
    obs.observe(element)
    return () => obs.disconnect()
  }, [])
  return [ref, largeur]
}

// Arrondit le maximum à une valeur « ronde » (5, 10, 20, 50, 100...)
function maxRond(v) {
  if (v <= 4) return 4
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const pas = [1, 2, 2.5, 5, 10].find((k) => k * p >= v)
  return pas * p
}

// ------------------------------------------------------------
// Courbes : plusieurs séries jour par jour (survol = détail du jour)
//   serie : [{ jour: '2026-12-01', inscriptions: 2, ... }]
//   courbes : [{ cle, label, couleur }]
// ------------------------------------------------------------
export function Courbes({ serie, courbes, hauteur = 260 }) {
  const [ref, largeur] = useLargeur()
  const [actives, setActives] = useState(() => courbes.map((c) => c.cle))
  const [survol, setSurvol] = useState(null)

  const marge = { haut: 12, droite: 12, bas: 28, gauche: 38 }
  const w = largeur - marge.gauche - marge.droite
  const h = hauteur - marge.haut - marge.bas
  const visibles = courbes.filter((c) => actives.includes(c.cle))

  const plusGrand = Math.max(1, ...serie.flatMap((j) => visibles.map((c) => j[c.cle] || 0)))
  const max = maxRond(plusGrand)
  const x = (i) => marge.gauche + (serie.length === 1 ? w / 2 : (i / (serie.length - 1)) * w)
  const y = (v) => marge.haut + h - (v / max) * h

  const chemin = (cle) => serie.map((j, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(j[cle] || 0).toFixed(1)}`).join(' ')
  const graduations = [0, 1, 2, 3, 4].map((k) => (max / 4) * k)

  // Une étiquette de date tous les n jours, pour ne pas se chevaucher
  const pas = Math.max(1, Math.ceil(serie.length / Math.max(2, Math.floor(w / 70))))

  function bouger(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - r.left
    const i = Math.round((px / w) * (serie.length - 1))
    setSurvol(Math.min(serie.length - 1, Math.max(0, i)))
  }
  const basculer = (cle) =>
    setActives((a) => (a.includes(cle) ? (a.length > 1 ? a.filter((k) => k !== cle) : a) : [...a, cle]))

  const point = survol != null ? serie[survol] : null

  return (
    <div className="gr" ref={ref}>
      <div className="gr-legende">
        {courbes.map((c) => (
          <button
            key={c.cle} type="button"
            className={`gr-leg${actives.includes(c.cle) ? '' : ' gr-leg-off'}`}
            onClick={() => basculer(c.cle)}
            aria-pressed={actives.includes(c.cle)}
          >
            <i style={{ background: c.couleur }} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="gr-zone" style={{ height: hauteur }}>
        <svg width={largeur} height={hauteur} role="img" aria-label="Évolution de l'activité jour par jour">
          {graduations.map((g) => (
            <g key={g}>
              <line x1={marge.gauche} x2={largeur - marge.droite} y1={y(g)} y2={y(g)} className="gr-grille" />
              <text x={marge.gauche - 8} y={y(g) + 4} textAnchor="end" className="gr-axe">{Math.round(g)}</text>
            </g>
          ))}
          {serie.map((j, i) => (i % pas === 0 || i === serie.length - 1) && (
            <text key={j.jour} x={x(i)} y={hauteur - 8} textAnchor="middle" className="gr-axe">{jourCourt(j.jour)}</text>
          ))}
          {visibles.map((c) => (
            <path key={c.cle} d={chemin(c.cle)} fill="none" stroke={c.couleur} strokeWidth="2.25"
              strokeLinejoin="round" strokeLinecap="round" />
          ))}
          {point && (
            <>
              <line x1={x(survol)} x2={x(survol)} y1={marge.haut} y2={marge.haut + h} className="gr-repere" />
              {visibles.map((c) => (
                <circle key={c.cle} cx={x(survol)} cy={y(point[c.cle] || 0)} r="4.5" fill="#fff" stroke={c.couleur} strokeWidth="2.25" />
              ))}
            </>
          )}
          <rect
            x={marge.gauche} y={marge.haut} width={w} height={h} fill="transparent"
            onMouseMove={bouger} onTouchMove={(e) => bouger(e.touches[0])} onTouchStart={(e) => bouger(e.touches[0])}
            onMouseLeave={() => setSurvol(null)}
          />
        </svg>

        {point && (
          <div
            className="gr-bulle"
            style={{ left: Math.min(Math.max(x(survol), 80), largeur - 80), top: 6 }}
          >
            <b>{jourCourt(point.jour)}</b>
            {visibles.map((c) => (
              <span key={c.cle}><i style={{ background: c.couleur }} />{c.label} <em>{nombre(point[c.cle])}</em></span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Barres horizontales (classements, répartitions)
//   lignes : [{ label, valeur, sous? }]
// ------------------------------------------------------------
export function Barres({ lignes, unite = '', vide = 'Pas encore de données.', couleur }) {
  if (!lignes.length) return <p className="gr-vide">{vide}</p>
  const max = Math.max(1, ...lignes.map((l) => l.valeur))
  return (
    <ul className="barres">
      {lignes.map((l, i) => (
        <li key={`${l.label}-${i}`}>
          <div className="barres-tete">
            <span className="barres-label">{l.label}</span>
            <b>{nombre(l.valeur)}{unite}</b>
          </div>
          <div className="barres-piste">
            <div className="barres-rempli" style={{ width: `${Math.max(2, (l.valeur / max) * 100)}%`, ...(couleur ? { background: couleur } : {}) }} />
          </div>
          {l.sous && <span className="barres-sous">{l.sous}</span>}
        </li>
      ))}
    </ul>
  )
}

// ------------------------------------------------------------
// Colonnes (ex. activité heure par heure)
//   colonnes : [{ label, valeur }]
// ------------------------------------------------------------
export function Colonnes({ colonnes, hauteur = 150 }) {
  const [actif, setActif] = useState(null)
  const max = Math.max(1, ...colonnes.map((c) => c.valeur))
  const plusHaute = colonnes.reduce((m, c) => (c.valeur > m.valeur ? c : m), colonnes[0])
  return (
    <div className="cols">
      <div className="cols-zone" style={{ height: hauteur }}>
        {colonnes.map((c, i) => (
          <div
            key={c.label} className="cols-col"
            onMouseEnter={() => setActif(i)} onMouseLeave={() => setActif(null)}
            onClick={() => setActif(actif === i ? null : i)}
          >
            {actif === i && <span className="cols-bulle">{c.label} h · {nombre(c.valeur)}</span>}
            <div
              className={`cols-barre${c === plusHaute && c.valeur > 0 ? ' cols-max' : ''}`}
              style={{ height: `${Math.max(c.valeur ? 4 : 1, (c.valeur / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="cols-axe">
        {colonnes.map((c, i) => <span key={c.label}>{i % 3 === 0 ? c.label : ''}</span>)}
      </div>
    </div>
  )
}