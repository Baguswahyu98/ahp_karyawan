export const SKALA_SAATY = [
  1 / 9, 1 / 8, 1 / 7, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 1 / 2, 1, 2, 3, 4, 5, 6, 7, 8, 9,
]

export const RANDOM_INDEX: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
}

export const CURRENT_CRITERIA_COUNT = 8

export type BobotResult = {
  weights: number[]
  lambdaMax: number
  ci: number
  cr: number
  consistent: boolean
}

function normalizeVector(vector: number[]): number[] {
  const total = vector.reduce((sum, value) => sum + value, 0)
  if (total === 0) return vector.map(() => 0)
  return vector.map((value) => value / total)
}

function multiply(matrix: number[][], vector: number[]): number[] {
  return matrix.map((row) => row.reduce((sum, value, index) => sum + value * vector[index], 0))
}

/**
 * Bobot prioritas dihitung dengan metode eigenvector (power iteration)
 * dari matriks perbandingan berpasangan yang bersifat reciprocal.
 */
export function hitungBobot(matrix: number[][]): BobotResult {
  const n = matrix.length
  if (n === 0) {
    return { weights: [], lambdaMax: 0, ci: 0, cr: 0, consistent: true }
  }

  let vector = new Array<number>(n).fill(1 / n)

  for (let iteration = 0; iteration < 200; iteration += 1) {
    const next = normalizeVector(multiply(matrix, vector))
    const delta = next.reduce((sum, value, index) => sum + Math.abs(value - vector[index]), 0)
    vector = next
    if (delta < 1e-12) break
  }

  const product = multiply(matrix, vector)
  const lambdaMax =
    product.reduce((sum, value, index) => sum + (vector[index] > 0 ? value / vector[index] : 0), 0) / n

  const ci = n > 1 ? (lambdaMax - n) / (n - 1) : 0
  const ri = RANDOM_INDEX[n] ?? 0
  const cr = ri > 0 ? ci / ri : 0

  return {
    weights: vector,
    lambdaMax,
    ci,
    cr,
    consistent: cr < 0.1,
  }
}

/** key "i-j" untuk pasangan i < j, nilai = seberapa lebih penting baris i dibanding kolom j */
export type PairMap = Record<string, number>

export function pairKey(i: number, j: number): string {
  return i < j ? `${i}-${j}` : `${j}-${i}`
}

export function matriksDariPasangan(n: number, pairs: PairMap): number[][] {
  const matrix = Array.from({ length: n }, () => new Array<number>(n).fill(1))
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const raw = pairs[pairKey(i, j)]
      const value = typeof raw === "number" && Number.isFinite(raw) && raw > 0 ? raw : 1
      matrix[i][j] = value
      matrix[j][i] = 1 / value
    }
  }
  return matrix
}

export function pasanganDariMatriks(matrix: number[][]): PairMap {
  const pairs: PairMap = {}
  for (let i = 0; i < matrix.length; i += 1) {
    for (let j = i + 1; j < matrix.length; j += 1) {
      pairs[pairKey(i, j)] = matrix[i][j]
    }
  }
  return pairs
}

export function jumlahPasangan(n: number): number {
  return (n * (n - 1)) / 2
}

export function pasanganLengkap(n: number, pairs: PairMap | null | undefined): boolean {
  if (!pairs) return false
  if (Object.keys(pairs).length < jumlahPasangan(n)) return false
  return Object.values(pairs).every((value) => typeof value === "number" && value > 0)
}

/**
 * Agregasi pendapat beberapa penilai dengan rata-rata geometrik per sel matriks.
 */
export function agregasiMatriks(matrices: number[][][]): number[][] | null {
  if (matrices.length === 0) return null
  const n = matrices[0].length
  const result = Array.from({ length: n }, () => new Array<number>(n).fill(1))

  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const logMean =
        matrices.reduce((sum, matrix) => sum + Math.log(matrix[i][j]), 0) / matrices.length
      result[i][j] = Math.exp(logMean)
    }
  }
  return result
}

export function nilaiSaatyTerdekat(rasio: number): number {
  const target = Math.log(rasio)
  return SKALA_SAATY.reduce((closest, candidate) =>
    Math.abs(Math.log(candidate) - target) < Math.abs(Math.log(closest) - target) ? candidate : closest,
  )
}

export function labelSaaty(value: number): string {
  if (value < 1) {
    const inverse = Math.round(1 / value)
    return `1/${inverse}`
  }
  return String(Math.round(value))
}
