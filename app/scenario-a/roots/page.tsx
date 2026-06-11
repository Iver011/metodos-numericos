"use client"

import { useState } from "react"
import { bisection, newtonRaphson, secant } from "@/lib/methods/roots"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const scenarioDescriptions: Record<string, { f: string; df: string; desc: string; a: number; b: number; x0: number }> = {
  "precio-equilibrio": {
    f: "x^3 - 12*x^2 + 36*x - 20",
    df: "3*x^2 - 24*x + 36",
    desc: "Punto de equilibrio de precio donde oferta = demanda. f(p) = p³ - 12p² + 36p - 20",
    a: 0, b: 10, x0: 5,
  },
  "umbral-ganancia": {
    f: "Math.exp(x) - 4*x",
    df: "Math.exp(x) - 4",
    desc: "Umbral de ganancia mínima. f(x) = eˣ - 4x. Encuentra el punto donde el costo marginal iguala al ingreso.",
    a: 0, b: 3, x0: 1,
  },
  "punto-quiebre": {
    f: "x - 2*Math.log(x) - 5",
    df: "1 - 2/x",
    desc: "Punto de quiebre donde los costos fijos se recuperan. f(x) = x - 2ln(x) - 5",
    a: 0.1, b: 10, x0: 6,
  },
}

function parseFunction(fnStr: string): (x: number) => number {
  return new Function("x", `return ${fnStr}`) as (x: number) => number
}

export default function RootsPage() {
  const [scenario, setScenario] = useState("precio-equilibrio")
  const [method, setMethod] = useState("bisection")
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const [customF, setCustomF] = useState("")
  const [customDF, setCustomDF] = useState("")
  const [customA, setCustomA] = useState(0)
  const [customB, setCustomB] = useState(10)
  const [customX0, setCustomX0] = useState(1)

  const solve = () => {
    setError("")
    setResult(null)

    const isCustom = scenario === "custom"
    let fStr: string, dfStr: string, a: number, b: number, x0: number

    if (isCustom) {
      fStr = customF; dfStr = customDF; a = customA; b = customB; x0 = customX0
    } else {
      const s = scenarioDescriptions[scenario]
      fStr = s.f; dfStr = s.df; a = s.a; b = s.b; x0 = s.x0
    }

    let f: (x: number) => number
    let df: (x: number) => number
    try {
      f = parseFunction(fStr)
      df = parseFunction(dfStr)
    } catch {
      setError("Error al parsear la función. Verifique la sintaxis.")
      return
    }

    try {
      let res
      switch (method) {
        case "bisection":
          res = bisection(f, a, b)
          break
        case "newton":
          res = newtonRaphson(f, df, x0)
          break
        case "secant":
          res = secant(f, a, b)
          break
        default:
          res = bisection(f, a, b)
      }
      setResult({ ...res, fStr, scenario })
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  const curveData = result
    ? (() => {
        const f = parseFunction(result.fStr)
        const pts: { x: number; f: number }[] = []
        for (let x = -1; x <= 11; x += 0.1) {
          try {
            pts.push({ x: +x.toFixed(2), f: f(x) })
          } catch { }
        }
        return pts
      })()
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Raíces de Ecuaciones</h1>
        <p className="text-zinc-500 mt-2">
          Encuentre puntos críticos, umbrales de precio y valores de equilibrio.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Escenario</label>
            <select value={scenario} onChange={(e) => setScenario(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              {Object.entries(scenarioDescriptions).map(([k, v]) => (
                <option key={k} value={k}>{v.desc.split(".")[0]}</option>
              ))}
              <option value="custom">Personalizada</option>
            </select>
            {scenario !== "custom" && (
              <p className="text-xs text-zinc-500 mt-2">{scenarioDescriptions[scenario].desc}</p>
            )}
          </div>

          {scenario === "custom" && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">f(x)</label>
                <input value={customF} onChange={(e) => setCustomF(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm font-mono"
                  placeholder="Math.exp(x) - 4*x" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">f'(x)</label>
                <input value={customDF} onChange={(e) => setCustomDF(e.target.value)}
                  className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm font-mono"
                  placeholder="Math.exp(x) - 4" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-zinc-500">a</label>
                  <input type="number" value={customA} onChange={(e) => setCustomA(+e.target.value)}
                    className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">b</label>
                  <input type="number" value={customB} onChange={(e) => setCustomB(+e.target.value)}
                    className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-zinc-500">x₀</label>
                  <input type="number" value={customX0} onChange={(e) => setCustomX0(+e.target.value)}
                    className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm" />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Método</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="bisection">Bisección</option>
              <option value="newton">Newton-Raphson</option>
              <option value="secant">Secante</option>
            </select>
          </div>

          <button onClick={solve}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-white font-medium hover:bg-emerald-700 transition-colors">
            Encontrar Raíz
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}
          {result && !error && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Raíz</span>
                  <p className="font-semibold text-lg">{result.root.toFixed(6)}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">f(raíz)</span>
                  <p className="font-semibold">{result.converged ? parseFunction(result.fStr)(result.root).toExponential(4) : "N/A"}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Iteraciones</span>
                  <p className="font-semibold">{result.iterations}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Convergió</span>
                  <p className={`font-semibold ${result.converged ? "text-green-600" : "text-red-600"}`}>
                    {result.converged ? "Sí" : "No"}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong>{" "}
                {scenario === "precio-equilibrio" &&
                  `El precio de equilibrio es ${result.root.toFixed(2)} unidades monetarias. A este precio, la oferta iguala a la demanda.`}
                {scenario === "umbral-ganancia" &&
                  `El umbral de ganancia se encuentra en x = ${result.root.toFixed(4)}. Más allá de este punto, la ganancia es positiva.`}
                {scenario === "punto-quiebre" &&
                  `El punto de quiebre es x = ${result.root.toFixed(4)}. A partir de aquí se recuperan los costos fijos.`}
                {scenario === "custom" &&
                  `La raíz encontrada es x = ${result.root.toFixed(6)}.`}
              </div>
            </div>
          )}
          {!result && !error && (
            <p className="text-sm text-zinc-400">Seleccione un escenario y presione &ldquo;Encontrar Raíz&rdquo;.</p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Gráfica de la Función</h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" label={{ value: "x", position: "bottom" }} />
              <YAxis label={{ value: "f(x)", angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="f" stroke="#059669" dot={false} name="f(x)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
