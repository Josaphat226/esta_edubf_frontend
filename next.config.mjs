// Adresse du serveur : en local c'est ton serveur sur le port 3000.
// Les appels du site vers /api/... sont redirigés vers lui.
const BACKEND = process.env.BACKEND_URL || 'http://localhost:3000'

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND}/api/:path*`,
      },
    ]
  },
}

export default nextConfig