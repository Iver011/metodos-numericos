"use client"

import { useState, useCallback } from "react"
import { solveTransport, type TransportProblem, type TransportSolution } from "@/lib/methods/transportation"
import AlgorithmInfo from "@/components/AlgorithmInfo"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from "recharts"

type ScenarioKey = "bajo" | "medio" | "alto" | "panico"

const scenarios: Record<ScenarioKey, {
  label: string; demandMultiplier: number; description: string
}> = {
  bajo: { label: "Rumor Bajo", demandMultiplier: 1.05, description: "Aumento del 5% en la demanda por rumor incipiente." },
  medio: { label: "Rumor Medio", demandMultiplier: 1.15, description: "Aumento del 15%. Compras preventivas." },
  alto: { label: "Rumor Alto", demandMultiplier: 1.30, description: "Aumento del 30%. Compras de pánico moderadas." },
  panico: { label: "Pánico de Compra", demandMultiplier: 1.50, description: "Aumento del 50%. Compras masivas y desabastecimiento inminente." },
}

const baseCapacities = [500, 400, 300]
const baseDemands = [350, 450, 400]
const costs = [
  [10, 12, 15],
  [12, 10, 11],
  [14, 13, 9],
]

const plantNames = ["Planta 1", "Planta 2", "Planta 3"]
const zoneNames = ["Norte", "Centro", "Sur"]

export default function ScenarioFPage() {
  const [scenario, setScenario] = useState<ScenarioKey>("bajo")
  const [results, setResults] = useState<Record<string, any>>({})
  const [error, setError] = useState("")

  const solve = useCallback(() => {
    setError("")
    setResults({})

    const s = scenarios[scenario]

    const normalProblem: TransportProblem = {
      supply: baseCapacities,
      demand: baseDemands,
      costs,
    }

    const rumoredDemands = baseDemands.map(d => +(d * s.demandMultiplier).toFixed(2))
    const rumoredProblem: TransportProblem = {
      supply: baseCapacities,
      demand: rumoredDemands,
      costs,
    }

    try {
      const normal = solveTransport(normalProblem, true)
      const rumored = solveTransport(rumoredProblem, true)

      const n = baseCapacities.length + baseDemands.length
      const relChange = normal.totalCost > 0
        ? Math.abs(rumored.totalCost - normal.totalCost) / normal.totalCost
        : 0

      const shipmentChange = normal.shipment.map((row, p) =>
        row.map((val, z) => rumored.shipment[p]?.[z] ?? 0 - val)
      )

      setResults({
        normal, rumored,
        scenario: s,
        relChange,
        shipmentChange,
        extraDemand: rumoredDemands.reduce((a, b) => a + b, 0) - baseDemands.reduce((a, b) => a + b, 0),
      })
    } catch (e) {
      setError("Error al analizar: " + (e as Error).message)
    }
  }, [scenario])

  const zoneResults = results.normal && results.rumored
    ? zoneNames.map((zn, zi) => {
        const normalTotal = plantNames.reduce((s, _, p) => s + (results.normal.shipment[p]?.[zi] ?? 0), 0)
        const rumoredTotal = plantNames.reduce((s, _, p) => s + (results.rumored.shipment[p]?.[zi] ?? 0), 0)
        return { name: zn, normal: normalTotal, rumored: rumoredTotal }
      })
    : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Escenario F: Rumores y Pánico en la Red de Distribución</h1>
        <p className="text-zinc-500 mt-2">
          Cómo pequeños cambios en la demanda (por rumores) pueden generar grandes distorsiones en el sistema de distribución.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Configuración del Rumor</h2>

          <div className="space-y-2">
            {(Object.entries(scenarios) as any).map(([k, v]: [ScenarioKey, typeof scenarios[ScenarioKey]]) => (
              <button key={k}
                onClick={() => setScenario(k)}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                  scenario === k
                    ? "bg-red-50 border-red-400 text-red-800"
                    : "border-zinc-200 hover:bg-zinc-50"
                }`}>
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{v.label}</span>
                  <span className="text-lg font-bold">+{((v.demandMultiplier - 1) * 100).toFixed(0)}%</span>
                </div>
                <p className="text-xs mt-1 text-zinc-500">{v.description}</p>
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-zinc-50 p-4 text-sm">
            <h3 className="font-medium mb-2">Problema de Transporte</h3>
            <p className="text-xs text-zinc-500">
              3 plantas con capacidades fijas, 3 zonas con demanda variable según el rumor.
              Se resuelve con el método de optimización MODI para minimizar costo de transporte.
            </p>
          </div>

          <button onClick={solve}
            className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-white font-medium hover:bg-red-700 transition-colors">
            Analizar Impacto del Rumor
          </button>
        </div>

        <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Resultados del Análisis</h2>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
          )}

          {results.normal && !error && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Costo Normal</span>
                  <p className="font-semibold text-lg text-blue-700">{results.normal.totalCost.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Escenario</span>
                  <p className="font-semibold">{results.scenario.label}</p>
                  <span className="text-xs text-zinc-400">
                    Demanda +{((results.scenario.demandMultiplier - 1) * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Costo con Rumor</span>
                  <p className="font-semibold text-lg text-red-700">{results.rumored.totalCost.toFixed(2)} Bs</p>
                </div>
                <div className="rounded-lg bg-zinc-50 p-3">
                  <span className="text-xs text-zinc-500">Demanda extra</span>
                  <p className="font-semibold">{results.extraDemand.toFixed(0)} unidades</p>
                </div>
              </div>

              <div className={`rounded-lg p-3 text-sm ${
                results.relChange > 0.15
                  ? "bg-red-50 border border-red-200 text-red-700"
                  : "bg-green-50 border border-green-200 text-green-700"
              }`}>
                <span className="text-xs">Cambio en costo total</span>
                <p className="font-bold text-lg">
                  +{(results.relChange * 100).toFixed(2)}%
                </p>
                <span className="text-xs">
                  {results.relChange > 0.15
                    ? "El rumor incrementa significativamente el costo de distribución"
                    : "El sistema absorbió bien el cambio en la demanda"}
                </span>
              </div>
            </div>
          )}

          {!results.normal && !error && (
            <p className="text-sm text-zinc-400">Seleccione un nivel de rumor y presione &ldquo;Analizar Impacto&rdquo;.</p>
          )}
        </div>
      </div>

      {results.normal && !error && zoneResults.length > 0 && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <h2 className="text-lg font-semibold mb-4">Envío por Zona: Normal vs con Rumor</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={zoneResults}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="normal" name="Distribución normal" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rumored" name={`Con ${results.scenario.label}`} fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <h2 className="text-lg font-semibold mb-4">Análisis de Sensibilidad</h2>
              <div className="space-y-4 text-sm">
                <div className="rounded-lg border border-zinc-200 p-4">
                  <h3 className="font-medium mb-2">Cambio en costo total</h3>
                  <p className="text-zinc-500 text-xs">
                    Costo normal: {results.normal.totalCost.toFixed(2)} Bs →{" "}
                    Costo con rumor: {results.rumored.totalCost.toFixed(2)} Bs
                  </p>
                  <p className="text-zinc-500 text-xs mt-1">
                    Incremento: <strong className="text-red-600">+{(results.relChange * 100).toFixed(2)}%</strong>
                  </p>
                </div>
                <div className="rounded-lg border border-zinc-200 p-4">
                  <h3 className="font-medium mb-2">Vulnerabilidad por zona</h3>
                  <p className="text-zinc-500 text-xs">
                    {zoneResults.map((z: any) => {
                      const diff = z.rumored - z.normal
                      const pct = z.normal !== 0 ? (diff / z.normal * 100).toFixed(1) : "∞"
                      return `${z.name}: ${diff >= 0 ? "+" : ""}${diff.toFixed(1)} (${pct}%)`
                    }).join(". ")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Matriz de Envíos</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium mb-2 text-blue-700">Distribución Normal</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="text-left py-1 pr-3">Origen \ Destino</th>
                      {zoneNames.map(zn => <th key={zn} className="text-right py-1 px-2">{zn}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {plantNames.map((pn, p) => (
                      <tr key={p} className="border-b border-zinc-100">
                        <td className="py-1 pr-3 font-medium">{pn}</td>
                        {zoneNames.map((_, z) => (
                          <td key={z} className="text-right py-1 px-2 tabular-nums">
                            {results.normal.shipment[p]?.[z]?.toFixed(2) ?? "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-2 text-red-700">Con {results.scenario.label}</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="text-left py-1 pr-3">Origen \ Destino</th>
                      {zoneNames.map(zn => <th key={zn} className="text-right py-1 px-2">{zn}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {plantNames.map((pn, p) => (
                      <tr key={p} className="border-b border-zinc-100">
                        <td className="py-1 pr-3 font-medium">{pn}</td>
                        {zoneNames.map((_, z) => (
                          <td key={z} className="text-right py-1 px-2 tabular-nums">
                            {results.rumored.shipment[p]?.[z]?.toFixed(2) ?? "-"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold mb-4">Interpretación</h2>
            <div className="space-y-3 text-sm text-zinc-700 leading-relaxed">
              <p>
                <strong>¿Cómo afecta el rumor a la distribución?</strong>{" "}
                Con {results.scenario.label.toLowerCase()} (aumento del {((results.scenario.demandMultiplier - 1) * 100).toFixed(0)}% en demanda),
                el costo total de distribución aumentó un <strong>{(results.relChange * 100).toFixed(1)}%</strong>.
              </p>
              <p>
                <strong>¿Qué zonas se ven más afectadas?</strong>{" "}
                Las zonas con mayor aumento en la demanda recibida son las más vulnerables.
                Revise el gráfico de envíos por zona para identificar cuál requiere más recursos.
              </p>
              <p>
                <strong>¿El sistema es robusto?</strong>{" "}
                {results.relChange > 0.15
                  ? "El sistema muestra vulnerabilidad: pequeños cambios en la demanda generan distorsiones significativas en la distribución."
                  : "El sistema es relativamente robusto y absorbió el cambio en la demanda sin grandes distorsiones."}
              </p>
              <p>
                <strong>Comparación entre niveles de rumor:</strong>{" "}
                Seleccione diferentes niveles de rumor (5%, 15%, 30%, 50%) para observar cómo
                aumenta la distorsión en el sistema a medida que crece el pánico de compra.
              </p>
            </div>
          </div>
        </div>
      )}

      <AlgorithmInfo
        title="Problema de Transporte — Análisis de Rumores"
        methods={["MODI", "Costo Mínimo", "Análisis de Sensibilidad"]}
        description="El problema de transporte encuentra la distribución óptima minimizando costo. Al aumentar la demanda (simulando un rumor), se compara la nueva solución con la original para medir la sensibilidad del sistema. Grandes cambios indican alta vulnerabilidad a perturbaciones."
        steps={[
          "Resolver el problema de transporte con la demanda normal usando MODI.",
          "Incrementar la demanda según el nivel de rumor (5%, 15%, 30%, 50%).",
          "Resolver nuevamente con la demanda alterada.",
          "Comparar costos totales y distribución por zona.",
          "Evaluar la sensibilidad: ¿el sistema absorbe el cambio o se distorsiona?",
        ]}
      />
    </div>
  )
}
