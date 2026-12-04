import Image from 'next/image'
import { ShieldCheck } from 'lucide-react'
import Logo from '@/components/Logo'

// Cadre commun des pages de connexion : formulaire à gauche, photo à droite.
// sansPhoto : version étroite, sans photo (utilisée pour l'administration).
export default function AuthShell({ titre, sousTitre, children, sansPhoto = false }) {
  return (
    <div className="auth-fond">
      <div className={`auth-card${sansPhoto ? ' auth-card-simple' : ''}`}>
        <div className="auth-left">
          <Logo href="/" />

          <div className="auth-form-box">
            <h1 className="auth-title">{titre}</h1>
            {sousTitre && <p className="auth-subtitle">{sousTitre}</p>}
            {children}
          </div>
        </div>

        {!sansPhoto && (
          <div className="auth-right">
            <Image
              src="/images/hero-student.png"
              alt=""
              fill
              priority
              sizes="(max-width: 800px) 0px, 380px"
              style={{ objectFit: 'cover' }}
            />
            <div className="auth-legende">
              <ShieldCheck size={22} strokeWidth={1.75} />
              <div>
                <strong>Accès privé</strong>
                <span>Réservé aux étudiants ESTA</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}