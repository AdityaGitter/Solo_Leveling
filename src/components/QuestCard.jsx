import { CheckCircle2, Flame, Sparkles, Swords, TimerReset } from 'lucide-react'

const difficultyStyles = {
  Easy: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-yellow-400/30 bg-yellow-400/10 text-yellow-700',
  Hard: 'border-red-400/30 bg-red-500/10 text-red-700',
}

export function QuestCard({ quest, onToggle, onDelete }) {
  const progressValue = Math.min(100, (quest.progress / quest.target) * 100)

  return (
    <div className="rounded-3xl border border-black/10 bg-yellow-50/90 p-5 shadow-[0_0_18px_rgba(0,0,0,0.06)] backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.3em] ${difficultyStyles[quest.difficulty]}`}>
              {quest.difficulty}
            </span>
            <span className="rounded-full border border-black/10 bg-yellow-100 px-2.5 py-1 text-[10px] uppercase tracking-[0.3em] text-slate-700">
              +{quest.xp} XP
            </span>
          </div>
          <h3 className="mt-3 text-lg font-semibold text-black">{quest.title}</h3>
          {quest.description ? <p className="mt-1 text-sm text-slate-700">{quest.description}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => onDelete(quest.id)}
          className="rounded-full border border-black/10 p-2 text-slate-700 transition hover:border-rose-400/40 hover:text-rose-600"
          aria-label={`Delete ${quest.title}`}
        >
          <TimerReset size={16} />
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-700">
            <span>Progress</span>
            <span>{quest.progress}/{quest.target}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${progressValue}%`,
                background: 'linear-gradient(90deg, rgb(var(--theme-primary-rgb)) 0%, rgb(var(--theme-primary-soft-rgb)) 55%, rgb(var(--theme-primary-strong-rgb)) 100%)',
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 text-sm text-slate-700">
          <div className="rounded-2xl border border-black/10 bg-yellow-50/80 px-3 py-2">
            <div className="flex items-center gap-2">
              <Flame size={14} className="text-orange-400" />
              <span>{quest.currentStreak} day streak</span>
            </div>
          </div>
          <div className="rounded-2xl border border-black/10 bg-yellow-50/80 px-3 py-2">
            <div className="flex items-center gap-2">
              <Swords size={14} className="text-red-500" />
              <span>Penalty {quest.penalty}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="text-xs uppercase tracking-[0.3em] text-slate-700">
          Created {new Date(quest.createdAt).toLocaleDateString()}
        </div>
        <button
          type="button"
          onClick={() => onToggle(quest.id)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
            quest.completed
              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
              : 'border-yellow-400/30 bg-yellow-400/10 text-black hover:shadow-[0_0_24px_rgba(250,204,21,0.12)]'
          }`}
        >
          {quest.completed ? <CheckCircle2 size={16} /> : <Sparkles size={16} />}
          {quest.completed ? 'Quest Cleared' : 'Mark Complete'}
        </button>
      </div>
    </div>
  )
}
