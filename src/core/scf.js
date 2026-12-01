
import { BASIS, basisCenters, validateDistance } from './gaussian.js';
import { integrals, field } from './integrals.js';
import { eigen, lowdin, mat, maxDiff, mul, transpose } from './matrix.js';

export function calculate(R, { trace = true, maxIterations = 50, tolerance = 1e-10 } = {}) {
  validateDistance(R);
  if (!Number.isInteger(maxIterations) || maxIterations < 1 || !Number.isFinite(tolerance) || tolerance <= 0) {
    throw new RangeError('Limite de iterações ou tolerância inválidos.');
  }
  const centers = basisCenters(R);
  const { one, two, oneTerms, twoTerms } = integrals(centers, trace);
  const { S, H } = one;
  const orthogonalization = lowdin(S);
  const { X } = orthogonalization;
  const nuclear = 1 / R;
  const history = [];
  let P = mat(() => 0), previousEnergy = null, converged = false;
  for (let iteration = 1; iteration <= maxIterations; iteration++) {
    const { G, terms: fieldTerms } = field(P, two);
    const F = mat((i, j) => H[i][j] + G[i][j]);
    const FX = mul(F, X);
    const transformedRaw = mul(transpose(X), FX);
    // The symmetric H₂ solution is invariant under exchange of the centers.
    // Enforce this exact symmetry before diagonalizing near degeneracy.
    const diagonal = (transformedRaw[0][0] + transformedRaw[1][1]) / 2;
    const offDiagonal = (transformedRaw[0][1] + transformedRaw[1][0]) / 2;
    const transformed = [[diagonal, offDiagonal], [offDiagonal, diagonal]];
    const spectrum = eigen(transformed);
    const eps = spectrum.values, Cp = spectrum.vectors;
    const C = mul(X, Cp);
    const Pout = mat((i, j) => 2 * C[i][0] * C[j][0]);
    const energyTerms = mat((i, j) => P[i][j] * (H[i][j] + F[i][j]) / 2);
    const electronic = energyTerms.flat().reduce((sum, value) => sum + value, 0);
    const total = electronic + nuclear;
    const deltaP = maxDiff(P, Pout);
    const densityFrobenius = Math.hypot(...mat((i, j) => Pout[i][j] - P[i][j]).flat());
    const deltaE = previousEnergy === null ? null : Math.abs(total - previousEnergy);
    const SC = mul(S, C), FC = mul(F, C);
    const aoResidual = mat((i, j) => FC[i][j] - SC[i][j] * eps[j]);
    const FPS = mul(F, mul(P, S)), SPF = mul(S, mul(P, F));
    const residual = maxDiff(FPS, SPF);
    const PS = mul(P, S), PSout = mul(Pout, S);
    history.push({
      iteration, P, Pout, G, fieldTerms, F, FX, transformedRaw, transformed, spectrum, eps, Cp, C, densityFrobenius,
      energyTerms, electronic, nuclear, total, deltaP, deltaE, residual, aoResidual, FPS, SPF,
      electronCount: PS[0][0] + PS[1][1], electronCountOut: PSout[0][0] + PSout[1][1],
      orthogonality: mul(transpose(C), SC),
    });
    if (deltaP <= tolerance && deltaE !== null && deltaE <= tolerance) {
      converged = true;
      break;
    }
    P = Pout;
    previousEnergy = total;
  }
  return { R, centers, basis: BASIS, one, two, oneTerms, twoTerms, orthogonalization, tolerance, converged, history };
}
