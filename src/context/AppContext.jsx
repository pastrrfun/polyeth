import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { SEED_MARKETS, SEED_PROPOSALS } from '../data/mockData.js'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

const PARLAY_KEY = 'pastrr.parlay'
const HISTORY_KEY = 'pastrr.history'
const VOTES_KEY = 'pastrr.votes'
const PROPOSALS_KEY = 'pastrr.proposals'

export function AppProvider({ children }) {
  // Parlay legs: [{ marketId, side: 'yes' | 'no', prob }]
  const [legs, setLegs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PARLAY_KEY) || '[]') } catch { return [] }
  })

  // Parlay history (placed bets) — demo mode simulates these
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') } catch { return [] }
  })

  // Vote tracking per proposal
  const [votes, setVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem(VOTES_KEY) || '{}') } catch { return {} }
  })

  // Proposals state (so voting mutates them live)
  const [proposals, setProposals] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PROPOSALS_KEY) || 'null')
      return saved || SEED_PROPOSALS
    } catch { return SEED_PROPOSALS }
  })

  useEffect(() => localStorage.setItem(PARLAY_KEY, JSON.stringify(legs)), [legs])
  useEffect(() => localStorage.setItem(HISTORY_KEY, JSON.stringify(history)), [history])
  useEffect(() => localStorage.setItem(VOTES_KEY, JSON.stringify(votes)), [votes])
  useEffect(() => localStorage.setItem(PROPOSALS_KEY, JSON.stringify(proposals)), [proposals])

  const markets = SEED_MARKETS

  const addLeg = useCallback((marketId, side) => {
    const m = markets.find((x) => x.id === marketId)
    if (!m) return
    const prob = side === 'yes' ? m.yesProb : (1 - m.yesProb)
    setLegs((prev) => {
      const filtered = prev.filter((l) => l.marketId !== marketId)
      return [...filtered, { marketId, side, prob }]
    })
  }, [markets])

  const removeLeg = useCallback((marketId) => {
    setLegs((prev) => prev.filter((l) => l.marketId !== marketId))
  }, [])

  const clearLegs = useCallback(() => setLegs([]), [])

  const recordBet = useCallback((entry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 50))
  }, [])

  const recordVote = useCallback((proposalId, choice, weight = 1000) => {
    setVotes((prev) => ({ ...prev, [proposalId]: choice }))
    setProposals((prev) => prev.map((p) => {
      if (p.id !== proposalId) return p
      const next = { ...p }
      if (choice === 'for') next.forVotes = p.forVotes + weight
      else if (choice === 'against') next.againstVotes = p.againstVotes + weight
      else next.abstainVotes = p.abstainVotes + weight
      return next
    }))
  }, [])

  return (
    <AppCtx.Provider value={{
      markets,
      legs, addLeg, removeLeg, clearLegs,
      history, recordBet,
      proposals, votes, recordVote
    }}>
      {children}
    </AppCtx.Provider>
  )
}
