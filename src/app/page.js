export default function Accueil() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 24,
        boxShadow: 'var(--shadow-2)',
        padding: '2.5rem',
        maxWidth: 480,
        textAlign: 'center',
      }}>
        <h1 className="display" style={{ fontSize: '2rem' }}>
          EduBF <span style={{ color: 'var(--accent)' }}>ESTA</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 1.5rem' }}>
          Anciens sujets et cours réservés aux étudiants de ESTA.
        </p>
        <button className="btn-primary">Bouton de test</button>
      </div>
    </main>
  )
}