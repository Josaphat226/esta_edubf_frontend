'use client'

import { useEffect, useRef } from 'react'
import Script from 'next/script'

// Affiche la vérification Cloudflare et renvoie le jeton à la page via
// onToken. Pour la réinitialiser après une erreur, la page change la "key".
export default function Turnstile({ onToken }) {
  const conteneur = useRef(null)
  const widgetId = useRef(null)

  function afficher() {
    if (!window.turnstile || !conteneur.current || widgetId.current !== null) return
    widgetId.current = window.turnstile.render(conteneur.current, {
      sitekey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
      callback: (token) => onToken(token),
      'expired-callback': () => onToken(''),
      'error-callback': () => onToken(''),
    })
  }

  useEffect(() => {
    afficher() // si le script Cloudflare est déjà chargé
    return () => {
      if (window.turnstile && widgetId.current !== null) {
        window.turnstile.remove(widgetId.current)
        widgetId.current = null
      }
    }
  }, [])

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={afficher}
      />
      <div ref={conteneur} style={{ margin: '0.25rem 0' }} />
    </>
  )
}