'use client'
import { useState, useMemo } from 'react'
import type { FELLineItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table'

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
        <Input
          placeholder="Filter by description, vendor, or filename…"
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(0) }}
          className="flex-1"
        />
        <Button variant="outline" onClick={handleExport} className="whitespace-nowrap">
          Export Excel
        </Button>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMNS.map(({ key, label }) => (
                <TableHead
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="cursor-pointer select-none text-xs uppercase tracking-wide hover:text-foreground"
                >
                  {label}
                  {sortKey === key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} className="py-8 text-center text-muted-foreground">
                  No data. Upload XML files first.
                </TableCell>
              </TableRow>
            ) : (
              pageItems.map((row, i) => (
                <TableRow key={i}>
                  {COLUMNS.map(({ key, numeric }) => (
                    <TableCell
                      key={key}
                      className={numeric ? 'text-right font-mono text-xs' : ''}
                    >
                      {key === 'B/S' ? (
                        <Badge variant="outline">{String(row[key])}</Badge>
                      ) : typeof row[key] === 'number' ? (
                        (row[key] as number).toFixed(2)
                      ) : (
                        String(row[key])
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between mt-3 text-sm text-muted-foreground">
        <span>
          {sorted.length} rows
          {filter ? ` (filtered from ${items.length})` : ''}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Prev
          </Button>
          <span>
            Page {currentPage + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </Button>
        </div>
      </div>
    </div>
  )
}
