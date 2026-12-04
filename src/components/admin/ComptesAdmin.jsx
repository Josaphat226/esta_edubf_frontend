'use client'

import { useState } from 'react'
import { Search, UserX, UserCheck, Trash2, User } from 'lucide-react'
import { api } from '@/lib/api'
import Alerte from '@/components/Alerte'
import Confirmation from '@/components/Confirmation'
import Feuille from '@/components/Feuille'
import Pagination from '@/components/Pagination'
import FicheEtudiant from '@/components/admin/FicheEtudiant'
import { useListe, useRetard } from '@/components/admin/useListe'
import { formaterDate, initiales } from '@/lib/formats'

export default function ComptesAdmin({ surChangement, rechercheInitiale = '' }) {
  const [recherche, setRecherche] = useState(rechercheInitiale)
  const [fiche, setFiche] = useState(null) // étudiant dont on ouvre la fiche
  const [statut, setStatut] = useState('')
  const [verifie, setVerifie] = useState('')
  const [page, setPage] = useState(1)
  const [action, setAction] = useState(null) // { type: 'suspendre' | 'reactiver' | 'supprimer', user }
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('')
  const [erreurAction, setErreurAction] = useState('')

  const q = useRetard(recherche)
  const { data, chargement, erreur, recharger } = useListe('/admin/users', { q, statut, verifie, page })

  async function confirmer() {
    setOccupe(true)
    setErreurAction('')
    try {
      const { type, user } = action
      const r = type === 'supprimer'
        ? await api.delete(`/admin/users/${user.id}`)
        : await api.patch(`/admin/users/${user.id}/statut`, { statut: type === 'suspendre' ? 'suspendu' : 'actif' })
      setMessage(r.data.message)
      setAction(null)
      recharger()
      surChangement()
    } catch (err) {
      setAction(null)
      setErreurAction(err.message)
    } finally {
      setOccupe(false)
    }
  }

  const textes = {
    suspendre: (u) => ({
      titre: 'Suspendre ce compte ?',
      texte: `${u.prenom} ${u.nom} sera déconnecté tout de suite et ne pourra plus se connecter tant que son compte est suspendu.`,
      libelle: 'Suspendre', danger: true,
    }),
    reactiver: (u) => ({
      titre: 'Réactiver ce compte ?',
      texte: `${u.prenom} ${u.nom} pourra de nouveau se connecter.`,
      libelle: 'Réactiver', danger: false,
    }),
    supprimer: (u) => ({
      titre: 'Supprimer ce compte ?',
      texte: `Le compte de ${u.prenom} ${u.nom} sera effacé et le matricule ${u.matricule} sera libéré (utile si quelqu'un l'a usurpé). Ses documents restent disponibles pour les autres étudiants.`,
      libelle: 'Supprimer', danger: true,
    }),
  }
  const dialogue = action ? textes[action.type](action.user) : null

  return (
    <>
      <div className="recherche">
        <Search size={20} strokeWidth={1.75} />
        <input
          type="search" placeholder="Nom, e-mail ou matricule"
          value={recherche}
          onChange={(e) => { setRecherche(e.target.value); setPage(1) }}
          aria-label="Rechercher un compte"
        />
      </div>

      <div className="barre-filtres">
        <div className="select-pilule">
          <select value={statut} onChange={(e) => { setStatut(e.target.value); setPage(1) }} aria-label="Statut">
            <option value="">Tous les comptes</option>
            <option value="actif">Actifs</option>
            <option value="suspendu">Suspendus</option>
          </select>
        </div>
        <div className="select-pilule">
          <select value={verifie} onChange={(e) => { setVerifie(e.target.value); setPage(1) }} aria-label="E-mail">
            <option value="">Tous les e-mails</option>
            <option value="0">E-mail non confirmé</option>
          </select>
        </div>
      </div>

      {message && <Alerte type="succes">{message}</Alerte>}
      {(erreur || erreurAction) && <Alerte type="erreur">{erreur || erreurAction}</Alerte>}

      {data && (
        <p className="resultats-compte">{data.total} compte{data.total > 1 ? 's' : ''}</p>
      )}

      {data && data.users.length === 0 && (
        <div className="vide"><h2>Aucun compte</h2><p>Aucun compte ne correspond à cette recherche.</p></div>
      )}

      {data && data.users.length > 0 && (
        <ul className={`liste${chargement ? ' liste-attente' : ''}`}>
          {data.users.map((u) => (
            <li key={u.id} className="rang">
              <span className="rang-avatar">{initiales(u.prenom, u.nom)}</span>
              <div className="rang-corps">
                <div className="rang-titre">
                  <span>{u.prenom} {u.nom}</span>
                  {u.statut === 'suspendu' && <span className="etiquette etiquette-rouge">Suspendu</span>}
                  {!u.email_verifie && <span className="etiquette etiquette-ambre">E-mail non confirmé</span>}
                </div>
                <p className="rang-sous">
                  {u.email} · matricule {u.matricule} · {u.filiere} {u.annee}
                </p>
                <p className="rang-sous">
                  Inscrit le {formaterDate(u.date_inscription)}
                  {u.derniere_connexion ? ` · dernière connexion le ${formaterDate(u.derniere_connexion)}` : ' · jamais connecté'}
                  {' · '}{u.nb_documents} document{u.nb_documents > 1 ? 's' : ''}
                </p>
              </div>
              <div className="rang-actions">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFiche(u)}>
                  <User size={16} strokeWidth={1.75} /> Fiche
                </button>
                {u.statut === 'actif' ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAction({ type: 'suspendre', user: u })}>
                    <UserX size={16} strokeWidth={1.75} /> Suspendre
                  </button>
                ) : (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAction({ type: 'reactiver', user: u })}>
                    <UserCheck size={16} strokeWidth={1.75} /> Réactiver
                  </button>
                )}
                <button type="button" className="btn btn-danger btn-sm" onClick={() => setAction({ type: 'supprimer', user: u })}>
                  <Trash2 size={16} strokeWidth={1.75} /> Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && <Pagination page={page} total={data.total} parPage={data.par_page} onChange={setPage} />}

      <Feuille ouverte={!!fiche} onFermer={() => setFiche(null)} titre="Fiche étudiant" large>
        {fiche && <FicheEtudiant id={fiche.id} />}
      </Feuille>

      <Confirmation
        ouverte={!!action}
        titre={dialogue?.titre || ''}
        texte={dialogue?.texte || ''}
        libelle={dialogue?.libelle}
        danger={dialogue?.danger}
        occupe={occupe}
        onConfirmer={confirmer}
        onAnnuler={() => setAction(null)}
      />
    </>
  )
}