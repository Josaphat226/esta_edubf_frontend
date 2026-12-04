'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { LogIn, UserPlus, FileText, ClipboardCheck, BookOpen, ShieldCheck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import Logo from '@/components/Logo'

const POINTS = [
  { type: 'sujet', Icone: FileText, titre: 'Anciens sujets', texte: 'Examens, devoirs et partiels des années passées, classés par filière et par année.' },
  { type: 'corrige', Icone: ClipboardCheck, titre: 'Corrigés', texte: 'Vérifie tes réponses et comprends tes erreurs avec les corrigés partagés.' },
  { type: 'cours', Icone: BookOpen, titre: 'Cours et TD', texte: 'Les cours, TD et TP déposés par les autres étudiants, à lire directement en ligne.' },
]

const ETAPES = [
  { titre: 'Crée ton compte', texte: 'Avec ton matricule ESTA, ta filière et ton année.' },
  { titre: 'Confirme ton e-mail', texte: 'Un lien t\'est envoyé : un clic et ton accès est ouvert.' },
  { titre: 'Lis, télécharge, partage', texte: 'Ouvre les documents en ligne et dépose les tiens.' },
]

export default function Accueil() {
  const { user, loading } = useAuth()
  const router = useRouter()

  // Déjà connecté : on va directement à la liste
  useEffect(() => {
    if (!loading && user) router.replace('/sujets')
  }, [user, loading, router])

  if (loading || user) {
    return <div className="lp" />
  }

  return (
    <div className="lp">
      {/* Barre du haut */}
      <header className="lp-nav">
        <div className="lp-cadre lp-nav-in">
          <Logo href="/" />
          <div className="lp-nav-actions">
            <Link href="/connexion" className="btn btn-secondary btn-sm">Se connecter</Link>
            <Link href="/inscription" className="btn btn-primary btn-sm">Créer un compte</Link>
          </div>
        </div>
      </header>

      {/* Grande image d'ouverture, assombrie, avec peu de texte */}
      <section className="lp-fond">
        <Image
          src="/images/accueil-fond.jpg"
          alt="Étudiants de l'ESTA"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center 35%' }}
        />
        <div className="lp-voile" />

        <div className="lp-fond-in apparait">
          <span className="lp-etiquette">
            <ShieldCheck size={15} strokeWidth={2} />
            Accès privé · étudiants ESTA
          </span>
          <h1 className="lp-titre">
            Les sujets de ton université.
            <span>Au même endroit.</span>
          </h1>
          <p className="lp-texte">
            Anciens examens, corrigés et cours de ta filière, à lire directement en ligne.
          </p>
          <div className="lp-boutons">
            <Link href="/inscription" className="btn btn-primary">
              <UserPlus size={18} strokeWidth={2} />
              Créer un compte
            </Link>
            <Link href="/connexion" className="btn btn-verre">
              <LogIn size={18} strokeWidth={1.75} />
              Se connecter
            </Link>
          </div>
        </div>

        {/* Nuage flou en bas du hero, qui se fond dans la section suivante */}
        <div className="lp-nuage" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i />
        </div>
      </section>

      {/* Ce qu'on y trouve */}
      <section className="lp-section">
        <div className="lp-cadre">
          <div className="lp-section-titre">
            <h2>Tout pour préparer tes examens</h2>
            <p>Les documents sont déposés par les étudiants eux-mêmes, et ils sont gratuits.</p>
          </div>
          <div className="lp-cartes">
            {POINTS.map(({ type, Icone, titre, texte }) => (
              <div key={titre} className="lp-carte" data-type={type}>
                <span className="lp-carte-icone"><Icone size={22} strokeWidth={1.9} /></span>
                <strong>{titre}</strong>
                <span>{texte}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="lp-section">
        <div className="lp-cadre">
          <div className="lp-section-titre">
            <h2>Comment ça marche</h2>
          </div>
          <div className="lp-etapes">
            {ETAPES.map((e) => (
              <div key={e.titre} className="lp-etape">
                <strong>{e.titre}</strong>
                <span>{e.texte}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appel final */}
      <section className="lp-final">
        <div className="lp-cadre">
          <div className="lp-final-in">
            <h2>Prêt à réviser ?</h2>
            <p>Crée ton compte en une minute et accède à tous les documents de ta filière.</p>
            <Link href="/inscription" className="btn btn-primary">
              <UserPlus size={18} strokeWidth={2} />
              Créer un compte
            </Link>
          </div>
        </div>
      </section>

      <footer className="lp-pied">EduBF ESTA · Une plateforme entre étudiants</footer>
    </div>
  )
}