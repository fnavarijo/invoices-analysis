'use client'
import { useMemo } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { FELLineItem } from '@/lib/types'

const COLORS = ['#3b82f6', '#f97316']

interface Props { items: FELLineItem[] }

export function IvaBreakdown({ items }: Props) {
  const data = useMemo(() => {
    const base = items.reduce((s, i) => s + i.Impuestos, 0)
    const iva = items.reduce((s, i) => s + i.IVA, 0)
    return [
      { name: 'Base gravable', value: +base.toFixed(2) },
      { name: 'IVA', value: +iva.toFixed(2) },
    ]
  }, [items])

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Base Gravable vs IVA</h2>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={90}
            dataKey="value"
            label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(1)}%`}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(v: unknown) => `Q${Number(v).toLocaleString()}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
