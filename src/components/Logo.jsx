import Link from 'next/link'

// Le logo EduBF ESTA (fichier public/images/logo-esta.png).
// À utiliser sur fond clair : le mot « Edu » est noir.
export default function Logo({ href = '/sujets' }) {
  return (
    <Link href={href} className="logo" aria-label="EduBF ESTA">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo-esta.png" alt="EduBF ESTA" width="900" height="290" />
    </Link>
  )
}