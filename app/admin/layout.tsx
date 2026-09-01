import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import ThemeToggle from "@/components/ThemeToggle"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  
  if (!session || session.user.role !== 'ADMIN') {
    redirect("/judge/login")
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-mono">
      <header className="border-b border-line bg-surface p-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <span className="text-gold font-bold tracking-widest uppercase">System Core</span>
          <span className="text-muted text-xs tracking-widest hidden md:inline-block">// ADMIN TERMINAL</span>
        </div>
        <nav className="flex items-center gap-6 text-xs tracking-widest uppercase">
          <Link href="/admin" className="hover:text-gold transition-colors">Judges</Link>
          <Link href="/admin/teams" className="hover:text-gold transition-colors">Teams</Link>
          <Link href="/" className="text-muted hover:text-white transition-colors">Logout ↗</Link>
        </nav>
      </header>
      <main className="flex-1 p-6 relative">
        <div className="noise-overlay" aria-hidden="true" />
        <div className="relative z-10 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
      <ThemeToggle visible={true} />
    </div>
  )
}
