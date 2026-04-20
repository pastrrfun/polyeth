import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-plum-900/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl overflow-hidden ring-1 ring-plum-500/40">
                <img src="/logo.png" alt="pastrr" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-bold text-xl">pastrr</span>
            </div>
            <p className="text-sm text-plum-200/70 max-w-sm">
              Stack your predictions. Govern the edge. A prediction market parlay and DAO, settled on Ethereum.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <a href="https://x.com/pastrrfun" target="_blank" rel="noopener noreferrer"
                 className="btn-ghost text-xs px-3 py-2 rounded-lg text-plum-100">X / Twitter</a>
              <a href="https://github.com/pastrrfun" target="_blank" rel="noopener noreferrer"
                 className="btn-ghost text-xs px-3 py-2 rounded-lg text-plum-100">GitHub</a>
              <a href="https://gmgn.ai" target="_blank" rel="noopener noreferrer"
                 className="btn-primary text-xs px-3 py-2 rounded-lg text-white font-medium">Buy $PSTR</a>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-plum-300/70 mb-3">Product</div>
            <ul className="space-y-2 text-sm text-plum-100/80">
              <li><Link to="/markets" className="hover:text-white">Markets</Link></li>
              <li><Link to="/parlay" className="hover:text-white">Parlay Builder</Link></li>
              <li><Link to="/dao" className="hover:text-white">DAO</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-plum-300/70 mb-3">Resources</div>
            <ul className="space-y-2 text-sm text-plum-100/80">
              <li><a href="https://github.com/pastrrfun" target="_blank" rel="noopener noreferrer" className="hover:text-white">Docs</a></li>
              <li><a href="https://x.com/pastrrfun" target="_blank" rel="noopener noreferrer" className="hover:text-white">Community</a></li>
              <li><a href="https://gmgn.ai" target="_blank" rel="noopener noreferrer" className="hover:text-white">Token</a></li>
            </ul>
          </div>
        </div>
        <div className="divider my-8" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-plum-300/60">
          <div>© 2026 pastrr. All rights reserved.</div>
          <div className="font-mono">v1.0.0 · ethereum mainnet</div>
        </div>
      </div>
    </footer>
  )
}
