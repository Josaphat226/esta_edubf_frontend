'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { User, Mail, Hash, GraduationCap, Calendar, Lock, UserPlus, LoaderCircle, Send } from 'lucide-react'
import { api } from '@/lib/api'
import AuthShell from '@/components/AuthShell'
import Turnstile from '@/components/Turnstile'
import Alerte from '@/components/Alerte'
import { Champ, ChampSelect } from '@/components/Champs'

const ANNEES = [
  { code: 'L1', nom: 'Licence 1' },
  { code: 'L2', nom: 'Licence 2' },
  { code: 'L3', nom: 'Licence 3' },
  { code: 'M1', nom: 'Master 1' },
  { code: 'M2', nom: 'Master 2' },
]

// Une filière existe-t-elle dans ce cycle ? (ex. SSI : master seulement)
const existeEn = (codeAnnee, filiere) =>
  codeAnnee.startsWith('M') ? filiere.a_master : filiere.a_licence

export default function Inscription() {
  const [filieres, setFilieres] = useState([])
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', matricule: '', filiere: '', annee: '', mot_de_passe: '',
  })
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [widgetKey, setWidgetKey] = useState(0)
  const [termine, setTermine] = useState(null)
  const [renvoi, setRenvoi] = useState('')

  // Charge la liste des filières depuis le serveur
  useEffect(() => {
    api.get('/filieres')
      .then((r) => setFilieres(r.data.filieres))
      .catch(() => setErreur('Impossible de charger les filières. Recharge la page.'))
  }, [])

  const filiereChoisie = filieres.find((f) => f.code === form.filiere)
  const anneesDisponibles = filiereChoisie
    ? ANNEES.filter((a) => existeEn(a.code, filiereChoisie))
    : []

  function changerFiliere(code) {
    const f = filieres.find((x) => x.code === code)
    const anneeToujoursValide = f && form.annee && existeEn(form.annee, f)
    setForm({ ...form, filiere: code, annee: anneeToujoursValide ? form.annee : '' })
  }

  async function envoyer(e) {
    e.preventDefault()
    setErreur('')
    setChargement(true)
    try {
      const r = await api.post('/auth/register', { ...form, turnstileToken })
      setTermine({ email: form.email, email_envoye: r.data.email_envoye })
    } catch (err) {
      setErreur(err.message)
      // Un jeton Cloudflare ne sert qu'une fois : on en demande un nouveau
      setTurnstileToken('')
      setWidgetKey((k) => k + 1)
    } finally {
      setChargement(false)
    }
  }

  async function renvoyerLien() {
    setRenvoi('')
    try {
      const r = await api.post('/auth/resend-verification', { email: termine.email })
      setRenvoi(r.data.message)
    } catch (err) {
      setRenvoi(err.message)
    }
  }

  // ----- Écran de fin : "vérifie ta boîte mail" -----
  if (termine) {
    return (
      <AuthShell titre="Vérifie ta boîte mail" sousTitre="Ton compte est créé, il reste une étape.">
        {termine.email_envoye ? (
          <Alerte type="succes">
            Un e-mail de confirmation a été envoyé à <strong>{termine.email}</strong>.
            Clique sur le lien qu'il contient pour activer ton compte.
          </Alerte>
        ) : (
          <Alerte type="erreur">
            Ton compte est créé, mais l'e-mail n'a pas pu être envoyé. Demande un nouveau lien ci-dessous.
          </Alerte>
        )}
        <p className="auth-note">
          Pense à regarder dans les courriers indésirables (spam). Le lien est valable 24 heures.
        </p>
        <button type="button" className="btn btn-secondary btn-block" onClick={renvoyerLien}>
          <Send size={18} strokeWidth={1.75} />
          Renvoyer le lien
        </button>
        {renvoi && <Alerte type="info" style={{ marginTop: '1rem' }}>{renvoi}</Alerte>}
        <p className="auth-switch">
          <Link href="/connexion" className="auth-lien">Aller à la connexion</Link>
        </p>
      </AuthShell>
    )
  }

  // ----- Formulaire -----
  return (
    <AuthShell titre="Créer un compte" sousTitre="Réservé aux étudiants ESTA. Utilise ton vrai matricule.">
      {erreur && <Alerte type="erreur">{erreur}</Alerte>}

      <form onSubmit={envoyer} className="auth-form">
        <div className="auth-row">
          <Champ
            label="Nom" icone={User} required placeholder="Ex : Ouédraogo"
            value={form.nom}
            onChange={(e) => setForm({ ...form, nom: e.target.value })}
          />
          <Champ
            label="Prénom" icone={User} required placeholder="Ex : Moussa"
            value={form.prenom}
            onChange={(e) => setForm({ ...form, prenom: e.target.value })}
          />
        </div>

        <Champ
          label="Adresse e-mail" icone={Mail} type="email" required autoComplete="email"
          placeholder="exemple@gmail.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <ChampSelect
          label="Filière" icone={GraduationCap} required
          value={form.filiere}
          onChange={(e) => changerFiliere(e.target.value)}
        >
          <option value="">Choisis ta filière</option>
          {filieres.map((f) => (
            <option key={f.code} value={f.code}>{f.code} · {f.nom}</option>
          ))}
        </ChampSelect>

        <div className="auth-row">
          <Champ
            label="Matricule" icone={Hash} required inputMode="numeric" maxLength={5}
            placeholder="5 chiffres"
            value={form.matricule}
            onChange={(e) => setForm({ ...form, matricule: e.target.value.replace(/\D/g, '').slice(0, 5) })}
          />
          <ChampSelect
            label="Année" icone={Calendar} required
            disabled={!form.filiere}
            value={form.annee}
            onChange={(e) => setForm({ ...form, annee: e.target.value })}
          >
            <option value="">{form.filiere ? 'Choisis ton année' : "Choisis d'abord la filière"}</option>
            {anneesDisponibles.map((a) => (
              <option key={a.code} value={a.code}>{a.code} · {a.nom}</option>
            ))}
          </ChampSelect>
        </div>

        <Champ
          label="Mot de passe" icone={Lock} mdp required minLength={8} autoComplete="new-password"
          placeholder="Minimum 8 caractères"
          value={form.mot_de_passe}
          onChange={(e) => setForm({ ...form, mot_de_passe: e.target.value })}
        />

        <div>
          <Turnstile key={widgetKey} onToken={setTurnstileToken} />
          {!turnstileToken && (
            <p className="auth-hint">Vérification de sécurité en cours… Si elle n'apparaît pas, recharge la page.</p>
          )}
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={chargement || !turnstileToken || filieres.length === 0}
        >
          {chargement
            ? <LoaderCircle size={18} strokeWidth={2} className="tourne" />
            : <UserPlus size={18} strokeWidth={2} />}
          {chargement ? 'Inscription…' : 'Créer mon compte'}
        </button>
      </form>

      <p className="auth-switch">
        Déjà un compte ? <Link href="/connexion" className="auth-lien">Se connecter</Link>
      </p>
    </AuthShell>
  )
}