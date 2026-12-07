'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, SlidersHorizontal, Plus, Download, SearchX } from 'lucide-react'
import { api } from '@/lib/api'
import PageApp from '@/components/PageApp'
import Alerte from '@/components/Alerte'
import Feuille from '@/components/Feuille'
import Segments from '@/components/Segments'
import Pagination from '@/components/Pagination'
import { ANNEES, TYPES, nomType, formaterTaille, formaterDate } from '@/lib/formats'

// Un groupe de pastilles : on clique pour choisir, on reclique pour enlever
function Pastilles({ titre, options, valeur, onChoisir }) {
  return (
    <div className="panneau-section">
      <h3>{titre}</h3>
      <div className="chips">
        {options.map((o) => (
          <button
            key={o.valeur} type="button"
            className={`chip${valeur === o.valeur ? ' chip-actif' : ''}`}
            onClick={() => onChoisir(valeur === o.valeur ? '' : o.valeur)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

// Le panneau de filtres (à gauche sur ordinateur, dans une feuille sur téléphone)
function PanneauFiltres({ filtres, filieres, changer, reinitialiser }) {
  return (
    <div className="panneau">
      <div className="panneau-tete">
        <strong>Filtres</strong>
        <button type="button" className="panneau-reset" onClick={reinitialiser}>Réinitialiser</button>
      </div>
      <Pastilles
        titre="Type de document"
        options={TYPES.map((t) => ({ valeur: t.code, label: t.nom }))}
        valeur={filtres.type}
        onChoisir={(v) => changer('type', v)}
      />
      <Pastilles
        titre="Filière"
        options={filieres.map((f) => ({ valeur: f.code, label: f.code }))}
        valeur={filtres.filiere}
        onChoisir={(v) => changer('filiere', v)}
      />
      <Pastilles
        titre="Année"
        options={ANNEES.map((a) => ({ valeur: a.code, label: a.code }))}
        valeur={filtres.annee}
        onChoisir={(v) => changer('annee', v)}
      />
    </div>
  )
}

function Carte({ d }) {
  return (
    <Link href={`/sujets/${d.id}`} className="carte" data-type={d.type_document}>
      <div className="carte-ligne">
        <span className="pastille-type">{nomType(d.type_document)}</span>
        <span className="carte-dl"><Download size={14} strokeWidth={2} /> {d.nb_telechargements}</span>
      </div>
      <span className="carte-titre">{d.titre}</span>
      <span className="carte-tags">
             <span className="tag">{(d.filieres?.length ? d.filieres : [d.filiere]).join(' · ')} · {d.annee}</span>
        <span className="tag">{d.matiere}</span>
        {d.annee_academique && <span className="tag">{d.annee_academique}</span>}
      </span>
      <span className="carte-bas">
        <span>{formaterDate(d.date_depot)} · {formaterTaille(d.taille_octets)}</span>
        <span className="carte-voir">Voir →</span>
      </span>
    </Link>
  )
}

function ContenuListe() {
  // Par défaut : aucun filtre, on voit tous les documents
  const [filtres, setFiltres] = useState({
    q: '', filiere: '', annee: '', type: '', mes: false,
  })
  const [recherche, setRecherche] = useState('')
  const [page, setPage] = useState(1)
  const [filieres, setFilieres] = useState([])
  const [resultat, setResultat] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)
  const [feuilleFiltres, setFeuilleFiltres] = useState(false)

  useEffect(() => {
    api.get('/filieres').then((r) => setFilieres(r.data.filieres)).catch(() => {})
  }, [])

  // La recherche par mot ne part qu'après une courte pause dans la frappe
  useEffect(() => {
    const minuteur = setTimeout(() => {
      setFiltres((f) => (f.q === recherche ? f : { ...f, q: recherche }))
      setPage(1)
    }, 350)
    return () => clearTimeout(minuteur)
  }, [recherche])

  // Charge les documents à chaque changement de filtre ou de page
  useEffect(() => {
    let annule = false
    setChargement(true)
    setErreur('')
    api.get('/documents', {
      params: {
        q: filtres.q, filiere: filtres.filiere, annee: filtres.annee,
        type: filtres.type, mes: filtres.mes ? '1' : '', page,
      },
    })
      .then((r) => { if (!annule) setResultat(r.data) })
      .catch((err) => { if (!annule) setErreur(err.message) })
      .finally(() => { if (!annule) setChargement(false) })
    return () => { annule = true }
  }, [filtres, page])

  function changer(champ, valeur) {
    setFiltres((f) => ({ ...f, [champ]: valeur }))
    setPage(1)
  }

  function reinitialiser() {
    setRecherche('')
    setFiltres({ q: '', filiere: '', annee: '', type: '', mes: false })
    setPage(1)
  }

  function allerPage(numero) {
    setPage(numero)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const nbFiltres = [filtres.filiere, filtres.annee, filtres.type].filter(Boolean).length
  const panneau = (
    <PanneauFiltres filtres={filtres} filieres={filieres} changer={changer} reinitialiser={reinitialiser} />
  )

  return (
    <>
      <section className="bande bande-titre">
        <h1>Sujets &amp; cours</h1>
        <p>Les anciens examens, corrigés et cours déposés par les étudiants ESTA.</p>
        <div className="recherche">
          <input
            type="search"
            placeholder="Rechercher un titre, une matière…"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            aria-label="Rechercher"
          />
          <Search size={20} strokeWidth={1.75} />
        </div>
      </section>

      <div className="onglets-bande">
        <Segments
          label="Affichage"
          valeur={filtres.mes}
          onChange={(v) => changer('mes', v)}
          options={[{ valeur: false, label: 'Tous les documents' }, { valeur: true, label: 'Mes dépôts' }]}
        />
      </div>

      <div className="conteneur">
        <div className="mise-en-page">
          <aside className="panneau-bureau">{panneau}</aside>

          <div>
            <div className="liste-haut">
              <p className="resultats-compte">
                {resultat ? <><b>{resultat.total}</b> document{resultat.total > 1 ? 's' : ''} trouvé{resultat.total > 1 ? 's' : ''}</> : 'Chargement…'}
              </p>
              <button type="button" className="btn btn-secondary btn-sm filtres-bouton" onClick={() => setFeuilleFiltres(true)}>
                <SlidersHorizontal size={16} strokeWidth={2} />
                Filtres{nbFiltres > 0 ? ` · ${nbFiltres}` : ''}
              </button>
            </div>

            {erreur && <Alerte type="erreur">{erreur}</Alerte>}

            {chargement && !resultat && (
              <div className="grille">
                {Array.from({ length: 6 }, (_, i) => <div key={i} className="squelette carte-squelette" />)}
              </div>
            )}

            {!erreur && resultat && resultat.documents.length === 0 && (
              <div className="vide">
                <span className="vide-icone"><SearchX size={30} strokeWidth={1.6} /></span>
                <h2>{filtres.mes ? "Tu n'as encore rien déposé" : 'Aucun document trouvé'}</h2>
                <p>
                  {filtres.mes
                    ? 'Les documents que tu partages apparaîtront ici.'
                    : "Essaie d'élargir ta recherche, ou sois le premier à partager un document pour cette classe."}
                </p>
                <div className="vide-actions">
                  <button type="button" className="btn btn-secondary" onClick={reinitialiser}>Tout afficher</button>
                  <Link href="/sujets/deposer" className="btn btn-primary">
                    <Plus size={18} strokeWidth={2.4} />
                    Déposer un document
                  </Link>
                </div>
              </div>
            )}

            {!erreur && resultat && resultat.documents.length > 0 && (
              <>
                <div className={`grille${chargement ? ' grille-attente' : ''}`}>
                  {resultat.documents.map((d) => <Carte key={d.id} d={d} />)}
                </div>
                <Pagination page={page} total={resultat.total} parPage={resultat.par_page} onChange={allerPage} />
              </>
            )}
          </div>
        </div>
      </div>

      <Feuille ouverte={feuilleFiltres} onFermer={() => setFeuilleFiltres(false)} titre="Filtres">
        <div className="panneau-mobile">
          {panneau}
          <button type="button" className="btn btn-primary btn-block" onClick={() => setFeuilleFiltres(false)}>
            Voir les résultats
          </button>
        </div>
      </Feuille>
    </>
  )
}

export default function PageSujets() {
  return (
    <PageApp>
      <ContenuListe />
    </PageApp>
  )
}