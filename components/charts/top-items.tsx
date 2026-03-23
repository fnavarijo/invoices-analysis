'use client'
import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { FELLineItem } from '@/lib/types'

interface Props { items: FELLineItem[] }

export function TopItems({ items }: Props) {
  const data = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) {
      map.set(item.Descripcion, (map.get(item.Descripcion) ?? 0) + item.Total)
    }
    return Array.from(map.entries())
      .map(([desc, total]) => ({
        desc: desc.length > 30 ? desc.slice(0, 30) + '…' : desc,
        total: +total.toFixed(2),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15)
  }, [items])

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Top 15 Items by Total</h2>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 40 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `Q${v.toLocaleString()}`} />
          <YAxis type="category" dataKey="desc" width={190} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: unknown) => [`Q${Number(v).toLocaleString()}`, 'Total']} />
          <Bar dataKey="total" fill="#10b981" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
