'use client'
import { useMemo } from 'react'
import type { FELLineItem } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'

function fmt(n: number) {
  return new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(n)
}

interface Props {
  items: FELLineItem[]
}

export function SummaryCards({ items }: Props) {
  const stats = useMemo(() => {
    const invoices = new Set(items.map((i) => i.Archivo)).size
    const grandTotal = items.reduce((s, i) => s + i.Total, 0)
    const totalIva = items.reduce((s, i) => s + i.IVA, 0)
    const vendors = new Set(items.map((i) => i.NombreEmisor)).size
    return { invoices, grandTotal, totalIva, vendors }
  }, [items])

  const cards = [
    { label: 'Invoices processed', value: String(stats.invoices) },
    { label: 'Grand total', value: fmt(stats.grandTotal) },
    { label: 'Total IVA', value: fmt(stats.totalIva) },
    { label: 'Unique vendors', value: String(stats.vendors) },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {cards.map(({ label, value }) => (
        <Card key={label}>
          <CardContent className="pt-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
            <p className="mt-1 text-xl font-semibold">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
