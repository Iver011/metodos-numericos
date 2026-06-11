export interface TransportProblem {
  supply: number[]
  demand: number[]
  costs: number[][]
  blocked?: [number, number][]
}

export interface TransportSolution {
  shipment: number[][]
  totalCost: number
  totalSupply: number
  totalDemand: number
  iterations: number
  method: string
  feasible: boolean
  initialCost?: number
}

function minCostInitial(
  supply: number[],
  demand: number[],
  costs: number[][]
): { shipment: number[][]; basis: [number, number][]; totalCost: number } {
  const m = supply.length
  const n = demand.length
  const shipment = Array.from({ length: m }, () => new Array(n).fill(0))
  const remSupply = [...supply]
  const remDemand = [...demand]
  const basis: [number, number][] = []
  let totalCost = 0

  for (let iter = 0; iter < m * n; iter++) {
    let minVal = Infinity
    let minI = -1
    let minJ = -1
    for (let i = 0; i < m; i++) {
      if (remSupply[i] <= 1e-10) continue
      for (let j = 0; j < n; j++) {
        if (remDemand[j] <= 1e-10) continue
        if (costs[i][j] < minVal) {
          minVal = costs[i][j]
          minI = i
          minJ = j
        }
      }
    }
    if (minI === -1) break

    const alloc = Math.min(remSupply[minI], remDemand[minJ])
    if (alloc > 1e-10) {
      shipment[minI][minJ] = alloc
      totalCost += alloc * costs[minI][minJ]
    }
    remSupply[minI] -= alloc
    remDemand[minJ] -= alloc
    basis.push([minI, minJ])
  }

  const rowsInBasis = new Set(basis.map(([r]) => r))
  const colsInBasis = new Set(basis.map(([, c]) => c))
  const basisSet = new Set(basis.map(([i, j]) => `${i},${j}`))
  while (basis.length < m + n - 1) {
    let added = false
    for (let i = 0; i < m && !added; i++) {
      for (let j = 0; j < n && !added; j++) {
        if (!basisSet.has(`${i},${j}`) && (!rowsInBasis.has(i) || !colsInBasis.has(j))) {
          rowsInBasis.add(i)
          colsInBasis.add(j)
          basisSet.add(`${i},${j}`)
          basis.push([i, j])
          added = true
        }
      }
    }
    if (!added) break
  }

  return { shipment, basis, totalCost }
}

function findCycle(
  basis: [number, number][],
  enter: [number, number]
): [number, number][] | null {
  const [er, ec] = enter
  const rowToCols = new Map<number, number[]>()
  const colToRows = new Map<number, number[]>()

  for (const [r, c] of basis) {
    if (!rowToCols.has(r)) rowToCols.set(r, [])
    if (!colToRows.has(c)) colToRows.set(c, [])
    rowToCols.get(r)!.push(c)
    colToRows.get(c)!.push(r)
  }

  function tryFind(startRow: boolean): [number, number][] | null {
    const path: [number, number][] = [[er, ec]]
    const visited = new Set<string>()
    visited.add(`${er},${ec}`)

    function dfs(row: number, col: number, searchRow: boolean): boolean {
      if (searchRow) {
        if (row === er && path.length > 2) {
          return true
        }
        const cols = rowToCols.get(row) || []
        for (const c of cols) {
          const key = `${row},${c}`
          if (!visited.has(key)) {
            visited.add(key)
            path.push([row, c])
            if (dfs(row, c, false)) return true
            path.pop()
            visited.delete(key)
          }
        }
      } else {
        if (col === ec && path.length > 2) {
          return true
        }
        const rows = colToRows.get(col) || []
        for (const r of rows) {
          if (r === er) continue
          const key = `${r},${col}`
          if (!visited.has(key)) {
            visited.add(key)
            path.push([r, col])
            if (dfs(r, col, true)) return true
            path.pop()
            visited.delete(key)
          }
        }
      }
      return false
    }

    return dfs(er, ec, startRow) ? path : null
  }

  return tryFind(true) || tryFind(false)
}

function solveMODI(
  supply: number[],
  demand: number[],
  costs: number[][],
  initial: ReturnType<typeof minCostInitial>
): TransportSolution {
  const m = supply.length
  const n = demand.length
  const shipment = initial.shipment.map(r => [...r])
  let basis = [...initial.basis]

  let totalCost = initial.totalCost
  let iterations = 0
  const maxIter = 200

  for (iterations = 0; iterations < maxIter; iterations++) {
    const ui: (number | null)[] = new Array(m).fill(null)
    const vj: (number | null)[] = new Array(n).fill(null)

    ui[0] = 0
    let updated = true
    while (updated) {
      updated = false
      for (const [i, j] of basis) {
        if (ui[i] !== null && vj[j] === null) {
          vj[j] = costs[i][j] - ui[i]!
          updated = true
        } else if (ui[i] === null && vj[j] !== null) {
          ui[i] = costs[i][j] - vj[j]!
          updated = true
        }
      }
    }

    const basisSet = new Set(basis.map(([i, j]) => `${i},${j}`))
    let minReduced = 0
    let enterCell: [number, number] | null = null

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (basisSet.has(`${i},${j}`)) continue
        if (!isFinite(costs[i][j])) continue
        const rc = costs[i][j] - (ui[i] ?? 0) - (vj[j] ?? 0)
        if (rc < minReduced - 1e-10) {
          minReduced = rc
          enterCell = [i, j]
        }
      }
    }

    if (!enterCell || minReduced >= -1e-10) break

    const cycle = findCycle(basis, enterCell)
    if (!cycle) break

    let theta = Infinity
    let leaveIdx = -1
    for (let k = 1; k < cycle.length; k += 2) {
      const [i, j] = cycle[k]
      if (shipment[i][j] < theta) {
        theta = shipment[i][j]
        leaveIdx = k
      }
    }

    if (!isFinite(theta)) break

    for (let k = 0; k < cycle.length; k++) {
      const [i, j] = cycle[k]
      const sign = k % 2 === 0 ? 1 : -1
      shipment[i][j] += sign * theta
    }

    const leaveCell = cycle[leaveIdx]
    basis = basis.filter(([i, j]) => !(i === leaveCell[0] && j === leaveCell[1]))
    basis.push(enterCell)

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (Math.abs(shipment[i][j]) < 1e-10) shipment[i][j] = 0
      }
    }
  }

  totalCost = 0
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      totalCost += costs[i][j] * shipment[i][j]
    }
  }

  return {
    shipment,
    totalCost,
    totalSupply: supply.reduce((a, b) => a + b, 0),
    totalDemand: demand.reduce((a, b) => a + b, 0),
    iterations: iterations + 1,
    method: 'MODI',
    feasible: true,
    initialCost: initial.totalCost,
  }
}

export function solveTransport(
  problem: TransportProblem,
  useMODI: boolean = true
): TransportSolution {
  const { supply, demand, costs } = problem
  const m = supply.length
  const n = demand.length

  const workingCosts = costs.map(row => [...row])
  if (problem.blocked) {
    for (const [p, z] of problem.blocked) {
      if (p < m && z < n) workingCosts[p][z] = 1e15
    }
  }

  const needsDummySupply = demand.reduce((a, b) => a + b, 0) > supply.reduce((a, b) => a + b, 0)
  const needsDummyDemand = supply.reduce((a, b) => a + b, 0) > demand.reduce((a, b) => a + b, 0)

  let extSupply = [...supply]
  let extDemand = [...demand]
  let extCosts = workingCosts.map(r => [...r])

  if (needsDummySupply) {
    const diff = extDemand.reduce((a, b) => a + b, 0) - extSupply.reduce((a, b) => a + b, 0)
    extSupply.push(diff)
    extCosts.push(new Array(n).fill(0))
  }
  if (needsDummyDemand) {
    const diff = extSupply.reduce((a, b) => a + b, 0) - extDemand.reduce((a, b) => a + b, 0)
    extDemand.push(diff)
    for (const row of extCosts) row.push(0)
  }

  const initial = minCostInitial(extSupply, extDemand, extCosts)

  if (!useMODI) {
    const shipment = extSupply.length === m && extDemand.length === n
      ? initial.shipment
      : initial.shipment.slice(0, m).map(r => r.slice(0, n))

    let cost = 0
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        cost += costs[i][j] * shipment[i][j]
      }
    }

    return {
      shipment,
      totalCost: cost,
      totalSupply: supply.reduce((a, b) => a + b, 0),
      totalDemand: demand.reduce((a, b) => a + b, 0),
      iterations: 1,
      method: 'Costo Mínimo',
      feasible: true,
    }
  }

  const result = solveMODI(extSupply, extDemand, extCosts, initial)

  const shipment = extSupply.length === m && extDemand.length === n
    ? result.shipment
    : result.shipment.slice(0, m).map(r => r.slice(0, n))

  let cost = 0
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      cost += costs[i][j] * shipment[i][j]
    }
  }

  return {
    ...result,
    shipment,
    totalCost: cost,
  }
}
