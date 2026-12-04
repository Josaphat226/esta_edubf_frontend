'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, LogIn, LoaderCircle, Send } from 'lucide-react'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import AuthShell from '@/components/AuthShell'
import Alerte from '@/components/Alerte'
import { Champ } from '@/components/Champs'

export default function Connexion() {
  const { user, loading, login } = useAuth()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [nonVerifie, setNonVerifie] = useState(false)
  const [info, setInfo] = useState('')
  const [chargement, setChargement] = useState(false)

  // Déjà connecté : pas besoin de cette page
  useEffect(() => {
    if (!loading && user) router.replace('/sujets')
  }, [user, loading, router])

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setInfo('')
    setNonVerifie(false)
    setChargement(true)
       try {
      await login(email, motDePasse)
      router.push('/sujets')
    } catch (err) {
      setErreur(err.message)
      setNonVerifie(err.code === 'EMAIL_NON_VERIFIE')
    } finally {
      setChargement(false)
    }
  }

  async function renvoyerLien() {
    setInfo('')
    try {
      const r = await api.post('/auth/resend-verification', { email })
      setInfo(r.data.message)
    } catch (err) {
      setInfo(err.message)
    }
  }

  return (
    <AuthShell titre="Connexion" sousTitre="Retrouve les sujets et les cours de ton université.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      {nonVerifie && (
        <>
          <button type="button" className="btn btn-secondary btn-block" onClick={renvoyerLien} style={{ marginBottom: '1rem' }}>
            <Send size={18} strokeWidth={1.75} />
            Renvoyer le lien de confirmation
          </button>
          {info && <Alerte type="info">{info}</Alerte>}
        </>
      )}

      <form onSubmit={envoyer} className="auth-form">
        <Champ
          label="Adresse e-mail" icone={Mail} type="email" required autoComplete="email"
          placeholder="exemple@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Champ
          label="Mot de passe" icone={Lock} mdp required autoComplete="current-password"
          placeholder="Ton mot de passe"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />

        <div className="auth-forgot">
          <Link href="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={chargement}>
          {chargement
            ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
            : <LogIn size={18} strokeWidth={2} />}
          {chargement ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      <p className="auth-switch">
        Pas encore de compte ? <Link href="/inscription" className="auth-lien">Créer un compte</Link>
      </p>
    </AuthShell>
  )
}