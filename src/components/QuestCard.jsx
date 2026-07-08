import { CheckCircle2, Flame, Sparkles, Swords, TimerReset } from 'lucide-react'

const difficultyStyles = {
  Easy: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
  Hard: 'border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300',
}

export function QuestCard({ quest, onToggle, onDelete }) {
  const progressValue = Math.min(100, (quest.progress / quest.target) * 100)

  return (
    <div className="rounded-3xl border border-cyan-400/20 bg-slate-900/70 p-5 shadow-[0_0_40px_rgba(34,211,238,0.10)] backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.3em] ${difficultyStyles[quest.difficulty]}`}>
              {quest.difficulty}
            </span>
            <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] uppercase tracking-[0.3em] text-slate-300">
              +{quest.xp} XP
            </span>
          </div>
          <h3 className="mt-3 text-lg font-semibold text-white">{quest.title}</h3>
          {quest.description ? <p className="mt-1 text-sm text-slate-400">{quest.description}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => onDelete(quest.id)}
          className="rounded-full border border-slate-700/80 p-2 text-slate-400 transition hover:border-rose-400/40 hover:text-rose-300"
          aria-label={`Delete ${quest.title}`}
        >
          <TimerReset size={16} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
            <span>Progress</span>
            <span>{quest.progress}/{quest.target}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-fuchsia-500 transition-all"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-sm text-slate-300">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
            <div className="flex items-center gap-2">
              <Flame size={14} className="text-orange-400" />
              <span>{quest.currentStreak} day streak</span>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-2">
            <div className="flex items-center gap-2">
              <Swords size={14} className="text-cyan-300" />
              <span>Penalty {quest.penalty}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="text-xs uppercase tracking-[0.3em] text-slate-500">
          Created {new Date(quest.createdAt).toLocaleDateString()}
        </div>
        <button
          type="button"
          onClick={() => onToggle(quest.id)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
            quest.completed
              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
              : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:shadow-[0_0_24px_rgba(34,211,238,0.15)]'
          }`}
        >
          {quest.completed ? <CheckCircle2 size={16} /> : <Sparkles size={16} />}
          {quest.completed ? 'Quest Cleared' : 'Mark Complete'}
        </button>
      </div>
    </div>
  )
}
