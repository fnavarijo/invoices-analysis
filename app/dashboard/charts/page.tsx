'use client'
import { useDashboard } from '@/app/dashboard/context'
import { SpendingByVendor } from '@/components/charts/spending-by-vendor'
import { TopItems } from '@/components/charts/top-items'
import { SpendingOverTime } from '@/components/charts/spending-over-time'
import { IvaBreakdown } from '@/components/charts/iva-breakdown'
import Link from 'next/link'

export default function ChartsPage() {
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
      <h1 className="text-xl font-semibold text-gray-800 mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SpendingByVendor items={items} />
        <TopItems items={items} />
        <SpendingOverTime items={items} />
        <IvaBreakdown items={items} />
      </div>
    </>
  )
}
