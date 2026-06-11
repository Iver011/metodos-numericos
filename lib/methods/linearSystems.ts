export interface LinearSystemResult {
  solution: number[]
  iterations: number
  converged: boolean
  error: number
  iterationHistory?: number[][]
}

function matrixVectorMul(A: number[][], x: number[]): number[] {
  const n = x.length
  const result = new Array(n).fill(0)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      result[i] += A[i][j] * x[j]
    }
  }
  return result
}

function vectorNorm(v: number[]): number {
  return Math.sqrt(v.reduce((s, x) => s + x * x, 0))
}

function vectorSubtract(a: number[], b: number[]): number[] {
  return a.map((ai, i) => ai - b[i])
}

function cloneMatrix(A: number[][]): number[][] {
  return A.map(row => [...row])
}

export function jacobi(
  A: number[][],
  b: number[],
  x0: number[],
  maxIter: number = 100,
  tol: number = 1e-6
): LinearSystemResult {
  const n = b.length
  let x = [...x0]
  const history: number[][] = [x]

  for (let k = 0; k < maxIter; k++) {
    const xNew = new Array(n).fill(0)
    for (let i = 0; i < n; i++) {
      let sum = 0
      for (let j = 0; j < n; j++) {
        if (j !== i) sum += A[i][j] * x[j]
      }
      xNew[i] = (b[i] - sum) / A[i][i]
    }
    const error = vectorNorm(vectorSubtract(xNew, x))
    x = xNew
    history.push([...x])
    if (error < tol) {
      return { solution: x, iterations: k + 1, converged: true, error, iterationHistory: history }
    }
  }
  const residual = vectorNorm(vectorSubtract(matrixVectorMul(A, x), b))
  return { solution: x, iterations: maxIter, converged: false, error: residual, iterationHistory: history }
}

export function gaussSeidel(
  A: number[][],
  b: number[],
  x0: number[],
  maxIter: number = 100,
  tol: number = 1e-6
): LinearSystemResult {
  const n = b.length
  let x = [...x0]
  const history: number[][] = [x]

  for (let k = 0; k < maxIter; k++) {
    const xNew = [...x]
    for (let i = 0; i < n; i++) {
      let sum1 = 0
      for (let j = 0; j < i; j++) {
        sum1 += A[i][j] * xNew[j]
      }
      let sum2 = 0
      for (let j = i + 1; j < n; j++) {
        sum2 += A[i][j] * xNew[j]
      }
      xNew[i] = (b[i] - sum1 - sum2) / A[i][i]
    }
    const error = vectorNorm(vectorSubtract(xNew, x))
    x = xNew
    history.push([...x])
    if (error < tol) {
      return { solution: x, iterations: k + 1, converged: true, error, iterationHistory: history }
    }
  }
  const residual = vectorNorm(vectorSubtract(matrixVectorMul(A, x), b))
  return { solution: x, iterations: maxIter, converged: false, error: residual, iterationHistory: history }
}

export function sor(
  A: number[][],
  b: number[],
  x0: number[],
  omega: number = 1.25,
  maxIter: number = 100,
  tol: number = 1e-6
): LinearSystemResult {
  const n = b.length
  let x = [...x0]
  const history: number[][] = [x]

  for (let k = 0; k < maxIter; k++) {
    const xNew = [...x]
    for (let i = 0; i < n; i++) {
      let sum1 = 0
      for (let j = 0; j < i; j++) {
        sum1 += A[i][j] * xNew[j]
      }
      let sum2 = 0
      for (let j = i + 1; j < n; j++) {
        sum2 += A[i][j] * xNew[j]
      }
      const gs = (b[i] - sum1 - sum2) / A[i][i]
      xNew[i] = (1 - omega) * xNew[i] + omega * gs
    }
    const error = vectorNorm(vectorSubtract(xNew, x))
    x = xNew
    history.push([...x])
    if (error < tol) {
      return { solution: x, iterations: k + 1, converged: true, error, iterationHistory: history }
    }
  }
  const residual = vectorNorm(vectorSubtract(matrixVectorMul(A, x), b))
  return { solution: x, iterations: maxIter, converged: false, error: residual, iterationHistory: history }
}

export function luDecomposition(A: number[][], b: number[]): LinearSystemResult {
  const n = b.length
  const L: number[][] = Array.from({ length: n }, () => new Array(n).fill(0))
  const U: number[][] = Array.from({ length: n }, () => new Array(n).fill(0))
  const Ac = cloneMatrix(A)

  for (let i = 0; i < n; i++) {
    L[i][i] = 1
    for (let j = i; j < n; j++) {
      U[i][j] = Ac[i][j]
      for (let k = 0; k < i; k++) {
        U[i][j] -= L[i][k] * U[k][j]
      }
    }
    for (let j = i + 1; j < n; j++) {
      L[j][i] = Ac[j][i]
      for (let k = 0; k < i; k++) {
        L[j][i] -= L[j][k] * U[k][i]
      }
      if (Math.abs(U[i][i]) < 1e-15) {
        return { solution: b.map(() => NaN), iterations: 0, converged: false, error: Infinity }
      }
      L[j][i] /= U[i][i]
    }
  }

  const y = new Array(n).fill(0)
  for (let i = 0; i < n; i++) {
    y[i] = b[i]
    for (let j = 0; j < i; j++) {
      y[i] -= L[i][j] * y[j]
    }
  }

  const x = new Array(n).fill(0)
  for (let i = n - 1; i >= 0; i--) {
    x[i] = y[i]
    for (let j = i + 1; j < n; j++) {
      x[i] -= U[i][j] * x[j]
    }
    x[i] /= U[i][i]
  }

  const residual = vectorNorm(vectorSubtract(matrixVectorMul(A, x), b))
  return { solution: x, iterations: 1, converged: true, error: residual }
}

export function conjugateGradient(
  A: number[][],
  b: number[],
  x0: number[],
  maxIter: number = 100,
  tol: number = 1e-6
): LinearSystemResult {
  const n = b.length
  let x = [...x0]
  let r = vectorSubtract(b, matrixVectorMul(A, x))
  let p = [...r]
  let rsold = r.reduce((s, ri) => s + ri * ri, 0)
  const history: number[][] = [x]

  for (let k = 0; k < maxIter; k++) {
    const Ap = matrixVectorMul(A, p)
    const alpha = rsold / p.reduce((s, pi, i) => s + pi * Ap[i], 0)
    x = x.map((xi, i) => xi + alpha * p[i])
    r = r.map((ri, i) => ri - alpha * Ap[i])
    const rsnew = r.reduce((s, ri) => s + ri * ri, 0)
    history.push([...x])

    const error = Math.sqrt(rsnew)
    if (error < tol) {
      return { solution: x, iterations: k + 1, converged: true, error, iterationHistory: history }
    }
    p = p.map((pi, i) => r[i] + (rsnew / rsold) * pi)
    rsold = rsnew
  }
  const residual = vectorNorm(vectorSubtract(matrixVectorMul(A, x), b))
  return { solution: x, iterations: maxIter, converged: false, error: residual, iterationHistory: history }
}

function matrixNorm(A: number[][]): number {
  let maxSum = 0
  for (let j = 0; j < A[0].length; j++) {
    let sum = 0
    for (let i = 0; i < A.length; i++) {
      sum += Math.abs(A[i][j])
    }
    maxSum = Math.max(maxSum, sum)
  }
  return maxSum
}

function inverseMatrix(A: number[][]): number[][] {
  const n = A.length
  const aug: number[][] = A.map((row, i) =>
    [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]
  )

  for (let col = 0; col < n; col++) {
    let maxRow = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > Math.abs(aug[maxRow][col])) maxRow = row
    }
    ;[aug[col], aug[maxRow]] = [aug[maxRow], aug[col]]

    const pivot = aug[col][col]
    if (Math.abs(pivot) < 1e-15) return A.map(() => new Array(n).fill(Infinity))

    for (let j = 0; j < 2 * n; j++) aug[col][j] /= pivot

    for (let row = 0; row < n; row++) {
      if (row !== col) {
        const factor = aug[row][col]
        for (let j = 0; j < 2 * n; j++) aug[row][j] -= factor * aug[col][j]
      }
    }
  }

  return aug.map(row => row.slice(n))
}

export function conditionNumber(A: number[][]): number {
  const Ainv = inverseMatrix(A)
  if (Ainv[0].some(v => !isFinite(v))) return Infinity
  return matrixNorm(A) * matrixNorm(Ainv)
}

export function perturbSystem(
  A: number[][],
  b: number[],
  perturbation: number
): { A: number[][]; b: number[] } {
  const n = b.length
  const bPerturbed = b.map(v => v * (1 + perturbation + (Math.random() - 0.5) * perturbation))
  return { A, b: bPerturbed }
}

export function buildTransportSystem(
  plantCapacities: number[],
  zoneDemands: number[],
  costs: number[][],
  blockedRoutes?: [number, number][]
): { A: number[][]; b: number[]; variableNames: string[] } {
  const nPlants = plantCapacities.length
  const nZones = zoneDemands.length
  const nVars = nPlants * nZones

  const variableNames: string[] = []
  for (let p = 0; p < nPlants; p++) {
    for (let z = 0; z < nZones; z++) {
      variableNames.push(`x_${p + 1}_${z + 1}`)
    }
  }

  const rows: number[][] = []
  const rhs: number[] = []

  for (let p = 0; p < nPlants; p++) {
    const row = new Array(nVars).fill(0)
    for (let z = 0; z < nZones; z++) {
      row[p * nZones + z] = 1
    }
    rows.push(row)
    rhs.push(plantCapacities[p])
  }

  for (let z = 0; z < nZones; z++) {
    const row = new Array(nVars).fill(0)
    for (let p = 0; p < nPlants; p++) {
      row[p * nZones + z] = 1
    }
    rows.push(row)
    rhs.push(zoneDemands[z])
  }

  const blocked = new Set((blockedRoutes || []).map(([p, z]) => `${p}_${z}`))
  for (let p = 0; p < nPlants; p++) {
    for (let z = 0; z < nZones; z++) {
      if (blocked.has(`${p}_${z}`)) {
        const row = new Array(nVars).fill(0)
        row[p * nZones + z] = 1
        rows.push(row)
        rhs.push(0)
      }
    }
  }

  return { A: rows, b: rhs, variableNames }
}
