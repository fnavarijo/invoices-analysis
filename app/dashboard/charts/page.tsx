'use client';
import { useDashboard } from '@/app/dashboard/context';
import { SpendingByVendor } from '@/components/charts/spending-by-vendor';
import { TopProducts } from '@/components/charts/top-products';
import { TopProductsByVendor } from '@/components/charts/top-products-by-vendor';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Text } from '@/components/ui/text';
import { Card } from '@/components/ui/card';

const TOP_PRODUCTS_FIELDS = [
  { label: 'Cantidad', key: 'Cantidad' as const },
  {
    label: 'Total (Q)',
    key: 'Total' as const,
    formatter: (v: number) => `Q${v.toLocaleString()}`,
  },
  {
    label: 'IVA (Q)',
    key: 'IVA' as const,
    formatter: (v: number) => `Q${v.toLocaleString()}`,
  },
  {
    label: 'P. Unitario',
    key: 'P. Unitario' as const,
    formatter: (v: number) => `Q${v.toLocaleString()}`,
  },
];

export default function ChartsPage() {
  const { items } = useDashboard();

  if (items.length === 0) {
    return (
      <Card className="text-center py-20 text-muted-foreground">
        <p className="text-lg">No data loaded.</p>
        <Button variant="link" asChild className="mt-2">
          <Link href="/dashboard/upload">Upload XML files</Link>
        </Button>
      </Card>
    );
  }

  return (
    <>
      <Text size="h1">Dashboard</Text>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <TopProducts
          title="Top 15 productos"
          items={items}
          fields={TOP_PRODUCTS_FIELDS}
        />
        <SpendingByVendor items={items} />
        <TopProductsByVendor items={items} />
      </div>
    </>
  );
}
