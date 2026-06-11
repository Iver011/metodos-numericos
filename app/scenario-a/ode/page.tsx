"use client"

import { useState } from "react"
import { euler, rungeKutta4 } from "@/lib/methods/ode"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const scenarios: Record<string, {
  f: string; desc: string; t0: number; y0: number[]; h: number; n: number;
  labels: string[]; yLabel: string; interpret: (y: number[][]) => string
}> = {
  "vaciado-reservas": {
    f: "-0.08*y[0]",
    desc: "Vaciado de reservas estratégicas: dy/dt = -0.08y. Las reservas se agotan a una tasa del 8% por unidad de tiempo.",
    t0: 0, y0: [100], h: 0.5, n: 40,
    labels: ["Reservas"],
    yLabel: "Reservas (%)",
    interpret: (y) => `Las reservas se reducen de ${y[0][0].toFixed(1)}% a ${y[y.length - 1][0].toFixed(1)}% en ${(y.length - 1) * 0.5} unidades de tiempo. La vida media es de aproximadamente 8.66 unidades de tiempo.`,
  },
  "difusion-descontento": {
    f: "0.05*y[0]*(1 - y[0]/100) + 0.02*Math.sin(t)",
    desc: "Difusión de descontento social: dy/dt = 0.05y(1 - y/100) + 0.02sin(t). Modelo logístico con perturbación periódica.",
    t0: 0, y0: [5], h: 0.2, n: 150,
    labels: ["Descontento"],
    yLabel: "Descontento (%)",
    interpret: (y) => `El descontento pasa de ${y[0][0].toFixed(1)}% a ${y[y.length - 1][0].toFixed(1)}% en ${(y.length - 1) * 0.2} unidades de tiempo. La dinámica muestra el efecto de la saturación social.`,
  },
  "precio-demanda": {
    f: "0.15*y[0]*(1 - y[0]/200) - 2",
    desc: "Evolución del precio ante demanda: dy/dt = 0.15y(1 - y/200) - 2. Precio con crecimiento logístico y decrecimiento lineal.",
    t0: 0, y0: [30], h: 0.2, n: 100,
    labels: ["Precio"],
    yLabel: "Precio ($)",
    interpret: (y) => `El precio evoluciona de $${y[0][0].toFixed(1)} a $${y[y.length - 1][0].toFixed(1)} en ${(y.length - 1) * 0.2} unidades de tiempo.`,
  },
}

function parseODE(fnStr: string): (t: number, y: number[]) => number[] {
  const f = new Function("t", "y", `return [${fnStr}]`) as (t: number, y: number[]) => number[]
  return f
}

export default function ODEPage() {
  const [scenario, setScenario] = useState("vaciado-reservas")
  const [method, setMethod] = useState("rk4")
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const solve = () => {
    setError("")
    setResult(null)

    const s = scenarios[scenario]
    let f: (t: number, y: number[]) => number[]
    try {
      f = parseODE(s.f)
    } catch {
      setError("Error al parsear la ecuación.")
      return
    }

    try {
      let res
      if (method === "euler") {
        res = euler(f, s.t0, s.y0, s.h, s.n)
      } else {
        res = rungeKutta4(f, s.t0, s.y0, s.h, s.n)
      }
      setResult({ ...res, labels: s.labels, yLabel: s.yLabel, interpret: s.interpret, desc: s.desc })
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  const chartData = result
    ? result.t.map((ti: number, i: number) => ({
        t: +ti.toFixed(2),
        ...Object.fromEntries(result.y[i].map((v: number, j: number) => [result.labels[j], +v.toFixed(3)])),
      }))
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Ecuaciones Diferenciales Ordinarias</h1>
        <p className="text-zinc-500 mt-2">
          Simule vaciado de reservas, difusión de descontento y evolución de precios.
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
              <option value="euler">Euler</option>
              <option value="rk4">Runge-Kutta 4</option>
            </select>
          </div>

          <button onClick={solve}
            className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-white font-medium hover:bg-rose-700 transition-colors">
            Resolver EDO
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
                  <span className="text-zinc-500">Método</span>
                  <p className="font-semibold">{result.method}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Pasos</span>
                  <p className="font-semibold">{result.t.length - 1}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">t₀</span>
                  <p className="font-semibold">{result.t[0].toFixed(1)}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">t final</span>
                  <p className="font-semibold">{result.t[result.t.length - 1].toFixed(1)}</p>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong> {result.interpret(result.y)}
              </div>
            </div>
          )}
          {!result && !error && (
            <p className="text-sm text-zinc-400">Seleccione un escenario y presione &ldquo;Resolver EDO&rdquo;.</p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Solución</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" label={{ value: "Tiempo", position: "bottom" }} />
              <YAxis label={{ value: result.yLabel, angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              {result.labels.map((label: string, i: number) => (
                <Line
                  key={label}
                  type="monotone"
                  dataKey={label}
                  stroke={["#e11d48", "#7c3aed", "#2563eb"][i % 3]}
                  dot={false}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
