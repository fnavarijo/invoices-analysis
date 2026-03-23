'use client'
import { useDashboard } from '@/app/dashboard/context'
import { SummaryCards } from '@/components/summary-cards'
import { DataTable } from '@/components/data-table'
import Link from 'next/link'

export default function TablePage() {
  const { items } = useDashboard()

  if (items.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-lg">No data loaded.</p>
        <Link href="/dashboard/upload" className="mt-2 inline-block text-blue-600 hover:underline text-sm">
          Upload XML files
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Invoice Data</h1>
      <SummaryCards items={items} />
      <DataTable items={items} />
    </>
  )
}
