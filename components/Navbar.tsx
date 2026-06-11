"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import * as anime from "animejs"

const navItems = [
  { href: "/", label: "Inicio" },
  { href: "/scenario-a", label: "A" },
  { href: "/scenario-b", label: "B" },
  { href: "/scenario-c", label: "C" },
  { href: "/scenario-d", label: "D" },
  { href: "/scenario-e", label: "E" },
  { href: "/scenario-f", label: "F" },
  { href: "/scenario-g", label: "G" },
  { href: "/conclusiones", label: "Conclusión" },
]

const fullLabels: Record<string, string> = {
  "/": "Inicio",
  "/scenario-a": "Sist. Lineales — Abastecimiento",
  "/scenario-b": "EDO — Vaciado Reservas",
  "/scenario-c": "Interpolación — Curva Precios",
  "/scenario-d": "Integración — Costo Familiar",
  "/scenario-e": "Raíces — Umbrales Críticos",
  "/scenario-f": "Sist. Lineales — Rumores",
  "/scenario-g": "EDO — Dinámica Social",
  "/conclusiones": "Conclusiones",
}

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const prevOpen = useRef(open)

  useEffect(() => {
    const el = menuRef.current
    if (!el) return

    if (open && !prevOpen.current) {
      el.style.display = "block"
      anime.animate(el, {
        opacity: [0, 1],
        translateY: [-12, 0],
        duration: 300,
        easing: "easeOutQuad",
      })
      const links = el.querySelectorAll(".mobile-link")
      anime.animate(links, {
        opacity: [0, 1],
        translateX: [-16, 0],
        duration: 350,
        easing: "easeOutQuad",
        delay: anime.stagger(60, { start: 150 }),
      })
    } else if (!open && prevOpen.current) {
      anime.animate(el, {
        opacity: [1, 0],
        translateY: [0, -12],
        duration: 200,
        easing: "easeInQuad",
        complete: () => {
          el.style.display = ""
        },
      })
    }

    prevOpen.current = open
  }, [open])

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <nav className="bg-zinc-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="font-bold text-lg tracking-tight hover:text-zinc-300 transition-colors">
            Métodos Numéricos
          </Link>
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(item.href) && item.href !== "/"
                    ? "bg-zinc-700 text-white"
                    : pathname === item.href
                    ? "bg-zinc-700 text-white"
                    : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                }`}
                title={fullLabels[item.href] || ""}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <button
            className="md:hidden p-2 rounded-md hover:bg-zinc-800 text-zinc-300"
            onClick={() => setOpen(!open)}
            aria-label="Menú de navegación"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
      <div ref={menuRef} style={{ display: "none" }}>
        <div className="md:hidden px-4 pb-4 space-y-1 bg-zinc-900">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="mobile-link block px-3 py-2 rounded-md text-sm font-medium text-zinc-300 hover:bg-zinc-800"
            >
              <span className="font-medium">{item.label}</span>
              {fullLabels[item.href] && (
                <span className="text-zinc-500 ml-2 text-xs">— {fullLabels[item.href]}</span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
