'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ShieldCheck, LoaderCircle, LogIn } from 'lucide-react'
import { api } from '@/lib/api'
import AuthShell from '@/components/AuthShell'
import Alerte from '@/components/Alerte'

export default function ConfirmerEmail() {
  const { token } = useParams()
  const [etat, setEtat] = useState('attente') // attente | chargement | ok | erreur
  const [message, setMessage] = useState('')

  // Le clic est volontaire : certains logiciels de messagerie ouvrent les
  // liens tout seuls, et ils consommeraient le lien à ta place.
  async function confirmer() {
    setEtat('chargement')
    try {
      const r = await api.post(`/auth/verify-email/${token}`)
      setMessage(r.data.message)
      setEtat('ok')
    } catch (err) {
      setMessage(err.message)
      setEtat('erreur')
    }
  }

  return (
    <AuthShell titre="Confirmation de ton e-mail" sousTitre="Dernière étape avant d'accéder à la plateforme.">
      {(etat === 'attente' || etat === 'chargement') && (
        <button type="button" className="btn btn-primary btn-block" onClick={confirmer} disabled={etat === 'chargement'}>
          {etat === 'chargement'
            ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
            : <ShieldCheck size={18} strokeWidth={2} />}
          {etat === 'chargement' ? 'Confirmation…' : 'Confirmer mon adresse e-mail'}
        </button>
      )}

      {etat === 'ok' && (
        <>
          <Alerte type="succes">{message}</Alerte>
          <Link href="/connexion" className="btn btn-primary btn-block">
            <LogIn size={18} strokeWidth={2} />
            Se connecter
          </Link>
        </>
      )}

      {etat === 'erreur' && (
        <>
          <Alerte type="erreur">{message}</Alerte>
          <p className="auth-note">
            Si ton adresse est déjà confirmée, connecte-toi. Sinon, essaie de te connecter :
            tu pourras demander un nouveau lien.
          </p>
          <Link href="/connexion" className="btn btn-secondary btn-block">Aller à la connexion</Link>
        </>
      )}
    </AuthShell>
  )
}