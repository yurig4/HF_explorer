
export const mat = fn => [0, 1].map(i => [0, 1].map(j => fn(i, j)));
export const transpose = a => mat((i, j) => a[j][i]);
export const mul = (a, b) => mat((i, j) => a[i][0] * b[0][j] + a[i][1] * b[1][j]);
export const maxDiff = (a, b) => Math.max(...mat((i, j) => Math.abs(a[i][j] - b[i][j])).flat());

export function eigen(a) {
  const off = (a[0][1] + a[1][0]) / 2;
  const half = (a[0][0] - a[1][1]) / 2;
  const mean = (a[0][0] + a[1][1]) / 2;
  const radius = Math.hypot(half, off);
  const angle = Math.atan2(off, half) / 2;
  const c = half === 0 && off !== 0 ? Math.SQRT1_2 : Math.cos(angle);
  const s = half === 0 && off !== 0 ? Math.sign(off) * Math.SQRT1_2 : Math.sin(angle);
  const phase = s < 0 ? -1 : 1;
  return { values: [mean - radius, mean + radius], vectors: [[phase * s, c], [-phase * c, s]], angle, mean, radius };
}

export function lowdin(S) {
  const spectrum = eigen(S);
  if (spectrum.values[0] <= 1e-12) throw new RangeError('Base quase linearmente dependente.');
  const factors = spectrum.values.map(x => 1 / Math.sqrt(x));
  const U = spectrum.vectors;
  const scaled = mat((i, j) => U[i][j] * factors[j]);
  const X = mul(scaled, transpose(U));
  return { spectrum, factors, scaled, X, check: mul(transpose(X), mul(S, X)) };
}
