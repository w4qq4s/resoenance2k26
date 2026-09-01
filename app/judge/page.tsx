import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import Link from "next/link"
import ThemeToggle from "@/components/ThemeToggle"

export default async function JudgeDashboard() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect("/judge/login")
  }

  if (session.user.role === 'ADMIN') {
    redirect("/admin")
  }

  const assignments = await db.judgeAssignment.findMany({
    where: { judgeId: session.user.id },
    include: { event: true }
  })

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-mono">
      <header className="border-b border-line bg-surface p-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <span className="text-gold font-bold tracking-widest uppercase">System Core</span>
          <span className="text-muted text-xs tracking-widest hidden md:inline-block">// JUDGE TERMINAL</span>
        </div>
        <nav className="flex items-center gap-6 text-xs tracking-widest uppercase">
          <span className="text-muted">{session.user.email}</span>
          <Link href="/" className="text-muted hover:text-white transition-colors">Logout ↗</Link>
        </nav>
      </header>

      <main className="flex-1 p-6 relative">
        <div className="noise-overlay" aria-hidden="true" />
        <div className="relative z-10 max-w-5xl mx-auto pt-12">
          
          <div className="mb-12 border-l-2 border-gold pl-6">
            <h1 className="text-3xl font-mono text-foreground mb-2 uppercase tracking-widest">
              Assigned <span className="text-gold">Events</span>
            </h1>
            <p className="text-muted font-mono text-sm tracking-wide">Select an event to begin scoring operations.</p>
          </div>

          {assignments.length === 0 ? (
            <div className="border border-line bg-surface/50 p-8 text-center">
              <p className="text-muted tracking-widest uppercase">No events assigned to your clearance level yet.</p>
              <p className="text-xs text-muted mt-2">Contact the system administrator.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {assignments.map(({ event }) => (
                <Link key={event.id} href={`/judge/${event.id}`} className="block border border-line bg-surface p-6 hover:border-gold transition-colors group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-line group-hover:bg-gold transition-colors" />
                  <div className="text-[10px] text-gold tracking-widest uppercase mb-4 flex justify-between items-center">
                    <span>{event.code}</span>
                    <span className="bg-gold/10 px-2 py-1">AUTHORISED</span>
                  </div>
                  <h3 className="text-xl font-light tracking-wide mb-2">{event.name}</h3>
                  <p className="text-xs text-muted leading-relaxed line-clamp-2">{event.description}</p>
                  
                  <div className="mt-8 pt-4 border-t border-line/50 flex justify-between items-center text-xs text-muted group-hover:text-gold transition-colors">
                    <span>INITIATE SCORING</span>
                    <span>→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </div>
      </main>
      <ThemeToggle visible={true} />
    </div>
  )
}
