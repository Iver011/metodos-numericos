"use client"

import { useState, useMemo } from "react"
import { lagrangeInterpolation, newtonInterpolation, cubicSplineInterpolation } from "@/lib/methods/interpolation"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ScatterChart, Scatter
} from "recharts"

const defaultProducts: Record<string, { x: number; y: number }[]> = {
  papa: [
    { x: 1, y: 8 }, { x: 5, y: 10 }, { x: 10, y: 13 },
    { x: 15, y: 16 }, { x: 20, y: 19 }, { x: 30, y: 22 },
  ],
  arroz: [
    { x: 1, y: 12 }, { x: 7, y: 14 }, { x: 14, y: 15 },
    { x: 21, y: 18 }, { x: 28, y: 20 }, { x: 30, y: 21 },
  ],
  aceite: [
    { x: 1, y: 25 }, { x: 8, y: 27 }, { x: 15, y: 30 },
    { x: 22, y: 33 }, { x: 30, y: 36 },
  ],
  personalizado: [
    { x: 1, y: 8 }, { x: 5, y: 10 }, { x: 10, y: 13 },
    { x: 15, y: 16 }, { x: 20, y: 19 }, { x: 30, y: 22 },
  ],
}

const productLabels: Record<string, string> = {
  papa: "Papa (Bs/kg)",
  arroz: "Arroz (Bs/kg)",
  aceite: "Aceite (Bs/litro)",
  personalizado: "Producto (Bs)",
}

const totalDays = 30

export default function ScenarioCPage() {
  const [product, setProduct] = useState("papa")
  const [method, setMethod] = useState("cubic-spline")
  const [points, setPoints] = useState(defaultProducts.papa)
  const [estimateDay, setEstimateDay] = useState(12)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  useMemo(() => {
    setPoints(defaultProducts[product])
  }, [product])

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
      switch (method) {
        case "lagrange":
          res = lagrangeInterpolation(points)
          break
        case "newton":
          res = newtonInterpolation(points)
          break
        case "cubic-spline":
          res = cubicSplineInterpolation(points)
          break
        default:
          res = cubicSplineInterpolation(points)
      }
      setResult(res)
    } catch (e) {
      setError("Error: " + (e as Error).message)
    }
  }

  const curveData = result
    ? (() => {
        const sorted = [...points].sort((a, b) => a.x - b.x)
        const minX = Math.max(0, sorted[0].x - 1)
        const maxX = sorted[sorted.length - 1].x + 1
        const step = (maxX - minX) / 200
        const pts: { x: number; y: number; label: string }[] = []
        for (let x = minX; x <= maxX; x += Math.max(step, 0.05)) {
          try {
            pts.push({ x: +x.toFixed(4), y: result.evaluateAt(x), label: "" })
          } catch { }
        }
        return pts
      })()
    : []

  const estimateValue = result
    ? (() => {
        try { return result.evaluateAt(estimateDay) }
        catch { return null }
      })()
    : null

  const increment = result
    ? (() => {
        const sorted = [...points].sort((a, b) => a.x - b.x)
        const first = sorted[0]
        const last = sorted[sorted.length - 1]
        const pct = first.y !== 0 ? ((last.y - first.y) / first.y * 100) : 0
        return { first: first.y, last: last.y, total: last.y - first.y, pct }
      })()
    : null

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario C: Curva Continua de Precios</h1>
        <p className="text-zinc-500 mt-2">
          Interpolación de precios de productos básicos a partir de datos dispersos por día.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 text-zinc-700">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Producto</label>
            <select value={product} onChange={(e) => setProduct(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="papa">Papa</option>
              <option value="arroz">Arroz</option>
              <option value="aceite">Aceite</option>
              <option value="personalizado">Personalizado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Puntos de Datos (día, precio)</label>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {points.map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 w-6">{i + 1}.</span>
                  <input type="number" step="0.1" value={p.x}
                    onChange={(e) => updatePoint(i, "x", +e.target.value)}
                    className="w-16 rounded border border-zinc-300 px-2 py-1 text-sm" placeholder="día" />
                  <input type="number" step="0.1" value={p.y}
                    onChange={(e) => updatePoint(i, "y", +e.target.value)}
                    className="w-20 rounded border border-zinc-300 px-2 py-1 text-sm" placeholder="precio" />
                  {points.length > 2 && (
                    <button onClick={() => removePoint(i)} className="text-red-500 hover:text-red-700 text-sm">✕</button>
                  )}
                </div>
              ))}
            </div>
            <button onClick={addPoint}
              className="mt-2 w-full rounded-lg border-2 border-dashed border-zinc-300 px-4 py-2 text-sm text-zinc-500 hover:border-zinc-400 transition-colors">
              + Añadir Punto
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Método de Interpolación</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm">
              <option value="cubic-spline">Splines Cúbicos</option>
              <option value="lagrange">Lagrange</option>
              <option value="newton">Newton</option>
            </select>
          </div>

          <button onClick={interpolate}
            className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-white font-medium hover:bg-violet-700 transition-colors">
            Interpolar
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200
        text-zinc-800 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {result && !error && (
            <div className="space-y-4">
              <div className="rounded-lg bg-zinc-50 p-3">
                <span className="text-xs text-zinc-500">Polinomio / Spline</span>
                <pre className="text-xs mt-1 font-mono whitespace-pre-wrap break-all max-h-32 overflow-y-auto">
                  {result.polynomial}
                </pre>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Estimar precio en el día:</label>
                <div className="flex items-center gap-3">
                  <input type="range" min="1" max={totalDays} step="1" value={estimateDay}
                    onChange={(e) => setEstimateDay(+e.target.value)}
                    className="flex-1" />
                  <span className="text-sm font-semibold w-8">{estimateDay}</span>
                </div>
                <div className="mt-1 rounded-lg bg-violet-50 border border-violet-200 p-3 text-center">
                  <span className="text-xs text-violet-600">Precio estimado día {estimateDay}</span>
                  <p className="text-xl font-bold text-violet-800">
                    {estimateValue !== null ? `${estimateValue.toFixed(2)} Bs` : "N/A"}
                  </p>
                </div>
              </div>

              {increment && (
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-zinc-50 p-2 text-center">
                    <span className="text-xs text-zinc-500">Inicial</span>
                    <p className="font-semibold">{increment.first} Bs</p>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2 text-center">
                    <span className="text-xs text-zinc-500">Final</span>
                    <p className="font-semibold">{increment.last} Bs</p>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-2 text-center">
                    <span className="text-xs text-zinc-500">Incremento</span>
                    <p className={`font-semibold ${increment.total >= 0 ? "text-red-600" : "text-green-600"}`}>
                      +{increment.total.toFixed(1)} ({increment.pct.toFixed(1)}%)
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong>{" "}
                {(() => {
                  if (!increment) return ""
                  return `El precio pasó de ${increment.first} Bs a ${increment.last} Bs, un incremento del ${increment.pct.toFixed(1)}%. `
                })()}
                {method === "cubic-spline"
                  ? "Los splines cúbicos evitan oscilaciones (fenómeno de Runge) y dan una curva más suave entre puntos."
                  : "Los polinomios de Lagrange/Newton son exactos en los puntos dados pero pueden oscilar entre ellos."}
              </div>
            </div>
          )}

          {!result && !error && (
            <p className="text-sm text-zinc-400">Seleccione un producto y presione &ldquo;Interpolar&rdquo;.</p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Curva de Precios</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={curveData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="x" label={{ value: "Día", position: "bottom" }}
                  domain={[0, totalDays]} />
                <YAxis label={{ value: productLabels[product] || "Precio (Bs)", angle: -90, position: "left" }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="y" stroke="#7c3aed" dot={false}
                  name="Curva interpolada" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              {points.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1 text-xs text-zinc-500">
                  <span className="w-2 h-2 rounded-full bg-violet-600 inline-block" />
                  Día {p.x}: ${p.y}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Análisis del Escenario</h2>
            <div className="space-y-3 text-sm text-zinc-700 leading-relaxed">
              <p>
                <strong>¿Cuál sería el precio aproximado en un día sin dato?</strong>{" "}
                Use el control deslizante &ldquo;Estimar precio en el día&rdquo; para interpolar
                el valor en cualquier día entre 1 y {totalDays}.
              </p>
              <p>
                <strong>¿Cómo se comporta la curva de precios durante el mes?</strong>{" "}
                La curva interpolada muestra la tendencia general. Los splines cúbicos dan
                una transición suave entre puntos, mientras que Lagrange/Newton pueden
                presentar oscilaciones.
              </p>
              <p>
                <strong>¿Qué producto tuvo mayor incremento?</strong>{" "}
                Compare los productos disponibles (Papa, Arroz, Aceite). La tabla de incremento
                muestra el cambio absoluto y porcentual.
              </p>
              <p>
                <strong>¿Qué tan confiable es la interpolación?</strong>{" "}
                La interpolación es exacta en los puntos conocidos, pero menos confiable cerca
                de los extremos o en regiones con pocos datos. Los splines cúbicos son más
                estables que los polinomios de alto grado.
              </p>
              <p>
                <strong>¿Qué pasa si los datos son muy dispersos?</strong>{" "}
                Agregue o elimine puntos para simular diferentes niveles de dispersión. Con
                pocos puntos, la curva puede no reflejar adecuadamente la tendencia real.
              </p>
            </div>
          </div>
        </div>
      )}

      <AlgorithmInfo
        title="Interpolación de Precios"
        methods={["Lagrange", "Newton", "Splines Cúbicos"]}
        description="Lagrange construye el polinomio que pasa por todos los puntos usando bases polinomiales. Newton usa diferencias divididas para construir el polinomio de forma incremental. Los splines cúbicos dividen el intervalo en segmentos y ajustan un polinomio cúbico en cada uno, garantizando continuidad hasta la segunda derivada."
        steps={[
          "Ingresar los puntos de datos (día, precio) conocidos.",
          "Seleccionar el método de interpolación.",
          "El método construye una función P(x) que pasa por todos los puntos.",
          "Evaluar P(x) en cualquier x dentro del intervalo para estimar el valor.",
          "Analizar la curva resultante y las diferencias con los puntos originales.",
        ]}
      />
    </div>
  )
}
