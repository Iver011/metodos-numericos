"use client"

import { useState } from "react"
import { lagrangeInterpolation, newtonInterpolation } from "@/lib/methods/interpolation"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from "recharts"

const defaultPoints = [
  { x: 1, y: 100 },
  { x: 2, y: 95 },
  { x: 3, y: 88 },
  { x: 4, y: 85 },
  { x: 6, y: 82 },
  { x: 8, y: 80 },
]

export default function InterpolationPage() {
  const [points, setPoints] = useState(defaultPoints)
  const [method, setMethod] = useState("lagrange")
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const addPoint = () => {
    const lastX = points.length > 0 ? points[points.length - 1].x : 0
    setPoints([...points, { x: lastX + 1, y: 50 }])
  }

  const removePoint = (i: number) => {
    if (points.length <= 2) return
    setPoints(points.filter((_, idx) => idx !== i))
  }

  const updatePoint = (i: number, field: "x" | "y", value: number) => {
    const p = [...points]
    p[i] = { ...p[i], [field]: value }
    setPoints(p)
  }

  const interpolate = () => {
    setError("")
    setResult(null)

    if (points.length < 2) {
      setError("Se necesitan al menos 2 puntos.")
      return
    }

    const sorted = [...points].sort((a, b) => a.x - b.x)
    const hasDuplicates = sorted.some((p, i) => i > 0 && p.x === sorted[i - 1].x)
    if (hasDuplicates) {
      setError("Los puntos no pueden tener valores x duplicados.")
      return
    }

    try {
      let res
      if (method === "lagrange") {
        res = lagrangeInterpolation(points)
      } else {
        res = newtonInterpolation(points)
      }
      setResult(res)
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  const curveData = result
    ? (() => {
        const sorted = [...points].sort((a, b) => a.x - b.x)
        const minX = sorted[0].x
        const maxX = sorted[sorted.length - 1].x
        const step = (maxX - minX) / 100
        const pts: { x: number; y: number }[] = []
        for (let x = minX; x <= maxX; x += Math.max(step, 0.01)) {
          try {
            pts.push({ x: +x.toFixed(4), y: result.evaluateAt(x) })
          } catch { }
        }
        return pts
      })()
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Interpolación</h1>
        <p className="text-zinc-500 mt-2">
          Reconstruya curvas de precios a partir de datos dispersos.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Puntos de Datos</h2>
          <p className="text-xs text-zinc-500">Precio del combustible (índice) a lo largo del tiempo (meses)</p>

          <div className="space-y-2">
            {points.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 w-6">{i + 1}.</span>
                <input
                  type="number"
                  step="0.1"
                  value={p.x}
                  onChange={(e) => updatePoint(i, "x", +e.target.value)}
                  className="w-20 rounded border border-zinc-300 px-2 py-1 text-sm"
                  placeholder="x"
                />
                <input
                  type="number"
                  step="0.1"
                  value={p.y}
                  onChange={(e) => updatePoint(i, "y", +e.target.value)}
                  className="w-20 rounded border border-zinc-300 px-2 py-1 text-sm"
                  placeholder="y"
                />
                {points.length > 2 && (
                  <button onClick={() => removePoint(i)} className="text-red-500 hover:text-red-700 text-sm">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <button onClick={addPoint}
            className="w-full rounded-lg border-2 border-dashed border-zinc-300 px-4 py-2 text-sm text-zinc-500 hover:border-zinc-400 hover:text-zinc-700 transition-colors">
            + Añadir Punto
          </button>

          <div>
            <label className="block text-sm font-medium mb-2">Método</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="lagrange">Lagrange</option>
              <option value="newton">Newton (Diferencias Divididas)</option>
            </select>
          </div>

          <button onClick={interpolate}
            className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-white font-medium hover:bg-violet-700 transition-colors">
            Interpolar
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}
          {result && !error && (
            <div className="space-y-4">
              <div className="rounded-lg bg-zinc-50 p-3">
                <span className="text-xs text-zinc-500">Polinomio</span>
                <pre className="text-sm mt-1 font-mono whitespace-pre-wrap break-all max-h-32 overflow-y-auto">
                  {result.polynomial}
                </pre>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {points.map((p) => {
                  const v = result.evaluateAt(p.x)
                  return (
                    <div key={p.x} className="rounded-lg bg-zinc-50 p-2">
                      <span className="text-xs text-zinc-500">P({p.x})</span>
                      <p className="font-mono font-semibold">{v.toFixed(4)}</p>
                      <span className={`text-xs ${Math.abs(v - p.y) < 0.01 ? "text-green-600" : "text-amber-600"}`}>
                        error: {Math.abs(v - p.y).toExponential(2)}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong> El polinomio de interpolación reconstruye la
                curva de precios a partir de datos muestreados. Permite estimar el precio en
                cualquier momento dentro del intervalo.
              </div>
            </div>
          )}
          {!result && !error && (
            <p className="text-sm text-zinc-400">Ingrese puntos y presione &ldquo;Interpolar&rdquo;.</p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Curva Interpolada</h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={curveData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" label={{ value: "Tiempo (meses)", position: "bottom" }} />
              <YAxis label={{ value: "Precio (índice)", angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="y" stroke="#7c3aed" dot={false} name="P(x) interpolado" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 text-xs text-zinc-400 text-center">
            Los puntos originales se muestran en la tabla de resultados.
          </div>
        </div>
      )}
    </div>
  )
}
