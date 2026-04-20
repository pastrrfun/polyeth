import React, { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context.jsx'
import { shortAddr } from '../utils/format.js'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/markets', label: 'Markets' },
  { to: '/parlay', label: 'Parlay' },
  { to: '/dao', label: 'DAO' }
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const { address, isConnected, balance, connect, disconnect, connecting, demoMode, toggleDemo, chainName, error } = useWeb3()

  // Close mobile drawer on route change
  React.useEffect(() => { setOpen(false) }, [loc.pathname])

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-ink-950/70 border-b border-plum-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">

        {/* Logo + brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative w-9 h-9 rounded-xl overflow-hidden ring-1 ring-plum-500/40 group-hover:ring-plum-400/70 transition">
            <img src="/logo.png" alt="pastrr logo" className="w-full h-full object-cover" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">pastrr</span>
          <span className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded border border-plum-500/30 text-plum-200/80 uppercase tracking-widest">
            beta
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'text-white bg-plum-600/20 ring-1 ring-plum-500/40'
                    : 'text-plum-100/70 hover:text-white hover:bg-plum-600/10'
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Right cluster */}
        <div className="flex items-center gap-2">
          {/* Socials — hidden on small, visible md+ */}
          <div className="hidden lg:flex items-center gap-1 pr-2 border-r border-plum-900/60 mr-1">
            <a
              href="https://x.com/pastrrfun"
              target="_blank"
              rel="noopener noreferrer"
              title="X (Twitter)"
              className="w-9 h-9 grid place-items-center rounded-lg text-plum-200/70 hover:text-white hover:bg-plum-600/15 transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M17.53 3H20l-6.57 7.51L21 21h-6.15l-4.82-6.3L4.46 21H2l7.04-8.05L2 3h6.3l4.36 5.77L17.53 3Zm-1.08 16.2h1.7L7.64 4.7H5.82l10.63 14.5Z"/></svg>
            </a>
            <a
              href="https://github.com/pastrrfun"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub"
              className="w-9 h-9 grid place-items-center rounded-lg text-plum-200/70 hover:text-white hover:bg-plum-600/15 transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.21.7-3.88-1.55-3.88-1.55-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.09 1.78 1.2 1.78 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.56-.29-5.25-1.28-5.25-5.72 0-1.26.45-2.3 1.19-3.11-.12-.3-.52-1.47.11-3.07 0 0 .98-.32 3.2 1.18a11 11 0 0 1 5.83 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.6.23 2.78.11 3.07.74.81 1.19 1.85 1.19 3.11 0 4.45-2.7 5.42-5.28 5.71.42.36.8 1.08.8 2.18 0 1.58-.01 2.85-.01 3.24 0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
            </a>
            <a
              href="https://gmgn.ai"
              target="_blank"
              rel="noopener noreferrer"
              title="Buy $PSTR on gmgn.ai"
              className="group flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium text-plum-100 bg-plum-600/15 border border-plum-500/30 hover:border-plum-400/70 hover:bg-plum-600/25 transition"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-soft"></span>
              Buy $PSTR
            </a>
          </div>

          {/* Demo mode toggle — visible on md+ */}
          <button
            onClick={toggleDemo}
            title={demoMode ? 'Exit demo mode' : 'Enter demo mode'}
            className={`hidden md:flex items-center gap-1.5 px-3 h-9 rounded-lg text-xs font-medium border transition ${
              demoMode
                ? 'text-amber-100 bg-amber-500/15 border-amber-400/40'
                : 'text-plum-100/80 bg-ink-800/60 border-plum-900/70 hover:border-plum-500/40'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${demoMode ? 'bg-amber-300' : 'bg-plum-400'}`}></span>
            {demoMode ? 'Demo ON' : 'Demo'}
          </button>

          {/* Connect wallet / Address pill */}
          {!isConnected ? (
            <button
              onClick={connect}
              disabled={connecting}
              className="btn-primary text-white text-sm font-medium px-4 h-10 rounded-xl disabled:opacity-50"
            >
              {connecting ? 'Connecting…' : 'Connect Wallet'}
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setMenu((m) => !m)}
                className="flex items-center gap-2 px-3 h-10 rounded-xl bg-ink-800/70 border border-plum-500/30 hover:border-plum-400/60 transition"
              >
                <span className={`w-2 h-2 rounded-full ${demoMode ? 'bg-amber-300' : 'bg-green-400'} animate-pulse-soft`} />
                <span className="font-mono text-xs text-plum-100">{shortAddr(address)}</span>
                <span className="hidden sm:inline text-[10px] text-plum-300/70 font-mono">
                  {parseFloat(balance).toFixed(3)} ETH
                </span>
                <svg viewBox="0 0 20 20" className={`w-4 h-4 text-plum-200/70 transition ${menu ? 'rotate-180' : ''}`} fill="currentColor"><path d="M5 8l5 5 5-5H5z"/></svg>
              </button>

              {menu && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 mt-2 w-64 wireframe-strong rounded-xl p-3 z-40">
                    <div className="text-[10px] uppercase tracking-widest text-plum-300/70 mb-1 px-1">Wallet</div>
                    <div className="font-mono text-xs text-plum-100 break-all px-1 mb-2">{address}</div>
                    <div className="flex items-center justify-between text-xs text-plum-200/80 px-1">
                      <span>Balance</span>
                      <span className="font-mono">{parseFloat(balance).toFixed(4)} ETH</span>
                    </div>
                    {chainName && (
                      <div className="flex items-center justify-between text-xs text-plum-200/80 px-1 mt-1">
                        <span>Network</span>
                        <span>{chainName}</span>
                      </div>
                    )}
                    <div className="divider my-3" />
                    <button
                      onClick={() => { navigator.clipboard.writeText(address); setMenu(false) }}
                      className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-plum-600/15 text-plum-100"
                    >
                      Copy address
                    </button>
                    {!demoMode && (
                      <button
                        onClick={() => { disconnect(); setMenu(false) }}
                        className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-red-500/15 text-red-200"
                      >
                        Disconnect
                      </button>
                    )}
                    {demoMode && (
                      <button
                        onClick={() => { toggleDemo(); setMenu(false) }}
                        className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-amber-500/15 text-amber-200"
                      >
                        Exit demo mode
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button
            className="md:hidden w-10 h-10 grid place-items-center rounded-lg border border-plum-900/70 text-plum-100"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              {open ? <path d="M6 6l12 12M6 18L18 6"/> : <path d="M4 7h16M4 12h16M4 17h16"/>}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden border-t border-plum-900/60 bg-ink-950/95 backdrop-blur-xl">
          <div className="px-4 py-4 flex flex-col gap-1">
            {navItems.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm ${isActive ? 'bg-plum-600/20 text-white' : 'text-plum-100/80'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
            <div className="divider my-2" />
            <div className="flex items-center gap-2">
              <a href="https://x.com/pastrrfun" target="_blank" rel="noopener noreferrer" className="flex-1 btn-ghost text-center text-xs py-2 rounded-lg">X / Twitter</a>
              <a href="https://github.com/pastrrfun" target="_blank" rel="noopener noreferrer" className="flex-1 btn-ghost text-center text-xs py-2 rounded-lg">GitHub</a>
              <a href="https://gmgn.ai" target="_blank" rel="noopener noreferrer" className="flex-1 btn-primary text-white text-center text-xs py-2 rounded-lg font-medium">Buy $PSTR</a>
            </div>
            <button
              onClick={toggleDemo}
              className={`mt-2 text-xs py-2 rounded-lg border ${
                demoMode ? 'text-amber-100 bg-amber-500/15 border-amber-400/40' : 'text-plum-100 bg-ink-800/60 border-plum-900/70'
              }`}
            >
              {demoMode ? 'Demo Mode: ON (tap to exit)' : 'Enable Demo Mode'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-500/15 border-t border-red-400/30 text-red-100 text-xs px-4 py-2 text-center">
          {error}
        </div>
      )}
    </header>
  )
}
