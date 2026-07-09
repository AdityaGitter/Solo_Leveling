import { BarChart3, History, LayoutGrid, Menu, Settings, Shield, Sparkles, Trophy } from 'lucide-react'

const navItems = [
  { id: 'dashboard', label: 'Hero HQ', icon: LayoutGrid },
  { id: 'quests', label: 'Missions', icon: Sparkles },
  { id: 'history', label: 'Mission Logs', icon: History },
  { id: 'achievements', label: 'Ranks', icon: Trophy },
  { id: 'stats', label: 'Hero Stats', icon: BarChart3 },
  { id: 'settings', label: 'Command', icon: Settings },
]

export function Sidebar({ activeView, onNavigate, sidebarOpen, toggleSidebar, closeSidebar, profile, stats }) {
  return (
    <>
      <button
        type="button"
        onClick={toggleSidebar}
        className="fixed left-4 top-4 z-40 rounded-full border border-black/10 bg-yellow-50/80 p-3 text-black shadow-md md:hidden"
        aria-label="Toggle navigation"
      >
        <Menu size={18} />
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 border-r border-black/10 saitama-bg p-5 backdrop-blur-xl transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-yellow-50/80 p-3 shadow-[0_0_18px_rgba(0,0,0,0.06)]">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-yellow-100">
            {profile?.picture ? (
              <img src={profile.picture} alt="Player avatar" className="h-full w-full object-cover" />
            ) : (
              <Shield size={20} className="text-black" />
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-yellow-700">Player</p>
            <p className="text-sm font-semibold text-slate-800">{profile?.name || 'Player'}</p>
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
                    ? 'border-yellow-400/50 bg-yellow-400/10 text-black shadow-[0_0_18px_rgba(0,0,0,0.08)]'
                    : 'border-transparent bg-yellow-50/60 text-slate-700 hover:border-yellow-400/20 hover:bg-yellow-50/80 hover:text-black'
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="mt-10 rounded-2xl border border-red-500/20 bg-yellow-100 p-4">
          <p className="text-[10px] uppercase tracking-[0.35em] text-yellow-700">Hero Class</p>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-3xl font-semibold text-black">Lv. {stats.level}</p>
              <p className="text-sm text-slate-700">XP {stats.totalXp} / {stats.level * 250}</p>
            </div>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (stats.totalXp % 250) / 250 * 100)}%`,
                    background: 'linear-gradient(90deg, rgb(var(--theme-primary-rgb)) 0%, rgb(var(--theme-primary-soft-rgb)) 55%, rgb(var(--theme-primary-strong-rgb)) 100%)',
                  }}
                />
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
