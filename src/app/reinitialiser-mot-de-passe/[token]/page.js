'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Lock, KeyRound, LoaderCircle, LogIn } from 'lucide-react'
import { api } from '@/lib/api'
import AuthShell from '@/components/AuthShell'
import Alerte from '@/components/Alerte'
import { Champ } from '@/components/Champs'

export default function ReinitialiserMotDePasse() {
  const { token } = useParams()
  const [valide, setValide] = useState(null) // null = vérification en cours
  const [motDePasse, setMotDePasse] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [chargement, setChargement] = useState(false)

  // Vérifie que le lien est encore valable
  useEffect(() => {
    api.get(`/auth/reset-password/${token}`)
      .then((r) => setValide(r.data.valid))
      .catch(() => setValide(false))
  }, [token])

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const r = await api.post(`/auth/reset-password/${token}`, {
        mot_de_passe: motDePasse,
        confirmation,
      })
      setMessage(r.data.message)
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <AuthShell titre="Nouveau mot de passe" sousTitre="Choisis un mot de passe d'au moins 8 caractères.">
      {valide === null && <p className="auth-note">Vérification du lien…</p>}

      {valide === false && !message && (
        <>
          <Alerte type="erreur">Ce lien est invalide ou a expiré.</Alerte>
          <Link href="/mot-de-passe-oublie" className="btn btn-primary btn-block">Demander un nouveau lien</Link>
        </>
      )}

      {message && (
        <>
          <Alerte type="succes">{message}</Alerte>
          <Link href="/connexion" className="btn btn-primary btn-block">
            <LogIn size={18} strokeWidth={2} />
            Se connecter
          </Link>
        </>
      )}

      {valide && !message && (
        <>
          {erreur && <Alerte type="erreur">{erreur}</Alerte>}
          <form onSubmit={envoyer} className="auth-form">
            <Champ
              label="Nouveau mot de passe" icone={Lock} mdp required minLength={8} autoComplete="new-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />
            <Champ
              label="Confirme le mot de passe" icone={Lock} mdp required minLength={8} autoComplete="new-password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-block" disabled={chargement}>
              {chargement
                ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
                : <KeyRound size={18} strokeWidth={2} />}
              {chargement ? 'Enregistrement…' : 'Changer mon mot de passe'}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  )
}