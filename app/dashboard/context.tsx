'use client'
import { createContext, useContext, useState } from 'react'
import type { FELLineItem } from '@/lib/types'

interface DashboardContextValue {
  items: FELLineItem[]
  setItems: (items: FELLineItem[]) => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<FELLineItem[]>([])
  return (
    <DashboardContext.Provider value={{ items, setItems }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used inside DashboardProvider')
  return ctx
}
