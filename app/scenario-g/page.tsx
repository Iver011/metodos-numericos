"use client"

import { useState } from "react"
import { heun, rungeKutta4 } from "@/lib/methods/ode"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts"

const defaultParams = { a: 0.02, b: 0.05, c: 0.03, k: 0.1, r: 0.08 }
const defaultInitial = { N: 95, M: 5, D: 2 }

const presets: Record<string, { label: string; params: typeof defaultParams; initial: typeof defaultInitial }> = {
  base: {
    label: "Escenario Base",
    params: { a: 0.02, b: 0.05, c: 0.03, k: 0.1, r: 0.08 },
    initial: { N: 95, M: 5, D: 2 },
  },
  "sin-dialogo": {
    label: "Sin Mediadores (c=0)",
    params: { a: 0.02, b: 0.05, c: 0, k: 0, r: 0.08 },
    initial: { N: 95, M: 5, D: 2 },
  },
  "alta-influencia": {
    label: "Alta Influencia (a=0.08)",
    params: { a: 0.08, b: 0.05, c: 0.03, k: 0.1, r: 0.08 },
    initial: { N: 95, M: 5, D: 2 },
  },
  "dialogo-efectivo": {
    label: "Diálogo Efectivo (c=0.1)",
    params: { a: 0.02, b: 0.05, c: 0.1, k: 0.15, r: 0.04 },
    initial: { N: 95, M: 5, D: 2 },
  },
  masificacion: {
    label: "Masificación (a=0.05, c=0.01)",
    params: { a: 0.05, b: 0.02, c: 0.01, k: 0.05, r: 0.1 },
    initial: { N: 90, M: 10, D: 1 },
  },
}

function parseODESystem(
  a: number, b: number, c: number, k: number, r: number
): (t: number, y: number[]) => number[] {
  return (_t: number, y: number[]) => {
    const N = y[0]; const M = y[1]; const D = y[2]
    const dN = -a * N * M + b * D
    const dM = a * N * M - c * M * D
    const dD = k * M - r * D
    return [dN, dM, dD]
  }
}

export default function ScenarioGPage() {
  const [preset, setPreset] = useState("base")
  const [method, setMethod] = useState("rk4")
  const [h, setH] = useState(0.2)
  const [n, setN] = useState(150)
  const [params, setParams] = useState(defaultParams)
  const [initial, setInitial] = useState(defaultInitial)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState("")

  const selectPreset = (key: string) => {
    setPreset(key)
    if (key !== "custom") {
      const p = presets[key]
      setParams({ ...p.params })
      setInitial({ ...p.initial })
    }
  }

  const solve = () => {
    setError("")
    setResults(null)

    const f = parseODESystem(params.a, params.b, params.c, params.k, params.r)
    const y0 = [initial.N, initial.M, initial.D]

    try {
      let res
      if (method === "heun") {
        res = heun(f, 0, y0, h, n)
      } else {
        res = rungeKutta4(f, 0, y0, h, n)
      }

      const finalN = res.y[res.y.length - 1][0]
      const finalM = res.y[res.y.length - 1][1]
      const finalD = res.y[res.y.length - 1][2]

      const peakM = Math.max(...res.y.map((yi: number[]) => yi[1]))
      const peakT = res.t[res.y.findIndex((yi: number[]) => yi[1] === peakM)]

      const stable = Math.abs(res.y[res.y.length - 1][1] - res.y[Math.max(0, res.y.length - 11)][1]) < 0.5

      setResults({
        t: res.t,
        y: res.y,
        method: res.method,
        finalN, finalM, finalD, peakM, peakT, stable,
      })
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  const chartData = results
    ? results.t.map((ti: number, i: number) => ({
        t: +ti.toFixed(2),
        N: +results.y[i][0].toFixed(3),
        M: +results.y[i][1].toFixed(3),
        D: +results.y[i][2].toFixed(3),
      }))
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario G: Difusión de Opinión y Descontento Social</h1>
        <p className="text-zinc-500 mt-2">
          Modelo de dinámica social: Neutrales (N), Manifestantes (M), Mediadores (D).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 text-zinc-700 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración del Modelo</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Escenario predefinido</label>
            <div className="space-y-1">
              {Object.entries(presets).map(([k, v]) => (
                <button key={k}
                  onClick={() => selectPreset(k)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm border transition-colors ${
                    preset === k
                      ? "bg-rose-50 border-rose-400 text-rose-800"
                      : "border-zinc-200 hover:bg-zinc-50"
                  }`}>
                  <span className="font-medium">{v.label}</span>
                  <p className="text-xs text-zinc-500">
                    a={v.params.a}, b={v.params.b}, c={v.params.c}, k={v.params.k}, r={v.params.r}
                  </p>
                </button>
              ))}
              <button key="custom"
                onClick={() => { setPreset("custom"); setMethod("rk4") }}
                className={`w-full text-left px-3 py-2 rounded-md text-sm border transition-colors ${
                  preset === "custom"
                    ? "bg-rose-50 border-rose-400 text-rose-800"
                    : "border-zinc-200 hover:bg-zinc-50"
                }`}>
                <span className="font-medium">Personalizado</span>
              </button>
            </div>
          </div>

          {preset === "custom" && (
            <>
              <div className="grid grid-cols-5 gap-2">
                {(["a", "b", "c", "k", "r"] as const).map((key) => (
                  <div key={key}>
                    <label className="text-xs text-zinc-500 font-medium">{key}</label>
                    <input type="number" step="0.01" min="0" max="1" value={params[key]}
                      onChange={(e) => setParams({ ...params, [key]: +e.target.value })}
                      className="w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["N", "M", "D"] as const).map((key) => (
                  <div key={key}>
                    <label className="text-xs text-zinc-500 font-medium">{key}(0)</label>
                    <input type="number" step="0.1" min="0" value={initial[key]}
                      onChange={(e) => setInitial({ ...initial, [key]: +e.target.value })}
                      className="w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="border-t border-zinc-200 pt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Método</label>
              <select value={method} onChange={(e) => setMethod(e.target.value)}
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
                <option value="rk4">RK4</option>
                <option value="heun">Heun</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Paso h = {h}</label>
                <input type="range" min="0.05" max="1" step="0.05" value={h}
                  onChange={(e) => setH(+e.target.value)} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Pasos n = {n}</label>
                <input type="range" min="20" max="500" step="5" value={n}
                  onChange={(e) => setN(+e.target.value)} className="w-full" />
              </div>
            </div>
            <button onClick={solve}
              className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-white font-medium hover:bg-rose-700 transition-colors">
              Simular Dinámica Social
            </button>
          </div>
        </div>

        <div className="space-y-6 rounded-xl border text-zinc-700 border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {results && !error && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3 text-center">
                  <span className="text-xs text-zinc-500">N final</span>
                  <p className="font-semibold text-lg">{results.finalN.toFixed(1)}</p>
                  <span className="text-xs text-zinc-400">Neutrales</span>
                </div>
                <div className="rounded-lg bg-rose-50 p-3 text-center">
                  <span className="text-xs text-rose-600">M final</span>
                  <p className="font-semibold text-lg text-rose-700">{results.finalM.toFixed(1)}</p>
                  <span className="text-xs text-rose-500">Manifestantes</span>
                </div>
                <div className="rounded-lg bg-blue-50 p-3 text-center">
                  <span className="text-xs text-blue-600">D final</span>
                  <p className="font-semibold text-lg text-blue-700">{results.finalD.toFixed(1)}</p>
                  <span className="text-xs text-blue-500">Mediadores</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Pico de manifestantes</span>
                  <p className="font-semibold">{results.peakM.toFixed(1)} en t = {results.peakT.toFixed(1)}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Estabilidad</span>
                  <p className={`font-semibold ${results.stable ? "text-green-600" : "text-amber-600"}`}>
                    {results.stable ? "El sistema tiende a estabilizarse" : "El sistema aún evoluciona"}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong>{" "}
                {results.finalM > initial.M * 1.5
                  ? "El número de manifestantes aumentó significativamente. El conflicto se intensifica."
                  : results.finalM < initial.M * 0.5
                  ? "El número de manifestantes se redujo. El diálogo y la mediación están siendo efectivos."
                  : "El sistema muestra una dinámica contenida."}{" "}
                {results.stable
                  ? "Las poblaciones tienden a un equilibrio."
                  : "Las poblaciones siguen cambiando al final del período simulado."}
                {params.c === 0 && " Sin mediadores (c=0), el conflicto no tiene vía de resolución."}
              </div>
            </div>
          )}

          {!results && !error && (
            <p className="text-sm text-zinc-400">Seleccione un escenario y presione &ldquo;Simular Dinámica Social&rdquo;.</p>
          )}
        </div>
      </div>

      {results && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Evolución Temporal de las Poblaciones</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="t" label={{ value: "Tiempo", position: "bottom" }} />
              <YAxis label={{ value: "Población (%)", angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="N" stroke="#2563eb" dot={false} strokeWidth={2} name="Neutrales (N)" />
              <Line type="monotone" dataKey="M" stroke="#dc2626" dot={false} strokeWidth={2} name="Manifestantes (M)" />
              <Line type="monotone" dataKey="D" stroke="#16a34a" dot={false} strokeWidth={2} name="Mediadores (D)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <AlgorithmInfo
        title="Sistema de EDO — Dinámica Social N-M-D"
        methods={["Heun", "RK4"]}
        description="El modelo de 3 ecuaciones acopladas se resuelve simultáneamente. Heun (predictor-corrector) primero predice con Euler y luego corrige con el promedio de pendientes. RK4 evalúa las 3 ecuaciones en 4 puntos por paso, logrando alta precisión."
        steps={[
          "Definir el sistema N' = -a·N·M + b·D, M' = a·N·M - c·M·D, D' = k·M - r·D.",
          "Establecer las condiciones iniciales N(0), M(0), D(0) y los parámetros a, b, c, k, r.",
          "Elegir método (Heun o RK4), paso h y número de pasos n.",
          "En cada paso, evaluar las 3 derivadas según el método y actualizar N, M, D.",
          "Graficar la evolución temporal de las 3 poblaciones para analizar la dinámica.",
        ]}
      />
    </div>
  )
}
