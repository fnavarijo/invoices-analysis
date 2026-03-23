'use client'
import { useState, useMemo } from 'react'
import type { FELLineItem } from '@/lib/types'

const PAGE_SIZE = 50

const COLUMNS: { key: keyof FELLineItem; label: string; numeric?: boolean }[] = [
  { key: '#No', label: '#No', numeric: true },
  { key: 'B/S', label: 'B/S' },
  { key: 'Cantidad', label: 'Cantidad', numeric: true },
  { key: 'Descripcion', label: 'Descripción' },
  { key: 'P. Unitario', label: 'P. Unitario', numeric: true },
  { key: 'Descuentos', label: 'Descuentos', numeric: true },
  { key: 'Otros Descuentos', label: 'Otros Desc.', numeric: true },
  { key: 'Total', label: 'Total', numeric: true },
  { key: 'Impuestos', label: 'Impuestos', numeric: true },
  { key: 'IVA', label: 'IVA', numeric: true },
  { key: 'Archivo', label: 'Archivo' },
]

type SortDir = 'asc' | 'desc'

interface Props {
  items: FELLineItem[]
}

export function DataTable({ items }: Props) {
  const [filter, setFilter] = useState('')
  const [sortKey, setSortKey] = useState<keyof FELLineItem>('#No')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const q = filter.toLowerCase()
    if (!q) return items
    return items.filter(
      (r) =>
        r.Descripcion.toLowerCase().includes(q) ||
        r.NombreEmisor.toLowerCase().includes(q) ||
        r.Archivo.toLowerCase().includes(q)
    )
  }, [items, filter])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages - 1)
  const pageItems = sorted.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)

  function toggleSort(key: keyof FELLineItem) {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(0)
  }

  async function handleExport() {
    const res = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'recepciones.xlsx'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Filter by description, vendor, or filename…"
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(0) }}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleExport}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors whitespace-nowrap"
        >
          Export Excel
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {COLUMNS.map(({ key, label }) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="cursor-pointer px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 hover:text-gray-700 select-none whitespace-nowrap"
                >
                  {label}
                  {sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-8 text-center text-gray-400">
                  No data. Upload XML files first.
                </td>
              </tr>
            ) : (
              pageItems.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  {COLUMNS.map(({ key, numeric }) => (
                    <td
                      key={key}
                      className={`px-3 py-2 text-gray-700 whitespace-nowrap ${numeric ? 'text-right font-mono text-xs' : ''}`}
                    >
                      {typeof row[key] === 'number'
                        ? (row[key] as number).toFixed(2)
                        : String(row[key])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between mt-3 text-sm text-gray-500">
        <span>
          {sorted.length} rows
          {filter ? ` (filtered from ${items.length})` : ''}
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={currentPage === 0}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
          >
            ← Prev
          </button>
          <span>
            Page {currentPage + 1} / {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  )
}
