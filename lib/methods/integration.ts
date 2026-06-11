export interface IntegrationResult {
  value: number
  error: number
  steps: { x: number; f: number; cumulative: number }[]
}

export function trapezoidal(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number = 100
): IntegrationResult {
  const h = (b - a) / n
  let sum = (f(a) + f(b)) / 2
  const steps: { x: number; f: number; cumulative: number }[] = []
  let cumulative = 0

  for (let i = 1; i < n; i++) {
    const x = a + i * h
    sum += f(x)
  }
  const value = sum * h

  for (let i = 0; i <= n; i++) {
    const x = a + i * h
    const fx = f(x)
    if (i === 0) {
      cumulative += (fx + f(a + h)) / 2 * h
    } else if (i < n) {
      cumulative += (f(x) + f(x + h)) / 2 * h
    } else {
      cumulative = value
    }
    steps.push({ x, f: fx, cumulative: Math.min(cumulative, value) })
  }
  steps[steps.length - 1].cumulative = value

  const n2 = n * 2
  const h2 = (b - a) / n2
  let sum2 = (f(a) + f(b)) / 2
  for (let i = 1; i < n2; i++) {
    sum2 += f(a + i * h2)
  }
  const value2 = sum2 * h2
  const error = Math.abs(value2 - value) / 3

  return { value, error, steps }
}

export function simpson13(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number = 100
): IntegrationResult {
  if (n % 2 !== 0) n++
  const h = (b - a) / n
  let sum = f(a) + f(b)
  const steps: { x: number; f: number; cumulative: number }[] = []

  for (let i = 1; i < n; i++) {
    const x = a + i * h
    if (i % 2 === 0) {
      sum += 2 * f(x)
    } else {
      sum += 4 * f(x)
    }
  }
  const value = sum * h / 3

  for (let i = 0; i <= n; i++) {
    const x = a + i * h
    steps.push({ x, f: f(x), cumulative: 0 })
  }
  let cum = 0
  for (let i = 0; i < n; i += 2) {
    cum += (f(steps[i].x) + 4 * f(steps[i + 1].x) + f(steps[i + 2].x)) * h / 3
    steps[i + 2].cumulative = cum
  }

  const n2 = n * 2
  const h2 = (b - a) / n2
  let sum2 = f(a) + f(b)
  for (let i = 1; i < n2; i++) {
    const x = a + i * h2
    if (i % 2 === 0) {
      sum2 += 2 * f(x)
    } else {
      sum2 += 4 * f(x)
    }
  }
  const value2 = sum2 * h2 / 3
  const error = Math.abs(value2 - value) / 15

  return { value, error, steps }
}

export function simpson38(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number = 99
): IntegrationResult {
  if (n % 3 !== 0) n += (3 - n % 3)
  const h = (b - a) / n
  let sum = f(a) + f(b)
  const steps: { x: number; f: number; cumulative: number }[] = []

  for (let i = 1; i < n; i++) {
    const x = a + i * h
    if (i % 3 === 0) {
      sum += 2 * f(x)
    } else {
      sum += 3 * f(x)
    }
  }
  const value = 3 * h * sum / 8

  for (let i = 0; i <= n; i++) {
    const x = a + i * h
    steps.push({ x, f: f(x), cumulative: 0 })
  }
  let cum = 0
  for (let i = 0; i < n; i += 3) {
    cum += (f(steps[i].x) + 3 * f(steps[i + 1].x) + 3 * f(steps[i + 2].x) + f(steps[i + 3].x)) * 3 * h / 8
    steps[i + 3].cumulative = cum
  }

  const n2 = n * 2
  const h2 = (b - a) / n2
  let sum2 = f(a) + f(b)
  for (let i = 1; i < n2; i++) {
    const x = a + i * h2
    if (i % 3 === 0) {
      sum2 += 2 * f(x)
    } else {
      sum2 += 3 * f(x)
    }
  }
  const value2 = 3 * h2 * sum2 / 8
  const error = Math.abs(value2 - value) / 15

  return { value, error, steps }
}
