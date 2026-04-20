import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { useWeb3 } from '../context/Web3Context.jsx'
import { useToast } from '../components/Toast.jsx'
import { parlayCombine, percent, probToAmerican, demoTxHash, shortAddr, sleep } from '../utils/format.js'

export default function Parlay() {
  const { markets, legs, removeLeg, clearLegs, history, recordBet } = useApp()
  const { isConnected, demoMode, connect, balance, setDemoBalance, demoBalance } = useWeb3()
  const toast = useToast()

  const [stake, setStake] = useState('0.1')
  const [placing, setPlacing] = useState(false)

  const legDetails = legs.map((l) => ({
    ...l,
    market: markets.find((m) => m.id === l.marketId)
  })).filter((l) => l.market)

  const { prob, multiplier } = parlayCombine(legDetails)
  const stakeNum = parseFloat(stake) || 0
  const payout = stakeNum * multiplier
  const profit = payout - stakeNum
  const fee = payout * 0.005 // 0.5% house fee on win
  const netPayout = payout - fee

  const canPlace = isConnected && legDetails.length >= 2 && stakeNum > 0 && stakeNum <= parseFloat(balance)
  const reason =
    !isConnected ? 'Connect wallet or enable demo mode' :
    legDetails.length < 2 ? 'Add at least 2 legs for a parlay' :
    stakeNum <= 0 ? 'Enter stake amount' :
    stakeNum > parseFloat(balance) ? 'Insufficient balance' :
    null

  const placeBet = async () => {
    if (!canPlace) return
    setPlacing(true)

    try {
      if (demoMode) {
        // Simulate network latency
        await sleep(1400)
        const txHash = demoTxHash()

        // Deduct stake from demo balance
        setDemoBalance((b) => Math.max(0, b - stakeNum))

        // Simulate resolution — weight by combined prob, but also give a little user luck
        const won = Math.random() < prob
        const entry = {
          id: txHash.slice(0, 10),
          hash: txHash,
          legs: legDetails.map((l) => ({
            question: l.market.question,
            side: l.side,
            prob: l.prob
          })),
          stake: stakeNum,
          odds: multiplier,
          payout: netPayout,
          status: won ? 'won' : 'lost',
          timestamp: Date.now(),
          demo: true
        }
        recordBet(entry)

        // If won, credit payout after a short delay (feels like settlement)
        if (won) {
          await sleep(400)
          setDemoBalance((b) => b + netPayout)
          toast.success(
            `Parlay hit! +${(netPayout - stakeNum).toFixed(4)} ETH`,
            `Tx ${shortAddr(txHash)} · ${legDetails.length} legs cleared`
          )
        } else {
          toast.error(
            `Parlay lost · -${stakeNum.toFixed(4)} ETH`,
            `Tx ${shortAddr(txHash)} · settle on-chain`
          )
        }

        clearLegs()
      } else {
        // Real wallet mode — in a production build this would call the Parlay contract.
        // Without a deployed contract we explain the situation instead of pretending to bet real funds.
        toast.info(
          'Real-money parlays coming soon',
          'Switch to Demo Mode to try the full flow right now.'
        )
      }
    } catch (e) {
      toast.error('Transaction failed', e?.message || 'Unknown error')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">Parlay</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold">Your slip</h1>
        <p className="text-plum-200/70 mt-2 max-w-xl">
          Combine 2 or more legs. Odds multiply. The more legs, the bigger the potential payout — and the thinner the edge.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* LEFT: legs */}
        <div className="lg:col-span-2">
          {legDetails.length === 0 ? (
            <div className="wireframe rounded-2xl p-12 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-plum-600/15 border border-plum-500/30 grid place-items-center mb-4">
                <svg viewBox="0 0 24 24" className="w-7 h-7 text-plum-300" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h16M4 12h10M4 17h7"/></svg>
              </div>
              <div className="text-xl font-display font-bold mb-1">Slip is empty</div>
              <div className="text-sm text-plum-200/70 mb-4">Pick at least two markets to start a parlay.</div>
              <Link to="/markets" className="btn-primary inline-block text-white text-sm font-medium px-5 py-2.5 rounded-lg">
                Browse markets
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {legDetails.map((l, idx) => (
                <div key={l.marketId} className="wireframe rounded-2xl p-4 flex items-start gap-4">
                  <div className="w-8 h-8 shrink-0 rounded-lg grid place-items-center bg-plum-600/15 border border-plum-500/30 text-plum-200 font-mono text-xs font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase tracking-widest text-plum-300/70">{l.market.category}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        l.side === 'yes' ? 'bg-green-500/15 text-green-300' : 'bg-red-500/15 text-red-300'
                      }`}>
                        {l.side.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-white font-medium leading-snug">{l.market.question}</div>
                    <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-plum-300/70">
                      <span>Prob {percent(l.prob, 1)}</span>
                      <span>Odds {probToAmerican(l.prob)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeLeg(l.marketId)}
                    className="shrink-0 w-8 h-8 rounded-lg border border-plum-900/60 text-plum-200/70 hover:text-white hover:border-red-400/40 hover:bg-red-500/10 transition grid place-items-center"
                    title="Remove leg"
                  >
                    <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor"><path d="M6 2h8l1 2h4v2H1V4h4l1-2zM4 7h12l-1 11H5L4 7z"/></svg>
                  </button>
                </div>
              ))}

              <button
                onClick={() => { clearLegs(); toast.info('Slip cleared', '') }}
                className="text-xs text-plum-300/70 hover:text-red-300 transition mt-2"
              >
                Clear all legs
              </button>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-2xl font-bold mb-4">Your parlay history</h2>
              <div className="space-y-2">
                {history.slice(0, 5).map((h) => (
                  <div key={h.id} className="wireframe rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          h.status === 'won' ? 'bg-green-500/15 text-green-300' : 'bg-red-500/15 text-red-300'
                        }`}>
                          {h.status.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-mono text-plum-300/70">{h.legs.length} legs</span>
                        <span className="text-[10px] font-mono text-plum-300/60">{shortAddr(h.hash)}</span>
                      </div>
                      <div className="text-xs text-plum-200/80 truncate">
                        {h.legs.map((l) => l.side.toUpperCase()).join(' · ')}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`font-mono font-bold ${h.status === 'won' ? 'text-green-300' : 'text-red-300'}`}>
                        {h.status === 'won' ? '+' : '-'}{(h.status === 'won' ? (h.payout - h.stake) : h.stake).toFixed(4)} ETH
                      </div>
                      <div className="text-[10px] font-mono text-plum-300/60">stake {h.stake.toFixed(3)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="wireframe-strong rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border border-plum-400/40 text-plum-200">
                <span className="w-1.5 h-1.5 rounded-full bg-plum-300" />
                Parlay · {legDetails.length} {legDetails.length === 1 ? 'leg' : 'legs'}
              </span>
              {demoMode && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-400/30">
                  DEMO
                </span>
              )}
            </div>

            <div className="space-y-3">
              <Row label="Combined probability" value={legDetails.length ? percent(prob, 2) : '—'} />
              <Row label="Multiplier" value={multiplier ? multiplier.toFixed(2) + '×' : '—'} />
              <Row label="American odds" value={legDetails.length ? probToAmerican(prob) : '—'} highlight />
            </div>

            <div className="divider my-5" />

            <label className="block text-[10px] uppercase tracking-widest text-plum-300/70 mb-2">Stake (ETH)</label>
            <div className="relative">
              <input
                type="number"
                step="0.001"
                min="0"
                value={stake}
                onChange={(e) => setStake(e.target.value)}
                className="w-full bg-ink-800/80 border border-plum-900/70 focus:border-plum-500/60 rounded-lg px-3 py-3 pr-16 text-white font-mono text-lg focus:outline-none"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-plum-300/60">ETH</span>
            </div>
            <div className="flex items-center justify-between mt-2 text-[11px] font-mono text-plum-300/70">
              <span>Balance: {parseFloat(balance).toFixed(4)} ETH</span>
              <div className="flex gap-1">
                {['0.01', '0.1', '0.5'].map((v) => (
                  <button
                    key={v}
                    onClick={() => setStake(v)}
                    className="px-1.5 py-0.5 rounded bg-plum-600/10 hover:bg-plum-600/25 border border-plum-500/20 text-plum-200"
                  >
                    {v}
                  </button>
                ))}
                <button
                  onClick={() => setStake(parseFloat(balance).toFixed(4))}
                  className="px-1.5 py-0.5 rounded bg-plum-600/10 hover:bg-plum-600/25 border border-plum-500/20 text-plum-200"
                >
                  MAX
                </button>
              </div>
            </div>

            <div className="divider my-5" />

            <div className="space-y-2 text-sm">
              <Row label="Potential payout" value={payout ? payout.toFixed(4) + ' ETH' : '—'} />
              <Row label="Profit" value={profit ? '+' + profit.toFixed(4) + ' ETH' : '—'} />
              <Row label="Fee (0.5%)" value={fee ? '-' + fee.toFixed(4) + ' ETH' : '—'} muted />
              <Row label="Net to wallet" value={netPayout ? netPayout.toFixed(4) + ' ETH' : '—'} highlight />
            </div>

            <button
              onClick={placeBet}
              disabled={!canPlace || placing}
              className="btn-primary w-full mt-5 text-white font-medium py-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {placing ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 border-2 border-white/70 border-t-transparent rounded-full animate-spin" />
                  {demoMode ? 'Settling…' : 'Signing…'}
                </span>
              ) : (
                'Place parlay'
              )}
            </button>

            {reason && !placing && (
              <div className="mt-3 text-[11px] text-center text-plum-300/70">{reason}</div>
            )}

            {!isConnected && (
              <button onClick={connect} className="w-full mt-2 btn-ghost text-plum-100 text-xs py-2 rounded-lg">
                Connect wallet
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, highlight, muted }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-plum-200/70">{label}</span>
      <span className={`font-mono text-sm ${highlight ? 'text-plum-100 font-bold' : muted ? 'text-plum-300/60' : 'text-white'}`}>
        {value}
      </span>
    </div>
  )
}
