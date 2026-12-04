'use client'

// Choix entre quelques options, avec un curseur qui glisse (style iOS).
// options : [{ valeur, label, compte? }]
export default function Segments({ options, valeur, onChange, pleine = false, label }) {
  const index = Math.max(0, options.findIndex((o) => o.valeur === valeur))

  return (
    <div
      className={`segments${pleine ? ' segments-pleine' : ''}`}
      role="tablist"
      aria-label={label}
      style={{ '--n': options.length, '--i': index }}
    >
      <span className="segments-curseur" aria-hidden="true" />
      {options.map((o) => (
        <button
          key={String(o.valeur)}
          type="button"
          role="tab"
          aria-selected={o.valeur === valeur}
          className="segment"
          onClick={() => onChange(o.valeur)}
        >
          {o.label}
          {o.compte > 0 && <span className="segment-compte">{o.compte}</span>}
        </button>
      ))}
    </div>
  )
}