import { Globe, Mail } from 'lucide-react'
import { SITE_PRINCIPAL, CONTACT, RESEAUX } from '@/lib/liens'

// lucide-react n'a plus d'icônes de marques : on les dessine nous-mêmes.
function IconeFacebook() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3z" />
    </svg>
  )
}

function IconeTikTok() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.5 3v11.2a3.7 3.7 0 1 1-3.7-3.7" />
      <path d="M14.5 3c.3 2.6 2 4.4 4.8 4.6" />
    </svg>
  )
}

const ICONES = { facebook: IconeFacebook, tiktok: IconeTikTok }

// Pied de page : qui a fait le site, le site principal d'EduBF et ses réseaux.
// avecOnglets : sur téléphone, laisse la place à la barre du bas.
export default function PiedDePage({ avecOnglets = false }) {
  const reseaux = RESEAUX.filter((r) => r.href)

  return (
    <footer className={`pied${avecOnglets ? ' pied-onglets' : ''}`}>
      <div className="pied-in">
        <div className="pied-marque">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-esta-clair.png" alt="EduBF ESTA" width="900" height="290" />
          <p>
            Plateforme réalisée par <b>EduBF</b>, en collaboration avec
            le <b>Club Informatique de l&apos;ESTA</b>.
          </p>
        </div>

        <div className="pied-col">
          <h3>EduBF</h3>
          <ul>
            <li>
              <a href={SITE_PRINCIPAL.href} target="_blank" rel="noopener noreferrer">
                <Globe size={16} strokeWidth={1.75} />
                Site principal · {SITE_PRINCIPAL.nom}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT}`}>
                <Mail size={16} strokeWidth={1.75} />
                {CONTACT}
              </a>
            </li>
          </ul>
        </div>

        {reseaux.length > 0 && (
          <div className="pied-col">
            <h3>Suis EduBF</h3>
            <ul className="pied-reseaux">
              {reseaux.map((r) => {
                const Icone = ICONES[r.id]
                return (
                  <li key={r.id}>
                    <a href={r.href} target="_blank" rel="noopener noreferrer"
                      aria-label={r.nom} title={r.nom}>
                      {Icone && <Icone />}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </div>

      <div className="pied-bas">
        <span>© {new Date().getFullYear()} EduBF · Tous droits réservés</span>
        <span>Fait au Burkina Faso</span>
      </div>
    </footer>
  )
}