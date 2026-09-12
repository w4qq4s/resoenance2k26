import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import LogoutButton from "@/components/LogoutButton"
import TeamManager from "@/components/TeamManager"
import { db } from "@/lib/db"
import Link from "next/link"

export default async function RegistrarTeamsDashboard() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect("/registrar/login")
  }

  if (session.user.role !== 'VOLUNTEER' && session.user.role !== 'ADMIN') {
    redirect("/")
  }

  const events = await db.event.findMany({
    include: {
      teams: {
        include: {
          participants: true,
          scores: true
        }
      }
    },
    orderBy: { time: 'asc' }
  })

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-mono">
      <header className="border-b border-line bg-surface p-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <span className="text-gold font-bold tracking-widest uppercase">System Core</span>
          <span className="text-muted text-xs tracking-widest hidden md:inline-block">// REGISTRAR TERMINAL</span>
        </div>
        <nav className="flex items-center gap-6 text-xs tracking-widest uppercase">
          <Link href="/registrar" className="text-muted hover:text-gold transition-colors">Check-In</Link>
          <Link href="/registrar/teams" className="text-gold font-bold">Teams</Link>
          <div className="w-px h-4 bg-line mx-2"></div>
          <span className="text-muted hidden md:inline-block">{session.user.email}</span>
          <LogoutButton className="text-muted hover:text-white transition-colors text-xs tracking-widest uppercase" />
        </nav>
      </header>

      <main className="flex-1 p-6 relative">
        <div className="noise-overlay" aria-hidden="true" />
        <div className="relative z-10 max-w-6xl mx-auto pt-6">
          <div className="mb-12 border-l-2 border-gold pl-6">
            <h1 className="text-3xl font-display text-foreground mb-2 uppercase">
              Team <span className="text-gold">Management</span>
            </h1>
            <p className="text-muted font-mono text-sm tracking-wide">Edit teams, add participants, or remove members.</p>
          </div>
          
          <TeamManager events={events as any} />
        </div>
      </main>
    </div>
  )
}
