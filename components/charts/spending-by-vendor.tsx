'use client';
import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import type { FELLineItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Props {
  items: FELLineItem[];
}

export function SpendingByVendor({ items }: Props) {
  const data = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(
        item.NombreReceptor,
        (map.get(item.NombreReceptor) ?? 0) + item.Total,
      );
    }
    return Array.from(map.entries())
      .map(([vendor, total]) => ({
        vendor: vendor.length > 25 ? vendor.slice(0, 25) + '…' : vendor,
        total: +total.toFixed(2),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15);
  }, [items]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Top Compradores</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ left: 10, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="vendor"
              tick={{ fontSize: 11 }}
              angle={-35}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `Q${v.toLocaleString()}`}
            />
            <Tooltip
              formatter={(v: unknown) => [
                `Q${Number(v).toLocaleString()}`,
                'Total',
              ]}
            />
            <Bar
              dataKey="total"
              fill="var(--color-chart-1)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
