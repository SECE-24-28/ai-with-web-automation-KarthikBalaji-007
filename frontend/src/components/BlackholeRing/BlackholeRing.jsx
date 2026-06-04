import { useEffect, useRef } from 'react'
import './BlackholeRing.css'

export default function BlackholeRing({ size = 520 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width = size
    const H = canvas.height = size
    const cx = W / 2, cy = H / 2

    // Particles orbiting the ring
    const PARTICLE_COUNT = 120
    const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2
      const radius = 170 + (Math.random() - 0.5) * 50
      const speed = (0.002 + Math.random() * 0.003) * (Math.random() < 0.5 ? 1 : -1)
      const alpha = 0.3 + Math.random() * 0.7
      const sz = 0.5 + Math.random() * 1.5
      return { angle, radius, speed, alpha, sz }
    })

    let rafId
    let tick = 0

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      // Outer glow rings
      const ringGradient = ctx.createRadialGradient(cx, cy, 100, cx, cy, 220)
      ringGradient.addColorStop(0,   'rgba(0,0,0,0)')
      ringGradient.addColorStop(0.6, 'rgba(109,40,217,0.08)')
      ringGradient.addColorStop(0.8, 'rgba(139,92,246,0.18)')
      ringGradient.addColorStop(0.9, 'rgba(6,182,212,0.12)')
      ringGradient.addColorStop(1,   'rgba(0,0,0,0)')
      ctx.fillStyle = ringGradient
      ctx.fillRect(0, 0, W, H)

      // Particles
      particles.forEach(p => {
        p.angle += p.speed
        const x = cx + Math.cos(p.angle) * p.radius
        const y = cy + Math.sin(p.angle) * (p.radius * 0.38) // ellipse for 3D effect
        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.03 + p.angle * 3)
        ctx.beginPath()
        ctx.arc(x, y, p.sz, 0, Math.PI * 2)
        const hue = 260 + Math.sin(p.angle) * 30
        ctx.fillStyle = `hsla(${hue}, 80%, 75%, ${p.alpha * pulse})`
        ctx.fill()
      })

      tick++
      rafId = requestAnimationFrame(draw)
    }

    rafId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafId)
  }, [size])

  return (
    <div className="blackhole-wrapper" style={{ width: size, height: size }}>
      {/* CSS rings */}
      <div className="bh-ring bh-ring-1" />
      <div className="bh-ring bh-ring-2" />
      <div className="bh-ring bh-ring-3" />
      <div className="bh-ring bh-ring-4" />
      {/* Dark center */}
      <div className="bh-center" />
      {/* Particle canvas */}
      <canvas ref={canvasRef} className="bh-canvas" width={size} height={size} />
    </div>
  )
}
