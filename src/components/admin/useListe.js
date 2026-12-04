'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'

// Retarde une valeur (utile pour ne chercher qu'après une pause de frappe)
export function useRetard(valeur, ms = 350) {
  const [retardee, setRetardee] = useState(valeur)
  useEffect(() => {
    const minuteur = setTimeout(() => setRetardee(valeur), ms)
    return () => clearTimeout(minuteur)
  }, [valeur, ms])
  return retardee
}

// Charge une liste depuis l'API admin et la recharge quand les paramètres changent.
export function useListe(chemin, params) {
  const cle = JSON.stringify(params)
  const [data, setData] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let annule = false
    setChargement(true)
    setErreur('')
    api.get(chemin, { params })
      .then((r) => { if (!annule) setData(r.data) })
      .catch((err) => { if (!annule) setErreur(err.message) })
      .finally(() => { if (!annule) setChargement(false) })
    return () => { annule = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chemin, cle, version])

  return { data, chargement, erreur, recharger: () => setVersion((v) => v + 1) }
}