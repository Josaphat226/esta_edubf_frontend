'use client'

import Link from 'next/link'
import { Users, FileText, Download, Eye, TrendingUp, TrendingDown, Flag } from 'lucide-react'
import AdminShell, { Carte, useAdmin } from '@/components/admin/AdminShell'
import { Courbes, Barres } from '@/components/admin/Graphiques'
import { useListe } from '@/components/admin/useListe'
import { nombre, octets, evolution, ilYa, phrase } from '@/lib/adminFormats'
import { initiales, nomType } from '@/lib/formats'

const COURBES = [
  { cle: 'inscriptions', label: 'Inscriptions', couleur: '#F59E0B' },
  { cle: 'depots', label: 'Dépôts', couleur: '#1A1A2E' },
  { cle: 'vues', label: 'Lectures', couleur: '#10B981' },
  { cle: 'telechargements', label: 'Téléchargements', couleur: '#FF6B35' },
]

function Tendance({ actuel, avant }) {
  const v = evolution(actuel, avant)
  if (v === null) return <span className="ad-tend ad-tend-haut"><TrendingUp size={14} /> nouveau</span>
  if (v === 0) return <span className="ad-tend">stable</span>
  return (
    <span className={`ad-tend ${v > 0 ? 'ad-tend-haut' : 'ad-tend-bas'}`}>
      {v > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
      {v > 0 ? '+' : ''}{v} %
    </span>
  )
}

function Tableau() {
  const { admin } = useAdmin()
  const { data, chargement, erreur } = useListe('/admin/overview', {})

  if (chargement && !data) return <p className="app-chargement">Chargement…</p>
  if (erreur || !data) return <p className="app-chargement">{erreur || 'Impossible de charger les données.'}</p>

  const t = data.totaux
  const prenom = (admin.nom || '').split(' ')[0]

  const cartes = [
    { icone: Users, label: 'Étudiants inscrits', valeur: t.comptes, sous: `${t.comptes_verifies} e-mail(s) confirmé(s)`,
      tend: <Tendance actuel={t.inscriptions_7j} avant={t.inscriptions_7j_avant} />, ton: 'ambre' },
    { icone: FileText, label: 'Documents publiés', valeur: t.documents, sous: `${t.depots_7j} cette semaine`,
      tend: <Tendance actuel={t.depots_7j} avant={t.depots_7j_avant} />, ton: 'ink' },
    { icone: Eye, label: 'Lectures', valeur: t.vues, sous: 'depuis le début', ton: 'vert' },
    { icone: Download, label: 'Téléchargements', valeur: t.telechargements, sous: 'depuis le début', ton: 'orange' },
  ]

  return (
    <>
      <section className="ad-bienvenue">
        <div className="ad-bienvenue-texte">
          <h1>Bonjour {prenom}</h1>
          <p>Voici l&apos;état de la plateforme aujourd&apos;hui.</p>
        </div>
        <div className="ad-bienvenue-chiffres">
          <div><b>{nombre(t.actifs_7j)}</b><span>actifs cette semaine</span></div>
          <div><b>{nombre(t.inscriptions_7j)}</b><span>nouveaux inscrits (7 j)</span></div>
          <div><b>{octets(t.stockage_octets)}</b><span>de stockage utilisé</span></div>
        </div>
      </section>

      {t.signalements_en_attente > 0 && (
        <Link href="/admin/signalements" className="ad-alerte">
          <Flag size={18} strokeWidth={1.75} />
          <span><b>{t.signalements_en_attente}</b> signalement{t.signalements_en_attente > 1 ? 's' : ''} en attente de traitement</span>
          <em>Traiter →</em>
        </Link>
      )}

      <div className="ad-cartes">
        {cartes.map((c) => {
          const Icone = c.icone
          return (
            <div key={c.label} className={`ad-stat ad-ton-${c.ton}`}>
              <span className="ad-stat-icone"><Icone size={20} strokeWidth={1.75} /></span>
              <span className="ad-stat-valeur">{nombre(c.valeur)}</span>
              <span className="ad-stat-label">{c.label}</span>
              <span className="ad-stat-pied">{c.tend}<small>{c.sous}</small></span>
            </div>
          )
        })}
      </div>

      <div className="ad-grille ad-grille-2-1">
        <Carte titre="Activité des 30 derniers jours" sousTitre="Touche une courbe dans la légende pour l'afficher ou la masquer"
          droite={<Link href="/admin/statistiques" className="ad-lien-carte">Toutes les statistiques →</Link>}>
          <Courbes serie={data.serie} courbes={COURBES} />
        </Carte>

        <Carte titre="Matières les plus téléchargées">
          <Barres lignes={data.matieres.map((m) => ({ label: m.matiere, valeur: m.telechargements }))}
            vide="Aucun téléchargement pour l'instant." />
        </Carte>
      </div>

      <div className="ad-grille ad-grille-2">
        <Carte titre="Derniers inscrits" droite={<Link href="/admin/etudiants" className="ad-lien-carte">Voir tous →</Link>}>
          {data.derniers_inscrits.length === 0 ? <p className="gr-vide">Aucun inscrit.</p> : (
            <ul className="ad-liste">
              {data.derniers_inscrits.map((u) => (
                <li key={u.id}>
                  <Link href={`/admin/etudiants?q=${encodeURIComponent(u.email)}`} className="ad-ligne">
                    <span className="ad-avatar ad-avatar-s">{initiales(u.prenom, u.nom)}</span>
                    <span className="ad-ligne-corps">
                      <b>{u.prenom} {u.nom}</b>
                      <small>{u.filiere} · {u.annee}{u.email_verifie ? '' : ' · e-mail non confirmé'}</small>
                    </span>
                    <small className="ad-ligne-date">{ilYa(u.date_inscription)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Carte>

        <Carte titre="Activité récente" droite={<Link href="/admin/journal" className="ad-lien-carte">Tout le journal →</Link>}>
          {data.activite.length === 0 ? <p className="gr-vide">Rien pour l&apos;instant : le journal se remplit à partir de maintenant.</p> : (
            <ul className="ad-liste">
              {data.activite.map((e) => {
                const p = phrase(e)
                return (
                  <li key={e.id} className="ad-ligne">
                    <span className={`ad-point ad-point-${e.acteur_type}`} />
                    <span className="ad-ligne-corps">
                      <span><b>{p.qui}</b> {p.texte}{p.cible}</span>
                    </span>
                    <small className="ad-ligne-date">{ilYa(e.date_evenement)}</small>
                  </li>
                )
              })}
            </ul>
          )}
        </Carte>
      </div>

      {data.types.length > 0 && (
        <Carte titre="Documents par type">
          <Barres lignes={data.types.map((x) => ({ label: nomType(x.type), valeur: x.documents }))} />
        </Carte>
      )}
    </>
  )
}

export default function PageAdmin() {
  return (
    <AdminShell>
      <Tableau />
    </AdminShell>
  )
}