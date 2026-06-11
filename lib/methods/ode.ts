export interface ODEResult {
  t: number[]
  y: number[][]
  method: string
}

export function euler(
  f: (t: number, y: number[]) => number[],
  t0: number,
  y0: number[],
  h: number,
  n: number
): ODEResult {
  const t = [t0]
  const y = [[...y0]]

  for (let i = 0; i < n; i++) {
    const ti = t[i]
    const yi = y[i]
    const k1 = f(ti, yi)
    const yNext = yi.map((yj, j) => yj + h * k1[j])
    t.push(ti + h)
    y.push(yNext)
  }

  return { t, y, method: "Euler" }
}

export function heun(
  f: (t: number, y: number[]) => number[],
  t0: number,
  y0: number[],
  h: number,
  n: number
): ODEResult {
  const t = [t0]
  const y = [[...y0]]

  for (let i = 0; i < n; i++) {
    const ti = t[i]
    const yi = y[i]

    const k1 = f(ti, yi)
    const yPredictor = yi.map((yj, j) => yj + h * k1[j])
    const k2 = f(ti + h, yPredictor)
    const yNext = yi.map((yj, j) => yj + (h / 2) * (k1[j] + k2[j]))
    t.push(ti + h)
    y.push(yNext)
  }

  return { t, y, method: "Heun" }
}

export function rungeKutta4(
  f: (t: number, y: number[]) => number[],
  t0: number,
  y0: number[],
  h: number,
  n: number
): ODEResult {
  const t = [t0]
  const y = [[...y0]]

  for (let i = 0; i < n; i++) {
    const ti = t[i]
    const yi = y[i]

    const k1 = f(ti, yi)
    const yAux1 = yi.map((yj, j) => yj + 0.5 * h * k1[j])

    const k2 = f(ti + 0.5 * h, yAux1)
    const yAux2 = yi.map((yj, j) => yj + 0.5 * h * k2[j])

    const k3 = f(ti + 0.5 * h, yAux2)
    const yAux3 = yi.map((yj, j) => yj + h * k3[j])

    const k4 = f(ti + h, yAux3)

    const yNext = yi.map((yj, j) => yj + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))
    t.push(ti + h)
    y.push(yNext)
  }

  return { t, y, method: "Runge-Kutta 4" }
}
