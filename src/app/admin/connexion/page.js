'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Lock, LogIn, LoaderCircle } from 'lucide-react'
import { api } from '@/lib/api'
import AuthShell from '@/components/AuthShell'
import Alerte from '@/components/Alerte'
import { Champ } from '@/components/Champs'

export default function ConnexionAdmin() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  // Déjà connecté en admin : direct au tableau de bord
  useEffect(() => {
    api.get('/admin/me').then((r) => { if (r.data.admin) router.replace('/admin') }).catch(() => {})
  }, [router])

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      await api.post('/admin/login', { email, mot_de_passe: motDePasse })
      router.push('/admin')
    } catch (err) {
      setErreur(err.message)
      setChargement(false)
    }
  }

  return (
    <AuthShell sansPhoto titre="Administration" sousTitre="Espace réservé aux administrateurs.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      <form onSubmit={envoyer} className="auth-form">
        <Champ
          label="Adresse e-mail" icone={Mail} type="email" required autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Champ
          label="Mot de passe" icone={Lock} mdp required autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-block" disabled={chargement}>
          {chargement
            ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
            : <LogIn size={18} strokeWidth={2} />}
          {chargement ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </AuthShell>
  )
}