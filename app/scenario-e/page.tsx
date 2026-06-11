"use client"

import { useState } from "react"
import { bisection, newtonRaphson, secant } from "@/lib/methods/roots"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const escenarios = [
  {
    id: "costo-ingreso",
    label: "Costo acumulado supera ingreso familiar",
    desc: "f(x) = x³ - 6x² + 9x + 10 - 30. Encuentre el día donde el costo acumulado supera el ingreso mensual de 30 Bs.",
    f: "x*x*x - 6*x*x + 9*x + 10 - 30",
    df: "3*x*x - 12*x + 9",
    a: 0, b: 8, x0: 4,
    interpret: (r: number) => `El día ${r.toFixed(2)}, el costo acumulado supera el ingreso familiar de 30 Bs. A partir de ese punto, la familia gasta más de lo que gana.`,
  },
  {
    id: "tasa-reposicion",
    label: "Tasa de reposición crítica de carburante",
    desc: "f(x) = e^(0.1x) - 2x. Encuentre la tasa donde el consumo iguala la reposición.",
    f: "Math.exp(0.1*x) - 2*x",
    df: "0.1*Math.exp(0.1*x) - 2",
    a: 0.1, b: 10, x0: 3,
    interpret: (r: number) => `La tasa crítica de reposición es r = ${r.toFixed(4)}. Para tasas menores, el consumo supera la reposición y las reservas se agotan.`,
  },
  {
    id: "umbral-opinion",
    label: "Umbral de masificación social",
    desc: "f(x) = x³ - 3x² - 6x + 8. Punto donde la opinión pública cambia de estable a masificada.",
    f: "x*x*x - 3*x*x - 6*x + 8",
    df: "3*x*x - 6*x - 6",
    a: -3, b: 5, x0: 2,
    interpret: (r: number) => `El umbral de masificación es x = ${r.toFixed(4)}. Superado este punto, el descontento crece aceleradamente.`,
  },
]

function parseFunction(fnStr: string): (x: number) => number {
  return new Function("x", `return ${fnStr}`) as (x: number) => number
}

function estimateConvergenceOrder(history: number[], root: number): number {
  if (history.length < 4) return 0
  const eps = history.map(v => Math.abs(v - root))
  let sum = 0; let count = 0
  for (let i = 2; i < eps.length; i++) {
    if (eps[i - 1] > 1e-15 && eps[i - 2] > 1e-15) {
      sum += Math.log(eps[i] / eps[i - 1]) / Math.log(eps[i - 1] / eps[i - 2])
      count++
    }
  }
  return count > 0 ? sum / count : 0
}

export default function ScenePage() {
  const [escenario, setEscenario] = useState(0)
  const [method, setMethod] = useState("newton")
  const [results, setResults] = useState<Record<string, any>>({})
  const [error, setError] = useState("")

  const s = escenarios[escenario]

  const solveAll = () => {
    setError("")
    setResults({})

    let f: (x: number) => number
    let df: (x: number) => number
    try {
      f = parseFunction(s.f)
      df = parseFunction(s.df)
    } catch {
      setError("Error al parsear la función.")
      return
    }

    const methods = ["bisection", "newton", "secant"]
    const newResults: Record<string, any> = {}

    for (const mtd of methods) {
      try {
        let res
        switch (mtd) {
          case "bisection": res = bisection(f, s.a, s.b); break
          case "newton": res = newtonRaphson(f, df, s.x0); break
          case "secant": res = secant(f, s.a, s.b); break
          default: res = bisection(f, s.a, s.b)
        }
        if (!res) continue
        const order = res.history && isFinite(res.root)
          ? estimateConvergenceOrder(res.history, res.root)
          : 0
        newResults[mtd] = { ...res, order }
      } catch {
        newResults[mtd] = null
      }
    }

    setResults(newResults)
  }

  const curveData = (() => {
    const f = parseFunction(s.f)
    const pts: { x: number; y: number }[] = []
    for (let x = s.a - 1; x <= s.b + 1; x += 0.05) {
      try { pts.push({ x: +x.toFixed(3), y: f(x) }) } catch { }
    }
    return pts
  })()

  const iterationTable = results.newton
    ? results.newton.history.map((v: number, i: number) => ({
        iter: i, value: v, error: i > 0 ? Math.abs(v - results.newton.history[i - 1]) : 0,
      }))
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario E: Umbrales Críticos de Abastecimiento</h1>
        <p className="text-zinc-500 mt-2">
          Encuentre puntos críticos donde el costo supera el ingreso, la reposición iguala al consumo, o la opinión se masifica.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Función</label>
            {escenarios.map((e, i) => (
              <button key={e.id}
                onClick={() => setEscenario(i)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm mb-1 border transition-colors ${
                  escenario === i
                    ? "bg-emerald-50 border-emerald-400 text-emerald-800"
                    : "border-zinc-200 hover:bg-zinc-50"
                }`}>
                <span className="font-medium">{e.label}</span>
                <p className="text-xs text-zinc-500 mt-0.5">{e.desc.substring(0, 80)}...</p>
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Métodos (se ejecutan todos)</label>
            <div className="grid grid-cols-3 gap-2 text-xs text-zinc-600">
              <div className="rounded bg-zinc-50 p-2 text-center border border-zinc-200">
                <span className="font-semibold">Bisección</span>
                <p>[{s.a}, {s.b}]</p>
              </div>
              <div className="rounded bg-zinc-50 p-2 text-center border border-zinc-200">
                <span className="font-semibold">Newton</span>
                <p>x₀ = {s.x0}</p>
              </div>
              <div className="rounded bg-zinc-50 p-2 text-center border border-zinc-200">
                <span className="font-semibold">Secante</span>
                <p>[{s.a}, {s.b}]</p>
              </div>
            </div>
          </div>

          <button onClick={solveAll}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium hover:bg-emerald-700 transition-colors">
            Ejecutar Todos los Métodos
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Comparación de Métodos</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {Object.keys(results).length > 0 && !error && (
            <div className="space-y-4">
              <div className="grid gap-2">
                {["bisection", "newton", "secant"].map((k) => {
                  const r = results[k]
                  if (!r) return null
                  return (
                    <div key={k} className="rounded-lg border border-zinc-200 p-3 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold capitalize">{k === "newton" ? "Newton-Raphson" : k === "secant" ? "Secante" : "Bisección"}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          r.converged ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}>
                          {r.converged ? "Convergió" : "No convergió"}
                        </span>
                      </div>
                      <div className="mt-1 grid grid-cols-3 gap-2 text-xs text-zinc-500">
                        <span>Raíz: <strong className="text-zinc-800">{r.converged ? r.root.toFixed(6) : "N/A"}</strong></span>
                        <span>Iteraciones: <strong className="text-zinc-800">{r.iterations}</strong></span>
                        <span>Orden: <strong className="text-zinc-800">{r.order ? r.order.toFixed(2) : "N/A"}</strong></span>
                      </div>
                      <div className="mt-1 text-xs text-zinc-400">
                        Error: {r.error.toExponential(4)}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong> {s.interpret(results.newton?.root ?? results.bisection?.root)}
                <br />
                <strong>Robustez:</strong> La bisección siempre converge pero lentamente (orden ~1).
                Newton es rápido (orden ~2) pero sensible a la condición inicial.
                La secante ofrece un balance.
              </div>

              {iterationTable.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-1">Iteraciones (Newton-Raphson)</h3>
                  <div className="overflow-x-auto max-h-48 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-zinc-200">
                          <th className="text-left py-1">#</th>
                          <th className="text-right py-1">x</th>
                          <th className="text-right py-1">|Δx|</th>
                        </tr>
                      </thead>
                      <tbody>
                        {iterationTable.map((row: any) => (
                          <tr key={row.iter} className="border-b border-zinc-100">
                            <td className="py-0.5">{row.iter}</td>
                            <td className="text-right py-0.5 tabular-nums">{row.value.toFixed(6)}</td>
                            <td className="text-right py-0.5 tabular-nums">{row.error.toExponential(4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {!results && !error && (
            <p className="text-sm text-zinc-400">Seleccione un escenario y presione &ldquo;Ejecutar Todos los Métodos&rdquo;.</p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-lg font-semibold mb-4">Gráfica de la Función con Raíz</h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={curveData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="x" label={{ value: "x", position: "bottom" }} />
            <YAxis label={{ value: "f(x)", angle: -90, position: "left" }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="y" stroke="#059669" dot={false} name="f(x)" strokeWidth={2.5} />
            {results.newton?.converged && (
              <Line data={[{ x: results.newton.root, y: 0 }]} type="monotone"
                dataKey="y" stroke="#dc2626" strokeWidth={0}
                dot={{ stroke: "red", strokeWidth: 2, r: 6, fill: "red" }} name="Raíz" />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <AlgorithmInfo
        title="Raíces de Ecuaciones — Umbrales Críticos"
        methods={["Bisección", "Newton-Raphson", "Secante"]}
        description="Bisección divide repetidamente el intervalo [a, b] donde f(a)·f(b) < 0 hasta aislar la raíz. Newton-Raphson usa la derivada: x_{n+1} = x_n - f(x_n)/f'(x_n). La secante aproxima la derivada con diferencias finitas, eliminando la necesidad de f'(x)."
        steps={[
          "Definir la función no lineal f(x) cuyo cero se desea encontrar.",
          "Para bisección: elegir intervalo [a, b] con cambio de signo. Para Newton: elegir x₀ cercano a la raíz.",
          "Iterar hasta que |f(x)| < tolerancia o |Δx| < tolerancia.",
          "Comparar los resultados de los tres métodos en precisión y velocidad.",
          "Estimar el orden de convergencia empíricamente a partir de la secuencia de iteraciones.",
        ]}
      />
    </div>
  )
}
