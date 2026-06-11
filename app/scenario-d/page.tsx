"use client"

import { useState } from "react"
import { trapezoidal, simpson13, simpson38 } from "@/lib/methods/integration"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const products = [
  { id: "papa", label: "Papa (Bs/kg)", f: "8 + 0.45*x", a: 0, b: 30 },
  { id: "arroz", label: "Arroz (Bs/kg)", f: "12 + 0.3*x + 0.01*x*x", a: 0, b: 30 },
  { id: "aceite", label: "Aceite (Bs/litro)", f: "25 + 0.6*x", a: 0, b: 30 },
  { id: "carne", label: "Carne (Bs/kg)", f: "45 + 0.8*x - 0.02*x*x", a: 0, b: 30 },
  { id: "leche", label: "Leche (Bs/litro)", f: "10 + 0.2*x + 0.005*x*x", a: 0, b: 30 },
  { id: "pan", label: "Pan (Bs/unidad)", f: "3 + 0.1*x", a: 0, b: 30 },
]

const fixedPrices: Record<string, number> = {
  papa: 8, arroz: 12, aceite: 25, carne: 45, leche: 10, pan: 3,
}

function parseFunction(fnStr: string): (x: number) => number {
  return new Function("x", `return ${fnStr}`) as (x: number) => number
}

export default function ScenarioDPage() {
  const [selected, setSelected] = useState(products.map(() => true))
  const [quantities, setQuantities] = useState(products.map(() => 1))
  const [method, setMethod] = useState("simpson13")
  const [n, setN] = useState(100)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState("")

  const toggleProduct = (i: number) => {
    const s = [...selected]; s[i] = !s[i]; setSelected(s)
  }

  const calc = () => {
    setError("")
    setResults(null)

    const activeProducts = products.filter((_, i) => selected[i] && quantities[i] > 0)
    if (activeProducts.length === 0) {
      setError("Seleccione al menos un producto con cantidad > 0.")
      return
    }

    const productResults: any[] = []
    let totalSpent = 0
    let totalFixed = 0

    for (let pi = 0; pi < products.length; pi++) {
      if (!selected[pi] || quantities[pi] <= 0) continue
      const p = products[pi]
      const qty = quantities[pi]
      let f: (x: number) => number
      try {
        f = parseFunction(p.f)
      } catch {
        continue
      }

      let res
      switch (method) {
        case "trapezoidal": res = trapezoidal(f, p.a, p.b, n); break
        case "simpson13": res = simpson13(f, p.a, p.b, n); break
        case "simpson38": res = simpson38(f, p.a, p.b, n); break
        default: res = simpson13(f, p.a, p.b, n)
      }

      const cost = res.value * qty
      const fixedCost = fixedPrices[p.id] * (p.b - p.a) * qty
      totalSpent += cost
      totalFixed += fixedCost

      productResults.push({
        id: p.id,
        label: p.label,
        qty,
        integral: res.value,
        cost,
        fixedCost,
        loss: cost - fixedCost,
        relLoss: fixedCost > 0 ? ((cost - fixedCost) / fixedCost * 100) : 0,
        steps: res.steps,
      })
    }

    setResults({
      products: productResults,
      totalSpent,
      totalFixed,
      totalLoss: totalSpent - totalFixed,
      relTotalLoss: totalFixed > 0 ? ((totalSpent - totalFixed) / totalFixed * 100) : 0,
    })
  }

  const combinedChartData = results
    ? (() => {
        const nPts = 200
        const data: any[] = []
        for (let i = 0; i <= nPts; i++) {
          const x = +(i * 30 / nPts).toFixed(2)
          const pt: any = { x }
          let totalF = 0
          for (const pr of results.products) {
            const pdef = products.find((p: any) => p.id === pr.id)
            if (!pdef) continue
            const f = parseFunction(pdef.f)
            const val = f(x) * pr.qty
            pt[pr.id] = +val.toFixed(2)
            totalF += val
          }
          pt.total = +totalF.toFixed(2)
          data.push(pt)
        }
        return data
      })()
    : []

  const methodLabels: Record<string, string> = {
    trapezoidal: "Trapecio",
    simpson13: "Simpson 1/3",
    simpson38: "Simpson 3/8",
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario D: Costo Acumulado y Pérdida del Poder Adquisitivo</h1>
        <p className="text-zinc-500 mt-2">
          Calcule el gasto familiar mensual en alimentos básicos con precios en aumento progresivo.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Canasta Familiar</h2>

          <div className="space-y-3">
            {products.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <input type="checkbox" checked={selected[i]}
                  onChange={() => toggleProduct(i)}
                  className="w-4 h-4 rounded border-zinc-300" />
                <div className="flex-1">
                  <span className="text-sm font-medium">{p.label}</span>
                  <div className="text-xs text-zinc-400">{p.f}</div>
                </div>
                <div className="w-24">
                  <label className="text-xs text-zinc-500">Cantidad</label>
                  <input type="number" min="0" step="0.5" value={quantities[i]}
                    onChange={(e) => {
                      const q = [...quantities]; q[i] = +e.target.value || 0; setQuantities(q)
                    }}
                    className="w-full rounded border border-zinc-300 px-2 py-1 text-sm" />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-200 pt-4 space-y-4">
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
              <label className="block text-sm font-medium mb-1">Subintervalos (n) = {n}</label>
              <input type="range" min="4" max="500" step="2" value={n}
                onChange={(e) => setN(+e.target.value)}
                className="w-full" />
            </div>

            <button onClick={calc}
              className="w-full rounded-lg bg-orange-600 px-4 py-2.5 text-white font-medium hover:bg-orange-700 transition-colors">
              Calcular Gasto Mensual
            </button>
          </div>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {results && !error && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3 col-span-2">
                  <span className="text-xs text-zinc-500">Gasto total del mes</span>
                  <p className="text-2xl font-bold text-orange-700">{results.totalSpent.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Gasto sin inflación</span>
                  <p className="font-semibold">{results.totalFixed.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg bg-red-50 p-3">
                  <span className="text-xs text-red-600">Pérdida poder adquisitivo</span>
                  <p className="font-semibold text-red-700">+{results.totalLoss.toFixed(2)} Bs ({results.relTotalLoss.toFixed(1)}%)</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium mb-2">Desglose por Producto</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200">
                        <th className="text-left py-1">Producto</th>
                        <th className="text-right py-1">Gasto</th>
                        <th className="text-right py-1">Sin inflación</th>
                        <th className="text-right py-1">Pérdida</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.products.map((pr: any) => (
                        <tr key={pr.id} className="border-b border-zinc-100">
                          <td className="py-1">{pr.label} ×{pr.qty}</td>
                          <td className="text-right py-1 tabular-nums">{pr.cost.toFixed(2)}</td>
                          <td className="text-right py-1 tabular-nums">{pr.fixedCost.toFixed(2)}</td>
                          <td className="text-right py-1 tabular-nums text-red-600">+{pr.loss.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-800">
                <strong>Interpretación:</strong> La familia gastó <strong>{results.totalSpent.toFixed(2)} Bs</strong> en el mes.
                Si los precios no hubieran subido, habría gastado <strong>{results.totalFixed.toFixed(2)} Bs</strong>.
                La pérdida del poder adquisitivo es de <strong>{results.totalLoss.toFixed(2)} Bs ({results.relTotalLoss.toFixed(1)}%)</strong>.
                El producto que más afectó fue{" "}
                <strong>
                  {results.products.reduce((a: any, b: any) => a.loss > b.loss ? a : b).label}
                </strong>.
              </div>
            </div>
          )}

          {!results && !error && (
            <p className="text-sm text-zinc-400">Configure la canasta familiar y presione &ldquo;Calcular Gasto Mensual&rdquo;.</p>
          )}
        </div>
      </div>

      {results && !error && (
        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold mb-4">Evolución del Gasto Diario</h2>
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={combinedChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" label={{ value: "Día", position: "bottom" }} />
              <YAxis label={{ value: "Gasto diario (Bs)", angle: -90, position: "left" }} />
              <Tooltip />
              <Legend />
              {results.products.map((pr: any, i: number) => (
                <Area key={pr.id} type="monotone" dataKey={pr.id} stackId="1"
                  stroke={`hsl(${i * 50}, 70%, 45%)`}
                  fill={`hsl(${i * 50}, 70%, 85%)`}
                  name={pr.label} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <AlgorithmInfo
        title="Integración Numérica — Costo Acumulado"
        methods={["Trapecio", "Simpson 1/3", "Simpson 3/8"]}
        description="El método del trapecio aproxima el área bajo la curva como trapecios. Simpson 1/3 usa parábolas en intervalos pares (error O(h⁴)). Simpson 3/8 usa polinomios cúbicos en intervalos múltiplos de 3. Todos calculan ∫f(x)dx desde x=a hasta x=b."
        steps={[
          "Definir la función de precio f(t) para cada producto de la canasta familiar.",
          "Elegir el método de integración y el número de subintervalos n.",
          "Evaluar la función en los puntos de la partición del intervalo [a, b].",
          "Aplicar la fórmula de integración correspondiente (suma ponderada de evaluaciones).",
          "Multiplicar el resultado por la cantidad consumida de cada producto.",
        ]}
      />
    </div>
  )
}
