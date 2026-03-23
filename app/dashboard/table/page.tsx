'use client';
import { useDashboard } from '@/app/dashboard/context';
import { SummaryCards } from '@/components/summary-cards';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';

export default function TablePage() {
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
      <h1 className="text-xl font-semibold mb-4">Invoice Data</h1>
      <SummaryCards items={items} />
      <DataTable items={items} />
    </>
  );
}
