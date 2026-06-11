"use client"

import { useState } from "react"
import { trapezoidal, simpson13, simpson38 } from "@/lib/methods/integration"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const scenarios: Record<string, { f: string; desc: string; a: number; b: number; label: string }> = {
  "costo-acumulado": {
    f: "100 * Math.exp(-0.05*x) + 20",
    desc: "Costo acumulado de abastecimiento: f(t) = 100e^(-0.05t) + 20 (miles de USD/día)",
    a: 0, b: 30, label: "Costo diario (miles USD)",
  },
  "perdida-poder-adquisitivo": {
    f: "50 * (1 - Math.exp(-0.1*x)) + 2*x",
    desc: "Pérdida del poder adquisitivo: f(t) = 50(1 - e^(-0.1t)) + 2t (índice acumulado)",
    a: 0, b: 24, label: "Pérdida (índice)",
  },
  "inventario": {
    f: "200 - 15*x + 0.5*x*x",
    desc: "Nivel de inventario: f(t) = 200 - 15t + 0.5t² (unidades)",
    a: 0, b: 20, label: "Inventario (unidades)",
  },
}

function parseFunction(fnStr: string): (x: number) => number {
  return new Function("x", `return ${fnStr}`) as (x: number) => number
}

export default function IntegrationPage() {
  const [scenario, setScenario] = useState("costo-acumulado")
  const [method, setMethod] = useState("trapezoidal")
  const [n, setN] = useState(100)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const solve = () => {
    setError("")
    setResult(null)

    const s = scenarios[scenario]
    let f: (x: number) => number
    try {
      f = parseFunction(s.f)
    } catch {
      setError("Error al parsear la función.")
      return
    }

    try {
      let res
      switch (method) {
        case "trapezoidal":
          res = trapezoidal(f, s.a, s.b, n)
          break
        case "simpson13":
          res = simpson13(f, s.a, s.b, n)
          break
        case "simpson38":
          res = simpson38(f, s.a, s.b, n)
          break
        default:
          res = trapezoidal(f, s.a, s.b, n)
      }
      setResult({ ...res, fStr: s.f, desc: s.desc, a: s.a, b: s.b, label: s.label })
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Integración Numérica</h1>
        <p className="text-zinc-500 mt-2">
          Calcule costos acumulados y pérdida del poder adquisitivo familiar.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Escenario</label>
            <select value={scenario} onChange={(e) => setScenario(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              {Object.entries(scenarios).map(([k, v]) => (
                <option key={k} value={k}>{v.desc.split(":")[0]}</option>
              ))}
            </select>
            <p className="text-xs text-zinc-500 mt-2">{scenarios[scenario].desc}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Método</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="trapezoidal">Trapecio</option>
              <option value="simpson13">Simpson 1/3</option>
              <option value="simpson38">Simpson 3/8</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Número de subintervalos (n) = {n}</label>
            <input type="range" min="4" max="500" step="2" value={n}
              onChange={(e) => setN(+e.target.value)}
              className="w-full" />
            <div className="flex justify-between text-xs text-zinc-400 mt-1">
              <span>4</span><span>500</span>
            </div>
          </div>

          <button onClick={solve}
            className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-white font-medium hover:bg-orange-700 transition-colors">
            Calcular Integral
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
                  <span className="text-zinc-500">Valor de la Integral</span>
                  <p className="font-semibold text-lg">{result.value.toFixed(4)}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Error estimado</span>
                  <p className="font-semibold">{result.error.toExponential(4)}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Intervalo</span>
                  <p className="font-semibold">[{result.a}, {result.b}]</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Subintervalos</span>
                  <p className="font-semibold">{n}</p>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong>{" "}
                {scenario === "costo-acumulado" &&
                  `El costo acumulado total en ${result.b} días es de ${result.value.toFixed(2)} miles de USD.`}
                {scenario === "perdida-poder-adquisitivo" &&
                  `La pérdida acumulada del poder adquisitivo en ${result.b} meses es de ${result.value.toFixed(2)} puntos de índice.`}
                {scenario === "inventario" &&
                  `El inventario total acumulado en ${result.b} días es de ${result.value.toFixed(2)} unidades-día.`}
              </div>
            </div>
          )}
          {!result && !error && (
            <p className="text-sm text-zinc-400">Configure y presione &ldquo;Calcular Integral&rdquo;.</p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Función y Área bajo la Curva</h2>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={result.steps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" label={{ value: "x", position: "bottom" }} />
              <YAxis label={{ value: result.label, angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="f" stroke="#ea580c" fill="#fed7aa" name="f(x)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
