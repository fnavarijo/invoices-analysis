'use client';
import { useMemo, useState } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Props {
  items: FELLineItem[];
}

const ALL = '__all__';

export function TopProductsByVendor({ items }: Props) {
  const vendors = useMemo(
    () => Array.from(new Set(items.map((i) => i.NombreReceptor))).sort(),
    [items],
  );

  const [selectedVendor, setSelectedVendor] = useState<string>(vendors[0] ?? ALL);

  const data = useMemo(() => {
    const filtered =
      selectedVendor === ALL
        ? items
        : items.filter((i) => i.NombreReceptor === selectedVendor);

    const map = new Map<string, number>();
    for (const item of filtered) {
      map.set(item.Descripcion, (map.get(item.Descripcion) ?? 0) + item.Cantidad);
    }

    return Array.from(map.entries())
      .map(([desc, total]) => ({
        desc: desc.length > 30 ? desc.slice(0, 30) + '…' : desc,
        total: +total.toFixed(2),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15);
  }, [items, selectedVendor]);

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-sm font-semibold">Top productos por receptor</CardTitle>
        <Select value={selectedVendor} onValueChange={setSelectedVendor}>
          <SelectTrigger className="h-7 w-48 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL} className="text-xs">Todos</SelectItem>
            {vendors.map((v) => (
              <SelectItem key={v} value={v} className="text-xs">
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 40 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="desc" width={190} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: unknown) => [Number(v), 'Cantidad']} />
            <Bar dataKey="total" fill="var(--color-chart-3)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
