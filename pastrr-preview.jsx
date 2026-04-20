// pastrr — standalone JSX preview (single-file version)
// --------------------------------------------------------
// This is a compact single-file version of the pastrr UI for quick preview.
// It mirrors the real app's design and shows Home + Markets + Parlay + DAO
// with working demo mode (no wallet needed). Drop this into any React
// sandbox that supports Tailwind (e.g. Claude artifacts) to see the UI.
//
// For the full, deployable multi-file source, see the complete project.

import React, { useState, useMemo, useEffect, useRef } from 'react'

// ============================================================
// MOCK DATA
// ============================================================
const MARKETS = [
  { id: 'm1', category: 'crypto', question: 'Will ETH close above $4,500 on May 31, 2026?', yesProb: 0.58, volume: 842000, endsAt: '2026-05-31', tag: 'Active' },
  { id: 'm2', category: 'crypto', question: 'Will a spot SOL ETF be approved by end of Q2 2026?', yesProb: 0.42, volume: 511000, endsAt: '2026-06-30', tag: 'Hot' },
  { id: 'm3', category: 'sports', question: 'Will Real Madrid win the UEFA Champions League 2025–26?', yesProb: 0.31, volume: 1220000, endsAt: '2026-05-30', tag: 'Active' },
  { id: 'm4', category: 'sports', question: 'Will the Lakers reach the 2026 NBA Finals?', yesProb: 0.24, volume: 690000, endsAt: '2026-06-20', tag: 'Active' },
  { id: 'm5', category: 'politics', question: 'Will the US Fed cut rates at the June 2026 meeting?', yesProb: 0.63, volume: 980000, endsAt: '2026-06-18', tag: 'Hot' },
  { id: 'm6', category: 'tech', question: 'Will OpenAI release GPT-6 in 2026?', yesProb: 0.47, volume: 705000, endsAt: '2026-12-31', tag: 'Active' }
]

const PROPOSALS = [
  { id: 'p1', title: 'Lower parlay house fee from 2% to 1.5%', summary: 'Reduce protocol fee on winning parlays to stimulate volume.', proposer: '0x742d…8B4c', endsAt: '2026-05-02', forVotes: 412300, againstVotes: 188900, abstainVotes: 22400, status: 'Active' },
  { id: 'p2', title: 'Whitelist sports oracle: ChainlinkSports v3', summary: 'Add ChainlinkSports v3 as an approved oracle for live sporting events.', proposer: '0x1Fa9…3C22', endsAt: '2026-05-10', forVotes: 556100, againstVotes: 42100, abstainVotes: 10200, status: 'Active' }
]

// ============================================================
// HELPERS
// ============================================================
const percent = (p, d = 0) => (p * 100).toFixed(d) + '%'
const probToAmerican = (p) => p <= 0 || p >= 1 ? '—' : p >= 0.5 ? '-' + Math.round((p / (1 - p)) * 100) : '+' + Math.round(((1 - p) / p) * 100)
const formatUSD = (n) => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? '$' + (n / 1e3).toFixed(1) + 'k' : '$' + n
const parlayCombine = (legs) => {
  if (!legs.length) return { prob: 0, multiplier: 0 }
  const prob = legs.reduce((a, l) => a * l.prob, 1)
  return { prob, multiplier: 1 / prob }
}

// ============================================================
// STYLES (inlined for portability)
// ============================================================
const styles = `
  :root { color-scheme: dark; }
  body { background: #08030F; font-family: 'Sora', system-ui, sans-serif; color: #F5ECFF; margin: 0; }
  .font-display { font-family: 'Syne', system-ui, sans-serif; letter-spacing: -0.02em; }
  .font-mono { font-family: 'JetBrains Mono', monospace; }
  .wireframe {
    background: linear-gradient(180deg, rgba(28,11,53,0.65), rgba(15,5,23,0.75));
    border: 1px solid rgba(159,87,255,0.35);
    box-shadow: inset 0 1px 0 rgba(207,168,255,0.08), 0 20px 60px -20px rgba(76,29,149,0.6);
    backdrop-filter: blur(8px);
  }
  .wireframe-strong {
    background: linear-gradient(180deg, rgba(36,16,70,0.85), rgba(15,5,23,0.9));
    border: 1px solid rgba(181,125,255,0.5);
  }
  .text-wireframe { color: transparent; -webkit-text-stroke: 1.2px rgba(181,125,255,0.7); }
  .text-wireframe-strong { color: transparent; -webkit-text-stroke: 1.5px rgba(207,168,255,0.95); }
  .btn-primary { background: linear-gradient(135deg,#7C3AED,#9F57FF,#6D28D9); box-shadow: 0 8px 30px -8px rgba(139,92,246,0.7); transition: all 0.2s; }
  .btn-primary:hover { filter: brightness(1.1); }
  .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-ghost { border: 1px solid rgba(181,125,255,0.35); background: rgba(28,11,53,0.4); transition: all 0.2s; }
  .btn-ghost:hover { border-color: rgba(181,125,255,0.7); background: rgba(36,16,70,0.7); }
  .grid-bg {
    background-image: linear-gradient(rgba(139,92,246,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,0.08) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  @keyframes drift { 0%,100% { transform: translate(0,0); } 50% { transform: translate(10px,-10px); } }
  .drift { animation: drift 8s ease-in-out infinite; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  .fade-up { animation: fadeUp 0.6s ease-out forwards; }
  @keyframes pulse { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
  .pulse-soft { animation: pulse 3s ease-in-out infinite; }
`

// ============================================================
// LOGO (SVG inline — based on the geometric glyph)
// ============================================================
const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="plg" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stopColor="#9F57FF"/>
        <stop offset="100%" stopColor="#6D28D9"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="20" fill="#0F0517"/>
    <path d="M 25 25 A 25 25 0 0 1 50 50 L 25 50 Z" fill="url(#plg)"/>
    <path d="M 75 50 A 25 25 0 0 1 50 75 L 50 50 Z" fill="url(#plg)" opacity="0.5"/>
    <circle cx="25" cy="25" r="2" fill="#E6D0FF"/>
    <circle cx="75" cy="25" r="2" fill="#E6D0FF"/>
    <circle cx="25" cy="75" r="2" fill="#E6D0FF"/>
    <circle cx="75" cy="75" r="2" fill="#E6D0FF"/>
    <circle cx="50" cy="50" r="2" fill="#E6D0FF"/>
  </svg>
)

// ============================================================
// BACKGROUND
// ============================================================
const Background = () => {
  const glowRef = useRef(null)
  useEffect(() => {
    let cx = 50, cy = 50, tx = 50, ty = 50, raf
    const onMove = (e) => { tx = (e.clientX / window.innerWidth) * 100; ty = (e.clientY / window.innerHeight) * 100 }
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06
      if (glowRef.current) glowRef.current.style.background = `radial-gradient(600px circle at ${cx}% ${cy}%, rgba(159,87,255,0.16), transparent 60%)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove); raf = requestAnimationFrame(loop)
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ zIndex: -10 }}>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#08030F,#0F0517,#08030F)' }} />
      <div className="absolute inset-0 grid-bg" style={{ opacity: 0.6 }} />
      <div className="absolute drift" style={{ top: '10%', left: '8%', width: 420, height: 420, borderRadius: '50%', filter: 'blur(64px)', opacity: 0.3, background: 'radial-gradient(circle,#7C3AED,transparent 70%)' }} />
      <div className="absolute drift" style={{ top: '50%', right: '-8%', width: 500, height: 500, borderRadius: '50%', filter: 'blur(64px)', opacity: 0.25, background: 'radial-gradient(circle,#9F57FF,transparent 70%)', animationDelay: '2s' }} />
      <div ref={glowRef} className="absolute inset-0" />
    </div>
  )
}

// ============================================================
// MAIN APP COMPONENT
// ============================================================
export default function PastrrPreview() {
  const [page, setPage] = useState('home')
  const [legs, setLegs] = useState([])
  const [balance, setBalance] = useState(5.0)
  const [stake, setStake] = useState('0.1')
  const [history, setHistory] = useState([])
  const [votes, setVotes] = useState({})
  const [proposals, setProposals] = useState(PROPOSALS)
  const [toast, setToast] = useState(null)

  const showToast = (type, title, desc) => {
    setToast({ type, title, desc })
    setTimeout(() => setToast(null), 3200)
  }

  const addLeg = (id, side) => {
    const m = MARKETS.find((x) => x.id === id)
    const prob = side === 'yes' ? m.yesProb : 1 - m.yesProb
    setLegs((prev) => {
      const filtered = prev.filter((l) => l.marketId !== id)
      return [...filtered, { marketId: id, side, prob, question: m.question, category: m.category }]
    })
    showToast('success', `Added ${side.toUpperCase()}`, m.question.slice(0, 40) + '…')
  }

  const removeLeg = (id) => setLegs((prev) => prev.filter((l) => l.marketId !== id))

  const { prob, multiplier } = parlayCombine(legs)
  const stakeNum = parseFloat(stake) || 0
  const payout = stakeNum * multiplier
  const netPayout = payout - payout * 0.005

  const placeBet = () => {
    if (legs.length < 2 || stakeNum <= 0 || stakeNum > balance) return
    const won = Math.random() < prob
    setBalance((b) => b - stakeNum + (won ? netPayout : 0))
    setHistory((h) => [{ id: Date.now(), legs: [...legs], stake: stakeNum, status: won ? 'won' : 'lost', payout: netPayout }, ...h])
    showToast(won ? 'success' : 'error', won ? `Hit! +${(netPayout - stakeNum).toFixed(4)} ETH` : `Lost -${stakeNum.toFixed(4)} ETH`, `${legs.length} legs settled`)
    setLegs([])
  }

  const vote = (pid, choice) => {
    if (votes[pid]) return
    setVotes({ ...votes, [pid]: choice })
    setProposals((prev) => prev.map((p) => p.id === pid ? { ...p, [choice === 'for' ? 'forVotes' : choice === 'against' ? 'againstVotes' : 'abstainVotes']: p[choice === 'for' ? 'forVotes' : choice === 'against' ? 'againstVotes' : 'abstainVotes'] + 1000 } : p))
    showToast('success', `Voted ${choice.toUpperCase()}`, '1,000 PSTR weight recorded')
  }

  return (
    <>
      <style>{styles}</style>
      <Background />

      {/* NAVBAR */}
      <header className="sticky top-0 z-40" style={{ background: 'rgba(8,3,15,0.7)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(76,29,149,0.4)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button onClick={() => setPage('home')} className="flex items-center gap-2.5">
            <Logo size={36} />
            <span className="font-display font-bold text-xl">pastrr</span>
            <span className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded border border-plum-500/30 text-plum-200" style={{ borderColor: 'rgba(181,125,255,0.3)', color: '#CFA8FF' }}>BETA</span>
          </button>
          <nav className="hidden md:flex items-center gap-1">
            {['home', 'markets', 'parlay', 'dao'].map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className="px-3.5 py-2 rounded-lg text-sm font-medium transition capitalize"
                style={page === p ? { background: 'rgba(124,58,237,0.2)', color: '#fff', border: '1px solid rgba(139,92,246,0.4)' } : { color: 'rgba(230,208,255,0.7)' }}>
                {p}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="https://x.com/pastrrfun" target="_blank" rel="noopener noreferrer" title="X" className="hidden lg:grid w-9 h-9 place-items-center rounded-lg" style={{ color: 'rgba(207,168,255,0.7)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M17.53 3H20l-6.57 7.51L21 21h-6.15l-4.82-6.3L4.46 21H2l7.04-8.05L2 3h6.3l4.36 5.77L17.53 3Z"/></svg>
            </a>
            <a href="https://github.com/pastrrfun" target="_blank" rel="noopener noreferrer" title="GitHub" className="hidden lg:grid w-9 h-9 place-items-center rounded-lg" style={{ color: 'rgba(207,168,255,0.7)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.21.7-3.88-1.55-3.88-1.55-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.09 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.56-.29-5.25-1.28-5.25-5.72 0-1.26.45-2.3 1.19-3.11-.12-.3-.52-1.47.11-3.07 0 0 .98-.32 3.2 1.18a11 11 0 0 1 5.83 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.6.23 2.78.11 3.07.74.81 1.19 1.85 1.19 3.11 0 4.45-2.7 5.42-5.28 5.71.42.36.8 1.08.8 2.18 0 1.58-.01 2.85-.01 3.24 0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
            </a>
            <a href="https://gmgn.ai" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium" style={{ color: '#CFA8FF', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <span className="w-1.5 h-1.5 rounded-full pulse-soft" style={{ background: '#4ade80' }} /> Buy $PSTR
            </a>
            <div className="flex items-center gap-2 px-3 h-10 rounded-xl" style={{ background: 'rgba(21,8,38,0.7)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <span className="w-2 h-2 rounded-full pulse-soft" style={{ background: '#fbbf24' }} />
              <span className="font-mono text-xs">0xDEMO…1337</span>
              <span className="hidden sm:inline font-mono text-[10px]" style={{ color: 'rgba(207,168,255,0.7)' }}>{balance.toFixed(3)} ETH</span>
            </div>
          </div>
        </div>
      </header>

      {/* DEMO BANNER */}
      <div className="border-b" style={{ background: 'rgba(251,191,36,0.08)', borderColor: 'rgba(251,191,36,0.2)' }}>
        <div className="max-w-7xl mx-auto px-4 py-2 text-xs text-center" style={{ color: '#fde68a' }}>
          <span className="font-mono">DEMO MODE</span> — simulated txs, no real funds. <span className="opacity-70">Preview version.</span>
        </div>
      </div>

      <main className="relative min-h-screen pb-20">
        {page === 'home' && <HomePage go={setPage} />}
        {page === 'markets' && <MarketsPage legs={legs} addLeg={addLeg} removeLeg={removeLeg} go={setPage} />}
        {page === 'parlay' && <ParlayPage legs={legs} removeLeg={removeLeg} clearLegs={() => setLegs([])} stake={stake} setStake={setStake} balance={balance} history={history} placeBet={placeBet} prob={prob} multiplier={multiplier} payout={payout} netPayout={netPayout} stakeNum={stakeNum} go={setPage} />}
        {page === 'dao' && <DAOPage proposals={proposals} votes={votes} vote={vote} />}
      </main>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 fade-up wireframe-strong rounded-xl p-4" style={{ maxWidth: 360, borderLeftWidth: 4, borderLeftColor: toast.type === 'success' ? '#4ade80' : toast.type === 'error' ? '#f87171' : '#9F57FF' }}>
          <div className="text-sm font-medium">{toast.title}</div>
          {toast.desc && <div className="text-xs mt-0.5" style={{ color: 'rgba(207,168,255,0.8)' }}>{toast.desc}</div>}
        </div>
      )}
    </>
  )
}

// ============================================================
// HOME
// ============================================================
const HomePage = ({ go }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 md:pt-20 pb-20">
    <div className="flex justify-center mb-6">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono fade-up" style={{ border: '1px solid rgba(139,92,246,0.4)', background: 'rgba(124,58,237,0.1)', color: '#CFA8FF' }}>
        <span className="w-1.5 h-1.5 rounded-full pulse-soft" style={{ background: '#4ade80' }} />
        Live on Ethereum · v1.0 beta
      </div>
    </div>
    <h1 className="font-display font-bold text-center text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95]">
      <span className="block text-wireframe fade-up">Stack.</span>
      <span className="block my-1 md:my-2 fade-up" style={{ animationDelay: '0.1s' }}>Predict.</span>
      <span className="block text-wireframe-strong fade-up" style={{ animationDelay: '0.2s' }}>Govern.</span>
    </h1>
    <p className="mt-6 max-w-2xl mx-auto text-center text-base sm:text-lg leading-relaxed fade-up" style={{ color: 'rgba(230,208,255,0.8)', animationDelay: '0.3s' }}>
      Build parlays across prediction markets. Earn from conviction. Steer the protocol through on-chain DAO governance.
    </p>
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 fade-up" style={{ animationDelay: '0.4s' }}>
      <button onClick={() => go('markets')} className="btn-primary text-white font-medium px-6 h-12 rounded-xl">Explore Markets →</button>
      <button onClick={() => go('parlay')} className="btn-ghost font-medium px-6 h-12 rounded-xl" style={{ color: '#E6D0FF' }}>View Slip</button>
    </div>
    <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 fade-up" style={{ animationDelay: '0.5s' }}>
      {[{ l: 'Total Volume', v: '$5.4M' }, { l: 'Live Markets', v: MARKETS.length.toString() }, { l: 'Active Proposals', v: '2' }, { l: 'Avg Parlay Odds', v: '+412' }].map((s) => (
        <div key={s.l} className="wireframe rounded-2xl p-5">
          <div className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(207,168,255,0.7)' }}>{s.l}</div>
          <div className="mt-1.5 font-display text-2xl md:text-3xl font-bold">{s.v}</div>
        </div>
      ))}
    </div>
    <div className="mt-16 text-center">
      <div className="text-[10px] uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(207,168,255,0.7)' }}>How it works</div>
      <h2 className="font-display text-3xl md:text-5xl font-bold">Three moves. One edge.</h2>
    </div>
    <div className="mt-10 grid md:grid-cols-3 gap-4 md:gap-6">
      {[
        { t: 'Build', d: 'Pick markets. Set YES or NO. Stack your legs into a single parlay.' },
        { t: 'Stake', d: 'Commit ETH. Odds multiply across legs. Higher risk, higher payout.' },
        { t: 'Govern', d: 'Hold $PSTR. Vote on fees, oracles, and grants. Shape the protocol.' }
      ].map((c) => (
        <div key={c.t} className="wireframe rounded-2xl p-6">
          <div className="font-display text-5xl font-bold text-wireframe mb-3">{c.t}</div>
          <p className="text-sm" style={{ color: 'rgba(230,208,255,0.8)' }}>{c.d}</p>
        </div>
      ))}
    </div>
  </div>
)

// ============================================================
// MARKETS
// ============================================================
const MarketsPage = ({ legs, addLeg, removeLeg, go }) => {
  const [cat, setCat] = useState('all')
  const filtered = cat === 'all' ? MARKETS : MARKETS.filter((m) => m.category === cat)
  const legFor = (id) => legs.find((l) => l.marketId === id)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8 flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(207,168,255,0.7)' }}>Markets</div>
          <h1 className="font-display text-4xl md:text-5xl font-bold">Browse predictions</h1>
        </div>
        <button onClick={() => go('parlay')} className="btn-ghost text-sm px-4 py-2 rounded-lg inline-flex items-center gap-2" style={{ color: '#E6D0FF' }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#9F57FF' }} />
          Slip · <span className="font-mono">{legs.length}</span>
        </button>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        {['all', 'crypto', 'sports', 'politics', 'tech', 'culture'].map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition"
            style={cat === c ? { background: 'rgba(124,58,237,0.25)', border: '1px solid rgba(159,87,255,0.6)', color: '#fff' } : { background: 'rgba(21,8,38,0.6)', border: '1px solid rgba(76,29,149,0.6)', color: 'rgba(207,168,255,0.8)' }}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((m) => {
          const leg = legFor(m.id)
          return (
            <div key={m.id} className="wireframe rounded-2xl p-5 flex flex-col fade-up">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(207,168,255,0.7)' }}>{m.category}</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: 'rgba(124,58,237,0.15)', color: '#CFA8FF' }}>{m.tag}</span>
              </div>
              <div className="text-white font-medium leading-snug min-h-[3.5rem] mb-3">{m.question}</div>
              <div className="flex items-center justify-between text-[11px] font-mono mb-3" style={{ color: 'rgba(207,168,255,0.7)' }}>
                <span>Vol {formatUSD(m.volume)}</span>
                <span>Ends {m.endsAt}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <button onClick={() => leg?.side === 'yes' ? removeLeg(m.id) : addLeg(m.id, 'yes')}
                  className="rounded-lg px-3 py-2.5 text-left transition"
                  style={{ background: leg?.side === 'yes' ? 'rgba(34,197,94,0.25)' : 'rgba(34,197,94,0.05)', border: `1px solid ${leg?.side === 'yes' ? 'rgba(74,222,128,0.6)' : 'rgba(74,222,128,0.2)'}` }}>
                  <div className="text-[10px] uppercase" style={{ color: 'rgba(134,239,172,0.8)' }}>YES</div>
                  <div className="font-mono font-bold text-lg leading-none" style={{ color: '#dcfce7' }}>{percent(m.yesProb)}</div>
                  <div className="text-[10px] font-mono mt-0.5" style={{ color: 'rgba(134,239,172,0.6)' }}>{probToAmerican(m.yesProb)}</div>
                </button>
                <button onClick={() => leg?.side === 'no' ? removeLeg(m.id) : addLeg(m.id, 'no')}
                  className="rounded-lg px-3 py-2.5 text-left transition"
                  style={{ background: leg?.side === 'no' ? 'rgba(239,68,68,0.25)' : 'rgba(239,68,68,0.05)', border: `1px solid ${leg?.side === 'no' ? 'rgba(248,113,113,0.6)' : 'rgba(248,113,113,0.2)'}` }}>
                  <div className="text-[10px] uppercase" style={{ color: 'rgba(252,165,165,0.8)' }}>NO</div>
                  <div className="font-mono font-bold text-lg leading-none" style={{ color: '#fee2e2' }}>{percent(1 - m.yesProb)}</div>
                  <div className="text-[10px] font-mono mt-0.5" style={{ color: 'rgba(252,165,165,0.6)' }}>{probToAmerican(1 - m.yesProb)}</div>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================
// PARLAY
// ============================================================
const ParlayPage = ({ legs, removeLeg, clearLegs, stake, setStake, balance, history, placeBet, prob, multiplier, payout, netPayout, stakeNum, go }) => {
  const canPlace = legs.length >= 2 && stakeNum > 0 && stakeNum <= balance
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <div className="text-[10px] uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(207,168,255,0.7)' }}>Parlay</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold">Your slip</h1>
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {legs.length === 0 ? (
            <div className="wireframe rounded-2xl p-12 text-center">
              <div className="text-xl font-display font-bold mb-1">Slip is empty</div>
              <div className="text-sm mb-4" style={{ color: 'rgba(207,168,255,0.7)' }}>Pick at least two markets to start a parlay.</div>
              <button onClick={() => go('markets')} className="btn-primary text-white text-sm font-medium px-5 py-2.5 rounded-lg">Browse markets</button>
            </div>
          ) : (
            <div className="space-y-3">
              {legs.map((l, i) => (
                <div key={l.marketId} className="wireframe rounded-2xl p-4 flex items-start gap-4">
                  <div className="w-8 h-8 rounded-lg grid place-items-center font-mono text-xs font-bold" style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(139,92,246,0.3)', color: '#CFA8FF' }}>{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(207,168,255,0.7)' }}>{l.category}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: l.side === 'yes' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: l.side === 'yes' ? '#86efac' : '#fca5a5' }}>{l.side.toUpperCase()}</span>
                    </div>
                    <div className="text-sm font-medium">{l.question}</div>
                    <div className="flex gap-4 mt-2 text-[11px] font-mono" style={{ color: 'rgba(207,168,255,0.7)' }}>
                      <span>Prob {percent(l.prob, 1)}</span>
                      <span>Odds {probToAmerican(l.prob)}</span>
                    </div>
                  </div>
                  <button onClick={() => removeLeg(l.marketId)} className="w-8 h-8 rounded-lg grid place-items-center transition" style={{ border: '1px solid rgba(76,29,149,0.6)', color: 'rgba(207,168,255,0.7)' }}>✕</button>
                </div>
              ))}
              <button onClick={clearLegs} className="text-xs mt-2" style={{ color: 'rgba(207,168,255,0.7)' }}>Clear all legs</button>
            </div>
          )}
          {history.length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-2xl font-bold mb-4">History</h2>
              <div className="space-y-2">
                {history.slice(0, 5).map((h) => (
                  <div key={h.id} className="wireframe rounded-xl p-4 flex items-center justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: h.status === 'won' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: h.status === 'won' ? '#86efac' : '#fca5a5' }}>{h.status.toUpperCase()}</span>
                        <span className="text-[10px] font-mono" style={{ color: 'rgba(207,168,255,0.7)' }}>{h.legs.length} legs</span>
                      </div>
                      <div className="text-xs truncate" style={{ color: 'rgba(207,168,255,0.8)' }}>{h.legs.map((l) => l.side.toUpperCase()).join(' · ')}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold" style={{ color: h.status === 'won' ? '#86efac' : '#fca5a5' }}>{h.status === 'won' ? '+' : '-'}{(h.status === 'won' ? h.payout - h.stake : h.stake).toFixed(4)} ETH</div>
                      <div className="text-[10px] font-mono" style={{ color: 'rgba(207,168,255,0.6)' }}>stake {h.stake.toFixed(3)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div>
          <div className="wireframe-strong rounded-2xl p-5 sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest px-2 py-1 rounded-full" style={{ border: '1px solid rgba(181,125,255,0.4)', color: '#CFA8FF' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#B57DFF' }} /> Parlay · {legs.length} {legs.length === 1 ? 'leg' : 'legs'}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: 'rgba(251,191,36,0.15)', color: '#fde68a', border: '1px solid rgba(251,191,36,0.3)' }}>DEMO</span>
            </div>
            <Row label="Combined probability" value={legs.length ? percent(prob, 2) : '—'} />
            <Row label="Multiplier" value={multiplier ? multiplier.toFixed(2) + '×' : '—'} />
            <Row label="American odds" value={legs.length ? probToAmerican(prob) : '—'} highlight />
            <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(181,125,255,0.4),transparent)', margin: '20px 0' }} />
            <label className="block text-[10px] uppercase tracking-widest mb-2" style={{ color: 'rgba(207,168,255,0.7)' }}>Stake (ETH)</label>
            <input type="number" step="0.001" min="0" value={stake} onChange={(e) => setStake(e.target.value)}
              className="w-full rounded-lg px-3 py-3 font-mono text-lg focus:outline-none"
              style={{ background: 'rgba(21,8,38,0.8)', border: '1px solid rgba(76,29,149,0.7)', color: '#fff' }} />
            <div className="flex items-center justify-between mt-2 text-[11px] font-mono" style={{ color: 'rgba(207,168,255,0.7)' }}>
              <span>Balance: {balance.toFixed(4)} ETH</span>
              <div className="flex gap-1">
                {['0.01', '0.1', '0.5'].map((v) => <button key={v} onClick={() => setStake(v)} className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(139,92,246,0.2)', color: '#CFA8FF' }}>{v}</button>)}
              </div>
            </div>
            <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(181,125,255,0.4),transparent)', margin: '20px 0' }} />
            <Row label="Payout" value={payout ? payout.toFixed(4) + ' ETH' : '—'} />
            <Row label="Fee (0.5%)" value={payout ? '-' + (payout * 0.005).toFixed(4) + ' ETH' : '—'} muted />
            <Row label="Net to wallet" value={netPayout ? netPayout.toFixed(4) + ' ETH' : '—'} highlight />
            <button onClick={placeBet} disabled={!canPlace} className="btn-primary w-full mt-5 text-white font-medium py-3 rounded-xl">Place parlay</button>
            {!canPlace && <div className="mt-3 text-[11px] text-center" style={{ color: 'rgba(207,168,255,0.7)' }}>{legs.length < 2 ? 'Add at least 2 legs' : stakeNum <= 0 ? 'Enter stake' : stakeNum > balance ? 'Insufficient balance' : ''}</div>}
          </div>
        </div>
      </div>
    </div>
  )
}

const Row = ({ label, value, highlight, muted }) => (
  <div className="flex items-center justify-between py-1">
    <span className="text-xs" style={{ color: 'rgba(230,208,255,0.7)' }}>{label}</span>
    <span className="font-mono text-sm" style={{ color: highlight ? '#CFA8FF' : muted ? 'rgba(207,168,255,0.6)' : '#fff', fontWeight: highlight ? 700 : 400 }}>{value}</span>
  </div>
)

// ============================================================
// DAO
// ============================================================
const DAOPage = ({ proposals, votes, vote }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
    <div className="mb-8">
      <div className="text-[10px] uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(207,168,255,0.7)' }}>Governance</div>
      <h1 className="font-display text-4xl md:text-5xl font-bold">The DAO</h1>
      <p className="mt-2 max-w-xl" style={{ color: 'rgba(230,208,255,0.7)' }}>Holders of $PSTR vote on protocol changes: fees, oracles, grants, and market rules.</p>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {[{ l: 'Treasury', v: '$2.49M' }, { l: 'Supply', v: '10M PSTR' }, { l: 'Your power', v: '1,000 PSTR' }, { l: 'Voters', v: '4.8k' }].map((s) => (
        <div key={s.l} className="wireframe rounded-2xl p-5">
          <div className="text-[10px] uppercase tracking-widest" style={{ color: 'rgba(207,168,255,0.7)' }}>{s.l}</div>
          <div className="mt-1.5 font-display text-xl md:text-2xl font-bold">{s.v}</div>
        </div>
      ))}
    </div>
    <div className="space-y-4">
      {proposals.map((p) => {
        const total = p.forVotes + p.againstVotes + p.abstainVotes
        const pct = (n) => total ? (n / total) * 100 : 0
        const userVote = votes[p.id]
        return (
          <div key={p.id} className="wireframe rounded-2xl p-6">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-[10px] font-mono" style={{ color: 'rgba(207,168,255,0.7)' }}>#{p.id.toUpperCase()}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ background: 'rgba(34,197,94,0.15)', color: '#86efac' }}>ACTIVE</span>
              <span className="text-[10px] font-mono" style={{ color: 'rgba(207,168,255,0.7)' }}>Ends {p.endsAt}</span>
            </div>
            <h3 className="font-display text-xl md:text-2xl font-bold leading-tight">{p.title}</h3>
            <p className="mt-2 text-sm" style={{ color: 'rgba(230,208,255,0.8)' }}>{p.summary}</p>
            <div className="mt-4 grid md:grid-cols-3 gap-2">
              {[['For', p.forVotes, '#4ade80', 'rgba(34,197,94,0.2)', 'for'], ['Against', p.againstVotes, '#f87171', 'rgba(239,68,68,0.2)', 'against'], ['Abstain', p.abstainVotes, '#B57DFF', 'rgba(139,92,246,0.2)', 'abstain']].map(([label, n, c, bg, key]) => (
                <div key={key} className="rounded-lg p-3" style={{ border: userVote === key ? '1px solid rgba(159,87,255,0.6)' : '1px solid rgba(76,29,149,0.6)', background: userVote === key ? 'rgba(124,58,237,0.15)' : 'rgba(21,8,38,0.5)' }}>
                  <div className="flex justify-between mb-1.5"><span className="text-[11px] font-medium" style={{ color: c }}>{label}{userVote === key && ' · YOU'}</span><span className="text-[11px] font-mono">{pct(n).toFixed(1)}%</span></div>
                  <div style={{ height: 6, background: 'rgba(181,125,255,0.12)', borderRadius: 999 }}><div style={{ height: '100%', width: pct(n) + '%', background: c, borderRadius: 999 }} /></div>
                  <div className="text-[10px] font-mono mt-1" style={{ color: 'rgba(207,168,255,0.7)' }}>{n.toLocaleString()} PSTR</div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col sm:flex-row gap-2">
              <button disabled={!!userVote} onClick={() => vote(p.id, 'for')} className="flex-1 rounded-lg py-2.5 text-sm font-medium transition" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(74,222,128,0.3)', color: '#dcfce7', opacity: userVote ? 0.5 : 1, cursor: userVote ? 'not-allowed' : 'pointer' }}>Vote FOR</button>
              <button disabled={!!userVote} onClick={() => vote(p.id, 'against')} className="flex-1 rounded-lg py-2.5 text-sm font-medium transition" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: '#fee2e2', opacity: userVote ? 0.5 : 1, cursor: userVote ? 'not-allowed' : 'pointer' }}>Vote AGAINST</button>
              <button disabled={!!userVote} onClick={() => vote(p.id, 'abstain')} className="sm:w-32 rounded-lg py-2.5 text-sm font-medium transition" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(139,92,246,0.3)', color: '#E6D0FF', opacity: userVote ? 0.5 : 1, cursor: userVote ? 'not-allowed' : 'pointer' }}>Abstain</button>
            </div>
          </div>
        )
      })}
    </div>
  </div>
)
