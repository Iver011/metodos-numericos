"use client"

import { useState } from "react"
import { euler, heun, rungeKutta4 } from "@/lib/methods/ode"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts"

const modelos: Record<string, {
  desc: string; f: string; t0: number; y0: number[]; h: number; n: number;
  label: string; unit: string
}> = {
  "vaciado-lineal": {
    desc: "R'(t) = -8 (consumo constante, sin reabastecimiento)",
    f: "-8", t0: 0, y0: [100], h: 0.5, n: 30,
    label: "Reserva (unidades)", unit: "días"
  },
  "vaciado-proporcional": {
    desc: "R'(t) = -0.12·R (consumo proporcional al nivel actual; ej: 12% diario)",
    f: "-0.12*y[0]", t0: 0, y0: [100], h: 0.5, n: 40,
    label: "Reserva (%)", unit: "días"
  },
  "vaciado-panico": {
    desc: "R'(t) = 5 - 0.15·R·(1 + 2·sin(t)) (reabasto 5 u/d, demanda crece con pánico periódico)",
    f: "5 - 0.15*y[0]*(1 + 2*Math.sin(t))", t0: 0, y0: [100], h: 0.2, n: 100,
    label: "Reserva (unidades)", unit: "días"
  },
  "vaciado-bloqueo": {
    desc: "R'(t) = 3·(t<10 ? 1 : 0.2) - 0.1·y[0] (reabasto cae 80% tras 10 días, consumo 10% de reserva)",
    f: "3*(t<10?1:0.2) - 0.1*y[0]", t0: 0, y0: [100], h: 0.2, n: 100,
    label: "Reserva (unidades)", unit: "días"
  },
}

function parseODE(fnStr: string): (t: number, y: number[]) => number[] {
  const f = new Function("t", "y", `return [${fnStr}]`) as (t: number, y: number[]) => number[]
  return f
}

function findCriticalTime(y: number[][], t: number[], threshold: number): number | null {
  for (let i = 0; i < y.length; i++) {
    if (y[i][0] <= threshold) return t[i]
  }
  return null
}

export default function ScenarioBPage() {
  const [modelo, setModelo] = useState("vaciado-proporcional")
  const [method, setMethod] = useState("rk4")
  const [h, setH] = useState(0.5)
  const [n, setN] = useState(40)
  const [threshold, setThreshold] = useState(20)
  const [results, setResults] = useState<Record<string, any>>({})
  const [error, setError] = useState("")

  const solveAll = () => {
    setError("")
    setResults({})

    const m = modelos[modelo]
    let f: (t: number, y: number[]) => number[]
    try {
      f = parseODE(m.f)
    } catch {
      setError("Error al parsear la ecuación.")
      return
    }

    const methods = ["euler", "heun", "rk4"]
    const solvers: Record<string, typeof euler> = { euler, heun, rk4: rungeKutta4 }
    const names: Record<string, string> = { euler: "Euler", heun: "Heun", rk4: "RK4" }

    const newResults: Record<string, any> = {}

    for (const mtd of methods) {
      try {
        const res = solvers[mtd](f, m.t0, m.y0, h, n)
        const criticalTime = findCriticalTime(res.y, res.t, threshold)
        newResults[mtd] = {
          t: res.t,
          y: res.y,
          method: names[mtd],
          criticalTime,
          finalValue: res.y[res.y.length - 1][0],
        }
      } catch {
        newResults[mtd] = null
      }
    }

    setResults(newResults)
  }

  const m = modelos[modelo]

  const combinedChartData = results.rk4
    ? (() => {
        const data: any[] = []
        const maxLen = Math.min(
          ...Object.values(results).map((r: any) => r?.t.length ?? 0)
        )
        for (let i = 0; i < maxLen; i++) {
          const pt: any = { t: results.rk4.t[i] }
          for (const [k, v] of Object.entries(results)) {
            if (v) pt[v.method] = v.y[i]?.[0]
          }
          data.push(pt)
        }
        return data
      })()
    : []

  const singleChartData = (method !== "all" && results[method])
    ? results[method].t.map((ti: number, i: number) => ({
        t: ti,
        value: results[method].y[i][0],
      }))
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario B: Vaciado Crítico de Reservas</h1>
        <p className="text-zinc-500 mt-2">
          Simulación de disminución de reservas de carburantes con demanda variable y reabastecimiento limitado.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white text-zinc-700 p-6">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Modelo</label>
            <select value={modelo} onChange={(e) => {
              setModelo(e.target.value)
              const m2 = modelos[e.target.value]
              setH(m2.h)
              setN(m2.n)
            }} className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              {Object.entries(modelos).map(([k, v]) => (
                <option key={k} value={k}>{v.desc.split("(")[0].trim()}</option>
              ))}
            </select>
            <p className="text-xs text-zinc-500 mt-2">{modelos[modelo].desc}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Método</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="rk4">RK4</option>
              <option value="heun">Heun</option>
              <option value="euler">Euler</option>
              <option value="all">Comparar todos</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Paso h = {h}</label>
              <input type="range" min="0.05" max="2" step="0.05" value={h}
                onChange={(e) => setH(+e.target.value)}
                className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Pasos n = {n}</label>
              <input type="range" min="5" max="300" step="1" value={n}
                onChange={(e) => setN(+e.target.value)}
                className="w-full" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Umbral crítico = {threshold}</label>
            <input type="range" min="1" max="80" step="1" value={threshold}
              onChange={(e) => setThreshold(+e.target.value)}
              className="w-full" />
          </div>

          <button onClick={solveAll}
            className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-white font-medium hover:bg-rose-700 transition-colors">
            Simular
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 text-zinc-700 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {Object.keys(results).length > 0 && !error && (
            <div className="space-y-4">
              <div className="grid gap-3">
                {Object.entries(results).map(([k, r]: [string, any]) => r && (
                  <div key={k} className="rounded-lg border border-zinc-200 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{r.method}</span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        r.finalValue <= threshold
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}>
                        {r.finalValue <= threshold ? "CRÍTICO" : "Reserva > umbral"}
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-zinc-500">
                      <span>Valor final: <strong className="text-zinc-800">{r.finalValue.toFixed(2)}</strong></span>
                      <span>
                        Tiempo crítico:{" "}
                        <strong className="text-zinc-800">
                          {r.criticalTime !== null
                            ? `${r.criticalTime.toFixed(1)} ${modelos[modelo].unit}`
                            : "No alcanza umbral"}
                        </strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong>{" "}
                {(() => {
                  const r = results.rk4
                  if (!r) return ""
                  if (r.criticalTime !== null) {
                    return `La reserva alcanza el nivel crítico (${threshold}) en ${r.criticalTime.toFixed(1)} ${modelos[modelo].unit}. `
                  }
                  return `La reserva se mantiene por encima del umbral crítico (${threshold}) durante todo el período simulado. `
                })()}
                {method === "all" && "Compare las curvas de Euler, Heun y RK4 para observar diferencias de precisión y estabilidad."}
                {method !== "all" && `Método usado: ${method.toUpperCase()}.`}
              </div>
            </div>
          )}

          {Object.keys(results).length === 0 && !error && (
            <p className="text-sm text-zinc-400">Configure el modelo y presione &ldquo;Simular&rdquo;.</p>
          )}
        </div>
      </div>

      {Object.keys(results).length > 0 && !error && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Evolución de la Reserva</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={method === "all" ? combinedChartData : singleChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="t" label={{ value: `Tiempo (${modelos[modelo].unit})`, position: "bottom" }} />
                <YAxis label={{ value: modelos[modelo].label, angle: -90, position: "left" }}
                  domain={[0, 'auto']} />
                <Tooltip />
                <Legend />
                {method === "all" ? (
                  <>
                    <Line type="monotone" dataKey="Euler" stroke="#dc2626" dot={false} strokeWidth={1.5} />
                    <Line type="monotone" dataKey="Heun" stroke="#2563eb" dot={false} strokeWidth={1.5} />
                    <Line type="monotone" dataKey="RK4" stroke="#16a34a" dot={false} strokeWidth={2.5} />
                  </>
                ) : (
                  <Line type="monotone" dataKey="value" stroke="#e11d48" dot={false} strokeWidth={2.5} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {method === "all" && (
            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <h2 className="text-lg font-semibold mb-4">Comparación de Métodos</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="text-left py-2">Método</th>
                      <th className="text-right py-2">Valor final</th>
                      <th className="text-right py-2">Tiempo crítico</th>
                      <th className="text-right py-2">Diferencia vs RK4</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["euler", "heun", "rk4"].map((k) => {
                      const r = results[k]
                      if (!r) return null
                      const ref = results.rk4
                      const diff = ref ? Math.abs(r.finalValue - ref.finalValue) : 0
                      const diffPct = ref && ref.finalValue !== 0
                        ? (diff / Math.abs(ref.finalValue) * 100).toFixed(2)
                        : "N/A"
                      return (
                        <tr key={k} className="border-b border-zinc-100">
                          <td className="py-2 font-medium">{r.method}</td>
                          <td className="text-right py-2 tabular-nums">{r.finalValue.toFixed(4)}</td>
                          <td className="text-right py-2 tabular-nums">
                            {r.criticalTime !== null ? r.criticalTime.toFixed(2) : "N/A"}
                          </td>
                          <td className="text-right py-2 tabular-nums">
                            {diffPct !== "N/A" ? `${diffPct}%` : "N/A"}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 text-sm text-zinc-600 space-y-2">
                <p><strong>Euler:</strong> Método de primer orden. Simple pero puede ser inestable con pasos grandes. Subestima o sobrestima según la curvatura.</p>
                <p><strong>Heun:</strong> Método de segundo orden (predictor-corrector). Más preciso que Euler con el mismo paso.</p>
                <p><strong>RK4:</strong> Método de cuarto orden. El más preciso y estable. Requiere 4 evaluaciones por paso.</p>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Análisis del Escenario</h2>
            <div className="space-y-3 text-sm text-zinc-700 leading-relaxed">
              <p>
                <strong>¿En cuántos días la reserva llega a un nivel crítico?</strong>{" "}
                Revise la columna &ldquo;Tiempo crítico&rdquo; en los resultados. El umbral se ajusta
                con el control deslizante.
              </p>
              <p>
                <strong>¿Qué pasa si aumenta el consumo diario?</strong>{" "}
                Seleccione un modelo con mayor coeficiente de consumo o modifique la ecuación.
                La reserva se agotará más rápido.
              </p>
              <p>
                <strong>¿Qué pasa si se reduce el abastecimiento?</strong>{" "}
                El modelo &ldquo;Vaciado con bloqueo&rdquo; simula una reducción del 80% en el
                reabastecimiento después de 10 días, mostrando una caída pronunciada.
              </p>
              <p>
                <strong>¿Qué método da una aproximación más estable?</strong>{" "}
                RK4 es el más estable, seguido de Heun. Euler puede oscilar o divergir con
                pasos grandes.
              </p>
              <p>
                <strong>¿Cuál es la diferencia entre Euler, Heun y RK4?</strong>{" "}
                Use el modo &ldquo;Comparar todos&rdquo; para visualizar las tres curvas
                simultáneamente. La tabla muestra la diferencia porcentual respecto a RK4,
                que es la referencia más precisa.
              </p>
            </div>
          </div>
        </div>
      )}

      <AlgorithmInfo
        title="Ecuaciones Diferenciales Ordinarias — Vaciado de Reservas"
        methods={["Euler", "Heun", "RK4"]}
        description="Euler aproxima la derivada como diferencia finita hacia adelante: y_{n+1} = y_n + h·f(t_n, y_n). Heun (predictor-corrector) usa un paso Euler predictor y luego corrige con el promedio de pendientes. RK4 evalúa la función en 4 puntos por paso para lograr error O(h⁴)."
        steps={[
          "Definir la ecuación diferencial R'(t) = f(t, R) y la condición inicial R(0) = R₀.",
          "Elegir el tamaño de paso h y el número de pasos n.",
          "Para cada paso, calcular la(s) pendiente(s) según el método.",
          "Avanzar la solución: R_{i+1} = R_i + h·(pendiente promedio).",
          "Repetir hasta completar n pasos y registrar todos los puntos.",
        ]}
      />
    </div>
  )
}
