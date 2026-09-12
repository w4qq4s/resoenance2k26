import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import LogoutButton from "@/components/LogoutButton"
import ClientDashboard from "./ClientDashboard"

export default async function RegistrarDashboard() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect("/registrar/login")
  }

  if (session.user.role !== 'VOLUNTEER' && session.user.role !== 'ADMIN') {
    redirect("/")
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-mono">
      <header className="border-b border-line bg-surface p-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <span className="text-gold font-bold tracking-widest uppercase">System Core</span>
          <span className="text-muted text-xs tracking-widest hidden md:inline-block">// REGISTRAR TERMINAL</span>
        </div>
        <nav className="flex items-center gap-6 text-xs tracking-widest uppercase">
          <span className="text-muted">{session.user.email}</span>
          <LogoutButton className="text-muted hover:text-white transition-colors text-xs tracking-widest uppercase" />
        </nav>
      </header>

      <main className="flex-1 p-6 relative">
        <div className="noise-overlay" aria-hidden="true" />
        <div className="relative z-10 max-w-6xl mx-auto pt-6">
          <ClientDashboard />
        </div>
      </main>
    </div>
  )
}
