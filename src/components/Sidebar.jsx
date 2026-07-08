import { BarChart3, History, LayoutGrid, Menu, Settings, Shield, Sparkles, Trophy } from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'quests', label: 'Daily Quests', icon: Sparkles },
  { id: 'history', label: 'Quest History', icon: History },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'stats', label: 'Player Stats', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ activeView, onNavigate, sidebarOpen, toggleSidebar, closeSidebar, profile, stats }) {
  return (
    <>
      <button
        type="button"
        onClick={toggleSidebar}
        className="fixed left-4 top-4 z-40 rounded-full border border-cyan-400/40 bg-slate-950/80 p-3 text-cyan-300 shadow-lg shadow-cyan-950/50 md:hidden"
        aria-label="Toggle navigation"
      >
        <Menu size={18} />
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-cyan-500/20 bg-slate-950/90 p-5 backdrop-blur-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/20 bg-slate-900/70 p-3 shadow-[0_0_35px_rgba(34,211,238,0.12)]">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-cyan-400/30 bg-slate-950">
            {profile?.picture ? (
              <img src={profile.picture} alt="Player avatar" className="h-full w-full object-cover" />
            ) : (
              <Shield size={20} className="text-cyan-300" />
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-cyan-400">Player</p>
            <p className="text-sm font-semibold text-slate-100">{profile?.name || 'Player'}</p>
          </div>
        </div>

        <nav className="mt-8 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeView === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id)
                  closeSidebar()
                }}
                className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                  active
                    ? 'border-cyan-400/50 bg-cyan-500/10 text-cyan-200 shadow-[0_0_30px_rgba(34,211,238,0.16)]'
                    : 'border-transparent bg-slate-900/50 text-slate-400 hover:border-cyan-400/20 hover:bg-slate-900/80 hover:text-slate-200'
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-10 rounded-2xl border border-fuchsia-500/20 bg-gradient-to-br from-slate-900 to-slate-950 p-4">
          <p className="text-[10px] uppercase tracking-[0.35em] text-fuchsia-400">Player Level</p>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold text-white">Lv. {stats.level}</p>
              <p className="text-sm text-slate-400">XP {stats.totalXp} / {stats.level * 250}</p>
            </div>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-fuchsia-500" style={{ width: `${Math.min(100, (stats.totalXp % 250) / 250 * 100)}%` }} />
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
