'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { animate, createScope, stagger } from 'animejs'
import { useReducedMotion } from 'framer-motion'

// Entrance motion for the /app hero, plus a slight phone tilt that follows
// the mouse. Server markup stays fully visible when motion is reduced.
export function AppHeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced !== false || !root.current) return
    const scope = createScope({ root }).add(() => {
      animate('[data-app-enter]', {
        opacity: [0, 1],
        y: [26, 0],
        duration: 850,
        delay: stagger(90),
        ease: 'out(4)',
      })
      animate('[data-app-phone]', {
        opacity: [0, 1],
        y: [60, 0],
        rotate: [4, 0],
        duration: 1100,
        delay: 250,
        ease: 'out(4)',
      })
    })
    const element = root.current
    const phone = element.querySelector<HTMLElement>('[data-app-tilt]')
    let movement: ReturnType<typeof animate> | undefined
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !phone) return
      const rect = element.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      movement?.cancel()
      movement = animate(phone, { rotateY: x * 10, rotateX: -y * 8, duration: 700, ease: 'out(3)' })
    }
    const reset = () => {
      if (!phone) return
      movement?.cancel()
      movement = animate(phone, { rotateY: 0, rotateX: 0, duration: 700, ease: 'out(3)' })
    }
    element.addEventListener('pointermove', move)
    element.addEventListener('pointerleave', reset)
    return () => {
      element.removeEventListener('pointermove', move)
      element.removeEventListener('pointerleave', reset)
      movement?.revert()
      scope.revert()
    }
  }, [reduced])

  return (
    <div ref={root} className="app-hero-motion">
      {children}
    </div>
  )
}
