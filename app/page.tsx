"use client"

import Link from "next/link"
import { useAnimatedStagger } from "@/hooks/useAnimatedMount"

const scenarios = [
  {
    id: "a",
    title: "Optimización del Abastecimiento y Red de Transporte",
    short: "Sistemas de Ecuaciones Lineales",
    desc: "Resuelva problemas de distribución de productos desde plantas a zonas usando Jacobi, Gauss-Seidel, SOR, LU y Gradiente Conjugado.",
    href: "/scenario-a",
    icon: "📦",
    color: "from-blue-500 to-blue-700",
    methods: ["Jacobi", "Gauss-Seidel", "SOR", "LU", "Grad. Conjugado"],
  },
  {
    id: "b",
    title: "Vaciado Crítico de Reservas de Carburantes",
    short: "Ecuaciones Diferenciales Ordinarias",
    desc: "Simule la disminución de reservas ante demanda variable y reabastecimiento limitado con Euler, Heun y RK4.",
    href: "/scenario-b",
    icon: "⛽",
    color: "from-rose-500 to-rose-700",
    methods: ["Euler", "Heun", "RK4"],
  },
  {
    id: "c",
    title: "Curva Continua de Precios de Alimentos",
    short: "Interpolación",
    desc: "Reconstruya precios de productos básicos desde datos dispersos usando Lagrange, Newton y Splines Cúbicos.",
    href: "/scenario-c",
    icon: "📈",
    color: "from-violet-500 to-violet-700",
    methods: ["Lagrange", "Newton", "Splines Cúbicos"],
  },
  {
    id: "d",
    title: "Costo Acumulado y Pérdida del Poder Adquisitivo",
    short: "Integración Numérica",
    desc: "Calcule el gasto familiar mensual en alimentos cuando los precios suben progresivamente.",
    href: "/scenario-d",
    icon: "💰",
    color: "from-orange-500 to-orange-700",
    methods: ["Trapecio", "Simpson 1/3", "Simpson 3/8"],
  },
  {
    id: "e",
    title: "Umbrales Críticos de Abastecimiento",
    short: "Raíces de Ecuaciones",
    desc: "Encuentre puntos donde el costo supera el ingreso, la reposición crítica y umbrales de masificación social.",
    href: "/scenario-e",
    icon: "🎯",
    color: "from-emerald-500 to-emerald-700",
    methods: ["Bisección", "Newton-Raphson", "Secante"],
  },
  {
    id: "f",
    title: "Rumores y Pánico en la Red de Distribución",
    short: "Sistemas Mal Condicionados",
    desc: "Analice cómo pequeños cambios en la demanda por rumores generan grandes distorsiones en sistemas mal condicionados.",
    href: "/scenario-f",
    icon: "📢",
    color: "from-red-500 to-red-700",
    methods: ["LU", "Núm. Condición", "Perturbación"],
  },
  {
    id: "g",
    title: "Difusión de Opinión y Descontento Social",
    short: "Ecuaciones Diferenciales (Sistemas)",
    desc: "Modelo N-M-D: ciudadanos neutrales, manifestantes activos y mediadores en dinámica de conflicto social.",
    href: "/scenario-g",
    icon: "👥",
    color: "from-pink-500 to-pink-700",
    methods: ["Heun", "RK4"],
  },
]

export default function Home() {
  useAnimatedStagger(".anim-card", {
    from: { opacity: 0, translateY: 40 },
    to: { opacity: 1, translateY: 0 },
    duration: 600,
    easing: "easeOutCubic",
    startDelay: 200,
    staggerDelay: 80,
  })

  useAnimatedStagger(".anim-badge", {
    from: { opacity: 0, scale: 0.8 },
    to: { opacity: 1, scale: 1 },
    duration: 400,
    easing: "easeOutBack",
    startDelay: 600,
    staggerDelay: 120,
  })

  useAnimatedStagger(".anim-table-row", {
    from: { opacity: 0, translateX: -20 },
    to: { opacity: 1, translateX: 0 },
    duration: 400,
    easing: "easeOutQuad",
    startDelay: 900,
    staggerDelay: 60,
  })

  return (
    <div className="space-y-10">
      <div className="text-center space-y-4 py-10">
        <h1 className="text-5xl font-bold tracking-tight bg-linear-to-r from-slate-800 to-zinc-100 bg-clip-text text-transparent">
          Métodos Numéricos
        </h1>
        <p className="text-lg text-zinc-700 max-w-2xl mx-auto">
          Escenarios interactivos que aplican métodos numéricos para modelar y simular
          problemas reales de abastecimiento, transporte, precios, reservas y dinámica social.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <span className="anim-badge inline-flex items-center gap-1 text-xs bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> 7 Escenarios
          </span>
          <span className="anim-badge inline-flex items-center gap-1 text-xs bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> 15+ Métodos
          </span>
          <span className="anim-badge inline-flex items-center gap-1 text-xs bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" /> Gráficos Interactivos
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {scenarios.map((s) => (
          <Link
            key={s.id}
            href={s.href}
            className="anim-card group relative block rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 overflow-hidden"
            style={{ opacity: 0 }}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-linear-to-br ${s.color} opacity-5 rounded-bl-full transition-opacity group-hover:opacity-10`} />
            <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.06), transparent 40%)`,
              }} />
            <div className="relative">
              <span className="text-2xl mb-3 block">{s.icon}</span>
              <h2 className="text-base font-semibold mb-1 group-hover:text-blue-600 transition-colors">
                {s.short}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed mb-3 line-clamp-2">
                {s.desc}
              </p>
              <div className="flex flex-wrap gap-1">
                {s.methods.map((m) => (
                  <span key={m} className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-slate-200 p-6">
        <h2 className="text-lg font-semibold mb-4 text-center">Mapa de Escenarios y Métodos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200">
                <th className="text-left py-2 pr-4">Escenario</th>
                <th className="text-left py-2 pr-4">Técnica</th>
                <th className="text-left py-2 pr-4">Métodos</th>
                <th className="text-left py-2">Preguntas Clave</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s) => (
                <tr key={s.id} className="anim-table-row border-b border-zinc-100" style={{ opacity: 0 }}>
                  <td className="py-2 pr-4 font-medium">{s.icon} {s.short}</td>
                  <td className="py-2 pr-4 text-zinc-500">{s.title.split("—")[0]?.trim() || s.title.substring(0, 40)}</td>
                  <td className="py-2 pr-4">
                    <div className="flex flex-wrap gap-1">
                      {s.methods.map((m) => (
                        <span key={m} className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full">
                          {m}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2 text-xs text-zinc-400 max-w-xs">
                    {s.id === "a" && "¿Cuánto enviar? ¿Rutas bloqueadas? ¿Zona afectada?"}
                    {s.id === "b" && "¿Días a nivel crítico? ¿Aumento consumo? ¿Estabilidad?"}
                    {s.id === "c" && "¿Precio en día sin dato? ¿Incremento? ¿Confiabilidad?"}
                    {s.id === "d" && "¿Gasto mensual? ¿Pérdida poder adquisitivo? ¿Producto líder?"}
                    {s.id === "e" && "¿Costo supera ingreso? ¿Tasa crítica? ¿Umbral masificación?"}
                    {s.id === "f" && "¿Impacto 5%? ¿Sistema mal condicionado? ¿Zona vulnerable?"}
                    {s.id === "g" && "¿Estabilización? ¿Efecto diálogo? ¿Parámetros de masificación?"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
