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
  title: string;
  items: FELLineItem[];
  labelHandler: (item: FELLineItem) => string;
  valueHandler: (item: FELLineItem) => number;
  valueFormatter: (value: any) => string;
}

export function TopItems({
  title,
  items,
  labelHandler,
  valueHandler,
  valueFormatter,
}: Props) {
  const data = useMemo(() => {
    const map = new Map<string, number>();

    for (const item of items) {
      map.set(
        labelHandler(item),
        (map.get(item.Descripcion) ?? 0) + valueHandler(item),
      );
    }

    return Array.from(map.entries())
      .map(([desc, total]) => ({
        desc: desc.length > 30 ? desc.slice(0, 30) + '…' : desc,
        total: +total.toFixed(2),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15);
  }, [items]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 10, right: 40 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => valueFormatter(v)}
            />
            <YAxis
              type="category"
              dataKey="desc"
              width={190}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={(value: unknown) => [valueFormatter(value), 'Total']}
            />
            <Bar
              dataKey="total"
              fill="var(--color-chart-2)"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
