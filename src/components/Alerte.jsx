import { CircleAlert, CircleCheck, Info } from 'lucide-react'

const ICONES = { erreur: CircleAlert, succes: CircleCheck, info: Info }

// type : "erreur", "succes" ou "info"
export default function Alerte({ type = 'info', children, style }) {
  const Icone = ICONES[type]
  return (
    <div className={`auth-alert auth-alert-${type}`} role={type === 'erreur' ? 'alert' : undefined} style={style}>
      <Icone size={18} strokeWidth={1.75} />
      <div>{children}</div>
    </div>
  )
}