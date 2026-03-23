import { verifySession } from '@/lib/dal'
import { Nav } from '@/components/nav'
import { DashboardProvider } from './context'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await verifySession()

  return (
    <DashboardProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Nav />
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6">{children}</main>
      </div>
    </DashboardProvider>
  )
}
