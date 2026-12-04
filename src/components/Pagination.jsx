'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, total, parPage, onChange }) {
  const pages = Math.max(1, Math.ceil(total / parPage))
  if (pages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-secondary btn-icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Page précédente">
        <ChevronLeft size={18} strokeWidth={2} />
      </button>
      <span>Page {page} sur {pages}</span>
      <button type="button" className="btn btn-secondary btn-icon" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Page suivante">
        <ChevronRight size={18} strokeWidth={2} />
      </button>
    </nav>
  )
}