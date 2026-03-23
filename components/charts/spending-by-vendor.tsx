'use client'
import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { FELLineItem } from '@/lib/types'

interface Props { items: FELLineItem[] }

export function SpendingByVendor({ items }: Props) {
  const data = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) {
      map.set(item.NombreEmisor, (map.get(item.NombreEmisor) ?? 0) + item.Total)
    }
    return Array.from(map.entries())
      .map(([vendor, total]) => ({ vendor: vendor.length > 25 ? vendor.slice(0, 25) + '…' : vendor, total: +total.toFixed(2) }))
      .sort((a, b) => b.total - a.total)
  }, [items])

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Total Spending by Vendor</h2>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ left: 10, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="vendor" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `Q${v.toLocaleString()}`} />
          <Tooltip formatter={(v: unknown) => [`Q${Number(v).toLocaleString()}`, 'Total']} />
          <Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
