import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useWeb3 } from '../context/Web3Context.jsx'
import { useToast } from '../components/Toast.jsx'
import { formatNum, formatUSD } from '../data/mockData.js'
import { shortAddr, sleep, demoTxHash } from '../utils/format.js'

export default function DAO() {
  const { proposals, votes, recordVote } = useApp()
  const { isConnected, demoMode, connect } = useWeb3()
  const toast = useToast()

  const [filter, setFilter] = useState('all')
  const [voting, setVoting] = useState(null) // proposalId currently voting

  // Mock user voting power — 1,000 PSTR in demo
  const votingPower = demoMode ? 1000 : 0

  const filtered = proposals.filter((p) => {
    if (filter === 'active') return p.status === 'Active'
    if (filter === 'passed') return p.status === 'Passed'
    return true
  })

  const treasury = 2_486_300
  const totalPSTR = 10_000_000
  const members = 4_821

  const handleVote = async (proposalId, choice) => {
    if (!isConnected) {
      toast.error('Not connected', 'Connect a wallet or enable demo mode first')
      return
    }
    if (!demoMode) {
      toast.info('On-chain voting coming soon', 'Switch to Demo Mode to try voting now.')
      return
    }
    if (votes[proposalId]) {
      toast.error('Already voted', 'You can only vote once per proposal')
      return
    }

    setVoting(proposalId)
    try {
      await sleep(900)
      const hash = demoTxHash()
      recordVote(proposalId, choice, votingPower)
      toast.success(
        `Vote recorded: ${choice.toUpperCase()}`,
        `Weight: ${formatNum(votingPower)} PSTR · ${shortAddr(hash)}`
      )
    } finally {
      setVoting(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">Governance</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold">The DAO</h1>
        <p className="text-plum-200/70 mt-2 max-w-xl">
          Holders of $PSTR vote on protocol changes: fees, oracles, grants, and market rules. One token, one voice.
        </p>
      </div>

      {/* Treasury stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 stagger">
        <Stat label="Treasury" value={formatUSD(treasury)} hint="USDC + ETH" />
        <Stat label="Total supply" value={formatNum(totalPSTR) + ' PSTR'} hint="Fixed cap" />
        <Stat label="Your power" value={demoMode ? formatNum(votingPower) + ' PSTR' : '—'} hint={demoMode ? 'Demo allocation' : 'Hold $PSTR to vote'} />
        <Stat label="Active voters" value={formatNum(members)} hint="Last 90 days" />
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-6">
        {[
          { id: 'all', label: 'All' },
          { id: 'active', label: 'Active' },
          { id: 'passed', label: 'Passed' }
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition border ${
              filter === f.id
                ? 'bg-plum-600/25 border-plum-400/60 text-white'
                : 'bg-ink-800/60 border-plum-900/60 text-plum-200/80 hover:border-plum-500/40'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Proposals */}
      <div className="space-y-4 stagger">
        {filtered.map((p) => {
          const total = p.forVotes + p.againstVotes + p.abstainVotes
          const pct = (n) => total ? (n / total) * 100 : 0
          const userVote = votes[p.id]
          const isVoting = voting === p.id
          const leadingFor = p.forVotes > p.againstVotes

          return (
            <div key={p.id} className="wireframe rounded-2xl p-5 md:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <span className="text-[10px] font-mono text-plum-300/70">#{p.id.toUpperCase()}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      p.status === 'Active' ? 'bg-green-500/15 text-green-300' :
                      p.status === 'Passed' ? 'bg-plum-600/25 text-plum-200' :
                      'bg-red-500/15 text-red-300'
                    }`}>
                      {p.status.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-mono text-plum-300/70">Ends {p.endsAt}</span>
                    <span className="text-[10px] font-mono text-plum-300/70">by {p.proposer}</span>
                  </div>
                  <h3 className="font-display text-xl md:text-2xl font-bold leading-tight">{p.title}</h3>
                  <p className="mt-2 text-sm text-plum-200/80 leading-relaxed">{p.summary}</p>
                </div>
              </div>

              {/* Vote tallies */}
              <div className="mt-4 grid md:grid-cols-3 gap-2">
                <TallyBar label="For" votes={p.forVotes} pct={pct(p.forVotes)} color="bg-green-400" textColor="text-green-200" userVoted={userVote === 'for'} />
                <TallyBar label="Against" votes={p.againstVotes} pct={pct(p.againstVotes)} color="bg-red-400" textColor="text-red-200" userVoted={userVote === 'against'} />
                <TallyBar label="Abstain" votes={p.abstainVotes} pct={pct(p.abstainVotes)} color="bg-plum-400" textColor="text-plum-200" userVoted={userVote === 'abstain'} />
              </div>

              {/* Vote actions */}
              {p.status === 'Active' && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-2">
                  <button
                    disabled={!!userVote || isVoting}
                    onClick={() => handleVote(p.id, 'for')}
                    className="flex-1 rounded-lg py-2.5 text-sm font-medium border transition bg-green-500/10 border-green-400/30 text-green-100 hover:bg-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVoting ? '…' : 'Vote FOR'}
                  </button>
                  <button
                    disabled={!!userVote || isVoting}
                    onClick={() => handleVote(p.id, 'against')}
                    className="flex-1 rounded-lg py-2.5 text-sm font-medium border transition bg-red-500/10 border-red-400/30 text-red-100 hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVoting ? '…' : 'Vote AGAINST'}
                  </button>
                  <button
                    disabled={!!userVote || isVoting}
                    onClick={() => handleVote(p.id, 'abstain')}
                    className="sm:w-32 rounded-lg py-2.5 text-sm font-medium border transition bg-plum-600/10 border-plum-500/30 text-plum-100 hover:bg-plum-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVoting ? '…' : 'Abstain'}
                  </button>
                </div>
              )}

              {userVote && (
                <div className="mt-3 text-[11px] font-mono text-plum-200/80 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-plum-300" />
                  You voted <span className="text-white">{userVote.toUpperCase()}</span> on this proposal
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Create proposal CTA */}
      <div className="mt-10 wireframe-strong rounded-2xl p-6 md:p-8 text-center">
        <div className="text-[10px] uppercase tracking-[0.3em] text-plum-300/70 mb-2">Governance</div>
        <h3 className="font-display text-2xl md:text-3xl font-bold">Have an idea?</h3>
        <p className="mt-2 text-sm text-plum-200/80 max-w-md mx-auto">
          Any holder with 10,000+ PSTR can submit a proposal. Community review runs 48 hours before voting opens.
        </p>
        <button
          onClick={() => toast.info('Proposal drafting opens Q2', 'Follow @pastrrfun for updates')}
          className="btn-primary text-white font-medium px-5 py-2.5 rounded-lg mt-4"
        >
          Draft proposal
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value, hint }) {
  return (
    <div className="wireframe rounded-2xl p-4 md:p-5">
      <div className="text-[10px] uppercase tracking-widest text-plum-300/70">{label}</div>
      <div className="mt-1.5 font-display text-xl md:text-2xl font-bold text-white">{value}</div>
      <div className="text-[10px] font-mono text-plum-300/60 mt-0.5">{hint}</div>
    </div>
  )
}

function TallyBar({ label, votes, pct, color, textColor, userVoted }) {
  return (
    <div className={`rounded-lg p-3 border ${userVoted ? 'border-plum-400/60 bg-plum-600/15' : 'border-plum-900/60 bg-ink-800/50'}`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className={`text-[11px] font-medium ${textColor}`}>{label}{userVoted && ' · YOU'}</span>
        <span className="text-[11px] font-mono text-white">{pct.toFixed(1)}%</span>
      </div>
      <div className="progress-track h-1.5 mb-1.5">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="text-[10px] font-mono text-plum-300/70">{votes.toLocaleString()} PSTR</div>
    </div>
  )
}
