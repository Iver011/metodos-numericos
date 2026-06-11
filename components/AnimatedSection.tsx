"use client"

import { useRef, useEffect } from "react"
import * as anime from "animejs"

type Direction = "up" | "down" | "left" | "right" | "fade"

interface Props {
  children: React.ReactNode
  className?: string
  as?: "div" | "section" | "article" | "span"
  direction?: Direction
  duration?: number
  delay?: number
  distance?: number
  stagger?: number
}

export default function AnimatedSection({
  children,
  className = "",
  as: Tag = "div",
  direction = "up",
  duration = 600,
  delay = 0,
  distance = 30,
  stagger = 0,
}: Props) {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const fromProps: Record<string, number | string> = { opacity: 0 }
    if (direction === "up") fromProps.translateY = distance
    else if (direction === "down") fromProps.translateY = -distance
    else if (direction === "left") fromProps.translateX = distance
    else if (direction === "right") fromProps.translateX = -distance

    const children = stagger ? el.querySelectorAll(".anim-stagger") : null

    const target = children?.length ? children : el
    const instance = anime.animate(target, {
      opacity: [0, 1],
      translateY: fromProps.translateY ?? 0,
      translateX: fromProps.translateX ?? 0,
      duration,
      delay: stagger
        ? anime.stagger(stagger, { start: delay })
        : delay,
      easing: "easeOutCubic",
    })

    return () => {
      try { instance.pause() } catch { }
    }
  }, [direction, duration, delay, distance, stagger])

  return (
    <Tag ref={rootRef as React.Ref<HTMLDivElement>} className={className}>
      {children}
    </Tag>
  )
}
