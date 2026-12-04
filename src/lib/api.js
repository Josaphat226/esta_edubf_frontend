import axios from 'axios'

// Tous les appels passent par /api : Next.js les redirige vers le serveur
// (voir next.config.mjs).
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Transforme les erreurs du serveur en erreurs simples : err.message est
// le texte à afficher, err.code un code éventuel (ex. EMAIL_NON_VERIFIE).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || 'Une erreur est survenue. Vérifie ta connexion et réessaie.'
    const erreur = new Error(message)
    erreur.status = error.response?.status
    erreur.code = error.response?.data?.code
    return Promise.reject(erreur)
  }
)