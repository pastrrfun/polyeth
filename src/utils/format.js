// Shorten 0xADDRESS to 0xABCD…1234
export function shortAddr(a) {
  if (!a) return ''
  return a.slice(0, 6) + '…' + a.slice(-4)
}

// Parlay math: combined probability = product of leg probabilities.
// Combined odds (multiplier) = 1 / combined prob.
export function parlayCombine(legs) {
  if (!legs || legs.length === 0) return { prob: 0, multiplier: 0 }
  let prob = 1
  for (const l of legs) prob *= l.prob
  return { prob, multiplier: prob > 0 ? 1 / prob : 0 }
}

// Prob → American odds string
export function probToAmerican(p) {
  if (p <= 0 || p >= 1) return '—'
  if (p >= 0.5) {
    return '-' + Math.round((p / (1 - p)) * 100)
  }
  return '+' + Math.round(((1 - p) / p) * 100)
}

export function percent(p, digits = 0) {
  return (p * 100).toFixed(digits) + '%'
}

// Pseudo tx hash generator for demo mode
export function demoTxHash() {
  const hex = '0123456789abcdef'
  let h = '0x'
  for (let i = 0; i < 64; i++) h += hex[Math.floor(Math.random() * 16)]
  return h
}

// Sleep helper used to simulate network latency in demo mode
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
