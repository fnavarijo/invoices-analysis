'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

const links = [
  { href: '/dashboard/upload', label: 'Upload' },
  { href: '/dashboard/table', label: 'Table' },
  { href: '/dashboard/charts', label: 'Charts' },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-sm">Receipt Analysis</span>
          <Separator orientation="vertical" className="h-4" />
          <nav className="flex gap-1">
            {links.map(({ href, label }) => (
              <Button
                key={href}
                variant={pathname.startsWith(href) ? 'secondary' : 'ghost'}
                size="sm"
                asChild
              >
                <Link href={href}>{label}</Link>
              </Button>
            ))}
          </nav>
        </div>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="sm">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  )
}
