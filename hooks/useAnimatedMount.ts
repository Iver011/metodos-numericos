"use client"

import { useEffect, useRef } from "react"
import * as anime from "animejs"

type AnimeParams = {
  targets?: string | HTMLElement | NodeList | (string | HTMLElement | NodeList)[]
  [key: string]: unknown
}

export function useAnimatedMount(
  targets: string | HTMLElement | NodeList | (string | HTMLElement | NodeList)[],
  params: Omit<AnimeParams, "targets"> = {},
  deps: unknown[] = []
) {
  const ran = useRef(false)

  useEffect(() => {
    if (ran.current) return
    const instance = anime.animate(targets, params)
    ran.current = true
    return () => {
      try { instance.pause() } catch { }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useAnimatedStagger(
  selector: string,
  {
    from = {},
    to = {},
    duration = 600,
    easing = "easeOutCubic",
    startDelay = 100,
    staggerDelay = 80,
  }: {
    from?: Record<string, number | string>
    to?: Record<string, number | string>
    duration?: number
    easing?: string
    startDelay?: number
    staggerDelay?: number
  } = {},
  deps: unknown[] = []
) {
  useEffect(() => {
    const els = document.querySelectorAll(selector)
    if (!els.length) return

    const targets: Record<string, number | string | (number | string)[]> = {}
    for (const [key, val] of Object.entries(from)) {
      if (typeof val === "number") {
        targets[key] = [val, (to[key] as number) ?? val]
      } else {
        targets[key] = val
      }
    }
    for (const [key, val] of Object.entries(to)) {
      if (!(key in from)) {
        targets[key] = val
      }
    }

    const instance = anime.animate(els, {
      ...targets,
      duration,
      easing,
      delay: anime.stagger(staggerDelay, { start: startDelay }),
    })

    return () => {
      try { instance.pause() } catch { }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export function useAnimatedOnResult(
  selector: string,
  deps: unknown[] = []
) {
  useEffect(() => {
    const els = document.querySelectorAll(selector)
    if (!els.length) return

    const instance = anime.animate(els, {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 400,
      easing: "easeOutQuad",
      delay: anime.stagger(80),
    })

    return () => {
      try { instance.pause() } catch { }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
