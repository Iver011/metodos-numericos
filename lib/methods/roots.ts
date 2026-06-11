export interface RootResult {
  root: number
  iterations: number
  converged: boolean
  error: number
  history: number[]
}

export function bisection(
  f: (x: number) => number,
  a: number,
  b: number,
  maxIter: number = 100,
  tol: number = 1e-6
): RootResult {
  const history: number[] = []
  let fa = f(a)
  let fb = f(b)

  if (fa * fb >= 0) {
    return { root: NaN, iterations: 0, converged: false, error: Infinity, history }
  }

  for (let i = 0; i < maxIter; i++) {
    const c = (a + b) / 2
    history.push(c)
    const fc = f(c)

    if (Math.abs(fc) < tol || (b - a) / 2 < tol) {
      return { root: c, iterations: i + 1, converged: true, error: Math.abs(fc), history }
    }

    if (fa * fc < 0) {
      b = c
      fb = fc
    } else {
      a = c
      fa = fc
    }
  }

  const c = (a + b) / 2
  return { root: c, iterations: maxIter, converged: false, error: Math.abs(f(c)), history }
}

export function newtonRaphson(
  f: (x: number) => number,
  df: (x: number) => number,
  x0: number,
  maxIter: number = 100,
  tol: number = 1e-6
): RootResult {
  const history: number[] = [x0]
  let x = x0

  for (let i = 0; i < maxIter; i++) {
    const fx = f(x)
    const dfx = df(x)

    if (Math.abs(dfx) < 1e-15) {
      return { root: x, iterations: i + 1, converged: false, error: Math.abs(fx), history }
    }

    const x1 = x - fx / dfx
    history.push(x1)
    const error = Math.abs(x1 - x)
    x = x1

    if (error < tol || Math.abs(f(x)) < tol) {
      return { root: x, iterations: i + 1, converged: true, error: Math.abs(f(x)), history }
    }
  }

  return { root: x, iterations: maxIter, converged: false, error: Math.abs(f(x)), history }
}

export function secant(
  f: (x: number) => number,
  x0: number,
  x1: number,
  maxIter: number = 100,
  tol: number = 1e-6
): RootResult {
  const history: number[] = [x0, x1]
  let xPrev = x0
  let xCurr = x1

  for (let i = 0; i < maxIter; i++) {
    const fPrev = f(xPrev)
    const fCurr = f(xCurr)

    if (Math.abs(fCurr - fPrev) < 1e-15) {
      return { root: xCurr, iterations: i + 1, converged: false, error: Math.abs(fCurr), history }
    }

    const xNext = xCurr - fCurr * (xCurr - xPrev) / (fCurr - fPrev)
    history.push(xNext)
    const error = Math.abs(xNext - xCurr)
    xPrev = xCurr
    xCurr = xNext

    if (error < tol || Math.abs(f(xCurr)) < tol) {
      return { root: xCurr, iterations: i + 2, converged: true, error: Math.abs(f(xCurr)), history }
    }
  }

  return { root: xCurr, iterations: maxIter, converged: false, error: Math.abs(f(xCurr)), history }
}
