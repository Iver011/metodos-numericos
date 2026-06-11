import Link from "next/link"

const sections = [
  {
    title: "Sistemas de Ecuaciones Lineales",
    icon: "📦",
    scenarios: ["A — Optimización del abastecimiento", "F — Rumores y pánico en distribución"],
    learned: "Los sistemas lineales permiten modelar redes de distribución con múltiples orígenes y destinos. El número de condición κ(A) revela si el sistema es sensible a perturbaciones (mal condicionamiento).",
    best: "LU es el más robusto para sistemas pequeños (< 20 variables). Gauss-Seidel ofrece buena convergencia para sistemas diagonales dominantes. SOR con ω óptimo acelera la convergencia.",
    limitations: "Los métodos iterativos pueden no converger si la matriz no es diagonal dominante o definida positiva. El gradiente conjugado solo funciona para matrices simétricas definidas positivas.",
    improvements: "Implementar precondicionadores para el gradiente conjugado. Usar factorización QR para sistemas mal condicionados. Añadir pivoteo parcial en LU.",
  },
  {
    title: "Raíces de Ecuaciones",
    icon: "🎯",
    scenarios: ["E — Umbrales críticos de abastecimiento"],
    learned: "Los métodos de búsqueda de raíces permiten encontrar puntos de equilibrio, umbrales de precio y valores críticos en modelos no lineales.",
    best: "Newton-Raphson tiene convergencia cuadrática (orden 2) cuando la condición inicial es cercana a la raíz. La bisección siempre converge pero linealmente (orden 1). La secante ofrece un balance sin requerir derivada.",
    limitations: "Newton-Raphson requiere la derivada y puede divergir con mala condición inicial. La bisección converge lentamente. La secante puede fallar si f(x₀) ≈ f(x₁).",
    improvements: "Implementar el método de Müller para raíces complejas. Usar bisección primero para acercarse y luego Newton para precisión (híbrido).",
  },
  {
    title: "Interpolación",
    icon: "📈",
    scenarios: ["C — Curva continua de precios de alimentos"],
    learned: "La interpolación reconstruye funciones continuas a partir de datos discretos. Es útil para estimar precios en días sin medición.",
    best: "Los splines cúbicos evitan el fenómeno de Runge (oscilaciones en los extremos) y producen curvas más suaves y naturales que los polinomios de Lagrange/Newton de alto grado.",
    limitations: "La interpolación es exacta en los puntos conocidos pero puede ser poco confiable lejos de ellos (especialmente con polinomios de alto grado). No es un modelo predictivo fuera del intervalo.",
    improvements: "Implementar interpolación de Hermite para controlar derivadas. Usar regresión en lugar de interpolación cuando los datos tengan ruido.",
  },
  {
    title: "Integración Numérica",
    icon: "💰",
    scenarios: ["D — Costo acumulado y pérdida del poder adquisitivo"],
    learned: "La integración numérica calcula el área bajo curvas de costo, permitiendo estimar gastos acumulados y pérdida del poder adquisitivo.",
    best: "Simpson 1/3 es el método más preciso para funciones suaves (error O(h⁴)). Simpson 3/8 es útil para intervalos múltiplos de 3. El trapecio es simple pero menos preciso (error O(h²)).",
    limitations: "Todos los métodos requieren funciones bien comportadas. Simpson requiere n par (1/3) o múltiplo de 3 (3/8). Con funciones con picos, se necesitan más subintervalos.",
    improvements: "Usar integración adaptativa (refinar subintervalos donde la función varía más). Implementar cuadratura gaussiana para mayor precisión.",
  },
  {
    title: "Ecuaciones Diferenciales Ordinarias",
    icon: "⛽",
    scenarios: ["B — Vaciado crítico de reservas", "G — Difusión de opinión y descontento social"],
    learned: "Las EDO modelan procesos continuos en el tiempo: vaciado de reservas, evolución de precios, dinámica de poblaciones. Son fundamentales para simulaciones predictivas.",
    best: "RK4 es el método más preciso y estable (error O(h⁴)). Heun (orden 2) ofrece mejor relación precisión-costo que Euler. Euler es simple pero requiere pasos muy pequeños.",
    limitations: "Euler puede ser inestable con pasos grandes. Los métodos explícitos requieren pasos pequeños para mantener estabilidad en sistemas rígidos. Los modelos son sensibles a los parámetros.",
    improvements: "Implementar métodos adaptativos (paso variable). Usar métodos implícitos para sistemas rígidos. Añadir análisis de sensibilidad de parámetros.",
  },
]

export default function ConclusionesPage() {
  return (
    <div className="space-y-10">
      <div className="text-center space-y-4 py-6">
        <h1 className="text-4xl font-bold tracking-tight">Conclusiones del Proyecto</h1>
        <p className="text-lg text-zinc-500 max-w-3xl mx-auto">
          Análisis comparativo de los métodos numéricos implementados, sus fortalezas,
          limitaciones y aplicaciones en problemas reales.
        </p>
      </div>

      <div className="space-y-8">
        {sections.map((sec) => (
          <div key={sec.title} className="rounded-xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{sec.icon}</span>
              <div>
                <h2 className="text-xl font-semibold">{sec.title}</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  {sec.scenarios.map((s) => (
                    <span key={s} className="text-xs bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-4">
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                  <h3 className="text-sm font-semibold text-blue-800 mb-1">📖 ¿Qué se aprendió?</h3>
                  <p className="text-sm text-blue-700">{sec.learned}</p>
                </div>
                <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                  <h3 className="text-sm font-semibold text-green-800 mb-1">✅ ¿Qué método fue más útil?</h3>
                  <p className="text-sm text-green-700">{sec.best}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
                  <h3 className="text-sm font-semibold text-amber-800 mb-1">⚠️ Limitaciones del modelo</h3>
                  <p className="text-sm text-amber-700">{sec.limitations}</p>
                </div>
                <div className="rounded-lg bg-purple-50 border border-purple-200 p-4">
                  <h3 className="text-sm font-semibold text-purple-800 mb-1">🔧 Posibles mejoras</h3>
                  <p className="text-sm text-purple-700">{sec.improvements}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Resumen Global</h2>
        <div className="grid gap-4 sm:grid-cols-3 max-w-2xl mx-auto text-sm">
          <div className="rounded-lg bg-zinc-50 p-4">
            <p className="text-3xl font-bold text-blue-600">15+</p>
            <p className="text-zinc-500 mt-1">Métodos Implementados</p>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4">
            <p className="text-3xl font-bold text-emerald-600">7</p>
            <p className="text-zinc-500 mt-1">Escenarios Interactivos</p>
          </div>
          <div className="rounded-lg bg-zinc-50 p-4">
            <p className="text-3xl font-bold text-violet-600">5</p>
            <p className="text-zinc-500 mt-1">Áreas de Aplicación</p>
          </div>
        </div>
        <p className="text-sm text-zinc-500 mt-6 max-w-2xl mx-auto leading-relaxed">
          Este proyecto demuestra cómo los métodos numéricos pueden aplicarse a problemas reales
          de abastecimiento, transporte, precios, reservas y dinámica social. La implementación
          interactiva permite explorar el comportamiento de cada método y comprender sus
          fortalezas y limitaciones en contextos prácticos.
        </p>
      </div>

      <div className="text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-medium">
          ← Volver al inicio
        </Link>
      </div>
    </div>
  )
}
