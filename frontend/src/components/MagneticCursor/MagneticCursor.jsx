import { useEffect, useRef } from 'react'
import './MagneticCursor.css'

export default function MagneticCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const mouse = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const ringPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const rafRef = useRef(null)
  const isHoveringRef = useRef(false)

  useEffect(() => {
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    const onMouseMove = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY }
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`

      // Magnetic effect on interactive elements
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const interactive = el?.closest('button, a, input, textarea, [data-magnetic]')
      if (interactive) {
        const rect = interactive.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = (e.clientX - cx) * 0.3
        const dy = (e.clientY - cy) * 0.3
        if (!isHoveringRef.current) {
          ring.classList.add('cursor-hover')
          isHoveringRef.current = true
        }
        mouse.current = { x: cx + dx, y: cy + dy }
      } else {
        if (isHoveringRef.current) {
          ring.classList.remove('cursor-hover')
          isHoveringRef.current = false
        }
      }
    }

    const onMouseDown = () => { dot.classList.add('pressed'); ring.classList.add('pressed') }
    const onMouseUp   = () => { dot.classList.remove('pressed'); ring.classList.remove('pressed') }
    const onMouseLeave = () => { dot.style.opacity = '0'; ring.style.opacity = '0' }
    const onMouseEnter = () => { dot.style.opacity = '1'; ring.style.opacity = '1' }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)

    const lerp = (a, b, t) => a + (b - a) * t

    const animate = () => {
      ringPos.current.x = lerp(ringPos.current.x, mouse.current.x, 0.12)
      ringPos.current.y = lerp(ringPos.current.y, mouse.current.y, 0.12)
      ring.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px) translate(-50%, -50%)`
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseenter', onMouseEnter)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  )
}
