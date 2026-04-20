import React, { useEffect, useRef } from 'react'

// Interactive background — subtle grid + mouse-tracking glow + drifting shapes.
// Aims for the "wireframe workspace" feel of the banner without being distracting.
export default function Background() {
  const glowRef = useRef(null)

  useEffect(() => {
    let rafId
    let tx = 0, ty = 0, cx = 0, cy = 0
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth) * 100
      ty = (e.clientY / window.innerHeight) * 100
    }
    const loop = () => {
      // ease toward target for silky motion
      cx += (tx - cx) * 0.06
      cy += (ty - cy) * 0.06
      if (glowRef.current) {
        glowRef.current.style.background =
          `radial-gradient(600px circle at ${cx}% ${cy}%, rgba(159, 87, 255, 0.16), transparent 60%)`
      }
      rafId = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove)
    rafId = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Deep space base */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-900 to-ink-950" />

      {/* Fine grid — main backdrop */}
      <div className="absolute inset-0 grid-bg opacity-60" />

      {/* Diagonal perspective grid — references the banner's floor plane */}
      <div
        className="absolute inset-x-0 bottom-0 h-[60vh] opacity-40"
        style={{
          background:
            'linear-gradient(rgba(139, 92, 246, 0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.16) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          transform: 'perspective(900px) rotateX(58deg)',
          transformOrigin: 'bottom',
          maskImage: 'linear-gradient(to top, black 10%, transparent 90%)',
          WebkitMaskImage: 'linear-gradient(to top, black 10%, transparent 90%)'
        }}
      />

      {/* Floating orbs — match plum palette */}
      <div
        className="absolute top-[10%] left-[8%] w-[420px] h-[420px] rounded-full blur-3xl opacity-30 animate-drift"
        style={{ background: 'radial-gradient(circle, #7C3AED 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-[50%] right-[-8%] w-[500px] h-[500px] rounded-full blur-3xl opacity-25 animate-drift"
        style={{
          background: 'radial-gradient(circle, #9F57FF 0%, transparent 70%)',
          animationDelay: '2s'
        }}
      />
      <div
        className="absolute bottom-[-10%] left-[30%] w-[600px] h-[600px] rounded-full blur-3xl opacity-20 animate-drift"
        style={{
          background: 'radial-gradient(circle, #4C1D95 0%, transparent 70%)',
          animationDelay: '4s'
        }}
      />

      {/* Mouse-reactive glow */}
      <div ref={glowRef} className="absolute inset-0" />

      {/* Top vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/80 via-transparent to-ink-950/90" />
    </div>
  )
}
