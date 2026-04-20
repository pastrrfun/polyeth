// Mock prediction markets — realistic categories, with YES/NO odds
// Odds are expressed as probability (0–1). The "price" = probability, so parlay math is product of probabilities.

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'sports', label: 'Sports' },
  { id: 'politics', label: 'Politics' },
  { id: 'tech', label: 'Tech' },
  { id: 'culture', label: 'Culture' }
]

export const SEED_MARKETS = [
  {
    id: 'm1',
    category: 'crypto',
    question: 'Will ETH close above $4,500 on May 31, 2026?',
    yesProb: 0.58,
    volume: 842000,
    endsAt: '2026-05-31',
    tag: 'Active'
  },
  {
    id: 'm2',
    category: 'crypto',
    question: 'Will a spot SOL ETF be approved by end of Q2 2026?',
    yesProb: 0.42,
    volume: 511000,
    endsAt: '2026-06-30',
    tag: 'Hot'
  },
  {
    id: 'm3',
    category: 'sports',
    question: 'Will Real Madrid win the UEFA Champions League 2025–26?',
    yesProb: 0.31,
    volume: 1220000,
    endsAt: '2026-05-30',
    tag: 'Active'
  },
  {
    id: 'm4',
    category: 'sports',
    question: 'Will the Lakers reach the 2026 NBA Finals?',
    yesProb: 0.24,
    volume: 690000,
    endsAt: '2026-06-20',
    tag: 'Active'
  },
  {
    id: 'm5',
    category: 'politics',
    question: 'Will the US Fed cut rates at the June 2026 meeting?',
    yesProb: 0.63,
    volume: 980000,
    endsAt: '2026-06-18',
    tag: 'Hot'
  },
  {
    id: 'm6',
    category: 'tech',
    question: 'Will Apple ship AR glasses before Dec 31, 2026?',
    yesProb: 0.19,
    volume: 330000,
    endsAt: '2026-12-31',
    tag: 'Long'
  },
  {
    id: 'm7',
    category: 'tech',
    question: 'Will OpenAI release GPT-6 in 2026?',
    yesProb: 0.47,
    volume: 705000,
    endsAt: '2026-12-31',
    tag: 'Active'
  },
  {
    id: 'm8',
    category: 'culture',
    question: 'Will the Oscars Best Picture 2026 be a streaming-first film?',
    yesProb: 0.55,
    volume: 210000,
    endsAt: '2027-03-15',
    tag: 'Long'
  },
  {
    id: 'm9',
    category: 'crypto',
    question: 'Will BTC dominance fall below 48% before Aug 2026?',
    yesProb: 0.37,
    volume: 450000,
    endsAt: '2026-08-01',
    tag: 'Active'
  }
]

export const SEED_PROPOSALS = [
  {
    id: 'p1',
    title: 'Lower parlay house fee from 2% to 1.5%',
    summary: 'Reduce protocol fee on winning parlays to stimulate volume. Treasury analysis suggests breakeven at +18% weekly volume.',
    proposer: '0x742d…8B4c',
    endsAt: '2026-05-02',
    forVotes: 412300,
    againstVotes: 188900,
    abstainVotes: 22400,
    status: 'Active'
  },
  {
    id: 'p2',
    title: 'Whitelist sports oracle: ChainlinkSports v3',
    summary: 'Add ChainlinkSports v3 as an approved oracle for live sporting events. Required for lower-latency settlement on NBA / EPL markets.',
    proposer: '0x1Fa9…3C22',
    endsAt: '2026-05-10',
    forVotes: 556100,
    againstVotes: 42100,
    abstainVotes: 10200,
    status: 'Active'
  },
  {
    id: 'p3',
    title: 'Fund parlay UI redesign — 45,000 PSTR',
    summary: 'Grant to independent design studio for Q2 UX overhaul. Milestones gated by community review.',
    proposer: '0x9a3E…71Ef',
    endsAt: '2026-04-25',
    forVotes: 301400,
    againstVotes: 298900,
    abstainVotes: 33000,
    status: 'Active'
  },
  {
    id: 'p4',
    title: 'Deprecate culture-category markets below $10k volume',
    summary: 'Auto-deprecate any culture market that fails to reach $10k in the first 14 days. Improves market quality and resolver workload.',
    proposer: '0x4Bd1…A00B',
    endsAt: '2026-04-12',
    forVotes: 612000,
    againstVotes: 89000,
    abstainVotes: 7000,
    status: 'Passed'
  }
]

// Small helper: format numbers
export function formatUSD(n) {
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M'
  if (n >= 1_000) return '$' + (n / 1_000).toFixed(1) + 'k'
  return '$' + n.toFixed(0)
}
export function formatNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'k'
  return n.toString()
}
