'use client'

import { useState } from 'react'
import { Users, Upload, Eye, Download, LogIn } from 'lucide-react'
import AdminShell, { EnteteAdmin, Carte } from '@/components/admin/AdminShell'
import Segments from '@/components/Segments'
import { Courbes, Barres, Colonnes } from '@/components/admin/Graphiques'
import { useListe } from '@/components/admin/useListe'
import { nombre, octets } from '@/lib/adminFormats'
import { nomType } from '@/lib/formats'

const COURBES = [
  { cle: 'inscriptions', label: 'Inscriptions', couleur: '#F59E0B' },
  { cle: 'depots', label: 'Dépôts', couleur: '#1A1A2E' },
  { cle: 'vues', label: 'Lectures', couleur: '#10B981' },
  { cle: 'telechargements', label: 'Téléchargements', couleur: '#FF6B35' },
  { cle: 'connexions', label: 'Connexions', couleur: '#B91C1C' },
]

const PERIODES = [
  { valeur: 7, label: '7 jours' },
  { valeur: 30, label: '30 jours' },
  { valeur: 90, label: '90 jours' },
  { valeur: 365, label: '1 an' },
]

const pluriel = (n, mot) => `${nombre(n)} ${mot}${n > 1 ? 's' : ''}`
const docLigne = (d, valeur) => ({
  label: d.titre,
  valeur,
  sous: `${d.matiere} · ${d.filiere} ${d.annee} · ${nomType(d.type_document)}`,
})
const personneLigne = (u, valeur, sous) => ({ label: `${u.prenom} ${u.nom}`, valeur, sous: `${u.filiere} ${u.annee}${sous ? ` · ${sous}` : ''}` })

function Statistiques() {
  const [jours, setJours] = useState(30)
  const { data, chargement, erreur } = useListe('/admin/stats/detail', { jours })

  return (
    <>
      <EnteteAdmin titre="Statistiques" sousTitre="Tout ce qui se passe sur la plateforme, sur la période choisie.">
        <Segments label="Période" options={PERIODES} valeur={jours} onChange={setJours} />
      </EnteteAdmin>

      {erreur && <p className="app-chargement">{erreur}</p>}
      {chargement && !data && <p className="app-chargement">Chargement…</p>}

      {data && (
        <div className={chargement ? 'liste-attente' : ''}>
          <div className="ad-cartes ad-cartes-5">
            {[
              { icone: Users, label: 'Inscriptions', valeur: data.periode.inscriptions, ton: 'ambre' },
              { icone: Upload, label: 'Dépôts', valeur: data.periode.depots, ton: 'ink' },
              { icone: Eye, label: 'Lectures', valeur: data.periode.vues, ton: 'vert' },
              { icone: Download, label: 'Téléchargements', valeur: data.periode.telechargements, ton: 'orange' },
              { icone: LogIn, label: 'Connexions', valeur: data.periode.connexions, ton: 'ambre' },
            ].map((c) => {
              const Icone = c.icone
              return (
                <div key={c.label} className={`ad-stat ad-ton-${c.ton}`}>
                  <span className="ad-stat-icone"><Icone size={20} strokeWidth={1.75} /></span>
                  <span className="ad-stat-valeur">{nombre(c.valeur)}</span>
                  <span className="ad-stat-label">{c.label}</span>
                </div>
              )
            })}
          </div>

          <Carte titre="Évolution jour par jour" sousTitre="Survole le graphique pour voir le détail d'un jour">
            <Courbes key={jours} serie={data.serie} courbes={COURBES} hauteur={280} />
          </Carte>

          <div className="ad-grille ad-grille-2">
            <Carte titre="À quelle heure les étudiants sont-ils actifs ?" sousTitre="Lectures et téléchargements, par heure de la journée">
              <Colonnes colonnes={data.par_heure.map((h) => ({ label: String(h.heure), valeur: h.n }))} />
            </Carte>
            <Carte titre="Santé de la plateforme">
              <ul className="ad-details">
                <li><span>Étudiants actifs (24 h / 7 j / 30 j)</span><b>{data.sante.actifs_24h} / {data.sante.actifs_7j} / {data.sante.actifs_30j}</b></li>
                <li><span>E-mails confirmés</span><b>{data.sante.verifies} / {data.sante.comptes}</b></li>
                <li><span>Confirmés mais jamais connectés</span><b>{data.sante.jamais_connectes}</b></li>
                <li><span>Comptes suspendus</span><b>{data.sante.suspendus}</b></li>
                <li><span>Étudiants ayant déposé un document</span><b>{data.sante.deposants}</b></li>
                <li><span>Documents publiés / masqués</span><b>{data.sante.documents} / {data.sante.masques}</b></li>
                <li><span>Documents jamais téléchargés</span><b>{data.sante.jamais_telecharges}</b></li>
                <li><span>Signalements en attente / traités</span><b>{data.sante.signalements_attente} / {data.sante.signalements_traites}</b></li>
                <li><span>Stockage utilisé</span><b>{octets(data.sante.stockage_octets)}</b></li>
                <li><span>Taille moyenne d&apos;un document</span><b>{octets(data.sante.taille_moyenne)}</b></li>
              </ul>
            </Carte>
          </div>

          <div className="ad-grille ad-grille-3">
            <Carte titre="Étudiants par filière" sousTitre="Avec les documents et téléchargements de chaque filière">
              <Barres lignes={data.par_filiere.map((f) => ({
                label: f.code, valeur: f.etudiants,
                sous: `${pluriel(f.documents, 'document')} · ${pluriel(f.telechargements, 'téléchargement')}`,
              }))} />
            </Carte>
            <Carte titre="Étudiants par année">
              <Barres lignes={data.par_annee.map((a) => ({
                label: a.annee, valeur: a.etudiants,
                sous: `${pluriel(a.documents, 'document')} · ${pluriel(a.telechargements, 'téléchargement')}`,
              }))} />
            </Carte>
            <Carte titre="Documents par type">
              <Barres lignes={data.par_type.map((t) => ({
                label: nomType(t.type), valeur: t.documents, sous: pluriel(t.telechargements, 'téléchargement'),
              }))} />
            </Carte>
          </div>

          <div className="ad-grille ad-grille-2">
            <Carte titre="Documents les plus téléchargés" sousTitre="Depuis le début">
              <Barres lignes={data.top_telecharges.filter((d) => d.nb_telechargements > 0).map((d) => docLigne(d, d.nb_telechargements))}
                vide="Aucun téléchargement pour l'instant." />
            </Carte>
            <Carte titre="Documents les plus lus" sousTitre={`Sur ${jours === 365 ? '1 an' : `${jours} jours`}`}>
              <Barres lignes={data.top_vus.map((d) => docLigne(d, d.vues))} vide="Aucune lecture sur cette période." />
            </Carte>
            <Carte titre="Meilleurs contributeurs" sousTitre="Étudiants qui ont déposé le plus de documents">
              <Barres lignes={data.top_deposants.map((u) => personneLigne(u, u.documents, pluriel(u.telechargements, 'téléchargement')))}
                vide="Personne n'a encore déposé de document." />
            </Carte>
            <Carte titre="Étudiants les plus actifs" sousTitre={`Lectures et téléchargements sur ${jours === 365 ? '1 an' : `${jours} jours`}`}>
              <Barres lignes={data.plus_actifs.map((u) => personneLigne(u, u.actions))} vide="Aucune activité sur cette période." />
            </Carte>
          </div>
        </div>
      )}
    </>
  )
}

export default function PageStatistiques() {
  return <AdminShell><Statistiques /></AdminShell>
}