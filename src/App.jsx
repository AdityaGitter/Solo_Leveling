import { useEffect, useMemo, useState } from 'react'

import { Activity, ArrowRight, Award, CheckCircle2, Crown, Flame, PlusCircle, Shield, Sparkles, Star, Sword, Trash2, UserCog } from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { QuestCard } from './components/QuestCard'

const starterQuests = [
]

const profilePics = Object.entries(
  import.meta.glob('./assets/Profile_pic/*.{svg,png,jpg,jpeg}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
  .map(([path, url]) => ({
    name: path.split('/').pop(),
    url,
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

const DEFAULT_THEME = {
  primary: '#facc15',
  primaryRgb: '250 204 21',
  primarySoft: '#fef3c7',
  primarySoftRgb: '254 243 199',
  primaryStrong: '#ca8a04',
  primaryStrongRgb: '202 138 4',
  contrast: '#0f172a',
}

const STORAGE_KEY = 'one-punch-man-save-v1'

const initialProfile = {
  name: 'Hero',
  picture: '',
  xp: 250,
  level: 1,
  rank: 'C-Class',
  streak: 0,
  totalCompleted: 0,
  totalCreated: starterQuests.length,
  achievements: [],
  lastActiveDate: new Date().toISOString().slice(0, 10),
}

const achievementRules = [
  {
    id: 'first-punch',
    title: 'First Punch',
    description: 'Complete your first hero mission.',
    criteria: (profile) => profile.totalCompleted >= 1,
    icon: CheckCircle2,
  },
  {
    id: 'streak-3',
    title: '3-Day Streak',
    description: 'Complete hero missions 3 days in a row.',
    criteria: (profile) => profile.streak >= 3,
    icon: Sparkles,
  },
  {
    id: 'veteran',
    title: 'Hero Veteran',
    description: 'Complete 50 missions.',
    criteria: (profile) => profile.totalCompleted >= 50,
    icon: Crown,
  },
  {
    id: 'xp-1000',
    title: 'Danger Level Dragon',
    description: 'Earn 1,000 XP.',
    criteria: (profile) => profile.xp >= 1000,
    icon: Flame,
  },
  {
    id: 's-class-ready',
    title: 'S-Class Ready',
    description: 'Reach level 10.',
    criteria: (profile) => profile.level >= 10,
    icon: Shield,
  },
]

const milestoneRules = [
  { id: '1-day', title: '1-Day Hero', subtitle: 'First patrol complete', threshold: 1, icon: ArrowRight, gradient: 'from-amber-400 via-yellow-400 to-red-500' },
  { id: '3-day', title: '3-Day Vigil', subtitle: 'Maintained vigil for three days', threshold: 3, icon: Sparkles, gradient: 'from-orange-400 via-amber-400 to-red-500' },
  { id: '7-day', title: '7-Day S-Class', subtitle: 'One-week hero streak', threshold: 7, icon: Shield, gradient: 'from-red-500 via-orange-400 to-yellow-400' },
  { id: '15-day', title: '15-Day Champion', subtitle: 'Half-month hero run', threshold: 15, icon: Crown, gradient: 'from-red-600 via-amber-400 to-slate-400' },
  { id: '30-day', title: '30-Day Legend', subtitle: 'Month-long hero legend', threshold: 30, icon: Star, gradient: 'from-yellow-400 via-orange-500 to-red-500' },
  { id: '3-month', title: '90-Day Titan', subtitle: '90-day hero mastery', threshold: 90, icon: Flame, gradient: 'from-red-500 via-purple-600 to-yellow-400' },
  { id: '6-month', title: '180-Day Titan', subtitle: 'Half-year endurance', threshold: 180, icon: Crown, gradient: 'from-red-500 via-orange-400 to-yellow-400' },
  { id: '1-year', title: 'Year of Justice', subtitle: '365 days of hero work', threshold: 365, icon: Star, gradient: 'from-yellow-400 via-orange-500 to-red-600' },
]

function calculateLevel(xp) {
  return Math.max(1, Math.floor(xp / 250) + 1)
}

function rankForLevel(level) {
  if (level >= 20) return 'S-Class'
  if (level >= 10) return 'A-Class'
  if (level >= 5) return 'B-Class'
  return 'C-Class'
}



function hexToRgb(hex) {
  const normalized = hex.replace('#', '')
  const expanded = normalized.length === 3
    ? normalized.split('').map((value) => value + value).join('')
    : normalized

  return [0, 2, 4].map((start) => Number.parseInt(expanded.slice(start, start + 2), 16))
}

function rgbToHex([r, g, b]) {
  return "#" + [r, g, b]
    .map(v => v.toString(16).padStart(2, "0"))
    .join("");
}

function rgbToString([r, g, b]) {
  return `${r} ${g} ${b}`;
}

function getThemeColor(image) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const size = 180;

  canvas.width = size;
  canvas.height = size;

  ctx.drawImage(image, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);

  const buckets = new Map();

  for (let i = 0; i < data.length; i += 12) {

    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    if (brightness < 70) continue;
    if (brightness > 235) continue;

    const saturation = max === 0 ? 0 : (max - min) / max;

    if (saturation < 0.22) continue;

    r = Math.round(r / 8) * 8;
    g = Math.round(g / 8) * 8;
    b = Math.round(b / 8) * 8;

    const key = `${r},${g},${b}`;

    const score =
    Math.pow(saturation, 1.8) *
    Math.pow(brightness / 255, 1.2);

    buckets.set(key, (buckets.get(key) || 0) + score);
  }

  let best = [90, 170, 255];
  let bestScore = -1;

  for (const [key, score] of buckets) {
    if (score > bestScore) {
      bestScore = score;
      best = key.split(",").map(Number);
    }
  }

  // brighten slightly
  best = best.map(v => Math.min(255, Math.round(v * 1.15)));

  return best;
}



function brighten(rgb, amount) {
  return rgb.map(c =>
    Math.min(255, Math.round(c + (255 - c) * amount))
  );
}

function darken(rgb, amount) {
  return rgb.map(c =>
    Math.max(0, Math.round(c * (1 - amount)))
  );
}

function getThemeFromRgb(rgb) {

  const primary = brighten(rgb, 0.15);
const soft = brighten(primary, 0.85);
const strong = darken(primary, 0.12);

  return {
    primary: rgbToHex(primary),
    primaryRgb: rgbToString(primary),

    primarySoft: rgbToHex(soft),
    primarySoftRgb: rgbToString(soft),

    primaryStrong: rgbToHex(strong),
    primaryStrongRgb: rgbToString(strong),

    contrast: "#111827",
  };
}

function buildInitialState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) {
    return { profile: initialProfile, quests: starterQuests, history: [], activeView: 'dashboard', themeMode: 'auto' }
  }

  try {
    const parsed = JSON.parse(saved)
    return {
      profile: { ...initialProfile, ...parsed.profile },
      quests: parsed.quests?.length ? parsed.quests : starterQuests,
      history: parsed.history || [],
      activeView: parsed.activeView || 'dashboard',
      themeMode: parsed.themeMode || 'auto',
    }
  } catch {
    return { profile: initialProfile, quests: starterQuests, history: [], activeView: 'dashboard', themeMode: 'auto' }
  }
}

function App() {
  const initialState = buildInitialState()
  const [profile, setProfile] = useState(initialState.profile)
  const [quests, setQuests] = useState(initialState.quests)
  const [history, setHistory] = useState(initialState.history)
  const [activeView, setActiveView] = useState(initialState.activeView)
  const [themeMode, setThemeMode] = useState(initialState.themeMode)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [booted, setBooted] = useState(false)
  const [draft, setDraft] = useState({ title: '', description: '', difficulty: 'Medium', xp: 60, penalty: 10, target: 1 })
  const [nameDraft, setNameDraft] = useState(profile.name)
  const [theme, setTheme] = useState(DEFAULT_THEME)

  useEffect(() => {
    const timer = window.setTimeout(() => setBooted(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (themeMode === 'default' || !profile.picture) {
      setTheme(DEFAULT_THEME)
      return undefined
    }

    let cancelled = false
    const image = new Image()
    image.crossOrigin = 'anonymous'
    
    image.onload = () => {

    if (cancelled) return;

    try {

        const rgb = getThemeColor(image);

        setTheme(getThemeFromRgb(rgb));

    } catch {

        setTheme(DEFAULT_THEME);

    }

};

    image.onerror = () => {
      if (!cancelled) {
        setTheme(DEFAULT_THEME)
      }
    }
    image.src = profile.picture

    return () => {
      cancelled = true
    }
  }, [profile.picture, themeMode])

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
    const payload = { profile, quests, history, activeView, themeMode }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [profile, quests, history, activeView, themeMode])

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
    setThemeMode('auto')
  }

  const handleResetTheme = () => {
    setThemeMode('default')
  }

  const themeStyle = {
    '--theme-primary': theme.primary,
    '--theme-primary-rgb': theme.primaryRgb,
    '--theme-primary-soft': theme.primarySoft,
    '--theme-primary-soft-rgb': theme.primarySoftRgb,
    '--theme-primary-strong': theme.primaryStrong,
    '--theme-primary-strong-rgb': theme.primaryStrongRgb,
    '--theme-contrast': theme.contrast,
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
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-700">Current XP</p>
                <p className="mt-3 text-3xl font-semibold text-black">{stats.totalXp}</p>
              </div>
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-700">Level</p>
                <p className="mt-3 text-3xl font-semibold text-black">{stats.level}</p>
              </div>
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-700">Completion Rate</p>
                <p className="mt-3 text-3xl font-semibold text-black">{stats.completionRate}%</p>
              </div>
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-slate-700">Quest Streak</p>
                <p className="mt-3 text-3xl font-semibold text-black">{profile.streak} days</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1.6rem] border border-red-500/20 bg-yellow-50/90 p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.35em] text-yellow-300">Mission summary</p>
                    <h2 className="mt-2 text-xl font-semibold text-black">Today’s hero chain</h2>
                  </div>
                  <div className="rounded-full border border-yellow-400/25 bg-yellow-400/10 px-3 py-1 text-sm text-yellow-200">{completedCount}/{quests.length}</div>
                </div>
                <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${completionRate}%`,
                      background: 'linear-gradient(90deg, rgb(var(--theme-primary-rgb)) 0%, rgb(var(--theme-primary-soft-rgb)) 55%, rgb(var(--theme-primary-strong-rgb)) 100%)',
                    }}
                  />
                </div>
                <p className="mt-3 text-sm text-slate-700">Clear your hero missions to gain XP and stay undefeated.</p>
              </div>
              <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
                <div className="flex items-center gap-2 text-yellow-700">
                  <Award size={18} />
                  <p className="text-[10px] uppercase tracking-[0.35em]">Recent ranks</p>
                </div>
                <div className="mt-5 space-y-3">
                  {achievementCards.slice(0, 3).map((achievement) => (
                    <div key={achievement.id} className={`rounded-2xl border px-4 py-3 ${achievement.unlocked ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-black/10 bg-yellow-50/80 text-slate-700'}`}>
                      <p className="font-semibold">{achievement.title}</p>
                      <p className="mt-1 text-sm text-slate-700">{achievement.description}</p>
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
            <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.35em] text-red-400">Mission Control</p>
                    <h2 className="mt-2 text-2xl font-semibold text-black">Hero Missions</h2>
                </div>
                <div className="text-sm text-slate-400">{new Date().toLocaleDateString()}</div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-5">
                  <p className="text-sm text-slate-700">Completed</p>
                  <p className="mt-2 text-3xl font-semibold text-black">{completedCount}</p>
                </div>
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-5">
                  <p className="text-sm text-slate-700">Daily completion</p>
                  <p className="mt-2 text-3xl font-semibold text-black">{completionRate}%</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
              <div className="space-y-4">
                {quests.map((quest) => (
                  <QuestCard key={quest.id} quest={quest} onToggle={handleQuestToggle} onDelete={handleQuestDelete} />
                ))}
              </div>
              <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
                <div className="flex items-center gap-2 text-yellow-700">
                  <PlusCircle size={18} />
                    <p className="text-[10px] uppercase tracking-[0.35em]">Log a new mission</p>
                </div>
                <form onSubmit={handleCreateQuest} className="mt-6 space-y-4">
                  <div>
                    <label className="text-sm text-slate-700">Mission title</label>
                    <input
                      value={draft.title}
                      onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                      className="mt-2 w-full rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none"
                      placeholder="Protect the training hall"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-700">Description</label>
                    <textarea
                      value={draft.description}
                      onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                      className="mt-2 min-h-25 w-full rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none"
                      placeholder="What must be completed today"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select value={draft.difficulty} onChange={(event) => setDraft((current) => ({ ...current, difficulty: event.target.value }))} className="rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none">
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                    <input value={draft.target} onChange={(event) => setDraft((current) => ({ ...current, target: Number(event.target.value) }))} type="number" min="1" className="rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none" placeholder="Target" />
                    <input value={draft.xp} onChange={(event) => setDraft((current) => ({ ...current, xp: Number(event.target.value) }))} type="number" min="10" className="rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none" placeholder="XP reward" />
                  </div>
                  <div>
                    <input value={draft.penalty} onChange={(event) => setDraft((current) => ({ ...current, penalty: Number(event.target.value) }))} type="number" min="5" className="w-full rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none" placeholder="Penalty for failure" />
                  </div>
                    <button type="submit" className="w-full rounded-full border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/15">Create mission</button>
                </form>
              </div>
            </div>
          </div>
        )
      case 'history':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-yellow-400/20 bg-yellow-50/90 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-red-400">Mission Logs</p>
              <h2 className="mt-2 text-2xl font-semibold text-black">Past hero reports</h2>
              <p className="mt-3 text-sm text-slate-700">Every reset stores a daily snapshot. Review XP gains, setbacks, and completed objectives.</p>
            </div>
            <div className="space-y-4">
              {history.length ? (
                history.map((entry) => (
                  <div key={entry.id} className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs uppercase tracking-[0.35em] text-slate-700">{entry.date}</p>
                        <h3 className="mt-2 text-xl font-semibold text-black">{entry.completedQuests}/{entry.totalQuests} objectives completed</h3>
                      </div>
                      <div className="flex gap-3 text-sm text-slate-700">
                        <span className="rounded-2xl bg-yellow-100 px-3 py-2">XP +{entry.xpEarned}</span>
                        <span className="rounded-2xl bg-yellow-100 px-3 py-2">Penalty -{entry.xpLost}</span>
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-slate-700">{entry.note}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6 text-slate-700">No history yet. Complete today’s quests and return tomorrow for a report.</div>
              )}
            </div>
          </div>
        )
      case 'achievements':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-red-400">Rank Board</p>
              <h2 className="mt-2 text-2xl font-semibold text-black">Hero ranks</h2>
              <p className="mt-3 text-sm text-slate-700">Unlock milestones by earning XP, keeping streaks, and completing quests.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {achievementCards.map((achievement) => {
                const Icon = achievement.icon
                return (
                  <div key={achievement.id} className={`rounded-3xl border p-6 ${achievement.unlocked ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-black/10 bg-yellow-50/80 text-slate-700'}`}>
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

            <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-yellow-700">Streak milestones</p>
              <h2 className="mt-2 text-2xl font-semibold text-black">Decorative power tiers</h2>
              <p className="mt-3 text-sm text-slate-700">Reach completion streaks and unlock visual tier badges aligned to your power progression.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {milestoneRules.map((milestone) => {
                const Icon = milestone.icon
                const unlocked = profile.streak >= milestone.threshold
                return (
                  <div key={milestone.id} className={`rounded-3xl border p-5 shadow-[0_0_25px_rgba(0,0,0,0.04)] transition ${unlocked ? 'border-yellow-400/30 bg-yellow-50/80 text-yellow-700' : 'border-black/10 bg-yellow-50/80 text-slate-700'}`}>
                    <div className={`mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-linear-to-br ${milestone.gradient} text-white shadow-[0_0_18px_rgba(0,0,0,0.06)]`}>
                      <Icon size={28} />
                    </div>
                    <p className="text-sm uppercase tracking-[0.35em] text-slate-400">{milestone.subtitle}</p>
                    <p className="mt-3 text-lg font-semibold text-black">{milestone.title}</p>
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
            <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
              <p className="text-[10px] uppercase tracking-[0.35em] text-red-400">Hero Stats</p>
              <h2 className="mt-2 text-2xl font-semibold text-black">Power overview</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-5">
                  <p className="text-sm text-slate-700">Total XP</p>
                  <p className="mt-3 text-3xl font-semibold text-black">{stats.totalXp}</p>
                </div>
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-5">
                  <p className="text-sm text-slate-700">Rank</p>
                  <p className="mt-3 text-3xl font-semibold text-black">{profile.rank}</p>
                </div>
                <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-5">
                  <p className="text-sm text-slate-700">Best Quest Streak</p>
                  <p className="mt-3 text-3xl font-semibold text-black">{stats.bestQuestStreak} days</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-yellow-700">XP progress</p>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (stats.xpIntoLevel / 250) * 100)}%`,
                      background: 'linear-gradient(90deg, rgb(var(--theme-primary-rgb)) 0%, rgb(var(--theme-primary-soft-rgb)) 55%, rgb(var(--theme-primary-strong-rgb)) 100%)',
                    }}
                  />
                </div>
                <p className="mt-3 text-sm text-slate-700">{stats.xpIntoLevel}/{250} XP towards the next level.</p>
              </div>
              <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
                <p className="text-sm uppercase tracking-[0.35em] text-yellow-700">Quest output</p>
                <div className="mt-4 text-3xl font-semibold text-black">{profile.totalCompleted}</div>
                <p className="mt-2 text-sm text-slate-700">Total quests completed across your journey.</p>
              </div>
            </div>
          </div>
        )
      case 'settings':
        return (
          <div className="space-y-6">
            <div className="rounded-[1.6rem] border border-black/10 bg-yellow-50/90 p-6">
              <div className="flex items-center gap-3 text-yellow-700">
                <UserCog size={18} />
                <p className="text-[10px] uppercase tracking-[0.35em]">Settings</p>
              </div>
              <h2 className="mt-2 text-2xl font-semibold text-black">System preferences</h2>
              <p className="mt-3 text-sm text-slate-700">Update your profile or reset the system when you want a fresh start.</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <label className="text-sm text-slate-700">Hero name</label>
                <div className="mt-3 flex gap-3">
                  <input
                    value={nameDraft}
                    onChange={(event) => setNameDraft(event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none"
                  />
                  <button type="button" onClick={handleNameSave} className="rounded-2xl border border-black/10 bg-yellow-400/10 px-4 py-3 text-sm text-black">Save</button>
                </div>
              </div>
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <label className="text-sm text-slate-700">Hero portrait</label>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-20 w-20 overflow-hidden rounded-full border border-black/10 bg-yellow-100">
                    {profile.picture ? (
                      <img src={profile.picture} alt="Selected profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-yellow-100 text-xs uppercase tracking-[0.35em] text-slate-700">None</div>
                    )}
                  </div>
                  <select
                    value={profile.picture}
                    onChange={(event) => handlePictureChange(event.target.value)}
                    className="w-full rounded-2xl border border-black/10 bg-yellow-50/80 px-4 py-3 text-sm text-slate-800 outline-none"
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
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm text-red-500">Danger zone</p>
                <button type="button" onClick={handleResetData} className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 transition hover:bg-red-500/15">
                  <Trash2 size={16} />
                  Reset all data
                </button>
              </div>
              <div className="rounded-3xl border border-black/10 bg-yellow-50/80 p-6">
                <p className="text-sm text-slate-700">Theme controls</p>
                <p className="mt-2 text-sm text-slate-700">
                  Current mode: <span className="font-semibold text-black">{themeMode === 'default' ? 'Default' : 'Auto from profile picture'}</span>
                </p>
                <button type="button" onClick={handleResetTheme} className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-black/10 bg-yellow-400/10 px-4 py-3 text-sm text-black transition hover:bg-yellow-400/15">
                  Reset theme only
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
    <div className="theme-shell min-h-screen w-full saitama-bg saitama-text" style={themeStyle}>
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
          <div className="rounded-4xl border border-black/10 bg-yellow-50/90 p-4 shadow-[0_0_40px_rgba(0,0,0,0.06)] backdrop-blur-xl md:p-8">
            {activeView === 'dashboard' && (
              <>
                <header className="rounded-[1.6rem] border border-black/10 bg-yellow-100 p-8 md:p-10">
                  <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-4xl">
                      <p className="text-[10px] uppercase tracking-[0.45em] text-amber-300">Hero Association</p>
                      <h1 className={`text-4xl font-semibold text-black md:text-6xl ${booted ? 'opacity-100' : 'opacity-0'}`}>
                        Stand tall, {profile.name}.
                      </h1>
                      <p className="mt-4 text-base text-slate-700 md:text-lg">
                        Your hero missions are ready. Keep your patrol streak strong and your rank rising.
                      </p>
                    </div>
                    <div className="rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-4 text-sm text-red-200">
                      <div className="flex items-center gap-3">
                        <Sparkles size={18} />
                        <span>Current date: {new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </header>

                <div className="mt-6 overflow-hidden rounded-4xl border border-black/10 bg-yellow-50/90 p-5 shadow-[0_0_30px_rgba(0,0,0,0.06)]">
                  <div className="relative flex flex-col gap-6 overflow-hidden rounded-[1.8rem] bg-yellow-50/90 p-6 md:flex-row md:items-center md:justify-between">
                    <div className="relative z-10 max-w-2xl">
                      <p className="text-[10px] uppercase tracking-[0.45em] text-yellow-300">Hero Profile</p>
                      <h2 className="mt-3 text-3xl font-semibold text-black md:text-4xl">One Punch Mode</h2>
                      <p className="mt-4 max-w-xl text-sm text-slate-300">
                        The strongest hero is on patrol—ready to end threats faster than a single punch.
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-yellow-200">Patrol ready</span>
                        <span className="rounded-full border border-red-400/20 bg-red-400/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-red-200">Threat locked</span>
                      </div>
                    </div>
                    <div className="relative h-72 w-full overflow-hidden rounded-[1.6rem] border border-black/10 bg-yellow-100 p-4 shadow-[0_0_45px_rgba(0,0,0,0.06)] md:h-80 md:w-105">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,0,0,0.02),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(0,0,0,0.02),transparent_30%)]" />
                      {profile.picture ? (
                        <img src={profile.picture} alt="Selected profile" className="relative h-full w-full rounded-[1.6rem] object-cover" />
                      ) : (
                        <div className="relative flex h-full w-full items-center justify-center rounded-[1.6rem] bg-yellow-100 text-sm text-slate-700">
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
