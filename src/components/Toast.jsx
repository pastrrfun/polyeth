import React, { createContext, useCallback, useContext, useState } from 'react'

const ToastCtx = createContext(null)
export const useToast = () => useContext(ToastCtx)

let id = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((t) => {
    const tid = ++id
    setToasts((list) => [...list, { id: tid, ...t }])
    setTimeout(() => {
      setToasts((list) => list.filter((x) => x.id !== tid))
    }, t.duration || 4200)
  }, [])

  const toast = {
    success: (title, desc) => push({ type: 'success', title, desc }),
    error: (title, desc) => push({ type: 'error', title, desc }),
    info: (title, desc) => push({ type: 'info', title, desc })
  }

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`wireframe-strong rounded-xl p-4 animate-fade-up border-l-4 ${
              t.type === 'success' ? 'border-l-green-400' :
              t.type === 'error' ? 'border-l-red-400' : 'border-l-plum-400'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {t.type === 'success' && <svg viewBox="0 0 24 24" className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 13l4 4L19 7"/></svg>}
                {t.type === 'error' && <svg viewBox="0 0 24 24" className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 18L18 6M6 6l12 12"/></svg>}
                {t.type === 'info' && <svg viewBox="0 0 24 24" className="w-5 h-5 text-plum-300" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 8v4m0 4h.01"/><circle cx="12" cy="12" r="9"/></svg>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white">{t.title}</div>
                {t.desc && <div className="text-xs text-plum-200/80 mt-0.5 break-words">{t.desc}</div>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
