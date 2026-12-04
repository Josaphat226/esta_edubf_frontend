'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, Send, LoaderCircle } from 'lucide-react'
import { api } from '@/lib/api'
import AuthShell from '@/components/AuthShell'
import Alerte from '@/components/Alerte'
import { Champ } from '@/components/Champs'

export default function MotDePasseOublie() {
  const [email, setEmail] = useState('')
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [chargement, setChargement] = useState(false)

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setMessage('')
    setChargement(true)
    try {
      const r = await api.post('/auth/forgot-password', { email })
      setMessage(r.data.message)
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <AuthShell titre="Mot de passe oublié" sousTitre="Entre ton e-mail, on t'envoie un lien pour en choisir un nouveau.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}
      {message && <Alerte type="succes">{message}</Alerte>}

      <form onSubmit={envoyer} className="auth-form">
        <Champ
          label="Adresse e-mail" icone={Mail} type="email" required autoComplete="email"
          placeholder="exemple@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-block" disabled={chargement}>
          {chargement
            ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
            : <Send size={18} strokeWidth={2} />}
          {chargement ? 'Envoi…' : 'Envoyer le lien'}
        </button>
      </form>

      <p className="auth-switch">
        <Link href="/connexion" className="auth-lien">Retour à la connexion</Link>
      </p>
    </AuthShell>
  )
}