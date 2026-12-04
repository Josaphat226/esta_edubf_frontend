'use client'

import { Mail, Hash, GraduationCap, CalendarDays, LogIn, Eye, Download, Flag, FileText } from 'lucide-react'
import { useListe } from '@/components/admin/useListe'
import { formaterDate, formaterDateHeure, initiales, nomType } from '@/lib/formats'
import { nombre, ilYa, phrase } from '@/lib/adminFormats'

// Fiche détaillée d'un étudiant (affichée dans une fenêtre)
export default function FicheEtudiant({ id }) {
  const { data, chargement, erreur } = useListe(`/admin/users/${id}`, {})

  if (chargement && !data) return <p className="app-chargement">Chargement…</p>
  if (erreur || !data) return <p className="app-chargement">{erreur || 'Fiche introuvable.'}</p>

  const { user: u, documents, compteurs: c, consultations, journal } = data

  const chiffres = [
    { icone: LogIn, label: 'Connexions', valeur: c.connexions },
    { icone: Eye, label: 'Lectures', valeur: c.vues },
    { icone: Download, label: 'Téléchargements', valeur: c.telechargements },
    { icone: Flag, label: 'Signalements faits', valeur: c.signalements_faits },
  ]

  return (
    <div className="fiche">
      <div className="fiche-tete">
        <span className="ad-avatar fiche-avatar">{initiales(u.prenom, u.nom)}</span>
        <div>
          <h3>{u.prenom} {u.nom}</h3>
          <div className="fiche-tags">
            <span className="etiquette etiquette-ambre">{u.filiere} · {u.annee}</span>
            {u.statut === 'suspendu' && <span className="etiquette etiquette-rouge">Suspendu</span>}
            {u.email_verifie
              ? <span className="etiquette etiquette-vert">E-mail confirmé</span>
              : <span className="etiquette etiquette-rouge">E-mail non confirmé</span>}
          </div>
        </div>
      </div>

      <ul className="fiche-infos">
        <li><Mail size={16} strokeWidth={1.75} /><span>{u.email}</span></li>
        <li><Hash size={16} strokeWidth={1.75} /><span>Matricule {u.matricule}</span></li>
        <li><GraduationCap size={16} strokeWidth={1.75} /><span>{u.filiere} {u.annee}</span></li>
        <li><CalendarDays size={16} strokeWidth={1.75} /><span>Inscrit le {formaterDate(u.date_inscription)}</span></li>
        <li><LogIn size={16} strokeWidth={1.75} /><span>{u.derniere_connexion ? `Dernière connexion : ${ilYa(u.derniere_connexion)}` : 'Jamais connecté'}</span></li>
      </ul>

      <div className="fiche-chiffres">
        {chiffres.map((x) => {
          const Icone = x.icone
          return (
            <div key={x.label}>
              <Icone size={18} strokeWidth={1.75} />
              <b>{nombre(x.valeur)}</b>
              <span>{x.label}</span>
            </div>
          )
        })}
      </div>

      <h4>Documents déposés ({documents.length})</h4>
      {documents.length === 0 ? <p className="gr-vide">Aucun document déposé.</p> : (
        <ul className="ad-liste">
          {documents.map((d) => (
            <li key={d.id} className="ad-ligne">
              <FileText size={18} strokeWidth={1.75} className="fiche-ico" />
              <span className="ad-ligne-corps">
                <b>{d.titre}</b>
                <small>{nomType(d.type_document)} · {d.matiere} · {d.nb_telechargements} téléch.{d.statut === 'masque' ? ' · masqué' : ''}</small>
              </span>
              <small className="ad-ligne-date">{formaterDate(d.date_depot)}</small>
            </li>
          ))}
        </ul>
      )}

      <h4>Dernières consultations</h4>
      {consultations.length === 0 ? <p className="gr-vide">Aucune consultation.</p> : (
        <ul className="ad-liste">
          {consultations.map((x, i) => (
            <li key={i} className="ad-ligne">
              <span className="ad-ligne-corps">
                <span>{x.action === 'telechargement' ? 'A téléchargé' : 'A lu'} <b>{x.titre || 'un document supprimé'}</b></span>
              </span>
              <small className="ad-ligne-date">{formaterDateHeure(x.date_action)}</small>
            </li>
          ))}
        </ul>
      )}

      <h4>Dernières actions</h4>
      {journal.length === 0 ? <p className="gr-vide">Aucune action enregistrée pour l&apos;instant.</p> : (
        <ul className="ad-liste">
          {journal.map((e) => {
            const p = phrase({ ...e, acteur_nom: 'Il/Elle', acteur_type: 'etudiant' })
            return (
              <li key={e.id} className="ad-ligne">
                <span className="ad-ligne-corps"><span>{p.texte}{p.cible}</span></span>
                <small className="ad-ligne-date">{ilYa(e.date_evenement)}</small>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}