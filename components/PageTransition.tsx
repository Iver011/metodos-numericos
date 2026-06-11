"use client"

import { useRef, useEffect } from "react"
import * as anime from "animejs"

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const instance = anime.animate(el, {
      opacity: [0, 1],
      translateY: [24, 0],
      duration: 500,
      easing: "easeOutQuad",
    })

    return () => {
      try { instance.pause() } catch { }
    }
  }, [])

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}
