import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { BrowserProvider, formatEther } from 'ethers'

const Web3Context = createContext(null)
export const useWeb3 = () => useContext(Web3Context)

const DEMO_KEY = 'pastrr.demoMode'
const DEMO_BAL_KEY = 'pastrr.demoBalance'

// Chain metadata — Ethereum mainnet
const CHAINS = {
  '0x1': { name: 'Ethereum', symbol: 'ETH' },
  '0x5': { name: 'Goerli', symbol: 'ETH' },
  '0xaa36a7': { name: 'Sepolia', symbol: 'ETH' },
  '0x89': { name: 'Polygon', symbol: 'MATIC' },
  '0xa': { name: 'Optimism', symbol: 'ETH' },
  '0xa4b1': { name: 'Arbitrum', symbol: 'ETH' }
}

export function Web3Provider({ children }) {
  const [provider, setProvider] = useState(null)
  const [address, setAddress] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [balance, setBalance] = useState('0')
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState(null)

  // Demo mode persists across refresh — users can try the app without a wallet
  const [demoMode, setDemoMode] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem(DEMO_KEY) === 'true'
  })
  const [demoBalance, setDemoBalance] = useState(() => {
    if (typeof window === 'undefined') return 5.0
    const v = parseFloat(localStorage.getItem(DEMO_BAL_KEY))
    return isNaN(v) ? 5.0 : v
  })
  const demoAddress = '0xDEMO000000000000000000000000000000001337'

  useEffect(() => {
    localStorage.setItem(DEMO_KEY, demoMode ? 'true' : 'false')
  }, [demoMode])
  useEffect(() => {
    localStorage.setItem(DEMO_BAL_KEY, String(demoBalance))
  }, [demoBalance])

  // Fetch balance whenever we have an address + provider
  const refreshBalance = useCallback(async (addr, prov) => {
    try {
      if (!prov || !addr) return
      const bal = await prov.getBalance(addr)
      setBalance(formatEther(bal))
    } catch (e) {
      console.warn('balance fetch failed', e)
    }
  }, [])

  const connect = useCallback(async () => {
    setError(null)
    if (!window.ethereum) {
      setError('No Ethereum wallet detected. Install MetaMask, or enable Demo Mode.')
      return
    }
    try {
      setConnecting(true)
      const prov = new BrowserProvider(window.ethereum)
      const accounts = await prov.send('eth_requestAccounts', [])
      const net = await prov.getNetwork()
      const addr = accounts[0]
      setProvider(prov)
      setAddress(addr)
      setChainId('0x' + net.chainId.toString(16))
      await refreshBalance(addr, prov)
      setDemoMode(false)
    } catch (e) {
      setError(e?.message || 'Connection cancelled')
    } finally {
      setConnecting(false)
    }
  }, [refreshBalance])

  const disconnect = useCallback(() => {
    setProvider(null)
    setAddress(null)
    setChainId(null)
    setBalance('0')
  }, [])

  // Listen to wallet events — account + network swaps
  useEffect(() => {
    if (!window.ethereum) return
    const onAccounts = (accs) => {
      if (!accs || accs.length === 0) {
        disconnect()
      } else {
        setAddress(accs[0])
        if (provider) refreshBalance(accs[0], provider)
      }
    }
    const onChain = (cid) => {
      setChainId(cid)
      if (provider && address) refreshBalance(address, provider)
    }
    window.ethereum.on?.('accountsChanged', onAccounts)
    window.ethereum.on?.('chainChanged', onChain)
    return () => {
      window.ethereum.removeListener?.('accountsChanged', onAccounts)
      window.ethereum.removeListener?.('chainChanged', onChain)
    }
  }, [provider, address, disconnect, refreshBalance])

  const toggleDemo = () => {
    setDemoMode((d) => {
      const next = !d
      if (next) disconnect()
      return next
    })
  }

  const resetDemo = () => setDemoBalance(5.0)

  const effectiveAddress = demoMode ? demoAddress : address
  const effectiveBalance = demoMode ? demoBalance.toFixed(4) : balance
  const isConnected = demoMode || !!address
  const chainName = demoMode ? 'Demo Network' : (chainId && CHAINS[chainId]?.name) || (chainId ? 'Unknown' : null)

  return (
    <Web3Context.Provider
      value={{
        provider,
        address: effectiveAddress,
        realAddress: address,
        chainId,
        chainName,
        balance: effectiveBalance,
        connecting,
        error,
        isConnected,
        connect,
        disconnect,
        demoMode,
        toggleDemo,
        demoBalance,
        setDemoBalance,
        resetDemo
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}
