"use client"

import { useState, useRef, useEffect } from "react"
import * as anime from "animejs"

export default function AlgorithmInfo({
  title,
  methods,
  description,
  steps,
  formula,
}: {
  title: string
  methods: string[]
  description: string
  steps: string[]
  formula?: string
}) {
  const [open, setOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)
  const prevOpen = useRef(open)

  useEffect(() => {
    const el = contentRef.current
    if (!el) return

    if (open && !prevOpen.current) {
      el.style.display = ""
      const h = el.scrollHeight
      el.style.height = "0px"
      el.style.opacity = "0"
      anime.animate(el, {
        height: [0, h],
        opacity: [0, 1],
        duration: 350,
        easing: "easeOutQuad",
        complete: () => {
          el.style.height = ""
        },
      })
      const items = el.querySelectorAll(".anim-step")
      anime.animate(items, {
        opacity: [0, 1],
        translateX: [-12, 0],
        duration: 300,
        easing: "easeOutQuad",
        delay: anime.stagger(50, { start: 200 }),
      })
    } else if (!open && prevOpen.current) {
      const h = el.scrollHeight
      el.style.height = h + "px"
      anime.animate(el, {
        height: [h, 0],
        opacity: [1, 0],
        duration: 250,
        easing: "easeInQuad",
        complete: () => {
          el.style.display = "none"
        },
      })
    }

    prevOpen.current = open
  }, [open])

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left group"
      >
        <div>
          <h3 className="font-semibold text-sm group-hover:text-blue-600 transition-colors">Algoritmo: {title}</h3>
          <div className="flex flex-wrap gap-1 mt-1">
            {methods.map((m) => (
              <span key={m} className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full">
                {m}
              </span>
            ))}
          </div>
        </div>
        <svg
          className={`w-5 h-5 text-zinc-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div ref={contentRef} className="overflow-hidden" style={{ display: open ? "" : "none" }}>
        <div className="px-4 pb-4 space-y-3 text-sm text-zinc-700 border-t border-zinc-100 pt-3">
          <p className="text-zinc-600">{description}</p>

          {formula && (
            <div className="rounded-lg bg-zinc-50 p-3 font-mono text-xs overflow-x-auto">
              {formula}
            </div>
          )}

          <div>
            <p className="font-medium text-xs text-zinc-500 mb-1">Pasos del algoritmo:</p>
            <ol className="list-decimal list-inside space-y-1 text-xs text-zinc-600">
              {steps.map((step, i) => (
                <li key={i} className="anim-step">{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
