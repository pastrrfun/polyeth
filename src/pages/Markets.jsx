import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { CATEGORIES, formatUSD } from '../data/mockData.js'
import { percent, probToAmerican } from '../utils/format.js'
import { useToast } from '../components/Toast.jsx'

export default function Markets() {
  const { markets, legs, addLeg, removeLeg } = useApp()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('volume')
  const toast = useToast()

  const filtered = useMemo(() => {
    let list = markets
    if (category !== 'all') list = list.filter((m) => m.category === category)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter((m) => m.question.toLowerCase().includes(q))
    }
    if (sort === 'volume') list = [...list].sort((a, b) => b.volume - a.volume)
    else if (sort === 'ending') list = [...list].sort((a, b) => new Date(a.endsAt) - new Date(b.endsAt))
    else if (sort === 'yes') list = [...list].sort((a, b) => b.yesProb - a.yesProb)
    return list
  }, [markets, category, query, sort])

  const legFor = (id) => legs.find((l) => l.marketId === id)

  const handleAdd = (id, side, question) => {
    const existing = legFor(id)
    if (existing && existing.side === side) {
      removeLeg(id)
      toast.info('Removed from parlay', question.slice(0, 40) + '…')
    } else {
      addLeg(id, side)
      toast.success(`Added ${side.toUpperCase()} leg`, question.slice(0, 40) + '…')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">Markets</div>
        <div className="flex items-end justify-between flex-wrap gap-4">
          <h1 className="font-display text-4xl md:text-5xl font-bold">Browse predictions</h1>
          <Link to="/parlay" className="btn-ghost text-sm text-plum-100 px-4 py-2 rounded-lg inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-plum-400" />
            Parlay slip · <span className="font-mono">{legs.length}</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="wireframe rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2 bg-ink-800/60 border border-plum-900/60 rounded-lg px-3">
          <svg viewBox="0 0 20 20" className="w-4 h-4 text-plum-300/70" fill="currentColor"><path d="M13 11h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28V12l5 5 1.5-1.5-5-5zm-6 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/></svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search markets…"
            className="flex-1 bg-transparent py-2.5 text-sm text-white placeholder:text-plum-300/50 focus:outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="bg-ink-800/60 border border-plum-900/60 rounded-lg px-3 py-2.5 text-sm text-plum-100 focus:outline-none focus:border-plum-500/60"
        >
          <option value="volume">Sort: Volume</option>
          <option value="ending">Sort: Ending soon</option>
          <option value="yes">Sort: YES probability</option>
        </select>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition border ${
              category === c.id
                ? 'bg-plum-600/25 border-plum-400/60 text-white'
                : 'bg-ink-800/60 border-plum-900/60 text-plum-200/80 hover:border-plum-500/40'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Market grid */}
      {filtered.length === 0 ? (
        <div className="wireframe rounded-2xl p-12 text-center text-plum-200/70">
          No markets match your filters.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
          {filtered.map((m) => {
            const leg = legFor(m.id)
            return (
              <div key={m.id} className="wireframe rounded-2xl p-5 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase tracking-widest text-plum-300/70">{m.category}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-plum-600/15 text-plum-200">{m.tag}</span>
                </div>
                <div className="text-white font-medium leading-snug min-h-[3.5rem] mb-3">{m.question}</div>

                <div className="flex items-center justify-between text-[11px] text-plum-300/70 font-mono mb-3">
                  <span>Vol {formatUSD(m.volume)}</span>
                  <span>Ends {m.endsAt}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-auto">
                  <button
                    onClick={() => handleAdd(m.id, 'yes', m.question)}
                    className={`rounded-lg px-3 py-2.5 text-left transition border ${
                      leg?.side === 'yes'
                        ? 'bg-green-500/25 border-green-400/60'
                        : 'bg-green-500/5 border-green-400/20 hover:bg-green-500/15 hover:border-green-400/40'
                    }`}
                  >
                    <div className="text-[10px] uppercase text-green-300/80">YES</div>
                    <div className="font-mono font-bold text-green-100 text-lg leading-none">{percent(m.yesProb)}</div>
                    <div className="text-[10px] font-mono text-green-300/60 mt-0.5">{probToAmerican(m.yesProb)}</div>
                  </button>
                  <button
                    onClick={() => handleAdd(m.id, 'no', m.question)}
                    className={`rounded-lg px-3 py-2.5 text-left transition border ${
                      leg?.side === 'no'
                        ? 'bg-red-500/25 border-red-400/60'
                        : 'bg-red-500/5 border-red-400/20 hover:bg-red-500/15 hover:border-red-400/40'
                    }`}
                  >
                    <div className="text-[10px] uppercase text-red-300/80">NO</div>
                    <div className="font-mono font-bold text-red-100 text-lg leading-none">{percent(1 - m.yesProb)}</div>
                    <div className="text-[10px] font-mono text-red-300/60 mt-0.5">{probToAmerican(1 - m.yesProb)}</div>
                  </button>
                </div>

                {leg && (
                  <div className="mt-3 text-[10px] font-mono text-plum-200 bg-plum-600/10 border border-plum-500/30 rounded-lg px-2 py-1.5 flex items-center justify-between">
                    <span>In slip · {leg.side.toUpperCase()}</span>
                    <button onClick={() => removeLeg(m.id)} className="text-plum-300 hover:text-white">remove</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
