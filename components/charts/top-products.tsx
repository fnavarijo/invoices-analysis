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

export interface TopProductsField {
  label: string;
  key: keyof FELLineItem;
  formatter?: (value: number) => string;
}

interface Props {
  title: string;
  items: FELLineItem[];
  fields: TopProductsField[];
}

export function TopProducts({ title, items, fields }: Props) {
  const [selectedKey, setSelectedKey] = useState<string>(String(fields[0].key));

  const activeField = fields.find((f) => String(f.key) === selectedKey) ?? fields[0];

  const data = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      const label = item.Descripcion;
      const value = item[activeField.key];
      if (typeof value === 'number') {
        map.set(label, (map.get(label) ?? 0) + value);
      }
    }
    return Array.from(map.entries())
      .map(([desc, total]) => ({
        desc: desc.length > 30 ? desc.slice(0, 30) + '…' : desc,
        total: +total.toFixed(2),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15);
  }, [items, activeField]);

  const fmt = activeField.formatter ?? ((v: number) => String(v));

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
        <Select value={selectedKey} onValueChange={setSelectedKey}>
          <SelectTrigger className="h-7 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fields.map((f) => (
              <SelectItem key={String(f.key)} value={String(f.key)} className="text-xs">
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 40 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 11 }}
              tickFormatter={fmt}
            />
            <YAxis
              type="category"
              dataKey="desc"
              width={190}
              tick={{ fontSize: 11 }}
            />
            <Tooltip formatter={(v: unknown) => [fmt(Number(v)), activeField.label]} />
            <Bar dataKey="total" fill="var(--color-chart-2)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
