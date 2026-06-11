"use client"

import { useState, useCallback } from "react"
import { solveTransport, type TransportProblem, type TransportSolution } from "@/lib/methods/transportation"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import AlgorithmInfo from "@/components/AlgorithmInfo"

const defaultCapacities = [500, 400, 300]
const defaultDemands = [350, 450, 400]
const defaultCosts = [
  [10, 12, 15],
  [12, 10, 11],
  [14, 13, 9],
]

const zoneNames = ["Norte", "Centro", "Sur"]
const plantNames = ["Planta 1", "Planta 2", "Planta 3"]

export default function ScenarioAPage() {
  const [capacities, setCapacities] = useState(defaultCapacities)
  const [demands, setDemands] = useState(defaultDemands)
  const [costs, setCosts] = useState(defaultCosts)
  const [blockedRoutes, setBlockedRoutes] = useState<[number, number][]>([])
  const [method, setMethod] = useState<string>("modi")
  const [result, setResult] = useState<TransportSolution | null>(null)
  const [error, setError] = useState("")

  const toggleRoute = useCallback((p: number, z: number) => {
    setBlockedRoutes((prev) => {
      const key: [number, number] = [p, z]
      const exists = prev.some(([a, b]) => a === p && b === z)
      if (exists) return prev.filter(([a, b]) => a !== p || b !== z)
      return [...prev, key]
    })
  }, [])

  const solve = useCallback(() => {
    setError("")
    setResult(null)

    const problem: TransportProblem = {
      supply: capacities,
      demand: demands,
      costs: costs,
      blocked: blockedRoutes.length > 0 ? blockedRoutes : undefined,
    }

    const useMODI = method === "modi"

    try {
      const res = solveTransport(problem, useMODI)
      if (!res.feasible) {
        setError("El problema de transporte no tiene solución factible.")
        return
      }
      setResult(res)
    } catch (e) {
      setError("Error al resolver: " + (e as Error).message)
    }
  }, [capacities, demands, costs, blockedRoutes, method])

  const chartData = result
    ? plantNames.flatMap((pn, p) =>
        zoneNames.map((zn, z) => ({
          name: `${pn} → ${zn}`,
          value: Math.round(result.shipment[p]?.[z] ?? 0 * 100) / 100,
          costo: costs[p]?.[z] ?? 0,
        }))
      )
    : []

  const zoneTotal = zoneNames.map((zn, zi) => ({
    name: zn,
    total: Math.round(
      plantNames.reduce((s, _, p) => s + (result?.shipment[p]?.[zi] ?? 0), 0) * 100
    ) / 100,
    demanda: demands[zi],
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Sistemas de Ecuaciones Lineales</h1>
        <p className="text-zinc-500 mt-2">
          Optimización del abastecimiento: distribución desde 3 plantas hacia 3 zonas.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración</h2>

          <div>
            <label className="block text-sm font-medium mb-2">Capacidad de Plantas</label>
            <div className="grid grid-cols-3 gap-3">
              {plantNames.map((name, i) => (
                <div key={i}>
                  <span className="text-xs text-zinc-500">{name}</span>
                  <input
                    type="number"
                    value={capacities[i]}
                    onChange={(e) => {
                      const v = [...capacities]; v[i] = +e.target.value || 0; setCapacities(v)
                    }}
                    className="w-full mt-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Demanda por Zona</label>
            <div className="grid grid-cols-3 gap-3">
              {zoneNames.map((name, i) => (
                <div key={i}>
                  <span className="text-xs text-zinc-500">{name}</span>
                  <input
                    type="number"
                    value={demands[i]}
                    onChange={(e) => {
                      const v = [...demands]; v[i] = +e.target.value || 0; setDemands(v)
                    }}
                    className="w-full mt-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Costos de Transporte</label>
            <div className="grid grid-cols-3 gap-3">
              {plantNames.map((pn, p) =>
                zoneNames.map((zn, z) => (
                  <div key={`${p}-${z}`}>
                    <span className="text-xs text-zinc-500">{pn} → {zn}</span>
                    <input
                      type="number"
                      value={costs[p][z]}
                      onChange={(e) => {
                        const c = costs.map(r => [...r]); c[p][z] = +e.target.value || 0; setCosts(c)
                      }}
                      className="w-full mt-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Rutas Bloqueadas</label>
            <div className="flex flex-wrap gap-2">
              {plantNames.map((pn, p) =>
                zoneNames.map((zn, z) => {
                  const blocked = blockedRoutes.some(([a, b]) => a === p && b === z)
                  return (
                    <button
                      key={`b-${p}-${z}`}
                      onClick={() => toggleRoute(p, z)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                        blocked
                          ? "bg-red-100 border-red-400 text-red-700"
                          : "bg-zinc-50 border-zinc-300 text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      {pn} → {zn} {blocked ? "✕" : "✓"}
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Método</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
            >
              <option value="modi">MODI (Óptimo)</option>
              <option value="min-cost">Costo Mínimo</option>
            </select>
          </div>

          <button
            onClick={solve}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-white font-medium hover:bg-blue-700 transition-colors"
          >
            Resolver Sistema
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && !error && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Método</span>
                  <p className="font-semibold capitalize">{result.method}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Costo Total</span>
                  <p className="font-semibold text-lg text-blue-700">{result.totalCost.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Iteraciones</span>
                  <p className="font-semibold">{result.iterations}</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-zinc-500">Factible</span>
                  <p className={`font-semibold ${result.feasible ? "text-green-600" : "text-red-600"}`}>
                    {result.feasible ? "Sí" : "No"}
                  </p>
                </div>
              </div>

              {result.initialCost !== undefined && result.initialCost !== result.totalCost && (
                <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                  El método MODI redujo el costo de {result.initialCost.toFixed(2)} Bs (inicial) a{" "}
                  {result.totalCost.toFixed(2)} Bs (óptimo). Ahorro:{" "}
                  <strong>{(result.initialCost - result.totalCost).toFixed(2)} Bs</strong>
                </div>
              )}

              <div>
                <h3 className="text-sm font-medium mb-3">Matriz de Envíos</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200">
                        <th className="text-left py-2 pr-4">Origen \ Destino</th>
                        {zoneNames.map((zn) => (
                          <th key={zn} className="text-right py-2 px-3">{zn}</th>
                        ))}
                        <th className="text-right py-2 px-3">Envíos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plantNames.map((pn, p) => {
                        const totalSent = zoneNames.reduce((s, _, z) => s + (result.shipment[p]?.[z] ?? 0), 0)
                        return (
                          <tr key={p} className="border-b border-zinc-100">
                            <td className="py-2 pr-4 font-medium">{pn}</td>
                            {zoneNames.map((_, z) => (
                              <td key={z} className="text-right py-2 px-3 tabular-nums">
                                {result.shipment[p]?.[z] !== undefined
                                  ? result.shipment[p][z].toFixed(2)
                                  : "-"}
                              </td>
                            ))}
                            <td className="text-right py-2 px-3 tabular-nums font-medium">
                              {totalSent.toFixed(2)} / {capacities[p]}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {!result && !error && (
            <p className="text-sm text-zinc-400">
              Configure los parámetros y presione &ldquo;Resolver Sistema&rdquo; para ver los resultados.
            </p>
          )}
        </div>
      </div>

      {result && !error && (
        <div className="space-y-6">
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Envíos por Ruta</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" name="Cantidad" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <h2 className="text-lg font-semibold mb-4">Demanda vs Total Enviado por Zona</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={zoneTotal}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="total" name="Enviado" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="demanda" name="Demanda" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <h2 className="text-lg font-semibold mb-4">Análisis de Costos</h2>
              <div className="space-y-3 text-sm">
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <h3 className="font-medium mb-1">Costo total de transporte</h3>
                  <p className="text-2xl font-bold text-blue-700">{result.totalCost.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg border border-zinc-200 p-4">
                  <h3 className="font-medium mb-1">Comparativa de costos por ruta</h3>
                  <div className="space-y-1 text-xs text-zinc-600">
                    {plantNames.map((pn, p) =>
                      zoneNames.map((zn, z) => (
                        <div key={`c-${p}-${z}`} className="flex justify-between">
                          <span>{pn} → {zn}: {result.shipment[p][z].toFixed(1)} uds</span>
                          <span className="font-mono">× {costs[p][z]} Bs = {(result.shipment[p][z] * costs[p][z]).toFixed(1)} Bs</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Interpretación</h2>
            <div className="space-y-3 text-sm text-zinc-700 leading-relaxed">
              <p>
                <strong>¿Cuánto debe enviarse a cada zona?</strong> La matriz de envíos muestra
                las cantidades óptimas desde cada planta a cada zona, minimizando el costo total de
                transporte.
              </p>
              <p>
                <strong>¿Qué pasa si una ruta se bloquea?</strong> Al marcar rutas como bloqueadas,
                el algoritmo las evita y redistribuye la carga entre las rutas restantes,
                aumentando el costo total.
              </p>
              <p>
                <strong>¿Qué zona queda más afectada?</strong> La zona cuya demanda difiera más del
                total recibido será la más afectada. El gráfico &ldquo;Demanda vs Total Enviado&rdquo;
                permite visualizarlo.
              </p>
              <p>
                <strong>¿Cómo se obtiene la solución?</strong> El método de Costo Mínimo asigna
                prioritariamente a las rutas más baratas. MODI (Modified Distribution) parte de esa
                solución y la optimiza iterativamente hasta encontrar el costo mínimo global.
              </p>
              <p>
                <strong>¿La solución cambia mucho si la demanda aumenta?</strong> Modifique los
                valores de demanda y observe cómo cambia la distribución y el costo total.
              </p>
            </div>
          </div>
        </div>
      )}

      <AlgorithmInfo
        title="Problema de Transporte — Optimización"
        methods={["Costo Mínimo", "MODI"]}
        description="El problema de transporte busca minimizar el costo de enviar productos desde plantas a zonas, respetando capacidades y demandas. El método de Costo Mínimo asigna greedy a las rutas más baratas. MODI (Modified Distribution) optimiza iterativamente usando potenciales ui, vj y costos reducidos."
        steps={[
          "Definir capacidades de plantas, demandas de zonas y costos de transporte.",
          "Generar una solución inicial factible con el método de Costo Mínimo.",
          "Calcular los potenciales uᵢ y vⱼ para cada fila y columna.",
          "Evaluar costos reducidos c̄ᵢⱼ = cᵢⱼ - uᵢ - vⱼ para rutas no usadas.",
          "Si algún costo reducido es negativo, mejorar la solución ajustando envíos en un ciclo.",
        ]}
      />
    </div>
  )
}
