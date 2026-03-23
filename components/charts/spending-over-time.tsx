'use client'
import { useMemo } from 'react'
import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import type { FELLineItem } from '@/lib/types'

interface Props { items: FELLineItem[] }

export function SpendingOverTime({ items }: Props) {
  const data = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) {
      const month = item.FechaEmision.slice(0, 7) // "YYYY-MM"
      if (!month || month.length < 7) continue
      map.set(month, (map.get(month) ?? 0) + item.Total)
    }
    const sorted = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    let cumulative = 0
    return sorted.map(([month, total]) => {
      cumulative += total
      return { month, total: +total.toFixed(2), cumulative: +cumulative.toFixed(2) }
    })
  }, [items])

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Spending Over Time</h2>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={data} margin={{ left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `Q${v.toLocaleString()}`} />
          <Tooltip formatter={(v: unknown) => `Q${Number(v).toLocaleString()}`} />
          <Legend />
          <Bar dataKey="total" name="Monthly" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          <Line dataKey="cumulative" name="Cumulative" type="monotone" stroke="#f59e0b" strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
