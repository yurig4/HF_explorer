
import { validateDistance } from './gaussian.js';
import { calculate } from './scf.js';

function point(R, result = calculate(R, { trace: false })) {
  const { total, electronic, nuclear, iteration } = result.history.at(-1);
  return { R, total, electronic, nuclear, iteration, converged: result.converged };
}

export function scan(start, end, count) {
  validateDistance(start);
  validateDistance(end);
  if (end <= start || !Number.isInteger(count) || count < 3 || count > 200) {
    throw new RangeError('Informe um intervalo crescente e de 3 a 200 pontos.');
  }
  const first = calculate(start, { trace: false });
  // The AA terms depend only on the orbital and its own nucleus.
  const { S, T, VA } = first.one;
  const overlap = S[0][0], kinetic = T[0][0], attraction = VA[0][0];
  const oneAtomEnergy = (kinetic + attraction) / overlap;
  const atomicReference = { overlap, kinetic, attraction, oneAtomEnergy, twoAtomEnergy: 2 * oneAtomEnergy };
  const points = Array.from({ length: count }, (_, i) => {
    if (i === 0) return point(start, first);
    return point(i === count - 1 ? end : start + (end - start) * i / (count - 1));
  });
  let index = -1;
  points.forEach((p, i) => {
    if (p.converged && (index < 0 || points[index].total > p.total)) index = i;
  });
  const sampled = points[index] ?? null;
  const refinement = [];
  let refined = null;
  if (points[index - 1]?.converged && points[index + 1]?.converged) {
    let left = points[index - 1].R, right = points[index + 1].R;
    const ratio = (Math.sqrt(5) - 1) / 2;
    const evaluate = R => {
      const p = point(R);
      refinement.push(p);
      return p;
    };
    let a = evaluate(right - ratio * (right - left));
    let b = evaluate(left + ratio * (right - left));
    while (right - left > 1e-6 && a.converged && b.converged) {
      if (a.total <= b.total) {
        right = b.R;
        b = a;
        a = evaluate(right - ratio * (right - left));
      } else {
        left = a.R;
        a = b;
        b = evaluate(left + ratio * (right - left));
      }
    }
    if (a.converged && b.converged) {
      refined = [sampled, ...refinement].reduce((best, p) => p.total < best.total ? p : best);
    }
  }
  return { start, end, count, points, sampled, refined, refinement, atomicReference };
}
