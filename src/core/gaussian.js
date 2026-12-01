
export const BASIS = Object.freeze([
  [3.42525040, 0.15432897],
  [0.62391373, 0.53532814],
  [0.16885540, 0.44463454],
].map(([alpha, d]) => Object.freeze({ alpha, d, norm: (2 * alpha / Math.PI) ** 0.75 })));

export const basisCenters = R => [-R / 2, R / 2];
export const validateDistance = R => {
  if (!Number.isFinite(R) || R < 0.25 || R > 20) {
    throw new RangeError('A distância deve estar entre 0,25 e 20 bohr.');
  }
};

export function pair(i, j, A, B) {
  const a = BASIS[i], b = BASIS[j];
  const p = a.alpha + b.alpha;
  const mu = a.alpha * b.alpha / p;
  const distance2 = (A - B) ** 2;
  return {
    i: i + 1, j: j + 1, A, B, a, b, p, mu, distance2,
    center: (a.alpha * A + b.alpha * B) / p,
    K: Math.exp(-mu * distance2),
    weight: a.d * a.norm * b.d * b.norm,
  };
}

// Integrate the positive series of exp(x(1-u²)) multiplied by exp(-x).
// For x >= 32 the omitted Gaussian tail is smaller than 2e-16 absolutely.
export function boys(x) {
  if (!Number.isFinite(x) || x < 0) throw new RangeError('Argumento de Boys inválido.');
  if (x >= 32) return Math.sqrt(Math.PI / x) / 2;
  let term = Math.exp(-x);
  let sum = term;
  for (let n = 1; term > Number.EPSILON * sum; n++) {
    term *= 2 * x / (2 * n + 1);
    sum += term;
  }
  return sum;
}

export function orbitalAt(result, x, y, z) {
  if (![x, y, z].every(Number.isFinite)) throw new RangeError('Informe três coordenadas finitas.');
  const atomic = result.centers.map(center => {
    const distance2 = (x - center) ** 2 + y ** 2 + z ** 2;
    const terms = BASIS.map(({ d, norm, alpha }) => d * norm * Math.exp(-alpha * distance2));
    return { center, distance2, terms, value: terms.reduce((sum, term) => sum + term, 0) };
  });
  const { C } = result.history.at(-1);
  const molecular = [0, 1].map(i => {
    const terms = atomic.map(({ value }, j) => C[j][i] * value);
    const value = terms[0] + terms[1];
    return { terms, value, probability: value ** 2 };
  });
  return { x, y, z, atomic, molecular, density: 2 * molecular[0].probability };
}
