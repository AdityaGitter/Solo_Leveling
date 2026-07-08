import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, Award, CheckCircle2, Crown, Flame, PlusCircle, Shield, Sparkles, Star, Sword, Trash2, UserCog } from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { QuestCard } from './components/QuestCard'

const starterQuests = [
  {
    id: crypto.randomUUID(),
    title: 'Solve 3 DSA problems',
    description: 'Sharpen your blade with focused algorithmic drills.',
    difficulty: 'Hard',
    xp: 120,
    penalty: 25,
    target: 3,
    progress: 0,
    completed: false,
    createdAt: new Date().toISOString(),
    currentStreak: 0,
    bestStreak: 0,
  },
  {
    id: crypto.randomUUID(),
    title: 'Study development for 2 hours',
    description: 'Advance your craft through disciplined training.',
    difficulty: 'Medium',
    xp: 90,
    penalty: 15,
    target: 2,
    progress: 0,
    completed: false,
    createdAt: new Date().toISOString(),
    currentStreak: 0,
    bestStreak: 0,
  },
  {
    id: crypto.randomUUID(),
    title: 'Exercise for 30 minutes',
    description: 'Keep your body ready for the long ascent.',
    difficulty: 'Easy',
    xp: 60,
    penalty: 10,
    target: 1,
    progress: 0,
    completed: false,
    createdAt: new Date().toISOString(),
    currentStreak: 0,
    bestStreak: 0,
  },
]

const profilePics = Object.entries(
  import.meta.glob('./assets/Profile_pic/*.{svg,png,jpg,jpeg}', {
    eager: true,
    as: 'url',
  }),
)
  .map(([path, url]) => ({
    name: path.split('/').pop(),
    url,
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

const initialProfile = {
  name: 'Player',
  rank: 'E',
  level: 1,
  xp: 0,
  streak: 0,
  totalCompleted: 0,
  totalCreated: starterQuests.length,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  achievements: [],
  picture: profilePics[0]?.url ?? '',
}

const STORAGE_KEY = 'solo-leveling-save-v1'

function calculateLevel(xp) {
  return Math.floor(xp / 250) + 1
}

function rankForLevel(level) {
  if (level >= 12) return 'S'
  if (level >= 9) return 'A'
  if (level >= 6) return 'B'
  if (level >= 3) return 'C'
  return 'E'
}

const achievementRules = [
  { id: 'initiate', title: 'System Initiate', description: 'Complete your first quest.', criteria: (profile) => profile.totalCompleted >= 1, icon: Sparkles },
  { id: 'adventurer', title: 'Adventurer', description: 'Complete 10 quests.', criteria: (profile) => profile.totalCompleted >= 10, icon: Shield },
  { id: 'disciple', title: 'Disciple', description: 'Reach level 5.', criteria: (profile) => profile.level >= 5, icon: Award },
  { id: 'veteran', title: 'Veteran', description: 'Reach level 10.', criteria: (profile) => profile.level >= 10, icon: Crown },
  { id: 'streak', title: 'Unbroken Chain', description: 'Maintain a 7-day level streak.', criteria: (profile) => profile.streak >= 7, icon: Star },
]

const milestoneRules = [
  { id: '1-day', title: '1 Day Flow', subtitle: 'First day completed', threshold: 1, icon: ArrowRight, gradient: 'from-cyan-400 via-sky-500 to-fuchsia-500' },
  { id: '3-day', title: '3 Day Ascend', subtitle: 'Three-day streak', threshold: 3, icon: Sparkles, gradient: 'from-slate-400 via-cyan-400 to-sky-500' },
  { id: '7-day', title: '7 Day Shadow', subtitle: 'One-week chain', threshold: 7, icon: Shield, gradient: 'from-fuchsia-500 via-violet-500 to-cyan-400' },
  { id: '15-day', title: '15 Day Eclipse', subtitle: 'Half-month mastery', threshold: 15, icon: Crown, gradient: 'from-emerald-400 via-cyan-500 to-slate-400' },
  { id: '30-day', title: '30 Day Legend', subtitle: 'Month-long dominance', threshold: 30, icon: Star, gradient: 'from-amber-400 via-orange-500 to-rose-500' },
  { id: '3-month', title: '3 Month Conqueror', subtitle: '90-day streak', threshold: 90, icon: Flame, gradient: 'from-violet-500 via-purple-500 to-fuchsia-500' },
  { id: '6-month', title: '6 Month Ascendant', subtitle: '180-day mastery', threshold: 180, icon: Crown, gradient: 'from-sky-500 via-cyan-400 to-emerald-400' },
  { id: '1-year', title: '1 Year Sovereign', subtitle: '365-day legend', threshold: 365, icon: Star, gradient: 'from-amber-400 via-orange-500 to-red-500' },
]

function buildInitialState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) {
    return { profile: initialProfile, quests: starterQuests, history: [], activeView: 'dashboard' }
  }

  try {
    const parsed = JSON.parse(saved)
    return {
      profile: { ...initialProfile, ...parsed.profile },
      quests: parsed.quests?.length ? parsed.quests : starterQuests,
      history: parsed.history || [],
      activeView: parsed.activeView || 'dashboard',
    }
  } catch {
    return { profile: initialProfile, quests: starterQuests, history: [], activeView: 'dashboard' }
  }
}

function App() {
  const initialState = buildInitialState()
  const [profile, setProfile] = useState(initialState.profile)
  const [quests, setQuests] = useState(initialState.quests)
  const [history, setHistory] = useState(initialState.history)
  const [activeView, setActiveView] = useState(initialState.activeView)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [booted, setBooted] = useState(false)
  const [draft, setDraft] = useState({ title: '', description: '', difficulty: 'Medium', xp: 60, penalty: 10, target: 1 })
  const [nameDraft, setNameDraft] = useState(profile.name)

  useEffect(() => {
    const timer = window.setTimeout(() => setBooted(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    if (profile.lastActiveDate !== today) {
      const completedCount = quests.filter((quest) => quest.completed).length
      const xpEarned = quests.filter((quest) => quest.completed).reduce((sum, quest) => sum + quest.xp, 0)
      const penaltyLost = quests.filter((quest) => !quest.completed).reduce((sum, quest) => sum + quest.penalty, 0)

      const historyEntry = {
        id: `${profile.lastActiveDate}-${Date.now()}`,
        date: profile.lastActiveDate,
        totalQuests: quests.length,
        completedQuests: completedCount,
        xpEarned,
        xpLost: penaltyLost,
        note: completedCount === quests.length ? 'Daily chain fully completed.' : 'Incomplete objectives lowered your XP.',
      }

      const nextQuests = quests.map((quest) => {
        const nextStreak = quest.completed ? quest.currentStreak + 1 : 0
        return {
          ...quest,
          completed: false,
          progress: 0,
          currentStreak: nextStreak,
          bestStreak: quest.completed ? Math.max(quest.bestStreak, nextStreak) : quest.bestStreak,
        }
      })

      setHistory((current) => [historyEntry, ...current])
      setQuests(nextQuests)
      setProfile((current) => ({
        ...current,
        xp: Math.max(0, current.xp + xpEarned - penaltyLost),
        streak: completedCount === quests.length ? current.streak + 1 : 0,
        totalCompleted: current.totalCompleted + completedCount,
        totalCreated: Math.max(current.totalCreated, quests.length),
        lastActiveDate: today,
      }))
    }
  }, [profile.lastActiveDate, quests])

  useEffect(() => {
    const level = calculateLevel(profile.xp)
    const rank = rankForLevel(level)
    if (level !== profile.level || rank !== profile.rank) {
      setProfile((current) => ({ ...current, level, rank }))
    }
  }, [profile.xp, profile.level, profile.rank])

  useEffect(() => {
    const unlocked = achievementRules.filter((rule) => rule.criteria(profile)).map((rule) => rule.id)
    if (JSON.stringify(unlocked) !== JSON.stringify(profile.achievements)) {
      setProfile((current) => ({ ...current, achievements: unlocked }))
    }
  }, [profile, profile.level, profile.totalCompleted, profile.streak])

  useEffect(() => {
    const payload = { profile, quests, history, activeView }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [profile, quests, history, activeView])

  const completedCount = quests.filter((quest) => quest.completed).length
  const completionRate = quests.length ? Math.round((completedCount / quests.length) * 100) : 0

  const stats = useMemo(() => {
    const totalXp = profile.xp
    const level = profile.level
    const xpIntoLevel = totalXp % 250
    const bestQuestStreak = Math.max(0, ...quests.map((quest) => quest.bestStreak))
    return {
      totalXp,
      level,
      xpIntoLevel,
      nextXp: 250 - xpIntoLevel,
      totalQuests: quests.length,
      completedCount,
      completionRate,
      bestQuestStreak,
    }
  }, [profile, quests, completedCount])

  const handleQuestToggle = (id) => {
    const quest = quests.find((item) => item.id === id)
    if (!quest) return

    const newCompleted = !quest.completed
    const xpChange = newCompleted ? quest.xp : -quest.xp
    const completedDelta = newCompleted ? 1 : -1

    setQuests((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: newCompleted,
              progress: newCompleted ? item.target : 0,
              currentStreak: newCompleted ? item.currentStreak + 1 : 0,
              bestStreak: newCompleted ? Math.max(item.bestStreak, item.currentStreak + 1) : item.bestStreak,
            }
          : item,
      ),
    )

    setProfile((current) => ({
      ...current,
      xp: Math.max(0, current.xp + xpChange),
      totalCompleted: Math.max(0, current.totalCompleted + completedDelta),
    }))
  }

  const handleQuestDelete = (id) => {
    setQuests((current) => current.filter((quest) => quest.id !== id))
  }

  const handleCreateQuest = (event) => {
    event.preventDefault()
    if (!draft.title.trim()) return

    const newQuest = {
      id: crypto.randomUUID(),
      title: draft.title.trim(),
      description: draft.description.trim(),
      difficulty: draft.difficulty,
      xp: Number(draft.xp),
      penalty: Number(draft.penalty),
      target: Number(draft.target),
      progress: 0,
      completed: false,
      createdAt: new Date().toISOString(),
      currentStreak: 0,
      bestStreak: 0,
    }

    setQuests((current) => [newQuest, ...current])
    setProfile((current) => ({ ...current, totalCreated: current.totalCreated + 1 }))
    setDraft({ title: '', description: '', difficulty: 'Medium', xp: 60, penalty: 10, target: 1 })
  }

  const handleNameSave = () => {
    setProfile((current) => ({ ...current, name: nameDraft }))
  }

  const handlePictureChange = (picture) => {
    setProfile((current) => ({ ...current, picture }))
  }

  const handleResetData = () => {
    localStorage.removeItem(STORAGE_KEY)
    window.location.reload()
  }

  const achievementCards = achievementRules.map((rule) => ({
    ...rule,
    unlocked: profile.achievements.includes(rule.id),
  }))

  const menuContent = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Current XP</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.totalXp}</p>
              </div>
              <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Level</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.level}</p>
              </div>
              <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Completion Rate</p>
                <p className="mt-3 text-3xl font-semibold text-white">{stats.completionRate}%</p>
              </div>
              <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Quest Streak</p>
                <p className="mt-3 text-3xl font-semibold text-white">{profile.streak} days</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Quest summary</p>
                    <h2 className="mt-2 text-xl font-semibold text-white">Today’s objective chain</h2>
                  </div>
                  <div className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">{completedCount}/{quests.length}</div>
                </div>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-fuchsia-500" style={{ width: `${completionRate}%` }} />
                </div>
                <p className="mt-3 text-sm text-slate-400">Complete your daily quests to stock XP and avoid penalties.</p>
              </div>
              <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
                <div className="flex items-center gap-2 text-cyan-300">
                  <Award size={18} />
                  <p className="text-[10px] uppercase tracking-[0.35em]">Recent achievements</p>
                </div>
                <div className="mt-5 space-y-3">
                  {achievementCards.slice(0, 3).map((achievement) => (
                    <div key={achievement.id} className={`rounded-2xl border px-4 py-3 ${achievement.unlocked ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-slate-800 bg-slate-950/70 text-slate-300'}`}>
                      <p className="font-semibold">{achievement.title}</p>
                      <p className="mt-1 text-sm text-slate-400">{achievement.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      case 'quests':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Quest Journal</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Daily Quests</h2>
                </div>
                <div className="text-sm text-slate-400">{new Date().toLocaleDateString()}</div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Completed</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{completedCount}</p>
                </div>
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Daily completion</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{completionRate}%</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
              <div className="space-y-4">
                {quests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} onToggle={handleQuestToggle} onDelete={handleQuestDelete} />
                ))}
              </div>
              <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
                <div className="flex items-center gap-2 text-cyan-300">
                  <PlusCircle size={18} />
                  <p className="text-[10px] uppercase tracking-[0.35em]">Forge a new quest</p>
                </div>
                <form onSubmit={handleCreateQuest} className="mt-6 space-y-4">
                  <div>
                    <label className="text-sm text-slate-400">Quest title</label>
                    <input
                      value={draft.title}
                      onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                      className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none"
                      placeholder="Protect the training hall"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400">Description</label>
                    <textarea
                      value={draft.description}
                      onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                      className="mt-2 min-h-[100px] w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none"
                      placeholder="What must be completed today"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select value={draft.difficulty} onChange={(event) => setDraft((current) => ({ ...current, difficulty: event.target.value }))} className="rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none">
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                    <input value={draft.target} onChange={(event) => setDraft((current) => ({ ...current, target: Number(event.target.value) }))} type="number" min="1" className="rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none" placeholder="Target" />
                    <input value={draft.xp} onChange={(event) => setDraft((current) => ({ ...current, xp: Number(event.target.value) }))} type="number" min="10" className="rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none" placeholder="XP reward" />
                  </div>
                  <div>
                    <input value={draft.penalty} onChange={(event) => setDraft((current) => ({ ...current, penalty: Number(event.target.value) }))} type="number" min="5" className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none" placeholder="Penalty for failure" />
                  </div>
                  <button type="submit" className="w-full rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/15">Create quest</button>
                </form>
              </div>
            </div>
          </div>
        )
      case 'history':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Quest History</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Past daily reports</h2>
              <p className="mt-3 text-sm text-slate-400">Every reset stores a daily snapshot. Review XP gains, setbacks, and completed objectives.</p>
            </div>
            <div className="space-y-4">
              {history.length ? (
                history.map((entry) => (
                  <div key={entry.id} className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.35em] text-slate-400">{entry.date}</p>
                        <h3 className="mt-2 text-xl font-semibold text-white">{entry.completedQuests}/{entry.totalQuests} objectives completed</h3>
                      </div>
                      <div className="flex gap-3 text-sm text-slate-300">
                        <span className="rounded-2xl bg-slate-900/80 px-3 py-2">XP +{entry.xpEarned}</span>
                        <span className="rounded-2xl bg-slate-900/80 px-3 py-2">Penalty -{entry.xpLost}</span>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-400">{entry.note}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6 text-slate-400">No history yet. Complete today’s quests and return tomorrow for a report.</div>
              )}
            </div>
          </div>
        )
      case 'achievements':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Achievements</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">System accolades</h2>
              <p className="mt-3 text-sm text-slate-400">Unlock milestones by earning XP, keeping streaks, and completing quests.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {achievementCards.map((achievement) => {
                const Icon = achievement.icon
                return (
                  <div key={achievement.id} className={`rounded-3xl border p-6 ${achievement.unlocked ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-slate-800 bg-slate-950/70 text-slate-300'}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{achievement.title}</p>
                        <p className="mt-2 text-sm text-slate-400">{achievement.description}</p>
                      </div>
                      <Icon size={24} className={achievement.unlocked ? 'text-emerald-300' : 'text-slate-500'} />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Streak milestones</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Decorative power tiers</h2>
              <p className="mt-3 text-sm text-slate-400">Reach completion streaks and unlock visual tier badges aligned to your power progression.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {milestoneRules.map((milestone) => {
                const Icon = milestone.icon
                const unlocked = profile.streak >= milestone.threshold
                return (
                  <div key={milestone.id} className={`rounded-3xl border p-5 shadow-[0_0_25px_rgba(56,189,248,0.12)] transition ${unlocked ? 'border-cyan-400/30 bg-slate-900/80 text-cyan-100' : 'border-slate-800 bg-slate-950/70 text-slate-400'}`}>
                    <div className={`mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br ${milestone.gradient} text-white shadow-[0_0_30px_rgba(14,165,233,0.25)]`}>
                      <Icon size={28} />
                    </div>
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{milestone.subtitle}</p>
                    <p className="mt-3 text-lg font-semibold text-white">{milestone.title}</p>
                    <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                      <span>{milestone.threshold}d</span>
                      <span className={`${unlocked ? 'text-emerald-300' : 'text-slate-500'}`}>{unlocked ? 'Unlocked' : 'Locked'}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      case 'stats':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-cyan-400">Player Stats</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Character overview</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Total XP</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{stats.totalXp}</p>
                </div>
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Rank</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{profile.rank}</p>
                </div>
                <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Best Quest Streak</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{stats.bestQuestStreak} days</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">XP progress</p>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-fuchsia-500" style={{ width: `${Math.min(100, (stats.xpIntoLevel / 250) * 100)}%` }} />
                </div>
                <p className="mt-3 text-sm text-slate-400">{stats.xpIntoLevel}/{250} XP towards the next level.</p>
              </div>
              <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">Quest output</p>
                <div className="mt-4 text-3xl font-semibold text-white">{profile.totalCompleted}</div>
                <p className="mt-2 text-sm text-slate-400">Total quests completed across your journey.</p>
              </div>
            </div>
          </div>
        )
      case 'settings':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-cyan-400/20 bg-slate-900/70 p-6">
              <div className="flex items-center gap-3 text-cyan-300">
                <UserCog size={18} />
                <p className="text-[10px] uppercase tracking-[0.35em]">Settings</p>
              </div>
              <h2 className="mt-2 text-2xl font-semibold text-white">System preferences</h2>
              <p className="mt-3 text-sm text-slate-400">Update your profile or reset the system when you want a fresh start.</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                <label className="text-sm text-slate-400">Player name</label>
                <div className="mt-3 flex gap-3">
                  <input
                    value={nameDraft}
                    onChange={(event) => setNameDraft(event.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none"
                  />
                  <button type="button" onClick={handleNameSave} className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-200">Save</button>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                <label className="text-sm text-slate-400">Profile avatar</label>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-20 w-20 overflow-hidden rounded-full border border-cyan-400/20 bg-slate-900">
                    {profile.picture ? (
                      <img src={profile.picture} alt="Selected profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-slate-800 text-xs uppercase tracking-[0.35em] text-slate-400">None</div>
                    )}
                  </div>
                  <select
                    value={profile.picture}
                    onChange={(event) => handlePictureChange(event.target.value)}
                    className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-100 outline-none"
                  >
                    {profilePics.map((pic) => (
                      <option key={pic.name} value={pic.url}>
                        {pic.name.replace(/\.(svg|png|jpe?g)$/, '')}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-3 text-sm text-slate-400">Choose a profile picture from the Profile_pic folder to display on the home page.</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6">
                <p className="text-sm text-slate-400">Danger zone</p>
                <button type="button" onClick={handleResetData} className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 transition hover:bg-rose-500/15">
                  <Trash2 size={16} />
                  Reset all data
                </button>
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen w-full bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#030712_45%,_#020617_100%)] text-slate-200">
      <div className="flex min-h-screen w-full flex-col md:flex-row">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
          sidebarOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen((current) => !current)}
          closeSidebar={() => setSidebarOpen(false)}
          profile={profile}
          stats={stats}
        />

        <main className="flex-1 px-4 pb-12 md:px-10 md:pb-12 md:ml-72">
          <div className="rounded-[2rem] border border-cyan-400/20 bg-slate-950/70 p-4 shadow-[0_0_80px_rgba(34,211,238,0.08)] backdrop-blur-xl md:p-8">
            {activeView === 'dashboard' && (
              <>
                <header className="rounded-[1.6rem] border border-cyan-400/20 bg-gradient-to-br from-slate-900/80 to-slate-950/90 p-8 md:p-10">
                  <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-4xl">
                      <p className="text-[10px] uppercase tracking-[0.45em] text-cyan-400">System Online</p>
                      <h1 className={`text-4xl font-semibold text-white md:text-6xl ${booted ? 'opacity-100' : 'opacity-0'}`}>
                        Welcome back, {profile.name}.
                      </h1>
                      <p className="mt-4 text-base text-slate-400 md:text-lg">
                        Your daily quests are active. Keep your streaks steady and your XP rising.
                      </p>
                    </div>
                    <div className="rounded-3xl border border-fuchsia-500/20 bg-fuchsia-500/10 px-6 py-4 text-sm text-fuchsia-200">
                      <div className="flex items-center gap-3">
                        <Sparkles size={18} />
                        <span>Current date: {new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </header>

                <div className="mt-6 overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-slate-900/70 p-5 shadow-[0_0_60px_rgba(14,165,233,0.16)]">
                  <div className="relative flex flex-col gap-6 overflow-hidden rounded-[1.8rem] bg-slate-950/90 p-6 md:flex-row md:items-center md:justify-between">
                    <div className="relative z-10 max-w-2xl">
                      <p className="text-[10px] uppercase tracking-[0.45em] text-cyan-400">Main Character</p>
                      <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">Arcane Slayer</h2>
                      <p className="mt-4 max-w-xl text-sm text-slate-400">
                        The system’s chosen protagonist emerges in the mist—ready to conquer daily quests and ascend through hidden power tiers.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <span className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-cyan-200">Quest-ready</span>
                        <span className="rounded-full border border-fuchsia-500/20 bg-fuchsia-500/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-fuchsia-200">System bonded</span>
                      </div>
                    </div>
                    <div className="relative h-72 w-full overflow-hidden rounded-[1.6rem] border border-cyan-400/20 bg-gradient-to-br from-slate-950/80 to-slate-900/100 p-4 shadow-[0_0_45px_rgba(56,189,248,0.16)] md:h-80 md:w-[420px]">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.16),transparent_30%)]" />
                      {profile.picture ? (
                        <img src={profile.picture} alt="Selected profile" className="relative h-full w-full rounded-[1.6rem] object-cover" />
                      ) : (
                        <div className="relative flex h-full w-full items-center justify-center rounded-[1.6rem] bg-slate-900 text-sm text-slate-400">
                          No profile image selected
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            <section className="mt-8">{menuContent()}</section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
