export interface InterpolationResult {
  points: { x: number; y: number }[]
  polynomial: string
  evaluateAt: (x: number) => number
}

export function lagrangeInterpolation(
  dataPoints: { x: number; y: number }[]
): InterpolationResult {
  const sorted = [...dataPoints].sort((a, b) => a.x - b.x)

  function evaluate(x: number): number {
    let result = 0
    for (let i = 0; i < sorted.length; i++) {
      let term = sorted[i].y
      for (let j = 0; j < sorted.length; j++) {
        if (i !== j) {
          term *= (x - sorted[j].x) / (sorted[i].x - sorted[j].x)
        }
      }
      result += term
    }
    return result
  }

  const n = sorted.length
  let polyStr = "P(x) = "
  for (let i = 0; i < n; i++) {
    if (i > 0 && sorted[i].y >= 0) polyStr += " + "
    else if (sorted[i].y < 0) polyStr += " - "
    polyStr += `${Math.abs(sorted[i].y)}`
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        const op = sorted[j].x >= 0 ? "-" : "+"
        polyStr += `(x ${op} ${Math.abs(sorted[j].x)})`
        if (i < n - 1) polyStr += "/"
      }
    }
    if (sorted[i].y < 0) polyStr = polyStr.replace("- ", "-")
  }

  return { points: sorted, polynomial: polyStr, evaluateAt: evaluate }
}

export function newtonInterpolation(
  dataPoints: { x: number; y: number }[]
): InterpolationResult {
  const sorted = [...dataPoints].sort((a, b) => a.x - b.x)
  const n = sorted.length
  const dividedDiff: number[][] = Array.from({ length: n }, () => new Array(n).fill(0))

  for (let i = 0; i < n; i++) {
    dividedDiff[i][0] = sorted[i].y
  }

  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) {
      dividedDiff[i][j] = (dividedDiff[i + 1][j - 1] - dividedDiff[i][j - 1]) / (sorted[i + j].x - sorted[i].x)
    }
  }

  function evaluate(x: number): number {
    let result = dividedDiff[0][0]
    let term = 1
    for (let i = 1; i < n; i++) {
      term *= (x - sorted[i - 1].x)
      result += dividedDiff[0][i] * term
    }
    return result
  }

  let polyStr = "P(x) = "
  polyStr += `${dividedDiff[0][0].toFixed(4)}`
  for (let i = 1; i < n; i++) {
    const sign = dividedDiff[0][i] >= 0 ? "+" : "-"
    polyStr += ` ${sign} ${Math.abs(dividedDiff[0][i]).toFixed(4)}`
    for (let j = 0; j < i; j++) {
      polyStr += `(x ${sorted[j].x >= 0 ? "-" : "+"} ${Math.abs(sorted[j].x)})`
    }
  }

  return { points: sorted, polynomial: polyStr, evaluateAt: evaluate }
}

export function cubicSplineInterpolation(
  dataPoints: { x: number; y: number }[]
): InterpolationResult {
  const sorted = [...dataPoints].sort((a, b) => a.x - b.x)
  const n = sorted.length

  if (n < 3) {
    return lagrangeInterpolation(dataPoints)
  }

  const h: number[] = []
  for (let i = 0; i < n - 1; i++) {
    h.push(sorted[i + 1].x - sorted[i].x)
  }

  const alpha = new Array(n).fill(0)
  for (let i = 1; i < n - 1; i++) {
    alpha[i] = (3 / h[i]) * (sorted[i + 1].y - sorted[i].y) -
               (3 / h[i - 1]) * (sorted[i].y - sorted[i - 1].y)
  }

  const l = new Array(n).fill(1)
  const mu = new Array(n).fill(0)
  const z = new Array(n).fill(0)

  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (sorted[i + 1].x - sorted[i - 1].x) - h[i - 1] * mu[i - 1]
    mu[i] = h[i] / l[i]
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i]
  }

  const c = new Array(n).fill(0)
  const b = new Array(n).fill(0)
  const d = new Array(n).fill(0)

  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1]
    b[j] = (sorted[j + 1].y - sorted[j].y) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3
    d[j] = (c[j + 1] - c[j]) / (3 * h[j])
  }

  function evaluate(x: number): number {
    if (x <= sorted[0].x) return sorted[0].y
    if (x >= sorted[n - 1].x) return sorted[n - 1].y

    let i = 0
    for (let j = 0; j < n - 1; j++) {
      if (x >= sorted[j].x && x <= sorted[j + 1].x) {
        i = j
        break
      }
    }

    const dx = x - sorted[i].x
    return sorted[i].y + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx
  }

  let polyStr = "Splines cúbicos (tramos):"
  for (let i = 0; i < n - 1; i++) {
    polyStr += `\n[${sorted[i].x.toFixed(1)}-${sorted[i + 1].x.toFixed(1)}]: ${sorted[i].y.toFixed(2)} + ${b[i].toFixed(2)}(x-${sorted[i].x.toFixed(1)}) + ${c[i].toFixed(2)}(x-${sorted[i].x.toFixed(1)})² + ${d[i].toFixed(2)}(x-${sorted[i].x.toFixed(1)})³`
  }

  return { points: sorted, polynomial: polyStr, evaluateAt: evaluate }
}
