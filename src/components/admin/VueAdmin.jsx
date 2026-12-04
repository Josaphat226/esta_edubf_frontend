'use client'

export default function VueAdmin({ stats, surSignalements }) {
  if (!stats) return <p className="app-chargement">Chargement…</p>

  const enAttente = stats.signalements_en_attente

  return (
    <>
      <div className="chiffres">
        <div className="chiffre">
          <span className="chiffre-valeur">{stats.comptes}</span>
          <span className="chiffre-label">Comptes</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{stats.documents}</span>
          <span className="chiffre-label">Documents</span>
        </div>
        <div className="chiffre">
          <span className="chiffre-valeur">{stats.telechargements}</span>
          <span className="chiffre-label">Téléchargements</span>
        </div>
        <button
          type="button"
          className={`chiffre${enAttente > 0 ? ' chiffre-alerte' : ''}`}
          onClick={surSignalements}
        >
          <span className="chiffre-valeur">{enAttente}</span>
          <span className="chiffre-label">Signalement{enAttente > 1 ? 's' : ''} à traiter</span>
        </button>
      </div>

      <div className="details-liste">
        <div><span>Adresses e-mail confirmées</span><b>{stats.comptes_verifies} / {stats.comptes}</b></div>
        <div><span>Comptes suspendus</span><b>{stats.comptes_suspendus}</b></div>
        <div><span>Inscriptions (7 derniers jours)</span><b>{stats.inscriptions_7j}</b></div>
        <div><span>Dépôts (7 derniers jours)</span><b>{stats.depots_7j}</b></div>
        <div><span>Documents masqués</span><b>{stats.documents_masques}</b></div>
      </div>
    </>
  )
}