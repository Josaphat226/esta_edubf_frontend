import { FileText, ClipboardCheck, BookOpen, PenLine, FlaskConical, Folder } from 'lucide-react'

// Une icône par type de document. Un type inconnu reçoit l'icône « document ».
const ICONES = {
  sujet: FileText,
  ancien_devoir: FileText,
  examen_bts: FileText,
  examen_dts: FileText,
  corrige: ClipboardCheck,
  cours: BookOpen,
  td: PenLine,
  tp: FlaskConical,
  autre: Folder,
}

export const iconeDocument = (code) => ICONES[code] || FileText