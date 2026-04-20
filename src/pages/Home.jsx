import React from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { useWeb3 } from '../context/Web3Context.jsx'
import { formatUSD, formatNum } from '../data/mockData.js'
import { percent, probToAmerican } from '../utils/format.js'

export default function Home() {
  const { markets, proposals } = useApp()
  const { isConnected, connect, demoMode, toggleDemo } = useWeb3()

  const hotMarkets = markets.slice(0, 3)
  const activeProposal = proposals.find((p) => p.status === 'Active')
  const totalVolume = markets.reduce((s, m) => s + m.volume, 0)

  return (
    <div className="relative">
      {/* HERO */}
      <section className="relative pt-10 md:pt-16 pb-20 md:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* Eyebrow */}
          <div className="flex justify-center mb-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-plum-500/40 bg-plum-600/10 text-xs font-mono text-plum-200">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-soft" />
              Live on Ethereum · v1.0 beta
            </div>
          </div>

          {/* Headline — outline + filled mix referencing banner's "Move Deploy Manage" */}
          <div className="text-center">
            <h1 className="font-display font-bold tracking-tight text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95]">
              <span className="block text-wireframe animate-fade-up">Stack.</span>
              <span className="block text-white my-1 md:my-2 animate-fade-up" style={{ animationDelay: '0.1s' }}>Predict.</span>
              <span className="block text-wireframe-strong animate-fade-up" style={{ animationDelay: '0.2s' }}>Govern.</span>
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-plum-100/80 text-base sm:text-lg leading-relaxed animate-fade-up" style={{ animationDelay: '0.3s' }}>
              Build parlays across prediction markets. Earn from conviction. Steer the protocol through on-chain DAO governance.
            </p>
          </div>

          {/* CTA row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <Link to="/markets" className="btn-primary text-white font-medium px-6 h-12 rounded-xl inline-flex items-center gap-2">
              Explore Markets
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor"><path d="M10 3l7 7-7 7-1.4-1.4L13.2 11H3V9h10.2L8.6 4.4 10 3z"/></svg>
            </Link>
            {!isConnected ? (
              <button onClick={connect} className="btn-ghost text-plum-100 font-medium px-6 h-12 rounded-xl">
                Connect Wallet
              </button>
            ) : null}
            {!demoMode && (
              <button onClick={toggleDemo} className="text-xs px-4 h-12 rounded-xl border border-amber-400/30 text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 transition inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                Try Demo Mode
              </button>
            )}
          </div>

          {/* Stat strip */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 animate-fade-up" style={{ animationDelay: '0.5s' }}>
            {[
              { label: 'Total Volume', value: formatUSD(totalVolume) },
              { label: 'Live Markets', value: markets.length.toString() },
              { label: 'Active Proposals', value: proposals.filter((p) => p.status === 'Active').length.toString() },
              { label: 'Avg Parlay Odds', value: '+412' }
            ].map((s) => (
              <div key={s.label} className="wireframe rounded-2xl p-4 md:p-5">
                <div className="text-[10px] uppercase tracking-widest text-plum-300/70">{s.label}</div>
                <div className="mt-1.5 font-display text-2xl md:text-3xl font-bold text-white">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BANNER-STYLE 3 CARDS — "Build. Stake. Govern." */}
      <section className="relative py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">How it works</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold">Three moves. One edge.</h2>
          </div>

          <div className="relative grid md:grid-cols-3 gap-4 md:gap-6 items-center">
            {/* Card 1 */}
            <div className="relative md:tilt-left">
              <div className="absolute -top-10 left-6 font-display text-5xl md:text-6xl font-bold text-wireframe pointer-events-none select-none">Build</div>
              <div className="wireframe rounded-2xl p-5 mt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-plum-200/70">Parlay slip</span>
                  <span className="text-[10px] font-mono text-plum-300/70">3 legs</span>
                </div>
                <div className="space-y-2">
                  {hotMarkets.map((m, i) => (
                    <div key={m.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-ink-800/60 border border-plum-900/60">
                      <div className="text-xs text-plum-100 truncate flex-1 pr-2">{m.question.slice(0, 28)}…</div>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${i % 2 === 0 ? 'bg-green-500/15 text-green-300' : 'bg-red-500/15 text-red-300'}`}>
                        {i % 2 === 0 ? 'YES' : 'NO'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-plum-900/60 flex items-center justify-between">
                  <span className="text-xs text-plum-200/70">Combined</span>
                  <span className="font-mono text-lg font-bold text-white">+487</span>
                </div>
              </div>
            </div>

            {/* Card 2 (center) */}
            <div className="relative md:tilt-center md:-my-4">
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 font-display text-5xl md:text-6xl font-bold text-wireframe-strong pointer-events-none select-none">Stake</div>
              <div className="wireframe-strong rounded-2xl p-5 mt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border border-plum-400/40 text-plum-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-plum-300" />
                    Parlay
                  </span>
                  <div className="w-8 h-8 rounded-full grid place-items-center bg-plum-600/20 border border-plum-400/40">
                    <svg viewBox="0 0 20 20" className="w-4 h-4 text-plum-200" fill="currentColor"><path d="M10 2l2.5 5 5.5.8-4 3.9.9 5.5L10 14.8 5.1 17.2 6 11.7 2 7.8 7.5 7 10 2z"/></svg>
                  </div>
                </div>
                <div className="text-2xl md:text-3xl font-display font-bold text-white mb-1">0.25 ETH</div>
                <div className="text-xs text-plum-300/70 font-mono">≈ $812.50 · stake</div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-ink-800/60 border border-plum-900/60 p-2.5">
                    <div className="text-[10px] text-plum-300/70 uppercase">Odds</div>
                    <div className="font-mono text-lg font-bold text-white">+487</div>
                  </div>
                  <div className="rounded-lg bg-plum-600/15 border border-plum-500/40 p-2.5">
                    <div className="text-[10px] text-plum-200/80 uppercase">Payout</div>
                    <div className="font-mono text-lg font-bold text-plum-100">1.47 ETH</div>
                  </div>
                </div>
                <div className="mt-3 text-[10px] font-mono text-plum-300/60 text-center">Settles on-chain · 0.5% fee</div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="relative md:tilt-right">
              <div className="absolute -top-10 right-6 font-display text-5xl md:text-6xl font-bold text-wireframe pointer-events-none select-none">Govern</div>
              <div className="wireframe rounded-2xl p-5 mt-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-plum-200/70">Proposals</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-green-500/15 text-green-300">LIVE</span>
                </div>
                {activeProposal && (
                  <>
                    <div className="text-sm text-white font-medium leading-tight mb-1">{activeProposal.title}</div>
                    <div className="text-[11px] text-plum-300/70 font-mono">Ends {activeProposal.endsAt}</div>
                    <div className="mt-3 space-y-1.5">
                      {(() => {
                        const total = activeProposal.forVotes + activeProposal.againstVotes + activeProposal.abstainVotes
                        const pct = (n) => total ? Math.round((n / total) * 100) : 0
                        return (
                          <>
                            <Row label="For" pct={pct(activeProposal.forVotes)} color="bg-green-400" />
                            <Row label="Against" pct={pct(activeProposal.againstVotes)} color="bg-red-400" />
                            <Row label="Abstain" pct={pct(activeProposal.abstainVotes)} color="bg-plum-400" />
                          </>
                        )
                      })()}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED MARKETS */}
      <section className="relative py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">Live</div>
              <h2 className="font-display text-3xl md:text-4xl font-bold">Hot markets</h2>
            </div>
            <Link to="/markets" className="text-sm text-plum-200 hover:text-white inline-flex items-center gap-1">
              View all
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor"><path d="M10 3l7 7-7 7-1.4-1.4L13.2 11H3V9h10.2L8.6 4.4 10 3z"/></svg>
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {hotMarkets.map((m) => (
              <Link key={m.id} to="/markets" className="group">
                <div className="wireframe rounded-2xl p-5 h-full hover:border-plum-400/60 transition">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] uppercase tracking-widest text-plum-300/70">{m.category}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-plum-600/15 text-plum-200">{m.tag}</span>
                  </div>
                  <div className="text-white font-medium leading-snug min-h-[3rem] group-hover:text-plum-100">{m.question}</div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-green-400/20 bg-green-500/5 px-3 py-2">
                      <div className="text-[10px] uppercase text-green-300/80">YES</div>
                      <div className="font-mono font-bold text-green-200">{percent(m.yesProb)}</div>
                    </div>
                    <div className="rounded-lg border border-red-400/20 bg-red-500/5 px-3 py-2">
                      <div className="text-[10px] uppercase text-red-300/80">NO</div>
                      <div className="font-mono font-bold text-red-200">{percent(1 - m.yesProb)}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-plum-300/70 font-mono">
                    <span>Vol {formatUSD(m.volume)}</span>
                    <span>{probToAmerican(m.yesProb)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function Row({ label, pct, color }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] text-plum-200/80 mb-1">
        <span>{label}</span>
        <span className="font-mono">{pct}%</span>
      </div>
      <div className="progress-track h-1.5">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
